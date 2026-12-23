/* فحص الكتابة: بنقارن شكل رسمة الطفل بالحرف بعد توحيد المكان والحجم.
   الحسابات هنا بس، والواجهة في lesson.js. محتاج canvas. */
(function (global) {
  'use strict';

  var SIZE = 200, BOX = 72, PEN = 8;
  var ANGLES = [-15, -7, 0, 7, 15];
  /* min: أقل درجة للنجاح، tol: سماحية القرب كنسبة من حجم الحرف */
  var MODES = {
    trace:  { min: 0.72, tol: 0.10 },
    dotted: { min: 0.70, tol: 0.11 },
    free:   { min: 0.70, tol: 0.13 }
  };
  var MAX_TURN = 0.7, ALMOST = 0.12, RIVAL = 0.08, SCRIBBLE = 8;
  var cache = {};
  /* بيانات النقط: موجب = فوق الجسم، سالب = تحته */
  var DOTS = { 'ب': -1, 'ت': 2, 'ث': 3, 'ج': -1, 'خ': 1, 'ذ': 1, 'ز': 1, 'ش': 3, 'ض': 1,
    'ظ': 1, 'غ': 1, 'ف': 1, 'ق': 2, 'ن': 1, 'ي': -2 };
  var FREE_MARKS = 'أإآؤئكة'; /* فيها همزة أو علامة، مش بنعدّها نقط */

  function points(s) { return s.map(function (p) { return [p.x, p.y]; }); }
  /* يفصل جسم الحرف عن العلامات الصغيرة البعيدة عنه */
  function split(strokes) {
    var boxes = strokes.map(function (s) { return boxOf(points(s)); });
    var max = Math.max.apply(null, boxes.map(function (b) { return b.size; }));
    var body = [], marks = [];
    strokes.forEach(function (s, i) { (boxes[i].size >= max * 0.3 ? body : marks).push(s); });
    var core = boxOf([].concat.apply([], body.map(points)));
    var count = 0, side = 0;
    marks.forEach(function (s) {
      var b = boxOf(points(s));
      /* شرطة صغيرة = نقطتين، زي ما بنكتب بالإيد */
      count += (b.w > max * 0.14 && b.w > b.h * 2.5) ? 2 : 1;
      side += b.cy > core.cy ? -1 : 1;
    });
    return { body: body, count: count, side: side < 0 ? -1 : 1 };
  }

  function context() {
    var c = document.createElement('canvas');
    c.width = c.height = SIZE;
    return c.getContext('2d', { willReadFrequently: true });
  }
  function inkOf(ctx) {
    var d = ctx.getImageData(0, 0, SIZE, SIZE).data, pts = [];
    for (var y = 0; y < SIZE; y += 2)
      for (var x = 0; x < SIZE; x += 2)
        if (d[(y * SIZE + x) * 4 + 3] > 100) pts.push([x, y]);
    return pts;
  }
  function boxOf(pts) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(function (p) {
      x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
      x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
    });
    var w = x1 - x0, h = y1 - y0;
    return { cx: x0 + w / 2, cy: y0 + h / 2, w: w, h: h, size: Math.max(w, h, 1) };
  }
  /* يوحّد المكان والحجم مع الحفاظ على نسبة الطول للعرض */
  function normalize(pts, box, deg) {
    var a = deg * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    var r = pts.map(function (p) {
      var x = p[0] - box.cx, y = p[1] - box.cy;
      return [x * cos - y * sin, x * sin + y * cos];
    });
    var b = boxOf(r), k = BOX / b.size;
    return withAngles(r.map(function (p) { return [(p[0] - b.cx) * k, (p[1] - b.cy) * k]; }));
  }
  /* نسبة نقط a القريبة من نقط b */
  /* اتجاه الخط عند كل نقطة؛ null عند التقاطعات والأطراف غير الواضحة */
  function withAngles(pts) {
    return pts.map(function (p) {
      var xx = 0, yy = 0, xy = 0;
      pts.forEach(function (q) {
        var dx = q[0] - p[0], dy = q[1] - p[1];
        if (dx * dx + dy * dy <= 100) { xx += dx * dx; yy += dy * dy; xy += dx * dy; }
      });
      var clear = Math.hypot(xx - yy, 2 * xy) / (xx + yy || 1);
      return [p[0], p[1], clear > 0.45 ? Math.atan2(2 * xy, xx - yy) / 2 : null];
    });
  }
  function sameWay(a, b) {
    if (a == null || b == null) return true;
    var d = Math.abs(a - b) % Math.PI;
    return Math.min(d, Math.PI - d) <= MAX_TURN;
  }
  function near(a, b, tol) {
    var grid = new Map(), t2 = tol * tol;
    function key(x, y) { return (x + 64) * 512 + y + 64; }
    b.forEach(function (q) {
      var k = key(Math.floor(q[0] / tol), Math.floor(q[1] / tol));
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(q);
    });
    return a.filter(function (p) {
      var gx = Math.floor(p[0] / tol), gy = Math.floor(p[1] / tol);
      for (var x = gx - 1; x <= gx + 1; x++) for (var y = gy - 1; y <= gy + 1; y++) {
        var cell = grid.get(key(x, y));
        if (cell && cell.some(function (q) {
          var dx = p[0] - q[0], dy = p[1] - q[1];
          return dx * dx + dy * dy <= t2 && sameWay(p[2], q[2]);
        })) return true;
      }
      return false;
    }).length / (a.length || 1);
  }
  /* الأجزاء المنفصلة في الحرف؛ الأكبر هو الجسم والباقي نقط/همزة */
  function parts(pts) {
    var left = new Map(pts.map(function (p) { return [p[0] + ',' + p[1], p]; })), out = [];
    left.forEach(function (start, key) {
      left.delete(key);
      var group = [start];
      for (var i = 0; i < group.length; i++) {
        for (var dx = -2; dx <= 2; dx += 2) for (var dy = -2; dy <= 2; dy += 2) {
          var k = (group[i][0] + dx) + ',' + (group[i][1] + dy);
          if (left.has(k)) { group.push(left.get(k)); left.delete(k); }
        }
      }
      if (group.length > 3) out.push(group);
    });
    return out.sort(function (a, b) { return b.length - a.length; });
  }
  function glyphInfo(glyph, font) {
    var key = glyph + '|' + font;
    if (cache[key]) return cache[key];
    var ctx = context();
    ctx.font = font.replace(/\d+(\.\d+)?px(\/\S+)?/, '120px');
    var wide = ctx.measureText(glyph).width;
    if (wide > 170) ctx.font = ctx.font.replace('120px', Math.floor(120 * 170 / wide) + 'px');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, SIZE / 2, SIZE / 2);
    var pts = inkOf(ctx);
    if (!pts.length) return null;
    var groups = parts(pts);
    var one = glyph.length === 1;
    var main = one && groups[0] ? groups[0] : pts, mb = boxOf(main);
    var info = { pts: normalize(main, mb, 0), aspect: mb.w / Math.max(1, mb.h) };
    /* لو الخط لسه بيتحمّل ما نحفظش، عشان ما نثبّتش شكل خط بديل */
    if (!document.fonts || document.fonts.check(ctx.font, glyph)) cache[key] = info;
    return info;
  }
  function compare(variants, glyph, tol) {
    var best = { score: 0, cover: 0, precision: 0 };
    variants.forEach(function (d) {
      var cover = near(glyph.pts, d, BOX * tol), precision = near(d, glyph.pts, BOX * tol);
      var score = 2 * cover * precision / (cover + precision || 1);
      if (score > best.score) best = { score: score, cover: cover, precision: precision };
    });
    return best;
  }

  /* opts: { glyph, font, strokes:[[{x,y}]], mode, candidates }
     verdict: correct | almost | incomplete | incorrect | empty */
  function check(opts) {
    var mode = MODES[opts.mode] || MODES.trace;
    var strokes = (opts.strokes || []).filter(function (s) { return s && s.length; });
    function result(verdict, reason, m, extra) {
      m = m || { score: 0, cover: 0, precision: 0 };
      return { pass: verdict === 'correct', verdict: verdict, reason: reason,
        score: +m.score.toFixed(3), cover: +m.cover.toFixed(3),
        precision: +m.precision.toFixed(3), info: extra || {} };
    }

    var all = [], length = 0;
    strokes.forEach(function (s) {
      s.forEach(function (p, i) {
        all.push([p.x, p.y]);
        if (i) length += Math.hypot(p.x - s[i - 1].x, p.y - s[i - 1].y);
      });
    });
    if (!all.length) return result('empty', 'empty');
    var raw = boxOf(all);
    if (opts.glyph !== '٠' && (raw.size < 30 || length < 30)) return result('empty', 'too-small');
    if (length / raw.size > SCRIBBLE * (1 + ((opts.glyph || '').length - 1) / 2)) return result('incorrect', 'scribble');

    var font = opts.font || 'bold 120px sans-serif';
    var glyph = glyphInfo(opts.glyph || '', font);
    if (!glyph) return result('empty', 'no-glyph');

    var single = String(opts.glyph).length === 1;
    var seg = single ? split(strokes) : { body: strokes, count: 0, side: 1 };
    var bodyBox = boxOf([].concat.apply([], seg.body.map(points)));
    var ctx = context(), k = 120 / Math.max(bodyBox.size, 1);
    ctx.lineWidth = PEN; ctx.lineCap = ctx.lineJoin = 'round';
    seg.body.forEach(function (s) {
      ctx.beginPath();
      s.forEach(function (p, i) {
        var x = SIZE / 2 + (p.x - bodyBox.cx) * k, y = SIZE / 2 + (p.y - bodyBox.cy) * k;
        if (!i) { ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); } else ctx.lineTo(x, y);
      });
      ctx.stroke();
    });
    var drawn = inkOf(ctx), box = boxOf(drawn);
    /* نسخ الرسمة المايلة بتتحسب مرة واحدة وتستخدم مع كل الحروف */
    var variants = ANGLES.map(function (deg) { return normalize(drawn, box, deg); });
    var m = compare(variants, glyph, mode.tol);

    /* هل في حرف/رقم تاني أشبه بوضوح؟ */
    var rival = null, rivalScore = m.score + RIVAL;
    (opts.candidates || []).forEach(function (c) {
      if (c === opts.glyph) return;
      var other = glyphInfo(c, font);
      if (!other) return;
      /* حرف بنقط مختلفة ما ينافسش إلا لو جسمه أشبه بكتير */
      var want = DOTS[c] || 0;
      var sameDots = Math.abs(want) === seg.count && (!want || want * seg.side > 0);
      var s = compare(variants, other, mode.tol).score - (sameDots ? 0 : 0.07);
      if (s > rivalScore) { rival = c; rivalScore = s; }
    });
    var ratio = (box.w / Math.max(1, box.h)) / glyph.aspect;
    var extra = { rival: rival, aspectRatio: +ratio.toFixed(2) };

    if (rival) return result('incorrect', 'looks-like-other', m, extra);
    if (m.precision > 0.8 && m.cover < 0.6) return result('incomplete', 'missing-part', m, extra);
    var thin = glyph.aspect < 0.4 || glyph.aspect > 2.5; /* الألف والشرطة: العرض بيتغير كتير */
    if (!thin && (ratio < 0.5 || ratio > 2)) return result('incorrect', 'proportions', m, extra);
    if (m.score < mode.min) {
      return result(m.score >= mode.min - ALMOST ? 'almost' : 'incorrect', 'low-similarity', m, extra);
    }
    /* المستوى الثاني: عدد النقط ومكانها (فوق/تحت) */
    if (single && FREE_MARKS.indexOf(opts.glyph) < 0) {
      var need = DOTS[opts.glyph] || 0;
      extra.dots = { need: need, found: seg.count * seg.side };
      if (seg.count < Math.abs(need)) return result('almost', 'missing-dots', m, extra);
      if (seg.count > Math.abs(need) || (need && need * seg.side < 0)) {
        return result('almost', 'wrong-dots', m, extra);
      }
    }
    return result('correct', 'ok', m, extra);
  }

  global.UtopiaWriting = { check: check };
})(typeof window !== 'undefined' ? window : globalThis);
