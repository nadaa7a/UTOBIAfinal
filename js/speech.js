/* ============================================================
   speech.js — سماع الطفل وهو بيقول الحرف (Speech Recognition)
   ------------------------------------------------------------
   القاعدة الأمانة: مالناش الحق نقول للطفل إنه غلط غير لما نكون
   سمعنا فعلاً صوت مختلف بوضوح. لو الميكروفون مش موجود، أو المتصفح
   مش بيدعم العربي، أو النتيجة فاضية أو ثقتها ضعيفة، الرد بيبقى
   "مش سامعك، جرّب تاني" والطفل بيكمّل عادي.
   ============================================================ */
(function (global) {
  'use strict';

  var SR = global.SpeechRecognition || global.webkitSpeechRecognition || null;

  function normalize(text) {
    if (!text) return '';
    return String(text)
      .replace(/[\u0617-\u061A\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064A]/g, '');
  }

  var LETTER_VARIANTS = {
    alef:  ['الف', 'اليف', 'همزه', 'ا'],
    beh:   ['باء', 'با', 'به', 'ب'],
    teh:   ['تاء', 'تا', 'ته', 'ت'],
    theh:  ['ثاء', 'ثا', 'ثه', 'ث'],
    jeem:  ['جيم', 'جي', 'ج'],
    hah:   ['حاء', 'حا', 'حه', 'ح'],
    khah:  ['خاء', 'خا', 'خه', 'خ'],
    dal:   ['دال', 'دا', 'د'],
    thal:  ['ذال', 'ذا', 'ذ'],
    reh:   ['راء', 'را', 'ر'],
    zain:  ['زاي', 'زا', 'ز'],
    seen:  ['سين', 'سي', 'س'],
    sheen: ['شين', 'شي', 'ش'],
    sad:   ['صاد', 'صا', 'ص'],
    dad:   ['ضاد', 'ضا', 'ض'],
    tah:   ['طاء', 'طا', 'طه', 'ط'],
    zah:   ['ظاء', 'ظا', 'ظه', 'ظ'],
    ain:   ['عين', 'عي', 'ع'],
    ghain: ['غين', 'غي', 'غ'],
    feh:   ['فاء', 'فا', 'فه', 'ف'],
    qaf:   ['قاف', 'قا', 'ق'],
    kaf:   ['كاف', 'كا', 'ك'],
    lam:   ['لام', 'لا', 'ل'],
    meem:  ['ميم', 'مي', 'م'],
    noon:  ['نون', 'نو', 'ن'],
    heh:   ['هاء', 'ها', 'هه', 'ه'],
    waw:   ['واو', 'وا', 'و'],
    yeh:   ['ياء', 'يا', 'يه', 'ي']
  };

  function acceptedFor(letter) {
    var list = (LETTER_VARIANTS[letter.id] || []).slice();
    if (letter.name) list.push(letter.name);
    if (letter.sound) list.push(letter.sound);
    if (letter.char) list.push(letter.char);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var n = normalize(list[i]);
      if (n && out.indexOf(n) < 0) out.push(n);
    }
    return out;
  }

  function judge(letter, alternatives, minConfidence) {
    var min = typeof minConfidence === 'number' ? minConfidence : 0.35;
    var accepted = acceptedFor(letter);
    var heard = [];
    (alternatives || []).forEach(function (a) {
      var n = normalize(a && a.text);
      var c = typeof (a && a.confidence) === 'number' ? a.confidence : 0;
      if (n) heard.push({ text: n, confidence: c });
    });
    if (!heard.length) return { verdict: 'unsure', heard: [] };

    for (var i = 0; i < heard.length; i++) {
      for (var j = 0; j < accepted.length; j++) {
        var a = accepted[j];
        if (!a) continue;
        if (heard[i].text === a) return { verdict: 'right', heard: heard, matched: a };
        if (a.length >= 2 && heard[i].text.indexOf(a) >= 0) return { verdict: 'right', heard: heard, matched: a };
        if (heard[i].text.length >= 2 && a.indexOf(heard[i].text) >= 0 && heard[i].confidence >= min) {
          return { verdict: 'right', heard: heard, matched: a };
        }
      }
    }
    var clear = heard.filter(function (h) { return h.confidence >= min; });
    if (clear.length) return { verdict: 'wrong', heard: heard };
    return { verdict: 'unsure', heard: heard };
  }

  function listen(letter, onDone, opts) {
    opts = opts || {};
    if (!SR) { onDone({ verdict: 'unsure', reason: 'unsupported' }); return null; }
    var rec;
    try { rec = new SR(); } catch (e) { onDone({ verdict: 'unsure', reason: 'init' }); return null; }
    var done = false;
    function finish(res) {
      if (done) return;
      done = true;
      try { rec.stop(); } catch (e) {}
      onDone(res);
    }
    rec.lang = opts.lang || 'ar-EG';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 5;

    rec.onresult = function (ev) {
      var alts = [];
      try {
        var res = ev.results[0];
        for (var i = 0; i < res.length; i++) alts.push({ text: res[i].transcript, confidence: res[i].confidence });
      } catch (e) {}
      var v = judge(letter, alts, opts.minConfidence);
      finish({ verdict: v.verdict, heard: v.heard, matched: v.matched });
    };
    rec.onerror = function (ev) { finish({ verdict: 'unsure', reason: (ev && ev.error) || 'error' }); };
    rec.onend = function () { finish({ verdict: 'unsure', reason: 'no-result' }); };

    try { rec.start(); } catch (e) { finish({ verdict: 'unsure', reason: 'start' }); return null; }
    setTimeout(function () { finish({ verdict: 'unsure', reason: 'timeout' }); }, opts.timeoutMs || 7000);
    return rec;
  }

  /* ============================================================
     سماع الصوت نفسه (مستوى الميكروفون) — ده الحارس الحقيقي.
     شغال أوفلاين، من غير أي نموذج لغة، وبيقول حاجة واحدة بس:
     الطفل اتكلم فعلًا ولا لأ. مش بيقول الحرف صح ولا غلط.
     ============================================================ */
  function canListenVoice() {
    var AC = global.AudioContext || global.webkitAudioContext;
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && AC);
  }

  function listenVoice(letter, onDone, opts) {
    opts = opts || {};
    var winMs = opts.windowMs || 6000;
    var threshold = typeof opts.levelThreshold === 'number' ? opts.levelThreshold : 0.03;
    var needFrames = opts.levelFrames || 5;
    var started = Date.now(), frames = 0, spoke = false, decided = false;
    var stream = null, actx = null, rec = null, timer = null;

    function cleanup() {
      try { if (timer) clearInterval(timer); } catch (e) {}
      try { if (rec) rec.stop(); } catch (e) {}
      try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      try { if (actx) actx.close(); } catch (e) {}
    }
    function finish(res) {
      if (decided) return;
      decided = true;
      cleanup();
      onDone(res);
    }

    /* ١) التعرف على الكلام: بيحسّن النتيجة لما يشتغل، ومش بيوقف الطفل لما يفشل */
    if (SR) {
      try {
        rec = listen(letter, function (res) {
          if (!res || decided) return;
          if (res.verdict === 'right') finish({ verdict: 'right', evidence: 'words', heard: res.heard });
          else if (res.verdict === 'wrong') finish({ verdict: 'wrong', evidence: 'words', heard: res.heard });
          /* unsure / no-result / network / language / timeout: منسيبش المستوى يحكم */
        }, opts);
      } catch (e) { rec = null; }
    }

    /* ٢) مستوى الصوت: هو اللي بيقرر إن الطفل اتكلم */
    if (!canListenVoice()) {
      /* مفيش ميكروفون خالص: بنقول الحقيقة، ومش بنعدّي ولا بنقول «مش سامعك» وهو بيكلم */
      setTimeout(function () { finish({ verdict: 'silent', reason: 'no-mic-api' }); }, 0);
      return null;
    }
    var AC = global.AudioContext || global.webkitAudioContext;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      if (decided) { try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} return; }
      stream = st;
      try {
        actx = new AC();
        var src = actx.createMediaStreamSource(st);
        var an = actx.createAnalyser();
        an.fftSize = 1024;
        src.connect(an);
        var buf = new Float32Array(an.fftSize);
        timer = setInterval(function () {
          if (decided) { clearInterval(timer); return; }
          try { an.getFloatTimeDomainData(buf); } catch (e) { return; }
          var sum = 0;
          for (var i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          var rms = Math.sqrt(sum / buf.length);
          if (rms > threshold) frames++;
          if (frames >= needFrames) spoke = true;
          if (Date.now() - started > winMs) {
            finish(spoke ? { verdict: 'spoke', evidence: 'level' }
                         : { verdict: 'silent', reason: 'quiet' });
          }
        }, 50);
      } catch (e) {
        finish({ verdict: 'silent', reason: 'no-audio-ctx' });
      }
    }).catch(function (err) {
      finish({ verdict: 'silent', reason: 'mic-denied' });
    });

    /* سقف زمني: لو الطفل سكت، الحارس بيقفل بنفسه */
    setTimeout(function () {
      if (!decided) finish(spoke ? { verdict: 'spoke', evidence: 'level' } : { verdict: 'silent', reason: 'quiet' });
    }, winMs + 400);

    return { stop: function () { finish({ verdict: 'silent', reason: 'stopped' }); } };
  }

  global.UtopiaSpeech = {
    supported: !!SR,
    canListenVoice: canListenVoice,
    listenVoice: listenVoice,
    normalize: normalize,
    acceptedFor: acceptedFor,
    judge: judge,
    listen: listen
  };
})(typeof window !== 'undefined' ? window : globalThis);
