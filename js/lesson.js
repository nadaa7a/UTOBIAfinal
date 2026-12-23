/* ============================================================
   lesson.js — محرك الدرس (خطوات الحرف / الرقم / الكلمة / الجملة)
   ------------------------------------------------------------
   نفس المحرك بيخدم الحروف والأرقام والكلمات والجمل.
   الخطوات بتتجمع في مصفوفة، وكل خطوة بترسم نفسها في الـ stage
   وبعدها بتنادي next().

   خطوات الحرف/الرقم:
     1) اسمع وشوف  (الحرف بيتكتب ببطء)
     2) كرر        (٤ مرات للحرف / ٣ للأرقام)
     3) انطق        (الطفل يقول بصوت عالي ويدوس — من غير تعرف صوتي)
     4) كتابة × ٣   (شفاف → منقط → مربع فاضي)
     5) اختيار      (٣ صناديق، الغلط بيغير البدائل ويخلط الأماكن)
     6) متاهة       (٣ أبواب، باب الحرف الصح بس هو اللي بيعدي)
   ============================================================ */
(function (global) {
  'use strict';

  var Audio = global.UtopiaAudio;
  var D = global.UTOPIA_DATA;
  var cfg = (D && D.config) || {};

  var current = null;      /* الدرس الشغال دلوقتي */
  var activeMaze = null;

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }
  function btn(label, cls, onClick) {
    var b = el('button', cls || 'btn-primary', label);
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pickRandom(list, n, exclude) {
    var pool = list.filter(function (x) { return exclude.indexOf(x) < 0; });
    return shuffle(pool.slice()).slice(0, n);
  }
  /* الصورة المرسومة هي الأساس، وبعدها أيقونة الكود، وبعدها الإيموجي */
  function iconOf(word) {
    var I = global.UTOPIA_ICONS || {};
    if (word && word.img) return '<img class="word-img" src="' + word.img + '" alt="">';
    if (word && word.icon && I[word.icon]) return I[word.icon];
    return (word && word.emoji) || '';
  }
  function praise() {
    /* التلات مقاطع مدح مسجّلة من جديد ومتأكدين منها */
    var keys = ['ui.praise', 'ui.praise2', 'ui.praise3'];
    Audio.play(keys[Math.floor(Math.random() * keys.length)]);
    if (global.UTOPIA && global.UTOPIA.Celebrate) global.UTOPIA.Celebrate.praise();
  }
  /* تنفسة خفيفة واحدة لما الطفل يغلط — من غير كلام تقليل */
  function gentleOops() {
    if (global.UTOPIA && global.UTOPIA.Celebrate) global.UTOPIA.Celebrate.oops();
  }

  /* ============================================================
     التشغيل
     ============================================================ */
  function start(opts) {
    var overlay = document.getElementById('overlay-lesson');
    var stage = document.getElementById('lesson-stage');
    var dotsEl = document.getElementById('lesson-dots');

    var steps = buildSteps(opts.kind);
    /* خطوة بداية للتشخيص فقط: مش مستخدمة في التشغيل العادي */
    if (opts.debugStep) {
      var di = steps.indexOf(opts.debugStep);
      if (di > 0) steps = steps.slice(di);
    }
    /* وضع المعلم بيتخطى مراحل الكلام كلها */
    var teach = global.UtopiaApp && global.UtopiaApp.state && global.UtopiaApp.state.instructor;
    if (teach) {
      var skipSpeech = { 'hear': 1, 'repeat': 1, 'pronounce': 1 };
      var kept = [];
      for (var si = 0; si < steps.length; si++) if (!skipSpeech[steps[si]]) kept.push(steps[si]);
      if (kept.length) steps = kept;
    }
    var index = 0;
    var result = { kind: opts.kind, itemId: opts.item.id, mistakes: 0, hints: 0 };

    current = { opts: opts, steps: steps, index: index };
  global.__lesson = current;

    overlay.classList.remove('is-hidden');
    stage.innerHTML = '';
    dotsEl.innerHTML = '';
    steps.forEach(function () { dotsEl.appendChild(el('span', 'dot')); });

    function paintDots() {
      var dots = dotsEl.children;
      for (var i = 0; i < dots.length; i++) {
        dots[i].className = 'dot' + (i < index ? ' is-done' : i === index ? ' is-active' : '');
      }
    }

    function next() {
      if (activeMaze) { activeMaze.destroy(); activeMaze = null; }
      index++;
      current.index = index;
      if (index >= steps.length) {
        finish();
        return;
      }
      paintDots();
      /* كل سطر بياخد وقته: ما نبدأش المرحلة الجديدة قبل ما المقطع الحالي يخلص */
      var go = function () { if (!current) return; renderStep(steps[index]); };
      var playing = global.UtopiaAudio && global.UtopiaAudio.isPlaying && global.UtopiaAudio.isPlaying();
      if (!playing) { go(); return; }
      var waited = 0;
      var iv = setInterval(function () {
        waited += 120;
        if (!current) { clearInterval(iv); return; }
        if (!(global.UtopiaAudio && global.UtopiaAudio.isPlaying && global.UtopiaAudio.isPlaying()) || waited > 6000) {
          clearInterval(iv);
          go();
        }
      }, 120);
    }

    function renderStep(name) {
      stage.innerHTML = '';
      Audio.stop();
      if (Audio.clearQueue) Audio.clearQueue();
      var step = {
        'hear':          stepHear,
        'repeat':        stepRepeat,
        'pronounce':     stepPronounce,
        'write1':        function (s) { stepWrite(s, 'trace'); },
        'write2':        function (s) { stepWrite(s, 'dotted'); },
        'write3':        function (s) { stepWrite(s, 'free'); },
        'pick':          stepPick,
        'maze':          stepMaze,
        'word-hear':     stepWordHear,
        'word-write1':   function (s) { stepWrite(s, 'trace', true); },
        'word-write2':   function (s) { stepWrite(s, 'dotted', true); },
        'word-write3':   function (s) { stepWrite(s, 'free', true); },
        'sentence-hear': stepSentenceHear,
        'q-letter':      stepQuestionLetter,
        'q-number':      stepQuestionNumber
      }[name];
      if (step) step(stage);
      else next();
    }

    function finish() {
      /* لو الطفل عدّى مرحلة: مفيش مكافأة ولا تسجيل إتقان */
      if (result.skipped) { close(); return; }
      var cb = opts.onFinish;
      close(true);
      if (cb) cb(result);
    }

    function close(silent) {
      if (activeMaze) { activeMaze.destroy(); activeMaze = null; }
      Audio.stop();
      document.getElementById('overlay-lesson').classList.add('is-hidden');
      document.getElementById('lesson-stage').innerHTML = '';
      if (!silent && opts.onClose) opts.onClose();
      current = null;
    }

    current.next = next;
    current.close = close;
    current.result = result;
    /* مقبض تشخيصي: يقفز لخطوة بالاسم عشان نقيس الصوت من غير ما نعدي مراحل الكتابة */
    global.__utopiaStage = function (name) {
      var k = steps.indexOf(name);
      if (k < 0) return 'no-step:' + name;
      index = k; current.index = k;
      paintDots(); renderStep(name);
      return 'ok:' + name;
    };

    paintDots();
    renderStep(steps[0]);
  }

  function buildSteps(kind) {
    if (kind === 'letter' || kind === 'number') {
      return ['hear', 'repeat', 'pronounce', 'write1', 'write2', 'write3', 'pick', 'maze'];
    }
    if (kind === 'word') {
      return ['word-hear', 'word-write1', 'word-write2', 'word-write3'];
    }
    if (kind === 'sentence') {
      return ['word-hear', 'word-write1', 'word-write2', 'word-write3', 'sentence-hear', 'q-letter', 'q-number'];
    }
    return [];
  }

  /* ============================================================
     أدوات مشتركة
     ============================================================ */
  /* كل تعليمة للطفل بتتقال من تسجيل، مش من صوت الجهاز:
     مقطع الحاجة نفسها (اسم الحرف/الرقم/الكلمة) وبعده مقطع التعليمة العامة */
  function head(stage, title, sub, keys) {
    stage.appendChild(el('div', 'stage-title', title));
    if (sub) stage.appendChild(el('div', 'stage-sub', sub));
    if (keys && keys.length) {
      setTimeout(function () {
        for (var i = 0; i < keys.length; i++) {
          if (keys[i]) { try { Audio.play(keys[i]); } catch (e) { if (global.UTOPIA_REPORT) global.UTOPIA_REPORT(e, 'head-speak'); } }
        }
      }, 200);
    }
  }

  function speakButton(key, label, onHeard) {
    var b = el('button', 'btn-ghost', label || '🔊 اسمع تاني');
    b.addEventListener('click', function () {
      Audio.play(key, onHeard ? { onstart: onHeard, onend: onHeard } : undefined);
    });
    return b;
  }

  /* كتابة الحرف ببطء (كشف تدريجي من اليمين للشمال) */
  function animateWrite(node, ms) {
    var startT = null;
    function frame(t) {
      if (startT === null) startT = t;
      var p = Math.min(1, (t - startT) / (ms || 2400));
      node.style.setProperty('--p', (p * 100).toFixed(1) + '%');
      if (p < 1) requestAnimationFrame(frame);
    }
    node.style.setProperty('--p', '0%');
    requestAnimationFrame(frame);
  }

  /* ============================================================
     1) اسمع وشوف
     ============================================================ */
  function stepHear(stage) {
    var item = current.opts.item;
    var isNumber = current.opts.kind === 'number';
    var key = isNumber ? 'number.' + item.id + '.word' : 'letter.' + item.id + '.name';

    /* التعليمة بتتقال، وبعدها اسم الحرف نفسه بيتشغّل من التسجيل */
    head(stage, 'اسمع وشوف', isNumber ? 'ده الرقم ' + item.word : 'ده حرف ' + item.name,
      ['ui.stage.hear', isNumber ? 'number.' + item.id + '.word' : 'letter.' + item.id + '.name']);

    var glyph = el('div', 'glyph-big glyph-write', item.char);
    stage.appendChild(glyph);
    animateWrite(glyph, 2400);

    /* للأرقام: صورة بتعد الرقم (عشان الطفل يشوف الكمية مش بس الشكل) */
    if (isNumber && item.value > 0) {
      var qty = el('div', 'pic-row');
      var howMany = Math.min(10, item.value);
      for (var qi = 0; qi < howMany; qi++) qty.innerHTML += iconOf({ icon: 'apple' });
      stage.appendChild(qty);
    }

    /* كلمة المثال: صورة مرسومة + الكلمة + سماعها */
    if (!isNumber && item.word && item.word.text) {
      var wcard = el('div', 'word-card', iconOf(item.word));
      wcard.appendChild(el('div', 'word-card-text', item.word.text));
      stage.appendChild(wcard);
      stage.appendChild(btn('🔊 ' + item.word.text, 'btn-ghost', function () {
        Audio.play('letter.' + item.id + '.word');
      }));
    }

    var actions = el('div', 'stage-actions');
    actions.appendChild(speakButton(key, '🔊 اسمع'));
    /* خطوة السماع مش اختبار: الزرار مفتوح بعد ما السطر يتشغل */
    var nextBtn = btn('كملت ✓', 'btn-primary', function () { current.next(); });
    actions.appendChild(nextBtn);
    stage.appendChild(actions);

    setTimeout(function () { Audio.play(key); }, 320);
  }

  /* ============================================================
     2) كرر
     ============================================================ */
  function stepRepeat(stage) {
    var item = current.opts.item;
    var isNumber = current.opts.kind === 'number';
    var key = isNumber ? 'number.' + item.id + '.word' : 'letter.' + item.id + '.name';
    var target = isNumber ? (cfg.numberRepeat || 3) : (cfg.letterRepeat || 4);
    var done = 0;
    var arN = global.UtopiaIcons ? global.UtopiaIcons.ar : function (x) { return String(x); };

    head(stage, 'قول معايا', 'دوس على الصوت وقول ورايا ' + arN(target) + ' مرات',
      [isNumber ? 'number.' + item.id + '.word' : 'letter.' + item.id + '.name', 'ui.stage.repeat', 'ui.stage.repeat.how']);

    var glyph = el('div', 'glyph-big', item.char);
    glyph.style.fontSize = 'clamp(90px,20vw,150px)';
    stage.appendChild(glyph);

    var counter = el('div', 'repeat-count', arN(0) + ' / ' + arN(target));
    stage.appendChild(counter);
    var taps = el('div', 'repeat-taps');
    for (var i = 0; i < target; i++) taps.appendChild(el('i'));
    stage.appendChild(taps);

    var actions = el('div', 'stage-actions');
    var sayBtn = btn('🔊 ' + (isNumber ? item.word : item.name), 'btn-primary', function () {
      Audio.play(key);
      if (done < target) {
        done++;
        counter.textContent = arN(done) + ' / ' + arN(target);
        taps.children[done - 1].classList.add('on');
        if (done >= target) nextBtn.disabled = false;
      }
    });
    var hint = el('div', 'speech-feedback', '');
    stage.appendChild(hint);

    var tries = 0, skipBtn = null;
    /* كملت ما بتعدّيش غير لما الطفل يخلص التكرار، لكنها بتقول له هو مستني إيه،
       وبعد محاولتين بيظهر طريق واضح للأمام عشان محدش يتعلق في الشاشة */
    var nextBtn = btn('كملت ✓', 'btn-ghost', function () {
      if (done >= target) { current.next(); return; }
      tries++;
      hint.className = 'speech-feedback is-unsure';
      hint.textContent = 'لسه ما سمعتكش. دوس على الصوت ' + arN(target) + ' مرات الأول.';
      try { Audio.play('ui.not.heard'); } catch (e) {}
      if (tries >= 2 && skipBtn) {
        skipBtn.classList.remove('is-hidden');
        skipBtn.classList.add('is-skip');
        hint.textContent += ' تقدر تكمل من هنا.';
        try { Audio.play('ui.skip.offer'); } catch (e) {}
      }
    });
    actions.appendChild(sayBtn);
    actions.appendChild(nextBtn);
    /* مكان الطريق للأمام محجوز من الأول، عشان يظهر من غير ما تتحرك الأزرار تحت صباع الطفل */
    skipBtn = btn('عدّي المرحلة', 'btn-ghost', function () { current.result.skipped = true; current.next(); });
    skipBtn.classList.add('is-hidden');
    actions.appendChild(skipBtn);
    stage.appendChild(actions);
  }

  /* ============================================================
     3) انطق (من غير تعرف صوتي — الطفل بيدوس لما يخلص)
     ============================================================ */
  function stepPronounce(stage) {
    var item = current.opts.item;
    var isNumber = current.opts.kind === 'number';
    var key = isNumber ? 'number.' + item.id + '.word' : 'letter.' + item.id + '.name';
    var S = global.UtopiaSpeech;
    /* السماع بقى على مستوى الصوت: شغال أوفلاين، والتعرف بيحسّن لما يشتغل */
    var canHear = !isNumber && S && S.canListenVoice && S.canListenVoice();

    head(stage, 'قولها بصوت عالي', canHear
      ? 'خد نفسك، قول ' + item.name + ' بصوت واضح، وبعدين دوس على المايك.'
      : 'خد نفسك، قول ' + (isNumber ? item.word : item.name) + ' بصوت واضح، وبعدين دوس على الزرار.',
      [isNumber ? 'number.' + item.id + '.word' : 'letter.' + item.id + '.name']
        .concat(isNumber ? [] : ['ui.stage.pronounce'])
        .concat(['ui.stage.pronounce.how']));

    var glyph = el('div', 'glyph-big', item.char);
    glyph.style.fontSize = 'clamp(110px,26vw,200px)';
    stage.appendChild(glyph);

    var feedback = el('div', 'speech-feedback', '');
    stage.appendChild(feedback);

    var actions = el('div', 'stage-actions');
    actions.appendChild(speakButton(key, '🔊 اسمعني الأول'));

    var attempts = 0;
    var done = false;
    var deviceBtn = null;
    function succeed() {
      if (done) return;
      done = true;
      praise();
      setTimeout(function () { current.next(); }, 600);
    }
    /* طريق للجهاز بس، مش للتمرين: لما المايك نفسه ما ينفعش.
       بيعدّي من غير ما يدّعي إن الطفل قال حاجة. */
    function deviceEscape() {
      if (done || deviceBtn) return;
      feedback.className = 'speech-feedback is-unsure';
      feedback.textContent = 'المايك مش شغال.';
      if (micBtn) micBtn.classList.add('is-hidden');
      if (nextBtn) nextBtn.classList.add('is-hidden');
      deviceBtn = btn('كمّل', 'btn-primary', function () {
        if (done) return;
        done = true;
        current.next();
      });
      actions.appendChild(deviceBtn);
    }
    var nextBtn = btn('كملت ✓', 'btn-ghost', function () {
      if (done) return;
      attempts++;
      feedback.className = 'speech-feedback is-unsure';
      feedback.textContent = 'دوس على المايك وقول ' + (isNumber ? item.word : item.name) + ' الأول.';
      try { Audio.play('ui.not.heard'); } catch (e) {}
    });
    var micBtn = null;

    if (canHear) {
      var mic = btn('🎤 قولها', 'btn-primary', function () {
        if (done) return;
        mic.disabled = true;
        feedback.className = 'speech-feedback is-listening';
        feedback.textContent = 'بسمعك… قول ' + item.name;
        S.listenVoice(item, function (res) {
          mic.disabled = false;
          attempts++;
          /* سمعنا كلامه فعلًا؟ يعدّي. الشاشة بتقول اللي اتعرف بالظبط، مش أكتر */
          if (res.verdict === 'right') {
            feedback.className = 'speech-feedback is-right';
            feedback.textContent = 'برافو! سمعتك ✓';
            succeed();
            return;
          }
          if (res.verdict === 'spoke') {
            feedback.className = 'speech-feedback is-right';
            feedback.textContent = 'سمعت صوتك ✓';
            succeed();
            return;
          }
          feedback.className = 'speech-feedback is-unsure';
          if (res.verdict === 'wrong') {
            feedback.textContent = 'قربت… جرب تاني بصوت أوضح.';
          } else if (res.reason === 'mic-denied' || res.reason === 'no-mic-api' || res.reason === 'no-audio-ctx') {
            /* مشكلة في الجهاز نفسه: مفيش مايك ولا مستوى صوت نقدر نقيسه */
            deviceEscape();
          } else {
            feedback.textContent = 'مش سامعك، جرب تاني.';
          }
        });
      });
      micBtn = mic;
      actions.appendChild(mic);
      actions.appendChild(nextBtn);
    } else if (isNumber) {
      /* المسار الرقمي مش بيعتمد على المايك أصلًا: زرار واحد بيكمّل وما بيدّعيش حاجة */
      actions.appendChild(btn('كمّل', 'btn-primary', function () {
        if (done) return;
        done = true;
        current.next();
      }));
    } else {
      /* مفيش مايك على الجهاز ده من الأول */
      deviceEscape();
    }
    stage.appendChild(actions);
  }

  /* ============================================================
     4) الكتابة بثلاث مراحل: شفاف → منقط → مربع فاضي
     ============================================================ */
  function stepWrite(stage, mode, isWord) {
    var item = current.opts.item;
    var text = isWord ? wordOf(item).text : item.char;
    /* المسار الرقمي بيتكلم عن الأرقام، والحرفي عن الحروف */
    var isNum = current.opts.kind === 'number';
    var what = isWord ? 'الكلمة' : (isNum ? 'الرقم' : 'الحرف');
    var modeLabel = mode === 'trace' ? 'اكتب فوق ' + what + ' الشفاف'
      : mode === 'dotted' ? 'اكتب فوق النقط'
      : 'اكتب لوحدك في المربع';

    head(stage, modeLabel, mode === 'free' ? 'شوف ' + what + ' في دماغك واكتبه.' : 'خلي إيدك على الخط.',
      mode === 'trace' ? ((isWord || isNum) ? ['ui.stage.write.how'] : ['ui.stage.trace', 'ui.stage.write.how'])
        : mode === 'dotted' ? ['ui.stage.dotted']
        : ((isWord || isNum) ? ['ui.stage.free'] : ['ui.stage.free', 'ui.stage.write.free.how']));

    var wrap = el('div', 'write-wrap');
    /* الدليل بيتحسب في كل الأوضاع (وهو مخفي في وضع «لوحدك») عشان
       الفحص يرسم نفس الحرف بنفس الخط والمقاس اللي الطفل شايفهم */
    var guide = el('div', 'write-guide ' + mode, text);
    guide.style.fontSize = text.length > 2 ? 'min(18vh, 17vw)' : 'min(36vh, 40vw)';
    if (mode === 'free') guide.style.visibility = 'hidden';
    wrap.appendChild(guide);

    var canvas = el('canvas', 'write-canvas');
    wrap.appendChild(canvas);
    var meter = el('div', 'write-meter', '<i></i>');
    wrap.appendChild(meter);
    var feedback = el('div', 'write-feedback', '');
    wrap.appendChild(feedback);
    stage.appendChild(wrap);

    var ctx = canvas.getContext('2d');
    var passed = false;
    var drawing = false;
    var last = null;
    var strokes = [];        /* كل خط: مصفوفة نقط */
    var current2 = null;
    var fontStr = 'bold 100px sans-serif';
    var lastResult = null;
    var writeFails = 0;
    var writeSkip = null;

    function sizeCanvas() {
      var rect = wrap.getBoundingClientRect();
      var dpr = global.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ffe9b8';
      ctx.shadowColor = 'rgba(255,200,87,.6)';
      ctx.shadowBlur = 8;
      var cs = global.getComputedStyle(guide);
      fontStr = (cs.fontStyle || 'normal') + ' ' + (cs.fontWeight || '700') + ' ' +
        (cs.fontSize || '100px') + ' ' + (cs.fontFamily || 'sans-serif');
    }

    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function redraw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.beginPath();
      for (var i = 0; i < strokes.length; i++) {
        var st = strokes[i];
        if (!st.length) continue;
        ctx.moveTo(st[0].x, st[0].y);
        if (st.length === 1) ctx.lineTo(st[0].x + 0.1, st[0].y + 0.1);
        for (var j = 1; j < st.length; j++) ctx.lineTo(st[j].x, st[j].y);
      }
      ctx.stroke();
    }

    var MESSAGES = {
      correct: 'برافو! 👏', almost: 'قربت خالص! جرّب كمان مرة.',
      incomplete: 'في حتة ناقصة، كمّل الحرف.', incorrect: 'مش هو ده، حاول تاني.',
      empty: 'اكتب في المربع الأول.'
    };

    /* باقي الحروف أو الأرقام، عشان نعرف لو الطفل كتب حاجة تانية */
    function candidates() {
      if (text.length !== 1) return [];
      var digits = '٠١٢٣٤٥٦٧٨٩';
      return (digits.indexOf(text) >= 0 ? digits : 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي').split('')
        .filter(function (c) { return text !== 'ا' || c !== 'أ'; });
    }

    function judge() {
      var res = global.UtopiaWriting.check({
        glyph: text, font: fontStr, strokes: strokes, mode: mode, candidates: candidates()
      });
      lastResult = global.__lastWrite = res;
      passed = res.pass;
      meter.firstChild.style.width = Math.round(res.score * 100) + '%';
      var note = res.reason === 'missing-dots' ? 'قربت! ما تنساش النقط.' : res.reason === 'wrong-dots' ? 'راجع عدد النقط ومكانها.' : MESSAGES[res.verdict];
      feedback.textContent = note;
      feedback.className = 'write-feedback ' + (res.pass ? 'is-ok' : 'is-wrong');
      if (!res.pass && res.verdict !== 'empty') {
        try { Audio.play('ui.write.wrong'); } catch (e) {}
      }
      return res;
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (passed) return;
      drawing = true;
      var p = pos(e);
      last = p;
      current2 = [p];
      strokes.push(current2);
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* مش مدعوم */ }
      redraw();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pos(e);
      if (last && Math.abs(p.x - last.x) < 1.2 && Math.abs(p.y - last.y) < 1.2) return;
      if (current2) current2.push(p);
      last = p;
      redraw();
    });
    canvas.addEventListener('pointerup', function () {
      drawing = false;
      last = null;
      current2 = null;
    });
    canvas.addEventListener('pointercancel', function () {
      if (drawing) { drawing = false; last = null; current2 = null; }
    });

    var actions = el('div', 'stage-actions');
    var clearBtn = btn('امسح', 'btn-ghost', function () {
      strokes = [];
      redraw();
      meter.firstChild.style.width = '0%';
      passed = false;
      feedback.textContent = '';
      feedback.className = 'write-feedback';
      passed = false;
    });
    /* «كملت» بيفحص الرسمة. بعد محاولتين غلط بيظهر «عدّي» عشان الطفل ما يتعلقش */
    var nextBtn = btn('كملت ✓', 'btn-primary', function () {
      if (passed) return;
      var res = judge();
      if (res.pass) {
        var step = current;
        nextBtn.disabled = true;
        setTimeout(function () { if (current === step && canvas.isConnected) step.next(); }, 900);
      } else if (res.verdict !== 'empty' && ++writeFails >= 2) {
        writeSkip.classList.remove('is-hidden');
      }
    });
    writeSkip = btn('عدّي المرحلة', 'btn-ghost is-hidden', function () { current.result.skipped = true; current.next(); });
    actions.appendChild(clearBtn);
    actions.appendChild(nextBtn);
    actions.appendChild(writeSkip);
    stage.appendChild(actions);

    requestAnimationFrame(function () { sizeCanvas(); });
    function onResize() {
      if (!canvas.isConnected) { global.removeEventListener('resize', onResize); return; }
      sizeCanvas();
      redraw();
    }
    global.addEventListener('resize', onResize);

    /* للتجارب: نعرض الحالة والفحص الأخير */
    current.debugWrite = function () { return { strokes: strokes, last: lastResult, font: fontStr, text: text, mode: mode }; };
    current.judgeWrite = function (extra) {
      if (extra) strokes = extra;
      return judge();
    };
  }

  /* ============================================================
     5) اختيار الحرف/الرقم من ٣ صناديق
     ============================================================ */
  function stepPick(stage) {
    var item = current.opts.item;
    var isNumber = current.opts.kind === 'number';
    var correct = item.char;

    var pool = isNumber
      ? D.numbers.map(function (n) { return n.char; })
      : D.letters.map(function (l) { return l.char; });

    head(stage, isNumber ? 'فين الرقم ' + item.word + '؟' : 'فين حرف ' + item.name + '؟',
      'اختار الإجابة الصح.',
      [isNumber ? 'number.' + item.id + '.word' : 'letter.' + item.id + '.name', 'ui.stage.pick']);

    var grid = el('div', 'pick-grid');
    stage.appendChild(grid);
    var feedback = el('div', 'speech-feedback', '');
    stage.appendChild(feedback);

    var distractors = pickRandom(pool, 2, [correct]);

    function render() {
      grid.innerHTML = '';
      var options = shuffle([correct].concat(distractors));
      options.forEach(function (ch) {
        var b = el('button', 'pick-box', ch);
        b.addEventListener('click', function () {
          if (ch === correct) {
            b.classList.add('right');
            praise();
            setTimeout(function () { current.next(); }, 700);
          } else {
            b.classList.add('wrong');
            current.result.mistakes++; gentleOops();
            Audio.play('ui.wrong');
            if (feedback) { feedback.textContent = 'حاول تاني.'; feedback.className = 'speech-feedback is-unsure'; }
            setTimeout(function () {
              distractors = pickRandom(pool, 2, [correct]);
              render();
              if (feedback) { feedback.textContent = ''; feedback.className = 'speech-feedback'; }
            }, 900);
          }
        });
        grid.appendChild(b);
      });
    }
    render();

    var actions = el('div', 'stage-actions');
    actions.appendChild(speakButton(isNumber ? 'number.' + item.id + '.word' : 'letter.' + item.id + '.name'));
    stage.appendChild(actions);
  }

  /* ============================================================
     6) المتاهة
     ============================================================ */
  function stepMaze(stage) {
    var item = current.opts.item;
    var isNumber = current.opts.kind === 'number';
    var pool = (isNumber ? D.numbers : D.letters).map(function (x) { return x.char; });
    var distractors = pickRandom(pool, 2, [item.char]);

    head(stage, 'المتاهة', 'فيه ٣ أبواب. باب ' + (isNumber ? 'الرقم ' : 'حرف ') + item.char + ' بس هو اللي بيعدي.',
      [isNumber ? 'number.' + item.id + '.word' : 'letter.' + item.id + '.name']
        .concat(isNumber ? ['ui.stage.maze.neutral'] : ['ui.stage.maze', 'ui.stage.maze_how']));

    var host = el('div');
    host.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:14px;width:100%';
    stage.appendChild(host);

    /* متاهة الدرس: من المولد (تدريب). المراحل الثابتة العشرة في شاشة «المتاهة». */
    activeMaze = global.UtopiaMaze.mount(host, {
      targetLabel: item.char,
      distractorLabels: distractors,
      itemWord: isNumber ? 'الرقم' : 'حرف',
      showDebug: !!current.opts.showDebug,
      onWin: function (stats) {
        current.result.hints += stats.hints;
        Audio.play('ui.praise');
        setTimeout(function () { current.next(); }, 900);
      },
      onWrongExit: function () { Audio.play('ui.wrongExit'); }
    });
  }

  /* ============================================================
     الجمل: الكلمة الأول
     ============================================================ */
  function wordOf(sentence) {
    for (var i = 0; i < D.words.length; i++) if (D.words[i].id === sentence.wordId) return D.words[i];
    return { id: sentence.wordId, text: sentence.text, emoji: '🍎' };
  }

  function stepWordHear(stage) {
    var item = current.opts.item;
    var w = wordOf(item);
    head(stage, 'الكلمة الأول', 'شوف الصورة واسمع الكلمة.',
      ['ui.stage.word', 'ui.stage.word_how', 'word.' + wordOf(item).id]);
    stage.appendChild(el('div', 'emoji-big', iconOf(w)));
    var t = el('div', 'glyph-sentence', w.text);
    stage.appendChild(t);
    var actions = el('div', 'stage-actions');
    actions.appendChild(speakButton('word.' + w.id, '🔊 اسمع الكلمة'));
    actions.appendChild(btn('كملت ✓', 'btn-primary', function () { current.next(); }));
    stage.appendChild(actions);
    setTimeout(function () { Audio.play('word.' + w.id); }, 300);
  }

  /* ============================================================
     الجمل: الجملة كاملة + الأسئلة
     ============================================================ */
  /* تعليمة الجملة المنطوقة بتتقال مرة واحدة في الجلسة، بعد الجملة نفسها */
  var sentenceHintDone = false;

  function stepSentenceHear(stage) {
    var item = current.opts.item;
    /* التعليمة مكتوبة على الشاشة، ومفيش تعليمة منطوقة قبل الجملة:
       الجملة نفسها هي اللي بتتقرأ أول ما الشاشة تفتح، مرة واحدة */
    head(stage, 'الجملة', 'اسمع الجملة كلها، وبعدين هنرد على أسئلة عنها.', null);
    var w = wordOf(item);
    var numItem = null;
    for (var q = 0; q < D.numbers.length; q++) if (D.numbers[q].id === item.numberId) numItem = D.numbers[q];
    var picRow = el('div', 'pic-row');
    var times = Math.min(5, item.numberValue || (numItem ? numItem.value : 1) || 1);
    for (var k = 0; k < times; k++) picRow.innerHTML += iconOf(w);
    stage.appendChild(picRow);
    stage.appendChild(el('div', 'glyph-sentence', item.text));

    var actions = el('div', 'stage-actions');
    actions.appendChild(speakButton('sentence.' + item.id, '🔊 اسمع الجملة'));
    actions.appendChild(btn('كملت ✓', 'btn-primary', function () { current.next(); }));
    stage.appendChild(actions);

    /* التشغيل التلقائي: مقطع الجملة نفسه، مرة واحدة، من غير أي لمسة.
       أول جملة في الجلسة بس: تعليمة منطوقة واحدة بعد ما الجملة تخلص،
       فالجملة عمرها ما بتتأخر. الجمل اللي بعدها: الجملة وبس. */
    var autoKey = 'sentence.' + item.id;
    var firstOfSession = !sentenceHintDone;
    setTimeout(function () {
      if (!current || current.opts.item !== item) return;
      if (!firstOfSession) { Audio.play(autoKey); return; }
      Audio.play(autoKey, {
        onend: function () {
          if (sentenceHintDone) return;
          setTimeout(function () {
            sentenceHintDone = true;
            try { Audio.play('ui.stage.sentence'); } catch (e) {}
          }, 40);
        }
      });
    }, 260);
  }

  /* سؤال: كام مرة الحرف في الجملة */
  function stepQuestionLetter(stage) {
    var item = current.opts.item;
    var letter = item.letterQuestion.letter;
    var text = item.text;
    /* الحرف الواحد ممكن يتكتب بأكتر من شكل (ا أ إ آ): بنعدّهم كلهم */
    function formOf(c) { return String(c || '').replace(/[أإآٱ]/, 'ا'); }
    var letterForm = formOf(letter);
    var count = 0;
    for (var i = 0; i < text.length; i++) if (formOf(text[i]) === letterForm) count++;

    /* السؤال لازم يقول اسم الحرف: مكتوب على الشاشة ومنطوق بعده */
    var letterEntry = null;
    /* الألف بأشكالها: ا / أ / إ / آ كلها نفس الحرف */
    function normAr(c) { return String(c || '').replace(/[أإآٱ]/g, 'ا'); }
    for (var li = 0; li < D.letters.length; li++) {
      var L = D.letters[li];
      if (L.char === letter || normAr(L.char) === normAr(letter) || (L.sound && L.sound === letter)) { letterEntry = L; break; }
    }
    var letterName = letterEntry ? letterEntry.name : letter;
    var qText = item.letterQuestion.question || ('كام مرة فيه حرف ' + letterName + ' في الجملة؟');
    /* السؤال كامل بصوته: المقطع نفسه بيقول اسم الحرف جوه الجملة */
    var qKeys = [];
    if (letterEntry) qKeys.push('q.letter.' + letterEntry.id);
    else qKeys.push('ui.stage.count');
    qKeys.push('ui.stage.pick');
    head(stage, qText, 'دوس على الإجابة الصح.', qKeys);

    var sentenceBox = el('div', 'glyph-sentence', text);
    sentenceBox.style.fontSize = 'clamp(24px,6vw,40px)';
    stage.appendChild(sentenceBox);

    var arFmt = global.UtopiaIcons ? global.UtopiaIcons.ar : function (x) { return String(x); };
    var options = shuffle([count].concat(pickRandom([0, 1, 2, 3, 4, 5, 6, 7, 8], 2, [count])));
    var grid = el('div', 'pick-grid');
    stage.appendChild(grid);
    var answered = false;

    options.forEach(function (n) {
      var b = el('button', 'pick-box', arFmt(n));
      b.addEventListener('click', function () {
        if (answered) return;
        if (n === count) {
          answered = true;
          b.classList.add('right');
          praise();
          setTimeout(function () { current.next(); }, 700);
        } else {
          b.classList.add('wrong');
          current.result.mistakes++; gentleOops();
          Audio.play('ui.wrong');
          setTimeout(function () { b.classList.remove('wrong'); }, 500);
        }
      });
      grid.appendChild(b);
    });
  }

  /* سؤال: إيه الرقم اللي في الجملة */
  function stepQuestionNumber(stage) {
    var item = current.opts.item;
    var answer = item.numberWord;
    head(stage, 'إيه الرقم اللي في الجملة؟', 'دوس على الرقم اللي سمعته.',
      ['ui.stage.qnumber', 'ui.stage.pick']);

    var sentenceBox = el('div', 'glyph-sentence', item.text);
    sentenceBox.style.fontSize = 'clamp(24px,6vw,40px)';
    stage.appendChild(sentenceBox);

    var pool = D.numberPool || ['اتنين', 'تلاتة', 'خمسة', 'أربعة', 'ستة'];
    var options = shuffle([answer].concat(pickRandom(pool, 2, [answer])));
    var grid = el('div', 'pick-grid');
    grid.style.direction = 'rtl';
    stage.appendChild(grid);
    var answered = false;

    options.forEach(function (w) {
      var b = el('button', 'pick-box', w);
      b.style.fontSize = 'clamp(20px,5vw,30px)';
      b.style.width = 'auto';
      b.style.padding = '0 22px';
      b.addEventListener('click', function () {
        if (answered) return;
        if (w === answer) {
          answered = true;
          b.classList.add('right');
          praise();
          setTimeout(function () { current.next(); }, 700);
        } else {
          b.classList.add('wrong');
          current.result.mistakes++; gentleOops();
          Audio.play('ui.wrong');
          setTimeout(function () { b.classList.remove('wrong'); }, 500);
        }
      });
      grid.appendChild(b);
    });
  }

  /* ============================================================
     واجهة خارجية
     ============================================================ */
  global.UtopiaLesson = {
    start: start,
    close: function () { if (current && current.close) current.close(); },
    isOpen: function () { return !!current; }
  };

  /* زرار القفل في رأس الدرس */
  document.addEventListener('DOMContentLoaded', function () {
    var closeBtn = document.getElementById('btn-lesson-close');
    if (closeBtn) closeBtn.addEventListener('click', function () {
      if (current && current.close) current.close();
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
