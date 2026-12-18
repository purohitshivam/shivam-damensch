import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import {
  CASE_STUDIES,
  CONTACT_CONFIG,
  SITE_META,
  getCaseById,
  type GarmentId,
  type RouteView,
} from './data/portfolio';
import { AmbientAudio } from './scene/audio';
import { TerraceStage } from './components/TerraceStage';
import { CollectionIndex } from './components/CollectionIndex';
import { CaseStudyView } from './components/CaseStudyView';
import { GrowthLabView } from './components/GrowthLabView';
import { First90DaysView } from './components/First90DaysView';
import { AboutView } from './components/AboutView';

const VALID_IDS = new Set<string>(CASE_STUDIES.map((c) => c.id));

function parseHash(): RouteView {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw || raw === 'terrace') return { type: 'terrace' };
  if (raw === 'growth-lab') return { type: 'growth-lab' };
  if (raw === 'first-90-days') return { type: 'first-90-days' };
  if (raw === 'about') return { type: 'about' };
  if (raw === 'collection') return { type: 'terrace' };
  if (raw.startsWith('case/')) {
    const id = raw.slice(5);
    if (VALID_IDS.has(id)) return { type: 'case', id: id as GarmentId };
  }
  return { type: 'terrace' };
}

function toHash(view: RouteView): string {
  switch (view.type) {
    case 'terrace':
      return '#/';
    case 'case':
      return `#/case/${view.id}`;
    case 'growth-lab':
      return '#/growth-lab';
    case 'first-90-days':
      return '#/first-90-days';
    case 'about':
      return '#/about';
    case 'collection':
      return '#/collection';
  }
}

interface FlightState {
  id: GarmentId;
  src: string;
  rect: { left: number; top: number; width: number; height: number };
  launched: boolean;
}

