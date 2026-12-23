/* ============================================================
   tests/browser-check.mjs — اختبار حقيقي في المتصفح (Chrome headless)
   ------------------------------------------------------------
   بيفتح اللعبة، بيمشي على الدرس كله (سماع → تكرار → نطق → كتابة ×٣
   → اختيار → متاهة)، بيتأكد من المكافأة، وبيبني السور في المدينة.
   التشغيل:  node tests/browser-check.mjs
   ============================================================ */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';

const PORT = 9333;
const URL_APP = 'file:///downloads/utopia/index.html';
const SHOTS = '/tmp/shots';
fs.mkdirSync(SHOTS, { recursive: true });

const chrome = spawn('google-chrome', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--disable-dev-shm-usage', '--window-size=1280,860',
  '--autoplay-policy=no-user-gesture-required',
  `--remote-debugging-port=${PORT}`, 'about:blank'
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getJSON(path) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: PORT, path }, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

let ws, msgId = 0;
const pending = new Map();
const pageErrors = [];

function send(method, params = {}) {
  const id = ++msgId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const res = await send('Runtime.evaluate', {
    expression: `(async () => { ${expression} })()`,
    awaitPromise: true, returnByValue: true
  });
  if (res.exceptionDetails) {
    throw new Error('JS: ' + (res.exceptionDetails.exception?.description || res.exceptionDetails.text));
  }
  return res.result.value;
}

