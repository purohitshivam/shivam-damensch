import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { CASE_STUDIES, SITE_META, getCaseById, type GarmentId } from '../data/portfolio';
import {
  GARMENT_NODES,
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
  reducedMotion: boolean;
  onSelectGarment: (id: GarmentId, originEl: HTMLElement | null) => void;
  onOpenGrowthLab: () => void;
  onOpenFirst90Days: () => void;
  onExploreCollection: () => void;
  onViewCaseStudies: () => void;
  returnFocusId: GarmentId | null;
  onReturnFocusConsumed: () => void;
  hiddenGarment: GarmentId | null;
}

export function TerraceStage({
  reducedMotion,
  onSelectGarment,
  onOpenGrowthLab,
  onOpenFirst90Days,
  onExploreCollection,
  onViewCaseStudies,
  returnFocusId,
  onReturnFocusConsumed,
  hiddenGarment,
}: TerraceStageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const careLabelRef = useRef<HTMLButtonElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const garmentBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [hoveredGarment, setHoveredGarment] = useState<GarmentId | null>(null);
  const [hoveredBasket, setHoveredBasket] = useState(false);
  const [fallback2D, setFallback2D] = useState(false);
  const [stageBox, setStageBox] = useState({ width: STAGE_W, height: STAGE_H, scale: 1 });
  const [activeSlide, setActiveSlide] = useState(0);

  // Refs synced to animation loop so rAF never restarts on hover state change
  const hoveredGarmentRef = useRef<GarmentId | null>(null);
  const hoveredBasketRef = useRef(false);
  const hiddenGarmentRef = useRef<GarmentId | null>(null);
  const reducedMotionRef = useRef(reducedMotion);
  hoveredGarmentRef.current = hoveredGarment;
  hoveredBasketRef.current = hoveredBasket;
  hiddenGarmentRef.current = hiddenGarment;
  reducedMotionRef.current = reducedMotion;

  // Restore keyboard focus to originating garment when closing a case study
  useEffect(() => {
    if (returnFocusId) {
      const btn = garmentBtnRefs.current[returnFocusId];
      if (btn) {
        requestAnimationFrame(() => btn.focus());
      }
      onReturnFocusConsumed();
    }
  }, [returnFocusId, onReturnFocusConsumed]);

  // Compute responsive cover/contain stage sizing so 1280/1440/1920 show all 6 garments + basket + hero copy without clipping
  useEffect(() => {
    const updateSize = () => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      const vw = wrap.clientWidth;
      const vh = wrap.clientHeight;
      if (vw === 0 || vh === 0) return;

      // Scale uniformly so the full 16:9 stage covers the viewport cleanly,
      // clamping vertical overflow so the rack bottom & basket always stay visible.
      const scaleW = vw / STAGE_W;
      const scaleH = vh / STAGE_H;
      const scale = Math.max(scaleW, scaleH);
      setStageBox({
        width: STAGE_W * scale,
        height: STAGE_H * scale,
        scale,
      });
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

  // Initialize WebGL renderer + shared wind loop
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

      const dt = (now - lastTs) / 1000;
      lastTs = now;

      renderer.resize(canvas.clientWidth || STAGE_W, canvas.clientHeight || STAGE_H);
      const sample = wind.step(dt, reducedMotionRef.current);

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
          hoveredBasket: hoveredBasketRef.current,
          hiddenGarment: hiddenGarmentRef.current,
          entrance,
        },
        dt,
      );

      // Sync woven care label gentle pendulum sway directly with shared wind
      if (careLabelRef.current) {
        const deg = reducedMotionRef.current
          ? 0
          : sample.wind * 4.2 + Math.sin(sample.time * 1.45 + 2.1) * 1.8;
        careLabelRef.current.style.transform = `translate(-50%, 0) rotate(${deg.toFixed(2)}deg)`;
      }
    };

    renderer
      .loadAssets(() => {
        entranceStart = performance.now();
      })
      .catch(() => {
        if (!isDisposed) setFallback2D(true);
      });

    rafId = requestAnimationFrame(tick);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      wrap.removeEventListener('pointermove', handlePointerMove);
      wrap.removeEventListener('pointerleave', handlePointerLeave);
      renderer.dispose();
    };
  }, [fallback2D]);

  // Compute static hitbox positions aligned to the resting catenary curve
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
    const y = ropePt.y - node.pegGripY * h;
    return { x, y, w: node.width, h };
  };

  const basketBox = {
    x: PROP_CONFIG.basket.x,
    y: PROP_CONFIG.basket.y,
    w: PROP_CONFIG.basket.w,
    h: getPropHeightNorm(PROP_CONFIG.basket.w, PROP_CONFIG.basket.aspect),
  };

  const scrollCarousel = (dir: -1 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    const nextIdx = Math.max(0, Math.min(CASE_STUDIES.length - 1, activeSlide + dir));
    setActiveSlide(nextIdx);
    el.scrollTo({ left: nextIdx * 234, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / 234);
    if (idx !== activeSlide) setActiveSlide(Math.max(0, Math.min(CASE_STUDIES.length - 1, idx)));
  };

  // Shift stage slightly right-anchored when viewport is slightly narrower than 16:9 so the 6th garment & care label stay inside viewport
  const horizontalShift =
    wrapRef.current && stageBox.width > wrapRef.current.clientWidth
      ? Math.min((stageBox.width - wrapRef.current.clientWidth) * 0.3, 40)
      : 0;

  return (
    <section className="terrace-section" aria-label="Interactive rooftop terrace portfolio">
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
              <canvas
                ref={canvasRef}
                className="terrace-canvas"
                aria-hidden="true"
              />
            ) : (
              /* Graceful 2D layered fallback if WebGL is unavailable */
              <div className="terrace-canvas" aria-hidden="true" style={{ position: 'relative' }}>
                <img
                  src="/assets/terrace-plate.webp"
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <img
                  src={PROP_CONFIG.palm.src}
                  alt=""
                  style={{
                    position: 'absolute',
                    left: `${PROP_CONFIG.palm.x * 100}%`,
                    top: `${PROP_CONFIG.palm.y * 100}%`,
                    width: `${PROP_CONFIG.palm.w * 100}%`,
                  }}
                />
                <img
                  src={PROP_CONFIG.bougainvillea.src}
                  alt=""
                  style={{
                    position: 'absolute',
                    left: `${PROP_CONFIG.bougainvillea.x * 100}%`,
                    top: `${PROP_CONFIG.bougainvillea.y * 100}%`,
                    width: `${PROP_CONFIG.bougainvillea.w * 100}%`,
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
                <img
                  src={PROP_CONFIG.basket.src}
                  alt=""
                  style={{
                    position: 'absolute',
                    left: `${basketBox.x * 100}%`,
                    top: `${basketBox.y * 100}%`,
                    width: `${basketBox.w * 100}%`,
                  }}
                />
              </div>
            )}

            {/* Semantic accessible button overlay synchronized with stage coordinates */}
            <div className="stage-overlay">
              {GARMENT_NODES.map((node) => {
                const cs = getCaseById(node.id);
                const box = getRestingGarmentBox(node);
                const isHov = hoveredGarment === node.id;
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
                    className={`stage-hotspot ${isHov ? 'is-hovered' : ''}`}
                    style={{
                      left: `${(box.x - 0.004) * 100}%`,
                      top: `${(box.y - 0.004) * 100}%`,
                      width: `${(box.w + 0.008) * 100}%`,
                      height: `${(box.h + 0.014) * 100}%`,
                    }}
                    aria-label={`${cs.index} ${cs.garmentName}: ${cs.competency}, ${cs.shortMetric}. Open case study.`}
                    onMouseEnter={() => setHoveredGarment(node.id)}
                    onMouseLeave={() => setHoveredGarment((cur) => (cur === node.id ? null : cur))}
                    onFocus={() => setHoveredGarment(node.id)}
                    onBlur={() => setHoveredGarment((cur) => (cur === node.id ? null : cur))}
                    onClick={(e) => onSelectGarment(node.id, e.currentTarget)}
                  >
                    <span className="garment-pip" aria-hidden="true">
                      {cs.index}
                    </span>
                    <span className={tagClass} role="tooltip">
                      <span className="garment-tag-index">
                        <span>{cs.index} · {cs.objectLabel}</span>
                      </span>
                      <span className="garment-tag-title">{cs.competency}</span>
                      <span className="garment-tag-metric">{cs.shortMetric}</span>
                    </span>
                  </button>
                );
              })}

              {/* Woven laundry basket -> Growth Lab */}
              <button
                type="button"
                className="stage-hotspot"
                style={{
                  left: `${basketBox.x * 100}%`,
                  top: `${basketBox.y * 100}%`,
                  width: `${basketBox.w * 100}%`,
                  height: `${basketBox.h * 100}%`,
                }}
                aria-label="Growth Lab: six prospective growth hypotheses for DaMENSCH. Open Growth Lab."
                onMouseEnter={() => setHoveredBasket(true)}
                onMouseLeave={() => setHoveredBasket(false)}
                onFocus={() => setHoveredBasket(true)}
                onBlur={() => setHoveredBasket(false)}
                onClick={onOpenGrowthLab}
              >
                <span className="prop-chip" aria-hidden="true">
                  <Sparkles size={12} />
                  <span>Growth Lab</span>
                  <span className="mono-label">· 6 tests</span>
                </span>
              </button>

              {/* Tactile woven Care Label -> First 90 Days */}
              <button
                ref={careLabelRef}
                type="button"
                className="care-label-btn"
                style={{
                  left: `${PROP_CONFIG.careLabel.x * 100}%`,
                  top: `${PROP_CONFIG.careLabel.y * 100}%`,
                  transform: 'translate(-50%, 0)',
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
            </div>
          </div>

          {/* Soft left scrim + editorial headline in left 28-35% */}
          <div className="hero-scrim" aria-hidden="true" />
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="hero-kicker-rule" aria-hidden="true" />
              <span>{SITE_META.projectName}</span>
            </div>
            <h1 className="hero-headline">{SITE_META.heroHeadline}</h1>
            <p className="hero-supporting">{SITE_META.supportingLine}</p>
            <p className="hero-secondary">{SITE_META.secondaryLine}</p>
            <div className="hero-ctas">
              <button type="button" className="btn-primary" onClick={onExploreCollection}>
                {SITE_META.primaryCta}
                <ArrowRight size={16} />
              </button>
              <button type="button" className="btn-secondary" onClick={onViewCaseStudies}>
                {SITE_META.secondaryCta}
              </button>
            </div>
            <div className="hero-hint" aria-live="polite">
              <span className="hero-hint-dot" aria-hidden="true" />
              <span>{SITE_META.interactionHint}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ===== MOBILE / NARROW STACKED HERO + SWIPEABLE LINE ===== */}
      <div className="terrace-mobile-only mobile-hero">
        <div className="mobile-hero-banner">
          <div className="hero-kicker">
            <span className="hero-kicker-rule" aria-hidden="true" />
            <span>{SITE_META.projectName}</span>
          </div>
          <h1>{SITE_META.heroHeadline}</h1>
          <p className="hero-supporting">{SITE_META.supportingLine}</p>
          <p className="hero-secondary">{SITE_META.secondaryLine}</p>
          <div className="hero-ctas">
            <button type="button" className="btn-primary" onClick={onExploreCollection}>
              {SITE_META.primaryCta}
              <ArrowRight size={15} />
            </button>
            <button type="button" className="btn-secondary" onClick={onViewCaseStudies}>
              {SITE_META.secondaryCta}
            </button>
          </div>
        </div>

        <div className="mobile-line-section">
          <div className="mobile-line-header">
            <div>
              <span className="mono-label">The Line · {activeSlide + 1} / {CASE_STUDIES.length}</span>
              <p style={{ fontSize: '0.84rem', color: 'var(--charcoal-soft)', marginTop: 2 }}>
                Tap any garment to open its case study.
              </p>
            </div>
            <div className="mobile-line-controls">
              <button
                type="button"
                className="circle-btn"
                aria-label="Previous garment"
                disabled={activeSlide === 0}
                onClick={() => scrollCarousel(-1)}
                style={{ opacity: activeSlide === 0 ? 0.4 : 1 }}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="circle-btn"
                aria-label="Next garment"
                disabled={activeSlide === CASE_STUDIES.length - 1}
                onClick={() => scrollCarousel(1)}
                style={{ opacity: activeSlide === CASE_STUDIES.length - 1 ? 0.4 : 1 }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="mobile-rope-rail">
            <div className="mobile-rope-line" aria-hidden="true" />
            <div
              className="mobile-carousel"
              ref={carouselRef}
              onScroll={handleCarouselScroll}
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
                    <img
                      src={cs.image}
                      alt={cs.objectLabel}
                      style={{ animationDelay: `${i * -0.8}s` }}
                    />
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

          <div className="mobile-props-row">
            <button type="button" className="mobile-prop-card" onClick={onOpenGrowthLab}>
              <img src="/assets/prop-basket.webp" alt="Woven laundry basket" />
              <span className="mono-label">The Basket</span>
              <strong style={{ fontSize: '0.92rem' }}>Growth Lab</strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--charcoal-muted)' }}>6 DaMENSCH hypotheses</span>
            </button>
            <button type="button" className="mobile-prop-card" onClick={onOpenFirst90Days}>
              <div
                style={{
                  width: 48,
                  height: 44,
                  border: '1px dashed var(--border-strong)',
                  background: '#f9f3e6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  fontWeight: 500,
                }}
                aria-hidden="true"
              >
                90D
              </div>
              <span className="mono-label">Care Label</span>
              <strong style={{ fontSize: '0.92rem' }}>First 90 Days</strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--charcoal-muted)' }}>Proposed working plan</span>
            </button>
          </div>
        </div>
      </div>

      {/* 30-second recruiter summary strip */}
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
              <strong>₹80L/mo</strong> Furlenco Store
            </span>
          </div>
          <span className="mono-label">Masters’ Union PGP · Verified résumé figures only</span>
        </div>
      </div>
    </section>
  );
}
