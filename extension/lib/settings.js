const DEFAULTS = { url: "http://localhost:8080/api/translate", user: "admin", pass: "admin" };

export async function getSettings() {
  return { ...DEFAULTS, ...(await chrome.storage.local.get(["url", "user", "pass"])) };
}

export async function saveSettings(settings) {
  await chrome.storage.local.set(settings);
}