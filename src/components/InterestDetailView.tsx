import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Disc3,
  Film,
  Pause,
  Play,
  Utensils,
  X,
} from 'lucide-react';
import {
  PERSONAL_CONTENT,
  PERSONAL_INTERESTS,
  getInterestById,
  type ApprovedAudioTrack,
} from '../data/personal';
import type { InterestId } from '../data/portfolio';
import { PersonalityReflection } from './PersonalityReflection';

interface InterestDetailViewProps {
  id: InterestId;
  reducedMotion: boolean;
  onBack: () => void;
  onSelectInterest: (id: InterestId) => void;
  onPauseAmbient?: () => void;
}

function AudioTrackRow({ track }: { track: ApprovedAudioTrack }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = audioRef.current;
    return () => {
      if (el) el.pause();
    };
  }, []);

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      void el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  const fmt = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="audio-track-row">
      <audio
        ref={audioRef}
        src={track.audioPath}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onEnded={() => setPlaying(false)}
      />
      <button
        type="button"
        className="circle-btn"
        aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
        onClick={toggle}
      >
        {playing ? <Pause size={15} /> : <Play size={15} />}
      </button>
      <div style={{ flex: 1, minWidth: 160 }}>
        <strong style={{ display: 'block', fontSize: '0.95rem' }}>{track.title}</strong>
        {track.description && <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{track.description}</span>}
        {duration > 0 && (
          <input
            type="range"
            min={0}
            max={duration}
            step={0.5}
            value={current}
            aria-label={`Seek ${track.title}`}
            onChange={(e) => {
              const next = Number(e.target.value);
              if (audioRef.current) audioRef.current.currentTime = next;
              setCurrent(next);
            }}
            style={{ width: '100%', marginTop: 6, accentColor: 'var(--brand-orange)' }}
          />
        )}
      </div>
      <span className="mono-label">
        {fmt(current)} {duration > 0 ? `/ ${fmt(duration)}` : ''}
      </span>
    </div>
  );
}