export function App() {
  const [view, setView] = useState<RouteView>(() => parseHash());
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [motionOff, setMotionOff] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });
  const [returnFocusId, setReturnFocusId] = useState<GarmentId | null>(null);
  const [flight, setFlight] = useState<FlightState | null>(null);
  const lastOpenedGarmentRef = useRef<GarmentId | null>(null);
  const audioRef = useRef<AmbientAudio | null>(null);
  const flightTimerRef = useRef<number | null>(null);

  // Sync with browser Back / Forward & direct hash links
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setView(next);
      setMobileMenuOpen(false);
      if (next.type === 'terrace') {
        if (window.location.hash === '#/collection') {
          requestAnimationFrame(() => {
            document.getElementById('collection')?.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth' });
          });
        } else if (lastOpenedGarmentRef.current) {
          setReturnFocusId(lastOpenedGarmentRef.current);
          lastOpenedGarmentRef.current = null;
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [motionOff]);

  // Initial scroll if landing directly on #/collection
  useEffect(() => {
    if (window.location.hash === '#/collection') {
      setTimeout(() => {
        document.getElementById('collection')?.scrollIntoView({ behavior: 'auto' });
      }, 120);
    }
  }, []);

  // Track scroll for header surface transition over terrace
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cleanup ambient audio & timers on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      if (flightTimerRef.current !== null) window.clearTimeout(flightTimerRef.current);
    };
  }, []);

  const navigate = useCallback(
    (next: RouteView) => {
      setMobileMenuOpen(false);
      if (next.type === 'collection') {
        if (view.type !== 'terrace') {
          window.location.hash = '#/collection';
          setView({ type: 'terrace' });
          requestAnimationFrame(() => {
            document.getElementById('collection')?.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth' });
          });
        } else {
          document.getElementById('collection')?.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth' });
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
        if (lastOpenedGarmentRef.current) {
          setReturnFocusId(lastOpenedGarmentRef.current);
          lastOpenedGarmentRef.current = null;
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [motionOff, view.type],
  );

  // Close active view or mobile drawer with Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        return;
      }
      if (view.type !== 'terrace') {
        navigate({ type: 'terrace' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen, navigate, view.type]);

  const handleSelectGarment = useCallback(
    (id: GarmentId, originEl: HTMLElement | null) => {
      lastOpenedGarmentRef.current = id;
      const cs = getCaseById(id);

      // Gentle 460ms lift-off animation from the clothesline on desktop when motion is enabled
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

  const toggleAudio = () => {
    if (!audioRef.current) audioRef.current = new AmbientAudio();
    const next = !audioOn;
    audioRef.current.setEnabled(next);
    setAudioOn(audioRef.current.isEnabled());
  };

  const isHeaderSolid = view.type !== 'terrace' || scrolled || mobileMenuOpen;

  return (
    <div className={motionOff ? 'reduced-motion' : undefined}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {/* Compact persistent header */}
      <header className={`site-header ${isHeaderSolid ? 'solid' : 'over-terrace'}`}>
        <button
          type="button"
          className="brand-mark"
          onClick={() => navigate({ type: 'terrace' })}
          aria-label="Shivam Purohit — Return to interactive terrace"
        >
          <span className="brand-mark-name">{SITE_META.candidateName}</span>
          <span className="brand-mark-sub">For DaMENSCH · Brand &amp; Growth</span>
        </button>

        <nav className="header-nav" aria-label="Primary navigation">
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
            aria-current={view.type === 'growth-lab' ? 'page' : undefined}
            onClick={() => navigate({ type: 'growth-lab' })}
          >
            Growth Lab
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
            onClick={() => navigate({ type: 'about' })}
          >
            About
          </button>
        </nav>

        <div className="header-controls">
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
            aria-label={audioOn ? 'Mute ambient breeze sound' : 'Enable subtle ambient breeze sound'}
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

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav className="mobile-drawer" aria-label="Mobile navigation">
          <button type="button" onClick={() => navigate({ type: 'terrace' })}>
            <span>The Terrace</span>
            <span className="mono-label">Home</span>
          </button>
          <button type="button" onClick={() => navigate({ type: 'collection' })}>
            <span>The Collection</span>
            <span className="mono-label">6 cases</span>
          </button>
          <button type="button" onClick={() => navigate({ type: 'growth-lab' })}>
            <span>Growth Lab</span>
            <span className="mono-label">Basket</span>
          </button>
          <button type="button" onClick={() => navigate({ type: 'first-90-days' })}>
            <span>First 90 Days</span>
            <span className="mono-label">Care label</span>
          </button>
          <button type="button" onClick={() => navigate({ type: 'about' })}>
            <span>About</span>
            <span className="mono-label">Profile</span>
          </button>
          <a href={CONTACT_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer">
            <span>LinkedIn</span>
            <span className="mono-label">External ↗</span>
          </a>
        </nav>
      )}

      {/* Flying garment transition layer */}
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
              reducedMotion={motionOff}
              onSelectGarment={handleSelectGarment}
              onOpenGrowthLab={() => navigate({ type: 'growth-lab' })}
              onOpenFirst90Days={() => navigate({ type: 'first-90-days' })}
              onExploreCollection={() => navigate({ type: 'collection' })}
              onViewCaseStudies={() => navigate({ type: 'about' })}
              returnFocusId={returnFocusId}
              onReturnFocusConsumed={() => setReturnFocusId(null)}
              hiddenGarment={flight?.id ?? null}
            />
            <CollectionIndex
              onSelectCase={(id) => navigate({ type: 'case', id })}
              onOpenGrowthLab={() => navigate({ type: 'growth-lab' })}
              onOpenFirst90Days={() => navigate({ type: 'first-90-days' })}
              onOpenAbout={() => navigate({ type: 'about' })}
            />
          </>
        )}

        {view.type === 'case' && (
          <CaseStudyView
            caseStudy={getCaseById(view.id)}
            onBack={() => navigate({ type: 'terrace' })}
            onSelectCase={(id) => navigate({ type: 'case', id })}
            onOpenGrowthLab={() => navigate({ type: 'growth-lab' })}
          />
        )}

        {view.type === 'growth-lab' && (
          <GrowthLabView onBack={() => navigate({ type: 'terrace' })} />
        )}

        {view.type === 'first-90-days' && (
          <First90DaysView onBack={() => navigate({ type: 'terrace' })} />
        )}

        {view.type === 'about' && (
          <AboutView
            onBack={() => navigate({ type: 'terrace' })}
            onSelectCase={(id) => navigate({ type: 'case', id })}
            onOpenGrowthLab={() => navigate({ type: 'growth-lab' })}
            onOpenFirst90Days={() => navigate({ type: 'first-90-days' })}
          />
        )}
      </main>

      {/* Footer disclosure */}
      <footer className="site-footer">
        <div className="site-footer-inner">
          <div style={{ maxWidth: 640 }}>
            <strong style={{ color: 'var(--charcoal)', display: 'block', marginBottom: 4 }}>
              {SITE_META.projectName} — {SITE_META.candidateName}
            </strong>
            <p>{SITE_META.footerDisclosure}</p>
          </div>
          <div className="footer-links">
            <button type="button" onClick={() => navigate({ type: 'collection' })}>The Collection</button>
            <button type="button" onClick={() => navigate({ type: 'growth-lab' })}>Growth Lab</button>
            <button type="button" onClick={() => navigate({ type: 'first-90-days' })}>First 90 Days</button>
            <button type="button" onClick={() => navigate({ type: 'about' })}>About</button>
            <a href={CONTACT_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
