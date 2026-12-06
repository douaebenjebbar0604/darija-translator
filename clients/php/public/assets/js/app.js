const output = document.getElementById('output');
const speakBtn = document.getElementById('speak');
const copyBtn = document.getElementById('copy');
const form = document.getElementById('translate-form');

// Prefer a Moroccan voice, then any Arabic voice
function pickVoice() {
  const voices = speechSynthesis.getVoices();
  return voices.find((v) => v.lang === 'ar-MA') || voices.find((v) => v.lang.startsWith('ar'));
}

speakBtn.addEventListener('click', () => {
  const utterance = new SpeechSynthesisUtterance(output.textContent);
  const voice = pickVoice();
  if (voice) utterance.voice = voice;
  utterance.lang = voice ? voice.lang : 'ar';
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
});

copyBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.textContent);
  const label = copyBtn.textContent;
  copyBtn.textContent = 'Copied';
  setTimeout(() => { copyBtn.textContent = label; }, 1500);
});

// Ctrl+Enter submits the form
form.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 'Enter') form.requestSubmit();
});