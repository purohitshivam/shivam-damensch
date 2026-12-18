import { ArrowLeft, ArrowUpRight, FileText, Mail, Printer, Sun } from 'lucide-react';
import { ABOUT_DATA, CASE_STUDIES, CONTACT_CONFIG, type GarmentId, type InterestId, type SiteMode } from '../data/portfolio';
import { PERSONAL_INTERESTS, PERSONAL_PROFILE } from '../data/personal';

interface AboutViewProps {
  mode: SiteMode;
  onBack: () => void;
  onSelectCase: (id: GarmentId) => void;
  onOpenFirst90Days: () => void;
  onSelectInterest: (id: InterestId) => void;
  onSwitchMode: (mode: SiteMode) => void;
}

export function AboutView({
  mode,
  onBack,
  onSelectCase,
  onOpenFirst90Days,
  onSelectInterest,
  onSwitchMode,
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
              <span className="mono-label">Beyond the desk</span>
              <h1 id="about-night-title" style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.2rem)', marginTop: 8 }}>
                {PERSONAL_PROFILE.name}
              </h1>
              <p style={{ fontSize: '1.12rem', color: 'var(--text-primary)', fontWeight: 500, marginTop: 14, maxWidth: '52ch' }}>
                {PERSONAL_PROFILE.personalIntro}
              </p>
              <p style={{ fontSize: '0.96rem', color: 'var(--text-muted)', marginTop: 14, maxWidth: '58ch', lineHeight: 1.65 }}>
                Outside of strategy, numbers, and growth reviews, this terrace is where the rest of life lives — three major trekking expeditions, 17 years of supporting Manchester United, capturing everyday moments on camera, listening to rap and hip-hop, experimenting with AI music, sharing good food, and watching films that linger long after the credits roll.
              </p>
              <div style={{ marginTop: 22 }}>
                <button type="button" className="btn-secondary" onClick={() => onSwitchMode('day')}>
                  <Sun size={15} aria-hidden="true" />
                  Switch to By Day (professional view)
                </button>
              </div>
            </div>

            <aside className="about-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="mono-label">Connect</span>
              <a
                href={CONTACT_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                style={{ justifyContent: 'space-between' }}
              >
                LinkedIn Profile
                <ArrowUpRight size={16} />
              </a>
              <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                <span className="mono-label">Six corners of this terrace</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                  {PERSONAL_INTERESTS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="night-index-link"
                      onClick={() => onSelectInterest(item.id)}
                    >
                      <span>{item.label}</span>
                      <span className="mono-label">{item.objectTitle} →</span>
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
            Print summary
          </button>
        </div>

        <header className="about-hero">
          <div>
            <span className="mono-label">About · Fast recruiter view</span>
            <h1 id="about-title" style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.2rem)', marginTop: 8 }}>
              {ABOUT_DATA.name}
            </h1>
            <p style={{ fontSize: '1.08rem', color: 'var(--charcoal)', fontWeight: 500, marginTop: 12 }}>
              “{ABOUT_DATA.positioningStatement}”
            </p>
            <p style={{ fontSize: '0.96rem', color: 'var(--charcoal-soft)', marginTop: 12, maxWidth: '60ch' }}>
              {ABOUT_DATA.experienceSummary}
            </p>
            <p style={{ fontSize: '0.9rem', color: 'var(--charcoal-muted)', marginTop: 8 }}>
              {ABOUT_DATA.education}
            </p>
          </div>

          <aside className="about-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="mono-label">Profile &amp; links</span>
            <a
              href={CONTACT_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ justifyContent: 'space-between' }}
            >
              LinkedIn Profile
              <ArrowUpRight size={16} />
            </a>
            {CONTACT_CONFIG.approvedResumeUrl && (
              <a
                href={CONTACT_CONFIG.approvedResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
                style={{ justifyContent: 'space-between' }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={15} /> Approved Résumé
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
            {!CONTACT_CONFIG.email && !CONTACT_CONFIG.approvedResumeUrl && (
              <p style={{ fontSize: '0.78rem', color: 'var(--charcoal-muted)' }}>
                Direct email, phone, and downloadable résumé are intentionally omitted pending candidate confirmation. Reach out via LinkedIn above.
              </p>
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
          <span className="mono-label">Direct index · 30-second scan</span>
          <h2 style={{ fontSize: '1.5rem', margin: '6px 0 18px' }}>Case studies &amp; working plan</h2>
          <div style={{ overflowX: 'auto', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6 }}>
            <table className="recruiter-index-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Competency</th>
                  <th>Company</th>
                  <th>Verified headline metric</th>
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
                        Open →
                      </button>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="mono-num">90D</td>
                  <td><strong>First 90 Days</strong></td>
                  <td style={{ color: 'var(--charcoal-muted)', fontSize: '0.84rem' }}>Proposed working plan</td>
                  <td className="mono-num" style={{ color: 'var(--charcoal-soft)' }}>Diagnose · Experiment · Scale</td>
                  <td className="no-print">
                    <button type="button" className="nav-link" style={{ fontSize: '0.8rem' }} onClick={onOpenFirst90Days}>
                      Open →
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
          <h2 style={{ fontSize: '1.5rem', margin: '6px 0 18px' }}>Role history</h2>
          <div className="timeline-list">
            {ABOUT_DATA.timeline.map((item) => (
              <div key={`${item.company}-${item.period}`} className="timeline-item">
                <div className="timeline-item-head">
                  <div>
                    <h3 style={{ fontSize: '1.1rem' }}>{item.role}</h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--charcoal-soft)' }}>
                      {item.company}{item.location ? ` · ${item.location}` : ''}
                    </p>
                  </div>
                  <span className="badge-tag verified">{item.period}</span>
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
