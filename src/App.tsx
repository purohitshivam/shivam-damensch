import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, Moon, Pause, Play, Sun, Volume2, VolumeX, X } from 'lucide-react';
import {
  CASE_STUDIES,
  CONTACT_CONFIG,
  SITE_META,
  getCaseById,
  type GarmentId,
  type InterestId,
  type RouteView,
  type SiteMode,
} from './data/portfolio';
import { AFTER_HOURS_HERO, PERSONAL_INTERESTS, getInterestById } from './data/personal';
import { AmbientAudio } from './scene/audio';
import { TerraceStage } from './components/TerraceStage';
import { CollectionIndex } from './components/CollectionIndex';
import { MyWorldIndex } from './components/MyWorldIndex';
import { CaseStudyView } from './components/CaseStudyView';
import { InterestDetailView } from './components/InterestDetailView';
import { First90DaysView } from './components/First90DaysView';
import { AboutView } from './components/AboutView';
import { Wordmark } from './components/Wordmark';

const VALID_CASE_IDS = new Set<string>(CASE_STUDIES.map((c) => c.id));
const VALID_INTEREST_IDS = new Set<string>(PERSONAL_INTERESTS.map((i) => i.id));

function parseLocation(): RouteView {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  const params = new URLSearchParams(window.location.search);

  // Retired Growth Lab bookmark redirects cleanly to By Day terrace
  if (raw === 'growth-lab') {
    window.history.replaceState(null, '', `${window.location.pathname}#/`);
    return { type: 'terrace', mode: 'day' };
  }

  if (raw === 'after-hours') return { type: 'terrace', mode: 'night' };
  if (raw === 'after-hours/my-world') return { type: 'terrace', mode: 'night' };
  if (raw === 'after-hours/about') return { type: 'about', mode: 'night' };
  if (raw.startsWith('after-hours/')) {
    const id = raw.slice('after-hours/'.length);
    if (VALID_INTEREST_IDS.has(id)) return { type: 'interest', id: id as InterestId };
    return { type: 'terrace', mode: 'night' };
  }

  if (raw === 'first-90-days') return { type: 'first-90-days' };
  if (raw === 'about') return { type: 'about', mode: 'day' };
  if (raw === 'collection') return { type: 'terrace', mode: 'day' };
  if (raw.startsWith('case/')) {
    const id = raw.slice(5);
    if (VALID_CASE_IDS.has(id)) return { type: 'case', id: id as GarmentId };
  }

  // Explicit shareable query param ?mode=after-hours (root URL without it ALWAYS defaults to By Day)
  if (!raw && params.get('mode') === 'after-hours') {
    window.history.replaceState(null, '', `${window.location.pathname}#/after-hours`);
    return { type: 'terrace', mode: 'night' };
  }

  return { type: 'terrace', mode: 'day' };
}

function getModeForView(view: RouteView): SiteMode {
  switch (view.type) {
    case 'terrace':
    case 'about':
      return view.mode;
    case 'interest':
    case 'my-world':
      return 'night';
    default:
      return 'day';
  }
}

function toHash(view: RouteView): string {
  switch (view.type) {
    case 'terrace':
      return view.mode === 'night' ? '#/after-hours' : '#/';
    case 'case':
      return `#/case/${view.id}`;
    case 'first-90-days':
      return '#/first-90-days';
    case 'about':
      return view.mode === 'night' ? '#/after-hours/about' : '#/about';
    case 'collection':
      return '#/collection';
    case 'interest':
      return `#/after-hours/${view.id}`;
    case 'my-world':
      return '#/after-hours/my-world';
  }
}

interface FlightState {
  id: GarmentId;
  src: string;
  rect: { left: number; top: number; width: number; height: number };
  launched: boolean;
}

