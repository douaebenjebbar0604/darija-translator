export class TranslatorError extends Error {}

// Minimal UTF-8 safe base64, because btoa is not guaranteed in every React Native runtime
function utf8Bytes(str) {
  const encoded = encodeURIComponent(str);
  const bytes = [];
  for (let i = 0; i < encoded.length; i++) {
    if (encoded[i] === '%') {
      bytes.push(parseInt(encoded.substr(i + 1, 2), 16));
      i += 2;
    } else {
      bytes.push(encoded.charCodeAt(i));
    }
  }
  return bytes;
}

function base64(str) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const b = utf8Bytes(str);
  let out = '';
  for (let i = 0; i < b.length; i += 3) {
    const [x, y, z] = [b[i], b[i + 1], b[i + 2]];
    out += chars[x >> 2] + chars[((x & 3) << 4) | ((y ?? 0) >> 4)];
    out += y === undefined ? '=' : chars[((y & 15) << 2) | ((z ?? 0) >> 6)];
    out += z === undefined ? '=' : chars[z & 63];
  }
  return out;
}

/** Calls the REST endpoint and returns the Darija translation. Throws TranslatorError. */
export async function translate(text, { url, user, pass }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic ' + base64(`${user}:${pass}`),
      },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });
  } catch (e) {
    throw new TranslatorError(
      e.name === 'AbortError'
        ? 'The server took too long to answer'
        : `Cannot reach the server at ${url}. Check the address and that the server is running.`
    );
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 401) throw new TranslatorError('Wrong username or password (401)');
  if (!response.ok) {
    let message = `Server error ${response.status}`;
    try { message = (await response.json()).error || message; } catch { /* body was not JSON */ }
    throw new TranslatorError(message);
  }
  return (await response.json()).translation;
}