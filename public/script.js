// script.js
// Populates the language dropdowns and talks to our own backend
// (POST /api/translate) to get translations. Also handles copy and
// text-to-speech (speaker) buttons.

(function () {

  var LANGUAGES = [
    ['en', 'English'],
    ['hinglish', 'Hinglish (Roman Hindi)'],
    ['hi', 'Hindi'],
    ['es', 'Spanish'],
    ['fr', 'French'],
    ['de', 'German'],
    ['it', 'Italian'],
    ['pt', 'Portuguese'],
    ['ru', 'Russian'],
    ['ja', 'Japanese'],
    ['ko', 'Korean'],
    ['zh-CN', 'Chinese (Simplified)'],
    ['ar', 'Arabic'],
    ['bn', 'Bengali'],
    ['ur', 'Urdu'],
    ['ta', 'Tamil'],
    ['te', 'Telugu'],
    ['mr', 'Marathi'],
    ['gu', 'Gujarati'],
    ['pa', 'Punjabi'],
    ['tr', 'Turkish'],
    ['nl', 'Dutch'],
    ['pl', 'Polish'],
    ['vi', 'Vietnamese'],
    ['th', 'Thai']
  ];

  // Maps our language codes to proper BCP-47 locale tags that the
  // browser's speech engine understands (e.g. 'hi' -> 'hi-IN').
  var SPEECH_LOCALES = {
    en: 'en-US',
    hinglish: 'hi-IN',
    hi: 'hi-IN',
    es: 'es-ES',
    fr: 'fr-FR',
    de: 'de-DE',
    it: 'it-IT',
    pt: 'pt-PT',
    ru: 'ru-RU',
    ja: 'ja-JP',
    ko: 'ko-KR',
    'zh-CN': 'zh-CN',
    ar: 'ar-SA',
    bn: 'bn-IN',
    ur: 'ur-PK',
    ta: 'ta-IN',
    te: 'te-IN',
    mr: 'mr-IN',
    gu: 'gu-IN',
    pa: 'pa-IN',
    tr: 'tr-TR',
    nl: 'nl-NL',
    pl: 'pl-PL',
    vi: 'vi-VN',
    th: 'th-TH'
  };

  var fromSelect = document.getElementById('fromLang');
  var toSelect = document.getElementById('toLang');
  var inputBox = document.getElementById('inputText');
  var outputBox = document.getElementById('output');
  var charCountEl = document.getElementById('charCount');
  var statusEl = document.getElementById('status');
  var translateBtn = document.getElementById('translateBtn');
  var swapBtn = document.getElementById('swapBtn');
  var copyInputBtn = document.getElementById('copyInputBtn');
  var copyOutputBtn = document.getElementById('copyOutputBtn');
  var speakInputBtn = document.getElementById('speakInputBtn');
  var speakOutputBtn = document.getElementById('speakOutputBtn');
  // Voices load asynchronously in most browsers, so we cache them
  // once they're ready instead of checking only once on page load.
  var availableVoices = [];

  function loadVoices() {
    availableVoices = window.speechSynthesis.getVoices();
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  // Tries to find an installed voice that matches the requested
  // language. First tries an exact locale match (e.g. "hi-IN"),
  // then falls back to matching just the language part (e.g. "hi").
  function findVoiceForLocale(localeTag) {
    if (!availableVoices.length) return null;

    var exact = availableVoices.filter(function (v) {
      return v.lang.toLowerCase() === localeTag.toLowerCase();
    });
    if (exact.length) return exact[0];

    var primaryLang = localeTag.split('-')[0].toLowerCase();
    var partial = availableVoices.filter(function (v) {
      return v.lang.toLowerCase().indexOf(primaryLang) === 0;
    });
    if (partial.length) return partial[0];

    return null;
  }

  function fillDropdowns() {
    for (var i = 0; i < LANGUAGES.length; i++) {
      var code = LANGUAGES[i][0];
      var name = LANGUAGES[i][1];

      var opt1 = document.createElement('option');
      opt1.value = code;
      opt1.textContent = name;
      fromSelect.appendChild(opt1);

      var opt2 = document.createElement('option');
      opt2.value = code;
      opt2.textContent = name;
      toSelect.appendChild(opt2);
    }
    fromSelect.value = 'hinglish';
    toSelect.value = 'en';
  }

  function setStatus(message, type) {
    statusEl.textContent = message || '';
    statusEl.classList.remove('error', 'success');
    if (type) statusEl.classList.add(type);
  }

  function setLoading(isLoading) {
    translateBtn.disabled = isLoading;
    if (isLoading) {
      translateBtn.classList.add('loading');
    } else {
      translateBtn.classList.remove('loading');
    }
  }

  function doTranslate() {
    var text = inputBox.value.trim();

    if (!text) {
      setStatus('Please type something to translate.', 'error');
      return;
    }

    setStatus('Translating...');
    setLoading(true);

    fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text,
        from: fromSelect.value,
        to: toSelect.value
      })
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          throw new Error(result.data && result.data.error ? result.data.error : 'Translation failed.');
        }
        outputBox.textContent = result.data.translatedText;
        outputBox.classList.remove('placeholder');
        setStatus('Translated successfully.', 'success');
      })
      .catch(function (err) {
        setStatus(err.message || 'Something went wrong. Please try again.', 'error');
      })
      .finally(function () {
        setLoading(false);
      });
  }

  function copyText(text, btn) {
    if (!text || !text.trim()) return;

    navigator.clipboard.writeText(text).then(function () {
      var label = btn.querySelector('span');
      var originalLabel = label.textContent;
      btn.classList.add('copied');
      label.textContent = 'Copied!';

      setTimeout(function () {
        btn.classList.remove('copied');
        label.textContent = originalLabel;
      }, 1500);
    });
  }

  // --- Text to speech ---
