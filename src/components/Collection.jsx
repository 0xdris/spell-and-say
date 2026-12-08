import { stickerStatus } from '../lib/progress.js';
import Avatar from './Avatar.jsx';

// Sticker collection. Stickers come from streaks: day 1 unlocks the first animal,
// day 2 the second, and so on. Locked stickers show the day that unlocks them.
export default function Collection({ pupil, longestStreak, onBack }) {
  const stickers = stickerStatus(longestStreak);
  const earned = stickers.filter((s) => s.unlocked).length;
  return (
    <div className="card">
      <h2>Sticker collection</h2>
      <p className="session-bar"><span>{earned} of {stickers.length} collected</span></p>
      <div className="sticker-grid">
        {stickers.map((s) => (
          <div key={s.id} className={`sticker ${s.unlocked ? 'earned' : 'locked'}`}>
            {s.unlocked ? <Avatar id={s.id} size={48} /> : <span className="sticker-lock">🔒</span>}
            <span className="sticker-label">{s.unlocked ? s.label : `Day ${s.unlockDay}`}</span>
          </div>
        ))}
      </div>
      <p className="hint">Keep your streak going to unlock more, {pupil.name}!</p>
      <button className="secondary wide" onClick={onBack}>Back home</button>
    </div>
  );
}
