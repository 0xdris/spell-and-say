import { useEffect, useMemo, useState } from 'react';
import Keyboard from './Keyboard.jsx';
import Avatar from './Avatar.jsx';
import PronounceStep from './PronounceStep.jsx';
import { checkSpelling, checkMeaning, checkSentence } from '../lib/grading.js';
import { buildFeedback } from '../lib/feedback.js';
import { bandForClass, nextWord, recordResult } from '../lib/session.js';
import { CHEERS, TRY_AGAIN, pick, chime } from '../lib/cheer.js';
import { loadDictionary, unknownWords } from '../lib/dictionary.js';

// One practice session. Each word goes through:
//   1. spell it (everyone)
//   2. say it aloud (everyone)
//   3. meaning (P3 to P6, when the word has one)
//   4. sentence (P3 to P6)
// Every right step earns a star, saved straight away so a closed app does not lose it.
// Wrong answers get a gentle nudge and a retry. Corrections are shown, not hidden.
export default function Practice({ pupil, cards, onCards, onActivity, onDone }) {
  const band = useMemo(() => bandForClass(pupil.classCode), [pupil.classCode]);
  const [localCards, setLocalCards] = useState(cards);
  const [word, setWord] = useState(() => nextWord(pupil.classCode, cards));
  const [stage, setStage] = useState('spell');
  const [typed, setTyped] = useState('');
  const [sentenceText, setSentenceText] = useState('');
  const [warnedText, setWarnedText] = useState(null);
  const [dictionary, setDictionary] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [cheer, setCheer] = useState('');
  const [stars, setStars] = useState(0);
  const [wordsDone, setWordsDone] = useState(0);

  // Keep the parent's copy of the cards in step with this session.
  useEffect(() => {
    onCards(localCards);
    // Runs only when the cards change; onCards is not a dependency on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localCards]);

  // The dictionary is only needed for sentences, so load it when the band uses them.
  useEffect(() => {
    if (band.sentenceStep) loadDictionary().then(setDictionary);
  }, [band.sentenceStep]);

  if (!word) {
    return (
      <div className="card celebrate">
        <Avatar id={pupil.avatarId} size={72} />
        <h2>Well done, {pupil.name}!</h2>
        <p>You earned {stars} star{stars === 1 ? '' : 's'} today. No more words are due right now.</p>
        <button onClick={onDone}>Back home</button>
      </div>
    );
  }

  const canMeaning = band.meaningStep && Boolean(word.meaning);
  const canSentence = band.sentenceStep;

  function resetWordState() {
    setFeedback(null);
    setCheer('');
    setTyped('');
    setSentenceText('');
  }

  // Moves to the next stage, or to the next word when the word is finished.
  function advance(fromStage) {
    resetWordState();
    if (fromStage === 'spell') return setStage('say');
    if (fromStage === 'say' && canMeaning) return setStage('meaning');
    if ((fromStage === 'say' || fromStage === 'meaning') && canSentence) return setStage('sentence');
    nextWordNow();
  }

  function nextWordNow() {
    setWordsDone((n) => n + 1);
    setStage('spell');
    setWarnedText(null);
    setWord(nextWord(pupil.classCode, localCards));
  }

  // A right step: star, cheer, chime, and saved to the pupil straight away.
  function celebrate(next) {
    setCheer(pick(CHEERS));
    setStars((s) => s + 1);
    onActivity(1);
    chime();
    setFeedback({ correct: true, messages: [], modelSentence: null });
    setTimeout(() => advance(next), 1200);
  }

  function recordWord(correct) {
    setLocalCards((c) => recordResult(c, word.id, correct));
  }

  function checkSpellingStep() {
    if (!typed.trim()) return;
    const correct = checkSpelling(typed, word.word);
    recordWord(correct);
    if (correct) return celebrate('spell');
    // Wrong: show the off letters and the tip, then clear the box so the child retypes.
    setFeedback(
      buildFeedback({
        band: band.name,
        word: word.word,
        correctSpelling: word.word,
        typed,
        meaning: null,
        sentence: null,
        exampleSentence: word.exampleSentence,
      })
    );
    setCheer(pick(TRY_AGAIN));
    setTyped('');
  }

  function checkMeaningStep() {
    if (!typed.trim()) return;
    const correct = checkMeaning(typed, word.acceptableMeanings || []);
    if (correct) return celebrate('meaning');
    setFeedback(
      buildFeedback({
        band: band.name,
        word: word.word,
        correctSpelling: word.word,
        typed: word.word,
        meaning: { correct: false, expected: word.meaning },
        sentence: null,
        exampleSentence: word.exampleSentence,
      })
    );
    setCheer(pick(TRY_AGAIN));
    setTyped('');
  }

  function checkSentenceStep() {
    const text = sentenceText.trim();
    if (!text) return;
    const result = checkSentence(text, word.word);
    const structural = {
      usesWord: result.usesWord,
      tooShort: result.tooShort,
      startsWithCapital: /^[A-Z]/.test(text),
      endsWithPunctuation: /[.!?]$/.test(text),
    };
    const unknown = dictionary ? unknownWords(text, dictionary) : [];
    const structurallyRight = result.ok && structural.startsWithCapital && structural.endsWithPunctuation;

    // Spelling hints do not block the pupil. They show once, and a second Check accepts the sentence.
    if (structurallyRight && unknown.length > 0 && warnedText !== text) {
      setWarnedText(text);
      setFeedback(
        buildFeedback({
          band: band.name,
          word: word.word,
          correctSpelling: word.word,
          typed: word.word,
          meaning: null,
          sentence: structural,
          unknown,
          exampleSentence: word.exampleSentence,
        })
      );
      setCheer('Look again at the highlighted words, then tap Check to finish.');
      return;
    }

    if (structurallyRight) return celebrate('sentence');

    setFeedback(
      buildFeedback({
        band: band.name,
        word: word.word,
        correctSpelling: word.word,
        typed: word.word,
        meaning: null,
        sentence: structural,
        unknown,
        exampleSentence: word.exampleSentence,
      })
    );
    setCheer(pick(TRY_AGAIN));
  }

  function onKey(ch) {
    if (feedback?.correct) return;
    if (stage === 'sentence') return setSentenceText((t) => t + ch);
    setTyped((t) => t + ch);
  }
  function onBackspace() {
    if (feedback?.correct) return;
    if (stage === 'sentence') return setSentenceText((t) => t.slice(0, -1));
    setTyped((t) => t.slice(0, -1));
  }
  function onEnter() {
    if (feedback?.correct) return;
    if (stage === 'spell') return checkSpellingStep();
    if (stage === 'meaning') return checkMeaningStep();
    if (stage === 'sentence') return checkSentenceStep();
  }

  const value = stage === 'sentence' ? sentenceText : typed;
  const prompt =
    stage === 'spell'
      ? 'Listen carefully, then spell it!'
      : stage === 'say'
        ? 'Now say it out loud!'
        : stage === 'meaning'
          ? 'What does it mean?'
          : 'Write your own sentence!';

  return (
    <div className="card practice">
      <div className="session-bar">
        <span>⭐ {stars}</span>
        <span>{wordsDone} word{wordsDone === 1 ? '' : 's'} done</span>
      </div>

      {band.parentHelp && stage === 'spell' && (
        <p className="parent-hint">Parent tip: sit with your child and read the word together.</p>
      )}

      <div className="mascot">
        <Avatar id={pupil.avatarId} size={56} />
        <span className="bubble">{cheer || prompt}</span>
      </div>

      {stage === 'spell' && word.emoji && <div className="word-emoji" aria-hidden="true">{word.emoji}</div>}

      {stage === 'say' && (
        <PronounceStep
          word={word.word}
          parentHint={band.parentHelp}
          onSaid={() => celebrate('say')}
          onTryAgain={() => setCheer(pick(TRY_AGAIN))}
        />
      )}

      {stage === 'spell' && (
        <p className="prompt">Listen, then type the word.</p>
      )}
      {stage === 'meaning' && <p className="prompt">What does <strong>{word.word}</strong> mean?</p>}
      {stage === 'sentence' && <p className="prompt">Use <strong>{word.word}</strong> in a sentence.</p>}

      {stage !== 'say' && (
        <div className={`answer ${feedback?.correct ? 'pop' : ''}`} aria-live="polite">{value || ' '}</div>
      )}

      {feedback && !feedback.correct && (
        <div className="feedback bad">
          {feedback.messages.map((m, i) => {
            if (m.kind === 'spelling') {
              return (
                <p key={i} className="letters">
                  {m.letters.map((l, j) => (
                    <span key={j} className={l.status === 'wrong' ? 'wrong-letter' : ''}>{l.char}</span>
                  ))}
                  {m.tip && <span className="tip">{m.tip}</span>}
                </p>
              );
            }
            if (m.kind === 'meaning') return <p key={i}>It means: {m.expected}</p>;
            if (m.kind === 'sentence') return <p key={i}>{m.text}</p>;
            return null;
          })}
          {feedback.modelSentence && <p className="model">Example: {feedback.modelSentence}</p>}
        </div>
      )}

      {stage !== 'say' && (
        <Keyboard onKey={onKey} onBackspace={onBackspace} onEnter={onEnter} disabled={Boolean(feedback?.correct)} />
      )}
      <button type="button" className="secondary" onClick={onDone}>I'm finished for today</button>
    </div>
  );
}