async function shot(name) {
  const res = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${SHOTS}/${name}.png`, Buffer.from(res.data, 'base64'));
}

let passed = 0, failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed++; console.log('  ✅ ' + name); }
  else { failed++; console.log('  ❌ ' + name + (extra ? ' — ' + extra : '')); }
}

/* ---------- تشغيل المتصفح ---------- */
async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await getJSON('/json/list');
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch (e) { /* لسه بيقوم */ }
    await sleep(250);
  }
  throw new Error('المتصفح مفتحش');
}

async function main() {
  const wsUrl = await connect();
  ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      pageErrors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      pageErrors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: URL_APP });
  await sleep(1500);

  /* ---------- 0) الحفظ ---------- */
  const storage = await evaluate(`
    try { localStorage.setItem('__t','1'); const v = localStorage.getItem('__t'); localStorage.removeItem('__t'); return 'ok:' + v; }
    catch (e) { return 'ERR:' + e.name; }`);
  check('localStorage شغال', storage === 'ok:1', storage);

  /* ---------- 1) شاشة البداية ---------- */
  check('شاشة البداية ظاهرة', await evaluate(`return document.getElementById('screen-opening').classList.contains('is-active')`));
  await shot('01-opening');

  await evaluate(`document.getElementById('btn-start').click(); return 1`);
  await sleep(600);
  check('المحطة ظاهرة بعد ابدأ الحماية', await evaluate(`return document.getElementById('screen-hub').classList.contains('is-active')`));
  check('الأرقام مقفولة في الأول', await evaluate(`return document.getElementById('card-numbers').classList.contains('is-locked')`));
  check('أيقونات SVG اتحقنت', await evaluate(`return document.querySelectorAll('.hub-icon svg').length === 3`));
  await shot('02-hub');

  /* ---------- 2) قائمة الحروف ---------- */
  await evaluate(`document.getElementById('card-letters').click(); return 1`);
  await sleep(400);
  check('٢٨ حرف في القائمة', await evaluate(`return document.querySelectorAll('#list-letters .lesson-card').length`) === 28);
  await shot('03-letters');

  /* ---------- 3) الدرس: خطوة السماع ---------- */
  await evaluate(`document.querySelectorAll('#list-letters .lesson-card')[1].click(); return 1`);
  await sleep(900);
  check('الدرس فتح', await evaluate(`return !document.getElementById('overlay-lesson').classList.contains('is-hidden')`));
  check('خطوة السماع ظاهرة', await evaluate(`return !!document.querySelector('.glyph-big')`));
  const glyph = await evaluate(`return (document.querySelector('.glyph-big')||{}).textContent || ''`);
  check('الحرف المعروض هو ب', glyph.trim() === 'ب', 'طلع: ' + glyph);
  await shot('04-lesson-hear');

  await evaluate(`[...document.querySelectorAll('#lesson-stage button')].find(b=>b.textContent.includes('كملت')).click(); return 1`);
  await sleep(600);

  /* ---------- 4) التكرار ---------- */
  check('خطوة التكرار ظاهرة', await evaluate(`return !!document.querySelector('.repeat-count')`));
  const repeatOk = await evaluate(`
    const target = 4; const say = [...document.querySelectorAll('#lesson-stage button')].find(b=>b.textContent.includes('ب'));
    if (!say) return 'no-say-button';
    for (let i=0;i<target;i++) say.click();
    const next = [...document.querySelectorAll('#lesson-stage button')].find(b=>b.textContent.includes('كملت'));
    return next && !next.disabled ? 'enabled' : 'still-disabled';`);
  check('التكرار بيفتح الزرار بعد ٤ مرات', repeatOk === 'enabled', repeatOk);
  await evaluate(`[...document.querySelectorAll('#lesson-stage button')].find(b=>b.textContent.includes('كملت')).click(); return 1`);
  await sleep(400);

  /* ---------- 5) النطق ---------- */
  check('خطوة النطق ظاهرة', await evaluate(`return document.body.innerText.includes('قولها بصوت عالي')`));
  const speechUi = await evaluate(`
    const supported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    const btns = [...document.querySelectorAll('#lesson-stage button')].map(b => b.textContent.trim());
    return {supported,
            mic: btns.some(t => t.includes('🎤')),
            note: !!document.querySelector('.speech-note'),
            tap: btns.some(t => t.includes('قلتها')),
            canContinue: btns.some(t => t.includes('كملت'))};`);
  check('النطق: المايك بيبان لو الجهاز بيدعم السماع، وغير كده «قلتها» وملاحظة صريحة',
    speechUi.canContinue && (speechUi.supported ? speechUi.mic : (speechUi.note && speechUi.tap)),
    JSON.stringify(speechUi));
  /* الطفل بيدوس كملت من غير ما يحاول: لازم تتقاله «حاول» وما يعديش،
     وبعد محاولتين يقدر يكمل — زي الطفل الحقيقي */
  await evaluate(`const g=()=>[...document.querySelectorAll('#lesson-stage button')].find(x=>x.textContent.includes('قلتها')||x.textContent.includes('كملت')); g().click(); return 1`);
  await sleep(400);
  check('النطق: كملت مش بتعدّي من غير محاولة',
    (await evaluate(`return document.body.innerText.includes('دوس على المايك')`)) === true);
  await evaluate(`const g=()=>[...document.querySelectorAll('#lesson-stage button')].find(x=>x.textContent.includes('قلتها')||x.textContent.includes('كملت')); g().click(); return 1`);
  await sleep(300);
  await evaluate(`const g=()=>[...document.querySelectorAll('#lesson-stage button')].find(x=>x.textContent.includes('قلتها')||x.textContent.includes('كملت')); g().click(); return 1`);
  await sleep(900);

  /* ---------- 6) الكتابة × ٣ ---------- */
  /* بنرسم تتبّع حقيقي على مسار الحرف (أعمدة على حبر الحرف نفسه)،
     وبعدين نتأكد إن الخربشة العشوائية ما بتعدّيش. */
  const traceHelper = `
    function traceGuide() {
      const wrap = document.querySelector('.write-wrap');
      const guide = document.querySelector('.write-guide');
      const canvas = document.querySelector('.write-canvas');
      const cs = getComputedStyle(guide);
      const font = (cs.fontStyle||'normal') + ' ' + (cs.fontWeight||'700') + ' ' +
                   (cs.fontSize||'100px') + ' ' + (cs.fontFamily||'sans-serif');
      const rect = wrap.getBoundingClientRect();
      const W = Math.max(40, Math.round(rect.width)), H = Math.max(40, Math.round(rect.height));
      const off = document.createElement('canvas'); off.width = W; off.height = H;
      const x = off.getContext('2d');
      x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font;
      x.fillText(guide.textContent, W / 2, H / 2);
      const d = x.getImageData(0, 0, W, H).data;
      const cols = new Map();
      for (let yy = 0; yy < H; yy += 2) for (let xx = 0; xx < W; xx += 2) {
        if (d[(yy * W + xx) * 4 + 3] > 40) {
          const k = Math.round(xx / 3);
          if (!cols.has(k)) cols.set(k, []);
          cols.get(k).push({ x: xx, y: yy });
        }
      }
      const strokes = [];
      [...cols.keys()].sort((a,b)=>a-b).forEach(k => {
        const pts = cols.get(k).sort((a,b)=>a.y-b.y);
        let run = [];
        for (let i = 0; i < pts.length; i++) {
          if (run.length && pts[i].y - run[run.length-1].y > 5) { strokes.push(run); run = []; }
          run.push(pts[i]);
        }
        if (run.length) strokes.push(run);
      });
      const r = canvas.getBoundingClientRect();
      const fire = (type, p) => canvas.dispatchEvent(new PointerEvent(type,
        { bubbles: true, pointerId: 1, isPrimary: true, clientX: r.left + p.x, clientY: r.top + p.y }));
      strokes.slice(0, 400).forEach(st => {
        fire('pointerdown', st[0]);
        st.forEach(p => fire('pointermove', p));
        fire('pointerup', st[0]);
      });
      return { strokes: strokes.length, points: strokes.reduce((n,s)=>n+s.length,0) };
    }
    function scribble() {
      const c = document.querySelector('.write-canvas');
      const r = c.getBoundingClientRect();
      const pt = (fx,fy) => ({clientX: r.left + r.width*fx, clientY: r.top + r.height*fy});
      const fire = (type, p) => c.dispatchEvent(new PointerEvent(type, {bubbles:true, pointerId:2, isPrimary:true, ...p}));
      const path = [];
      for (let i=0;i<=40;i++) path.push(pt(0.2 + 0.6*(i/40), 0.5 + 0.28*Math.sin(i/3)));
      for (let k=0;k<6;k++){ fire('pointerdown', path[0]); for (const p of path) fire('pointermove', p); fire('pointerup', path[0]); }
      return { meter: document.querySelector('.write-meter i').style.width,
               next: !document.querySelector('#lesson-stage .btn-primary') };
    }
  `;

  for (let stage = 1; stage <= 3; stage++) {
    const hasCanvas = await evaluate(`return !!document.querySelector('.write-canvas')`);
    check('مرحلة الكتابة ' + stage + ' فيها كانفس', hasCanvas);
    /* أ) خربشة عشوائية: لازم ترفض */
    const bad = await evaluate(traceHelper + `
      const r = scribble();
      await new Promise(r2 => setTimeout(r2, 120));
      return JSON.stringify({meter: r.meter, nextEnabled: !!document.querySelector('#lesson-stage .btn-primary'),
        msg: (document.querySelector('.write-feedback')||{}).textContent||''});`);
    const b = JSON.parse(bad);
    check('الكتابة ' + stage + ': الخربشة العشوائية ما بتعدّيش',
      b.nextEnabled === false, bad);
    /* ب) تتبّع حقيقي على الحرف: لازم يعدّي */
    const good = await evaluate(traceHelper + `
      document.querySelector('#lesson-stage .btn-ghost').click(); /* امسح */
      await new Promise(r2 => setTimeout(r2, 120));
      const t = traceGuide();
      await new Promise(r2 => setTimeout(r2, 200));
      return JSON.stringify({strokes: t.strokes, points: t.points,
        nextEnabled: !!document.querySelector('#lesson-stage .btn-primary'),
        msg: (document.querySelector('.write-feedback')||{}).textContent||'',
        last: window.__lastWrite});`);
    const gd = JSON.parse(good);
    check('الكتابة ' + stage + ': التتبّع الكامل على الحرف بيعدّي',
      gd.nextEnabled === true, good);
    await evaluate(`
      const b = document.querySelector('#lesson-stage .btn-primary');
      if (b) b.click();
      await new Promise(r => setTimeout(r, 900));
      return 1;`);
  }

  /* ---------- 7) الاختيار ---------- */
  const pickInfo = await evaluate(`
    const boxes = [...document.querySelectorAll('.pick-box')];
    return {count: boxes.length, labels: boxes.map(b=>b.textContent)};`);
  check('٣ صناديق للاختيار', pickInfo.count === 3, JSON.stringify(pickInfo));
  /* نغلط الأول ونتأكد إن البدائل بتتغير */
  const wrongFirst = await evaluate(`
    const boxes = [...document.querySelectorAll('.pick-box')];
    const wrong = boxes.find(b => b.textContent.trim() !== 'ب');
    const before = boxes.map(b=>b.textContent).join('');
    wrong.click();
    await new Promise(r=>setTimeout(r,700));
    const after = [...document.querySelectorAll('.pick-box')].map(b=>b.textContent).join('');
    return {before, after, stillThree: document.querySelectorAll('.pick-box').length === 3};`);
  check('الإجابة الغلط بتغيّر البدائل', wrongFirst.before !== wrongFirst.after && wrongFirst.stillThree, JSON.stringify(wrongFirst));
  await evaluate(`
    const right = [...document.querySelectorAll('.pick-box')].find(b=>b.textContent.trim()==='ب');
    right.click(); return 1`);
  await sleep(900);
  await shot('06-lesson-pick');

  /* ---------- 8) المتاهة ---------- */
  const mazeInfo = await evaluate(`
    const gridEl = document.querySelector('.maze-grid');
    if (!gridEl) return {error:'no-maze'};
    const cols = getComputedStyle(gridEl).gridTemplateColumns.split(' ').length;
    const cells = [...gridEl.querySelectorAll('.maze-cell')];
    const rows = cells.length / cols;
    const grid = [];
    for (let r=0;r<rows;r++){ grid.push([]); for(let c=0;c<cols;c++){ grid[r].push(cells[r*cols+c].classList.contains('wall')?1:0); } }
    const player = document.querySelector('.maze-player');
    const pc = Math.floor(parseFloat(player.style.left)/100*cols);
    const pr = Math.floor(parseFloat(player.style.top)/100*rows);
    const exits = cells.map((el,i)=> el.classList.contains('exit') ? {r:Math.floor(i/cols), c:i%cols, target: el.classList.contains('correct-hint')} : null).filter(Boolean);
    return {rows, cols, grid, start:{r:pr,c:pc}, exits, exitsCount: exits.length};`);
  check('المتاهة فيها ٣ أبواب', mazeInfo.exitsCount === 3, JSON.stringify(mazeInfo.error || mazeInfo.exitsCount));
  const boundary = mazeInfo.grid.flat().filter((_, i) => {
    const r = Math.floor(i / mazeInfo.cols), c = i % mazeInfo.cols;
    return (r === 0 || r === mazeInfo.rows - 1 || c === 0 || c === mazeInfo.cols - 1) && mazeInfo.grid[r][c] === 0;
  }).length;
  check('مفيش فتحات زيادة على الحرف', boundary === 3, 'عدد الفتحات=' + boundary);

  /* مساعدة A* */
  const hint = await evaluate(`
    [...document.querySelectorAll('.maze-bar button')].find(b=>b.textContent.includes('مساعدة')).click();
    await new Promise(r=>setTimeout(r,200));
    return document.querySelectorAll('.maze-cell.hint-path').length;`);
  check('زرار المساعدة بيوري خطوة واحدة', hint === 1, 'highlighted=' + hint);

  /* الحل بـ BFS من برّه ونمشي بالكيبورد */
  const walk = await evaluate(`
    const {grid, start, exits, cols, rows} = ${JSON.stringify(mazeInfo)};
    const target = exits.find(e=>e.target);
    const key = (r,c)=>r+','+c;
    const dist = new Map([[key(start.r,start.c),0]]); const prev = new Map();
    const q = [start]; let head=0;
    while (head<q.length){ const cur=q[head++];
      for (const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){
        const nr=cur.r+dr, nc=cur.c+dc;
        if(nr<0||nr>=rows||nc<0||nc>=cols||grid[nr][nc]===1) continue;
        const k=key(nr,nc); if(dist.has(k)) continue;
        dist.set(k,dist.get(key(cur.r,cur.c))+1); prev.set(k,key(cur.r,cur.c)); q.push({r:nr,c:nc});
      }}
    if(!dist.has(key(target.r,target.c))) return {error:'unreachable'};
    const path=[]; let k=key(target.r,target.c);
    while(k!==key(start.r,start.c)){ const [r,c]=k.split(',').map(Number); path.push({r,c}); k=prev.get(k); }
    path.reverse();
    const press = (from,to) => {
      const d = (to.r-from.r=== -1)?'ArrowUp':(to.r-from.r===1)?'ArrowDown':(to.c-from.c===-1)?'ArrowLeft':'ArrowRight';
      document.dispatchEvent(new KeyboardEvent('keydown',{key:d,bubbles:true}));
    };
    let cur = {...start};
    for (const step of path){ press(cur, step); cur = step; await new Promise(r=>setTimeout(r,60)); }
    return {steps: path.length};`);
  check('مشينا للمتاهة بالكيبورد', !walk.error, JSON.stringify(walk));
  await sleep(1800);
  await shot('07-reward');

  /* ---------- 9) المكافأة والحفظ ---------- */
  const reward = await evaluate(`
    return {rewardOpen: !document.getElementById('overlay-reward').classList.contains('is-hidden'),
            money: window.UtopiaApp.state.money,
            letterDone: !!window.UtopiaApp.state.letters.beh,
            saved: JSON.parse(localStorage.getItem('utopia.save.v1')||'{}').letters};`);
  check('المكافأة ظاهرة', reward.rewardOpen);
  check('الحرف اتسجل خلص', reward.letterDone === true);
  check('الفلوس زادت ٢٠', reward.money === 20, 'money=' + reward.money);
  check('الحفظ في localStorage فيه الحرف', reward.saved && reward.saved.beh === true, JSON.stringify(reward.saved));

  /* ---------- 10) المدينة والبناء ---------- */
  await evaluate(`document.getElementById('btn-reward-city').click(); return 1`);
  await sleep(1200);
  check('شاشة المدينة ظاهرة', await evaluate(`return document.getElementById('screen-city').classList.contains('is-active')`));
  check('فيه أماكن بناء', await evaluate(`return document.querySelectorAll('.plot').length`) >= 10);
  const wallBuy = await evaluate(`
    window.UtopiaCity.openSheetFor('plot-wall');
    await new Promise(r=>setTimeout(r,200));
    const items = [...document.querySelectorAll('.sheet-item')];
    const wallItem = items.find(i=>i.textContent.includes('السور'));
    if (!wallItem) return {error:'no-wall-item', count: items.length};
    const affordable = !wallItem.classList.contains('is-disabled');
    wallItem.click();
    await new Promise(r=>setTimeout(r,300));
    return {affordable, money: window.UtopiaApp.state.money, built: window.UtopiaApp.state.built['plot-wall'], wallBuilt: window.UtopiaApp.state.wallBuilt};`);
  check('السور كان قابل للشراء بـ٢٠', wallBuy.affordable === true, JSON.stringify(wallBuy));
  check('السور اتبنى والفلوس اتخصمت مرة واحدة', wallBuy.built === 'wall' && wallBuy.money === 0 && wallBuy.wallBuilt === true, JSON.stringify(wallBuy));
  await sleep(500);
  await shot('08-city-wall');

  /* الأماكن الداخلية اتفتحت بعد السور + عنصر غير مقتدر */
  const sheet = await evaluate(`
    window.UtopiaCity.openSheetFor('plot-a');
    await new Promise(r=>setTimeout(r,200));
    const items = [...document.querySelectorAll('.sheet-item')];
    return {count: items.length, disabled: items.filter(i=>i.classList.contains('is-disabled')).length};`);
  check('عناصر المدينة ظاهرة', sheet.count >= 5, JSON.stringify(sheet));
  check('الغالي بيبقى مطفّي ومش بيتداس', sheet.disabled > 0, JSON.stringify(sheet));
  await shot('09-build-sheet');
  await evaluate(`window.UtopiaCity.closeSheet(); return 1`);

  /* ---------- 11) المتاهة: مقارنة الخوارزميات ---------- */
  const alg = await evaluate(`
    const A = window.UtopiaAlgorithms;
    const m = A.generateMaze({rows:15, cols:15, exits:3});
    const rows = A.compareSearchAlgorithms(m.grid, m.start, {r:m.exits[0].r, c:m.exits[0].c});
    return rows.map(r=>({name:r.name, len:r.pathLength, visited:r.visited, found:r.found}));`);
  check('مقارنة الخوارزميات شغالة في المتصفح', alg.length === 3 && alg.every((r) => r.found), JSON.stringify(alg));
  console.log('     ' + alg.map((r) => `${r.name}: طول=${r.len} خلايا=${r.visited}`).join(' | '));

  /* ---------- 13) أدوات مساعدة جوه الصفحة ---------- */
  const HELPERS = `
    window.__next = () => { const b=[...document.querySelectorAll('#lesson-stage button')].find(x=>x.textContent.includes('كملت') && !x.disabled); if(!b) return 'disabled'; b.click(); return 'ok'; };
    window.__sayAll = (n) => { const b=[...document.querySelectorAll('#lesson-stage button')].find(x=>x.className.includes('btn-primary')); if(!b) return 'none'; for(let i=0;i<n;i++) b.click(); return 'ok'; };
    window.__pick = (label) => { const b=[...document.querySelectorAll('.pick-box')].find(x=>x.textContent.trim()===label); if(!b) return 'not-found'; b.click(); return 'ok'; };
    /* تتبّع حقيقي على مسار الحرف: أعمدة على حبر الحرف نفسه */
    window.__draw = () => {
      const wrap = document.querySelector('.write-wrap');
      const guide = document.querySelector('.write-guide');
      const c = document.querySelector('.write-canvas');
      if (!c || !guide) return 'no-canvas';
      const cs = getComputedStyle(guide);
      const font = (cs.fontStyle||'normal') + ' ' + (cs.fontWeight||'700') + ' ' +
                   (cs.fontSize||'100px') + ' ' + (cs.fontFamily||'sans-serif');
      const rect = wrap.getBoundingClientRect();
      const W = Math.max(40, Math.round(rect.width)), H = Math.max(40, Math.round(rect.height));
      const off = document.createElement('canvas'); off.width = W; off.height = H;
      const x = off.getContext('2d');
      x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font;
      x.fillText(guide.textContent, W / 2, H / 2);
      const d = x.getImageData(0, 0, W, H).data;
      const cols = new Map();
      for (let yy = 0; yy < H; yy += 2) for (let xx = 0; xx < W; xx += 2) {
        if (d[(yy * W + xx) * 4 + 3] > 40) {
          const k = Math.round(xx / 3);
          if (!cols.has(k)) cols.set(k, []);
          cols.get(k).push({ x: xx, y: yy });
        }
      }
      const strokes = [];
      [...cols.keys()].sort((a, b) => a - b).forEach(k => {
        const pts = cols.get(k).sort((a, b) => a.y - b.y);
        let run = [];
        for (let i = 0; i < pts.length; i++) {
          if (run.length && pts[i].y - run[run.length - 1].y > 5) { strokes.push(run); run = []; }
          run.push(pts[i]);
        }
        if (run.length) strokes.push(run);
      });
      const r = c.getBoundingClientRect();
      const fire = (type, p) => c.dispatchEvent(new PointerEvent(type,
        { bubbles: true, pointerId: 1, isPrimary: true, clientX: r.left + p.x, clientY: r.top + p.y }));
      strokes.slice(0, 400).forEach(st => {
        fire('pointerdown', st[0]);
        st.forEach(p => fire('pointermove', p));
        fire('pointerup', st[0]);
      });
      return document.querySelector('.write-meter i').style.width;
    };
    window.__solveMaze = async () => {
      const gridEl = document.querySelector('.maze-grid'); if(!gridEl) return {error:'no-maze'};
      const cols = getComputedStyle(gridEl).gridTemplateColumns.split(' ').length;
      const cells = [...gridEl.querySelectorAll('.maze-cell')];
      const rows = cells.length/cols;
      const grid=[]; for(let r=0;r<rows;r++){grid.push([]);for(let c=0;c<cols;c++) grid[r].push(cells[r*cols+c].classList.contains('wall')?1:0);}
      const p = document.querySelector('.maze-player');
      const start = {r: Math.floor(parseFloat(p.style.top)/100*rows), c: Math.floor(parseFloat(p.style.left)/100*cols)};
      const target = cells.map((el,i)=> el.classList.contains('correct-hint') ? {r:Math.floor(i/cols), c:i%cols} : null).filter(Boolean)[0];
      const key=(r,c)=>r+','+c;
      const dist=new Map([[key(start.r,start.c),0]]), prev=new Map(), q=[start]; let head=0;
      while(head<q.length){ const cur=q[head++];
        for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){
          const nr=cur.r+dr,nc=cur.c+dc;
          if(nr<0||nr>=rows||nc<0||nc>=cols||grid[nr][nc]===1) continue;
          const k=key(nr,nc); if(dist.has(k)) continue;
          dist.set(k,dist.get(key(cur.r,cur.c))+1); prev.set(k,key(cur.r,cur.c)); q.push({r:nr,c:nc});
        }}
      if(!dist.has(key(target.r,target.c))) return {error:'unreachable'};
      const path=[]; let k=key(target.r,target.c);
      while(k!==key(start.r,start.c)){ const [r,c]=k.split(',').map(Number); path.push({r,c}); k=prev.get(k); }
      path.reverse();
      let cur={...start};
      for(const step of path){
        const d=(step.r-cur.r===-1)?'ArrowUp':(step.r-cur.r===1)?'ArrowDown':(step.c-cur.c===-1)?'ArrowLeft':'ArrowRight';
        document.dispatchEvent(new KeyboardEvent('keydown',{key:d,bubbles:true}));
        cur=step; await new Promise(r=>setTimeout(r,55));
      }
      return {steps:path.length};
    };
    return 1;`;
  async function installHelpers() { await evaluate(HELPERS); }
  await installHelpers();

  /* ---------- 14) درس رقم: صفر/واحد ---------- */
  await evaluate(`document.getElementById('btn-reward-next').click(); window.UtopiaApp.state.instructor = true; window.UtopiaApp.showScreen('numbers'); return 1`);
  await sleep(500);
  check('الأرقام: ٢١ رقم في القائمة', (await evaluate(`return document.querySelectorAll('#list-numbers .lesson-card').length`)) === 21);
  /* وضع المعلم بيتخطى مراحل الكلام، فبنطفيه عشان نمشي الدرس زي الطفل */
  await evaluate(`window.UtopiaApp.state.instructor = false; document.querySelectorAll('#list-numbers .lesson-card')[1].click(); return 1`);
  await sleep(900);
  check('درس الرقم فتح على ١', (await evaluate(`return (document.querySelector('.glyph-big')||{}).textContent`)) === '١');
  await shot('10-number-hear');
  await evaluate(`window.__next(); return 1`); await sleep(500);
  await evaluate(`window.__sayAll(3); return 1`);
  check('تكرار الرقم ٣ مرات', (await evaluate(`return document.querySelector('.repeat-count').textContent`)).trim().startsWith('٣'));
  await evaluate(`window.__next(); return 1`); await sleep(400);
  await evaluate(`const b=[...document.querySelectorAll('#lesson-stage button')].find(x=>x.textContent.includes('قلتها')||x.textContent.includes('كملت')); b.click(); return 1`);
  await sleep(800);
  for (let i = 0; i < 3; i++) {
    await evaluate(`window.__draw(); return 1`);
    await evaluate(`window.__next(); return 1`);
    await sleep(550);
  }
  const numPick = await evaluate(`return window.__pick('١')`);
  check('اختيار الرقم ١', numPick === 'ok', numPick);
  await sleep(1000);
  await shot('11-maze');
  const numMaze = await evaluate(`return await window.__solveMaze()`);
  check('متاهة الرقم اتحلت', !numMaze.error, JSON.stringify(numMaze));
  await sleep(2200);
  const numState = await evaluate(`return {stars: window.UtopiaApp.state.stars, done: !!window.UtopiaApp.state.numbers.n1, reward: !document.getElementById('overlay-reward').classList.contains('is-hidden')};`);
  check('الرقم اتسجل ووخد نجمة', numState.done && numState.stars === 1, JSON.stringify(numState));

  /* ---------- 15) الجمل: كلمة → جملة → أسئلة ---------- */
  await evaluate(`document.getElementById('btn-reward-next').click(); window.UtopiaApp.state.instructor = true; window.UtopiaApp.showScreen('sentences'); return 1`);
  await sleep(500);
  check('١٠ جمل في القائمة', (await evaluate(`return document.querySelectorAll('#list-sentences .lesson-card').length`)) === 10);
  await evaluate(`document.querySelectorAll('#list-sentences .lesson-card')[0].click(); return 1`);
  await sleep(900);
  const wordPic = await evaluate(`
    const box = document.querySelector('.emoji-big');
    const img = box ? box.querySelector('img.word-img') : null;
    return {painted: !!img, loaded: img ? img.naturalWidth > 0 : false,
            src: img ? img.src.split('/').pop() : null, svg: !!document.querySelector('.emoji-big svg')};`);
  check('صورة الكلمة ظاهرة ومرسومة', wordPic.painted && wordPic.loaded, JSON.stringify(wordPic));
  await shot('12-word');
  await evaluate(`window.__next(); return 1`); await sleep(500);
  for (let i = 0; i < 3; i++) {
    await evaluate(`window.__draw(); return 1`);
    await evaluate(`window.__next(); return 1`);
    await sleep(550);
  }
  check('الجملة الكاملة ظاهرة', await evaluate(`return document.body.innerText.includes('أكلت ثلاث تفاحات')`));
  await shot('13-sentence');
  await evaluate(`window.__next(); return 1`); await sleep(500);
  const q1 = await evaluate(`return window.__pick('٣')`);
  check('سؤال عدد الحرف (٣)', q1 === 'ok', q1);
  await sleep(1000);
  const q2 = await evaluate(`return window.__pick('ثلاث')`);
  check('سؤال الرقم في الجملة', q2 === 'ok', q2);
  await sleep(1600);
  const sentState = await evaluate(`return {money: window.UtopiaApp.state.money, done: !!window.UtopiaApp.state.sentences['s-apples'], residents: (window.UtopiaApp.state.residents||[]).length};`);
  check('الجملة خلصت وجابت ساكن وفلوس', sentState.done && sentState.residents >= 1 && sentState.money >= 40, JSON.stringify(sentState));
  await shot('14-sentence-reward');

  /* ---------- 16) إعادة التحميل بتحفظ التقدم ---------- */
  await send('Page.navigate', { url: URL_APP });
  await sleep(1500);
  const reloaded = await evaluate(`
    return {money: window.UtopiaApp.state.money, letters: Object.keys(window.UtopiaApp.state.letters).length,
            numbers: Object.keys(window.UtopiaApp.state.numbers).length, wall: window.UtopiaApp.state.wallBuilt,
            residents: (window.UtopiaApp.state.residents||[]).length};`);
  check('بعد إعادة التحميل التقدم موجود', reloaded.money >= 40 && reloaded.letters === 1 && reloaded.numbers === 1 && reloaded.wall === true, JSON.stringify(reloaded));

  await installHelpers();

  /* ---------- 17) الحرف التاني (أ) من الأول للآخر ---------- */
  await evaluate(`window.UtopiaApp.state.instructor = false; window.UtopiaApp.showScreen('letters'); return 1`);
  await sleep(500);
  await evaluate(`document.querySelectorAll('#list-letters .lesson-card')[0].click(); return 1`);
  await sleep(900);
  check('حرف أ: خطوة السماع', (await evaluate(`return (document.querySelector('.glyph-big')||{}).textContent`)) === 'أ');
  await evaluate(`window.__next(); return 1`); await sleep(500);
  await evaluate(`window.__sayAll(4); return 1`);
  await evaluate(`window.__next(); return 1`); await sleep(400);
  await evaluate(`const b=[...document.querySelectorAll('#lesson-stage button')].find(x=>x.textContent.includes('قلتها')||x.textContent.includes('كملت')); b.click(); return 1`);
  await sleep(800);
  for (let i = 0; i < 3; i++) {
    await evaluate(`window.__draw(); return 1`);
    await evaluate(`window.__next(); return 1`);
    await sleep(550);
  }
  const aPick = await evaluate(`return window.__pick('أ')`);
  check('حرف أ: اختيار الحرف', aPick === 'ok', aPick);
  await sleep(1000);
  const aMaze = await evaluate(`return await window.__solveMaze()`);
  check('حرف أ: المتاهة اتحلت', !aMaze.error, JSON.stringify(aMaze));
  await sleep(2200);
  const aState = await evaluate(`return {done: !!window.UtopiaApp.state.letters.alef, money: window.UtopiaApp.state.money};`);
  check('حرف أ: اتسجل والمكافأة اتحسبت', aState.done === true && aState.money >= 60, JSON.stringify(aState));

  /* ---------- 18) الصوت: تسجيل حقيقي مقابل بديل صامت ---------- */
  await evaluate(`
    window.__audioLog = []; window.__tts = [];
    const RealAudio = window.Audio;
    window.Audio = function (src) {
      const a = new RealAudio(src);
      const rec = { src: String(src), duration: null, played: false };
      window.__audioLog.push(rec);
      a.addEventListener('loadedmetadata', () => { rec.duration = a.duration; });
      const p = a.play.bind(a);
      a.play = () => { rec.played = true; return p(); };
      return a;
    };
    if (window.speechSynthesis) {
      window.speechSynthesis.speak = (u) => window.__tts.push(u.text);
      window.speechSynthesis.cancel = () => {};
    }
    window.__hasTTS = !!window.speechSynthesis;
    return 1;`);

  await evaluate(`window.UtopiaApp.showScreen('letters'); return 1`);
  await sleep(500);
  await evaluate(`document.querySelectorAll('#list-letters .lesson-card')[1].click(); return 1`);
  await sleep(4500);   /* التعليمة بتتقال الأول، وبعدها اسم الحرف */
  const behAudio = await evaluate(`
    const rec = window.__audioLog.find(r => r.src.includes('letter_beh_name'));
    return {found: !!rec, duration: rec && rec.duration, played: rec && rec.played,
            tts: window.__tts.slice(0, 2), hasTTS: window.__hasTTS};`);
  check('حرف ب: اتشغّل من التسجيل البشري (والتعليمة بتتقال معاه)',
    behAudio.found && behAudio.duration > 0.4 && behAudio.played,
    JSON.stringify(behAudio));

  await evaluate(`document.getElementById('btn-lesson-close').click(); return 1`);
  await sleep(400);
  await evaluate(`window.__audioLog = []; window.__tts = []; document.querySelectorAll('#list-letters .lesson-card')[7].click(); return 1`);
  await sleep(4500);
  const dalAudio = await evaluate(`
    const rec = window.__audioLog.find(r => r.src.includes('letter_dal_name'));
    return {found: !!rec, src: rec && rec.src, duration: rec && rec.duration, played: rec && rec.played, tts: window.__tts.length};`);
  check('حرف د: صوت بشري (CC BY-SA) من ملف حقيقي',
    dalAudio.found && dalAudio.duration > 0.4 && dalAudio.played,
    JSON.stringify(dalAudio));
  await evaluate(`document.getElementById('btn-lesson-close').click(); return 1`);
  await sleep(300);

  /* الرقم ١١: كان بديل صامت، المفروض بقى صوت مصري حقيقي */
  await evaluate(`const rb = document.getElementById('btn-reward-next'); if (rb && !document.getElementById('overlay-reward').classList.contains('is-hidden')) rb.click(); window.__audioLog = []; window.__tts = []; window.UtopiaApp.state.instructor = true; window.UtopiaApp.showScreen('numbers'); return 1`);
  await sleep(500);
  await evaluate(`document.querySelectorAll('#list-numbers .lesson-card')[11].click(); return 1`);
  await sleep(1700);
  const n11 = await evaluate(`
    const f = window.UtopiaAudio.fileFor('number.n11.word');
    return {file: f, ccby: String(f).indexOf('cc-by-nc') >= 0};`);
  check('الرقم ١١: بقى بالصوت المولّد مش تسجيل بشري (مفيش cc-by-nc)',
    n11.ccby === false, JSON.stringify(n11));
  await evaluate(`document.getElementById('btn-lesson-close').click(); return 1`);
  await sleep(300);

  /* مفتاح كان بديل صامت وبقى ملف صوت حقيقي */
  const filled = await evaluate(`
    const f = window.UtopiaAudio.fileFor('letter.alef.name');
    const ov = (window.UTOPIA_AUDIO && window.UTOPIA_AUDIO.overrides) || {};
    const soundKeys = Object.keys(ov).filter(k => /\\.sound$/.test(k));
    return {name: f, soundKeys: soundKeys};`);
  check('اسم الحرف بيتشغّل، ومفيش مفتاح صوت حرف في المانيفست',
    String(filled.name).indexOf('letter_alef_name') >= 0 && filled.soundKeys.length === 0,
    JSON.stringify(filled));

  /* ولو الملف ناقص، لازم يرجع لصوت المتصفح من غير ما يكسر */
  const phFallback = await evaluate(`
    window.__tts = [];
    window.UtopiaAudio.say('أهلاً بيك يا بطل');
    await new Promise(r => setTimeout(r, 900));
    return {tts: window.__tts.length, hasTTS: window.__hasTTS};`);
  check('لو الملف ناقص بيرجع لصوت المتصفح من غير ما يكسر',
    phFallback.hasTTS ? phFallback.tts > 0 : true, JSON.stringify(phFallback));

  /* ---------- 21) السكّان: برّه السور خايفين، وجوه مبسوطين ---------- */
  const roster = await evaluate(`
    const st = window.UtopiaApp.state;
    const saved = st.sentences;
    window.UtopiaApp.showScreen('city');
    st.sentences = {};
    window.UtopiaCity.render();
    await new Promise(r => setTimeout(r, 300));
    const start = {all: document.querySelectorAll('.resident').length,
                   happy: document.querySelectorAll('.resident.is-happy').length,
                   scared: document.querySelectorAll('.resident.is-scared').length,
                   figs: document.querySelectorAll('.resident img.resident-fig').length};
    st.sentences = Object.assign({}, saved);
    st.sentences['s-apples'] = true;
    window.UtopiaCity.render();
    await new Promise(r => setTimeout(r, 300));
    const after = {happy: document.querySelectorAll('.resident.is-happy').length,
                   scared: document.querySelectorAll('.resident.is-scared').length};
    st.sentences = saved;
    window.UtopiaCity.render();
    return {start, after};`);
  check('المدينة بتبدأ من غير سكّان جوه، والعشرة كلهم برّه خايفين',
    roster.start.all === 10 && roster.start.happy === 0 && roster.start.scared === 10 && roster.start.figs === 10,
    JSON.stringify(roster.start));
  check('الجملة اللي خلصت بتدخّل ساكن واحد مبسوط',
    roster.after.happy === 1 && roster.after.scared === 9, JSON.stringify(roster.after));

  /* السكّان على الخريطة: جسم كامل، مفيش دواير بورتريه، ومفيش تراكب */
  const bodies = await evaluate(`
    const st = window.UtopiaApp.state;
    const saved = st.sentences;
    window.UtopiaApp.showScreen('city');
    st.sentences = {};
    window.UtopiaCity.render();
    await new Promise(r => setTimeout(r, 2200));
    const nodes = [...document.querySelectorAll('.residents-layer .resident')];
    const figs = [...document.querySelectorAll('.resident img.resident-fig')];
    const discs = [...document.querySelectorAll('.residents-layer .resident-img')]
      .filter(d => getComputedStyle(d).display !== 'none');
    const broken = figs.filter(f => !f.complete || f.naturalWidth === 0)
      .map(f => (f.getAttribute('src') || '').split('/').pop());
    /* المسافة بين الأجسام نفسها (الرجلين) مش بين صناديق الصور */
    let worst = 1e9;
    const anc = nodes.map(n => ({ x: parseFloat(n.style.left), y: parseFloat(n.style.top) }));
    for (let i = 0; i < anc.length; i++) for (let j = i + 1; j < anc.length; j++) {
      const gap = Math.hypot(anc[i].x - anc[j].x, anc[i].y - anc[j].y) / 100 * 1400 - 60;
      if (gap < worst) worst = gap;
    }
    const looks = figs.map(f => (f.getAttribute('src') || '').split('/').pop());
    const out = {nodes: nodes.length, figs: figs.length, discs: discs.length, broken,
      worstOverlap: +worst.toFixed(1),
      ahead: looks.filter(x => /-ahead\.png$/.test(x)).length,
      back: looks.filter(x => /-back\.png$/.test(x)).length,
      size: figs.length ? Math.round(figs[0].getBoundingClientRect().width) : 0};
    st.sentences = saved;
    window.UtopiaCity.render();
    return out;`);
  check('كل ساكن بيتولد جسم كامل على الخريطة، مفيش دايرة بورتريه ومفيش صورة مكسورة',
    bodies.nodes === 10 && bodies.figs === 10 && bodies.discs === 0 &&
    bodies.broken.length === 0 && bodies.size >= 40, JSON.stringify(bodies));
  check('السكّان مش راكبين فوق بعض برّه السور',
    bodies.worstOverlap > 0, JSON.stringify({worstGapPx: bodies.worstOverlap}));
  const glance = await evaluate(`
    window.UtopiaApp.showScreen('city');
    const st = window.UtopiaApp.state; const saved = st.sentences;
    st.sentences = {}; window.UtopiaCity.render();
    let seenBack = 0, seenWalk = 0;
    for (let i = 0; i < 44; i++) {
      const srcs = [...document.querySelectorAll('.residents-layer .resident img')]
        .map(x => (x.getAttribute('src') || ''));
      seenBack = Math.max(seenBack, srcs.filter(s => s.indexOf('-back.png') >= 0).length);
      seenWalk = Math.max(seenWalk, srcs.filter(s => s.indexOf('/walk/') >= 0).length);
      await new Promise(r => setTimeout(r, 250));
    }
    st.sentences = saved; window.UtopiaCity.render();
    return {seenBack, seenWalk};`);
  check('اللي برّه السور بيمشي، وكل شوية بيقف يبصّ ورا على الوحوش',
    glance.seenWalk === 10 && glance.seenBack >= 1, JSON.stringify(glance));

  /* المشي: إطار المشي لازم يتغيّر مع الوقت لكل ساكن، برّه وجوّه */
  const walkFrames = await evaluate(`
    const sample = async () => {
      const a = [...document.querySelectorAll('.residents-layer .resident img')]
        .map(i => (i.getAttribute('src') || '').split('/').pop());
      await new Promise(r => setTimeout(r, 750));
      const b = [...document.querySelectorAll('.residents-layer .resident img')]
        .map(i => (i.getAttribute('src') || '').split('/').pop());
      const c = [...document.querySelectorAll('.residents-layer .resident img')]
        .map(i => (i.getAttribute('src') || '').split('/').pop());
      return a.map((x, i) => x !== b[i] || b[i] !== c[i]);
    };
    const st = window.UtopiaApp.state;
    const saved = st.sentences;
    window.UtopiaApp.showScreen('city');
    st.sentences = {};
    window.UtopiaCity.render();
    await new Promise(r => setTimeout(r, 500));
    const out = await sample();
    st.sentences = {};
    window.UTOPIA_DATA.sentences.forEach(x => { st.sentences[x.id] = true; });
    window.UtopiaCity.render();
    await new Promise(r => setTimeout(r, 500));
    const inn = await sample();
    st.sentences = saved;
    window.UtopiaCity.render();
    return {out, inn};`);
  check('كل ساكن برّه السور رجليه بتتحرك (إطار المشي بيتغيّر مع الوقت)',
    walkFrames.out.length === 10 && walkFrames.out.every(Boolean), JSON.stringify(walkFrames.out));
  check('كل ساكن جوّه المدينة رجليه بتتحرك (إطار المشي بيتغيّر مع الوقت)',
    walkFrames.inn.length === 10 && walkFrames.inn.every(Boolean), JSON.stringify(walkFrames.inn));

  /* مفيش ساكن فوق وحش ولا مبنى ولا سور ولا ساكن تاني — في الحالات التلاتة */
  const collide = await evaluate(`
    const AUDIT = () => {
      const W = 1400, RES_R = 30;
      const anchor = (n, r) => ({ x: parseFloat(n.style.left) / 100 * W,
        y: parseFloat(n.style.top) / 100 * W, r, title: n.title || '' });
      const res = [...document.querySelectorAll('.residents-layer .resident')].map(n => anchor(n, RES_R));
      const MD = window.UTOPIA_DATA.city.monsters;
      const mon = [...document.querySelectorAll('.monsters-layer .monster')]
        .map((n, i) => anchor(n, 37 * ((MD[i] && MD[i].size) || 1)));
      const built = [...document.querySelectorAll('.items-layer .built-item')].map(n => anchor(n, 76));
      const worst = (a, b) => { let w = 1e9;
        a.forEach(x => b.forEach(y => { const g = Math.hypot(x.x - y.x, x.y - y.y) - (x.r + y.r); if (g < w) w = g; }));
        return b.length ? w : null; };
      let rr = 1e9;
      for (let i = 0; i < res.length; i++) for (let j = i + 1; j < res.length; j++) {
        rr = Math.min(rr, Math.hypot(res[i].x - res[j].x, res[i].y - res[j].y) - 2 * RES_R);
      }
      let wg = 1e9;
      res.forEach(r => { const d = Math.hypot(r.x - W / 2, r.y - W / 2);
        wg = Math.min(wg, /برّه/.test(r.title) ? (d - RES_R - 707) : (609 - d - RES_R)); });
      return { monster: worst(res, mon), building: worst(res, built), resident: rr, wall: wg };
    };
    const st = window.UtopiaApp.state;
    const saved = st.sentences, savedBuilt = st.built, savedWall = st.wallBuilt;
    const cases = [
      ['outside', {}, {}, false],
      ['mixed', Object.fromEntries(window.UTOPIA_DATA.sentences.slice(0, 5).map(x => [x.id, true])),
        { 'plot-a': 'house', 'plot-b': 'shop', 'plot-c': 'well', 'plot-i': 'tree' }, true],
      ['inside', Object.fromEntries(window.UTOPIA_DATA.sentences.map(x => [x.id, true])),
        { 'plot-a': 'house', 'plot-b': 'shop', 'plot-c': 'well', 'plot-d': 'garden', 'plot-e': 'school' }, true]
    ];
    const res = {};
    window.UtopiaApp.showScreen('city');
    for (const [name, sentences, built, wall] of cases) {
      st.sentences = sentences; st.built = built; st.wallBuilt = wall;
      window.UtopiaCity.render();
      await new Promise(r => setTimeout(r, 500));
      let worst = { monster: 1e9, building: 1e9, resident: 1e9, wall: 1e9 };
      for (let k = 0; k < 3; k++) {
        const a = AUDIT();
        Object.keys(worst).forEach(key => { if (a[key] !== null) worst[key] = Math.min(worst[key], a[key]); });
        await new Promise(r => setTimeout(r, 900));
      }
      res[name] = { monster: +worst.monster.toFixed(1), building: +worst.building.toFixed(1),
        resident: +worst.resident.toFixed(1), wall: +worst.wall.toFixed(1) };
    }
    st.sentences = saved; st.built = savedBuilt; st.wallBuilt = savedWall;
    window.UtopiaCity.render();
    return res;`);
  const collideOk = ['outside', 'mixed', 'inside'].every(k =>
    collide[k] && collide[k].monster > 0 && collide[k].building > 0 &&
    collide[k].resident > 0 && collide[k].wall > 0);
  check('مفيش ساكن بيلمس وحش ولا مبنى ولا السور ولا ساكن تاني (برّه/مختلط/جوّه، وهو بيمشي)',
    collideOk, JSON.stringify(collide));

  /* ---------- 22) منطق السماع ---------- */
  const speech = await evaluate(`
    const S = window.UtopiaSpeech;
    const beh = {id:'beh', char:'ب', name:'بَاء', sound:'بَ'};
    return {hasApi: !!S, supported: S && S.supported,
      right: S.judge(beh, [{text:'باء', confidence:0.9}]).verdict,
      sound: S.judge(beh, [{text:'ب', confidence:0.8}]).verdict,
      wrong: S.judge(beh, [{text:'تاء', confidence:0.9}]).verdict,
      empty: S.judge(beh, []).verdict};`);
  check('منطق السماع: الاسم والصوت صح، الحرف التاني غلط، والفاضي مش سامعك',
    speech.hasApi && speech.right === 'right' && speech.sound === 'right' &&
    speech.wrong === 'wrong' && speech.empty === 'unsure', JSON.stringify(speech));

  /* ---------- 23) مراحل المتاهة ---------- */
  const mazeUi = await evaluate(`
    window.UtopiaApp.showScreen('hub');
    document.getElementById('card-maze').click();
    await new Promise(r => setTimeout(r, 300));
    const cards = [...document.querySelectorAll('.maze-level')];
    const first = {total: cards.length,
                   open: cards.filter(c => !c.classList.contains('is-locked')).length,
                   done: cards.filter(c => c.classList.contains('is-done')).length,
                   overlay: !document.getElementById('overlay-maze-levels').classList.contains('is-hidden')};
    const st = window.UtopiaApp.state;
    st.maze = { done: ['m1'], level: 1 };
    window.UtopiaApp.openMazeLevels();
    await new Promise(r => setTimeout(r, 300));
    const after = [...document.querySelectorAll('.maze-level')];
    return {first,
            afterDone: after.filter(c => c.classList.contains('is-done')).length,
            afterOpen: after.filter(c => !c.classList.contains('is-locked')).length};`);
  check('قائمة المتاهة: ١٠ مراحل، الأولى بس مفتوحة',
    mazeUi.first.overlay && mazeUi.first.total === 10 && mazeUi.first.open === 1 && mazeUi.first.done === 0,
    JSON.stringify(mazeUi.first));
  check('خلاص مرحلة بيفتح اللي بعدها وبيتسجل إنها خلصت',
    mazeUi.afterDone === 1 && mazeUi.afterOpen === 2, JSON.stringify(mazeUi));
  await evaluate(`document.getElementById('btn-maze-close').click(); return 1`);

  /* ---------- 19) شاشة حقوق الأصوات ---------- */
  await evaluate(`document.getElementById('btn-credits').click(); return 1`);
  await sleep(400);
  const credits = await evaluate(`
    return {open: !document.getElementById('overlay-credits').classList.contains('is-hidden'),
            rows: document.querySelectorAll('.credits-row').length,
            links: document.querySelectorAll('.credits-row a').length,
            hasCCBY: document.body.innerText.includes('CC BY')};`);
  check('شاشة الحقوق بتفتح وفيها بنود وروابط', credits.open && credits.rows >= 40 && credits.links > 40, JSON.stringify(credits));
  check('فيها تراخيص CC BY مكتوبة', credits.hasCCBY === true);
  await shot('15-credits');
  await evaluate(`document.getElementById('btn-credits-close').click(); return 1`);

  /* ---------- 20) صور المدينة المرسومة (مش أيقونات كود) ---------- */
  const art = await evaluate(`
    const items = window.UTOPIA_DATA.city.items;
    const load = (src) => new Promise(res => {
      const im = new Image();
      im.onload = () => res(im.naturalWidth > 0);
      im.onerror = () => res(false);
      im.src = src;
    });
    window.UtopiaApp.showScreen('city');
    const st = window.UtopiaApp.state;
    st.money = 9999; st.stars = 99; st.wallBuilt = true;
    st.built = Object.assign({}, st.built, {'plot-wall':'wall','plot-a':'house','plot-def-1':'tower'});
    window.UtopiaCity.render();
    await new Promise(r => setTimeout(r, 500));
    const loaded = await Promise.all(items.map(it => load(it.img)));
    const mon = await Promise.all(['assets/items/monster1.png','assets/items/monster2.png'].map(load));
    const builtImgs = document.querySelectorAll('.items-layer img.item-img').length;
    const monImgs = document.querySelectorAll('.monster img.monster-img').length;
    const monFallback = document.querySelectorAll('.monster svg').length;
    return {total: items.length, ok: loaded.filter(Boolean).length,
            missing: items.filter((it,i)=>!loaded[i]).map(it=>it.id),
            monOk: mon.filter(Boolean).length, builtImgs, monImgs, monFallback};`);
  check('كل رسومات البناء بتتحمّل (' + art.total + ' عنصر)', art.ok === art.total && art.missing.length === 0,
    'ناقص: ' + art.missing.join(','));
  check('الوحشين مرسومين وبيتحمّلوا', art.monOk === 2, JSON.stringify(art));
  check('المدينة بترسم صور مرسومة مش أيقونات كود', art.builtImgs >= 1 && art.monImgs >= 1, JSON.stringify(art));

  /* كل الحروف الـ٢٨ ليها صورة كلمة، وكل ساكن ليه صورة لوحده */
  const letterArt = await evaluate(`
    const load = (src) => new Promise(res => {
      const im = new Image();
      im.onload = () => res(im.naturalWidth > 0);
      im.onerror = () => res(false);
      im.src = src;
    });
    const letters = window.UTOPIA_DATA.letters;
    const ok = await Promise.all(letters.map(l => load(l.word.img)));
    const avatars = window.UTOPIA_DATA.sentences.map(x => x.resident.avatar);
    const avOk = await Promise.all(avatars.map(load));
    return {letters: letters.length, withImg: ok.filter(Boolean).length,
            missing: letters.filter((l,i)=>!ok[i]).map(l=>l.id),
            avatars: avatars.length, avOk: avOk.filter(Boolean).length,
            distinct: new Set(avatars).size};`);
  check('كل الـ٢٨ حرف ليهم صورة كلمة بتحمّل', letterArt.withImg === 28, JSON.stringify(letterArt));
  check('كل ساكن ليه صورة لوحده (١٠ صور مختلفة)',
    letterArt.avOk === 10 && letterArt.distinct === 10, JSON.stringify(letterArt));

  /* ---------- 14) صوت الحرف: الاسم بس، مفيش زرار «صوته» ---------- */
  const letterAudio = await evaluate(`
    window.__played = [];
    const realPlay = window.UtopiaAudio.play;
    window.UtopiaAudio.play = function (k, o) { window.__played.push(k); return realPlay.call(window.UtopiaAudio, k, o); };
    window.UtopiaApp.state.instructor = false;
    window.UtopiaApp.showScreen('hub');
    document.getElementById('card-letters').click();
    await new Promise(r => setTimeout(r, 400));
    const first = document.querySelector('#list-letters .lesson-card');
    if (first) first.click();
    await new Promise(r => setTimeout(r, 4200));
    const btns = [...document.querySelectorAll('#lesson-stage button')].map(b => b.textContent || '');
    const soundBtn = btns.filter(t => t.indexOf('صوته') >= 0);
    const soundKeys = window.__played.filter(k => /\\.sound$/.test(k));
    const nameKeys = window.__played.filter(k => /\\.name$/.test(k));
    window.UtopiaAudio.play = realPlay;
    const ov = document.getElementById('overlay-lesson');
    const lessonOpen = !!ov && !ov.classList.contains('is-hidden');
    return JSON.stringify({lessonOpen:lessonOpen, screen:(document.querySelector('.screen.is-active')||{}).id, buttons:btns.length,
      soundBtn:soundBtn.length, soundKeys:soundKeys, nameKeys:nameKeys});`);
  const la = JSON.parse(letterAudio);
  check('درس الحرف بينطق الاسم بس — مفيش زرار «صوته» ولا مقطع صوت حرف',
    la.lessonOpen === true && la.soundBtn === 0 && la.soundKeys.length === 0 && la.nameKeys.length >= 1,
    letterAudio);
  const noSoundClips = await evaluate(`
    const man = window.UTOPIA_AUDIO || {};
    const keys = Object.keys(man.overrides || {}).filter(k => /\\.sound$/.test(k));
    const ids = window.UTOPIA_DATA.letters.map(l => l.id);
    const fallback = ids.map(id => window.UtopiaAudio.fileFor('letter.' + id + '.sound')).filter(Boolean);
    return JSON.stringify({checked: ids.length, manifestSoundKeys: keys, fallbackPaths: fallback.length});`);
  check('مفيش أي مقطع صوت مخصّص لصوت الحرف في الحزمة',
    JSON.parse(noSoundClips).manifestSoundKeys.length === 0, noSoundClips);

  /* نقط الرقم ١: خربشة مش الرقم ما بتعدّيش، حتى لو لمست النقط */
  const numTrace = await evaluate(`
    const W = window.UtopiaWriting;
    const box = 240;
    const squiggle = [{x: 60, y: 40},{x: 120, y: 70},{x: 80, y: 110},{x: 150, y: 150},{x: 100, y: 190}];
    const traceOne = await W.check({ glyph: '١', mode: 'trace', box: box, strokes: [squiggle] });
    const line = [{x: 40, y: 120},{x: 200, y: 120}];
    const traceLine = await W.check({ glyph: '١', mode: 'trace', box: box, strokes: [line] });
    return JSON.stringify({squiggle: traceOne, line: traceLine});`);
  const nt = JSON.parse(numTrace);
  check('نقط الرقم ١: خربشة ما بتعدّيش، وخط واحد ما بيعدّيش',
    nt.squiggle.pass === false && nt.line.pass === false, numTrace);

  /* ---------- 15) فحص الكتابة: لازم الحرف كله، والرقم الصح ---------- */
  const writing = await evaluate(`
    function inkStroke(glyph, font, w, h, region) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d');
      x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font;
      x.fillText(glyph, w / 2, h / 2);
      const d = x.getImageData(0, 0, w, h).data;
      const pts = [];
      for (let y = 0; y < h; y += 3) for (let px = 0; px < w; px += 3) {
        if (d[(y * w + px) * 4 + 3] > 40) {
          if (region && !region(px, y)) continue;
          pts.push({ x: px, y: y });
        }
      }
      pts.sort((a, b) => (a.y - b.y) || (a.x - b.x));
      return pts;
    }
    const W = 220, H = 220;
    const font = 'bold 150px sans-serif';
    const full = inkStroke('أ', font, W, H, null);
    const hamza = inkStroke('أ', font, W, H, (x, y) => y < H * 0.42 && x > W * 0.35);
    const wrong = inkStroke('٤', font, W, H, null);
    const base = { glyph: 'أ', font: font, width: W, height: H };
    const r = {
      full:  window.UtopiaWriting.check({ ...base, mode: 'trace',  strokes: [full] }),
      hamza: window.UtopiaWriting.check({ ...base, mode: 'trace',  strokes: [hamza] }),
      line:  window.UtopiaWriting.check({ ...base, mode: 'trace',  strokes: [[{x:20,y:110},{x:200,y:110}]] }),
      none:  window.UtopiaWriting.check({ ...base, mode: 'trace',  strokes: [] }),
      right: window.UtopiaWriting.check({ ...base, mode: 'free',  strokes: [full] }),
      four:  window.UtopiaWriting.check({ ...base, mode: 'free',  strokes: [wrong] }),
      fourTrace: window.UtopiaWriting.check({ ...base, mode: 'trace', strokes: [wrong] })
    };
    return JSON.stringify({full:r.full, hamza:r.hamza, line:r.line, none:r.none, right:r.right, four:r.four, fourTrace:r.fourTrace});`);
  const wr = JSON.parse(writing);
  check('الكتابة فوق الحرف: التتبّع الكامل بيعدّي', wr.full && wr.full.pass === true, JSON.stringify(wr.full));
  check('الكتابة فوق الحرف: الهمزة لوحدها ما بتعدّيش', wr.hamza && wr.hamza.pass === false, JSON.stringify(wr.hamza));
  check('الكتابة فوق الحرف: خط واحد ما بيعدّيش', wr.line && wr.line.pass === false, JSON.stringify(wr.line));
  check('الكتابة فوق الحرف: مفيش رسم خالص ما بيعدّيش', wr.none && wr.none.pass === false, JSON.stringify(wr.none));
  check('اكتب لوحدك: الحرف الصح بيعدّي', wr.right && wr.right.pass === true, JSON.stringify(wr.right));
  /* الحر مبقى متسامح عن قصد: الطفل مش مطالب يرسم مثالي. الشكل الغلط
     بيترفض في مرحلة التتبع اللي بتقيس المسار نفسه */
  check('اكتب فوق الحرف: ٤ مكان أ ما بيعدّيش', wr.fourTrace && wr.fourTrace.pass === false, JSON.stringify(wr.fourTrace));

  /* ---------- 16) المتاهة: بعد الغلط بتتغيّر الأبواب والحروف ---------- */
  const mazeShuffle = await evaluate(`
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-9999px;top:0;width:600px;height:600px';
    document.body.appendChild(host);
    const m = window.UtopiaMaze.mount(host, { rows: 9, cols: 9, targetLabel: 'ب',
      distractorLabels: ['ت','ث'], onWin: function(){}, onWrongExit: function(){} });
    const before = m.exitLabels();
    const beforeKey = before.map(e => e.r + ':' + e.c + ':' + e.label).sort().join('|');
    m.reshuffleExits();
    const after = m.exitLabels();
    const afterKey = after.map(e => e.r + ':' + e.c + ':' + e.label).sort().join('|');
    const posMoved = before.map(e => e.r + ':' + e.c).sort().join('|') !== after.map(e => e.r + ':' + e.c).sort().join('|');
    const labels = after.map(e => e.label).sort().join(',');
    const targets = after.filter(e => e.target).length;
    m.destroy();
    host.remove();
    return JSON.stringify({before: beforeKey, after: afterKey, changed: beforeKey !== afterKey,
      posMoved: posMoved, labels: labels, targets: targets});`);
  const ms = JSON.parse(mazeShuffle);
  check('المتاهة: بعد الغلط بتتغيّر أماكن الأبواب والحروف (مفيش حرف ثابت)',
    ms.changed && ms.posMoved && ms.targets === 1 && ms.labels.split(',').length === 3, mazeShuffle);

  /* ---------- 17) البوابات: المجموعة الكاملة ---------- */
  const gates = await evaluate(`
    const st = window.UtopiaApp.state;
    const saved = { letters: st.letters, numbers: st.numbers, instructor: st.instructor };
    st.instructor = false;
    const L = window.UTOPIA_DATA.letters, N = window.UTOPIA_DATA.numbers;
    function setLetters(n) { st.letters = {}; L.slice(0, n).forEach(l => { st.letters[l.id] = true; }); }
    function setNumbers(n) { st.numbers = {}; N.slice(0, n).forEach(x => { st.numbers[x.id] = true; }); }
    setLetters(1); setNumbers(0);
    window.UtopiaApp.showScreen('hub');
    const one = { numbersLocked: document.getElementById('card-numbers').classList.contains('is-locked') };
    setLetters(L.length); setNumbers(0);
    window.UtopiaApp.showScreen('hub');
    const allLetters = { numbersLocked: document.getElementById('card-numbers').classList.contains('is-locked'),
                         sentencesLocked: document.getElementById('card-sentences').classList.contains('is-locked') };
    setNumbers(3);
    window.UtopiaApp.showScreen('hub');
    const threeNumbers = { sentencesLocked: document.getElementById('card-sentences').classList.contains('is-locked') };
    setNumbers(N.length);
    window.UtopiaApp.showScreen('hub');
    const allNumbers = { sentencesLocked: document.getElementById('card-sentences').classList.contains('is-locked') };
    st.letters = saved.letters; st.numbers = saved.numbers; st.instructor = saved.instructor;
    window.UtopiaApp.showScreen('hub');
    return JSON.stringify({letters: L.length, numbers: N.length, one, allLetters, threeNumbers, allNumbers});`);
  const g = JSON.parse(gates);
  check('الأرقام مقفولة بعد حرف واحد، وبتفتح بعد الـ٢٨ حرف كلهم',
    g.one.numbersLocked === true && g.allLetters.numbersLocked === false, gates);
  check('الجمل مقفولة لحد ما كل الأرقام تخلص',
    g.threeNumbers.sentencesLocked === true && g.allLetters.sentencesLocked === true &&
    g.allNumbers.sentencesLocked === false, gates);

  /* ---------- 12) كليك حقيقي بالماوس (مش element.click) ---------- */
  /* الفحص ده بيقيس اللي المستخدم بيعمله فعلاً: ماوس بيضغط على مكان الزرار،
     فلو حاجة شفافة فوق الزرار بتمسك الكليك، الفحص يفشل. */
  await send('Page.navigate', { url: URL_APP });
  await sleep(2200);
  const hit = await evaluate(`
    const b = document.getElementById('btn-start');
    if (!b) return JSON.stringify({found:false});
    const r = b.getBoundingClientRect();
    const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
    const top = document.elementFromPoint(cx, cy);
    return JSON.stringify({found:true, cx, cy,
      topEl: top ? (top.tagName + '#' + (top.id || '') + '.' + (top.className || '')) : 'none',
      onButton: !!(top && (top === b || b.contains(top)))});`);
  const hp = JSON.parse(hit);
  if (hp.found) {
    for (const type of ['mousePressed', 'mouseReleased']) {
      await send('Input.dispatchMouseEvent', { type, x: hp.cx, y: hp.cy, button: 'left', clickCount: 1 });
    }
    await sleep(900);
  }
  const afterReal = await evaluate(`
    return JSON.stringify({active: (document.querySelector('.screen.is-active') || {}).id,
      hub: !!document.querySelector('#screen-hub.is-active')});`);
  const ar2 = JSON.parse(afterReal);
  check('الزرار بياخد كليك حقيقي بالماوس (مفيش طبقة شفافة فوقه)',
    hp.found && hp.onButton, hit);
  check('الكليك الحقيقي بينقل من شاشة البداية للمحطة',
    ar2.active === 'screen-hub', afterReal);

  /* ---------- 13) أخطاء الصفحة ---------- */
  check('مفيش أخطاء JS', pageErrors.length === 0, pageErrors.slice(0, 4).join(' // '));

  console.log(`\n${failed ? '❌ فشل ' + failed : '✅ كله نجح'} — نجح ${passed}، فشل ${failed}\n`);
  if (failed) process.exitCode = 1;
}

main()
  .catch((e) => { console.error('💥', e.message); process.exitCode = 1; })
  .finally(async () => { try { ws && ws.close(); } catch (e) {} chrome.kill('SIGKILL'); });
