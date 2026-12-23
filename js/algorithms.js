/* ============================================================
   algorithms.js — الخوارزميات الثلاثة (BFS / A* / DFS)
   ------------------------------------------------------------
   كل الدوال هنا نقيّة (pure): بتاخد شبكة وبترجّع نتيجة،
   ومفيش أي لمسة على الـ DOM. عشان كده نقدر نختبرها في Node
   (tests/algorithms.test.js) ونستخدمها في اللعبة زي ما هي.

   تمثيل الشبكة: مصفوفة صفوف × أعمدة، القيمة 1 = حيطة، 0 = ممر.
   الخلية {r, c} (صف، عمود).
   ============================================================ */
(function (global) {
  'use strict';

  /* الاتجاهات الأربعة: فوق، تحت، شمال، يمين */
  var DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  function key(r, c) { return r + ',' + c; }
  function inBounds(grid, r, c) {
    return r >= 0 && r < grid.length && c >= 0 && c < grid[0].length;
  }
  function isOpen(grid, r, c) { return inBounds(grid, r, c) && grid[r][c] === 0; }

  function reconstruct(prev, startKey, goalKey) {
    var path = [];
    var k = goalKey;
    while (k !== undefined) {
      var parts = k.split(',');
      path.push({ r: parseInt(parts[0], 10), c: parseInt(parts[1], 10) });
      if (k === startKey) break;
      k = prev.get(k);
    }
    return path.reverse();
  }

  /* ============================================================
     1) BFS — البحث بالعرض (Breadth-First Search)
     ------------------------------------------------------------
     بيوصل لأقصر طريق في متاهة كل خطواتها بنفس التكلفة (كل خطوة = 1).
     بنستخدمه في مكانين:
       أ) التأكد إن كل الأبواب التلاتة ممكن الوصول لها من البداية،
          وحساب المسافة من البداية لكل باب (اختبار صلاحية المتاهة).
       ب) كمرجع للمقارنة مع A* في التقرير.
     التعقيد: O(V + E) — كل خلية بتتزار مرة واحدة.
     ============================================================ */
  function bfs(grid, start, goalTest) {
    var t0 = now();
    var startKey = key(start.r, start.c);
    var dist = new Map();
    var prev = new Map();
    var queue = [start];
    var head = 0;
    var visited = 0;
    var foundKey = null;

    dist.set(startKey, 0);

    while (head < queue.length) {
      var cur = queue[head++];
      visited++;
      var curKey = key(cur.r, cur.c);

      if (goalTest && goalTest(cur.r, cur.c)) { foundKey = curKey; break; }

      for (var i = 0; i < DIRS.length; i++) {
        var nr = cur.r + DIRS[i][0];
        var nc = cur.c + DIRS[i][1];
        if (!isOpen(grid, nr, nc)) continue;
        var nk = key(nr, nc);
        if (dist.has(nk)) continue;
        dist.set(nk, dist.get(curKey) + 1);
        prev.set(nk, curKey);
        queue.push({ r: nr, c: nc });
      }
    }

    return {
      name: 'BFS',
      found: foundKey !== null,
      path: foundKey !== null ? reconstruct(prev, startKey, foundKey) : null,
      distances: dist,
      visited: visited,
      ms: now() - t0
    };
  }

  /* كل المسافات من نقطة البداية (من غير هدف) — بنستخدمها للتحقق من المتاهة */
  function bfsDistances(grid, start) {
    return bfs(grid, start, null).distances;
  }

  /* ============================================================
     2) A* — البحث الموجّه (A-star) بهيوريستيك مانهاتن
     ------------------------------------------------------------
     f(n) = g(n) + h(n)
       g = التكلفة الحقيقية من البداية للخلية
       h = تقدير مسافة مانهاتن |r - gr| + |c - gc| (تقدير مقبول
           لأنه مش أكبر من المسافة الحقيقية في شبكة ٤ اتجاهات)
     بنستخدمه في زرار "مساعدة" في المتاهة: بيحسب الطريق الكامل
     للباب الصح، واللعبة بتوري أول خطوة بس للطفل.
     ============================================================ */
  function manhattan(r1, c1, r2, c2) { return Math.abs(r1 - r2) + Math.abs(c1 - c2); }

  /* كومة صغيرة (Min-Heap) عشان نختار أقل f بسرعة */
  function MinHeap() { this.a = []; }
  MinHeap.prototype.push = function (node) {
    var a = this.a; a.push(node);
    var i = a.length - 1;
    while (i > 0) {
      var p = (i - 1) >> 1;
      if (a[p].f <= a[i].f) break;
      var t = a[p]; a[p] = a[i]; a[i] = t; i = p;
    }
  };
  MinHeap.prototype.pop = function () {
    var a = this.a;
    if (!a.length) return null;
    var top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      var i = 0;
      for (;;) {
        var l = 2 * i + 1, r = l + 1, s = i;
        if (l < a.length && a[l].f < a[s].f) s = l;
        if (r < a.length && a[r].f < a[s].f) s = r;
        if (s === i) break;
        var t = a[s]; a[s] = a[i]; a[i] = t; i = s;
      }
    }
    return top;
  };
  MinHeap.prototype.size = function () { return this.a.length; };

  function astar(grid, start, goal) {
    var t0 = now();
    var startKey = key(start.r, start.c);
    var goalKey = key(goal.r, goal.c);
    var open = new MinHeap();
    var gScore = new Map([[startKey, 0]]);
    var prev = new Map();
    var closed = new Set();
    var visited = 0;

    open.push({ r: start.r, c: start.c, f: manhattan(start.r, start.c, goal.r, goal.c) });

    while (open.size()) {
      var cur = open.pop();
      var curKey = key(cur.r, cur.c);
      if (closed.has(curKey)) continue;
      closed.add(curKey);
      visited++;

      if (curKey === goalKey) {
        return {
          name: 'A*',
          found: true,
          path: reconstruct(prev, startKey, goalKey),
          visited: visited,
          ms: now() - t0
        };
      }

      var g = gScore.get(curKey);
      for (var i = 0; i < DIRS.length; i++) {
        var nr = cur.r + DIRS[i][0];
        var nc = cur.c + DIRS[i][1];
        if (!isOpen(grid, nr, nc)) continue;
        var nk = key(nr, nc);
        var tentative = g + 1;
        if (gScore.has(nk) && tentative >= gScore.get(nk)) continue;
        gScore.set(nk, tentative);
        prev.set(nk, curKey);
        open.push({ r: nr, c: nc, f: tentative + manhattan(nr, nc, goal.r, goal.c) });
      }
    }

    return { name: 'A*', found: false, path: null, visited: visited, ms: now() - t0 };
  }

  /* ============================================================
     3) DFS — البحث بالعمق (Depth-First Search)
     ------------------------------------------------------------
     استخدامين هنا:
       أ) توليد المتاهة: الحفر بالرجوع (recursive backtracker) — كل
          خلية بتحفر طريق لخليتها المجاورة، والرجوع لما نقفل.
          الناتج متاهة "كاملة" (perfect maze): كل الخلايا موصولة
          وبممر واحد بس بين أي خليتين.
       ب) بحث بالعمق عن الباب كمرجع للمقارنة في التقرير (مش
          بيضمن أقصر طريق).
     ============================================================ */
  function carveMazeDFS(rows, cols, rng) {
    rng = rng || Math.random;
    var grid = [];
    for (var r = 0; r < rows; r++) {
      var row = [];
      for (var c = 0; c < cols; c++) row.push(1);
      grid.push(row);
    }

    grid[1][1] = 0;
    var stack = [{ r: 1, c: 1 }];

    while (stack.length) {
      var cur = stack[stack.length - 1];
      var candidates = [];
      for (var i = 0; i < DIRS.length; i++) {
        var nr = cur.r + DIRS[i][0] * 2;
        var nc = cur.c + DIRS[i][1] * 2;
        if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && grid[nr][nc] === 1) {
          candidates.push({
            r: nr, c: nc,
            wr: cur.r + DIRS[i][0],
            wc: cur.c + DIRS[i][1]
          });
        }
      }
      if (!candidates.length) { stack.pop(); continue; }
      var pick = candidates[Math.floor(rng() * candidates.length)];
      grid[pick.wr][pick.wc] = 0;
      grid[pick.r][pick.c] = 0;
      stack.push({ r: pick.r, c: pick.c });
    }
    return grid;
  }

  function dfsSearch(grid, start, goal) {
    var t0 = now();
    var startKey = key(start.r, start.c);
    var goalKey = key(goal.r, goal.c);
    var stack = [start];
    var seen = new Set([startKey]);
    var prev = new Map();
    var visited = 0;

    while (stack.length) {
      var cur = stack.pop();
      visited++;
      var curKey = key(cur.r, cur.c);
      if (curKey === goalKey) {
        return {
          name: 'DFS',
          found: true,
          path: reconstruct(prev, startKey, goalKey),
          visited: visited,
          ms: now() - t0
        };
      }
      for (var i = 0; i < DIRS.length; i++) {
        var nr = cur.r + DIRS[i][0];
        var nc = cur.c + DIRS[i][1];
        if (!isOpen(grid, nr, nc)) continue;
        var nk = key(nr, nc);
        if (seen.has(nk)) continue;
        seen.add(nk);
        prev.set(nk, curKey);
        stack.push({ r: nr, c: nc });
      }
    }
    return { name: 'DFS', found: false, path: null, visited: visited, ms: now() - t0 };
  }

  /* ============================================================
     4) توليد متاهة كاملة بثلاث أبواب (BFS بيتحقق من الصلاحية)
     ------------------------------------------------------------
     الخطوات:
       1. نحفر المتاهة بـ DFS.
       2. نختار ٣ خلايا على الحرف الخارجي، متباعدة، ونفتح منها
          ممر لجوّه لحد ما توصل لممر موجود.
       3. BFS من البداية: لازم كل باب يكون "متوصل" وله مسافة.
          لو باب مش متوصل، بنشيله ونجيب غيره — مفيش باب وهمي.
     النتيجة: { grid, start, exits:[{r,c,side,distance}], distances }
     ============================================================ */
  function generateMaze(options) {
    options = options || {};
    var rows = options.rows || 15;
    var cols = options.cols || 15;
    if (rows % 2 === 0) rows++;
    if (cols % 2 === 0) cols++;
    var rng = options.rng || Math.random;
    var wanted = options.exits || 3;

    var grid = carveMazeDFS(rows, cols, rng);
    var start = { r: 1, c: 1 };

    var boundary = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var onEdge = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
        if (!onEdge) continue;
        var corner = (r === 0 || r === rows - 1) && (c === 0 || c === cols - 1);
        if (corner) continue;
        boundary.push({ r: r, c: c });
      }
    }
    shuffle(boundary, rng);

    var exits = [];
    for (var i = 0; i < boundary.length && exits.length < wanted; i++) {
      var b = boundary[i];
      var farEnough = true;
      for (var j = 0; j < exits.length; j++) {
        if (manhattan(b.r, b.c, exits[j].r, exits[j].c) < 4) { farEnough = false; break; }
      }
      if (!farEnough) continue;
      carveExitCorridor(grid, b);
      exits.push({ r: b.r, c: b.c, side: sideOf(b, rows, cols) });
    }

    /* لو التباعد منعنا من ٣ أبواب، نكمّل بأقرب خلايا على الحرف */
    if (exits.length < wanted) {
      for (var k = 0; k < boundary.length && exits.length < wanted; k++) {
        var bb = boundary[k];
        var already = false;
        for (var m = 0; m < exits.length; m++) {
          if (exits[m].r === bb.r && exits[m].c === bb.c) { already = true; break; }
        }
        if (already) continue;
        carveExitCorridor(grid, bb);
        exits.push({ r: bb.r, c: bb.c, side: sideOf(bb, rows, cols) });
      }
    }

    /* التحقق بـ BFS */
    var distances = bfsDistances(grid, start);
    exits = exits.filter(function (e) {
      var d = distances.get(key(e.r, e.c));
      e.distance = d === undefined ? Infinity : d;
      return d !== undefined;
    });

    return {
      grid: grid,
      rows: rows,
      cols: cols,
      start: start,
      exits: exits,
      distances: distances,
      /* كل خلية ممكن الوصول لها من البداية — للتأكد في الاختبارات */
      reachableCount: distances.size
    };
  }

  function carveExitCorridor(grid, b) {
    var rows = grid.length, cols = grid[0].length;
    var dr = b.r === 0 ? 1 : (b.r === rows - 1 ? -1 : 0);
    var dc = b.c === 0 ? 1 : (b.c === cols - 1 ? -1 : 0);
    var r = b.r, c = b.c, guard = 0;
    while (guard++ < Math.max(rows, cols)) {
      grid[r][c] = 0;
      var nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) break;
      if (grid[nr][nc] === 0) break;   /* وصلنا لممر موجود */
      r = nr; c = nc;
    }
  }

  function sideOf(b, rows, cols) {
    if (b.r === 0) return 'top';
    if (b.r === rows - 1) return 'bottom';
    if (b.c === 0) return 'left';
    return 'right';
  }

  function shuffle(arr, rng) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ============================================================
     5) مقارنة الخوارزميات — لصفحة التقرير/الملخّص
     ============================================================ */
  function compareSearchAlgorithms(grid, start, goal) {
    var goalTest = function (r, c) { return r === goal.r && c === goal.c; };
    var b = bfs(grid, start, goalTest);
    var a = astar(grid, start, goal);
    var d = dfsSearch(grid, start, goal);

    return [b, a, d].map(function (res) {
      return {
        name: res.name,
        found: res.found,
        pathLength: res.path ? res.path.length - 1 : null,
        visited: res.visited,
        ms: res.ms,
        shortest: res.name !== 'DFS'
      };
    });
  }

  function now() {
    if (typeof performance !== 'undefined' && performance.now) return performance.now();
    return Date.now();
  }

  var API = {
    DIRS: DIRS,
    key: key,
    bfs: bfs,
    bfsDistances: bfsDistances,
    astar: astar,
    manhattan: manhattan,
    carveMazeDFS: carveMazeDFS,
    dfsSearch: dfsSearch,
    generateMaze: generateMaze,
    compareSearchAlgorithms: compareSearchAlgorithms
  };

  global.UtopiaAlgorithms = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
