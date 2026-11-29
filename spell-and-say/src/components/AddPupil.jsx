import { useState } from 'react';
import { AVATARS } from '../lib/avatars.js';
import { CLASSES } from '../lib/levels.js';
import { isValidPin } from '../lib/pin.js';
import Avatar from './Avatar.jsx';

// Add or edit a pupil. Adding needs a guardian's consent and a PIN.
// Editing (from the guardian view only) lets the guardian change details, reset the PIN or remove the pupil.
export default function AddPupil({ pupil, onSave, onDelete, onCancel }) {
  const editing = Boolean(pupil);
  const [name, setName] = useState(pupil?.name || '');
  const [age, setAge] = useState(pupil ? String(pupil.age) : '');
  const [classCode, setClassCode] = useState(pupil?.classCode || 'KG');
  const [avatarId, setAvatarId] = useState(pupil?.avatarId || AVATARS[0].id);
  const [pin, setPin] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    const ageNum = Number(age);
    if (!trimmed) return setError('Please enter a name.');
    if (!Number.isInteger(ageNum) || ageNum < 3 || ageNum > 14) return setError('Age should be between 3 and 14.');
    if (!editing && !isValidPin(pin)) return setError('Choose a four-digit PIN.');
    if (editing && pin && !isValidPin(pin)) return setError('A new PIN has four numbers. Leave it blank to keep the current one.');
    if (!editing && !consent) return setError('A parent or guardian must agree before a pupil can be added.');
    onSave({ name: trimmed, age: ageNum, classCode, avatarId, pin: pin || null, consent });
  }

  function confirmDelete() {
    if (window.confirm(`Remove ${pupil.name}? Their progress and stars will be deleted.`)) onDelete();
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>{editing ? `Edit ${pupil.name}` : 'Add a pupil'}</h2>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoComplete="off" autoCorrect="off" autoCapitalize="words" spellCheck={false} />
      </label>
      <label>
        Age
        <input value={age} onChange={(e) => setAge(e.target.value)} inputMode="numeric" maxLength={2} autoComplete="off" />
      </label>
      <label>
        Class
        <select value={classCode} onChange={(e) => setClassCode(e.target.value)}>
          {CLASSES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        {editing ? 'New PIN (leave blank to keep the current one)' : 'Choose a 4-digit PIN'}
        <input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} autoComplete="off" />
      </label>
      <fieldset>
        <legend>Pick an animal</legend>
        <div className="avatar-grid">
          {AVATARS.map((a) => (
            <button
              type="button"
              key={a.id}
              className={`avatar-choice ${a.id === avatarId ? 'selected' : ''}`}
              onClick={() => setAvatarId(a.id)}
              aria-label={a.label}
              aria-pressed={a.id === avatarId}
            >
              <Avatar id={a.id} size={44} />
            </button>
          ))}
        </div>
      </fieldset>

      {!editing && (
        <label className="consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          I am a parent or guardian. I have read the privacy notice and agree to this child using Spell &amp; Say.
        </label>
      )}

      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        {editing && <button type="button" className="danger" onClick={confirmDelete}>Remove pupil</button>}
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
        <button type="submit">Save</button>
      </div>
    </form>
  );
}
