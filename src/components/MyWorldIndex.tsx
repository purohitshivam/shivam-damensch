import { ArrowRight, Sun } from 'lucide-react';
import { PERSONAL_INTERESTS } from '../data/personal';
import type { InterestId } from '../data/portfolio';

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
            <span className="mono-label">After Hours · Direct index</span>
            <h2 id="my-world-heading">My World</h2>
          </div>
          <p>
            Six corners of the evening terrace — open any piece directly to explore the places, stories, music, and moments beyond the work.
          </p>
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
                <p>{item.intro}</p>
              </div>
              <div className="world-card-foot">
                <span>Open</span>
                <ArrowRight size={15} aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>

        <div className="companion-grid companion-grid-two" style={{ marginTop: 32 }}>
          <button type="button" className="companion-card" onClick={onOpenNightAbout}>
            <span className="mono-label">After Hours</span>
            <h3>About Shivam</h3>
            <p>A short personal note connecting the six corners of this terrace, plus LinkedIn.</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, marginTop: 'auto', paddingTop: 8 }}>
              Read note <ArrowRight size={14} aria-hidden="true" />
            </span>
          </button>

          <button type="button" className="companion-card" onClick={onBackToWork}>
            <span className="mono-label">Return to daylight</span>
            <h3>By Day · Professional Portfolio</h3>
            <p>Switch back to the six verified case studies, First 90 Days plan, and recruiter view.</p>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, marginTop: 'auto', paddingTop: 8 }}>
              <Sun size={14} aria-hidden="true" /> Switch to By Day
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
