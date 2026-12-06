# Darija Translator

An LLM-powered RESTful web service that translates text into **Moroccan Arabic (Darija)**, with four clients: a Chrome extension, a Python app, a PHP web app and a React Native mobile app.

The service is written with the Jakarta RESTful Web Services API (Jersey on an embedded Grizzly server), secured with HTTP Basic authentication, and uses Google Gemini for the translation.

![Chrome extension side panel](docs/img/extension-sidepanel.png)

## Features

- `POST /api/translate` endpoint with JSON in and JSON out
- HTTP Basic authentication, with credentials taken from environment variables
- Input validation and consistent JSON error responses
- CORS support for browser clients
- Embedded server: one runnable jar, or one Docker image
- **Chrome extension** (Manifest V3): right-click a selection to translate it in the side panel, read the result aloud, or speak a sentence and hear its translation (voice to voice)
- **Python client**: command line, interactive mode and a small desktop window
- **PHP client**: web page with copy and read-aloud
- **React Native app** (Expo): translate, copy, read aloud, with server settings saved on the phone
- Light and dark themes in every client

## Architecture

The clients never talk to the LLM directly. They call the REST service, which holds the API key and talks to Gemini.

![Deployment diagram](docs/img/deployment-diagram.png)

| Diagram | File |
|---|---|
| Class diagram | [docs/uml/class-diagram.puml](docs/uml/class-diagram.puml) |
| Sequence diagram | [docs/uml/sequence-diagram.puml](docs/uml/sequence-diagram.puml) |
| Deployment diagram | [docs/uml/deployment-diagram.puml](docs/uml/deployment-diagram.puml) |
| Use case diagram | [docs/uml/use-case-diagram.puml](docs/uml/use-case-diagram.puml) |

Rendered images are in [docs/img](docs/img).

### Server design

The server is split into layers, and the translation engine sits behind an interface so it can be replaced (for example by a local LLM) without touching the REST layer.

```
server/src/main/java/ma/darija/
├── Main.java                    starts Grizzly, registers the dependency binding
├── config/AppConfig             every environment variable, in one place
├── dto/                         TranslationRequest, TranslationResponse, ErrorResponse
├── exception/                   ApiException, ApiExceptionMapper (exception -> HTTP status + JSON)
├── resource/TranslatorResource  the REST endpoint (validation, delegation)
├── service/                     TranslationService (interface), GeminiTranslationService
└── security/                    BasicAuthFilter, CorsFilter
```

## Repository structure

```
darija-translator/
├── server/              Maven project (Java 17) + Dockerfile
├── extension/           Chrome extension (Manifest V3)
├── clients/
│   ├── python/          darija_client package + unit tests
│   ├── php/             public/ (web root), src/, views/
│   └── mobile/          React Native app (Expo)
├── docs/
│   ├── uml/             PlantUML sources
│   └── img/             rendered diagrams and screenshots
├── .env.example         template for the server configuration
└── README.md
```

## Requirements

| Part | Needs |
|---|---|
| Server | JDK 17 or newer and Maven 3.9+, **or** Docker |
| Gemini API key | Free key from https://aistudio.google.com/apikey |
| Chrome extension | Chrome, Edge or Brave (any browser with the `chrome.sidePanel` API; Firefox is not supported) |
| Python client | Python 3.8+ (Tkinter is included on Windows) |
| PHP client | PHP 8.1+ |
| Mobile app | Node.js LTS and the Expo Go app on a phone (or an Android emulator) |

## Configuration

The server reads these environment variables. Nothing secret is stored in the repository.

| Variable | Default | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | none (required) | Gemini API key |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model name. Google retires models over time, so change this if you get a 404 |
| `API_USER` | `admin` | Username for Basic authentication |
| `API_PASS` | `changeme` | Password for Basic authentication |
| `PORT` | `8080` | HTTP port |

The examples below use `API_PASS=admin`. The clients default to the password `admin`, so either set the **same** `API_PASS` on the server or give the clients the password the server uses.

## Quick start: run the server

All commands are for Windows PowerShell. Replace the key with your own.

### Option A: Docker

Create a `.env` file in the project root (it is ignored by Git). Use plain `KEY=value` lines, with no quotes:

```
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
API_USER=admin
API_PASS=admin
```

Then:

```powershell
docker build -t darija-translator server
docker run --rm -p 8080:8080 --env-file .env darija-translator
```

### Option B: Maven and Java

```powershell
cd server
mvn clean package
$env:GEMINI_API_KEY = "your_key_here"
$env:API_USER = "admin"
$env:API_PASS = "admin"
java -jar target\translator-service-1.0.0.jar
```

Either way you should see `Server running on http://localhost:8080`.

## API reference

### `POST /api/translate`

Requires HTTP Basic authentication and `Content-Type: application/json`.

Request body:

| Field | Type | Required | Notes |
|---|---|---|---|
| `text` | string | yes | Up to 5000 characters |
| `source` | string | no | Source language hint, for example `"English"`. The model detects it when omitted |

Success response (`200`):

```json
{ "translation": "صباح الخير" }
```

Error responses always have the shape `{ "error": "message" }`:

| Status | Meaning |
|---|---|
| `400` | `text` is missing or blank |
| `401` | Missing or wrong credentials |
| `413` | `text` is longer than 5000 characters |
| `500` | The server has no `GEMINI_API_KEY` |
| `502` | Gemini could not be reached or returned an error |

