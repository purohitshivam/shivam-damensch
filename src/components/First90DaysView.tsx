import { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { NINETY_DAY_PLAN } from '../data/portfolio';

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
          <span className="mono-label">Care Label · Operating Plan</span>
        </div>

        <div className="unfolded-label">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <div style={{ maxWidth: 660 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                <span className="badge-tag proposed">Proposed working style</span>
                <span className="mono-label">100% Evidence-led · Not an employment claim</span>
              </div>
              <h1 id="plan-title" style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.8rem)' }}>
                First 90 Days
              </h1>
              <p style={{ fontSize: '1rem', color: 'var(--charcoal-soft)', marginTop: 10 }}>
                A calm, structured ramp for the Brand &amp; Growth — Chief of Staff role: diagnose before prescribing, run clean guardrail-protected tests, and scale only what proves incremental value.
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
                  <span className="mono-label">{activePhase.range} · Focus areas</span>
                  <h2 style={{ fontSize: '1.45rem', margin: '6px 0 14px' }}>{activePhase.title}</h2>
                  <ul className="case-bullets">
                    {activePhase.focusAreas.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ padding: 16, background: 'var(--ivory)', borderRadius: 4, border: '1px solid var(--border)' }}>
                    <span className="mono-label">Key deliverables</span>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '10px 0 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {activePhase.deliverables.map((d) => (
                        <li key={d} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: '0.88rem' }}>
                          <CheckCircle2 size={16} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: 2 }} />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div style={{ padding: 14, background: 'var(--brand-beige)', borderRadius: 4, border: '1px solid var(--border)', borderLeft: '3px solid var(--brand-orange)' }}>
                    <span className="mono-label" style={{ color: 'var(--brand-brown)' }}>Decision gate</span>
                    <p style={{ fontSize: '0.86rem', color: 'var(--charcoal)', marginTop: 4 }}>{activePhase.decisionGate}</p>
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
                    <h2 style={{ fontSize: '1.35rem', margin: '4px 0 8px' }}>{phase.title}</h2>
                    <p style={{ fontSize: '0.92rem', color: 'var(--charcoal-soft)', marginBottom: 12 }}>{phase.summary}</p>
                    <ul className="case-bullets">
                      {phase.focusAreas.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ padding: 14, background: 'var(--ivory)', borderRadius: 4, border: '1px solid var(--border)' }}>
                      <span className="mono-label">Deliverables</span>
                      <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {phase.deliverables.map((d) => (
                          <li key={d} style={{ display: 'flex', gap: 8, fontSize: '0.84rem' }}>
                            <CheckCircle2 size={15} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: 2 }} />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div style={{ padding: 12, background: 'var(--brand-beige)', borderRadius: 4, border: '1px solid var(--border)', borderLeft: '3px solid var(--brand-orange)' }}>
                      <span className="mono-label" style={{ color: 'var(--brand-brown)' }}>Decision gate</span>
                      <p style={{ fontSize: '0.82rem', marginTop: 3 }}>{phase.decisionGate}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="chart-caption" style={{ marginTop: 22, textAlign: 'center' }}>
            Handle with curiosity · Measure with incrementality · Scale with discipline. This plan illustrates a proposed approach, not an employment claim.
          </p>
        </div>
      </div>
    </section>
  );
}
