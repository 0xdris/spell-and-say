import { areaStatus } from '../lib/progress.js';

// Map of areas. Each week a new one opens. Locked areas show how long until they open,
// so the wait feels like something coming rather than something missing.
export default function StarForest({ pupil, onBack }) {
  const areas = areaStatus(pupil.createdAt);
  return (
    <div className="card">
      <h2>Star Forest</h2>
      <p className="session-bar"><span>⭐ {pupil.totalStars || 0} stars collected</span></p>
      <div className="area-grid">
        {areas.map((a) => (
          <div key={a.id} className={`area ${a.unlocked ? 'open' : 'locked'}`}>
            <span className="area-glyph" aria-hidden="true">{a.unlocked ? a.glyph : '🔒'}</span>
            <strong>{a.name}</strong>
            <span>
              {a.unlocked ? 'Open' : `Opens in ${a.daysUntilOpen} day${a.daysUntilOpen === 1 ? '' : 's'}`}
            </span>
          </div>
        ))}
      </div>
      <button className="secondary wide" onClick={onBack}>Back home</button>
    </div>
  );
}
