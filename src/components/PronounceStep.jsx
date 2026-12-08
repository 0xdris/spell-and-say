import { useEffect, useRef, useState } from 'react';
import { speak } from '../lib/speech.js';

// Listen, say it, check it. The child hears the word, says it aloud, and can
// record and play back their own voice. Pronunciation is self-rated, because
// reliable automatic scoring is not available on iPhone.
// Privacy: recordings stay in memory on this device, are never uploaded, and
// are discarded when the child moves on.
export default function PronounceStep({ word, onSaid, onTryAgain, parentHint }) {
  const [recording, setRecording] = useState(false);
  const [clipUrl, setClipUrl] = useState(null);
  const [micError, setMicError] = useState('');
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  // Free the recording's memory when the word changes or the screen closes.
  useEffect(() => {
    return () => {
      if (clipUrl) URL.revokeObjectURL(clipUrl);
    };
  }, [clipUrl]);

  async function startRecording() {
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        setClipUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch {
      setMicError('The microphone is not available. Say the word out loud, then tap "I said it!".');
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  function tryAgain() {
    setClipUrl(null);
    setRecording(false);
    onTryAgain();
  }

  return (
    <div className="pronounce">
      {parentHint && <p className="parent-hint">Parent tip: say the word together first.</p>}
      <p className="prompt">Listen, then say <strong>{word}</strong> out loud.</p>

      <div className="row wrap">
        <button type="button" className="secondary" onClick={() => speak(word)}>🔊 Listen</button>
        {!recording ? (
          <button type="button" onClick={startRecording}>🎤 Record me</button>
        ) : (
          <button type="button" className="stop" onClick={stopRecording}>⏹ Stop</button>
        )}
      </div>

      {micError && <p className="hint" role="status">{micError}</p>}

      {clipUrl && (
        <div className="playback">
          <p className="hint">Listen to your voice:</p>
          <audio controls src={clipUrl} />
        </div>
      )}

      <div className="row wrap">
        <button type="button" className="secondary" onClick={tryAgain}>Let's try again</button>
        <button type="button" onClick={onSaid}>✅ I said it!</button>
      </div>
    </div>
  );
}
