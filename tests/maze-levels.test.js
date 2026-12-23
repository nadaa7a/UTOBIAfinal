/* اختبارات المراحل الثابتة للمتاهة: عشر مراحل، ٣ أبواب، كلهم متوصلين */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'algorithms.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'maze-levels.js'), 'utf8'), ctx);
const A = ctx.UtopiaAlgorithms;
const L = ctx.UtopiaMazeLevels;

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; console.log('  ✅ ' + name); }
  else { fail++; console.log('  ❌ ' + name + (extra ? ' — ' + extra : '')); }
}

t('فيه ١٠ مراحل', L.length === 10, L.length);
t('المراحل بتكبر بالترتيب', L.every((lv, i) => i === 0 || lv.rows >= L[i - 1].rows), L.map(l => l.rows).join(','));
t('كل مرحلة ٣ أبواب', L.every(lv => lv.exits.length === 3), L.map(lv => lv.exits.length).join(','));
t('البداية مفتوحة في كل مرحلة', L.every(lv => lv.grid[lv.start.r][lv.start.c] === 0));
t('كل باب متوصل بالبداية (مسافات BFS)', L.every(lv => {
  const dist = A.bfsDistances(lv.grid, lv.start);
  return lv.exits.every(e => {
    const d = dist.get(A.key(e.r, e.c));
    return typeof d === 'number' && isFinite(d);
  });
}), 'reachability');
t('A* بيلاقي طريق لكل باب في كل مرحلة', L.every(lv => lv.exits.every(e => {
  const a = A.astar(lv.grid, lv.start, { r: e.r, c: e.c });
  return a.found && a.path && a.path.length >= 1;
})));
t('مفيش بابين في نفس المكان', L.every(lv => new Set(lv.exits.map(e => e.r + ',' + e.c)).size === 3));
t('المعرّفات م1..م10', L.map(l => l.id).join(',') === 'm1,m2,m3,m4,m5,m6,m7,m8,m9,m10');
t('المولّد لسه شغّال (متاهة عشوائية)', (() => {
  const m = A.generateMaze({ rows: 15, cols: 15, exits: 3 });
  return m && m.exits.length === 3;
})());

console.log(`\n${fail ? '❌ فشل ' + fail : '✅ كله نجح'} — نجح ${pass}، فشل ${fail}\n`);
if (fail) process.exitCode = 1;
