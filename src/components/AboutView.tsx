import { ArrowLeft, ArrowUpRight, FileText, Mail, Moon, Printer, Sun } from 'lucide-react';
import { ABOUT_DATA, CASE_STUDIES, CONTACT_CONFIG, type GarmentId, type InterestId, type SiteMode } from '../data/portfolio';
import { PERSONAL_INTERESTS, PERSONAL_PROFILE } from '../data/personal';

interface AboutViewProps {
  mode: SiteMode;
  onBack: () => void;
  onSelectCase: (id: GarmentId) => void;
  onOpenFirst90Days: () => void;
  onSelectInterest: (id: InterestId) => void;
  onSwitchMode: (mode: SiteMode) => void;
  onExploreMyWorld: () => void;
}

export function AboutView({
  mode,
  onBack,
  onSelectCase,
  onOpenFirst90Days,
  onSelectInterest,
  onSwitchMode,
  onExploreMyWorld,
}: AboutViewProps) {
  if (mode === 'night') {
    return (
      <section className="view-shell night-view-shell" aria-labelledby="about-night-title">
        <div className="view-container">
          <div className="view-topbar">
            <button type="button" className="back-btn" onClick={onBack}>
              <ArrowLeft size={15} />
              Back to terrace
            </button>
            <span className="mono-label">After Hours · About</span>
          </div>

          <header className="about-hero">
            <div>
              <span className="mono-label">After Hours · {PERSONAL_PROFILE.name}</span>
              <h1 id="about-night-title" style={{ fontSize: 'clamp(34px, 3.35vw, 48px)', marginTop: 8, lineHeight: 1.12, letterSpacing: '-0.015em' }}>
                {PERSONAL_PROFILE.headline}
              </h1>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 18, maxWidth: '58ch' }}>
                {PERSONAL_PROFILE.paragraphs.map((para, i) => (
                  <p
                    key={para}
                    style={{
                      fontSize: i === 0 ? 'clamp(16px, 1.25vw, 18px)' : '16px',
                      color: i === 0 || i === PERSONAL_PROFILE.paragraphs.length - 1 ? 'var(--text-primary)' : 'var(--text-muted)',
                      fontWeight: i === 0 ? 500 : 400,
                      lineHeight: 1.6,
                    }}
                  >
                    {para}
                  </p>
                ))}
              </div>
              <p
                style={{
                  marginTop: 22,
                  color: 'var(--brand-orange)',
                  fontSize: '15px',
                  fontWeight: 500,
                  letterSpacing: '0.01em',
                }}
              >
                {PERSONAL_PROFILE.closingLine}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 24 }}>
                <button type="button" className="btn-primary" onClick={() => onSwitchMode('day')}>
                  <Sun size={15} aria-hidden="true" />
                  Explore my work
                </button>
                <button type="button" className="btn-secondary" onClick={onExploreMyWorld}>
                  Back to my world
                </button>
              </div>
            </div>

            <aside className="about-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="mono-label">Connect</span>
              <a
                href={CONTACT_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
                style={{ justifyContent: 'space-between' }}
              >
                Let’s connect on LinkedIn.
                <ArrowUpRight size={16} />
              </a>
              <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                <span className="mono-label">My World</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                  {PERSONAL_INTERESTS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="night-index-link"
                      onClick={() => onSelectInterest(item.id)}
                    >
                      <span>{item.label}</span>
                      <span className="mono-label">Explore →</span>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </header>
        </div>
      </section>
    );
  }

  return (
    <section className="view-shell linen-surface" aria-labelledby="about-title">
      <div className="view-container">
        <div className="view-topbar">
          <button type="button" className="back-btn" onClick={onBack}>
            <ArrowLeft size={15} />
            Back to terrace
          </button>
          <button
            type="button"
            className="btn-secondary no-print"
            style={{ fontSize: '0.8rem', padding: '7px 14px' }}
            onClick={() => window.print()}
          >
            <Printer size={14} />
            Print career summary
          </button>
        </div>

        <header className="about-hero">
          <div>
            <span className="mono-label">About · {ABOUT_DATA.name}</span>
            <h1 id="about-title" style={{ fontSize: 'clamp(34px, 3.35vw, 48px)', marginTop: 8, lineHeight: 1.12, letterSpacing: '-0.015em' }}>
              {ABOUT_DATA.headline}
            </h1>
            <p className="mono-label" style={{ marginTop: 14, color: 'var(--brand-orange)' }}>
              {ABOUT_DATA.experienceHeadline}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14, maxWidth: '60ch' }}>
              {ABOUT_DATA.bioParagraphs.map((para, i) => (
                <p
                  key={para}
                  style={{
                    fontSize: i === 0 ? 'clamp(16px, 1.25vw, 18px)' : '16px',
                    fontWeight: i === 0 ? 500 : 400,
                    color: i === 0 ? 'var(--charcoal)' : 'var(--charcoal-soft)',
                    lineHeight: 1.6,
                  }}
                >
                  {para}
                </p>
              ))}
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--charcoal-muted)', marginTop: 12 }}>
              {ABOUT_DATA.education}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }} className="no-print">
              <a
                href={CONTACT_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Let’s connect on LinkedIn.
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <button type="button" className="btn-secondary" onClick={() => onSwitchMode('night')}>
                <Moon size={15} aria-hidden="true" />
                Get to know me after hours.
              </button>
            </div>
          </div>

          <aside className="about-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="mono-label">Snapshot</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <strong style={{ display: 'block', fontSize: '1.25rem' }}>4+ years</strong>
                <span style={{ fontSize: '0.84rem', color: 'var(--charcoal-soft)' }}>Growth, strategy, category &amp; operations</span>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.96rem' }}>Masters’ Union</strong>
                <span style={{ fontSize: '0.84rem', color: 'var(--charcoal-soft)' }}>PGP in Technology &amp; Business Management</span>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.96rem' }}>Furlenco · Rapido · Yocket · FrontRow</strong>
              </div>
            </div>
            {(CONTACT_CONFIG.approvedResumeUrl || CONTACT_CONFIG.email) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                {CONTACT_CONFIG.approvedResumeUrl && (
                  <a
                    href={CONTACT_CONFIG.approvedResumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                    style={{ justifyContent: 'space-between' }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <FileText size={15} /> Résumé
                    </span>
                    <ArrowUpRight size={15} />
                  </a>
                )}
                {CONTACT_CONFIG.email && (
                  <a href={`mailto:${CONTACT_CONFIG.email}`} className="btn-secondary" style={{ justifyContent: 'space-between' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <Mail size={15} /> {CONTACT_CONFIG.email}
                    </span>
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            )}

            <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <span className="mono-label">Outside work</span>
              <div className="composition-chips" style={{ marginTop: 8 }}>
                {ABOUT_DATA.interests.map((item) => (
                  <span key={item} className="spec-chip">{item}</span>
                ))}
              </div>
            </div>
          </aside>
        </header>

        {/* Compact case-study index */}
        <section style={{ padding: '36px 0', borderBottom: '1px solid var(--border)' }}>
          <span className="mono-label">Explore my work</span>
          <h2 style={{ fontSize: '22px', margin: '6px 0 18px' }}>Career at a glance</h2>
          <div style={{ overflowX: 'auto', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6 }}>
            <table className="recruiter-index-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Competency</th>
                  <th>Company</th>
                  <th>Key outcome</th>
                  <th className="no-print">Link</th>
                </tr>
              </thead>
              <tbody>
                {CASE_STUDIES.map((cs) => (
                  <tr key={cs.id}>
                    <td className="mono-num">{cs.index}</td>
                    <td><strong>{cs.competency}</strong></td>
                    <td style={{ color: 'var(--charcoal-muted)', fontSize: '0.84rem' }}>{cs.attribution.split('—')[0].trim()}</td>
                    <td className="mono-num" style={{ color: 'var(--olive)', fontWeight: 500 }}>{cs.shortMetric}</td>
                    <td className="no-print">
                      <button
                        type="button"
                        className="nav-link"
                        style={{ fontSize: '0.8rem' }}
                        onClick={() => onSelectCase(cs.id)}
                      >
                        Explore →
                      </button>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="mono-num">90D</td>
                  <td><strong>First 90 Days</strong></td>
                  <td style={{ color: 'var(--charcoal-muted)', fontSize: '0.84rem' }}>Proposed approach</td>
                  <td className="mono-num" style={{ color: 'var(--charcoal-soft)' }}>Understand · Experiment · Scale</td>
                  <td className="no-print">
                    <button type="button" className="nav-link" style={{ fontSize: '0.8rem' }} onClick={onOpenFirst90Days}>
                      Explore →
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Experience timeline */}
        <section style={{ paddingTop: 36 }}>
          <span className="mono-label">Experience</span>
          <h2 style={{ fontSize: '22px', margin: '6px 0 18px' }}>Role history</h2>
          <div className="timeline-list">
            {ABOUT_DATA.timeline.map((item) => (
              <div key={`${item.company}-${item.period}`} className="timeline-item">
                <div className="timeline-item-head">
                  <div>
                    <h3 style={{ fontSize: '17px', fontWeight: 500 }}>{item.role}</h3>
                    <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--charcoal-soft)' }}>
                      {item.company}{item.location ? ` · ${item.location}` : ''}
                    </p>
                  </div>
                  <span className="badge-tag verified" style={{ fontSize: '12px', fontWeight: 400 }}>{item.period}</span>
                </div>
                <ul className="case-bullets" style={{ fontSize: '0.88rem' }}>
                  {item.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
