import { translate } from "../lib/api.js";
import { getSettings, saveSettings } from "../lib/settings.js";

const $ = (id) => document.getElementById(id);

async function runTranslation() {
  const text = $("input").value.trim();
  if (!text) return;
  $("status").textContent = "Translating…";
  $("output").textContent = "";
  try {
    $("output").textContent = await translate(text);
    $("status").textContent = "";
  } catch (e) {
    $("status").textContent = e.message;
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
$("save").onclick = async () => {
  await saveSettings({ url: $("url").value, user: $("user").value, pass: $("pass").value });
  $("status").textContent = "Saved";
};

(async () => {
  const s = await getSettings();
  $("url").value = s.url; $("user").value = s.user; $("pass").value = s.pass;
  consumePending();
})();