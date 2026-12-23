/* ============================================================
   Utopia — الاحتفال والتشجيع
   تصفيق + هتاف + كونفيتي من الأربع حواف لما الطفل ينجح فعلاً،
   وتنفسة خفيفة واحدة (مش حزينة) لما يغلط.
   الأصوات بتتولّد جوه الصفحة نفسها، مفيش ملفات صوت مطلوبة.
   ============================================================ */
(function (global) {
  var U = global.UTOPIA = global.UTOPIA || {};
  var C = {};

  function report(e) { if (global.UTOPIA_REPORT) { try { global.UTOPIA_REPORT(e, 'celebrate'); } catch (_) {} } }

  /* ---------- محرك الصوت ---------- */
  var ctx = null;
  function actx() {
    if (ctx) {
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      return ctx;
    }
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      return ctx;
    } catch (e) { return null; }
  }

  function noise(ac, secs) {
    var n = Math.max(1, Math.floor(ac.sampleRate * secs));
    var buf = ac.createBuffer(1, n, ac.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var src = ac.createBufferSource();
    src.buffer = buf;
    return src;
  }

  /* تصفيق: أربع تصفقات قصيرة من ضوضاء مفلترة */
  function clap() {
    var ac = actx(); if (!ac) return;
    var t0 = ac.currentTime + 0.02;
    for (var i = 0; i < 4; i++) {
      var at = t0 + i * 0.15 + (Math.random() * 0.03);
      var src = noise(ac, 0.09);
      var bp = ac.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 1100 + Math.random() * 500; bp.Q.value = 1.1;
      var g = ac.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.55, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.085);
      src.connect(bp); bp.connect(g); g.connect(ac.destination);
      src.start(at); src.stop(at + 0.1);
    }
  }

  /* هتاف: ضوضاء دافئة بمهتة، زي جمهور صغير بعيد */
  function cheer() {
    var ac = actx(); if (!ac) return;
    var t0 = ac.currentTime + 0.06;
    var dur = 1.15;
    var src = noise(ac, dur + 0.2);
    var bp = ac.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 950; bp.Q.value = 0.8;
    var lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2200;
    var g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.16, t0 + 0.16);
    g.gain.linearRampToValueAtTime(0.12, t0 + dur - 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    /* مهتة خفيفة تدي إحساس أصوات بشر */
    var lfo = ac.createOscillator();
    lfo.frequency.value = 5.2;
    var lfoGain = ac.createGain();
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(ac.destination);
    src.start(t0); src.stop(t0 + dur);
    lfo.start(t0); lfo.stop(t0 + dur);
  }

  /* تنفسة هادية: نغمة بتنزل بالراحة، مش حزينة ومش حادة */
  function sigh() {
    var ac = actx(); if (!ac) return;
    var t0 = ac.currentTime + 0.02;
    var osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(330, t0);
    osc.frequency.linearRampToValueAtTime(240, t0 + 0.30);
    osc.frequency.linearRampToValueAtTime(196, t0 + 0.55);
    var g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.09, t0 + 0.07);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + 0.65);
    /* نفس خفيف معاها */
    var br = noise(ac, 0.5);
    var bp = ac.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.9;
    var bg = ac.createGain();
    bg.gain.setValueAtTime(0.0001, t0);
    bg.gain.linearRampToValueAtTime(0.035, t0 + 0.09);
    bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
    br.connect(bp); bp.connect(bg); bg.connect(ac.destination);
    br.start(t0); br.stop(t0 + 0.5);
  }

  /* ---------- الكونفيتي ---------- */
  var COLORS = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#c77dff', '#ff9f1c', '#00d4d4'];
  function confetti() {
    try {
      var canvas = document.createElement('canvas');
      canvas.className = 'confetti-layer';
      canvas.width = global.innerWidth;
      canvas.height = global.innerHeight;
      document.body.appendChild(canvas);
      var g2 = canvas.getContext('2d');
      if (!g2) { canvas.remove(); return; }
      var W = canvas.width, H = canvas.height;
      var parts = [];
      var per = 34;
      function push(x, y, vx, vy) {
        parts.push({
          x: x, y: y, vx: vx, vy: vy,
          w: 6 + Math.random() * 7, h: 9 + Math.random() * 9,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.28,
          c: COLORS[Math.floor(Math.random() * COLORS.length)],
          life: 1
        });
      }
      var i;
      for (i = 0; i < per; i++) {
        push(Math.random() * W, -20, (Math.random() - 0.5) * 3.2, 1.6 + Math.random() * 2.4);      /* من فوق */
        push(-20, H * 0.35 + Math.random() * H * 0.6, 2.2 + Math.random() * 3.2, -1.2 - Math.random() * 2.6); /* من الشمال */
        push(W + 20, H * 0.35 + Math.random() * H * 0.6, -2.2 - Math.random() * 3.2, -1.2 - Math.random() * 2.6); /* من اليمين */
        push(Math.random() * W, H + 20, (Math.random() - 0.5) * 2.6, -3.4 - Math.random() * 2.6);   /* من تحت */
      }
      var start = 0;
      function frame(ts) {
        if (!start) start = ts;
        var el = (ts - start) / 1000;
        g2.clearRect(0, 0, W, H);
        var alive = 0;
        for (var k = 0; k < parts.length; k++) {
          var p = parts[k];
          p.vy += 0.055;
          p.vx *= 0.995;
          p.x += p.vx; p.y += p.vy; p.rot += p.vr;
          if (el > 1.5) p.life -= 0.02;
          if (p.life <= 0 || p.y > H + 60) continue;
          alive++;
          g2.save();
          g2.globalAlpha = Math.max(0, p.life);
          g2.translate(p.x, p.y);
          g2.rotate(p.rot);
          g2.fillStyle = p.c;
          g2.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          g2.restore();
        }
        if (alive > 0 && el < 3.2) { global.requestAnimationFrame(frame); }
        else { canvas.remove(); }
      }
      global.requestAnimationFrame(frame);
    } catch (e) { report(e); }
  }

  C.praise = function () {
    try { clap(); cheer(); confetti(); } catch (e) { report(e); }
  };
  C.oops = function () {
    try { sigh(); } catch (e) { report(e); }
  };
  C.confetti = function () { try { confetti(); } catch (e) { report(e); } };
  C.sigh = function () { try { sigh(); } catch (e) { report(e); } };

  U.Celebrate = C;
})(window);
