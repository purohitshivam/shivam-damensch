import { ArrowRight, Moon } from 'lucide-react';
import { CASE_STUDIES, type GarmentId } from '../data/portfolio';

interface CollectionIndexProps {
  onSelectCase: (id: GarmentId) => void;
  onOpenFirst90Days: () => void;
  onOpenAbout: () => void;
  onSwitchToAfterHours: () => void;
}

export function CollectionIndex({
  onSelectCase,
  onOpenFirst90Days,
  onOpenAbout,
  onSwitchToAfterHours,
}: CollectionIndexProps) {
  return (
    <section id="collection" className="page-section linen-surface" aria-labelledby="collection-heading">
      <div className="page-section-inner">
        <div className="section-head">
          <div>
            <span className="mono-label">The Collection · Direct-access index</span>
            <h2 id="collection-heading">Six competencies, verified by evidence.</h2>
          </div>
          <p>
            Every piece on the line opens a structured case study separating verified résumé outcomes from proposed DaMENSCH applications.
          </p>
        </div>

        <div className="collection-grid">
          {CASE_STUDIES.map((cs) => (
            <button
              key={cs.id}
              type="button"
              className="collection-card"
              onClick={() => onSelectCase(cs.id)}
            >
              <div className="collection-card-top">
                <span className="mono-label">{cs.index} · {cs.objectLabel}</span>
                <span className="collection-card-metric">{cs.shortMetric}</span>
              </div>
              <div className="collection-card-media">
                <img src={cs.image} alt={cs.objectLabel} loading="lazy" />
              </div>
              <div>
                <h3>{cs.garmentName}</h3>
                <p className="collection-card-comp">{cs.competency}</p>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--charcoal-soft)', lineHeight: 1.48 }}>
                {cs.attribution.split('—')[0].trim()} · {cs.period}
              </p>
              <div className="collection-card-foot">
                <span>Read case study</span>
                <ArrowRight size={15} />
              </div>
            </button>
          ))}
        </div>

        <div className="companion-grid companion-grid-two">
          <button type="button" className="companion-card" onClick={onOpenFirst90Days}>
            <span className="mono-label">Care Label · Plan</span>
            <h3>First 90 Days</h3>
            <p>Diagnose, Experiment, Scale — a proposed operating cadence, deliverables, and decision gates.</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, marginTop: 'auto', paddingTop: 8 }}>
              Unfold 90-day plan <ArrowRight size={14} />
            </span>
          </button>

          <button type="button" className="companion-card" onClick={onOpenAbout}>
            <span className="mono-label">Fast recruiter view</span>
            <h3>About Shivam</h3>
            <p>4+ years across Furlenco, Rapido, Yocket &amp; FrontRow. Printable summary table and LinkedIn.</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, marginTop: 'auto', paddingTop: 8 }}>
              View profile <ArrowRight size={14} />
            </span>
          </button>
        </div>

        <div className="after-hours-nudge">
          <span>Want to meet the person behind the numbers?</span>
          <button type="button" className="after-hours-nudge-btn" onClick={onSwitchToAfterHours}>
            <Moon size={14} aria-hidden="true" />
            Meet me after hours
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
