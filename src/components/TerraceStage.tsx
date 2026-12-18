import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react';
import {
  CASE_STUDIES,
  SITE_META,
  getCaseById,
  type GarmentId,
  type InterestId,
  type SiteMode,
} from '../data/portfolio';
import { AFTER_HOURS_HERO, PERSONAL_INTERESTS, getInterestById } from '../data/personal';
import {
  GARMENT_NODES,
  NIGHT_ENV_CONFIG,
  NIGHT_PROP_NODES,
  PROP_CONFIG,
  RACK_CONFIG,
  STAGE_H,
  STAGE_W,
  getGarmentHeightNorm,
  getPropHeightNorm,
} from '../scene/config';
import { TerraceWebGLRenderer } from '../scene/webglRenderer';
import { WindController, evaluateRopePoint } from '../scene/wind';

interface TerraceStageProps {
  mode: SiteMode;
  isTransitioning: boolean;
  reducedMotion: boolean;
  onSelectGarment: (id: GarmentId, originEl: HTMLElement | null) => void;
  onSelectInterest: (id: InterestId) => void;
  onOpenFirst90Days: () => void;
  onExploreCollection: () => void;
  onExploreMyWorld: () => void;
  onSwitchMode: (mode: SiteMode) => void;
  returnFocusGarmentId: GarmentId | null;
  onReturnFocusGarmentConsumed: () => void;
  returnFocusInterestId: InterestId | null;
  onReturnFocusInterestConsumed: () => void;
  hiddenGarment: GarmentId | null;
}

const TRANSITION_DURATION_SEC = 1.55;

