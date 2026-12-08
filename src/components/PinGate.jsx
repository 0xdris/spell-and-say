import { useState } from 'react';
import { verifyPin, isValidPin } from '../lib/pin.js';
import Avatar from './Avatar.jsx';

// Asks a pupil for their PIN before their practice, map or stickers open.
// Why: siblings share a device, so one child should not see or change another's progress.
export default function PinGate({ pupil, onOpen, onBack }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!isValidPin(pin)) return setError('Your PIN has four numbers.');
    if (await verifyPin(pin, pupil.pinHash)) onOpen();
    else {
      setError('Not quite. Try again.');
      setPin('');
    }
  }

  return (
    <form className="card celebrate" onSubmit={submit}>
      <Avatar id={pupil.avatarId} size={72} />
      <h2>Hi {pupil.name}!</h2>
      <label>
        Type your PIN
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          autoComplete="off"
          autoFocus
        />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button type="button" className="secondary" onClick={onBack}>Back</button>
        <button type="submit">Let's go</button>
      </div>
    </form>
  );
}
