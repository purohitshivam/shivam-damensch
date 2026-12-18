import { useState } from 'react';
import type { CaseStudy } from '../data/portfolio';

const DEFAULT_WORKFLOW_STEPS = [
  { key: 'planning', label: 'Planning', note: 'Align category targets, demand plan, and release calendar across functions.' },
  { key: 'marketing', label: 'Marketing', note: 'Sequence demand generation only where product and supply readiness are confirmed.' },
  { key: 'product', label: 'Product', note: 'Resolve highest-friction discovery, plan selection, and onboarding gaps.' },
  { key: 'stock', label: 'Stock availability', note: 'Verify core SKU inventory depth before scaling campaigns or partnerships.' },
  { key: 'sales', label: 'Sales', note: 'Equip conversion teams with crisp messaging and structured lead follow-up.' },
  { key: 'reviews', label: 'Reviews', note: 'Run one weekly KPI review tying output metrics back to inputs and next actions.' },
];

export function CaseCharts({ caseStudy }: { caseStudy: CaseStudy }) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [stepNotes, setStepNotes] = useState<string[]>(DEFAULT_WORKFLOW_STEPS.map((s) => s.note));

  switch (caseStudy.chartType) {
    case 'arpu-slope': {
      // Exact scale: 4300 and 5400 against 6000 max
      const maxVal = 6000;
      const beforePct = (4300 / maxVal) * 100;
      const afterPct = (5400 / maxVal) * 100;
      return (
        <div className="chart-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
            <div>
              <span className="mono-label">Reported ARPU comparison</span>
              <h4 style={{ fontSize: '1.05rem', marginTop: 3 }}>₹4,300 → ₹5,400 (+25.6% calculated)</h4>
            </div>
            <span className="badge-tag verified">Verified values only</span>
          </div>
          <svg
            viewBox="0 0 560 190"
            role="img"
            aria-label="Bar comparison showing ARPU increasing from 4,300 rupees before to 5,400 rupees after, a 25.6 percent calculated increase."
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            {/* Gridlines */}
            {[0, 2000, 4000, 6000].map((v) => {
              const x = 110 + (v / maxVal) * 390;
              return (
                <g key={v}>
                  <line x1={x} y1={22} x2={x} y2={148} stroke="rgba(37,37,34,0.1)" strokeDasharray="3 3" />
                  <text x={x} y={168} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#626056">
                    ₹{v.toLocaleString('en-IN')}
                  </text>
                </g>
              );
            })}

            {/* Before bar */}
            <text x={100} y={66} textAnchor="end" fontSize="12" fontWeight="500" fill="#3f3e38">
              Baseline
            </text>
            <rect x={110} y={44} width={(beforePct / 100) * 390} height={34} rx={3} fill="#B39B7D" />
            <text
              x={110 + (beforePct / 100) * 390 + 8}
              y={66}
              fontSize="12"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="500"
              fill="#252522"
            >
              ₹4,300
            </text>

            {/* After bar */}
            <text x={100} y={120} textAnchor="end" fontSize="12" fontWeight="500" fill="#252522">
              After
            </text>
            <rect x={110} y={98} width={(afterPct / 100) * 390} height={34} rx={3} fill="#252522" />
            <text
              x={110 + (afterPct / 100) * 390 + 8}
              y={120}
              fontSize="12"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
              fill="#252522"
            >
              ₹5,400
            </text>

            {/* Delta connector */}
            <line
              x1={110 + (beforePct / 100) * 390}
              y1={61}
              x2={110 + (afterPct / 100) * 390}
              y2={115}
              stroke="#515C43"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          </svg>
          <p className="chart-caption">
            Formula: (5,400 − 4,300) / 4,300 = +25.58% (rounded to +25.6%). Source: Furlenco résumé record. Intermediate month-by-month points are intentionally omitted.
          </p>
        </div>
      );
    }

    case 'cvr-funnel': {
      const stages = ['Visitors', 'Product discovery', 'Cart', 'Checkout', 'Purchase'];
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="chart-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
              <div>
                <span className="mono-label">Inside-sales conversion rate</span>
                <h4 style={{ fontSize: '1.05rem', marginTop: 3 }}>7% → 15% (+8 percentage points)</h4>
              </div>
              <span className="badge-tag verified">Verified values only</span>
            </div>
            <svg
              viewBox="0 0 560 165"
              role="img"
              aria-label="Bar chart showing inside-sales conversion rate increasing from 7 percent to 15 percent, plus 8 percentage points."
              style={{ width: '100%', height: 'auto', display: 'block' }}
            >
              {[0, 5, 10, 15, 20].map((v) => {
                const x = 110 + (v / 20) * 390;
                return (
                  <g key={v}>
                    <line x1={x} y1={18} x2={x} y2={126} stroke="rgba(37,37,34,0.1)" strokeDasharray="3 3" />
                    <text x={x} y={146} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#626056">
                      {v}%
                    </text>
                  </g>
                );
              })}
              <text x={100} y={56} textAnchor="end" fontSize="12" fill="#3f3e38">Before</text>
              <rect x={110} y={36} width={(7 / 20) * 390} height={30} rx={3} fill="#B39B7D" />
              <text x={110 + (7 / 20) * 390 + 8} y={56} fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#252522">7%</text>

              <text x={100} y={104} textAnchor="end" fontSize="12" fontWeight="500" fill="#252522">After</text>
              <rect x={110} y={84} width={(15 / 20) * 390} height={30} rx={3} fill="#515C43" />
              <text x={110 + (15 / 20) * 390 + 8} y={104} fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="600" fill="#252522">15% (+8 pp)</text>
            </svg>
          </div>

          <div className="chart-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <div>
                <span className="mono-label">Diagnostic funnel framework</span>
                <h4 style={{ fontSize: '1.0rem', marginTop: 3 }}>End-to-end purchase journey structure</h4>
              </div>
              <span className="badge-tag conceptual">Conceptual · No stage counts</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              {stages.map((st, i) => (
                <div key={st} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      padding: '10px 14px',
                      background: i === stages.length - 1 ? 'var(--charcoal)' : 'var(--ivory)',
                      color: i === stages.length - 1 ? 'var(--ivory-soft)' : 'var(--charcoal)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 4,
                      fontSize: '0.84rem',
                      fontWeight: 500,
                    }}
                  >
                    <span className="mono-label" style={{ marginRight: 6, color: i === stages.length - 1 ? 'var(--sand-soft)' : undefined }}>
                      0{i + 1}
                    </span>
                    {st}
                  </div>
                  {i < stages.length - 1 && (
                    <span aria-hidden="true" style={{ color: 'var(--sand)', fontWeight: 600 }}>→</span>
                  )}
                </div>
              ))}
            </div>
            <p className="chart-caption">
              Stage-level digital conversion counts are omitted because no baseline counts are attached.
            </p>
          </div>
        </div>
      );
    }

    case 'unlmtd-scale': {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="chart-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
              <div>
                <span className="mono-label">UNLMTD subscriptions</span>
                <h4 style={{ fontSize: '1.05rem', marginTop: 3 }}>50 → 800 subscriptions (reported scale)</h4>
              </div>
              <span className="badge-tag verified">Verified values only</span>
            </div>
            <svg
              viewBox="0 0 560 165"
              role="img"
              aria-label="Bar comparison showing UNLMTD subscriptions scaling from 50 to 800."
              style={{ width: '100%', height: 'auto', display: 'block' }}
            >
              {[0, 200, 400, 600, 800].map((v) => {
                const x = 110 + (v / 800) * 380;
                return (
                  <g key={v}>
                    <line x1={x} y1={18} x2={x} y2={126} stroke="rgba(37,37,34,0.1)" strokeDasharray="3 3" />
                    <text x={x} y={146} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#626056">
                      {v}
                    </text>
                  </g>
                );
              })}
              <text x={100} y={56} textAnchor="end" fontSize="12" fill="#3f3e38">Starting</text>
              <rect x={110} y={36} width={(50 / 800) * 380} height={30} rx={3} fill="#B39B7D" />
              <text x={110 + (50 / 800) * 380 + 8} y={56} fontSize="12" fontFamily="IBM Plex Mono, monospace" fill="#252522">50</text>

              <text x={100} y={104} textAnchor="end" fontSize="12" fontWeight="500" fill="#252522">Scaled</text>
              <rect x={110} y={84} width={380} height={30} rx={3} fill="#515C43" />
              <text x={498} y={104} fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="600" fill="#252522">800</text>
            </svg>
            <p className="chart-caption">
              Note: No monthly label or intermediate time period is assigned without separate confirmation.
            </p>
          </div>

          <div className="chart-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <span className="mono-label">Interactive operating model</span>
                <h4 style={{ fontSize: '1.0rem', marginTop: 3 }}>Cross-functional execution loop (editable notes)</h4>
              </div>
              <span className="badge-tag conceptual">Conceptual workflow</span>
            </div>
            <div className="workflow-steps" role="tablist" aria-label="Cross-functional operating stages">
              {DEFAULT_WORKFLOW_STEPS.map((st, idx) => (
                <button
                  key={st.key}
                  type="button"
                  role="tab"
                  aria-selected={activeStepIdx === idx}
                  className={`workflow-node ${activeStepIdx === idx ? 'active' : ''}`}
                  onClick={() => setActiveStepIdx(idx)}
                >
                  <span className="mono-label">0{idx + 1}</span>
                  <strong style={{ display: 'block', fontSize: '0.88rem', marginTop: 3 }}>{st.label}</strong>
                </button>
              ))}
            </div>
            <div style={{ marginTop: 14 }}>
              <label htmlFor="workflow-note-input" className="mono-label" style={{ display: 'block', marginBottom: 6 }}>
                Stage focus — {DEFAULT_WORKFLOW_STEPS[activeStepIdx].label} (editable for discussion)
              </label>
              <textarea
                id="workflow-note-input"
                rows={2}
                value={stepNotes[activeStepIdx]}
                onChange={(e) => {
                  const next = [...stepNotes];
                  next[activeStepIdx] = e.target.value;
                  setStepNotes(next);
                }}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontFamily: 'inherit',
                  fontSize: '0.88rem',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 4,
                  background: 'var(--ivory-soft)',
                  color: 'var(--charcoal)',
                  resize: 'vertical',
                }}
              />
            </div>
            <p className="chart-caption">
              Illustrative operating loop showing how I structure cross-functional alignment — not a claim of Furlenco’s exact historical internal process.
            </p>
          </div>
        </div>
      );
    }

    case 'dual-company': {
      return (
        <div className="dual-grid">
          {caseStudy.dualCompanies?.map((co) => (
            <div key={co.company} className="company-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <h4 style={{ fontSize: '1.2rem' }}>{co.company}</h4>
                  <p style={{ fontSize: '0.84rem', color: 'var(--charcoal-soft)', marginTop: 2 }}>{co.role}</p>
                </div>
                <span className="badge-tag verified">{co.period}</span>
              </div>
              {co.location && (
                <span className="mono-label" style={{ display: 'block', marginTop: 6 }}>{co.location}</span>
              )}
              <div className="company-card-metrics">
                {co.metrics.map((m) => (
                  <div key={m.label}>
                    <strong>{m.value}</strong>
                    <span>{m.label}</span>
                  </div>
                ))}
              </div>
              <ul className="case-bullets" style={{ fontSize: '0.86rem' }}>
                {co.qualitativeContext.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    }

    case 'creative-gtm': {
      return (
        <div className="chart-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <div>
              <span className="mono-label">Featured original creative concept</span>
              <h4 style={{ fontSize: '1.1rem', marginTop: 3 }}>Growth, From the Inside Out — This Portfolio</h4>
            </div>
            <span className="badge-tag verified">Live artifact</span>
          </div>
          <p style={{ fontSize: '0.92rem', color: 'var(--charcoal-soft)', lineHeight: 1.6 }}>
            Rather than sending a static slide deck, this portfolio translates DaMENSCH’s core premise — thoughtful everyday essentials engineered from the inside out — into a tactile Indian golden-hour rooftop editorial. Each garment represents a verified business competency, the woven care label unfolds into a 90-day operating plan, and switching to After Hours reveals the personal world beyond the numbers.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 16 }}>
            <div style={{ padding: 12, background: 'var(--ivory)', borderRadius: 4, border: '1px solid var(--border)' }}>
              <span className="mono-label">Brief</span>
              <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Make analytical &amp; operational credibility clear within 30 seconds while showing editorial craft.</p>
            </div>
            <div style={{ padding: 12, background: 'var(--ivory)', borderRadius: 4, border: '1px solid var(--border)' }}>
              <span className="mono-label">Craft &amp; Motion</span>
              <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Shared wind simulation driving 2.5D top-pinned cloth meshes, catenary rope, swaying foliage, and directional shadows.</p>
            </div>
            <div style={{ padding: 12, background: 'var(--ivory)', borderRadius: 4, border: '1px solid var(--border)' }}>
              <span className="mono-label">Restraint</span>
              <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Unbranded illustrative garments, zero fake metrics, zero faux e-commerce UI, full keyboard &amp; print accessibility.</p>
            </div>
          </div>
          <p className="chart-caption">
            Additional personal creative work (e.g. SpaceSync, Floopee, Float, photography, or audio experiments) is reserved to be added only once verified visual assets are supplied.
          </p>
        </div>
      );
    }

    case 'kpi-tree': {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="chart-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <div>
                <span className="mono-label">Reported asset utilisation</span>
                <h4 style={{ fontSize: '1.05rem', marginTop: 3 }}>90% across ₹20 Cr assets</h4>
              </div>
              <span className="badge-tag verified">Verified summary</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={90}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="90 percent asset utilisation across 20 crore rupees in assets"
              style={{
                width: '100%',
                height: 28,
                background: 'var(--ivory-deep)',
                borderRadius: 4,
                overflow: 'hidden',
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  width: '90%',
                  height: '100%',
                  background: 'var(--navy)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: 12,
                  color: 'var(--ivory-soft)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.82rem',
                  fontWeight: 500,
                }}
              >
                90%
              </div>
            </div>
            <p className="chart-caption">
              Accompanied by demand planning across 17+ cities and ~12% category yield uptick (Furlenco). No historical time series invented.
            </p>
          </div>

          <div className="chart-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <div>
                <span className="mono-label">Conceptual KPI driver tree</span>
                <h4 style={{ fontSize: '1.0rem', marginTop: 3 }}>Connecting growth levers to net contribution</h4>
              </div>
              <span className="badge-tag conceptual">Conceptual · No figures</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'stretch' }}>
              <div style={{ textAlign: 'center', padding: 12, background: 'var(--charcoal)', color: 'var(--ivory-soft)', borderRadius: 4, fontWeight: 500, fontSize: '0.92rem' }}>
                Net Contribution &amp; GMROI
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div style={{ padding: 14, background: 'var(--ivory)', border: '1px solid var(--border)', borderRadius: 4 }}>
                  <strong style={{ fontSize: '0.86rem', display: 'block', marginBottom: 8 }}>Revenue Drivers</strong>
                  <div className="composition-chips">
                    {['Qualified Traffic', 'Conversion Rate', 'AOV & Mix', 'Repeat / Retention'].map((d) => (
                      <span key={d} className="spec-chip">{d}</span>
                    ))}
                  </div>
                </div>
                <div style={{ padding: 14, background: 'var(--ivory)', border: '1px solid var(--border)', borderRadius: 4 }}>
                  <strong style={{ fontSize: '0.86rem', display: 'block', marginBottom: 8 }}>Cost &amp; Stock Guardrails</strong>
                  <div className="composition-chips">
                    {['COGS & Margin', 'Discounts', 'Incremental CAC', 'Returns & Fulfilment', 'In-Stock Rate'].map((d) => (
                      <span key={d} className="spec-chip">{d}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }
}
