// server.js
//
// Simple Express server:
//   1. Serves the frontend files from /public
//   2. Exposes POST /api/translate which forwards text to Google
//      Translate's free public endpoint and returns the translation.
//
// Requires Node.js 18 or newer (uses the built-in global fetch).

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// "hinglish" is not a real language code any translation engine
// understands - it just means "Hindi typed in Roman letters".
// So we send it to the API as "hi" (Hindi).
function toApiLangCode(code) {
  if (code === 'hinglish') return 'hi';
  return code;
}

app.post('/api/translate', async (req, res) => {
  const { text, from, to } = req.body || {};

  if (!text || !from || !to) {
    return res.status(400).json({ error: 'text, from and to are all required.' });
  }

  const sourceLang = toApiLangCode(from);
  const targetLang = toApiLangCode(to);

  try {
    const params = new URLSearchParams({
      client: 'gtx',
      sl: sourceLang,
      tl: targetLang,
      dt: 't',
      q: text
    });

    const apiUrl = 'https://translate.googleapis.com/translate_a/single?' + params.toString();

    const response = await fetch(apiUrl);

    if (!response.ok) {
      console.error('Translate API bad status:', response.status);
      return res.status(502).json({ error: 'Translation service error. Try again.' });
    }

    const data = await response.json();

    // data[0] is an array of [translatedChunk, originalChunk, ...] pairs.
    // Joining translatedChunk across all of them rebuilds the full sentence.
    let translatedText = '';
    if (Array.isArray(data) && Array.isArray(data[0])) {
      translatedText = data[0].map(part => part[0]).join('');
    }

    if (!translatedText) {
      return res.status(502).json({ error: 'No translation returned. Try again.' });
    }

    return res.json({ translatedText });

  } catch (err) {
    console.error('Translation error:', err);
    return res.status(500).json({ error: 'Server error while translating.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running -> http://localhost:${PORT}`);
});
