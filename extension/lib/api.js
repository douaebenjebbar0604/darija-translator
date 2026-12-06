import { getSettings } from "./settings.js";

/** Calls the REST endpoint and returns the Darija translation. Throws Error with a readable message. */
export async function translate(text) {
  const s = await getSettings();
  const res = await fetch(s.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Basic " + btoa(unescape(encodeURIComponent(s.user + ":" + s.pass)))
    },
    body: JSON.stringify({ text })
  });
  if (res.status === 401) throw new Error("Wrong credentials (401)");
  if (!res.ok) {
    let message = "Server error " + res.status;
    try { message = (await res.json()).error || message; } catch { /* body was not JSON */ }
    throw new Error(message);
  }
  return (await res.json()).translation;
}