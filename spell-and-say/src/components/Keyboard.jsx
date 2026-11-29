// On-screen keyboard. Why this exists: the answer is typed into this component,
// not an <input>, so the phone's autocomplete, autocorrect and suggestion bar
// never see what the pupil types. The same keyboard shows on Android and iPhone.

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

export default function Keyboard({ onKey, onBackspace, onEnter, disabled }) {
  return (
    <div className="keyboard" role="group" aria-label="Keyboard" aria-disabled={disabled}>
      {ROWS.map((row, i) => (
        <div className="kb-row" key={i}>
          {row.split('').map((ch) => (
            <button
              key={ch}
              type="button"
              className="kb-key"
              disabled={disabled}
              onClick={() => onKey(ch)}
            >
              {ch}
            </button>
          ))}
        </div>
      ))}
      <div className="kb-row">
        <button type="button" className="kb-key kb-wide" disabled={disabled} onClick={onBackspace}>
          ⌫
        </button>
        <button type="button" className="kb-key kb-wide kb-enter" disabled={disabled} onClick={onEnter}>
          Check
        </button>
      </div>
    </div>
  );
}
