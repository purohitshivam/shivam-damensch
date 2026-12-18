import { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { NINETY_DAY_META, NINETY_DAY_PLAN } from '../data/portfolio';

export function First90DaysView({ onBack }: { onBack: () => void }) {
  const [activeId, setActiveId] = useState(NINETY_DAY_PLAN[0].id);
  const [expandedAll, setExpandedAll] = useState(false);
  const activePhase = NINETY_DAY_PLAN.find((p) => p.id === activeId) ?? NINETY_DAY_PLAN[0];

  return (
    <section className="view-shell linen-surface" aria-labelledby="plan-title">
      <div className="view-container">
        <div className="view-topbar">
          <button type="button" className="back-btn" onClick={onBack}>
            <ArrowLeft size={15} />
            Back to terrace
          </button>
          <span className="mono-label">Care Label · First 90 Days</span>
        </div>

        <div className="unfolded-label">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <div style={{ maxWidth: 660 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                <span className="badge-tag proposed">Proposed approach</span>
              </div>
              <h1 id="plan-title" style={{ fontSize: 'clamp(32px, 3.05vw, 44px)', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                {NINETY_DAY_META.headline}
              </h1>
              <p style={{ fontSize: '16px', color: 'var(--charcoal-soft)', marginTop: 10 }}>
                {NINETY_DAY_META.intro}
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: '0.8rem', padding: '8px 14px' }}
              onClick={() => setExpandedAll((v) => !v)}
            >
              {expandedAll ? 'Switch to stepped view' : 'Expand all 3 phases'}
            </button>
          </div>

          {!expandedAll ? (
            <>
              <div className="phase-tabs" role="tablist" aria-label="First 90 days phases">
                {NINETY_DAY_PLAN.map((phase) => (
                  <button
                    key={phase.id}
                    type="button"
                    role="tab"
                    aria-selected={phase.id === activePhase.id}
                    className={`phase-tab ${phase.id === activePhase.id ? 'active' : ''}`}
                    onClick={() => setActiveId(phase.id)}
                  >
                    <span className="mono-label">{phase.range}</span>
                    <strong style={{ display: 'block', fontSize: '1.2rem', marginTop: 4 }}>{phase.title}</strong>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.8rem',
                        marginTop: 4,
                        opacity: phase.id === activePhase.id ? 0.85 : 0.72,
                      }}
                    >
                      {phase.summary}
                    </span>
                  </button>
                ))}
              </div>

              <div className="phase-detail-grid" role="tabpanel" aria-label={`${activePhase.range} ${activePhase.title}`}>
                <div>
                  <span className="mono-label">{activePhase.range} · Focus</span>
                  <h2 style={{ fontSize: '22px', margin: '6px 0 14px' }}>{activePhase.title}</h2>
                  <ul className="case-bullets">
                    {activePhase.focusAreas.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ padding: 16, background: 'var(--ivory)', borderRadius: 4, border: '1px solid var(--border)' }}>
                    <span style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: 'var(--charcoal)' }}>Deliverable</span>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '10px 0 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {activePhase.deliverables.map((d) => (
                        <li key={d} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: '0.92rem' }}>
                          <CheckCircle2 size={16} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: 2 }} />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 28 }}>
              {NINETY_DAY_PLAN.map((phase) => (
                <div key={phase.id} className="phase-detail-grid">
                  <div>
                    <span className="mono-label">{phase.range}</span>
                    <h2 style={{ fontSize: '22px', margin: '4px 0 10px' }}>{phase.title}</h2>
                    <ul className="case-bullets">
                      {phase.focusAreas.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ padding: 14, background: 'var(--ivory)', borderRadius: 4, border: '1px solid var(--border)' }}>
                      <span style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: 'var(--charcoal)' }}>Deliverable</span>
                      <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {phase.deliverables.map((d) => (
                          <li key={d} style={{ display: 'flex', gap: 8, fontSize: '0.88rem' }}>
                            <CheckCircle2 size={15} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: 2 }} />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p style={{ marginTop: 28, textAlign: 'center', fontSize: '1rem', fontWeight: 500, color: 'var(--charcoal)' }}>
            {NINETY_DAY_META.closing}
          </p>
          <p className="chart-caption" style={{ marginTop: 8, textAlign: 'center' }}>
            {NINETY_DAY_META.note}
          </p>
        </div>
      </div>
    </section>
  );
}