export function App() {
  const [view, setView] = useState<RouteView>(() => parseLocation());
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [motionOff, setMotionOff] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });
  const [returnFocusGarmentId, setReturnFocusGarmentId] = useState<GarmentId | null>(null);
  const [returnFocusInterestId, setReturnFocusInterestId] = useState<InterestId | null>(null);
  const [flight, setFlight] = useState<FlightState | null>(null);

  const lastGarmentRef = useRef<GarmentId | null>(null);
  const lastInterestRef = useRef<InterestId | null>(null);
  const audioRef = useRef<AmbientAudio | null>(null);
  const flightTimerRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  const mode = getModeForView(view);
  const isDay = mode === 'day';

  // Apply mode attribute on <html> so all CSS tokens and scrollbars match smoothly
  useEffect(() => {
    document.documentElement.setAttribute('data-mode', mode);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', mode === 'night' ? '#000000' : '#F5F1EC');
    }
    audioRef.current?.setMode(mode);
  }, [mode]);

  // Mode & route-specific page title
  useEffect(() => {
    if (view.type === 'case') {
      const cs = getCaseById(view.id);
      document.title = `${cs.garmentName} — DaSHIVAM | ${SITE_META.candidateName}`;
    } else if (view.type === 'interest') {
      const meta = getInterestById(view.id);
      document.title = `${meta.label} — DaSHIVAM | After Hours`;
    } else if (view.type === 'first-90-days') {
      document.title = `First 90 Days — DaSHIVAM | ${SITE_META.candidateName}`;
    } else if (mode === 'night') {
      document.title = `DaSHIVAM — ${SITE_META.candidateName} | After Hours`;
    } else {
      document.title = `DaSHIVAM — ${SITE_META.candidateName} | ${SITE_META.projectName}`;
    }
  }, [view, mode]);

  const triggerModeTransition = useCallback(() => {
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    if (motionOff) {
      setIsTransitioning(false);
      return;
    }
    setIsTransitioning(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 1150);
  }, [motionOff]);

  // Browser Back / Forward & direct hash link reconciliation
  useEffect(() => {
    const onHashChange = () => {
      const next = parseLocation();
      const prevMode = document.documentElement.getAttribute('data-mode') as SiteMode | null;
      const nextMode = getModeForView(next);
      if (prevMode && prevMode !== nextMode) {
        triggerModeTransition();
      }
      setView(next);
      setMobileMenuOpen(false);

      if (next.type === 'terrace') {
        if (window.location.hash === '#/collection') {
          requestAnimationFrame(() => {
            document.getElementById('collection')?.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth' });
          });
        } else if (window.location.hash === '#/after-hours/my-world') {
          requestAnimationFrame(() => {
            document.getElementById('my-world')?.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth' });
          });
        } else if (next.mode === 'day' && lastGarmentRef.current) {
          setReturnFocusGarmentId(lastGarmentRef.current);
          lastGarmentRef.current = null;
        } else if (next.mode === 'night' && lastInterestRef.current) {
          setReturnFocusInterestId(lastInterestRef.current);
          lastInterestRef.current = null;
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [motionOff, triggerModeTransition]);

  // Initial scroll if landing directly on anchor index hash
  useEffect(() => {
    if (window.location.hash === '#/collection') {
      setTimeout(() => document.getElementById('collection')?.scrollIntoView({ behavior: 'auto' }), 120);
    } else if (window.location.hash === '#/after-hours/my-world') {
      setTimeout(() => document.getElementById('my-world')?.scrollIntoView({ behavior: 'auto' }), 120);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      if (flightTimerRef.current !== null) window.clearTimeout(flightTimerRef.current);
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const navigate = useCallback(
    (next: RouteView) => {
      setMobileMenuOpen(false);
      const nextMode = getModeForView(next);
      if (nextMode !== mode) {
        triggerModeTransition();
      }

      if (next.type === 'collection') {
        if (view.type !== 'terrace' || view.mode !== 'day') {
          window.location.hash = '#/collection';
          setView({ type: 'terrace', mode: 'day' });
          requestAnimationFrame(() => {
            document.getElementById('collection')?.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth' });
          });
        } else {
          document.getElementById('collection')?.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth' });
        }
        return;
      }

      if (next.type === 'my-world') {
        if (view.type !== 'terrace' || view.mode !== 'night') {
          window.location.hash = '#/after-hours/my-world';
          setView({ type: 'terrace', mode: 'night' });
          requestAnimationFrame(() => {
            document.getElementById('my-world')?.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth' });
          });
        } else {
          document.getElementById('my-world')?.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth' });
        }
        return;
      }

      const targetHash = toHash(next);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      } else {
        setView(next);
      }

      if (next.type === 'terrace') {
        window.scrollTo({ top: 0, behavior: motionOff ? 'auto' : 'smooth' });
        if (next.mode === 'day' && lastGarmentRef.current) {
          setReturnFocusGarmentId(lastGarmentRef.current);
          lastGarmentRef.current = null;
        } else if (next.mode === 'night' && lastInterestRef.current) {
          setReturnFocusInterestId(lastInterestRef.current);
          lastInterestRef.current = null;
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [mode, motionOff, triggerModeTransition, view],
  );

  const goHome = useCallback(() => {
    lastGarmentRef.current = null;
    lastInterestRef.current = null;
    setFlight(null);
    setMobileMenuOpen(false);
    if (mode !== 'day') {
      triggerModeTransition();
    }
    if (window.location.hash !== '#/') {
      window.location.hash = '#/';
    }
    setView({ type: 'terrace', mode: 'day' });
    window.scrollTo({ top: 0, behavior: motionOff ? 'auto' : 'smooth' });
  }, [mode, motionOff, triggerModeTransition]);

  const switchMode = useCallback(
    (target: SiteMode) => {
      if (target === mode && view.type === 'terrace') return;
      // Clear stale garment/interest focus refs when switching across modes
      lastGarmentRef.current = null;
      lastInterestRef.current = null;
      setFlight(null);
      navigate({ type: 'terrace', mode: target });
    },
    [mode, navigate, view.type],
  );

  // Escape closes mobile drawer or active detail panel back to current mode's terrace
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        return;
      }
      if (view.type !== 'terrace') {
        navigate({ type: 'terrace', mode });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen, mode, navigate, view.type]);

  const handleSelectGarment = useCallback(
    (id: GarmentId, originEl: HTMLElement | null) => {
      lastGarmentRef.current = id;
      const cs = getCaseById(id);

      if (originEl && !motionOff && window.innerWidth > 900) {
        const r = originEl.getBoundingClientRect();
        setFlight({
          id,
          src: cs.image,
          rect: { left: r.left, top: r.top, width: r.width, height: r.height },
          launched: false,
        });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setFlight((cur) => (cur ? { ...cur, launched: true } : null));
          });
        });
        if (flightTimerRef.current !== null) window.clearTimeout(flightTimerRef.current);
        flightTimerRef.current = window.setTimeout(() => {
          setFlight(null);
          navigate({ type: 'case', id });
        }, 420);
      } else {
        navigate({ type: 'case', id });
      }
    },
    [motionOff, navigate],
  );

  const handleSelectInterest = useCallback(
    (id: InterestId) => {
      lastInterestRef.current = id;
      navigate({ type: 'interest', id });
    },
    [navigate],
  );

  const pauseAmbient = useCallback(() => {
    if (audioRef.current?.isEnabled()) {
      audioRef.current.setEnabled(false);
      setAudioOn(false);
    }
  }, []);

  const toggleAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new AmbientAudio();
      audioRef.current.setMode(mode);
    }
    const next = !audioOn;
    audioRef.current.setEnabled(next);
    setAudioOn(audioRef.current.isEnabled());
  };

  const isHeaderSolid = view.type !== 'terrace' || scrolled || mobileMenuOpen;

  return (
    <div className={`app-root ${motionOff ? 'reduced-motion' : ''}`} data-mode={mode}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {/* Compact persistent mode-aware header */}
      <header className={`site-header ${isHeaderSolid ? 'solid' : 'over-terrace'}`}>
        <button
          type="button"
          className="brand-mark"
          onClick={goHome}
          title="Go to homepage"
          aria-label="DaSHIVAM — Shivam Purohit, go to homepage"
        >
          <Wordmark size="header" />
        </button>

        {/* Mode-appropriate desktop navigation */}
        <nav className="header-nav" aria-label={isDay ? 'Professional navigation' : 'After Hours navigation'}>
          {isDay ? (
            <>
              <button
                type="button"
                className="nav-link"
                aria-current={view.type === 'case' ? 'page' : undefined}
                onClick={() => navigate({ type: 'collection' })}
              >
                The Collection
              </button>
              <button
                type="button"
                className="nav-link"
                aria-current={view.type === 'first-90-days' ? 'page' : undefined}
                onClick={() => navigate({ type: 'first-90-days' })}
              >
                First 90 Days
              </button>
              <button
                type="button"
                className="nav-link"
                aria-current={view.type === 'about' ? 'page' : undefined}
                onClick={() => navigate({ type: 'about', mode: 'day' })}
              >
                About
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="nav-link"
                aria-current={view.type === 'interest' ? 'page' : undefined}
                onClick={() => navigate({ type: 'my-world' })}
              >
                My World
              </button>
              <button
                type="button"
                className="nav-link"
                aria-current={view.type === 'about' ? 'page' : undefined}
                onClick={() => navigate({ type: 'about', mode: 'night' })}
              >
                About
              </button>
            </>
          )}
        </nav>

        <div className="header-controls">
          {/* Persistent two-state By Day / After Hours segmented pill (always visible on mobile too!) */}
          <div className="mode-switch" role="group" aria-label="Switch portfolio mode">
            <span className={`mode-switch-thumb ${isDay ? 'day' : 'night'}`} aria-hidden="true" />
            <button
              type="button"
              className={`mode-switch-btn ${isDay ? 'active' : ''}`}
              aria-pressed={isDay}
              aria-label="By Day — Professional portfolio"
              onClick={() => switchMode('day')}
            >
              <Sun size={14} aria-hidden="true" />
              <span className="mode-switch-label">By Day</span>
            </button>
            <button
              type="button"
              className={`mode-switch-btn ${!isDay ? 'active' : ''}`}
              aria-pressed={!isDay}
              aria-label="After Hours — Personal world"
              onClick={() => switchMode('night')}
            >
              <Moon size={14} aria-hidden="true" />
              <span className="mode-switch-label">After Hours</span>
            </button>
          </div>

          <button
            type="button"
            className="icon-pill"
            aria-pressed={motionOff}
            aria-label={motionOff ? 'Enable breeze animation' : 'Turn off motion'}
            title={motionOff ? 'Enable breeze animation' : 'Turn off motion'}
            onClick={() => setMotionOff((m) => !m)}
          >
            {motionOff ? <Play size={13} /> : <Pause size={13} />}
            <span className="icon-pill-label">{motionOff ? 'Motion on' : 'Motion off'}</span>
          </button>

          <button
            type="button"
            className="icon-pill"
            aria-pressed={audioOn}
            aria-label={audioOn ? 'Mute ambient terrace sound' : 'Enable subtle ambient terrace sound'}
            title="Ambient terrace breeze (default off)"
            onClick={toggleAudio}
          >
            {audioOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span className="icon-pill-label">{audioOn ? 'Sound on' : 'Sound'}</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((o) => !o)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mode-aware mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav className="mobile-drawer" aria-label="Mobile navigation">
          <div className="mobile-drawer-prefs">
            <button
              type="button"
              className="icon-pill"
              aria-pressed={motionOff}
              onClick={() => setMotionOff((m) => !m)}
            >
              {motionOff ? <Play size={14} /> : <Pause size={14} />}
              <span className="icon-pill-label">{motionOff ? 'Motion on' : 'Motion off'}</span>
            </button>
            <button
              type="button"
              className="icon-pill"
              aria-pressed={audioOn}
              onClick={toggleAudio}
            >
              {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span className="icon-pill-label">{audioOn ? 'Sound on' : 'Sound off'}</span>
            </button>
          </div>
          {isDay ? (
            <>
              <button type="button" onClick={() => navigate({ type: 'terrace', mode: 'day' })}>
                <span>The Terrace</span>
                <span className="mono-label">By Day</span>
              </button>
              <button type="button" onClick={() => navigate({ type: 'collection' })}>
                <span>The Collection</span>
                <span className="mono-label">6 cases</span>
              </button>
              <button type="button" onClick={() => navigate({ type: 'first-90-days' })}>
                <span>First 90 Days</span>
                <span className="mono-label">Care label</span>
              </button>
              <button type="button" onClick={() => navigate({ type: 'about', mode: 'day' })}>
                <span>About</span>
                <span className="mono-label">Career at a glance</span>
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => navigate({ type: 'terrace', mode: 'night' })}>
                <span>The Terrace</span>
                <span className="mono-label">After Hours</span>
              </button>
              <button type="button" onClick={() => navigate({ type: 'my-world' })}>
                <span>My World</span>
                <span className="mono-label">6 interests</span>
              </button>
              <button type="button" onClick={() => navigate({ type: 'about', mode: 'night' })}>
                <span>About</span>
                <span className="mono-label">Personal</span>
              </button>
              <button type="button" onClick={() => switchMode('day')}>
                <span>Back to work</span>
                <span className="mono-label">By Day</span>
              </button>
            </>
          )}
          <a href={CONTACT_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer">
            <span>LinkedIn</span>
            <span className="mono-label">External ↗</span>
          </a>
        </nav>
      )}

      {/* Flying garment transition layer (By Day) */}
      {flight && (
        <img
          src={flight.src}
          alt=""
          aria-hidden="true"
          className="garment-flight"
          style={
            flight.launched
              ? {
                  left: '50%',
                  top: '44%',
                  width: `${Math.min(flight.rect.width * 1.9, 320)}px`,
                  height: `${Math.min(flight.rect.height * 1.9, 380)}px`,
                  objectFit: 'contain',
                  transform: 'translate(-50%, -50%) scale(1.06)',
                  opacity: 0.12,
                  filter: 'drop-shadow(0 28px 40px rgba(37,37,34,0.28))',
                }
              : {
                  left: `${flight.rect.left}px`,
                  top: `${flight.rect.top}px`,
                  width: `${flight.rect.width}px`,
                  height: `${flight.rect.height}px`,
                  objectFit: 'contain',
                  transform: 'translate(0, 0) scale(1)',
                  opacity: 1,
                  filter: 'drop-shadow(0 10px 18px rgba(37,37,34,0.18))',
                }
          }
        />
      )}

      {/* Main view router */}
      <main id="main-content">
        {view.type === 'terrace' && (
          <>
            <TerraceStage
              mode={mode}
              isTransitioning={isTransitioning}
              reducedMotion={motionOff}
              onSelectGarment={handleSelectGarment}
              onSelectInterest={handleSelectInterest}
              onOpenFirst90Days={() => navigate({ type: 'first-90-days' })}
              onExploreCollection={() => navigate({ type: 'collection' })}
              onExploreMyWorld={() => navigate({ type: 'my-world' })}
              onSwitchMode={switchMode}
              returnFocusGarmentId={returnFocusGarmentId}
              onReturnFocusGarmentConsumed={() => setReturnFocusGarmentId(null)}
              returnFocusInterestId={returnFocusInterestId}
              onReturnFocusInterestConsumed={() => setReturnFocusInterestId(null)}
              hiddenGarment={flight?.id ?? null}
            />
            {isDay ? (
              <CollectionIndex
                onSelectCase={(id) => navigate({ type: 'case', id })}
                onOpenFirst90Days={() => navigate({ type: 'first-90-days' })}
                onOpenAbout={() => navigate({ type: 'about', mode: 'day' })}
                onSwitchToAfterHours={() => switchMode('night')}
              />
            ) : (
              <MyWorldIndex
                onSelectInterest={handleSelectInterest}
                onOpenNightAbout={() => navigate({ type: 'about', mode: 'night' })}
                onBackToWork={() => switchMode('day')}
              />
            )}
          </>
        )}

        {view.type === 'case' && (
          <CaseStudyView
            caseStudy={getCaseById(view.id)}
            onBack={() => navigate({ type: 'terrace', mode: 'day' })}
            onSelectCase={(id) => navigate({ type: 'case', id })}
          />
        )}

        {view.type === 'interest' && (
          <InterestDetailView
            id={view.id}
            reducedMotion={motionOff}
            onBack={() => navigate({ type: 'terrace', mode: 'night' })}
            onSelectInterest={handleSelectInterest}
            onPauseAmbient={pauseAmbient}
          />
        )}

        {view.type === 'first-90-days' && (
          <First90DaysView onBack={() => navigate({ type: 'terrace', mode: 'day' })} />
        )}

        {view.type === 'about' && (
          <AboutView
            mode={view.mode}
            onBack={() => navigate({ type: 'terrace', mode: view.mode })}
            onSelectCase={(id) => navigate({ type: 'case', id })}
            onOpenFirst90Days={() => navigate({ type: 'first-90-days' })}
            onSelectInterest={handleSelectInterest}
            onSwitchMode={switchMode}
            onExploreMyWorld={() => navigate({ type: 'my-world' })}
          />
        )}
      </main>

      {/* Mode-aware disclosure footer */}
      <footer className="site-footer">
        <div className="site-footer-inner">
          <div style={{ maxWidth: 640 }}>
            <div className="footer-brand-row">
              <button
                type="button"
                className="brand-mark"
                onClick={goHome}
                title="Go to homepage"
                aria-label="DaSHIVAM — Shivam Purohit, go to homepage"
              >
                <Wordmark size="footer" />
              </button>
              <span className="footer-brand-meta">
                {SITE_META.candidateName} · {isDay ? SITE_META.projectName : 'After Hours'}
              </span>
            </div>
            {!isDay && <p>{AFTER_HOURS_HERO.footerDisclosure}</p>}
          </div>
          <div className="footer-links">
            {isDay ? (
              <>
                <button type="button" onClick={() => navigate({ type: 'collection' })}>The Collection</button>
                <button type="button" onClick={() => navigate({ type: 'first-90-days' })}>First 90 Days</button>
                <button type="button" onClick={() => navigate({ type: 'about', mode: 'day' })}>About</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => navigate({ type: 'my-world' })}>My World</button>
                <button type="button" onClick={() => navigate({ type: 'about', mode: 'night' })}>About</button>
                <button type="button" onClick={() => switchMode('day')}>By Day</button>
              </>
            )}
            <a href={CONTACT_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
