import { useEffect, useState } from 'react';
import AddPupil from './components/AddPupil.jsx';
import Avatar from './components/Avatar.jsx';
import Practice from './components/Practice.jsx';
import PinGate from './components/PinGate.jsx';
import StarForest from './components/StarForest.jsx';
import Collection from './components/Collection.jsx';
import Guardian from './components/Guardian.jsx';
import Privacy from './components/Privacy.jsx';
import { loadPupils, savePupils, loadCards, saveCards, deleteCards, newId } from './lib/storage.js';
import { currentStreak, longestStreak, badgeFor, dayKey } from './lib/streak.js';
import { ensureCards } from './lib/session.js';
import { hashPin } from './lib/pin.js';

// Screens: home, add, edit, gate (PIN), practice, forest, stickers, guardian, privacy.
export default function App() {
  const [pupils, setPupils] = useState(() => loadPupils());
  const [screen, setScreen] = useState('home');
  const [activeId, setActiveId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [gate, setGate] = useState(null); // { pupil, nextScreen } while a PIN is being checked
  const [unlockedIds, setUnlockedIds] = useState(new Set()); // unlocked for this visit only
  const [cards, setCards] = useState({});

  const active = pupils.find((p) => p.id === activeId) || null;
  const editing = pupils.find((p) => p.id === editingId) || null;

  useEffect(() => {
    savePupils(pupils);
  }, [pupils]);

  // Opens a pupil's screen, asking for their PIN first if they have one.
  function openPupil(pupil, nextScreen) {
    setActiveId(pupil.id);
    if (pupil.pinHash && !unlockedIds.has(pupil.id)) {
      setGate({ pupil, nextScreen });
      return setScreen('gate');
    }
    enter(pupil, nextScreen);
  }

  function enter(pupil, nextScreen) {
    if (nextScreen === 'practice') setCards(ensureCards(pupil.classCode, loadCards(pupil.id)));
    setActiveId(pupil.id);
    setScreen(nextScreen);
  }

  function onPinOk() {
    setUnlockedIds((s) => new Set(s).add(gate.pupil.id));
    enter(gate.pupil, gate.nextScreen);
    setGate(null);
  }

  function updateCards(next) {
    setCards(next);
    if (active) saveCards(active.id, next);
  }

  // Called on every right step. Saves the star and today's practice day immediately,
  // so closing the app mid-session does not lose progress.
  function recordActivity(stars) {
    if (!active) return;
    setPupils((list) =>
      list.map((p) =>
        p.id === active.id
          ? {
              ...p,
              totalStars: (p.totalStars || 0) + stars,
              practiceDays: [...new Set([...(p.practiceDays || []), dayKey()])],
            }
          : p
      )
    );
  }

  async function addPupil({ name, age, classCode, avatarId, pin, consent }) {
    const pupil = {
      id: newId('p'),
      name,
      age,
      classCode,
      avatarId,
      pinHash: await hashPin(pin),
      consentAt: consent ? new Date().toISOString() : null,
      createdAt: Date.now(),
      practiceDays: [],
      totalStars: 0,
    };
    setPupils((list) => [...list, pupil]);
    setScreen('home');
  }

  async function savePupilEdits(changes) {
    // consent is only recorded when the pupil is first added, so it is not copied here.
    const { pin, consent, ...details } = changes;
    setPupils((list) =>
      list.map((p) => {
        if (p.id !== editingId) return p;
        return { ...p, ...details, ...(pin ? { pinHash: null } : {}) };
      })
    );
    if (pin) {
      const hash = await hashPin(pin);
      setPupils((list) => list.map((p) => (p.id === editingId ? { ...p, pinHash: hash } : p)));
    }
    setEditingId(null);
    setScreen('guardian');
  }

  function removePupil() {
    deleteCards(editingId);
    setPupils((list) => list.filter((p) => p.id !== editingId));
    setEditingId(null);
    setScreen('guardian');
  }

  return (
    <div className="app">
      <header>
        <h1>Spell &amp; Say</h1>
      </header>

      {screen === 'home' && (
        <main>
          {pupils.length === 0 && (
            <div className="card">
              <p>No pupils yet. Add one to start.</p>
            </div>
          )}
          {pupils.map((p) => {
            const days = p.practiceDays || [];
            const streak = currentStreak(days);
            const badge = badgeFor(streak);
            return (
              <div className="card pupil" key={p.id}>
                <Avatar id={p.avatarId} size={56} />
                <div className="pupil-info">
                  <strong>{p.name}</strong>
                  <span>{p.classCode} · ⭐ {p.totalStars || 0}</span>
                  <span>
                    🔥 {streak} day{streak === 1 ? '' : 's'}{badge ? ` · ${badge}-day badge` : ''}
                  </span>
                </div>
                <div className="pupil-actions">
                  <button onClick={() => openPupil(p, 'practice')}>Practise</button>
                  <button className="secondary" onClick={() => openPupil(p, 'forest')}>Forest</button>
                  <button className="secondary" onClick={() => openPupil(p, 'stickers')}>Stickers</button>
                </div>
              </div>
            );
          })}
          <button className="secondary wide" onClick={() => setScreen('add')}>+ Add a pupil</button>
          <button className="secondary wide" onClick={() => setScreen('guardian')}>Guardian view</button>
        </main>
      )}

      {screen === 'add' && (
        <main>
          <AddPupil onSave={addPupil} onCancel={() => setScreen('home')} />
        </main>
      )}

      {screen === 'edit' && editing && (
        <main>
          <AddPupil
            pupil={editing}
            onSave={savePupilEdits}
            onDelete={removePupil}
            onCancel={() => setScreen('guardian')}
          />
        </main>
      )}

      {screen === 'gate' && gate && (
        <main>
          <PinGate pupil={gate.pupil} onOpen={onPinOk} onBack={() => setScreen('home')} />
        </main>
      )}

      {screen === 'practice' && active && (
        <main>
          <Practice
            pupil={active}
            cards={cards}
            onCards={updateCards}
            onActivity={recordActivity}
            onDone={() => setScreen('home')}
          />
        </main>
      )}

      {screen === 'forest' && active && (
        <main>
          <StarForest pupil={active} onBack={() => setScreen('home')} />
        </main>
      )}

      {screen === 'stickers' && active && (
        <main>
          <Collection pupil={active} longestStreak={longestStreak(active.practiceDays || [])} onBack={() => setScreen('home')} />
        </main>
      )}

      {screen === 'guardian' && (
        <main>
          <Guardian
            pupils={pupils}
            onEdit={(p) => {
              setEditingId(p.id);
              setScreen('edit');
            }}
            onPrivacy={() => setScreen('privacy')}
            onBack={() => setScreen('home')}
          />
        </main>
      )}

      {screen === 'privacy' && (
        <main>
          <Privacy onBack={() => setScreen('home')} />
        </main>
      )}
    </div>
  );
}