function speakText(text, langCode, btn) {
    if (!text || !text.trim()) {
      setStatus('Nothing to read yet.', 'error');
      return;
    }

    if (!('speechSynthesis' in window)) {
      setStatus('Speech is not supported in this browser.', 'error');
      return;
    }

    // If this same button is already speaking, clicking again stops it
    if (btn.classList.contains('speaking')) {
      window.speechSynthesis.cancel();
      btn.classList.remove('speaking');
      return;
    }

    // Stop any other speech currently playing
    window.speechSynthesis.cancel();
    speakInputBtn.classList.remove('speaking');
    speakOutputBtn.classList.remove('speaking');

    var localeTag = SPEECH_LOCALES[langCode] || 'en-US';
    var matchedVoice = findVoiceForLocale(localeTag);

    var utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = localeTag;

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    } else {
      // No installed voice for this language on this device/browser.
      // Let the user know instead of silently doing nothing or
      // reading it in the wrong accent.
      setStatus('No voice installed for this language in your browser. Try Chrome, or install this language\'s voice pack in your OS settings.', 'error');
      return;
    }

    utterance.onstart = function () {
      btn.classList.add('speaking');
    };
    utterance.onend = function () {
      btn.classList.remove('speaking');
    };
    utterance.onerror = function () {
      btn.classList.remove('speaking');
      setStatus('Could not play audio for this language.', 'error');
    };

    // Safety timeout: some mobile browsers get "stuck" without firing
    // onend, so we clear the speaking state after a max duration.
    window.speechSynthesis.speak(utterance);
  }
  
  

  fillDropdowns();

  translateBtn.addEventListener('click', doTranslate);

  inputBox.addEventListener('input', function () {
    charCountEl.textContent = inputBox.value.length;
  });

  inputBox.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      doTranslate();
    }
  });

  swapBtn.addEventListener('click', function () {
    var temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;
    swapBtn.classList.add('spin');
    setTimeout(function () {
      swapBtn.classList.remove('spin');
    }, 300);
  });

  copyInputBtn.addEventListener('click', function () {
    copyText(inputBox.value, copyInputBtn);
  });

  copyOutputBtn.addEventListener('click', function () {
    copyText(outputBox.textContent, copyOutputBtn);
  });

  speakInputBtn.addEventListener('click', function () {
    speakText(inputBox.value, fromSelect.value, speakInputBtn);
  });

  speakOutputBtn.addEventListener('click', function () {
    speakText(outputBox.textContent, toSelect.value, speakOutputBtn);
  });

})();