### Examples (PowerShell)

```powershell
curl.exe -u admin:admin -X POST http://localhost:8080/api/translate -H "Content-Type: application/json" -d '{"text":"Where is the train station?"}'
```

```powershell
$auth = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("admin:admin"))
Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/translate -ContentType "application/json" -Headers @{Authorization = "Basic $auth"} -Body '{"text":"Good morning"}'
```

Without credentials the same request returns `401 Unauthorized`.

## Clients

Start the server first. Every client needs it on `http://localhost:8080` (or the address you configure).

### Chrome extension

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `extension` folder.
3. Select text on any web page, right-click and choose **Translate to Darija**. The side panel opens and shows the translation.

Other features in the panel:

- **Read aloud** speaks the result. It uses a Moroccan Arabic voice if the system has one, otherwise another Arabic voice.
- **Speak** records a sentence, translates it and reads the result aloud (voice to voice). The first time, click **Allow microphone**, accept the prompt in the tab that opens, then try again. Chrome's speech recognition needs an internet connection.
- **Settings** holds the endpoint URL and credentials (defaults: `http://localhost:8080/api/translate`, `admin` / `admin`).

![Extension side panel](docs/img/extension-sidepanel.png)

### Python client

```powershell
cd clients\python
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

$env:API_USER = "admin"
$env:API_PASS = "admin"

python -m darija_client "Good morning, how are you?"   # one-shot
python -m darija_client                                 # interactive mode
python -m darija_client --gui                           # desktop window
python -m unittest -v                                   # unit tests (no server needed)
```

Configuration variables: `TRANSLATOR_URL`, `API_USER`, `API_PASS`.

![Python GUI](docs/img/python-gui.png)

### PHP client

```powershell
cd clients\php
$env:API_USER = "admin"
$env:API_PASS = "admin"
php -S localhost:8000 -t public
```

Open http://localhost:8000. The PHP code calls the REST service, so the credentials stay on the server side and never reach the browser.

Without installing PHP, with Docker:

```powershell
cd clients\php
docker run --rm -p 8000:8000 -v "${PWD}:/app" -w /app `
  -e TRANSLATOR_URL="http://host.docker.internal:8080/api/translate" `
  -e API_USER=admin -e API_PASS=admin `
  php:8.3-cli php -S 0.0.0.0:8000 -t public
```

![PHP client](docs/img/php-client.png)

### Mobile app (React Native, Expo)

```powershell
cd clients\mobile
npm install
npx expo start
```

Scan the QR code with **Expo Go**. The phone and the PC must be on the same Wi-Fi.

A phone cannot use `localhost` to reach your PC. In the app, open **Settings** and enter your PC's address:

1. Find your IPv4 address with `ipconfig`, for example `192.168.1.23`.
2. Set the endpoint to `http://192.168.1.23:8080/api/translate` and tap **Save settings**.
3. Allow the port in the Windows firewall (PowerShell as administrator):
   ```powershell
   New-NetFirewallRule -DisplayName "Darija 8080" -Direction Inbound -LocalPort 8080 -Protocol TCP -Action Allow
   ```

To check the connection, open `http://192.168.1.23:8080/` in the phone's browser. A blank page or a 404 means it works. The Android emulator reaches the PC at `http://10.0.2.2:8080/api/translate`, which is the default.

![Mobile app](docs/img/mobile-app.png)

## Security notes

- The Gemini API key lives only in the server's environment. Clients never see it.
- Basic authentication only encodes the credentials, it does not encrypt them. Run the service behind HTTPS (for example a reverse proxy) before exposing it beyond your local network.
- The password comparison is constant-time.
- Change the default password. Never commit `.env`; it is listed in `.gitignore`.
- The extension and the mobile app store the server credentials on the device, which is acceptable for a personal tool but not for a public release.
- On Gemini's free tier, Google may use submitted content to improve its products. Do not translate private text while using a free key.

## Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Gemini error 404 about the model | The model name was retired. Set `GEMINI_MODEL` to a current one |
| Gemini error 429 | Free-tier rate limit. Wait a minute |
| `GEMINI_API_KEY is not set on the server` | The variable was set in another terminal window, or missing from `.env` |
| `401` from a client | `API_USER` / `API_PASS` differ between the server and the client |
| Mobile app cannot reach the server | Wrong IP, `https` instead of `http`, different Wi-Fi, or the firewall rule is missing |
| Extension says "Failed to fetch" | The server is not running or the URL in Settings is wrong |
| Microphone blocked in the extension | Use **Allow microphone**, or check `chrome://settings/content/microphone` |
| Reading aloud sounds like standard Arabic | The system has no Moroccan voice installed. Arabic voices can be added in Windows speech settings |
| `php` is not recognized after installing | Open a new terminal. The PATH is only read when a terminal starts |

## Possible improvements

- A local LLM (for example through Ollama) by adding another `TranslationService` implementation and binding it in `Main`
- Token-based authentication (JWT) instead of Basic authentication
- Rate limiting per user
- A bundled Arabic font so the output looks the same on every device

## Technology

Java 17, Jakarta RESTful Web Services (Jersey 3.1, Grizzly), Jackson, Maven, Docker, Google Gemini API, Chrome Extension Manifest V3 (side panel, context menus, Web Speech API), Python (requests, Tkinter), PHP 8, React Native with Expo, PlantUML.

## Author

Douae Ben Jebbar – MQL - Genrative AI , 2026/2027