/* ============================================================
   city.js — مدينة يوتوبيا: تحريك، تكبير، أماكن البناء، الشراء
   ------------------------------------------------------------
   المدينة صورة واحدة كبيرة (assets/city-base.png) في عالم 1400×1400،
   وكل حاجة فوقها متحركة بالـ CSS (سحب، وحوش، عناصر بتظهر).
   ============================================================ */
(function (global) {
  'use strict';

  var D = global.UTOPIA_DATA;
  var Audio = global.UtopiaAudio;
  var WORLD = 1400;

  var cam = { x: 0, y: 0, s: 1 };
  var state = null;
  var hooks = {};
  var els = {};
  var ready = false;
  var activeSheetPlot = null;
  var residentTimer = null;

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }
  function pct(angleDeg, radius) {
    var a = (angleDeg * Math.PI) / 180;
    return {
      x: 50 + Math.cos(a) * radius * 100,
      y: 50 + Math.sin(a) * radius * 100
    };
  }
  function px(percent) { return (percent / 100) * WORLD; }
  function findItem(id) {
    var items = D.city.items;
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }
  function findPlot(id) {
    var plots = D.city.plots;
    for (var i = 0; i < plots.length; i++) if (plots[i].id === id) return plots[i];
    return null;
  }
  /* الصورة المرسومة هي الأساس. لو الملف ناقص، بنرجع لأيقونة SVG مرسومة بالكود
     (fallback) عشان اللعبة ما تكسرش أبدا. */
  function iconHtml(item, sizeClass) {
    if (item.img) {
      var fallback = item.svg || (global.UTOPIA_ICONS || {})[item.icon] || '';
      return '<img src="' + item.img + '" alt="" class="item-img" data-fallback="' +
        encodeURIComponent(fallback) + '">';
    }
    var I = global.UTOPIA_ICONS || {};
    if (item.svg) return item.svg;
    if (item.icon && I[item.icon]) return I[item.icon];
    return item.icon || '';
  }

  /* لو صورة عنصر فشلت في التحميل، نبدلها بأيقونة الكود */
  function wireImageFallbacks(root) {
    var imgs = root.querySelectorAll('img.item-img');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].addEventListener('error', function () {
        var fb = decodeURIComponent(this.getAttribute('data-fallback') || '');
        var span = document.createElement('span');
        span.innerHTML = fb;
        this.replaceWith(span);
      });
    }
  }
  function curIcon(item) {
    var I = global.UTOPIA_ICONS || {};
    return I[item.currency === 'stars' ? 'star' : 'coin'] || '';
  }
  function ar(n) {
    return global.UtopiaIcons ? global.UtopiaIcons.ar(n) : String(n);
  }

  /* ============================================================
     التهيئة
     ============================================================ */
  function init(stateRef, callbacks) {
    state = stateRef;
    hooks = callbacks || {};
    els.viewport = document.getElementById('city-viewport');
    els.world = document.getElementById('city-world');
    els.plots = document.getElementById('plots-layer');
    els.items = document.getElementById('items-layer');
    els.residents = document.getElementById('residents-layer');
    els.monsters = document.getElementById('monsters-layer');
    els.sheet = document.getElementById('overlay-build');
    els.sheetItems = document.getElementById('sheet-items');
    els.sheetTitle = document.getElementById('sheet-title');
    els.sheetNote = document.getElementById('sheet-note');

    buildPlots();
    buildMonsters();
    bindCamera();
    bindSheet();
    ready = true;
    render();
    fitWorld();
  }

  /* ---------------- الأماكن ---------------- */
  function buildPlots() {
    els.plots.innerHTML = '';
    D.city.plots.forEach(function (plot) {
      var p = pct(plot.angle, plot.radius);
      var b = el('button', 'plot', (global.UTOPIA_ICONS || {}).plus || '+');
      b.dataset.plotId = plot.id;
      b.style.left = p.x + '%';
      b.style.top = p.y + '%';
      b.setAttribute('aria-label', 'مكان بناء');
      b.addEventListener('click', function () {
        if (dragged) return;
        onPlotTap(plot.id);
      });
      els.plots.appendChild(b);
    });
  }

  /* رسمات الوحوش (PNG شفافة). لو الملف ناقص، بنرجع لرسم SVG بالكود. */
  var MONSTER_IMGS = ['assets/items/monster1.png', 'assets/items/monster2.png'];
  var MONSTER_SVG =
    '<svg viewBox="0 0 64 64">' +
    '<path d="M32 6 C47 6 57 18 57 32 C57 46 47 57 32 57 C17 57 7 46 7 32 C7 18 17 6 32 6Z" fill="#1b1030"/>' +
    '<path d="M15 17 L7 3 L24 11Z" fill="#2c1a4a"/>' +
    '<path d="M49 17 L57 3 L40 11Z" fill="#2c1a4a"/>' +
    '<ellipse class="eye" cx="24" cy="30" rx="5.5" ry="4.5" fill="#7ee081"/>' +
    '<ellipse class="eye" cx="40" cy="30" rx="5.5" ry="4.5" fill="#7ee081"/>' +
    '<circle cx="24" cy="30" r="2.2" fill="#08210c"/>' +
    '<circle cx="40" cy="30" r="2.2" fill="#08210c"/>' +
    '<path d="M23 44 Q32 51 41 44" stroke="#5a3a80" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '</svg>';

  function buildMonsters() {
    els.monsters.innerHTML = '';
    D.city.monsters.forEach(function (m, i) {
      var p = pct(m.angle, m.radius);
      var node = el('div', 'monster');
      node.style.left = p.x + '%';
      node.style.top = p.y + '%';
      node.style.animationDelay = (i * 0.7) + 's';
      node.style.transform = 'scale(' + (m.size || 1) + ')';

      var img = document.createElement('img');
      img.className = 'monster-img';
      img.alt = '';
      img.src = MONSTER_IMGS[i % MONSTER_IMGS.length];
      img.addEventListener('error', function () { node.innerHTML = MONSTER_SVG; });
      node.appendChild(img);

      node.addEventListener('click', function () {
        var sounds = ['sfx.monster.growl', 'sfx.monster.giggle', 'sfx.monster.boing'];
        Audio.play(sounds[Math.floor(Math.random() * sounds.length)]);
      });
      els.monsters.appendChild(node);
    });
  }

  /* ============================================================
     الكاميرا: سحب + تكبير
     ============================================================ */
  var dragged = false;
  var pointers = new Map();
  var dragStart = null;
  var pinchStart = null;

  function applyCam() {
    els.world.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.s + ')';
  }

  function clampCam() {
    var vw = els.viewport.clientWidth, vh = els.viewport.clientHeight;
    var w = WORLD * cam.s, h = WORLD * cam.s;
    if (w <= vw) cam.x = (vw - w) / 2;
    else cam.x = Math.min(0, Math.max(vw - w, cam.x));
    if (h <= vh) cam.y = (vh - h) / 2;
    else cam.y = Math.min(0, Math.max(vh - h, cam.y));
  }

  function fitWorld() {
    var vw = els.viewport.clientWidth, vh = els.viewport.clientHeight;
    cam.s = Math.min(vw, vh) / WORLD * 0.98;
    cam.x = (vw - WORLD * cam.s) / 2;
    cam.y = (vh - WORLD * cam.s) / 2;
    clampCam();
    applyCam();
  }

  function zoomAt(factor, cx, cy) {
    var vw = els.viewport.clientWidth, vh = els.viewport.clientHeight;
    if (typeof cx !== 'number') { cx = vw / 2; cy = vh / 2; }
    var minS = Math.min(vw, vh) / WORLD * 0.8;
    var maxS = 2.2;
    var newS = Math.min(maxS, Math.max(minS, cam.s * factor));
    var k = newS / cam.s;
    cam.x = cx - (cx - cam.x) * k;
    cam.y = cy - (cy - cam.y) * k;
    cam.s = newS;
    clampCam();
    applyCam();
  }

  function bindCamera() {
    var vp = els.viewport;

    vp.addEventListener('pointerdown', function (e) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dragged = false;
      if (pointers.size === 1) {
        dragStart = { x: e.clientX, y: e.clientY, camx: cam.x, camy: cam.y };
      } else if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        pinchStart = {
          dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
          s: cam.s
        };
        dragStart = null;
      }
    });

    vp.addEventListener('pointermove', function (e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 2 && pinchStart) {
        var pts = Array.from(pointers.values());
        var dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinchStart.dist > 10) {
          var target = pinchStart.s * (dist / pinchStart.dist);
          var rect = vp.getBoundingClientRect();
          var mid = {
            x: (pts[0].x + pts[1].x) / 2 - rect.left,
            y: (pts[0].y + pts[1].y) / 2 - rect.top
          };
          zoomAt(target / cam.s, mid.x, mid.y);
        }
        dragged = true;
        return;
      }

      if (dragStart) {
        var dx = e.clientX - dragStart.x;
        var dy = e.clientY - dragStart.y;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) dragged = true;
        cam.x = dragStart.camx + dx;
        cam.y = dragStart.camy + dy;
        clampCam();
        applyCam();
      }
    });

    function endPointer(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchStart = null;
      if (pointers.size === 0) dragStart = null;
    }
    vp.addEventListener('pointerup', endPointer);
    vp.addEventListener('pointercancel', endPointer);

    vp.addEventListener('wheel', function (e) {
      e.preventDefault();
      var rect = vp.getBoundingClientRect();
      zoomAt(e.deltaY > 0 ? 0.92 : 1.08, e.clientX - rect.left, e.clientY - rect.top);
    }, { passive: false });

    document.getElementById('zoom-in').addEventListener('click', function () { zoomAt(1.25); });
    document.getElementById('zoom-out').addEventListener('click', function () { zoomAt(0.8); });
    document.getElementById('zoom-reset').addEventListener('click', fitWorld);

    global.addEventListener('resize', function () {
      if (document.getElementById('screen-city').classList.contains('is-active')) fitWorld();
    });
  }

  /* ============================================================
     الرسم
     ============================================================ */
  function isLocked(plot) {
    if (plot.slot === 'wall') return false;
    return !state.wallBuilt;
  }

  /* ============================================================
     توزيع السكان: مفيش ساكن فوق وحش ولا فوق مبنى ولا على السور
     ولا فوق ساكن تاني. الأماكن بتتحسب من عقبات الخريطة نفسها
     (الوحوش + الأماكن المبنية + حلقة السور) مش بأرقام مكتوبة بالإيد.
     ============================================================ */
  var BODY_R = 30;              /* نص قطر جسم الساكن (أعرض جسم ≈ ٥٨px من ١٢٤) */
  var WALL_IN = 0.435 * WORLD;  /* الحد الداخلي لحلقة السور */
  var WALL_OUT = 0.505 * WORLD; /* الحد الخارجي لحلقة السور */
  var MAP_EDGE = 46;            /* ما نقربش من حرف الصورة */

  function obstacles() {
    var list = [];
    var built = state && state.built ? state.built : {};
    (D.city.monsters || []).forEach(function (m) {
      var p = pct(m.angle, m.radius);
      list.push({ x: px(p.x), y: px(p.y), r: 37 * (m.size || 1) + 6, kind: 'monster' });
    });
    (D.city.plots || []).forEach(function (plot) {
      var p = pct(plot.angle, plot.radius);
      var isBuilt = !!built[plot.id];
      list.push({ x: px(p.x), y: px(p.y), r: isBuilt ? 80 : 46, kind: isBuilt ? 'building' : 'plot' });
    });
    return list;
  }

  function spotsFor(band) {
    var out = [];
    if (band === 'out') {
      for (var r = 0.545; r <= 0.725; r += 0.015) {
        for (var a = 0; a < 360; a += 2) out.push({ angle: a, radius: r });
      }
    } else {
      [0.10, 0.13, 0.16, 0.19, 0.22, 0.25, 0.28, 0.31, 0.34, 0.37, 0.40].forEach(function (rr) {
        for (var aa = 0; aa < 360; aa += 3) out.push({ angle: aa, radius: rr });
      });
    }
    return out;
  }

  function distance(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function spotXY(spot) { var p = pct(spot.angle, spot.radius); return { x: px(p.x), y: px(p.y) }; }

  function fits(spot, band, obs, placed) {
    var q = spotXY(spot);
    if (q.x < MAP_EDGE || q.y < MAP_EDGE || q.x > WORLD - MAP_EDGE || q.y > WORLD - MAP_EDGE) return false;
    var d = distance(q.x, q.y, WORLD / 2, WORLD / 2);
    if (band === 'out') {
      if (d - BODY_R < WALL_OUT) return false;   /* بره حلقة السور */
    } else if (d + BODY_R > WALL_IN) {
      return false;                              /* جوه حلقة السور */
    }
    for (var i = 0; i < obs.length; i++) {
      if (distance(q.x, q.y, obs[i].x, obs[i].y) < obs[i].r + BODY_R + 6) return false;
    }
    for (var j = 0; j < placed.length; j++) {
      var o = placed[j];
      if (o.band !== band) continue;
      if (distance(q.x, q.y, o.x, o.y) < BODY_R * 2 + 16) return false;
    }
    return true;
  }

  /* بنختار لكل ساكن أبعد مكان متاح عن اللي قبله، فالواحد ما يقفش على التاني */
  function layoutResidents(roster) {
    var obs = obstacles();
    var placed = [];
    var layout = [];
    roster.forEach(function (res) {
      var band = res.done ? 'in' : 'out';
      var best = null, bestScore = -1e9;
      spotsFor(band).forEach(function (spot) {
        if (!fits(spot, band, obs, placed)) return;
        var q = spotXY(spot);
        var min = 1e9;
        placed.forEach(function (o) {
          if (o.band !== band) return;
          min = Math.min(min, distance(q.x, q.y, o.x, o.y));
        });
        /* نفضل القريب من السور بره، والقريب من نص المدينة جوه */
        var bias = band === 'out' ? -spot.radius * 260 : -Math.abs(spot.radius - 0.26) * 240;
        var score = Math.min(min, 520) + bias;
        if (score > bestScore) { bestScore = score; best = spot; }
      });
      if (!best) best = { angle: band === 'out' ? 45 : 90, radius: band === 'out' ? 0.6 : 0.26 };
      var xy = spotXY(best);
      placed.push({ x: xy.x, y: xy.y, band: band });
      layout.push(best);
    });
    return layout;
  }

  /* ============================================================
     مشي السكان: كل ساكن بيمشي في «حارة» آمنة (قوس على نفس نصف القطر)
     محسوبة من عقبات الخريطة، والرجلين بتتحرك بمعدل مربوط بالمسافة
     اللي بيمشيها فعلا — فالرجلين ما بيتزحلطوش.
     ============================================================ */
  var WALK = {
    speed: 44,      /* بكسل في الثانية في عالم المدينة */
    stride: 46,     /* طول الخطوة الواحدة */
    raf: 0,
    last: 0,
    walkers: []
  };

  function stopWalk() {
    if (WALK.raf) { cancelAnimationFrame(WALK.raf); WALK.raf = 0; }
    WALK.walkers = [];
    WALK.last = 0;
  }

  function walkSrc(base, inside, frame) {
    return 'assets/residents/walk/' + base + '-' + (inside ? 'happy' : 'scared') + '-' + frame + '.png';
  }

  /* قد إيه يقدر يمشي على نفس القوس من غير ما يخبط في حاجة */
  function arcExtent(cx, cy, theta, inside, obs, others, maxDeg) {
    var rad = theta * Math.PI / 180;
    var r = distance(cx, cy, WORLD / 2, WORLD / 2);
    var ok = function (deg) {
      var a = deg * Math.PI / 180;
      var x = WORLD / 2 + Math.cos(a) * r, y = WORLD / 2 + Math.sin(a) * r;
      if (x < MAP_EDGE || y < MAP_EDGE || x > WORLD - MAP_EDGE || y > WORLD - MAP_EDGE) return false;
      var d = distance(x, y, WORLD / 2, WORLD / 2);
      if (inside) { if (d + BODY_R > WALL_IN) return false; }
      else if (d - BODY_R < WALL_OUT) return false;
      for (var i = 0; i < obs.length; i++) {
        if (distance(x, y, obs[i].x, obs[i].y) < obs[i].r + BODY_R + 8) return false;
      }
      for (var j = 0; j < others.length; j++) {
        if (distance(x, y, others[j].x, others[j].y) < BODY_R * 2 + 14) return false;
      }
      return true;
    };
    var up = 0, down = 0;
    while (up < maxDeg && ok(theta + up + 1)) up++;
    while (down < maxDeg && ok(theta - down - 1)) down++;
    return { lo: down, hi: up };
  }

  function startWalk() {
    if (!WALK.walkers.length) return;
    if (WALK.raf) cancelAnimationFrame(WALK.raf);
    WALK.last = 0;
    function tick(now) {
      if (!WALK.walkers.length) { WALK.raf = 0; return; }
      if (!WALK.last) WALK.last = now;
      var dt = Math.min(0.06, (now - WALK.last) / 1000);
      WALK.last = now;
      WALK.walkers.forEach(function (w) {
        if (!w.inside && !w.glanceAt) w.glanceAt = now + 4200 + (w.idx % 4) * 1100;
        /* وقفة «بيبص ورا على الوحوش» */
        if (w.glancing) {
          if (now >= w.glanceUntil) {
            w.glancing = false;
            w.el.src = walkSrc(w.base, w.inside, w.frame);
            w.glanceAt = now + 5200 + (w.idx % 4) * 1100;
          }
          return;
        }
        if (!w.inside && w.glanceAt && now >= w.glanceAt) {
          w.glancing = true;
          w.glanceUntil = now + 1500;
          w.el.src = 'assets/residents/' + w.base + '-back.png';
          w.el.style.transform = '';
          return;
        }
        /* الحركة على القوس */
        var step = (WALK.speed * dt) / Math.max(30, w.radiusPx) * (180 / Math.PI);
        w.theta += step * w.dir;
        if (w.theta > w.theta0 + w.extHi) { w.theta = w.theta0 + w.extHi; w.dir = -1; w.pauseUntil = now + 650; }
        if (w.theta < w.theta0 - w.extLo) { w.theta = w.theta0 - w.extLo; w.dir = 1; w.pauseUntil = now + 650; }
        var a = w.theta * Math.PI / 180;
        var x = WORLD / 2 + Math.cos(a) * w.radiusPx;
        var y = WORLD / 2 + Math.sin(a) * w.radiusPx;
        w.node.style.left = (x / WORLD * 100) + '%';
        w.node.style.top = (y / WORLD * 100) + '%';
        /* وقفة قصيرة عند نهاية القوس قبل ما يرجع — زي حد بيمشي وبيقف */
        if (w.pauseUntil && now < w.pauseUntil) {
          if (w.frame !== 1) { w.frame = 1; w.el.src = walkSrc(w.base, w.inside, 1); }
          w.el.style.transform = (w.flip ? 'scaleX(-1)' : '');
          return;
        }
        w.pauseUntil = 0;

        /* الوش ناحية اتجاه المشي: أفقي = دورة المشي، ورا/قدام = صورة الاتجاه */
        var vx = -Math.sin(a) * w.dir;
        var vy = Math.cos(a) * w.dir;
        var horizontal = Math.abs(vx) >= Math.abs(vy);
        var flip = vx < 0;
        if (flip !== w.flip) w.flip = flip;

        if (horizontal) {
          /* دورة المشي: ٤ إطارات، خطوتين في الدورة */
          w.phase += (WALK.speed * dt) / (WALK.stride * 2);
          var f = 1 + Math.floor((w.phase * 4) % 4);
          if (f !== w.frame || w.vertical) {
            w.frame = f;
            w.vertical = false;
            w.el.src = walkSrc(w.base, w.inside, f);
          }
          /* نطة خفيفة مع الخطوة: الفردي فوق والزوجي تحت */
          var bob = (f % 2 === 0) ? 1.5 : -1.5;
          w.el.style.transform = (flip ? 'scaleX(-1) ' : '') + 'translateY(' + bob + 'px)';
        } else {
          /* بيمشي بعيد أو ناحية الكاميرا: صورة الاتجاه + نطة خفيفة */
          var away = vy < 0;
          if (!w.vertical || w.vertical !== (away ? 'back' : 'ahead')) {
            w.vertical = away ? 'back' : 'ahead';
            w.el.src = 'assets/residents/' + w.base + '-' + w.vertical + '.png';
          }
          w.phase += (WALK.speed * dt) / (WALK.stride * 2);
          var bv = (Math.floor(w.phase * 4) % 2 === 0) ? 1.2 : -1.2;
          w.el.style.transform = 'translateY(' + bv + 'px)';
        }
      });
      WALK.raf = requestAnimationFrame(tick);
    }
    WALK.raf = requestAnimationFrame(tick);
  }

  /* كارت العنصر المبني: صورته الكبيرة واسمه، بيتقفل باللمس في أي مكان */
  function showBuiltCard(item) {
    var old = document.getElementById('built-card');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var ov = el('div', 'built-card');
    ov.id = 'built-card';
    ov.style.cssText = 'position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(10,4,20,.82);padding:22px';
    var box = el('div', 'built-card-box');
    box.style.cssText = 'background:#1d1030;border:2px solid #e8c37a;border-radius:26px;padding:20px 18px;max-width:340px;width:100%;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.55)';
    if (item.img) {
      var img = document.createElement('img');
      img.src = item.img;
      img.alt = item.name || '';
      img.style.cssText = 'width:100%;max-width:250px;border-radius:18px;display:block;margin:0 auto 14px';
      img.addEventListener('error', function () { img.style.display = 'none'; });
      box.appendChild(img);
    }
    var h = el('div', '', item.name || '');
    h.style.cssText = 'font-size:26px;color:#ffe9b8;font-weight:700';
    var sub = el('div', '', 'ده اللي بنيته في المدينة');
    sub.style.cssText = 'font-size:15px;color:#c9b8e6;margin-top:6px';
    box.appendChild(h);
    box.appendChild(sub);
    ov.appendChild(box);
    ov.addEventListener('click', function () { if (ov.parentNode) ov.parentNode.removeChild(ov); });
    document.body.appendChild(ov);
    try { Audio.play('ui.build'); } catch (e) {}
  }

  function render() {
    if (!ready) return;

    /* الأماكن */
    Array.from(els.plots.children).forEach(function (node) {
      var plot = findPlot(node.dataset.plotId);
      var built = state.built[plot.id];
      if (built) {
        node.style.display = 'none';
        return;
      }
      node.style.display = '';
      var locked = isLocked(plot);
      node.classList.toggle('is-locked', locked);
      node.classList.toggle('is-first', plot.slot === 'wall');
      var I = global.UTOPIA_ICONS || {};
      node.innerHTML = locked ? (I.lock || '') : (plot.slot === 'wall' ? (I.wall || '') : (I.plus || '+'));
      node.style.fontSize = '';
    });

    /* العناصر المبنية */
    els.items.innerHTML = '';
    Object.keys(state.built).forEach(function (plotId) {
      var item = findItem(state.built[plotId]);
      var plot = findPlot(plotId);
      if (!item || !plot) return;
      var p = pct(plot.angle, plot.radius);
      var node = el('div', 'built-item', iconHtml(item) + '<span class="spark"></span>');
      wireImageFallbacks(node);
      node.style.left = p.x + '%';
      node.style.top = p.y + '%';
      node.title = item.name;
      node.addEventListener('click', function () { showBuiltCard(item); });
      els.items.appendChild(node);
      if (item.id === 'plane') {
        var plane = el('div', 'flying-plane', item.svg || '✈️');
        els.items.appendChild(plane);
      }
    });

    /* حماية السور */
    var wallGlow = els.world.querySelector('.wall-glow');
    if (state.wallBuilt && !wallGlow) {
      els.world.appendChild(el('div', 'wall-glow'));
    } else if (!state.wallBuilt && wallGlow) {
      wallGlow.remove();
    }

    /* السكان */
    els.residents.innerHTML = '';
    /* مصدر الحقيقة الوحيد: الجمل اللي الطفل خلصها. كل جملة بتجيب ساكنها،
       والباقي واقفين بره السور خايفين عشان الطفل يشوف مين لسه بره. */
    var doneMap = state.sentences || {};
    var roster = (D.sentences || []).map(function (sn) {
      return { name: sn.resident.name, avatar: sn.resident.avatar, avatarBase: sn.resident.avatarBase, done: !!doneMap[sn.id] };
    });
    if (!roster.length) {
      roster = (state.residents || []).map(function (r) { return { name: r.name, avatar: r.avatar, avatarBase: r.avatarBase, done: true }; });
    }
    stopWalk();
    var layout = layoutResidents(roster);
    var obs = obstacles();
    var anchors = layout.map(function (spot, i) {
      var q = spotXY(spot);
      return {
        x: q.x, y: q.y, band: roster[i].done ? 'in' : 'out',
        ang: spot.angle, r: distance(q.x, q.y, WORLD / 2, WORLD / 2)
      };
    });
    roster.forEach(function (res, idx) {
      var inside = res.done;
      var spot = layout[idx];
      var p = pct(spot.angle, spot.radius);
      var node = el('div', 'resident is-walking ' + (inside ? 'is-happy' : 'is-scared'));
      /* الاسم بييجي جاهز من البيانات، مش مستخرج من مسار الصورة
         (المسار بقى data URI في الملف الواحد) */
      var base = res.avatarBase || String(res.avatar || '').split('/').pop().replace(/\.jpg$/, '');
      if (base) {
        var shadow = el('div', 'resident-shadow');
        node.appendChild(shadow);
        var fig = document.createElement('img');
        fig.className = 'resident-fig';
        fig.alt = '';
        /* لو صورة وضع معين باظت، بنقع على وضع تاني بنفس الجسم الكامل —
           مش دايرة بورتريه. الصورة الكاملة أو الأيقونة، مفيش حاجة تانية. */
        var fallbacks = inside
          ? ['assets/residents/' + base + '-happy.png', 'assets/residents/' + base + '-ahead.png']
          : ['assets/residents/' + base + '-ahead.png', 'assets/residents/' + base + '-back.png'];
        var tries = 0;
        fig.addEventListener('error', function () {
          if (fig.getAttribute('src').indexOf('/walk/') >= 0) {
            /* صور المشي ناقصة؟ نرجع للصورة الثابتة، الجسم كامل برضه */
            fig.src = 'assets/residents/' + base + '-' + (inside ? 'happy' : 'ahead') + '.png';
            if (fig.__w) fig.__w.noWalk = true;
            return;
          }
          tries++;
          var next = fallbacks[tries];
          if (next && next !== fig.getAttribute('src')) {
            fig.src = next;
            return;
          }
          node.innerHTML = (global.UTOPIA_ICONS || {}).resident || '🧒';
        });
        var myR = distance(px(p.x), px(p.y), WORLD / 2, WORLD / 2);
        /* كل ساكن بيمشي في نص المسافة بينه وبين اللي جنبه، فمش بيتلاقوا */
        var gapDeg = 360;
        anchors.forEach(function (a, i) {
          if (i === idx) return;
          if (Math.abs(a.r - myR) > 60) return;
          var d = Math.abs(((a.ang - spot.angle) % 360 + 540) % 360 - 180);
          /* نص المسافة ناقص المسافة اللي بتساوي عرض جسمين، عشان
             الاتنين لو مشيوا ناحية بعض ما يتلاقوش في النص */
          var need = (BODY_R * 2 + 14) / 2 / Math.max(120, myR) * (180 / Math.PI);
          gapDeg = Math.min(gapDeg, d / 2 - need - 0.4);
        });
        var arc = arcExtent(px(p.x), px(p.y), spot.angle, inside, obs,
          anchors.filter(function (a, i) { return i !== idx; }), inside ? 26 : 15);
        var w = {
          node: node, el: fig, base: base, inside: inside, idx: idx,
          radiusPx: myR,
          theta: spot.angle, theta0: spot.angle, dir: idx % 2 ? 1 : -1,
          extLo: Math.max(0, Math.min(gapDeg, arc.lo)),
          extHi: Math.max(0, Math.min(gapDeg, arc.hi)),
          phase: idx * 0.17, frame: 1, flip: false,
          glanceAt: 0, glanceUntil: 0, glancing: false, noWalk: false,
          pauseUntil: 0, vertical: false
        };
        fig.__w = w;
        fig.src = walkSrc(base, inside, 1);
        /* بنحمل باقي الإطارات ووضع «بيبص ورا» بدري */
        for (var f = 2; f <= 4; f++) { (new Image()).src = walkSrc(base, inside, f); }
        if (!inside) {
          (new Image()).src = 'assets/residents/' + base + '-back.png';
          w.glanceAt = 0; /* أول وقفة بعد ما اللعبة تبدأ بشوية */
        }
        node.appendChild(fig);
        WALK.walkers.push(w);
      } else {
        node.innerHTML = (global.UTOPIA_ICONS || {}).resident || '🧒';
      }
      node.style.left = p.x + '%';
      node.style.top = p.y + '%';
      node.title = (res.name || '') + (inside ? '' : ' (لسه بره السور)');
      els.residents.appendChild(node);
    });
    startWalk();
  }

  /* ============================================================
     ورقة البناء
     ============================================================ */
  function bindSheet() {
    document.getElementById('btn-sheet-close').addEventListener('click', closeSheet);
    els.sheet.addEventListener('click', function (e) {
      if (e.target === els.sheet) closeSheet();
    });
  }

  function onPlotTap(plotId) {
    var plot = findPlot(plotId);
    if (!plot) return;
    if (isLocked(plot)) {
      if (hooks.toast) hooks.toast('ابني السور الأول الأول');
      Audio.play('ui.locked');
      return;
    }
    openSheet(plot);
  }

  function openSheet(plot) {
    activeSheetPlot = plot;
    els.sheetTitle.textContent = plot.slot === 'wall' ? 'ابني السور' :
      plot.slot === 'outside' ? 'حط دفاع بره السور' : 'ابني إيه هنا؟';
    els.sheetNote.textContent = plot.slot === 'outside'
      ? 'الدفاعات بتتشترى بالنجوم ⭐ اللي بتاخدها من الأرقام.'
      : plot.slot === 'wall'
        ? 'السور الأول لازم يتبني قبل أي حاجة تانية.'
        : 'الفلوس 🪙 بتتبني بيه المدينة.';

    var items = D.city.items.filter(function (i) { return i.slot === plot.slot; });
    els.sheetItems.innerHTML = '';

    if (!items.length) {
      els.sheetItems.appendChild(el('div', 'sheet-locked-msg', 'مفيش حاجة للبناء هنا.'));
    }

    items.forEach(function (item) {
      var balance = item.currency === 'stars' ? state.stars : state.money;
      var canAfford = balance >= item.price;
      var node = el('button', 'sheet-item' + (canAfford ? '' : ' is-disabled'));
      node.innerHTML =
        '<span class="si-icon">' + iconHtml(item) + '</span>' +
        '<span class="si-name">' + item.name + '</span>' +
        '<span class="si-price">' + curIcon(item) + ' ' + ar(item.price) + '</span>';
      if (canAfford) {
        node.addEventListener('click', function () { buy(item, plot); });
      }
      wireImageFallbacks(node);
      els.sheetItems.appendChild(node);
    });

    els.sheet.classList.remove('is-hidden');
  }

  function closeSheet() {
    els.sheet.classList.add('is-hidden');
    activeSheetPlot = null;
  }

  function buy(item, plot) {
    var balance = item.currency === 'stars' ? state.stars : state.money;
    if (balance < item.price) {
      if (hooks.toast) hooks.toast('الفلوس مش كفاية لسه');
      return false;
    }
    /* خصم مرة واحدة بس */
    if (item.currency === 'stars') state.stars -= item.price;
    else state.money -= item.price;

    state.built[plot.id] = item.id;
    if (item.id === 'wall') state.wallBuilt = true;

    if (hooks.save) hooks.save();
    if (hooks.onStateChange) hooks.onStateChange();

    closeSheet();
    render();

    var msg = item.id === 'wall' ? 'السور اتبنى! المدينة بقت محمية' : 'اتبني: ' + item.name;
    if (hooks.toast) hooks.toast(msg);
    Audio.play(item.id === 'wall' ? 'ui.firstWall' : 'ui.praise');
    return true;
  }

  /* تركيز الكاميرا على مكان معين (بعد الدرس) */
  function focusPlot(plotId) {
    var plot = findPlot(plotId) || D.city.plots[0];
    var p = pct(plot.angle, plot.radius);
    var vw = els.viewport.clientWidth, vh = els.viewport.clientHeight;
    cam.s = Math.min(vw, vh) / WORLD * 1.12;
    cam.x = vw / 2 - px(p.x) * cam.s;
    cam.y = vh / 2 - px(p.y) * cam.s;
    clampCam();
    applyCam();
    var node = els.plots.querySelector('[data-plot-id="' + plot.id + '"]');
    if (node) {
      node.classList.add('is-first');
      node.style.animation = 'plotGlowStrong 1s ease-in-out 4';
    }
  }

  function nextFreePlot(slot) {
    var plots = D.city.plots.filter(function (p) { return p.slot === (slot || 'inside'); });
    for (var i = 0; i < plots.length; i++) if (!state.built[plots[i].id]) return plots[i].id;
    return null;
  }

  global.UtopiaCity = {
    init: init,
    render: render,
    focusPlot: focusPlot,
    fitWorld: fitWorld,
    nextFreePlot: nextFreePlot,
    openSheetFor: function (plotId) { var p = findPlot(plotId); if (p) openSheet(p); },
    closeSheet: closeSheet,
    /* للاختبارات: نفس التوزيع اللي الخريطة بتستخدمه */
    layoutResidents: layoutResidents,
    obstacles: obstacles,
    BODY_R: BODY_R,
    WALL_IN: WALL_IN,
    WALL_OUT: WALL_OUT
  };
})(typeof window !== 'undefined' ? window : globalThis);
