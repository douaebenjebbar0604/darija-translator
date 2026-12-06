/** Loads the voice list (Chrome fills it asynchronously). */
function loadVoices() {
  return new Promise((resolve) => {
    const voices = speechSynthesis.getVoices();
    if (voices.length) return resolve(voices);
    speechSynthesis.onvoiceschanged = () => resolve(speechSynthesis.getVoices());
    setTimeout(() => resolve(speechSynthesis.getVoices()), 1000); // fallback
  });
}

/** Reads text aloud. Prefers a Moroccan voice, then any Arabic voice. Returns the voice language used, or null. */
export async function speak(text) {
  if (!text) return null;
  const voices = await loadVoices();
  const voice = voices.find((v) => v.lang === "ar-MA")
    || voices.find((v) => v.lang.startsWith("ar"));
  const utterance = new SpeechSynthesisUtterance(text);
  if (voice) utterance.voice = voice;
  utterance.lang = voice ? voice.lang : "ar";
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
  return voice ? voice.lang : null;
}

export function stopSpeaking() {
  speechSynthesis.cancel();
}

/** Speech-to-text. Calls onResult(transcript) or onError(message). */
export function listen(lang, onResult, onError) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    onError("Speech recognition is not supported in this browser");
    return;
  }
  const recognition = new SR();
  recognition.lang = lang;
  recognition.interimResults = false;
  recognition.onresult = (e) => onResult(e.results[0][0].transcript);
  recognition.onerror = (e) => onError(
    e.error === "not-allowed"
      ? "Microphone access was blocked. Allow it for this extension (see README notes)."
      : "Microphone error: " + e.error);
  recognition.start();
}