/* ============================================================
   maze.js — متاهة الدرس
   ------------------------------------------------------------
   المتاهة بتتولد بـ DFS (algorithms.js)، وصلاحيتها بتتأكد بـ BFS،
   وزرار المساعدة بيستخدم A* عشان يوري الطفل الخطوة الجاية بس.

   الاستخدام:
     var maze = UtopiaMaze.mount(container, {
       targetLabel:'ب', distractorLabels:['ت','ج'],
       onWin: fn, onWrongExit: fn, showDebug: true
     });
     maze.destroy();
   ============================================================ */
(function (global) {
  'use strict';

  var Alg = global.UtopiaAlgorithms;

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }

  function shuffle(arr, rng) {
    rng = rng || Math.random;
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function mount(container, opts) {
    opts = opts || {};
    var cfg = (global.UTOPIA_DATA && global.UTOPIA_DATA.config && global.UTOPIA_DATA.config.maze) || { rows: 15, cols: 15 };

    /* ---------- 1) المتاهة: مستوى ثابت لو اتبعت، وإلا المولد ---------- */
    var maze = null, tries = 0;
    if (opts.level && opts.level.grid) {
      maze = opts.level;
    } else {
      do {
        maze = Alg.generateMaze({ rows: cfg.rows, cols: cfg.cols, exits: 3 });
        tries++;
      } while (maze.exits.length < 3 && tries < 40);
    }

    var rows = maze.rows, cols = maze.cols;
    var grid = maze.grid;

    /* ---------- 2) توزيع الأبواب ---------- */
    var exits = assignExits(maze.exits);
    if (!exits) {
      /* احتياط: لو المولد ما جابش ٣ أبواب، ناخد أي فتحات على الحدود */
      exits = assignExits(pickBorderOpenings(grid, rows, cols)) || [];
    }
    var targetExit = null;
    exits.forEach(function (e) { if (e.isTarget) targetExit = e; });

    /* ---------- 2-ب) خلط الأبواب والحروف من جديد ---------- */
    /* لما الطفل يغلط، بنغير مكان الأبواب والحروف اللي عليها،
       فمفيش حرف بيفضل ثابت في مكانه يعرفه الإجابة. */
    function pickBorderOpenings(gr, rws, cls) {
      var out = [];
      for (var c = 0; c < cls; c++) {
        if (gr[0][c] === 0) out.push({ r: 0, c: c, side: 'top' });
        if (gr[rws - 1][c] === 0) out.push({ r: rws - 1, c: c, side: 'bottom' });
      }
      for (var r = 0; r < rws; r++) {
        if (gr[r][0] === 0) out.push({ r: r, c: 0, side: 'left' });
        if (gr[r][cls - 1] === 0) out.push({ r: r, c: cls - 1, side: 'right' });
      }
      return out;
    }

    function assignExits(list) {
      var picked = shuffle(list).slice(0, 3).map(function (e) {
        return { r: e.r, c: e.c, side: e.side, isTarget: false, label: '' };
      });
      if (picked.length < 3) return null;
      targetExit = picked[Math.floor(Math.random() * picked.length)];
      targetExit.isTarget = true;
      targetExit.label = opts.targetLabel || '★';
      var dist = shuffle((opts.distractorLabels || ['•', '•']).slice(0, 2));
      var di = 0;
      picked.forEach(function (e) { if (!e.isTarget) e.label = dist[di++] || '•'; });
      return picked;
    }

    /* ---------- 3) الرسم ---------- */
    var wrap = el('div', 'maze-wrap');
    var gridEl = el('div', 'maze-grid');
    gridEl.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    gridEl.style.gridTemplateRows = 'repeat(' + rows + ', 1fr)';

    var cellEls = [];
    for (var r = 0; r < rows; r++) {
      cellEls.push([]);
      for (var c = 0; c < cols; c++) {
        var cell = el('div', 'maze-cell ' + (grid[r][c] === 1 ? 'wall' : 'open'));
        var ex = null;
        for (var i = 0; i < exits.length; i++) {
          if (exits[i].r === r && exits[i].c === c) { ex = exits[i]; break; }
        }
        if (ex) {
          cell.className = 'maze-cell open exit';
          cell.appendChild(el('span', 'exit-badge', ex.label));
          /* كل الأبواب بنفس الشكل بالظبط: مفيش أي علامة على الباب الصح */
        }
        gridEl.appendChild(cell);
        cellEls[r].push(cell);
      }
    }

    /* بعد الغلط: نغير مكان الأبواب والحروف اللي عليها */
    function reshuffleExits() {
      var all = pickBorderOpenings(grid, rows, cols).filter(function (e) {
        return !(e.r === maze.start.r && e.c === maze.start.c);
      });
      /* الأبواب نفسها لازم تتغير أماكنها، مش بس الحروف اللي عليها */
      var used = {};
      exits.forEach(function (e) { used[e.r + ',' + e.c] = true; });
      var spare = all.filter(function (e) { return !used[e.r + ',' + e.c]; });
      /* لو الممرات على الحواف قليلة، بنفتح أبواب جديدة في الحيطة عشان
         الأبواب نفسها تتغير مكانها، مش الحروف بس */
      if (spare.length < 3) {
        var cands = [];
        var cc, rr;
        for (cc = 0; cc < cols; cc++) {
          if (grid[0][cc] === 1 && grid[1][cc] === 0 && !used['0,' + cc]) cands.push({ r: 0, c: cc, side: 'top' });
          if (grid[rows - 1][cc] === 1 && grid[rows - 2][cc] === 0 && !used[(rows - 1) + ',' + cc]) cands.push({ r: rows - 1, c: cc, side: 'bottom' });
        }
        for (rr = 0; rr < rows; rr++) {
          if (grid[rr][0] === 1 && grid[rr][1] === 0 && !used[rr + ',0']) cands.push({ r: rr, c: 0, side: 'left' });
          if (grid[rr][cols - 1] === 1 && grid[rr][cols - 2] === 0 && !used[rr + ',' + (cols - 1)]) cands.push({ r: rr, c: cols - 1, side: 'right' });
        }
        cands = shuffle(cands);
        while (cands.length && spare.length < 3) {
          var n = cands.pop();
          if (used[n.r + ',' + n.c]) continue;
          grid[n.r][n.c] = 0;
          used[n.r + ',' + n.c] = true;
          var cel = cellEls[n.r] && cellEls[n.r][n.c];
          if (cel) cel.classList.remove('wall');
          spare.push(n);
        }
      }
      var openings = spare.length >= 3 ? spare : all;
      var fresh = assignExits(openings);
      if (!fresh) return;
      exits.forEach(function (e) {
        var cell = cellEls[e.r] && cellEls[e.r][e.c];
        if (!cell) return;
        cell.classList.remove('exit');
        var b = cell.querySelector('.exit-badge');
        if (b) b.parentNode.removeChild(b);
      });
      exits = fresh;
      targetExit = null;
      exits.forEach(function (e) {
        if (e.isTarget) targetExit = e;
        var cell = cellEls[e.r] && cellEls[e.r][e.c];
        if (!cell) return;
        cell.classList.add('exit');

        cell.appendChild(el('span', 'exit-badge', e.label));
      });
    }

    var startEl = el('div', 'maze-start');
    startEl.style.width = (100 / cols) + '%';
    startEl.style.height = (100 / rows) + '%';
    startEl.style.left = (maze.start.c * 100 / cols) + '%';
    startEl.style.top = (maze.start.r * 100 / rows) + '%';
    gridEl.appendChild(startEl);

    var player = el('div', 'maze-player',
      '<svg viewBox="0 0 64 64"><circle cx="32" cy="20" r="12" fill="#ffd98a"/>' +
      '<path d="M12 58c0-11 9-20 20-20s20 9 20 20z" fill="#63e6d2"/>' +
      '<circle cx="27" cy="19" r="2.4" fill="#3a2a1a"/><circle cx="37" cy="19" r="2.4" fill="#3a2a1a"/></svg>');
    player.style.width = (100 / cols) + '%';
    player.style.height = (100 / rows) + '%';

    wrap.appendChild(gridEl);
    wrap.appendChild(player);

    var word = opts.itemWord || 'حرف';
    var note = el('div', 'maze-note', 'وصل لباب ' + word + ' ' + (opts.targetLabel || '') + ' الصح.');
    var hintBtn = el('button', 'btn-ghost', 'مساعدة');
    var bar = el('div', 'maze-bar');
    bar.appendChild(hintBtn);
    bar.appendChild(note);

    var dpad = el('div', 'dpad');
    var dirs = [
      { k: 'up', d: [-1, 0], t: '▲' },
      { k: 'left', d: [0, -1], t: '◀' },
      { k: 'down', d: [1, 0], t: '▼' },
      { k: 'right', d: [0, 1], t: '▶' }
    ];
    var dpadBtns = {};
    dirs.forEach(function (d) {
      var b = el('button', 'dpad-btn ' + d.k, d.t);
      b.addEventListener('click', function () { move(d.d[0], d.d[1]); });
      dpad.appendChild(b);
      dpadBtns[d.k] = b;
    });

    container.appendChild(wrap);
    container.appendChild(bar);
    container.appendChild(dpad);

    /* ---------- 4) لوحة المقارنة (للمعلم / التقرير) ---------- */
    var algPanel = null;
    if (opts.showDebug) {
      algPanel = buildAlgPanel(grid, maze.start, targetExit);
      container.appendChild(algPanel);
    }

    /* ---------- 5) الحركة ---------- */
    var pos = { r: maze.start.r, c: maze.start.c };
    var locked = false;
    var steps = 0, hints = 0;

    function place() {
      player.style.left = (pos.c * 100 / cols) + '%';
      player.style.top = (pos.r * 100 / rows) + '%';
    }
    place();

    function move(dr, dc) {
      if (locked) return;
      var nr = pos.r + dr, nc = pos.c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return;
      if (grid[nr][nc] === 1) { bump(dr, dc); return; }
      pos.r = nr; pos.c = nc;
      steps++;
      place();
      clearHintCells();

      var hit = null;
      for (var i = 0; i < exits.length; i++) {
        if (exits[i].r === pos.r && exits[i].c === pos.c) { hit = exits[i]; break; }
      }
      if (!hit) return;

      if (hit.isTarget) {
        locked = true;
        player.style.filter = 'drop-shadow(0 0 16px #7ee081)';
        if (opts.onWin) opts.onWin({ steps: steps, hints: hints });
      } else {
        locked = true;
        if (global.UtopiaAudio) global.UtopiaAudio.play('sfx.monster.growl');
        if (opts.onWrongExit) opts.onWrongExit();
        note.textContent = 'ده مش الباب الصح — الأبواب هتتغير، دور تاني.';
        setTimeout(function () {
          reshuffleExits();
          pos.r = maze.start.r; pos.c = maze.start.c;
          place();
          locked = false;
          note.textContent = 'وصل لباب ' + word + ' ' + (opts.targetLabel || '') + ' الصح.';
        }, 800);
      }
    }

    function bump(dr, dc) {
      var d = dr === -1 ? 'up' : dr === 1 ? 'down' : dc === -1 ? 'left' : 'right';
      var b = dpadBtns[d];
      if (b) { b.style.background = 'rgba(255,107,107,.4)'; setTimeout(function () { b.style.background = ''; }, 180); }
    }

    /* ---------- 6) المساعدة بـ A* ---------- */
    var hintCells = [];
    function clearHintCells() {
      hintCells.forEach(function (n) { n.classList.remove('hint-path'); });
      hintCells = [];
    }
    function showHint() {
      if (locked) return;
      var res = Alg.astar(grid, { r: pos.r, c: pos.c }, { r: targetExit.r, c: targetExit.c });
      if (!res.found || !res.path || res.path.length < 2) {
        note.textContent = 'مش لاقي طريق، جرب خطوة تانية.';
        return;
      }
      hints++;
      clearHintCells();
      var next = res.path[1];
      var cell = cellEls[next.r][next.c];
      cell.classList.add('hint-path');
      hintCells.push(cell);
      var dirTxt = next.r < pos.r ? 'فوق' : next.r > pos.r ? 'تحت' : next.c < pos.c ? 'شمال' : 'يمين';
      note.textContent = 'الخطوة الجاية: ' + dirTxt + ' — الطريق كله ' + (res.path.length - 1) + ' خطوة (A*).';
      setTimeout(clearHintCells, 2600);
    }
    hintBtn.addEventListener('click', showHint);

    /* ---------- 7) كيبورد و لمس ---------- */
    function onKey(e) {
      var k = e.key;
      if (k === 'ArrowUp' || k === 'w') { e.preventDefault(); move(-1, 0); }
      else if (k === 'ArrowDown' || k === 's') { e.preventDefault(); move(1, 0); }
      else if (k === 'ArrowLeft' || k === 'a') { e.preventDefault(); move(0, -1); }
      else if (k === 'ArrowRight' || k === 'd') { e.preventDefault(); move(0, 1); }
    }
    document.addEventListener('keydown', onKey);

    var touchStart = null;
    function onTouchStart(e) {
      var t = e.touches ? e.touches[0] : e;
      touchStart = { x: t.clientX, y: t.clientY };
    }
    function onTouchEnd(e) {
      if (!touchStart) return;
      var t = (e.changedTouches && e.changedTouches[0]) || e;
      var dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) move(0, dx > 0 ? 1 : -1);
      else move(dy > 0 ? 1 : -1, 0);
    }
    wrap.addEventListener('touchstart', onTouchStart, { passive: true });
    wrap.addEventListener('touchend', onTouchEnd, { passive: true });

    return {
      destroy: function () {
        document.removeEventListener('keydown', onKey);
      },
      showHint: showHint,
      reshuffleExits: reshuffleExits,
      exitLabels: function () {
        return exits.map(function (e) { return { r: e.r, c: e.c, label: e.label, target: !!e.isTarget }; });
      },
      stats: function () { return { steps: steps, hints: hints, rows: rows, cols: cols, exits: exits }; }
    };
  }

  /* لوحة بتقارن BFS و A* و DFS على نفس المتاهة (للتقرير) */
  function buildAlgPanel(grid, start, goal) {
    var rows = Alg.compareSearchAlgorithms(grid, start, goal);
    var html = '<div style="margin-bottom:4px;color:#63e6d2;font-weight:700">مقارنة الخوارزميات على نفس المتاهة</div>' +
      '<table><tr><th>الخوارزمية</th><th>لقى الطريق</th><th>طول الطريق</th><th>خلايا اتزارت</th><th>مللي ثانية</th></tr>';
    rows.forEach(function (r) {
      html += '<tr><td>' + r.name + '</td><td>' + (r.found ? 'أيوه' : 'لأ') + '</td><td>' +
        (r.pathLength === null ? '—' : r.pathLength) + '</td><td>' + r.visited + '</td><td>' +
        r.ms.toFixed(2) + '</td></tr>';
    });
    html += '</table><div style="margin-top:4px;opacity:.8">BFS و A* بيضمنوا أقصر طريق، DFS مش بيضمن.</div>';
    var panel = el('div', 'alg-panel', html);
    return panel;
  }

  global.UtopiaMaze = { mount: mount };
})(typeof window !== 'undefined' ? window : globalThis);
