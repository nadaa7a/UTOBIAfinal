/* ============================================================
   app.js — تشغيل اللعبة: الشاشات، الحفظ، المكافآت، وضع المعلم
   ============================================================ */
(function (global) {
  'use strict';

  var D = global.UTOPIA_DATA;
  var Audio = global.UtopiaAudio;
  var SAVE_KEY = 'utopia.save.v1';

  var state = loadState();
  var cityReady = false;

  /* ============================================================
     صوت البداية
     ------------------------------------------------------------
     محاولة واحدة عند الفتح. لو المتصفح منع التشغيل التلقائي،
     السطر بيتشغّل مرة واحدة على أول لمسة في شاشة البداية، وبس.
     ============================================================ */
  var welcomeTried = false, welcomeBlocked = false, welcomeDone = false;

  function playWelcome(opts) {
    try { return Audio.playOnce('opening.voice', opts || {}); }
    catch (e) { if (global.UTOPIA_REPORT) global.UTOPIA_REPORT(e, 'start-audio'); return false; }
  }

  function openingAttempt() {
    if (welcomeTried) return;
    welcomeTried = true;
    /* بنحاول مرة واحدة. لو المتصفح رفض (سياسة التشغيل التلقائي)،
       السطر ما بيتحسبش إنه اتشغّل، وأول لمسة بتشغّله */
    playWelcome({ onblock: function () { welcomeBlocked = true; } });
  }

  function openingFirstTouch() {
    if (welcomeDone || !welcomeBlocked) return;
    welcomeDone = true;
    playWelcome();
  }

  /* ============================================================
     الحفظ والتحميل
     ============================================================ */
  function defaultState() {
    return {
      money: 0,
      stars: 0,
      wallBuilt: false,
      built: {},        /* plotId → itemId */
      letters: {},      /* letterId → true */
      numbers: {},      /* numberId → true */
      sentences: {},    /* sentenceId → true */
      residents: [],    /* [{name, emoji}] */
      maze: { done: [], level: 1 },   /* مراحل المتاهة اللي خلصت */
      instructor: false,
      sound: true
    };
  }

  function loadState() {
    try {
      var raw = global.localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      var saved = JSON.parse(raw);
      var s = defaultState();
      Object.keys(s).forEach(function (k) {
        if (saved[k] !== undefined && saved[k] !== null) s[k] = saved[k];
      });
      return s;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try { global.localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ============================================================
     أدوات صغيرة
     ============================================================ */
  function $(id) { return document.getElementById(id); }

  function toast(msg, ms) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.remove('is-hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.add('is-hidden'); }, ms || 2200);
  }

  function countDone(map) {
    return Object.keys(map || {}).filter(function (k) { return map[k]; }).length;
  }

  function numbersUnlocked() {
    /* الأرقام بتفتح بعد ما كل الـ٢٨ حرف يخلصوا — مش بعد واحد */
    return state.instructor || countDone(state.letters) >= (D.letters || []).length;
  }
  function sentencesUnlocked() {
    /* الجمل بتفتح بعد ما كل الأرقام تخلص */
    return state.instructor || countDone(state.numbers) >= (D.numbers || []).length;
  }

  /* ============================================================
     الشاشات
     ============================================================ */
  function showScreen(name) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.toggle('is-active', screens[i].id === 'screen-' + name);
    }
    $('hud').classList.toggle('is-hidden', name === 'opening' || name === 'bye');
    if (name === 'city') openCity();
    if (name === 'letters') renderLetters();
    if (name === 'numbers') renderNumbers();
    if (name === 'sentences') renderSentences();
    if (name === 'hub') updateHub();
    speakScreen(name);
  }

  /* عنوان كل شاشة بيتقال لوحده، والكتابة تفضل علامة تانية */
  var SCREEN_LINE = {
    hub: 'ui.screen.hub',
    letters: 'ui.screen.letters',
    numbers: 'ui.screen.numbers',
    sentences: 'ui.screen.sentences',
    city: 'ui.screen.city'
  };
  function speakScreen(name) {
    var line = SCREEN_LINE[name];
    if (!line) return;
    setTimeout(function () {
      try { global.UtopiaAudio.play(line); }
      catch (e) { if (global.UTOPIA_REPORT) global.UTOPIA_REPORT(e, 'screen-speak'); }
    }, 450);
  }

  /* ============================================================
     شريط الحالة
     ============================================================ */
  function ar(n) {
    return global.UtopiaIcons ? global.UtopiaIcons.ar(n) : String(n);
  }

  function updateHud(bump) {
    $('val-money').textContent = ar(state.money);
    $('val-stars').textContent = ar(state.stars);
    if (bump) {
      var node = $(bump === 'stars' ? 'stat-stars' : 'stat-money');
      if (node) {
        node.classList.remove('bump');
        void node.offsetWidth;
        node.classList.add('bump');
      }
    }
    $('btn-sound').innerHTML = (global.UTOPIA_ICONS || {})[state.sound ? 'sound' : 'mute'] || '';
  }

  /* ============================================================
     المحطة الرئيسية
     ============================================================ */
  function updateHub() {
    var doneL = countDone(state.letters);
    var doneN = countDone(state.numbers);
    var doneS = countDone(state.sentences);

    $('letters-sub').textContent = doneL ? ('خلصت ' + ar(doneL) + ' حرف') : 'مفتوح — ابدأ من هنا';

    var cardNumbers = $('card-numbers');
    var cardSentences = $('card-sentences');

    cardNumbers.classList.toggle('is-locked', !numbersUnlocked());
    cardNumbers.querySelector('.hub-lock').style.display = numbersUnlocked() ? 'none' : '';
    $('numbers-sub').textContent = numbersUnlocked()
      ? (doneN ? 'خلصت ' + ar(doneN) + ' رقم' : 'مفتوح — كل رقم بنجمة')
      : 'يفتح بعد ما تخلص الـ٢٨ حرف كلهم';

    cardSentences.classList.toggle('is-locked', !sentencesUnlocked());
    cardSentences.querySelector('.hub-lock').style.display = sentencesUnlocked() ? 'none' : '';
    $('sentences-sub').textContent = sentencesUnlocked()
      ? (doneS ? 'خلصت ' + ar(doneS) + ' جملة' : 'مفتوح — كل جملة بساكن جديد')
      : 'يفتح بعد ما تخلص الأرقام كلها من صفر لعشرين';
  }

  /* ============================================================
     القوائم
     ============================================================ */
  function renderLetters() {
    var wrap = $('list-letters');
    wrap.innerHTML = '';
    D.letters.forEach(function (letter) {
      var done = !!state.letters[letter.id];
      var card = document.createElement('button');
      card.className = 'lesson-card' + (done ? ' is-done' : '');
      card.innerHTML =
        (done ? '<span class="tick">✅</span>' : '') +
        '<span class="card-char">' + letter.char + '</span>' +
        '<span class="card-name">' + letter.name + '</span>';
      card.addEventListener('click', function () { startLesson('letter', letter); });
      wrap.appendChild(card);
    });
  }

  function renderNumbers() {
    var wrap = $('list-numbers');
    wrap.innerHTML = '';
    var unlocked = numbersUnlocked();
    D.numbers.forEach(function (n) {
      var done = !!state.numbers[n.id];
      var card = document.createElement('button');
      card.className = 'lesson-card' + (done ? ' is-done' : '') + (unlocked ? '' : ' is-locked');
      card.innerHTML =
        (done ? '<span class="starhint">⭐</span>' : '') +
        '<span class="card-char">' + n.char + '</span>' +
        '<span class="card-name">' + n.word + '</span>';
      card.addEventListener('click', function () {
        if (!unlocked) { toast('الأرقام بتفتح بعد أول حرف 🔤'); Audio.play('ui.locked'); return; }
        startLesson('number', n);
      });
      wrap.appendChild(card);
    });
  }

  function renderSentences() {
  /* صورة الجملة على الكارت: صورة الكلمة المرسومة، ولو مفيش، الإيموجي */
  function sentenceArt(s) {
    var w = null;
    for (var i = 0; i < D.words.length; i++) if (D.words[i].id === s.wordId) w = D.words[i];
    if (w && w.img) return '<img class="card-art" src="' + w.img + '" alt="">';
    return '<span style="font-size:34px">' + (s.emoji || '📖') + '</span>';
  }

    var wrap = $('list-sentences');
    wrap.innerHTML = '';
    var unlocked = sentencesUnlocked();
    D.sentences.forEach(function (s) {
      var done = !!state.sentences[s.id];
      var card = document.createElement('button');
      card.className = 'lesson-card' + (done ? ' is-done' : '') + (unlocked ? '' : ' is-locked');
      card.style.minHeight = '130px';
      card.innerHTML =
        (done ? '<span class="tick">✅</span>' : '') +
        '<span class="card-char">' + sentenceArt(s) + '</span>' +
        '<span class="card-name" style="font-size:17px;color:#fff3d0">' + s.text + '</span>';
      card.addEventListener('click', function () {
        if (!unlocked) {
          toast('الجمل بتفتح بعد ٣ أرقام 🔢');
          Audio.play('ui.locked');
          return;
        }
        startLesson('sentence', s);
      });
      wrap.appendChild(card);
    });
  }

  /* ============================================================
     الدرس والمكافآت
     ============================================================ */
  function startLesson(kind, item) {
    global.UtopiaLesson.start({
      kind: kind,
      item: item,
      showDebug: !!state.instructor,
      onFinish: function (result) { grantReward(kind, item, result); },
      onClose: function () { showScreen('hub'); }
    });
  }

  function grantReward(kind, item, result) {
    var R = D.config.reward;
    var title = '', emoji = 'star', text = '', bump = 'money';

    if (kind === 'letter') {
      var beforeL = countDone(state.letters);
      var money = R.letterMoney + R.letterStep * Math.floor(beforeL / R.letterEvery);
      state.money += money;
      state.letters[item.id] = true;
      title = 'خلصت حرف ' + item.name;
      text = 'خدت ' + ar(money) + ' جنيه للبناء في المدينة.';
      emoji = 'letters';
    } else if (kind === 'number') {
      var beforeN = countDone(state.numbers);
      var stars = R.numberStars;
      if ((beforeN + 1) % R.numberBonusEvery === 0) stars += 1;
      state.stars += stars;
      state.numbers[item.id] = true;
      title = 'خلصت رقم ' + item.word;
      text = 'خدت ' + ar(stars) + ' نجمة للدفاع بره السور.';
      emoji = 'numbers';
      bump = 'stars';
    } else if (kind === 'sentence') {
      state.money += R.sentenceMoney;
      state.sentences[item.id] = true;
      var exists = (state.residents || []).some(function (r) { return r.name === item.resident.name; });
      if (!exists && item.resident) state.residents.push(item.resident);
      title = 'جملة جديدة!';
      text = 'خدت ' + ar(R.sentenceMoney) + ' جنيه، و' + (item.resident ? item.resident.name : 'ساكن جديد') + ' بقى من سكان يوتوبيا.';
      emoji = 'book';
    }

    saveState();
    updateHud(bump);
    updateHub();
    Audio.play(kind === 'number' ? 'ui.numberDone' : kind === 'sentence' ? 'ui.sentenceDone' : 'ui.letterDone');
    showReward(emoji, title, text);
  }

  function showReward(iconKey, title, text) {
    $('reward-emoji').innerHTML = (global.UTOPIA_ICONS || {})[iconKey] || '';
    $('reward-title').textContent = title;
    $('reward-text').textContent = text;
    $('overlay-reward').classList.remove('is-hidden');
  }

  /* ============================================================
     المدينة
     ============================================================ */
  function openCity() {
    if (!cityReady) {
      global.UtopiaCity.init(state, {
        save: saveState,
        toast: toast,
        onStateChange: function () { updateHud(); }
      });
      cityReady = true;
    } else {
      global.UtopiaCity.render();
      global.UtopiaCity.fitWorld();
    }
  }

  function goBuild() {
    $('overlay-reward').classList.add('is-hidden');
    showScreen('city');
    var next = null;
    if (!state.wallBuilt) next = 'plot-wall';
    else next = global.UtopiaCity.nextFreePlot('inside') || global.UtopiaCity.nextFreePlot('outside');
    if (next) setTimeout(function () { global.UtopiaCity.focusPlot(next); }, 260);
  }

  /* ============================================================
     حقوق الأصوات (شرط تراخيص CC BY)
     ============================================================ */
  function openCredits() {
    var C = global.UTOPIA_CREDITS || { rows: [], notes: [] };
    $('credits-title').textContent = C.title || 'الأصوات وحقوقها';
    $('credits-intro').textContent = C.intro || '';
    var list = $('credits-list');
    list.innerHTML = '';
    (C.rows || []).forEach(function (r) {
      var d = document.createElement('div');
      d.className = 'credits-row';
      d.innerHTML = '<b>' + r.usedFor + '</b>' +
        '<span>' + r.item + ' — ' + r.credit + ' — ' + r.licence + '</span>' +
        (r.licenceUrl ? '<span><a href="' + r.licenceUrl + '" target="_blank" rel="noopener">' + r.licenceUrl + '</a></span>' : '') +
        (r.note ? '<em>' + r.note + '</em>' : '') +
        '<span><a href="' + r.source + '" target="_blank" rel="noopener">' + r.source + '</a></span>';
      list.appendChild(d);
    });
    $('credits-note').textContent = (C.notes || []).join(' ');
    $('overlay-credits').classList.remove('is-hidden');
  }
  function closeCredits() { $('overlay-credits').classList.add('is-hidden'); }

  /* ============================================================
     الشارع (iframe srcdoc) — العقد: config جوه، و«utopia:home» بره
     ============================================================ */
  function residentsCount() {
    var n = 0, k;
    for (k in state.sentences) if (state.sentences[k]) n++;
    /* أرضية ٦ سكان عشان الشارع ما يبقاش فاضي في العرض — الرقم قابل للتغيير */
    return Math.max(14, Math.min(20, n));
  }

  /* المباني اللي الطفل بناها فعلًا، بترتيبها ومكانها التقريبي */
  function builtList() {
    var out = [];
    var city = (global.UTOPIA_DATA && global.UTOPIA_DATA.city) || {};
    var items = (global.UTOPIA_DATA && global.UTOPIA_DATA.items) || city.items || [];
    var plots = (global.UTOPIA_DATA && global.UTOPIA_DATA.plots) || city.plots || [];
    Object.keys(state.built).forEach(function (plotId, i) {
      var itemId = state.built[plotId];
      var item = null, plot = null, k;
      for (k = 0; k < items.length; k++) if (items[k].id === itemId) item = items[k];
      for (k = 0; k < plots.length; k++) if (plots[k].id === plotId) plot = plots[k];
      out.push({
        id: itemId,
        name: (item && (item.name || item.title)) || itemId,
        plot: plotId,
        order: i,
        angle: plot ? plot.angle : null,
        radius: plot ? plot.radius : null,
        isWall: !!(plot && plot.slot === 'wall')
      });
    });
    return out;
  }

  var streetOrigin = 'hub';

  function postStreetConfig() {
    var f = $('street-frame');
    if (!f || !f.contentWindow) return;
    try {
      f.contentWindow.postMessage({
        type: 'utopia-config',
        residents: residentsCount(),
        coins: state.money,
        wall: !!state.wallBuilt,
        buildings: builtList()
      }, '*');
    } catch (e) { if (global.UTOPIA_REPORT) global.UTOPIA_REPORT(e, 'street-config'); }
  }

  function openStreet(from) {
    streetOrigin = from === 'city' ? 'city' : 'hub';
    var ov = $('overlay-street'), f = $('street-frame');
    if (!ov || !f) return;
    ov.classList.remove('is-hidden');
    if (!f.__streetLoaded) {
      f.__streetLoaded = true;
      f.addEventListener('load', postStreetConfig);
      f.srcdoc = global.UTOPIA_STREET_HTML || '';
    } else {
      postStreetConfig();
    }
  }

  function closeStreet() {
    var ov = $('overlay-street');
    if (ov) ov.classList.add('is-hidden');
  }

  function wireStreet() {
    var b = $('btn-street');
    if (b) b.addEventListener('click', function () { openStreet('hub'); });
    var c = $('btn-street-close');
    if (c) c.addEventListener('click', function () { closeStreet(); showScreen(streetOrigin); });
    var walkBtn = $('btn-city-walk');
    if (walkBtn) walkBtn.addEventListener('click', function () { openStreet('city'); });
    global.addEventListener('message', function (e) {
      /* الرجوع بيرجّع الطفل للمكان اللي دخل منه */
      if (e && e.data === 'utopia:home') { closeStreet(); showScreen(streetOrigin); }
    });
  }

  /* ============================================================
     وضع المعلم
     ============================================================ */
  function toggleTeacher() {
    if (!state.instructor) {
      /* من غير سؤال تأكيد: السؤال كان بيوقف الزرار في المتصفحات اللي بتمنع confirm */
      state.instructor = true;
      state.money += 300;
      state.stars += 12;
      /* اللافتة فوق بتقول نفس الكلام، فمفيش توست تاني تحت */

    } else {
      state.instructor = false;
      /* اللافتة بتختفي لوحدها، فمفيش رسالة مكررة */
    }
    saveState();
    applyTeacherUi();
    updateHud();
    updateHub();
    renderLetters(); renderNumbers(); renderSentences();
  }

  function applyTeacherUi() {
    $('teacher-banner').classList.toggle('is-hidden', !state.instructor);
    /* اللافتة ثابتة فوق، فبنزق محتوى الشاشة لتحت بقدرها عشان ما يتغطاش */
    document.body.classList.toggle('has-teacher-banner', !!state.instructor);
    $('btn-teacher').textContent = state.instructor ? 'إلغاء المعلم' : 'وضع المعلم';
  }

  /* ============================================================
     التشغيل
     ============================================================ */
  function hydrateIcons() {
    var nodes = document.querySelectorAll('[data-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-icon');
      nodes[i].innerHTML = (global.UTOPIA_ICONS || {})[key] || '';
    }
  }

  /* ============================================================
     المتاهة: عشر مراحل ثابتة بالترتيب + المولد العشوائي
     ============================================================ */
  function mazeLevels() { return global.UtopiaMazeLevels || []; }

  function mazeDoneSet() {
    if (!state.maze) state.maze = { done: [], level: 1 };
    if (!Array.isArray(state.maze.done)) state.maze.done = [];
    return state.maze.done;
  }

  function nextMazeLevel() {
    var levels = mazeLevels();
    var done = mazeDoneSet();
    for (var i = 0; i < levels.length; i++) {
      if (done.indexOf(levels[i].id) < 0) return levels[i];
    }
    return levels[levels.length - 1] || null;
  }

  function mazeUnlocked(i) {
    var done = mazeDoneSet();
    if (i === 0) return true;
    return done.indexOf(mazeLevels()[i - 1].id) >= 0;
  }

  function renderMazeLevels() {
    var host = $('maze-levels');
    if (!host) return;
    host.innerHTML = '';
    var levels = mazeLevels();
    var done = mazeDoneSet();
    levels.forEach(function (lv, i) {
      var isDone = done.indexOf(lv.id) >= 0;
      var open = mazeUnlocked(i);
      var card = document.createElement('button');
      card.className = 'maze-level' + (isDone ? ' is-done' : '') + (open ? '' : ' is-locked');
      card.innerHTML = '<span class="maze-level-n">' + ar(lv.n) + '</span>' +
        '<span class="maze-level-size">' + ar(lv.rows) + '×' + ar(lv.cols) + '</span>' +
        '<span class="maze-level-state">' + (isDone ? 'خلصت ✓' : open ? 'ابدأ' : 'مقفولة') + '</span>';
      card.addEventListener('click', function () {
        if (!open) { Audio.play('ui.locked'); return; }
        openMaze(lv);
      });
      host.appendChild(card);
    });
  }

  function openMazeLevels() {
    renderMazeLevels();
    $('overlay-maze-levels').classList.remove('is-hidden');
  }

  function openMaze(level) {
    $('overlay-maze-levels').classList.add('is-hidden');
    $('overlay-maze-play').classList.remove('is-hidden');
    $('maze-play-title').textContent = level ? 'المرحلة ' + ar(level.n) : 'متاهة جديدة';
    var host = $('maze-play-host');
    host.innerHTML = '';
    var done = mazeDoneSet();
    global.UtopiaMaze.mount(host, {
      level: level,
      targetLabel: '★',
      distractorLabels: ['●', '▲'],
      itemWord: 'الباب',
      onWin: function () {
        if (level && done.indexOf(level.id) < 0) {
          done.push(level.id);
          saveState();
        }
        Audio.play('ui.praise');
        setTimeout(function () {
          /* نقفل شاشة اللعب الأول، وإلا القائمة بتفتح تحتها ومش بتتداس */
          $('overlay-maze-play').classList.add('is-hidden');
          $('maze-play-host').innerHTML = '';
          openMazeLevels();
        }, 900);
      },
      onWrongExit: function () { Audio.play('ui.wrongExit'); }
    });
  }

  function boot() {
    hydrateIcons();
    Audio.setEnabled(state.sound);
    updateHud();
    updateHub();
    applyTeacherUi();

    /* الأزرار */
    $('btn-start').__appBound = true;
    $('btn-start').addEventListener('click', function () {
      /* الانتقال الأول وبشكل متزامن — أي حاجة بعده ما تقدرش توقفه */
      try { showScreen('hub'); } catch (e) { if (global.UTOPIA_REPORT) global.UTOPIA_REPORT(e, 'start-screen'); }
      /* شبكة أمان للكيبورد (من غير لمسة): اللمسة نفسها هي الزرار ده */
      openingFirstTouch();
      openingAttempt();
    });

    $('btn-home').addEventListener('click', function () { showScreen('hub'); });
    try { wireStreet(); } catch (e) { if (global.UTOPIA_REPORT) global.UTOPIA_REPORT(e, 'street-wire'); }

    $('card-letters').addEventListener('click', function () { showScreen('letters'); });
    $('card-numbers').addEventListener('click', function () {
      if (!numbersUnlocked()) {
        toast('الأرقام بتفتح بعد ما تخلص الحروف كلها 🔤');
        Audio.play('ui.locked.numbers');
        return;
      }
      showScreen('numbers');
    });
    $('card-sentences').addEventListener('click', function () {
      if (!sentencesUnlocked()) {
        toast('الجمل بتفتح بعد ما تخلص الأرقام كلها 🔢');
        Audio.play('ui.locked.sentences');
        return;
      }
      showScreen('sentences');
    });
    $('card-city').addEventListener('click', function () { showScreen('city'); });

    $('btn-sound').addEventListener('click', function () {
      state.sound = !state.sound;
      Audio.setEnabled(state.sound);
      saveState();
      updateHud();
      /* مفيش ملف ترحيب، فمبنطلبش ملف مش موجود */
    });

    /* الخروج: دوسة أولى بتسأل، ودوسة تانية بتقفل. من غير confirm عشان المتصفحات بتمنعه */
    var exitArmed = 0;
    $('btn-exit').addEventListener('click', function () {
      var b = $('btn-exit');
      if (Date.now() > exitArmed) {
        exitArmed = Date.now() + 4000;
        b.textContent = 'متأكد؟ دوس تاني';
        b.classList.add('is-armed');
        setTimeout(function () { if (Date.now() > exitArmed) { b.textContent = 'اقفل اللعبة'; b.classList.remove('is-armed'); } }, 4200);
        return;
      }
      exitArmed = 0;
      b.textContent = 'اقفل اللعبة';
      b.classList.remove('is-armed');
      showScreen('bye');
      try { global.close(); } catch (e) {}
    });
    $('btn-bye-back').addEventListener('click', function () { showScreen('hub'); });

    $('btn-teacher').addEventListener('click', toggleTeacher);
    if ($('card-maze')) $('card-maze').addEventListener('click', openMazeLevels);
    if ($('btn-maze-close')) $('btn-maze-close').addEventListener('click', function () { $('overlay-maze-levels').classList.add('is-hidden'); });
    if ($('btn-maze-random')) $('btn-maze-random').addEventListener('click', function () { openMaze(null); });
    if ($('btn-maze-play-close')) $('btn-maze-play-close').addEventListener('click', function () {
      $('overlay-maze-play').classList.add('is-hidden');
      $('maze-play-host').innerHTML = '';
      openMazeLevels();
    });
    $('btn-credits').addEventListener('click', openCredits);
    $('btn-credits-opening').addEventListener('click', openCredits);
    $('btn-credits-close').addEventListener('click', closeCredits);
    $('overlay-credits').addEventListener('click', function (e) {
      if (e.target === $('overlay-credits')) closeCredits();
    });

    $('btn-reward-city').addEventListener('click', goBuild);
    $('btn-reward-next').addEventListener('click', function () {
      $('overlay-reward').classList.add('is-hidden');
      showScreen('hub');
    });

    /* صوت البداية: محاولة عند الفتح، ولو المتصفح منع، أول لمسة في أي حتة تشغّله.
       الحرس في audio.js هو اللي بيمنع التكرار، من أي مسار. */
    document.addEventListener('pointerdown', function () {
      if ($('screen-opening').classList.contains('is-active')) openingFirstTouch();
    }, true);

    /* أزرار السماع 🔊: كل دوسة بتشغّل سطرها مرة واحدة، من نفس الحرس */
    document.addEventListener('click', function (e) {
      var t = e.target;
      var b = t && t.closest ? t.closest('.speak[data-audio]') : null;
      if (!b) return;
      var key = b.getAttribute('data-audio');
      if (!key) return;
      e.preventDefault();
      try { Audio.playOnce(key); } catch (err) { if (global.UTOPIA_REPORT) global.UTOPIA_REPORT(err, 'speak-button'); }
    }, true);

    /* اختصارات لوحة المفاتيح للمعلم */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!$('overlay-build').classList.contains('is-hidden')) global.UtopiaCity.closeSheet();
      }
    });

    showScreen('opening');
    /* بنحاول نشغّله لوحدنا على طول؛ لو المتصفح منع، أول لمسة بتعيد المحاولة */
    setTimeout(openingAttempt, 350);
    routeFromHash();
  }

  /* توجيه سريع من الرابط (للعرض والتصوير):
     index.html#hub | #city | #letters | #numbers | #sentences
     index.html#lesson/letter/alef | #demo */
  function routeFromHash() {
    var h = (global.location.hash || '').replace(/^#/, '');
    if (!h) return;
    if (h === 'demo') { seedDemo(); showScreen('city'); return; }
    if (h.indexOf('lesson/') === 0) {
      var parts = h.split('/');
      var kind = parts[1], id = parts[2];
      var list = kind === 'letter' ? D.letters : kind === 'number' ? D.numbers : D.sentences;
      var item = list.filter(function (x) { return x.id === id; })[0];
      if (item) { showScreen('hub'); startLesson(kind, item); }
      return;
    }
    var names = ['opening', 'hub', 'letters', 'numbers', 'sentences', 'city'];
    if (names.indexOf(h) >= 0) showScreen(h);
  }

  /* حالة عرض جاهزة للمعلم (من الرابط #demo) */
  function seedDemo() {
    state.instructor = true;
    state.money = Math.max(state.money, 240);
    state.stars = Math.max(state.stars, 12);
    ['alef', 'beh', 'teh'].forEach(function (id) { state.letters[id] = true; });
    ['n0', 'n1', 'n2'].forEach(function (id) { state.numbers[id] = true; });
    state.wallBuilt = true;
    state.built = {
      'plot-wall': 'wall', 'plot-a': 'house', 'plot-c': 'garden',
      'plot-d': 'car', 'plot-def-1': 'tower', 'plot-def-3': 'plane'
    };
    state.residents = [{ name: 'سلمى', emoji: '👧' }, { name: 'كريم', emoji: '👦' }];
    saveState();
    applyTeacherUi();
    updateHud();
    updateHub();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* للاختبارات وللتقرير */
  global.UtopiaApp = {
    get state() { return state; },
    save: saveState,
    reset: function () { state = defaultState(); saveState(); },
    showScreen: showScreen,
    openMazeLevels: openMazeLevels,
    nextMazeLevel: nextMazeLevel,
    goBuild: goBuild
  };
})(typeof window !== 'undefined' ? window : globalThis);
