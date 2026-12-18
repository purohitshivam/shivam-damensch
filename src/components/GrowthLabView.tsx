import { useMemo, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { GROWTH_EXPERIMENTS } from '../data/portfolio';

interface IceScores {
  [id: string]: { impact: number; confidence: number; ease: number };
}

function getInitialScores(): IceScores {
  const map: IceScores = {};
  for (const exp of GROWTH_EXPERIMENTS) {
    map[exp.id] = { ...exp.defaultIce };
  }
  return map;
}

export function GrowthLabView({ onBack }: { onBack: () => void }) {
  const [scores, setScores] = useState<IceScores>(getInitialScores);

  const ranked = useMemo(() => {
    return GROWTH_EXPERIMENTS.map((exp) => {
      const s = scores[exp.id] ?? exp.defaultIce;
      const total = s.impact * s.confidence * s.ease;
      return { exp, ...s, total };
    }).sort((a, b) => b.total - a.total);
  }, [scores]);

  const updateScore = (id: string, field: 'impact' | 'confidence' | 'ease', raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    const val = Number.isNaN(parsed) ? 1 : Math.max(1, Math.min(5, parsed));
    setScores((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: val },
    }));
  };

  return (
    <section className="view-shell linen-surface" aria-labelledby="lab-title">
      <div className="view-container">
        <div className="view-topbar">
          <button type="button" className="back-btn" onClick={onBack}>
            <ArrowLeft size={15} />
            Back to terrace
          </button>
          <span className="mono-label">The Laundry Basket · Growth Lab</span>
        </div>

        <header className="lab-header">
          <img src="/assets/prop-basket.webp" alt="Woven laundry basket holding folded garments" />
          <div style={{ maxWidth: 680 }}>
            <span className="badge-tag proposed">Prospective experiments only</span>
            <h1 id="lab-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', marginTop: 10 }}>
              What’s next?
            </h1>
            <p style={{ fontSize: '1.08rem', color: 'var(--charcoal-soft)', marginTop: 8 }}>
              Growth hypotheses I’d explore at DaMENSCH.
            </p>
            <p style={{ fontSize: '0.88rem', color: 'var(--charcoal-muted)', marginTop: 10 }}>
              Every card below is a prospective test to validate with real data — not an assertion of existing gaps, benchmarks, or guaranteed uplift.
            </p>
          </div>
        </header>

        {/* Six experiment cards */}
        <div className="lab-grid">
          {GROWTH_EXPERIMENTS.map((exp, idx) => (
            <article key={exp.id} className="exp-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="mono-label">EXP 0{idx + 1} · {exp.theme}</span>
                <span className="badge-tag proposed">Prospective</span>
              </div>
              <h3>{exp.title}</h3>
              <div className="exp-field">
                <strong>Hypothesis</strong>
                {exp.hypothesis}
              </div>
              <div className="exp-field">
                <strong>Audience</strong>
                {exp.audience}
              </div>
              <div className="exp-field">
                <strong>Test design</strong>
                {exp.testDesign}
              </div>
              <div className="exp-field">
                <strong>Primary KPI</strong>
                <span className="mono-num" style={{ color: 'var(--olive)', fontWeight: 500 }}>
                  {exp.primaryKpi}
                </span>
              </div>
              <div className="exp-field">
                <strong>Guardrails</strong>
                <div className="guardrail-list">
                  {exp.guardrails.map((g) => (
                    <span key={g} className="spec-chip">{g}</span>
                  ))}
                </div>
              </div>
              <div className="exp-field" style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <strong>Next action</strong>
                {exp.nextAction}
              </div>
            </article>
          ))}
        </div>

        {/* Interactive ICE Experiment Prioritizer */}
        <section className="ice-panel" aria-labelledby="ice-title">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 }}>
            <div>
              <span className="mono-label">Interactive tool · Formula: Impact × Confidence × Ease (1–5)</span>
              <h2 id="ice-title" style={{ fontSize: '1.5rem', marginTop: 4 }}>
                Experiment Prioritizer
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--charcoal-muted)', marginTop: 6, maxWidth: 640 }}>
                Adjust the 1–5 inputs below to re-rank hypotheses dynamically. Initial example scores are{' '}
                <strong>illustrative only</strong> — not actual DaMENSCH data or internal estimates.
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: '0.82rem', padding: '9px 15px' }}
              onClick={() => setScores(getInitialScores())}
            >
              <RotateCcw size={14} />
              Reset defaults
            </button>
          </div>

          <div className="ice-table-wrap">
            <table className="ice-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Experiment</th>
                  <th>Primary KPI</th>
                  <th>Guardrails</th>
                  <th>Impact</th>
                  <th>Confidence</th>
                  <th>Ease</th>
                  <th>ICE (I×C×E)</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map((row, rankIdx) => (
                  <tr key={row.exp.id}>
                    <td className="mono-num" style={{ fontWeight: 600 }}>#{rankIdx + 1}</td>
                    <td>
                      <strong style={{ display: 'block', fontSize: '0.9rem' }}>{row.exp.title}</strong>
                      <span className="mono-label">{row.exp.theme}</span>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--charcoal-soft)' }}>{row.exp.primaryKpi}</td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--charcoal-muted)', maxWidth: 190 }}>
                      {row.exp.guardrails.join(' · ')}
                    </td>
                    <td>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        className="ice-input"
                        aria-label={`Impact score for ${row.exp.title}`}
                        value={row.impact}
                        onChange={(e) => updateScore(row.exp.id, 'impact', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        className="ice-input"
                        aria-label={`Confidence score for ${row.exp.title}`}
                        value={row.confidence}
                        onChange={(e) => updateScore(row.exp.id, 'confidence', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        className="ice-input"
                        aria-label={`Ease score for ${row.exp.title}`}
                        value={row.ease}
                        onChange={(e) => updateScore(row.exp.id, 'ease', e.target.value)}
                      />
                    </td>
                    <td>
                      <span className="ice-score">{row.total}</span>
                      <span className="mono-label" style={{ marginLeft: 4 }}>/125</span>
                      <div className="ice-bar-track" aria-hidden="true">
                        <div className="ice-bar-fill" style={{ width: `${(row.total / 125) * 100}%` }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  );
}
