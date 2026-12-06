import { translate } from "../lib/api.js";
import { getSettings, saveSettings } from "../lib/settings.js";
import { speak, listen } from "../lib/speech.js";

const $ = (id) => document.getElementById(id);

async function runTranslation() {
  const text = $("input").value.trim();
  if (!text) return null;
  $("status").textContent = "Translating…";
  $("output").textContent = "";
  try {
    const result = await translate(text);
    $("output").textContent = result;
    $("status").textContent = "";
    return result;
  } catch (e) {
    $("status").textContent = e.message;
    return null;
  }
}

async function readAloud() {
  const text = $("output").textContent;
  if (!text) return;
  const lang = await speak(text);
  if (!lang || !lang.startsWith("ar-MA")) {
    $("status").textContent = lang
      ? "Using voice: " + lang + " (no Moroccan voice installed)"
      : "No Arabic voice found on this system";
  } else {
    $("status").textContent = "";
  }
}

// Text selected via the context menu (works whether the panel was closed or already open)
async function consumePending() {
  const { pendingText } = await chrome.storage.session.get("pendingText");
  if (pendingText) {
    await chrome.storage.session.remove("pendingText");
    $("input").value = pendingText;
    runTranslation();
  }
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "session" && changes.pendingText) consumePending();
});

$("translate").onclick = runTranslation;
$("speak").onclick = readAloud;

// Voice-to-voice: speak -> transcribe -> translate -> read aloud
$("mic").onclick = () => {
  $("status").textContent = "Listening…";
  listen($("lang").value, async (transcript) => {
    $("input").value = transcript;
    if (await runTranslation()) readAloud();
  }, (message) => { $("status").textContent = message; });
};

$("save").onclick = async () => {
  await saveSettings({ url: $("url").value, user: $("user").value, pass: $("pass").value });
  $("status").textContent = "Saved";
};

(async () => {
  const s = await getSettings();
  $("url").value = s.url; $("user").value = s.user; $("pass").value = s.pass;
  consumePending();
})();

$("allow-mic").onclick = () => chrome.tabs.create({ url: chrome.runtime.getURL("permission/permission.html") });