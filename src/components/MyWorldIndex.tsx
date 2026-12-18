import { ArrowRight, Sun } from 'lucide-react';
import { AFTER_HOURS_HERO, PERSONAL_INTERESTS } from '../data/personal';
import { SITE_META, type InterestId } from '../data/portfolio';

interface MyWorldIndexProps {
  onSelectInterest: (id: InterestId) => void;
  onOpenNightAbout: () => void;
  onBackToWork: () => void;
}

export function MyWorldIndex({
  onSelectInterest,
  onOpenNightAbout,
  onBackToWork,
}: MyWorldIndexProps) {
  return (
    <section id="my-world" className="page-section night-index-section" aria-labelledby="my-world-heading">
      <div className="page-section-inner">
        <div className="section-head">
          <div>
            <span className="mono-label">After Hours · My World</span>
            <h2 id="my-world-heading">{AFTER_HOURS_HERO.collectionHeading}</h2>
          </div>
          <p>{AFTER_HOURS_HERO.collectionDescription}</p>
        </div>

        <div className="my-world-grid">
          {PERSONAL_INTERESTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`world-card ${item.id === 'united' ? 'world-card-united' : ''}`}
              onClick={() => onSelectInterest(item.id)}
            >
              <div className="world-card-media">
                <img src={item.thumbnail} alt={item.thumbnailAlt} loading="lazy" />
              </div>
              <div className="world-card-body">
                <span className="mono-label">{item.objectTitle}</span>
                <h3>{item.label}</h3>
                <p>{item.microcopy}</p>
              </div>
              <div className="world-card-foot">
                <span>Explore</span>
                <ArrowRight size={15} aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>

        <div className="companion-grid companion-grid-two" style={{ marginTop: 32 }}>
          <button type="button" className="companion-card" onClick={onOpenNightAbout}>
            <span className="mono-label">After Hours</span>
            <h3>More than what I do.</h3>
            <p>{AFTER_HOURS_HERO.modeTagline}</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, marginTop: 'auto', paddingTop: 8 }}>
              Get to know me <ArrowRight size={14} aria-hidden="true" />
            </span>
          </button>

          <button type="button" className="companion-card" onClick={onBackToWork}>
            <span className="mono-label">By Day</span>
            <h3>Professional Portfolio</h3>
            <p>{SITE_META.modeTaglineDay}</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, marginTop: 'auto', paddingTop: 8 }}>
              <Sun size={14} aria-hidden="true" /> Explore my work
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