export function TerraceStage({
  mode,
  isTransitioning,
  reducedMotion,
  onSelectGarment,
  onSelectInterest,
  onOpenFirst90Days,
  onExploreCollection,
  onExploreMyWorld,
  onSwitchMode,
  returnFocusGarmentId,
  onReturnFocusGarmentConsumed,
  returnFocusInterestId,
  onReturnFocusInterestConsumed,
  hiddenGarment,
}: TerraceStageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<TerraceWebGLRenderer | null>(null);
  const careLabelRef = useRef<HTMLButtonElement | null>(null);
  const dayCarouselRef = useRef<HTMLDivElement | null>(null);
  const nightCarouselRef = useRef<HTMLDivElement | null>(null);
  const garmentBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const interestBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [hoveredGarment, setHoveredGarment] = useState<GarmentId | null>(null);
  const [autoPeekGarment, setAutoPeekGarment] = useState<GarmentId | null>(null);
  const [hoveredInterest, setHoveredInterest] = useState<InterestId | null>(null);
  const [fallback2D, setFallback2D] = useState(false);
  const [stageBox, setStageBox] = useState({ width: STAGE_W, height: STAGE_H, scale: 1 });
  const [daySlide, setDaySlide] = useState(0);
  const [nightSlide, setNightSlide] = useState(0);
  const hasAutoPeekedRef = useRef(false);

  // Refs synced to rAF loop (zero loop restarts on hover/mode toggle)
  const hoveredGarmentRef = useRef<GarmentId | null>(null);
  const hoveredInterestRef = useRef<InterestId | null>(null);
  const hiddenGarmentRef = useRef<GarmentId | null>(null);
  const reducedMotionRef = useRef(reducedMotion);
  const targetModeRef = useRef<SiteMode>(mode);
  const nightProgressRef = useRef<number>(mode === 'night' ? 1 : 0);

  const activeGarment = hoveredGarment ?? autoPeekGarment;
  hoveredGarmentRef.current = activeGarment;
  hoveredInterestRef.current = hoveredInterest;
  hiddenGarmentRef.current = hiddenGarment;
  reducedMotionRef.current = reducedMotion;
  targetModeRef.current = mode;

  // One-time gentle auto-peek on first garment shortly after arrival to teach interactivity
  useEffect(() => {
    if (mode !== 'day' || isTransitioning || reducedMotion || hasAutoPeekedRef.current) return;
    if (typeof window !== 'undefined' && window.innerWidth <= 900) return;

    const showTimer = window.setTimeout(() => {
      if (hasAutoPeekedRef.current || hoveredGarmentRef.current) return;
      hasAutoPeekedRef.current = true;
      setAutoPeekGarment('trunks');
    }, 1150);

    const hideTimer = window.setTimeout(() => {
      setAutoPeekGarment((cur) => (cur === 'trunks' ? null : cur));
    }, 3950);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [mode, isTransitioning, reducedMotion]);

  // Immediately cancel auto-peek on mode switch, reduced motion, or user hover/focus
  useEffect(() => {
    setHoveredGarment(null);
    setAutoPeekGarment(null);
    setHoveredInterest(null);
    if (mode === 'night') {
      void rendererRef.current?.loadNightAssets();
    }
  }, [mode, reducedMotion]);

  // Restore focus to originating day garment
  useEffect(() => {
    if (returnFocusGarmentId && mode === 'day') {
      const btn = garmentBtnRefs.current[returnFocusGarmentId];
      if (btn) requestAnimationFrame(() => btn.focus());
      onReturnFocusGarmentConsumed();
    }
  }, [returnFocusGarmentId, mode, onReturnFocusGarmentConsumed]);

  // Restore focus to originating night prop
  useEffect(() => {
    if (returnFocusInterestId && mode === 'night') {
      const btn = interestBtnRefs.current[returnFocusInterestId];
      if (btn) requestAnimationFrame(() => btn.focus());
      onReturnFocusInterestConsumed();
    }
  }, [returnFocusInterestId, mode, onReturnFocusInterestConsumed]);

  // Responsive stage sizing matching 16:9 registered plates
  useEffect(() => {
    const updateSize = () => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      const vw = wrap.clientWidth;
      const vh = wrap.clientHeight;
      if (vw === 0 || vh === 0) return;
      const scale = Math.max(vw / STAGE_W, vh / STAGE_H);
      setStageBox({ width: STAGE_W * scale, height: STAGE_H * scale, scale });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Initialize WebGL renderer + shared wind loop + reversible day<->night state interpolation
  useEffect(() => {
    if (fallback2D) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let renderer: TerraceWebGLRenderer;
    try {
      renderer = new TerraceWebGLRenderer(canvas, () => setFallback2D(true));
    } catch {
      setFallback2D(true);
      return;
    }
    rendererRef.current = renderer;

    const wind = new WindController();
    let rafId = 0;
    let lastTs = performance.now();
    let isVisible = true;
    let entranceStart: number | null = null;
    let isDisposed = false;

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotionRef.current) return;
      const rect = wrap.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      wind.setPointer(nx, ny);
    };
    const handlePointerLeave = () => wind.resetPointer();
    wrap.addEventListener('pointermove', handlePointerMove, { passive: true });
    wrap.addEventListener('pointerleave', handlePointerLeave);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    io.observe(wrap);

    const tick = (now: number) => {
      if (isDisposed) return;
      rafId = requestAnimationFrame(tick);

      if (document.hidden || !isVisible) {
        lastTs = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      renderer.resize(canvas.clientWidth || STAGE_W, canvas.clientHeight || STAGE_H);
      const sample = wind.step(dt, reducedMotionRef.current);

      // Advance continuous reversible day <-> night progress (safely interruptible!)
      const goal = targetModeRef.current === 'night' ? 1 : 0;
      if (reducedMotionRef.current) {
        nightProgressRef.current = goal;
      } else if (nightProgressRef.current !== goal) {
        const step = dt / TRANSITION_DURATION_SEC;
        if (nightProgressRef.current < goal) {
          nightProgressRef.current = Math.min(1, nightProgressRef.current + step);
        } else {
          nightProgressRef.current = Math.max(0, nightProgressRef.current - step);
        }
      }

      let entrance = 1;
      if (!reducedMotionRef.current && entranceStart !== null) {
        const elapsed = (now - entranceStart) / 900;
        const clamped = Math.max(0, Math.min(1, elapsed));
        entrance = 1 - Math.pow(1 - clamped, 3);
      }

      renderer.render(
        {
          wind: sample,
          hoveredGarment: hoveredGarmentRef.current,
          hoveredInterest: hoveredInterestRef.current,
          hiddenGarment: hiddenGarmentRef.current,
          entrance,
          nightProgress: nightProgressRef.current,
          reducedMotion: reducedMotionRef.current,
        },
        dt,
      );

      // Sync woven care label gentle pendulum sway directly with shared wind in day mode
      if (careLabelRef.current) {
        const deg = reducedMotionRef.current
          ? 0
          : sample.wind * 4.2 + Math.sin(sample.time * 1.45 + 2.1) * 1.8;
        careLabelRef.current.style.transform = `translate(-50%, 0) rotate(${deg.toFixed(2)}deg)`;
      }
    };

    // Load essential day assets first; then preload night assets in background
    renderer
      .loadDayAssets(() => {
        entranceStart = performance.now();
      })
      .then(() => {
        if (!isDisposed) {
          void renderer.loadNightAssets();
        }
      })
      .catch(() => {
        if (!isDisposed) setFallback2D(true);
      });

    // If entering directly into After Hours, kick off night textures immediately in parallel
    if (targetModeRef.current === 'night') {
      void renderer.loadNightAssets();
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      wrap.removeEventListener('pointermove', handlePointerMove);
      wrap.removeEventListener('pointerleave', handlePointerLeave);
      rendererRef.current = null;
      renderer.dispose();
    };
  }, [fallback2D]);

  const getRestingGarmentBox = (node: (typeof GARMENT_NODES)[number]) => {
    const h = getGarmentHeightNorm(node);
    const x = node.centerX - node.width / 2;
    const tMid = (node.centerX - RACK_CONFIG.ropeLeft.x) / (RACK_CONFIG.ropeRight.x - RACK_CONFIG.ropeLeft.x);
    const ropePt = evaluateRopePoint(
      tMid,
      RACK_CONFIG.ropeLeft.x,
      RACK_CONFIG.ropeLeft.y,
      RACK_CONFIG.ropeRight.x,
      RACK_CONFIG.ropeRight.y,
      RACK_CONFIG.ropeSag,
      0,
      0,
    );
    return { x, y: ropePt.y - node.pegGripY * h, w: node.width, h };
  };

  const screenBox = {
    x: NIGHT_ENV_CONFIG.screen.x,
    y: NIGHT_ENV_CONFIG.screen.y,
    w: NIGHT_ENV_CONFIG.screen.w,
    h: getPropHeightNorm(NIGHT_ENV_CONFIG.screen.w, NIGHT_ENV_CONFIG.screen.fullAspect),
  };

  const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, cur: number, setter: (v: number) => void, dir: -1 | 1, count: number) => {
    const el = ref.current;
    if (!el) return;
    const nextIdx = Math.max(0, Math.min(count - 1, cur + dir));
    setter(nextIdx);
    el.scrollTo({ left: nextIdx * 234, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const horizontalShift =
    wrapRef.current && stageBox.width > wrapRef.current.clientWidth
      ? Math.min((stageBox.width - wrapRef.current.clientWidth) * 0.3, 40)
      : 0;

  const isDay = mode === 'day';
  const showInteractive = !isTransitioning;

  return (
    <section
      className={`terrace-section ${isDay ? 'is-day' : 'is-night'}`}
      aria-label={isDay ? 'Interactive daytime rooftop terrace portfolio' : 'Interactive After Hours rooftop terrace'}
    >
      {/* ===== DESKTOP / LANDSCAPE INTERACTIVE TERRACE ===== */}
      <div className="terrace-desktop-only">
        <div className="terrace-stage-wrap" ref={wrapRef}>
          <div
            className="terrace-stage-inner"
            style={{
              width: `${stageBox.width}px`,
              height: `${stageBox.height}px`,
              transform: `translate(calc(-50% - ${horizontalShift}px), -50%)`,
            }}
          >
            {!fallback2D ? (
              <canvas ref={canvasRef} className="terrace-canvas" aria-hidden="true" />
            ) : (
              /* Graceful 2D layered fallback if WebGL is unavailable */
              <div className="terrace-canvas" aria-hidden="true" style={{ position: 'relative' }}>
                <img
                  src={isDay ? '/assets/terrace-plate.webp' : '/assets/night/terrace-plate.webp'}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <img
                  src={isDay ? PROP_CONFIG.palm.src : NIGHT_ENV_CONFIG.palm.src}
                  alt=""
                  style={{
                    position: 'absolute',
                    left: `${(isDay ? PROP_CONFIG.palm.x : NIGHT_ENV_CONFIG.palm.x) * 100}%`,
                    top: `${(isDay ? PROP_CONFIG.palm.y : NIGHT_ENV_CONFIG.palm.y) * 100}%`,
                    width: `${(isDay ? PROP_CONFIG.palm.w : NIGHT_ENV_CONFIG.palm.w) * 100}%`,
                  }}
                />
                <img
                  src={isDay ? PROP_CONFIG.bougainvillea.src : NIGHT_ENV_CONFIG.bougainvillea.src}
                  alt=""
                  style={{
                    position: 'absolute',
                    left: `${(isDay ? PROP_CONFIG.bougainvillea.x : NIGHT_ENV_CONFIG.bougainvillea.x) * 100}%`,
                    top: `${(isDay ? PROP_CONFIG.bougainvillea.y : NIGHT_ENV_CONFIG.bougainvillea.y) * 100}%`,
                    width: `${(isDay ? PROP_CONFIG.bougainvillea.w : NIGHT_ENV_CONFIG.bougainvillea.w) * 100}%`,
                  }}
                />
                <img
                  src="/assets/prop-rack-clean.webp"
                  alt=""
                  style={{
                    position: 'absolute',
                    left: `${RACK_CONFIG.leftX * 100}%`,
                    top: `${RACK_CONFIG.topY * 100}%`,
                    width: `${(RACK_CONFIG.rightX - RACK_CONFIG.leftX) * 100}%`,
                    height: `${(RACK_CONFIG.bottomY - RACK_CONFIG.topY) * 100}%`,
                    objectFit: 'fill',
                  }}
                />
                {isDay ? (
                  <>
                    {GARMENT_NODES.map((node) => {
                      const box = getRestingGarmentBox(node);
                      return (
                        <img
                          key={node.id}
                          src={node.src}
                          alt=""
                          style={{
                            position: 'absolute',
                            left: `${box.x * 100}%`,
                            top: `${box.y * 100}%`,
                            width: `${box.w * 100}%`,
                            height: `${box.h * 100}%`,
                            objectFit: 'contain',
                          }}
                        />
                      );
                    })}
                    {/* Purely decorative day basket */}
                    <img
                      src={PROP_CONFIG.basket.src}
                      alt=""
                      style={{
                        position: 'absolute',
                        left: `${PROP_CONFIG.basket.x * 100}%`,
                        top: `${PROP_CONFIG.basket.y * 100}%`,
                        width: `${PROP_CONFIG.basket.w * 100}%`,
                        pointerEvents: 'none',
                      }}
                    />
                  </>
                ) : (
                  <>
                    <img
                      src="/assets/night/prop-screen-full.webp"
                      alt=""
                      style={{
                        position: 'absolute',
                        left: `${screenBox.x * 100}%`,
                        top: `${screenBox.y * 100}%`,
                        width: `${screenBox.w * 100}%`,
                        height: `${screenBox.h * 100}%`,
                        objectFit: 'fill',
                      }}
                    />
                    {NIGHT_PROP_NODES.map((node) => (
                      <img
                        key={node.id}
                        src={node.src}
                        alt=""
                        style={{
                          position: 'absolute',
                          left: `${node.x * 100}%`,
                          top: `${node.y * 100}%`,
                          width: `${node.w * 100}%`,
                        }}
                      />
                    ))}
                  </>
                )}
              </div>
            )}

            {/* Semantic accessible overlay — ONLY active mode's controls are mounted */}
            <div className="stage-overlay" style={{ pointerEvents: showInteractive ? undefined : 'none' }}>
              {isDay && (
                <>
                  {/* Crisp interaction cue centered right above the wooden clothesline bar */}
                  <div
                    className={`rack-cue ${hoveredGarment ? 'is-subtle' : ''}`}
                    style={{
                      left: `${((RACK_CONFIG.leftX + RACK_CONFIG.rightX) / 2) * 100}%`,
                      bottom: `calc(${(1 - RACK_CONFIG.topY) * 100}% + 10px)`,
                      opacity: showInteractive ? undefined : 0,
                    }}
                    aria-hidden="true"
                  >
                    <span className="hero-hint-dot" />
                    <span>{SITE_META.interactionHint}</span>
                  </div>

                  {GARMENT_NODES.map((node) => {
                    const cs = getCaseById(node.id);
                    const box = getRestingGarmentBox(node);
                    const isHov = activeGarment === node.id;
                    const tagClass = [
                      'garment-tag',
                      isHov ? 'visible' : '',
                      node.tagAlign === 'right' ? 'align-right' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <button
                        key={node.id}
                        ref={(el) => {
                          garmentBtnRefs.current[node.id] = el;
                        }}
                        type="button"
                        tabIndex={showInteractive ? 0 : -1}
                        className={`stage-hotspot ${isHov ? 'is-hovered' : ''}`}
                        style={{
                          left: `${(box.x - 0.004) * 100}%`,
                          top: `${(box.y - 0.004) * 100}%`,
                          width: `${(box.w + 0.008) * 100}%`,
                          height: `${(box.h + 0.014) * 100}%`,
                          opacity: showInteractive ? 1 : 0,
                          pointerEvents: showInteractive ? 'auto' : 'none',
                        }}
                        aria-label={`${cs.index} ${cs.garmentName}: ${cs.competency}, ${cs.shortMetric}. Explore case study.`}
                        onMouseEnter={() => {
                          hasAutoPeekedRef.current = true;
                          setAutoPeekGarment(null);
                          setHoveredGarment(node.id);
                        }}
                        onMouseLeave={() => setHoveredGarment((cur) => (cur === node.id ? null : cur))}
                        onFocus={() => {
                          hasAutoPeekedRef.current = true;
                          setAutoPeekGarment(null);
                          setHoveredGarment(node.id);
                        }}
                        onBlur={() => setHoveredGarment((cur) => (cur === node.id ? null : cur))}
                        onClick={(e) => {
                          hasAutoPeekedRef.current = true;
                          setAutoPeekGarment(null);
                          onSelectGarment(node.id, e.currentTarget);
                        }}
                      >
                        <span className="garment-pip" aria-hidden="true">
                          <span className="garment-pip-thread" />
                          <span className="garment-pip-dot" />
                          <span className="garment-pip-num">{cs.index}</span>
                          <span className="garment-pip-label">{cs.shortLabel}</span>
                        </span>
                        <span className={tagClass} role="tooltip">
                          <span className="garment-tag-index">
                            <span>{cs.index} · {cs.garmentName}</span>
                          </span>
                          <span className="garment-tag-title">{cs.competency}</span>
                          <span className="garment-tag-metric">{cs.shortMetric}</span>
                        </span>
                      </button>
                    );
                  })}

                  {/* Woven Care Label -> First 90 Days */}
                  <button
                    ref={careLabelRef}
                    type="button"
                    tabIndex={showInteractive ? 0 : -1}
                    className="care-label-btn"
                    style={{
                      left: `${PROP_CONFIG.careLabel.x * 100}%`,
                      top: `${PROP_CONFIG.careLabel.y * 100}%`,
                      transform: 'translate(-50%, 0)',
                      opacity: showInteractive ? 1 : 0,
                      pointerEvents: showInteractive ? 'auto' : 'none',
                      transition: 'opacity 0.35s ease',
                    }}
                    aria-label="First 90 Days care label: proposed working plan for DaMENSCH. Open First 90 Days."
                    onClick={onOpenFirst90Days}
                  >
                    <div className="care-label-cord" aria-hidden="true" />
                    <div className="care-label-tag" aria-hidden="true">
                      <div className="care-label-eyelet" />
                      <strong>First 90 Days</strong>
                      <span>Care label · Plan</span>
                    </div>
                  </button>
                </>
              )}

              {!isDay && (
                <>
                  {/* Single semantic target for Movies (covers projector screen; projector stand acts as pointer proxy with no duplicate focus) */}
                  {(() => {
                    const meta = getInterestById('movies');
                    const isHov = hoveredInterest === 'movies';
                    return (
                      <button
                        ref={(el) => {
                          interestBtnRefs.current.movies = el;
                        }}
                        type="button"
                        tabIndex={showInteractive ? 0 : -1}
                        className={`stage-hotspot night-screen-btn ${isHov ? 'is-hovered' : ''}`}
                        style={{
                          left: `${screenBox.x * 100}%`,
                          top: `${screenBox.y * 100}%`,
                          width: `${screenBox.w * 100}%`,
                          height: `${screenBox.h * 100}%`,
                          opacity: showInteractive ? 1 : 0,
                          pointerEvents: showInteractive ? 'auto' : 'none',
                        }}
                        aria-label={`${meta.label}: ${meta.objectTitle} — ${meta.microcopy}. Open section.`}
                        onMouseEnter={() => setHoveredInterest('movies')}
                        onMouseLeave={() => setHoveredInterest((cur) => (cur === 'movies' ? null : cur))}
                        onFocus={() => setHoveredInterest('movies')}
                        onBlur={() => setHoveredInterest((cur) => (cur === 'movies' ? null : cur))}
                        onClick={() => onSelectInterest('movies')}
                      >
                        <span className="screen-title-overlay" aria-hidden="true">
                          <span className="screen-title-kicker">AFTER HOURS</span>
                          <strong>{meta.objectTitle}</strong>
                        </span>
                        <span className={`night-chip night-chip-screen ${isHov ? 'hovered' : ''}`} aria-hidden="true">
                          <span>{meta.label}</span>
                          {isHov && <span className="night-chip-sub">· {meta.microcopy}</span>}
                        </span>
                      </button>
                    );
                  })()}

                  {/* Five floor/table personal props + non-focusable pointer proxy for projector stand */}
                  {NIGHT_PROP_NODES.map((node) => {
                    const h = getPropHeightNorm(node.w, node.aspect);
                    if (node.id === 'movies') {
                      // Non-focusable proxy so clicking the projector stand also opens Movies without duplicate Tab stop
                      return (
                        <div
                          key="projector-proxy"
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            left: `${node.x * 100}%`,
                            top: `${node.y * 100}%`,
                            width: `${node.w * 100}%`,
                            height: `${h * 100}%`,
                            cursor: showInteractive ? 'pointer' : 'default',
                            pointerEvents: showInteractive ? 'auto' : 'none',
                          }}
                          onMouseEnter={() => setHoveredInterest('movies')}
                          onMouseLeave={() => setHoveredInterest((cur) => (cur === 'movies' ? null : cur))}
                          onClick={() => onSelectInterest('movies')}
                        />
                      );
                    }

                    const meta = getInterestById(node.id);
                    const isHov = hoveredInterest === node.id;
                    const trimTop = (node.hitTrimTop ?? 0) * h;
                    const trimBot = (node.hitTrimBottom ?? 0) * h;
                    const hitY = node.y + trimTop;
                    const hitH = Math.max(0.06, h - trimTop - trimBot);
                    return (
                      <button
                        key={node.id}
                        ref={(el) => {
                          interestBtnRefs.current[node.id] = el;
                        }}
                        type="button"
                        tabIndex={showInteractive ? 0 : -1}
                        className={`stage-hotspot night-hotspot ${isHov ? 'is-hovered' : ''}`}
                        style={{
                          left: `${node.x * 100}%`,
                          top: `${hitY * 100}%`,
                          width: `${node.w * 100}%`,
                          height: `${hitH * 100}%`,
                          zIndex: 20 + node.z + (isHov ? 20 : 0),
                          opacity: showInteractive ? 1 : 0,
                          pointerEvents: showInteractive ? 'auto' : 'none',
                        }}
                        aria-label={`${meta.label}: ${meta.objectTitle} — ${meta.microcopy}. Open section.`}
                        onMouseEnter={() => setHoveredInterest(node.id)}
                        onMouseLeave={() => setHoveredInterest((cur) => (cur === node.id ? null : cur))}
                        onFocus={() => setHoveredInterest(node.id)}
                        onBlur={() => setHoveredInterest((cur) => (cur === node.id ? null : cur))}
                        onClick={() => onSelectInterest(node.id)}
                      >
                        <span
                          className={`night-chip night-chip-${node.labelPos} ${node.id === 'united' ? 'united' : ''} ${isHov ? 'hovered' : ''}`}
                          aria-hidden="true"
                        >
                          <span>{meta.label}</span>
                          {isHov && <span className="night-chip-sub">· {meta.microcopy}</span>}
                        </span>
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </div>

          {/* Mode-aware left scrim for crisp hero copy */}
          <div className={`hero-scrim ${isDay ? '' : 'night'}`} aria-hidden="true" />

          {/* Hero copy — exact required text for each mode */}
          <div
            className={`hero-copy ${isTransitioning ? 'transitioning' : ''}`}
            key={mode}
          >
            {isDay ? (
              <>
                <div className="hero-kicker">
                  <span className="hero-kicker-rule" aria-hidden="true" />
                  <span>{SITE_META.projectName}</span>
                </div>
                <h1 className="hero-headline">{SITE_META.heroHeadline}</h1>
                <p className="hero-byline">{SITE_META.candidateName}</p>
                <p className="hero-supporting">{SITE_META.supportingLine}</p>
                <div className="hero-ctas">
                  <button type="button" className="btn-primary" onClick={onExploreCollection}>
                    {SITE_META.primaryCta}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => onSwitchMode('night')}>
                    <Moon size={15} aria-hidden="true" />
                    {SITE_META.secondaryCta}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="hero-kicker">
                  <span className="hero-kicker-rule" aria-hidden="true" />
                  <span>{AFTER_HOURS_HERO.eyebrow}</span>
                </div>
                <h1 className="hero-headline">{AFTER_HOURS_HERO.headline}</h1>
                <p className="hero-supporting">{AFTER_HOURS_HERO.supporting}</p>
                <div className="hero-ctas">
                  <button type="button" className="btn-primary" onClick={onExploreMyWorld}>
                    {AFTER_HOURS_HERO.primaryCta}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => onSwitchMode('day')}>
                    <Sun size={15} aria-hidden="true" />
                    {AFTER_HOURS_HERO.secondaryCta}
                  </button>
                </div>
                <div className="hero-hint" aria-live="polite">
                  <span className="hero-hint-dot" aria-hidden="true" />
                  <span>{AFTER_HOURS_HERO.interactionHint}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ===== MOBILE / NARROW STACKED HERO ===== */}
      <div className="terrace-mobile-only mobile-hero">
        {isDay ? (
          <>
            <div className="mobile-hero-banner">
              <div className="hero-kicker">
                <span className="hero-kicker-rule" aria-hidden="true" />
                <span>{SITE_META.projectName}</span>
              </div>
              <h1>{SITE_META.heroHeadline}</h1>
              <p className="hero-byline" style={{ marginTop: 8 }}>{SITE_META.candidateName}</p>
              <p className="hero-supporting">{SITE_META.supportingLine}</p>
              <div className="hero-ctas">
                <button type="button" className="btn-primary" onClick={onExploreCollection}>
                  {SITE_META.primaryCta}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
                <button type="button" className="btn-secondary" onClick={() => onSwitchMode('night')}>
                  <Moon size={14} aria-hidden="true" />
                  {SITE_META.secondaryCta}
                </button>
              </div>
            </div>

            <div className="mobile-line-section">
              <div className="mobile-line-header">
                <div>
                  <span className="mono-label">The Line · {daySlide + 1} / {CASE_STUDIES.length}</span>
                  <p style={{ fontSize: '0.84rem', color: 'var(--charcoal-soft)', marginTop: 2 }}>
                    Tap any garment to open its case study.
                  </p>
                </div>
                <div className="mobile-line-controls">
                  <button
                    type="button"
                    className="circle-btn"
                    aria-label="Previous garment"
                    disabled={daySlide === 0}
                    onClick={() => scrollCarousel(dayCarouselRef, daySlide, setDaySlide, -1, CASE_STUDIES.length)}
                    style={{ opacity: daySlide === 0 ? 0.4 : 1 }}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="circle-btn"
                    aria-label="Next garment"
                    disabled={daySlide === CASE_STUDIES.length - 1}
                    onClick={() => scrollCarousel(dayCarouselRef, daySlide, setDaySlide, 1, CASE_STUDIES.length)}
                    style={{ opacity: daySlide === CASE_STUDIES.length - 1 ? 0.4 : 1 }}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div className="mobile-rope-rail">
                <div className="mobile-rope-line" aria-hidden="true" />
                <div
                  className="mobile-carousel"
                  ref={dayCarouselRef}
                  onScroll={() => {
                    const el = dayCarouselRef.current;
                    if (!el) return;
                    setDaySlide(Math.max(0, Math.min(CASE_STUDIES.length - 1, Math.round(el.scrollLeft / 234))));
                  }}
                  role="region"
                  aria-label="Garment clothesline carousel"
                >
                  {CASE_STUDIES.map((cs, i) => (
                    <button
                      key={cs.id}
                      type="button"
                      className="mobile-garment-card"
                      onClick={() => onSelectGarment(cs.id, null)}
                      aria-label={`${cs.index} ${cs.garmentName}: ${cs.competency}, ${cs.shortMetric}`}
                    >
                      <div className="mobile-garment-img-wrap">
                        <img src={cs.image} alt={cs.objectLabel} style={{ animationDelay: `${i * -0.8}s` }} />
                      </div>
                      <span className="mono-label">{cs.index} · {cs.objectLabel}</span>
                      <strong style={{ fontSize: '0.96rem', lineHeight: 1.2 }}>{cs.competency}</strong>
                      <span className="mono-num" style={{ fontSize: '0.8rem', color: 'var(--olive)', fontWeight: 500 }}>
                        {cs.shortMetric}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mobile-props-row mobile-props-single">
                <button type="button" className="mobile-prop-card mobile-prop-care" onClick={onOpenFirst90Days}>
                  <div
                    style={{
                      width: 48,
                      height: 44,
                      border: '1px dashed var(--border-strong)',
                      background: 'var(--brand-ivory)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      fontWeight: 500,
                      flexShrink: 0,
                    }}
                    aria-hidden="true"
                  >
                    90D
                  </div>
                  <div>
                    <span className="mono-label">Care Label</span>
                    <strong style={{ fontSize: '0.95rem', display: 'block' }}>First 90 Days</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--charcoal-muted)' }}>Proposed approach for DaMENSCH</span>
                  </div>
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="mobile-hero-banner mobile-hero-night">
              <div className="hero-kicker">
                <span className="hero-kicker-rule" aria-hidden="true" />
                <span>{AFTER_HOURS_HERO.eyebrow}</span>
              </div>
              <h1>{AFTER_HOURS_HERO.headline}</h1>
              <p className="hero-supporting">{AFTER_HOURS_HERO.supporting}</p>
              <div className="hero-ctas">
                <button type="button" className="btn-primary" onClick={onExploreMyWorld}>
                  {AFTER_HOURS_HERO.primaryCta}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
                <button type="button" className="btn-secondary" onClick={() => onSwitchMode('day')}>
                  <Sun size={14} aria-hidden="true" />
                  {AFTER_HOURS_HERO.secondaryCta}
                </button>
              </div>
            </div>

            <div className="mobile-line-section mobile-line-night">
              <div className="mobile-line-header">
                <div>
                  <span className="mono-label">The Terrace · {nightSlide + 1} / {PERSONAL_INTERESTS.length}</span>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    Tap any object to step inside.
                  </p>
                </div>
                <div className="mobile-line-controls">
                  <button
                    type="button"
                    className="circle-btn"
                    aria-label="Previous object"
                    disabled={nightSlide === 0}
                    onClick={() => scrollCarousel(nightCarouselRef, nightSlide, setNightSlide, -1, PERSONAL_INTERESTS.length)}
                    style={{ opacity: nightSlide === 0 ? 0.4 : 1 }}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="circle-btn"
                    aria-label="Next object"
                    disabled={nightSlide === PERSONAL_INTERESTS.length - 1}
                    onClick={() => scrollCarousel(nightCarouselRef, nightSlide, setNightSlide, 1, PERSONAL_INTERESTS.length)}
                    style={{ opacity: nightSlide === PERSONAL_INTERESTS.length - 1 ? 0.4 : 1 }}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div
                className="mobile-carousel"
                ref={nightCarouselRef}
                onScroll={() => {
                  const el = nightCarouselRef.current;
                  if (!el) return;
                  setNightSlide(Math.max(0, Math.min(PERSONAL_INTERESTS.length - 1, Math.round(el.scrollLeft / 234))));
                }}
                role="region"
                aria-label="After Hours terrace objects carousel"
              >
                {PERSONAL_INTERESTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="mobile-garment-card mobile-night-card"
                    onClick={() => onSelectInterest(item.id)}
                    aria-label={`${item.label}: ${item.objectTitle}. Open section.`}
                  >
                    <div className="mobile-garment-img-wrap" style={{ alignItems: 'center' }}>
                      <img src={item.thumbnail} alt={item.thumbnailAlt} style={{ animation: 'none', maxHeight: 155 }} />
                    </div>
                    <span className="mono-label">{item.objectTitle}</span>
                    <strong style={{ fontSize: '0.98rem', lineHeight: 1.2 }}>{item.label}</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--brand-orange)' }}>{item.microcopy}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* 30-second recruiter summary strip — ONLY in By Day mode */}
      {isDay && (
        <div className="terrace-quickbar">
          <div className="terrace-quickbar-inner">
            <div className="quickbar-stats" aria-label="Verified career snapshot">
              <span className="quickbar-stat">
                <strong>4+ yrs</strong> Growth, Category &amp; Ops
              </span>
              <span className="quickbar-stat">
                <strong>2×</strong> Subscriptions (Furlenco)
              </span>
              <span className="quickbar-stat">
                <strong>7% → 15%</strong> Inside-sales CVR
              </span>
              <span className="quickbar-stat">
                <strong>7–10%</strong> G2N (Rapido)
              </span>
              <span className="quickbar-stat">
                <strong>₹80 L/mo</strong> Furlenco Store
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
