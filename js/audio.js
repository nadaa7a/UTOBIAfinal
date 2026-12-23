/* ============================================================
   audio.js — طبقة الصوت
   ------------------------------------------------------------
   كل سطر صوتي بيمر من هنا. الترتيب:
     1) ملف صوتي حقيقي في مجلد audio/ (اسمه = مفتاح السطر)
     2) لو الملف مش موجود أو لسه بديل صامت → صوت المتصفح (TTS)
   يعني اللعبة عمرها ما بتقف بسبب صوت ناقص.
   ============================================================ */
(function (global) {
  'use strict';

  var A = global.UTOPIA_AUDIO || { base: 'audio/', ext: '.mp3', text: {}, overrides: {} };
  var PLACEHOLDER_MAX = typeof A.placeholderMaxDuration === 'number' ? A.placeholderMaxDuration : 0.4;

  var enabled = true;
  var currentAudio = null;
  var voiceCache = null;
  var speakToken = 0;

  function data() { return global.UTOPIA_DATA || { letters: [], numbers: [], words: [], sentences: [], ui: {} }; }

  function findById(list, id) {
    for (var i = 0; list && i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* اسم الملف المتوقع لمفتاح معيّن */
  function fileFor(key) {
    if (A.overrides && A.overrides[key] && A.overrides[key].file) return A.overrides[key].file;
    var base = A.base || 'audio/';
    var ext = A.ext || '.mp3';
    return base + key.replace(/[^A-Za-z0-9]+/g, '_').toLowerCase() + ext;
  }

  /* النص اللي يتقرأ لو مفيش تسجيل بشري */
  function textFor(key) {
    var D = data();
    if (A.text && A.text[key]) return A.text[key];
    if (D.ui && D.ui[key]) return D.ui[key];

    var p = String(key).split('.');
    if (p[0] === 'letter') {
      var L = findById(D.letters, p[1]);
      if (!L) return '';
      if (p[2] === 'name') return L.name;
      if (p[2] === 'sound') return L.sound;
      if (p[2] === 'word') return L.word ? L.word.text : '';
    }
    if (p[0] === 'number') {
      var N = findById(D.numbers, p[1]);
      if (!N) return '';
      if (p[2] === 'word') return N.word;
      if (p[2] === 'char') return N.char;
    }
    if (p[0] === 'word') {
      var W = findById(D.words, p[1]);
      return W ? W.text : '';
    }
    if (p[0] === 'sentence') {
      var S = findById(D.sentences, p[1]);
      return S ? S.text : '';
    }
    return '';
  }

  /* ---------------- صوت المتصفح ---------------- */
  function loadVoices() {
    if (!global.speechSynthesis) return [];
    var v = [];
    try { v = global.speechSynthesis.getVoices() || []; } catch (e) { v = []; }
    if (v && v.length) voiceCache = v;
    return voiceCache || [];
  }
  try {
    if (global.speechSynthesis) loadVoices();
  } catch (e) {}
  try {
    if (global.speechSynthesis) global.speechSynthesis.onvoiceschanged = loadVoices;
  } catch (e) {}

  function pickVoice() {
    var voices = loadVoices();
    if (!voices.length) return null;
    var arEg = null, arAny = null;
    for (var i = 0; i < voices.length; i++) {
      var lang = (voices[i].lang || '').toLowerCase();
      if (lang.indexOf('ar-eg') === 0 || lang === 'ar-eg') { arEg = voices[i]; break; }
      if (!arAny && lang.indexOf('ar') === 0) arAny = voices[i];
    }
    return arEg || arAny || null;
  }

  function speakText(text, opts) {
    opts = opts || {};
    if (!text) return;
    if (!global.speechSynthesis || !global.SpeechSynthesisUtterance) return;
    var u = new global.SpeechSynthesisUtterance(text);
    u.lang = 'ar-EG';
    u.rate = typeof opts.rate === 'number' ? opts.rate : 0.86;
    u.pitch = typeof opts.pitch === 'number' ? opts.pitch : 1.05;
    var v = pickVoice();
    if (v) u.voice = v;
    var myToken = ++speakToken;
    u.onend = function () { if (myToken === speakToken) { /* خلص */ } };
    try { global.speechSynthesis.cancel(); } catch (e) {}
    try { global.speechSynthesis.speak(u); } catch (e) {}
  }

  /* ---------------- التشغيل ---------------- */
  function stop() {
    if (currentKey) { lastEnd[currentKey] = Date.now(); currentKey = null; }
    playing = false;
    speakToken++;
    if (currentAudio) {
      try { currentAudio.pause(); } catch (e) {}
      currentAudio = null;
    }
    if (global.speechSynthesis) {
      try { global.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  /**
   * يشغّل سطر صوتي.
   * @param {string} key  مفتاح السطر (مثال: 'letter.alef.name')
   * @param {object} opts {text, rate, onend}
   */
  var playing = false;
  var queue = [];
  /* السطر اللي شغّال دلوقتي + وقت آخر مرة خلص فيها (للحرس) */
  var currentKey = null;
  var lastEnd = {};

  /* بتتفضّى عند تغيير المرحلة، عشان أسطر المرحلة القديمة ما تفضلش في الطابور */
  function clearQueue() { queue.length = 0; }

  /* لو الطابور اتعلّق أكتر من ١٢ ثانية، بنفكّه */
  setInterval(function () {
    if (playing && !queue.length) {
      if (!stuckSince) stuckSince = Date.now();
      else if (Date.now() - stuckSince > 12000) { stuckSince = 0; playing = false; }
    } else stuckSince = 0;
  }, 3000);
  var stuckSince = 0;

  function queueNext() {
    if (currentKey) { lastEnd[currentKey] = Date.now(); currentKey = null; }
    playing = false;
    if (!queue.length) return;
    var req = queue.shift();
    /* سطر مالوش ملف: صوت الجهاز كحل أخير بس */
    if (req.key === '__inline__') { api.say(req.opts && req.opts.text, req.opts); return; }
    play(req.key, req.opts);
  }

  function play(key, opts) {
    opts = opts || {};
    if (!enabled) { if (opts.onend) setTimeout(opts.onend, 0); return; }
    /* لو فيه سطر شغال، بنستنى يخلص بدل ما نقطعه في نصه */
    if (playing) {
      /* أي طلب أثناء الكلام بيتحط في الطابور، مش بيضيع */
      queue.push({ key: key, opts: opts });
      return;
    }
    stop();
    playing = true;
    currentKey = key;

    var text = opts.text || textFor(key);
    var src = fileFor(key);
    var usedTts = false;

    function fallback() {
      if (usedTts) return;
      usedTts = true;
      if (opts.onstart) opts.onstart();
      speakText(text, opts);
      if (opts.onend) setTimeout(opts.onend, Math.min(4000, 400 + text.length * 90));
      setTimeout(queueNext, Math.min(4000, 400 + text.length * 90) + 60);
    }

    var audio = null;
    try { audio = new global.Audio(src); } catch (e) { fallback(); return; }
    currentAudio = audio;
    /* حرس مؤقت لحد ما نعرف مدة المقطع، وبعدها بيتظبط على المدة نفسها */
    var hardGuard = setTimeout(function () { if (currentAudio === audio) queueNext(); }, 15000);
    function armGuard(dur) {
      clearTimeout(hardGuard);
      var ms = Math.round((isFinite(dur) && dur > 0 ? dur : 6) * 1000) + 900;
      hardGuard = setTimeout(function () { if (currentAudio === audio) queueNext(); }, ms);
    }

    audio.addEventListener('loadedmetadata', function () {
      if (!isFinite(audio.duration) || audio.duration < PLACEHOLDER_MAX) {
        fallback();               /* ملف بديل صامت → TTS */
        return;
      }
      armGuard(audio.duration);
      if (opts.onstart) opts.onstart();
      var p = null;
      try { p = audio.play(); } catch (e) { fallback(); return; }
      if (p && p.catch) p.catch(function (err) {
        /* المتصفح منع التشغيل التلقائي: مفيش صوت، والسطر ما اتحسبش إنه اتشغّل */
        if (err && err.name === 'NotAllowedError') {
          clearTimeout(hardGuard);
          if (currentKey === key) currentKey = null;
          if (opts.onblock) { try { opts.onblock(); } catch (e) {} }
          queueNext();
          return;
        }
        fallback();
      });
      /* حرس: لو حدث «خلص» ما وصلش (متصفح بلا صوت، أو ملف معلّق)،
         بنفكّ الطابور بدل ما الكلام كله يفضل مستني للأبد */
      var guardMs = (isFinite(audio.duration) ? audio.duration * 1000 : 4000) + 900;
      setTimeout(function () { if (currentAudio === audio) queueNext(); }, Math.min(9000, guardMs));
    });
    audio.addEventListener('ended', function () {
      clearTimeout(hardGuard);
      if (opts.onend) opts.onend();
      queueNext();
    });
    audio.addEventListener('error', fallback);

    /* لو المتصفح ما حمّلش حاجة خالص */
    setTimeout(function () {
      if (!usedTts && audio.readyState === 0) fallback();
    }, 800);
  }

  function setEnabled(on) {
    enabled = !!on;
    if (!enabled) stop();
  }
  function isEnabled() { return enabled; }

  /* ============================================================
     الحرس: السطر الواحد ما يبدأش مرتين
     ------------------------------------------------------------
     لو السطر نفسه شغّال دلوقتي، أو مستني في الطابور، أو خلص من
     أقل من ثانية — الطلب بيترفض. كل النداءات بتمر من هنا.
     ============================================================ */
  var GUARD_MS = 1000;
  function inQueue(key) {
    for (var i = 0; i < queue.length; i++) if (queue[i].key === key) return true;
    return false;
  }
  function playOnce(key, opts) {
    if (!key) return false;
    if (playing && currentKey === key) return false;
    if (inQueue(key)) return false;
    if (lastEnd[key] && Date.now() - lastEnd[key] < GUARD_MS) return false;
    play(key, opts);
    return true;
  }

  var api = {
    play: play,
    playOnce: playOnce,
    currentLine: function () { return currentKey; },
    /* الكلام المباشر بيتكلم فورًا من غير ما يدور على ملف صوت */
    say: function (text, opts) {
      opts = opts || {};
      if (!text) { if (opts.onend) setTimeout(opts.onend, 0); return; }
      if (!enabled) { if (opts.onend) setTimeout(opts.onend, 0); return; }
      if (playing) { queue.push({ key: '__inline__', opts: Object.assign({}, opts, { text: text }) }); return; }
      stop();
      playing = true;
      var dur = Math.min(6000, 700 + text.length * 95);
      if (opts.onstart) opts.onstart();
      speakText(text, opts);
      if (opts.onend) setTimeout(opts.onend, dur);
      setTimeout(queueNext, dur + 80);
    },
    stop: stop,
    clearQueue: clearQueue,
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    isPlaying: function () { return playing; },
    fileFor: fileFor,
    textFor: textFor
  };
  global.UtopiaAudio = api;
})(typeof window !== 'undefined' ? window : globalThis);
