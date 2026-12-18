import type { CSSProperties } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  CASE_STUDIES,
  getCaseById,
  type CaseStudy,
  type GarmentId,
} from '../data/portfolio';
import { CaseCharts } from './CaseCharts';

interface CaseStudyViewProps {
  caseStudy: CaseStudy;
  onBack: () => void;
  onSelectCase: (id: GarmentId) => void;
}

export function CaseStudyView({
  caseStudy,
  onBack,
  onSelectCase,
}: CaseStudyViewProps) {
  const idx = CASE_STUDIES.findIndex((c) => c.id === caseStudy.id);
  const prev = CASE_STUDIES[(idx - 1 + CASE_STUDIES.length) % CASE_STUDIES.length];
  const next = CASE_STUDIES[(idx + 1) % CASE_STUDIES.length];
  const relatedCases = caseStudy.relatedIds.map(getCaseById);

  return (
    <article
      className="view-shell linen-surface"
      aria-labelledby="case-title"
      style={{ '--accent': caseStudy.accentColor } as CSSProperties}
    >
      <div className="view-container">
        <div className="view-topbar">
          <button type="button" className="back-btn" onClick={onBack}>
            <ArrowLeft size={15} />
            Back to terrace
          </button>
          <span className="mono-label">
            Piece {caseStudy.index} of 0{CASE_STUDIES.length} · {caseStudy.competency}
          </span>
        </div>

        {/* Two-column product-detail inspired editorial hero */}
        <header className="case-hero">
          <div className="case-garment-panel">
            <img src={caseStudy.image} alt={`${caseStudy.garmentName} — ${caseStudy.objectLabel}`} />
            <div className="case-garment-spec">
              <span className="mono-label">Core strengths</span>
              <div className="composition-chips">
                {caseStudy.composition.map((skill) => (
                  <span key={skill} className="spec-chip">
                    {skill}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: '0.74rem', color: 'var(--charcoal-muted)' }}>
                <span className="mono-label">{caseStudy.objectLabel}</span>
              </div>
            </div>
          </div>

          <div className="case-hero-meta">
            <span className="mono-label">
              {caseStudy.index} · {caseStudy.garmentName}
            </span>
            <h1 id="case-title" className="case-headline">
              {caseStudy.headline}
            </h1>
            <div className="case-attribution">
              <span><strong>{caseStudy.attribution}</strong></span>
              <span className="mono-label" style={{ alignSelf: 'center' }}>{caseStudy.period}</span>
            </div>

            <div className="case-hero-metric-box">
              <span className="mono-label">Key outcome</span>
              <span className="case-hero-metric">{caseStudy.heroMetric}</span>
              <span style={{ fontSize: '0.84rem', color: 'var(--charcoal-soft)' }}>
                {caseStudy.heroMetricCaption}
              </span>
            </div>

            <p className="case-context">{caseStudy.context}</p>
          </div>
        </header>

        {/* 1. The challenge */}
        <section className="case-section">
          <div>
            <span className="mono-label">01 · Context</span>
            <h3>The challenge</h3>
          </div>
          <div>
            <p style={{ fontSize: '1.04rem', lineHeight: 1.65, color: 'var(--charcoal)' }}>
              {caseStudy.challenge}
            </p>
            {caseStudy.challengeNotes && caseStudy.challengeNotes.length > 0 && (
              <ul className="case-bullets" style={{ marginTop: 12 }}>
                {caseStudy.challengeNotes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* 2. Candidate's contribution */}
        <section className="case-section">
          <div>
            <span className="mono-label">02 · Execution</span>
            <h3>My contribution</h3>
          </div>
          <div>
            <p style={{ fontWeight: 500, fontSize: '1.02rem', lineHeight: 1.6, marginBottom: caseStudy.contribution.points?.length ? 12 : 0, color: 'var(--charcoal)' }}>
              {caseStudy.contribution.summary}
            </p>
            {caseStudy.contribution.points && caseStudy.contribution.points.length > 0 && (
              <ul className="case-bullets">
                {caseStudy.contribution.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            )}
            {caseStudy.contribution.ownershipNote && (
              <p className="ownership-note">{caseStudy.contribution.ownershipNote}</p>
            )}
          </div>
        </section>

        {/* 3. Business impact */}
        <section className="case-section">
          <div>
            <span className="mono-label">03 · Results</span>
            <h3>Business impact</h3>
          </div>
          <div>
            <div className="impact-cards-row">
              {caseStudy.verifiedImpact.map((m) => (
                <div key={m.label} className="impact-card">
                  <strong>{m.value}</strong>
                  <div className="impact-label">{m.label}</div>
                  <p>{m.detail}</p>
                </div>
              ))}
            </div>
            <CaseCharts caseStudy={caseStudy} />
          </div>
        </section>

        {/* 4. At DaMENSCH */}
        <section className="case-section">
          <div>
            <span className="mono-label">04 · Prospective</span>
            <h3>At DaMENSCH</h3>
          </div>
          <div className="hypothesis-panel">
            <span className="badge-tag proposed">Ideas to explore at DaMENSCH</span>
            <h4>{caseStudy.damenschHypothesis.title}</h4>
            <p style={{ fontSize: '0.96rem', lineHeight: 1.62, color: 'var(--charcoal)', marginTop: 8 }}>
              {caseStudy.damenschHypothesis.summary}
            </p>
            {caseStudy.damenschHypothesis.points && caseStudy.damenschHypothesis.points.length > 0 && (
              <ul className="case-bullets" style={{ marginTop: 12 }}>
                {caseStudy.damenschHypothesis.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            )}
            <p className="chart-caption" style={{ marginTop: 14 }}>
              {caseStudy.damenschHypothesis.caveat}
            </p>
          </div>
        </section>

        {/* 5. Explore more work */}
        <section className="case-section" style={{ borderBottom: 'none' }}>
          <div>
            <span className="mono-label">05 · Continue</span>
            <h3>Explore more work</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
            {relatedCases.map((rc) => (
              <button
                key={rc.id}
                type="button"
                className="page-nav-card"
                onClick={() => onSelectCase(rc.id)}
              >
                <span className="mono-label">{rc.index} · {rc.competency}</span>
                <strong style={{ fontSize: '1rem', marginTop: 2 }}>{rc.garmentName}</strong>
                <span className="mono-num" style={{ fontSize: '0.8rem', color: 'var(--olive)' }}>{rc.shortMetric}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Previous / Next navigation */}
        <nav className="case-pagination" aria-label="Case study pagination">
          <button type="button" className="page-nav-card" onClick={() => onSelectCase(prev.id)}>
            <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ArrowLeft size={12} /> Previous · {prev.index}
            </span>
            <strong style={{ fontSize: '1.05rem', marginTop: 4 }}>{prev.garmentName}</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--charcoal-muted)' }}>{prev.competency}</span>
          </button>
          <button type="button" className="page-nav-card next" onClick={() => onSelectCase(next.id)}>
            <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              Next · {next.index} <ArrowRight size={12} />
            </span>
            <strong style={{ fontSize: '1.05rem', marginTop: 4 }}>{next.garmentName}</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--charcoal-muted)' }}>{next.competency}</span>
          </button>
        </nav>
      </div>
    </article>
  );
}
