import { useEffect, useState } from 'react';
import { hasGuardianPin, setGuardianPin, checkGuardianPin } from '../lib/guardian.js';
import { loadCards } from '../lib/storage.js';
import { masteryCounts } from '../lib/progress.js';
import { longestStreak, currentStreak } from '../lib/streak.js';
import { wordsForClass } from '../lib/session.js';
import { isValidPin } from '../lib/pin.js';
import Avatar from './Avatar.jsx';

const CONSENT_KEY = 'sas.guardianConsent.v1';

// Guardian view. Shows each pupil's progress on this device, and lets the guardian edit or remove a pupil.
// Why a PIN first: children use the same device, so progress needs a lock.
export default function Guardian({ pupils, onEdit, onPrivacy, onBack }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [isNew, setIsNew] = useState(null);

  useEffect(() => setIsNew(!hasGuardianPin()), []);

  async function submit(e) {
    e.preventDefault();
    if (!isValidPin(pin)) return setError('Use exactly four digits.');
    if (isNew) {
      if (!consent) return setError('Please read the privacy notice and tick the box to continue.');
      await setGuardianPin(pin);
      localStorage.setItem(CONSENT_KEY, new Date().toISOString());
      setUnlocked(true);
      return;
    }
    if (await checkGuardianPin(pin)) setUnlocked(true);
    else setError('That PIN is not right.');
  }

  if (!unlocked) {
    if (isNew === null) return null;
    return (
      <form className="card" onSubmit={submit}>
        <h2>{isNew ? 'Set a guardian PIN' : 'Guardian view'}</h2>
        <p className="hint">{isNew ? 'Choose a four-digit PIN. You will need it to see progress.' : 'Enter your four-digit PIN.'}</p>
        <label>
          PIN
          <input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} autoComplete="off" />
        </label>
        {isNew && (
          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            I am a parent or guardian and I agree to the privacy notice.
          </label>
        )}
        {isNew && <button type="button" className="secondary wide" onClick={onPrivacy}>Read the privacy notice</button>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button type="button" className="secondary" onClick={onBack}>Back</button>
          <button type="submit">{isNew ? 'Save PIN' : 'Open'}</button>
        </div>
      </form>
    );
  }

  return (
    <div>
      {pupils.length === 0 && <div className="card"><p>No pupils yet.</p></div>}
      {pupils.map((p) => {
        const cards = loadCards(p.id);
        const { mastered, needsPractice } = masteryCounts(cards);
        const names = new Map(wordsForClass(p.classCode).map((w) => [w.id, w.word]));
        const days = p.practiceDays || [];
        const lastDay = days.length ? [...days].sort().at(-1) : 'Not yet';
        const current = currentStreak(days);
        return (
          <div className="card guardian-card" key={p.id}>
            <div className="pupil">
              <Avatar id={p.avatarId} size={48} />
              <div className="pupil-info">
                <strong>{p.name}</strong>
                <span>{p.classCode} · last practised {lastDay}</span>
              </div>
              <button className="secondary" onClick={() => onEdit(p)}>Edit</button>
            </div>
            <ul className="stats">
              <li>Current streak: {current} day{current === 1 ? '' : 's'}</li>
              <li>Best streak: {longestStreak(days)} day{longestStreak(days) === 1 ? '' : 's'}</li>
              <li>Stars collected: {p.totalStars || 0}</li>
              <li>Words mastered: {mastered}</li>
            </ul>
            <p className="hint">Words to practise more:</p>
            <p>
              {needsPractice.length
                ? needsPractice.slice(0, 10).map((id) => names.get(id) || id).join(', ')
                : 'None yet. Great work!'}
            </p>
          </div>
        );
      })}
      <button className="secondary wide" onClick={onPrivacy}>Privacy notice</button>
      <button className="secondary wide" onClick={onBack}>Back home</button>
    </div>
  );
}
