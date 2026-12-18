import { ArrowRight, Moon } from 'lucide-react';
import { CASE_STUDIES, SITE_META, type GarmentId } from '../data/portfolio';
import { AFTER_HOURS_HERO } from '../data/personal';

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
            <span className="mono-label">The Collection · Explore my work</span>
            <h2 id="collection-heading">{SITE_META.collectionHeading}</h2>
          </div>
          <p>{SITE_META.collectionDescription}</p>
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
                <span className="mono-label">{cs.index} · {cs.garmentName}</span>
                <span className="collection-card-metric">{cs.shortMetric}</span>
              </div>
              <div className="collection-card-media">
                <img src={cs.image} alt={cs.objectLabel} loading="lazy" />
              </div>
              <div>
                <h3>{cs.headline}</h3>
                <p className="collection-card-comp">{cs.competency}</p>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--charcoal-soft)', lineHeight: 1.48 }}>
                {cs.attribution.split('—')[0].trim()} · {cs.period}
              </p>
              <div className="collection-card-foot">
                <span>Explore</span>
                <ArrowRight size={15} />
              </div>
            </button>
          ))}
        </div>

        <div className="companion-grid companion-grid-two">
          <button type="button" className="companion-card" onClick={onOpenFirst90Days}>
            <span className="mono-label">Care Label · Plan</span>
            <h3>First 90 Days</h3>
            <p>Understand, Experiment, Scale — a proposed approach for my first 90 days at DaMENSCH.</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, marginTop: 'auto', paddingTop: 8 }}>
              Explore <ArrowRight size={14} />
            </span>
          </button>

          <button type="button" className="companion-card" onClick={onOpenAbout}>
            <span className="mono-label">Career at a glance</span>
            <h3>About Shivam</h3>
            <p>4+ years across Furlenco, Rapido, Yocket &amp; FrontRow. Printable summary table and LinkedIn.</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, marginTop: 'auto', paddingTop: 8 }}>
              Get to know me <ArrowRight size={14} />
            </span>
          </button>
        </div>

        <div className="after-hours-nudge">
          <span>{AFTER_HOURS_HERO.modeTagline}</span>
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
