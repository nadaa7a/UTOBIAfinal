/* ============================================================
   tests/algorithms.test.js — اختبارات الخوارزميات (Node)
   التشغيل:  node tests/algorithms.test.js
   ============================================================ */
'use strict';

const assert = require('assert');
const Alg = require('../js/algorithms.js');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ✅ ' + name);
  } catch (e) {
    console.log('  ❌ ' + name + '\n     ' + e.message);
    process.exitCode = 1;
  }
}

/* ---------- أدوات ---------- */
function openCells(grid) {
  let n = 0;
  for (const row of grid) for (const v of row) if (v === 0) n++;
  return n;
}
function boundaryOpen(grid) {
  const rows = grid.length, cols = grid[0].length;
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r === 0 || r === rows - 1 || c === 0 || c === cols - 1) && grid[r][c] === 0) n++;
    }
  }
  return n;
}
function simpleGrid() {
  /* 5×5 مفتوحة كلها ما عدا حيطة في النص */
  const g = [];
  for (let r = 0; r < 5; r++) {
    const row = [];
    for (let c = 0; c < 5; c++) row.push(0);
    g.push(row);
  }
  g[2][2] = 1;
  return g;
}

console.log('\n— الحفر بـ DFS —');

test('المتاهة كلها محاطة بحيطة من برّه', () => {
  const g = Alg.carveMazeDFS(15, 15);
  assert.strictEqual(boundaryOpen(g), 0, 'لازم مفيش فتحة على الحرف قبل ما نعمل الأبواب');
});

test('كل الخلايا المفتوحة متوصلة ببعض (BFS)', () => {
  const g = Alg.carveMazeDFS(15, 15);
  const dist = Alg.bfsDistances(g, { r: 1, c: 1 });
  assert.strictEqual(dist.size, openCells(g), 'عدد الخلايا اللي BFS وصلها لازم يساوي عدد الممرات');
});

test('الخلايا الفردية كلها مفتوحة (متاهة كاملة)', () => {
  const rows = 15, cols = 15;
  const g = Alg.carveMazeDFS(rows, cols);
  for (let r = 1; r < rows; r += 2) {
    for (let c = 1; c < cols; c += 2) {
      assert.strictEqual(g[r][c], 0, `الخلية ${r},${c} لازم تكون ممر`);
    }
  }
});

console.log('\n— توليد متاهة بثلاث أبواب —');

test('بالظبط ٣ أبواب وكلهم متوصلين', () => {
  for (let i = 0; i < 50; i++) {
    const m = Alg.generateMaze({ rows: 15, cols: 15, exits: 3 });
    assert.strictEqual(m.exits.length, 3, 'لازم ٣ أبواب');
    assert.strictEqual(boundaryOpen(m.grid), 3, 'مفيش فتحات زيادة على الحرف');
    for (const e of m.exits) {
      assert.ok(Number.isFinite(e.distance), 'كل باب لازم يكون له مسافة من البداية');
      assert.ok(e.distance > 0, 'الباب مش هو البداية');
    }
  }
});

test('الباب الصح بعيد عن البداية بمسافة معقولة', () => {
  const m = Alg.generateMaze({ rows: 15, cols: 15, exits: 3 });
  const maxDist = Math.max(...m.exits.map((e) => e.distance));
  assert.ok(maxDist > 6, 'الباب لازم يبقى بعيد شوية، طلع ' + maxDist);
});

console.log('\n— BFS و A* و DFS —');

test('BFS بيلاقي أقصر طريق', () => {
  const g = simpleGrid();
  const res = Alg.bfs(g, { r: 0, c: 0 }, (r, c) => r === 4 && c === 4);
  assert.ok(res.found);
  assert.strictEqual(res.path.length - 1, 8, 'أقصر طريق في 5×5 = 8 خطوات');
});

test('A* بيلاقي نفس طول أقصر طريق بتاع BFS', () => {
  for (let i = 0; i < 20; i++) {
    const m = Alg.generateMaze({ rows: 15, cols: 15, exits: 3 });
    const goal = m.exits[0];
    const b = Alg.bfs(m.grid, m.start, (r, c) => r === goal.r && c === goal.c);
    const a = Alg.astar(m.grid, m.start, { r: goal.r, c: goal.c });
    assert.ok(a.found);
    assert.strictEqual(a.path.length, b.path.length, 'A* لازم يطلع نفس طول أقصر طريق');
  }
});

test('A* بيزار خلايا أقل من BFS في المتوسط', () => {
  let visitedB = 0, visitedA = 0;
  for (let i = 0; i < 30; i++) {
    const m = Alg.generateMaze({ rows: 15, cols: 15, exits: 3 });
    const goal = m.exits[0];
    visitedB += Alg.bfs(m.grid, m.start, (r, c) => r === goal.r && c === goal.c).visited;
    visitedA += Alg.astar(m.grid, m.start, { r: goal.r, c: goal.c }).visited;
  }
  console.log('     متوسط الخلايا: BFS=' + (visitedB / 30).toFixed(1) + '  A*=' + (visitedA / 30).toFixed(1));
  assert.ok(visitedA < visitedB, 'A* المفروض يبقى أكفأ في الاستكشاف');
});

test('DFS بيلاقي طريق (مش مضمون يكون الأقصر)', () => {
  const m = Alg.generateMaze({ rows: 15, cols: 15, exits: 3 });
  const goal = m.exits[0];
  const d = Alg.dfsSearch(m.grid, m.start, { r: goal.r, c: goal.c });
  assert.ok(d.found, 'DFS لازم يوصل للباب في متاهة كاملة');
  assert.ok(d.path.length - 1 >= 1);
});

test('مقارنة الخوارزميات بترجّع ٣ صفوف', () => {
  const m = Alg.generateMaze({ rows: 15, cols: 15, exits: 3 });
  const rows = Alg.compareSearchAlgorithms(m.grid, m.start, { r: m.exits[0].r, c: m.exits[0].c });
  assert.strictEqual(rows.length, 3);
  assert.deepStrictEqual(rows.map((r) => r.name), ['BFS', 'A*', 'DFS']);
  rows.forEach((r) => assert.ok(r.found && r.pathLength !== null));
});

test('A* بيمشي على خلايا مفتوحة بس', () => {
  const m = Alg.generateMaze({ rows: 15, cols: 15, exits: 3 });
  const goal = m.exits[1];
  const a = Alg.astar(m.grid, m.start, { r: goal.r, c: goal.c });
  a.path.forEach((step) => assert.strictEqual(m.grid[step.r][step.c], 0, 'الطريق ما يعديش على حيطة'));
});

console.log('\n— ١٠٠ متاهة عشوائية —');
test('كل المتاهات سليمة', () => {
  for (let i = 0; i < 100; i++) {
    const m = Alg.generateMaze({ rows: 15, cols: 15, exits: 3 });
    assert.strictEqual(m.exits.length, 3);
    assert.strictEqual(m.grid[m.start.r][m.start.c], 0);
    assert.ok(m.reachableCount > 40, 'المتاهة كبيرة كفاية');
  }
});

console.log('\n' + (process.exitCode ? '❌ فيه اختبارات فشلت' : '✅ كل الاختبارات نجحت (' + passed + ')') + '\n');