export function InterestDetailView({
  id,
  reducedMotion,
  onBack,
  onSelectInterest,
  onPauseAmbient,
}: InterestDetailViewProps) {
  const meta = getInterestById(id);
  const idx = PERSONAL_INTERESTS.findIndex((i) => i.id === id);
  const prev = PERSONAL_INTERESTS[(idx - 1 + PERSONAL_INTERESTS.length) % PERSONAL_INTERESTS.length];
  const next = PERSONAL_INTERESTS[(idx + 1) % PERSONAL_INTERESTS.length];

  const [foodFilter, setFoodFilter] = useState<string>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [vinylSpinning, setVinylSpinning] = useState(!reducedMotion);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);

  // Unified lightbox list for the active gallery view (United, Food, or Photography)
  const lightboxItems =
    id === 'united'
      ? PERSONAL_CONTENT.manchesterUnited.approvedPhotos.map((p) => ({
          imagePath: p.imagePath,
          alt: p.alt,
          title: p.caption ?? 'Manchester United',
          caption: undefined as string | undefined,
        }))
      : id === 'food'
        ? PERSONAL_CONTENT.food.approvedPhotos.map((p) => ({
            imagePath: p.imagePath,
            alt: p.alt,
            title: p.caption ?? 'Food',
            caption: undefined as string | undefined,
          }))
        : PERSONAL_CONTENT.photography.photos.map((p) => ({
            imagePath: p.imagePath,
            alt: p.alt,
            title: p.title,
            caption: p.caption,
          }));

  // Reset lightbox and stop embedded playback when switching between interest views
  useEffect(() => {
    setLightboxIdx(null);
    setActiveVideoId(null);
  }, [id]);

  const handleSelectVideo = (videoId: string) => {
    if (activeVideoId === videoId) {
      setActiveVideoId(null);
      return;
    }
    setActiveVideoId(videoId);
    if (!reducedMotion) setVinylSpinning(true);
    onPauseAmbient?.();
    requestAnimationFrame(() => {
      playerRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
  };

  // Close lightbox with Escape or cycle with arrows
  useEffect(() => {
    if (lightboxIdx === null) return;
    const count = lightboxItems.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight' && count > 1) {
        setLightboxIdx((i) => (i === null ? 0 : (i + 1) % count));
      } else if (e.key === 'ArrowLeft' && count > 1) {
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + count) % count));
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightboxIdx, lightboxItems.length]);

  const themeClass = `interest-theme-${id}`;

  return (
    <article className={`view-shell night-view-shell ${themeClass}`} aria-labelledby="interest-title">
      {/* Subtle shutter-curtain transition on Photography (no white flash) */}
      {id === 'photography' && !reducedMotion && <div className="shutter-curtain" aria-hidden="true" />}

      <div className="view-container">
        <div className="view-topbar">
          <button type="button" className="back-btn" onClick={onBack}>
            <ArrowLeft size={15} />
            Back to terrace
          </button>
          <span className="mono-label">After Hours · {meta.objectTitle}</span>
        </div>

        {/* ===== 01 · TRAVEL (Journal aesthetic with warm ivory paper accent) ===== */}
        {id === 'travel' && (
          <>
            <header className="interest-hero interest-hero-travel">
              <div className="interest-prop-frame">
                <img src={meta.thumbnail} alt={meta.thumbnailAlt} />
              </div>
              <div className="interest-hero-text">
                <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Compass size={13} aria-hidden="true" /> {meta.objectTitle} · {meta.label}
                </span>
                <h1 id="interest-title">{meta.headline}</h1>
                <p className="interest-intro">{meta.intro}</p>
                <div className="travel-fact-card">
                  <strong>{PERSONAL_CONTENT.travel.treksCount} major treks</strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--brand-brown)' }}>
                    Still questioning the 4 a.m. wake-ups.
                  </span>
                </div>
              </div>
            </header>

            {PERSONAL_CONTENT.travel.entries.length > 0 && (
              <section style={{ marginTop: 36 }} aria-label="Travel stories gallery">
                <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>Postcards from the road.</span>
                <div className="journal-grid" style={{ marginTop: 14 }}>
                  {[...PERSONAL_CONTENT.travel.entries]
                    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
                    .map((entry) => (
                      <article key={entry.title} className="journal-postcard">
                        {entry.photoPaths?.[0] && (
                          <img src={entry.photoPaths[0]} alt={entry.title} className="journal-postcard-img" loading="lazy" />
                        )}
                        <div style={{ padding: 20 }}>
                          {(entry.location || entry.date) && (
                            <span className="mono-label" style={{ color: 'var(--brand-brown)' }}>
                              {[entry.location, entry.date].filter(Boolean).join(' · ')}
                            </span>
                          )}
                          <h2 style={{ fontSize: '1.35rem', marginTop: 4, color: 'var(--brand-black)' }}>{entry.title}</h2>
                          <p style={{ marginTop: 10, color: 'var(--brand-brown)', lineHeight: 1.6 }}>{entry.reflection}</p>
                          {entry.highlight && (
                            <p style={{ marginTop: 10, fontSize: '0.84rem', color: 'var(--brand-black)', fontWeight: 500 }}>
                              Highlight: {entry.highlight}
                            </p>
                          )}
                        </div>
                      </article>
                    ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* ===== 02 · MANCHESTER UNITED (Editorial Red Corner scrapbook) ===== */}
        {id === 'united' && (
          <>
            <header className="interest-hero interest-hero-united">
              <div className="interest-prop-frame interest-prop-united">
                <img src={meta.thumbnail} alt={meta.thumbnailAlt} />
              </div>
              <div className="interest-hero-text">
                <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>
                  {meta.objectTitle} · {meta.label}
                </span>
                <h1 id="interest-title">{meta.headline}</h1>
                <p className="interest-intro">{meta.intro}</p>
                <div className="united-tenure-banner">
                  <span className="mono-num united-tenure-num">{PERSONAL_CONTENT.manchesterUnited.fanYears}</span>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.96rem' }}>Years supporting Manchester United</strong>
                  </div>
                </div>
              </div>
            </header>

            {PERSONAL_CONTENT.manchesterUnited.approvedPhotos.length > 0 && (
              <section style={{ marginTop: 36 }} aria-label="Manchester United gallery">
                <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>My life in red.</span>
                <div className="united-gallery">
                  {PERSONAL_CONTENT.manchesterUnited.approvedPhotos.map((photo, i) => (
                    <button
                      key={photo.imagePath}
                      type="button"
                      className={`united-photo-card ${photo.wide ? 'wide' : ''}`}
                      onClick={() => setLightboxIdx(i)}
                      aria-label={`View photo: ${photo.caption ?? photo.alt}`}
                    >
                      <img
                        src={photo.imagePath}
                        alt={photo.alt}
                        loading="lazy"
                        style={photo.objectPosition ? { objectPosition: photo.objectPosition } : undefined}
                      />
                      {photo.caption && (
                        <span className="united-photo-cap">{photo.caption}</span>
                      )}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {(PERSONAL_CONTENT.manchesterUnited.memories.length > 0 ||
              PERSONAL_CONTENT.manchesterUnited.favoritePlayers.length > 0 ||
              PERSONAL_CONTENT.manchesterUnited.favoriteMatches.length > 0) && (
              <div className="united-sections">
                {PERSONAL_CONTENT.manchesterUnited.favoritePlayers.length > 0 && (
                  <div className="night-card">
                    <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>Players</span>
                    <div className="composition-chips" style={{ marginTop: 10 }}>
                      {PERSONAL_CONTENT.manchesterUnited.favoritePlayers.map((p) => (
                        <span key={p} className="spec-chip">{p}</span>
                      ))}
                    </div>
                  </div>
                )}
                {PERSONAL_CONTENT.manchesterUnited.favoriteMatches.length > 0 && (
                  <div className="night-card">
                    <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>Matches remembered</span>
                    <ul className="case-bullets" style={{ marginTop: 10 }}>
                      {PERSONAL_CONTENT.manchesterUnited.favoriteMatches.map((m) => (
                        <li key={m.match}>
                          <strong>{m.match}</strong>
                          {m.note ? ` — ${m.note}` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {PERSONAL_CONTENT.manchesterUnited.memories.map((mem) => (
                  <article key={mem.title} className="night-card">
                    {mem.date && <span className="mono-label">{mem.date}</span>}
                    <h2 style={{ fontSize: '1.25rem', marginTop: 4 }}>{mem.title}</h2>
                    <p style={{ marginTop: 8, color: 'var(--text-muted)' }}>{mem.personalReflection}</p>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== 03 · FOOD (Personal menu / food diary) ===== */}
        {id === 'food' && (() => {
          const entries = PERSONAL_CONTENT.food.entries;
          const categories = Array.from(new Set(entries.map((e) => e.category).filter(Boolean))) as string[];
          const visible = foodFilter === 'all' ? entries : entries.filter((e) => e.category === foodFilter);
          return (
            <>
              <header className="interest-hero">
                <div className="interest-prop-frame">
                  <img src={meta.thumbnail} alt={meta.thumbnailAlt} />
                </div>
                <div className="interest-hero-text">
                  <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Utensils size={13} aria-hidden="true" /> {meta.objectTitle} · {meta.label}
                  </span>
                  <h1 id="interest-title">{meta.headline}</h1>
                  <p className="interest-intro">{meta.intro}</p>
                </div>
              </header>

              {PERSONAL_CONTENT.food.approvedPhotos.length > 0 && (
                <section style={{ marginTop: 36 }} aria-label="Food gallery">
                  <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>Worth another bite.</span>
                  <div className="food-gallery">
                    {PERSONAL_CONTENT.food.approvedPhotos.map((photo, i) => (
                      <button
                        key={photo.imagePath}
                        type="button"
                        className={`united-photo-card food-photo-card ${photo.spanTwo ? 'span-two' : ''}`}
                        onClick={() => setLightboxIdx(i)}
                        aria-label={`View photo: ${photo.caption ?? photo.alt}`}
                      >
                        <img src={photo.imagePath} alt={photo.alt} loading="lazy" />
                        {photo.caption && <span className="united-photo-cap">{photo.caption}</span>}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {categories.length > 1 && (
                <div className="filter-row" role="group" aria-label="Filter food entries by category">
                  <button
                    type="button"
                    className={`filter-pill ${foodFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setFoodFilter('all')}
                  >
                    All
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`filter-pill ${foodFilter === cat ? 'active' : ''}`}
                      onClick={() => setFoodFilter(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              {visible.length > 0 && (
                <div className="menu-grid">
                  {visible.map((e) => (
                    <article key={`${e.dish}-${e.place}`} className="night-card">
                      {e.photoPath && <img src={e.photoPath} alt={`${e.dish} at ${e.place}`} className="journal-postcard-img" loading="lazy" />}
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: e.photoPath ? 12 : 0 }}>
                        <span className="mono-label">{[e.place, e.city].filter(Boolean).join(', ')}</span>
                        {e.rating && <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>{e.rating}</span>}
                      </div>
                      <h2 style={{ fontSize: '1.25rem', marginTop: 4 }}>{e.dish}</h2>
                      <p style={{ marginTop: 8, color: 'var(--text-muted)' }}>{e.reflection}</p>
                    </article>
                  ))}
                </div>
              )}
            </>
          );
        })()}

        {/* ===== 04 · PHOTOGRAPHY (Camera-inspired minimal frame + lightbox) ===== */}
        {id === 'photography' && (
          <>
            <header className="interest-hero">
              <div className="interest-prop-frame">
                <img src={meta.thumbnail} alt={meta.thumbnailAlt} />
              </div>
              <div className="interest-hero-text">
                <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Camera size={13} aria-hidden="true" /> {meta.objectTitle} · {meta.label}
                </span>
                <h1 id="interest-title">{meta.headline}</h1>
                <p className="interest-intro">{meta.intro}</p>
              </div>
            </header>

            {PERSONAL_CONTENT.photography.photos.length > 0 && (
              <section style={{ marginTop: 36 }} aria-label="Photography gallery">
                <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>Moments worth keeping.</span>
                <div className="photo-gallery-bento">
                  {PERSONAL_CONTENT.photography.photos.map((photo, i) => (
                    <button
                      key={photo.imagePath}
                      type="button"
                      className={`united-photo-card photo-photo-card ${photo.wide ? 'wide' : ''}`}
                      onClick={() => setLightboxIdx(i)}
                      aria-label={`View photograph: ${photo.title}`}
                    >
                      <img
                        src={photo.imagePath}
                        alt={photo.alt}
                        loading="lazy"
                        style={photo.objectPosition ? { objectPosition: photo.objectPosition } : undefined}
                      />
                      <span className="united-photo-cap">
                        {photo.title}
                        {(photo.optionalLocation || photo.optionalYear) && (
                          <> · {[photo.optionalLocation, photo.optionalYear].filter(Boolean).join(' · ')}</>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* ===== 05 · MUSIC (Vinyl shelf + real audio player for approved tracks) ===== */}
        {id === 'music' && (
          <>
            <header className="interest-hero">
              <div className="interest-prop-frame vinyl-stage-frame">
                <button
                  type="button"
                  className="vinyl-disc-btn"
                  onClick={() => setVinylSpinning((s) => !s)}
                  aria-label={vinylSpinning ? 'Pause vinyl record visual spin' : 'Spin vinyl record visual'}
                >
                  <div className={`vinyl-disc ${vinylSpinning && !reducedMotion ? 'spinning' : ''}`}>
                    <div className="vinyl-grooves" />
                    <div className="vinyl-label">
                      <span>SP</span>
                      <small>SIDE B</small>
                    </div>
                  </div>
                </button>
                <span className="mono-label" style={{ marginTop: 10 }}>
                  {vinylSpinning && !reducedMotion ? 'Spinning · zero skips' : 'Paused · touchy DJ'}
                </span>
              </div>
              <div className="interest-hero-text">
                <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Disc3 size={13} aria-hidden="true" /> {meta.objectTitle} · {meta.label}
                </span>
                <h1 id="interest-title">{meta.headline}</h1>
                <p className="interest-intro">{meta.intro}</p>
              </div>
            </header>

            {PERSONAL_CONTENT.music.featuredVideos.length > 0 && (() => {
              const activeVideo = PERSONAL_CONTENT.music.featuredVideos.find((v) => v.videoId === activeVideoId);
              return (
                <section style={{ marginTop: 36 }} aria-label="What’s on repeat">
                  <div ref={playerRef} />
                  {activeVideo && (
                    <div className="music-now-playing" role="region" aria-label={`Now playing: ${activeVideo.title}`}>
                      <div className="music-now-playing-bar">
                        <div>
                          <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>Now playing</span>
                          <strong style={{ display: 'block', fontSize: '1.05rem', marginTop: 2 }}>
                            {activeVideo.title} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>— {activeVideo.artist}</span>
                          </strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <a
                            href={activeVideo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary"
                            style={{ padding: '7px 13px', fontSize: '0.78rem' }}
                          >
                            YouTube <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            className="circle-btn"
                            aria-label="Close music player"
                            onClick={() => setActiveVideoId(null)}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                      <div className="music-embed-wrap">
                        <iframe
                          key={activeVideo.videoId}
                          src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?autoplay=1&rel=0`}
                          title={`${activeVideo.title} — ${activeVideo.artist}`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  )}

                  <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>What’s on repeat</span>
                  <div className="music-video-grid">
                    {PERSONAL_CONTENT.music.featuredVideos.map((video) => {
                      const isPlaying = activeVideoId === video.videoId;
                      return (
                        <article
                          key={video.videoId}
                          className={`music-video-card ${video.wide ? 'wide' : ''} ${isPlaying ? 'playing' : ''}`}
                        >
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="music-thumb-link"
                            aria-label={`Open ${video.title} by ${video.artist} on YouTube`}
                          >
                            <img
                              src={`https://i.ytimg.com/vi/${video.videoId}/maxresdefault.jpg`}
                              alt={`${video.title} — ${video.artist} thumbnail`}
                              loading="lazy"
                              onLoad={(e) => {
                                if (e.currentTarget.naturalWidth <= 120) {
                                  e.currentTarget.src = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
                                }
                              }}
                              onError={(e) => {
                                e.currentTarget.src = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
                              }}
                            />
                            <span className="music-yt-badge" aria-hidden="true">
                              YouTube <ArrowUpRight size={12} />
                            </span>
                          </a>
                          <div className="music-card-foot">
                            <div className="music-card-meta">
                              <strong title={video.title}>{video.title}</strong>
                              <span className="mono-label">{video.artist}</span>
                            </div>
                            <button
                              type="button"
                              className={`music-play-btn ${isPlaying ? 'active' : ''}`}
                              aria-pressed={isPlaying}
                              aria-label={isPlaying ? `Stop ${video.title}` : `Play ${video.title} here`}
                              onClick={() => handleSelectVideo(video.videoId)}
                            >
                              {isPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                              <span>{isPlaying ? 'Playing' : 'Play'}</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })()}

            {PERSONAL_CONTENT.music.approvedOriginalAudio.length > 0 && (
              <section style={{ marginTop: 32 }}>
                <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>Made by me, with AI</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
                  {PERSONAL_CONTENT.music.approvedOriginalAudio.map((track) => (
                    <AudioTrackRow key={track.audioPath} track={track} />
                  ))}
                </div>
              </section>
            )}

            {PERSONAL_CONTENT.music.playlists.length > 0 && (
              <section style={{ marginTop: 32 }}>
                <span className="mono-label">Playlists</span>
                <div className="menu-grid" style={{ marginTop: 14 }}>
                  {PERSONAL_CONTENT.music.playlists.map((pl) => (
                    <a
                      key={pl.approvedUrl}
                      href={pl.approvedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="night-card"
                      style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
                    >
                      <span className="mono-label">{pl.platform}</span>
                      <strong style={{ fontSize: '1.1rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {pl.title} <ArrowUpRight size={15} />
                      </strong>
                      {pl.description && <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{pl.description}</span>}
                    </a>
                  ))}
                </div>
              </section>
            )}

            {PERSONAL_CONTENT.music.favoriteArtists.length > 0 && (
              <section style={{ marginTop: 28 }}>
                <span className="mono-label">Artists I keep coming back to</span>
                <div className="composition-chips" style={{ marginTop: 10 }}>
                  {PERSONAL_CONTENT.music.favoriteArtists.map((a) => (
                    <span key={a} className="spec-chip">{a}</span>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* ===== 06 · MOVIES (The Screening Room) ===== */}
        {id === 'movies' && (
          <>
            <header className="screening-hero">
              <div className="screening-canvas-frame">
                <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Film size={13} aria-hidden="true" /> {meta.objectTitle}
                </span>
                <h1 id="interest-title" style={{ marginTop: 12 }}>{meta.headline}</h1>
                <p className="interest-intro" style={{ maxWidth: '52ch', margin: '12px auto 0' }}>{meta.intro}</p>
              </div>
            </header>

            {PERSONAL_CONTENT.movies.favoriteFilms.length > 0 && (
              <section style={{ marginTop: 36 }}>
                <span className="mono-label" style={{ color: 'var(--brand-orange)' }}>Films I’d watch again</span>
                <div className="menu-grid" style={{ marginTop: 14 }}>
                  {PERSONAL_CONTENT.movies.favoriteFilms.map((film) => (
                    <article key={film.title} className="night-card">
                      <span className="mono-label">
                        {[film.year, film.director].filter(Boolean).join(' · ') || 'Film'}
                      </span>
                      <h2 style={{ fontSize: '1.25rem', marginTop: 4 }}>{film.title}</h2>
                      <p style={{ marginTop: 8, color: 'var(--text-muted)' }}>{film.reflection}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {PERSONAL_CONTENT.movies.favoriteDirectors.length > 0 && (
              <section style={{ marginTop: 28 }}>
                <span className="mono-label">Filmmakers I admire</span>
                <div className="composition-chips" style={{ marginTop: 10 }}>
                  {PERSONAL_CONTENT.movies.favoriteDirectors.map((d) => (
                    <span key={d} className="spec-chip">{d}</span>
                  ))}
                </div>
              </section>
            )}

            {PERSONAL_CONTENT.movies.recommendationLists.length > 0 && (
              <section style={{ marginTop: 28 }}>
                <span className="mono-label">Stories worth recommending</span>
                <div className="menu-grid" style={{ marginTop: 14 }}>
                  {PERSONAL_CONTENT.movies.recommendationLists.map((list) => (
                    <article key={list.title} className="night-card">
                      <h2 style={{ fontSize: '1.15rem' }}>{list.title}</h2>
                      {list.note && <p style={{ marginTop: 6, fontSize: '0.88rem', color: 'var(--text-muted)' }}>{list.note}</p>}
                      <ul className="case-bullets" style={{ marginTop: 10, fontSize: '0.88rem' }}>
                        {list.films.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Quiet editorial personality reflection — rendered once per After Hours interest page */}
        <PersonalityReflection reflection={meta.reflection} />

        {/* Previous / Next Interest navigation */}
        <div style={{ marginTop: 52 }}>
          <span className="mono-label" style={{ display: 'block', marginBottom: 14 }}>Explore more interests</span>
          <nav className="case-pagination" aria-label="Personal interest pagination" style={{ marginTop: 0 }}>
            <button type="button" className="page-nav-card" onClick={() => onSelectInterest(prev.id)}>
              <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ArrowLeft size={12} /> Previous · {prev.objectTitle}
              </span>
              <strong style={{ fontSize: '1.05rem', marginTop: 4 }}>{prev.label}</strong>
            </button>
            <button type="button" className="page-nav-card next" onClick={() => onSelectInterest(next.id)}>
              <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                Next · {next.objectTitle} <ArrowRight size={12} />
              </span>
              <strong style={{ fontSize: '1.05rem', marginTop: 4 }}>{next.label}</strong>
            </button>
          </nav>
        </div>
      </div>

      {/* Accessible Gallery Lightbox (portaled to body to escape viewFade stacking context) */}
      {lightboxIdx !== null &&
        lightboxItems[lightboxIdx] &&
        createPortal(
          <div
            className="lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItems[lightboxIdx].title}
            onClick={() => setLightboxIdx(null)}
          >
            <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="circle-btn lightbox-close" aria-label="Close viewer" onClick={() => setLightboxIdx(null)}>
                <X size={18} />
              </button>
              <img
                src={lightboxItems[lightboxIdx].imagePath}
                alt={lightboxItems[lightboxIdx].alt}
              />
              <div className="lightbox-caption">
                <strong>{lightboxItems[lightboxIdx].title}</strong>
                {lightboxItems[lightboxIdx].caption && (
                  <p>{lightboxItems[lightboxIdx].caption}</p>
                )}
              </div>
              {lightboxItems.length > 1 && (
                <>
                  <button
                    type="button"
                    className="circle-btn lightbox-prev"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null ? 0 : (i - 1 + lightboxItems.length) % lightboxItems.length,
                      )
                    }
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="circle-btn lightbox-next"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightboxIdx((i) => (i === null ? 0 : (i + 1) % lightboxItems.length))
                    }
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </article>
  );
}
