# Sentence Translator

A simple, professional-looking sentence translator web app built with
Node.js, Express, and vanilla HTML/CSS/JavaScript. Supports translation
between 25+ languages, a "Hinglish" (Roman Hindi) option, one-click
copy, and text-to-speech playback.

## Features

- Translate text between 25+ languages
- Swap "From" and "To" languages with one click
- Copy input or translated text with one click
- Listen to input or translated text read aloud (text-to-speech)
- Live character counter (5000 character limit)
- Clean, responsive, professional UI

## How It Works

```
Browser (HTML/CSS/JS)
      |
      | POST /api/translate  { text, from, to }
      v
Node.js server (server.js)
      |
      | calls Google Translate's public endpoint
      v
Translated text sent back to the browser
```

The translation API call happens on the **server**, not directly from the
browser. This keeps the setup flexible — if you ever want to switch to a
paid provider (like Google Cloud Translation or DeepL) that requires a
private API key, you only need to change `server.js`. The frontend code
never needs to change.

Text-to-speech (the speaker icon) runs entirely in the **browser** using
the built-in Web Speech API — no server call or API key needed for that
feature.

## Requirements

- Node.js version **18 or higher** (the server uses the built-in global
  `fetch`, available from Node 18 onwards)
- A browser with speech synthesis support (Chrome recommended) if you
  want to use the "listen" feature

## Project Structure

```
sentence-translator/
├── README.md            This file
├── package.json          Project metadata and dependencies
├── server.js             Express server — serves the frontend and
│                         handles POST /api/translate
└── public/                Frontend files (served as static files)
    ├── index.html          Page structure (HTML)
    ├── style.css           Styling (CSS)
    └── script.js           Frontend logic (JavaScript) — talks to
                            the backend, and handles copy/speak/swap
```

### File-by-file breakdown

| File | Purpose |
|---|---|
| `package.json` | Lists the project name, scripts (`npm start`), and the one dependency: `express` |
| `server.js` | Starts the web server, serves everything inside `public/`, and defines the `/api/translate` route that calls the translation API |
| `public/index.html` | The page layout — language dropdowns, text boxes, translate/copy/speak buttons |
| `public/style.css` | All visual styling — colors, spacing, fonts, animations |
| `public/script.js` | Runs in the browser — fills the language dropdowns, sends translate requests to the server, and handles copy, swap, and text-to-speech buttons |

## Setup & Running Locally

1. **Install Node.js** (v18+) from [nodejs.org](https://nodejs.org) if you
   don't already have it. Check your version with:
   ```
   node -v
   ```

2. **Install dependencies** (run once, inside the project folder):
   ```
   npm install
   ```

3. **Start the server**:
   ```
   npm start
   ```
   You should see:
   ```
   Server running -> http://localhost:3000
   ```

4. **Open the app** in your browser:
   ```
   http://localhost:3000
   ```

5. To stop the server, press `Ctrl + C` in the terminal.

## Notes on "Hinglish"

Hinglish (Hindi written in Roman letters) isn't a real language code
recognized by translation engines — it's just Hindi in a different
script. So internally:

- **Hinglish → any language**: the app sends the text to the API as
  Hindi (`hi`), and the engine is generally good at understanding
  romanized Hindi input.
- **Any language → Hinglish**: the result comes back in Devanagari
  script (हिंदी), not Roman letters, since no public translation
  engine offers "give me Roman-script Hindi" as an output option.

## Notes on Text-to-Speech

The "listen" (speaker) buttons use the browser's built-in **Web Speech
API**, which relies on voices installed on your operating system or
browser. This means:

- Common languages (English, Hindi, Spanish, etc.) usually work out of
  the box in most browsers.
- Less common languages (e.g. Tamil, Telugu, Marathi, Gujarati) may not
  have a voice installed by default, especially on Windows/older
  browsers.
- If a language's voice isn't available, the app will show a message
  instead of failing silently.
- **Chrome** generally has the widest voice support. If a voice is
  still missing, you can install additional language voice packs from
  your operating system's speech/accessibility settings.

## Changing the Translation Provider

The translation call lives entirely inside `server.js`, inside the
`/api/translate` route. To switch providers (e.g. to Google Cloud
Translation or DeepL with an API key), you only need to edit the `fetch`
call inside that route — the frontend (`public/`) does not need any
changes.

## License

Free to use and modify for personal or learning purposes.# Sentence-Translator
