exitB.addEventListener('click', () => setProj(false));
new MutationObserver(() => {if (!open) {setProj(false); srch.classList.remove('on'); qpan.classList.remove('on'); tm.classList.remove('on')} else if (TM.total) tm.classList.add('on')}).observe(root, {attributes: true, attributeFilter: ['class']});

// --- события панели и подмешивание в шапку ---
root.addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  const a = b.dataset.t, [l, d] = (view || '').startsWith('day:') ? view.slice(4).split('/') : [];
  if (a === 'read') markRead(l, d, !T.isRead(l, d));
  else if (a === 'q') openQ();
  else if (a === 'proj') setProj(true);
  else if (a === 'tm') T.timer.show();
  else if (a === 'fm') T.font(-2);
  else if (a === 'fp') T.font(2);
  else if (a === 'lh') T.font(0, fnt.lh >= 1.9 ? 1.4 : Math.round((fnt.lh + 0.25) * 100) / 100);
  else if (a === 'search') openSearch();
});
let enh = false;
new MutationObserver(() => {
  if (enh) return; enh = true;
  try {
    const hd = root.querySelector('header');
    if (hd && !hd.querySelector('[data-t=search]')) {
      const s = hd.querySelector('select'), bt = document.createElement('button');
      bt.dataset.t = 'search'; bt.setAttribute('aria-label', 'Поиск'); bt.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
      hd.insertBefore(bt, s || null);
    }
    if (view?.startsWith('days:')) enhanceDays();
    else if (view?.startsWith('day:')) enhanceDay();
  } finally {enh = false}
}).observe(root, {childList: true, subtree: true});
T.stats = () => ({pcache: Object.keys(pcache).length});
window.__ssT = T;
}

// ===== Блок «Расширения»: (1) параллельный текст на втором языке, (2) скачивание квартала для офлайна, (3) конспект урока.
// Добавлено отдельным блоком: существующие функции не менялись (кроме двух строк в api() для чтения скачанного).
{
const X = {};
const xcss = document.createElement('style');
xcss.textContent = `
#ssView .ssx{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0 10px;font:600 13px system-ui;color:var(--ink2,#556)}
#ssView .ssx select,#ssView .ssx button,#ssView .ssoff button{font:600 14px system-ui;color:var(--ink,#111);background:var(--pale,#eef3f2);border:0;border-radius:10px;padding:8px 10px;min-height:40px;cursor:pointer;touch-action:manipulation}
#ssView .ssx select{font-size:16px}
#ssView .sspb{margin:18px 0 0;padding:10px 12px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--panel,#fff)}
#ssView .sspb h4{margin:0 0 6px;font:700 14px system-ui;color:var(--sea,#126b62)}
#ssView .sspbody{font-size:var(--ssfs,17px);line-height:var(--sslh,1.65);font-family:Georgia,'Times New Roman',serif}
#ssView .sspbody h1,#ssView .sspbody h2,#ssView .sspbody h3,#ssView .sspbody h4{font-family:system-ui;line-height:1.3;margin:1.1em 0 .4em}
#ssView .sspbody blockquote{margin:1em 0;padding:.2em 0 .2em 14px;border-left:3px solid var(--sea,#126b62);color:var(--ink2,#445)}
#ssView .sspbody a.ssv{color:var(--sea,#126b62);text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-weight:600}
#ssView .sspbody ul,#ssView .sspbody ol{padding-left:1.4em}
#ssView .sspbody table{display:block;max-width:100%;overflow-x:auto;border-collapse:collapse}
#ssView .sspbody td,#ssView .sspbody th{border:1px solid var(--line,#ccc);padding:6px 8px}
@media(min-width:720px){
#ssView.sspside .ssin:has(.sspw){max-width:1200px}
#ssView.sspside .sspw{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start}
#ssView.sspside .sspw .sspb{margin:0}
}
#ssView .ssoff{margin:8px 0 12px;padding:10px 12px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--panel,#fff);font:14px/1.45 system-ui}
#ssView .ssoff .bar{height:8px;border-radius:5px;background:var(--pale,#eef3f2);overflow:hidden;margin:6px 0}
#ssView .ssoff .bar i{display:block;height:100%;background:var(--sea,#126b62);transition:width .2s}
#ssView .ssoff .bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
#ssView .ssoff .bt .go{background:var(--sea,#126b62);color:#fff}
#ssView .ssoff .sub{color:var(--ink2,#667);font-size:12px;margin-top:6px}
#ssView .ssoff .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
#ssView .ssoffb{background:var(--sea,#126b62);color:#fff}
#ssPrint{display:none}
@media print{
@page{margin:16mm 14mm}
html,body{background:#fff!important;color:#000!important;height:auto!important;overflow:visible!important;position:static!important}
body>*:not(#ssPrint){display:none!important}
#ssPrint{display:block!important;position:static!important;font:11.5pt/1.45 Georgia,'Times New Roman',serif;color:#000;background:#fff}
#ssPrint h1{font:700 20pt/1.2 system-ui,sans-serif;margin:0 0 4pt}
#ssPrint .meta{font:10pt system-ui,sans-serif;color:#444;margin:0 0 12pt}
#ssPrint h2{font:700 15pt/1.25 system-ui,sans-serif;margin:16pt 0 6pt;border-bottom:1px solid #888;padding-bottom:2pt;break-after:avoid}
#ssPrint h3,#ssPrint h4,#ssPrint h5{font-family:system-ui,sans-serif;break-after:avoid}
#ssPrint p,#ssPrint li{orphans:3;widows:3}
#ssPrint blockquote{margin:6pt 0;padding:4pt 0 4pt 10pt;border-left:2pt solid #666;break-inside:avoid}
#ssPrint blockquote.spq{border-left:2pt solid #126b62;background:#f3f3f3;font-family:system-ui,sans-serif;font-size:10.5pt}
#ssPrint blockquote.spq p{margin:2pt 0}
#ssPrint .spn{font-family:system-ui,sans-serif}
#ssPrint a{color:#000;text-decoration:none}
#ssPrint table{border-collapse:collapse;width:100%}#ssPrint td,#ssPrint th{border:1px solid #888;padding:3pt 5pt}
#ssPrint .spday{break-inside:auto}
#ssPrint .spday+.spday{break-before:page}
#ssPrint ul.hl{list-style:none;padding-left:0}
}
`;
document.head.append(xcss);
const wk = d => ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'][d];
const fmtMB = b => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' КБ' : (b / 1048576).toFixed(b < 1048576 * 10 ? 1 : 0).replace('.', ',') + ' МБ';
const mkdivX = (id) => {const e = document.createElement('div'); e.id = id; document.body.append(e); return e};
const sfx = id => (String(id).match(/-([a-z]{2,})$/i) || [])[1] || '';
const baseId = id => String(id).replace(/-[a-z]{2,}$/i, '');
const dist = (a, b) => {a = parseDate(a); b = parseDate(b); return a && b ? Math.round(Math.abs(a - b) / 864e5) : null};
const DTOL = 4; // допуск в днях: молодёжный выпуск стартует на день позже взрослого
const arr = v => Array.isArray(v) ? v : [];

// ---------- (1) параллельный текст ----------
const par = Object.assign({l: '', m: 'side'}, LS.get('sspar', {}));
if (!LANGS[par.l]) par.l = '';
if (par.m !== 'below') par.m = 'side';
const savePar = () => LS.set('sspar', {l: par.l, m: par.m});
async function qIndex(lang, id) {
  try {return await api(`${lang}/quarterlies/${id}/index.json`, {swr: 1})}
  catch (e) {if (e && (e.status === 404 || e.empty)) return null; throw e}
}
// урок по номеру (id), проверка по датам; если даты расходятся больше допуска, ищем по датам
function pickLesson(lessons, ref) {
  const ls = arr(lessons);
  const byId = ls.find(x => String(x.id) === String(ref.l));
  if (byId) {const dd = dist(byId.start_date, ref.lStart); if (dd == null || dd <= DTOL) return {les: byId, via: 'номер'}}
  let best = null, bd = 99;
  for (const x of ls) {const dd = dist(x.start_date, ref.lStart); if (dd != null && dd < bd) {bd = dd; best = x}}
  return best && bd <= DTOL ? {les: best, via: 'даты'} : null;
}
// день: тот же день недели в паре урок-урок, затем номер дня, затем ближайшая дата
function pickDay(days, ref) {
  const ds = arr(days), dd = parseDate(ref.dDate);
  if (dd) {
    const w = ds.find(x => {const p = parseDate(x.date); return p && p.getDay() === dd.getDay() && dist(x.date, ref.dDate) <= DTOL});
    if (w) return {day: w, via: 'день недели'};
  }
  const byId = ds.find(x => String(x.id) === String(ref.d));
  if (byId) return {day: byId, via: 'номер дня'};
  let best = null, bd = 99;
  for (const x of ds) {const k = dist(x.date, ref.dDate); if (k != null && k < bd) {bd = k; best = x}}
  return best && bd <= DTOL ? {day: best, via: 'даты'} : null;
}
async function refOf() {
  const mj = await api(`${st.lang}/quarterlies/${st.q}/index.json`, {swr: 1});
  const ml = arr(mj.lessons).find(x => String(x.id) === String(st.l)) || {};
  const qs = mj.quarterly?.start_date || arr(mj.lessons)[0]?.start_date;
  const lj = await api(`${st.lang}/quarterlies/${st.q}/lessons/${st.l}/index.json`, {swr: 1});
  const md = arr(lj.days).find(x => String(x.id) === String(st.d)) || {};
  return {q: st.q, l: st.l, d: st.d, qStart: qs, lStart: ml.start_date || lj.lesson?.start_date, dDate: md.date};
}
// кварталы одного года-номера имеют одинаковый id (YYYY-NN) на всех языках; у особых выпусков суффикс (-ay, -cq, -er, -in) бывает не везде
async function mapTo(lang2, ref) {
  ref = ref || await refOf();
  const tried = new Set();
  const attempt = async (id, via) => {
    if (tried.has(id)) return null; tried.add(id);
    const qj = await qIndex(lang2, id); if (!qj) return null;
    const pl = pickLesson(qj.lessons, ref); if (!pl) return null;
    if (ref.noDay) return {lang: lang2, q: id, l: String(pl.les.id), d: '', via: {q: via, l: pl.via, d: ''}, qTitle: qj.quarterly?.title || '', lTitle: pl.les.title || '', dTitle: ''};
    const lj = await api(`${lang2}/quarterlies/${id}/lessons/${pl.les.id}/index.json`, {swr: 1}).catch(e => {if (e && (e.status === 404 || e.empty)) return null; throw e});
    if (!lj) return null;
    const pd = pickDay(lj.days, ref); if (!pd) return null;
    return {lang: lang2, q: id, l: String(pl.les.id), d: String(pd.day.id), via: {q: via, l: pl.via, d: pd.via}, qTitle: qj.quarterly?.title || '', lTitle: lj.lesson?.title || pl.les.title || '', dTitle: pd.day.title || ''};
  };
  let r = await attempt(ref.q, 'id') || (baseId(ref.q) !== ref.q ? await attempt(baseId(ref.q), 'id без суффикса') : null);
  if (r) return r;
  // запасной путь: по датам через полный список кварталов языка (он большой, берём только если шаблон id не сработал)
  let list = []; try {list = arr(await api(`${lang2}/quarterlies/index.json`, {swr: 1}))} catch {}
  const sf = sfx(ref.q);
  const cand = list.filter(q => q && q.id && dist(q.start_date, ref.qStart) != null && dist(q.start_date, ref.qStart) <= DTOL)
    .sort((a, b) => (sfx(a.id) === sf ? 0 : 1) - (sfx(b.id) === sf ? 0 : 1) || dist(a.start_date, ref.qStart) - dist(b.start_date, ref.qStart));
  for (const q of cand.slice(0, 4)) {r = await attempt(q.id, 'даты'); if (r) return r}
  return null;
}
const mapCache = new Map();
const mapCached = (lang2) => {
  const k = [lang2, st.lang, st.q, st.l, st.d].join('/');
  if (!mapCache.has(k)) mapCache.set(k, mapTo(lang2).catch(e => {mapCache.delete(k); throw e}));
  return mapCache.get(k);
};
const otherLangs = () => Object.keys(LANGS).filter(k => k !== st.lang);
const sideOn = () => par.l && par.m === 'side';
function parBar() {
  const o = otherLangs();
  const bar = document.createElement('div'); bar.className = 'ssx sspar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Параллельный текст');
  bar.innerHTML = `<label for="sspl">Второй язык:</label><select id="sspl" data-sspar="l"><option value="">Выкл</option>${o.map(k => `<option value="${k}" ${par.l === k ? 'selected' : ''}>${LANGS[k]}</option>`).join('')}</select>`
    + `<select data-sspar="m" aria-label="Расположение второго текста" ${par.l ? '' : 'hidden'}><option value="side" ${par.m === 'side' ? 'selected' : ''}>Рядом (на широком экране)</option><option value="below" ${par.m === 'below' ? 'selected' : ''}>Под текстом</option></select>`;
  return bar;
}
let parTok = 0;
async function paintSecond(force) {
  const b = bodyEl(), w = b && b.parentElement; if (!b || !w || !w.classList.contains('sspw')) return;
  let box = w.querySelector('.sspb');
  if (!par.l || par.l === st.lang) {box?.remove(); root.classList.remove('sspside'); return}
  root.classList.toggle('sspside', par.m === 'side');
  const sig = [par.l, st.lang, st.q, st.l, st.d].join('/');
  if (box && box.dataset.sig === sig && !force) return;
  box?.remove();
  box = document.createElement('section'); box.className = 'sspb'; box.dataset.sig = sig; box.lang = par.l;
  box.innerHTML = `<h4>${esc(LANGS[par.l])}</h4><p class="muted" role="status">Загрузка…</p>`;
  w.append(box);
  const me = ++parTok, v0 = view, lang2 = par.l;
  const stale = () => me !== parTok || view !== v0 || !box.isConnected;
  try {
    const m = await mapCached(lang2); if (stale()) return;
    if (!m) {box.innerHTML = `<h4>${esc(LANGS[lang2])}</h4><div class="err"><b>Для этого дня нет текста на языке «${esc(LANGS[lang2])}».</b><p class="muted">Урок не найден по номеру и по датам.</p></div>`; return}
    const day = await api(`${lang2}/quarterlies/${m.q}/lessons/${m.l}/days/${m.d}/read/index.json`, {swr: 1});
    if (stale()) return;
    for (const t of arr(day.bible)) if (t && t.verses && typeof t.verses === 'object' && !curBible.some(x => x && x.name === t.name)) curBible.push(t);
    const html = clean(day.content);
    box.innerHTML = `<h4>${esc(LANGS[lang2])} · ${esc(day.title || m.dTitle)}</h4>`
      + `<div class="sspbody">${html.replace(/<[^>]*>|\s|&nbsp;/g, '') ? html : '<p class="muted">В этот день текста нет.</p>'}</div>`
      + `<p class="muted">Сопоставлено: квартал ${esc(m.q)} (${esc(m.via.q)}), урок ${esc(m.l)} (${esc(m.via.l)}), ${esc(m.dTitle || m.d)} (${esc(m.via.d)}). Ответы и выделения относятся к основному тексту.</p>`;
  } catch (e) {
    if (stale()) return;
    const [h, p] = errText(e);
    box.innerHTML = `<h4>${esc(LANGS[lang2])}</h4><div class="err"><b>${esc(h)}</b><p class="muted">${esc(p)}</p><button class="row" data-sspar="retry" style="width:auto">Повторить</button></div>`;
  }
}
function scanDay() {
  const b = bodyEl(); if (!b) return;
  let w = b.parentElement;
  if (!w || !w.classList.contains('sspw')) {w = document.createElement('div'); w.className = 'sspw'; b.before(w); w.append(b)}
  if (!root.querySelector('.sspar')) {const fold=root.querySelector('.ssToolsFold');if(fold)fold.append(parBar());else w.before(parBar())}
  // кнопка конспекта дня
  const t = root.querySelector('.sstools [data-ssact="exp-day"]');
  if (t && !root.querySelector('[data-ssx="plan-day"]')) t.insertAdjacentHTML('afterend', '<button data-ssx="plan-day">📋 Конспект дня</button>');
  paintSecond();
}
root.addEventListener('change', e => {
  const s = e.target.closest('[data-sspar]'); if (!s || s.tagName !== 'SELECT') return;
  if (s.dataset.sspar === 'l') par.l = LANGS[s.value] && s.value !== st.lang ? s.value : '';
  else par.m = s.value === 'below' ? 'below' : 'side';
  savePar();
  const m = root.querySelector('select[data-sspar="m"]'); if (m) m.hidden = !par.l;
  paintSecond(true);
});
root.addEventListener('click', e => {if (e.target.closest('button[data-sspar="retry"]')) paintSecond(true)});

// ---------- (2) скачать квартал для офлайна ----------
const OFFDB = 'slovo-ss-off', OFFST = 'pages', LSO = 'slovo.sso.', MAXOFF = 300e6, LSCAP = 2.5e6;
const quotaErr = () => {try {return new DOMException('quota', 'QuotaExceededError')} catch {const e = new Error('quota'); e.name = 'QuotaExceededError'; return e}};
const isQuota = e => !!e && (e.name === 'QuotaExceededError' || /quota/i.test(String(e.message || '')));
let idbP = null;
const idbOpen = () => idbP ||= new Promise((ok, no) => {
  let r; try {if (!window.indexedDB) throw new Error('noidb'); r = indexedDB.open(OFFDB, 1)} catch (e) {no(e); return}
  r.onupgradeneeded = () => {r.result.createObjectStore(OFFST)};
  r.onsuccess = () => {const db = r.result; db.onversionchange = () => {db.close(); idbP = null}; ok(db)};
  r.onerror = () => no(r.error || new Error('idb')); r.onblocked = () => no(new Error('blocked'));
}).catch(e => {idbP = null; throw e});
const idbRun = (mode, fn) => idbOpen().then(db => new Promise((ok, no) => {
  let tx, res; try {tx = db.transaction(OFFST, mode); res = fn(tx.objectStore(OFFST))} catch (e) {no(e); return}
  tx.oncomplete = () => ok(res && 'result' in res ? res.result : res);
  tx.onerror = () => no(tx.error || new Error('tx')); tx.onabort = () => no(tx.error || new Error('abort'));
}));
const IDBS = {
  get: k => idbRun('readonly', s => s.get(k)),
  put: (k, v) => idbRun('readwrite', s => s.put(v, k)),
  del: ks => idbRun('readwrite', s => {ks.forEach(k => s.delete(k))}),
  keys: () => idbRun('readonly', s => s.getAllKeys()),
};
// запасное хранилище, если IndexedDB недоступна (приватный режим и т.п.): localStorage с жёстким потолком, чтобы не вытеснить личные записи
const lsKeys = () => {const r = []; try {for (let i = 0; i < localStorage.length; i++) {const k = localStorage.key(i); if (k && k.startsWith(LSO)) r.push(k.slice(LSO.length))}} catch {} return r};
const LSS = {
  get: async k => localStorage.getItem(LSO + k),
  put: async (k, v) => {
    let used = 0; for (const x of lsKeys()) if (x !== k) used += (localStorage.getItem(LSO + x) || '').length;
    if (used + String(v).length > LSCAP) throw quotaErr();
    localStorage.setItem(LSO + k, v);
  },
  del: async ks => {ks.forEach(k => localStorage.removeItem(LSO + k))},
  keys: async () => lsKeys(),
};
let store = IDBS, backend = 'idb';
const have = new Set(), mans = new Map();
const qPath = (lang, q) => `${lang}/quarterlies/${q}/index.json`;
const lPath = (lang, q, l) => `${lang}/quarterlies/${q}/lessons/${l}/index.json`;
const dPath = (lang, q, l, d) => `${lang}/quarterlies/${q}/lessons/${l}/days/${d}/read/index.json`;
const mKey = (lang, q) => '#man:' + lang + '/' + q;
let offReady = null;
const offInit = () => offReady ||= (async () => {
  try {await idbOpen()} catch {store = LSS; backend = 'ls'}
  const ks = await store.keys().catch(() => []);
  for (const k of ks) {
    if (k.startsWith('#man:')) {
      try {const m = JSON.parse(await store.get(k)); if (m && m.lang && m.q) mans.set(m.lang + '/' + m.q, m)} catch {}
    } else have.add(k);
  }
  navigator.storage?.persist?.().catch(() => {});
})().then(() => offUi(), () => {});
offHook = {
  ready: () => offInit(),
  has: p => have.has(p),
  get: async p => {const t = await store.get(p); return t ? JSON.parse(t) : null},
  refresh: (p, j) => {store.put(p, JSON.stringify(j)).catch(() => {})},
};
function qStatus(lang, q) {
  const m = mans.get(lang + '/' + q); if (!m) return null;
  let tot = 1, got = have.has(qPath(lang, q)) ? 1 : 0, lessons = 0, doneL = 0;
  for (const [l, ds] of Object.entries(m.lessons || {})) {
    lessons++; let lg = have.has(lPath(lang, q, l)) ? 1 : 0; tot += 1 + ds.length; got += lg;
    let dg = 0; for (const d of ds) if (have.has(dPath(lang, q, l, d))) dg++;
    got += dg; if (lg && dg === ds.length) doneL++;
  }
  return {tot, got, lessons, doneL, bytes: m.bytes || 0, fail: m.fail || 0, complete: got === tot && lessons > 0, at: m.at};
}
const lessonOff = (lang, q, l) => {
  const m = mans.get(lang + '/' + q), ds = m && m.lessons && m.lessons[l]; if (!ds) return false;
  return have.has(lPath(lang, q, l)) && ds.every(d => have.has(dPath(lang, q, l, d)));
};
const totalBytes = () => [...mans.values()].reduce((s, m) => s + (m.bytes || 0), 0);

// задание: одно за раз, пауза/продолжить/отмена
let job = null, confirmDel = '', offTimer = 0, srMsg = '';
const wait = ms => new Promise(r => setTimeout(r, ms));
class Stop extends Error {}
function jobGate() {
  return new Promise((ok, no) => {
    const chk = () => {
      if (!job || job.cancel) return no(new Stop());
      if (!job.paused) return ok();
      job.waiters.push(chk);
    };
    chk();
  });
}
function setPause(v, auto, why) {
  if (!job || job.state === 'done') return;
  job.paused = v; job.auto = v ? !!auto : false; job.why = v ? why || '' : '';
  if (!v) {const w = job.waiters.splice(0); w.forEach(f => f())}
  if (job.state !== 'stopping') job.state = v ? 'paused' : 'run';
  sr(v ? 'Загрузка на паузе' : 'Загрузка продолжается'); offUi();
}
function sr(t) {srMsg = t; const e = root.querySelector('.ssoff .sr'); if (e) e.textContent = t}
async function fetchOff(p) {
  for (let a = 0; a < 3; a++) {
    await jobGate();
    if (navigator.onLine === false) {setPause(true, true, 'Нет сети'); a--; continue}
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 15000);
    job.acs.add(ac);
    try {
      const r = await fetch(API + p, {cache: 'no-cache', signal: ac.signal});
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const t = await r.text(), j = JSON.parse(t);
      if (!nonEmpty(j)) return null;
      return {t, j};
    } catch (e) {
      if (job.cancel) throw new Stop();
      if (a === 2) return null;
      await wait(400 * 2 ** a);
    } finally {clearTimeout(tm); job.acs.delete(ac)}
  }
  return null;
}
async function offPut(p, t) {
  if (job.bytes + t.length > MAXOFF) throw Object.assign(quotaErr(), {why: 'limit'});
  if (++job.puts % 8 === 1) {
    try {const e = await navigator.storage?.estimate?.(); if (e && e.quota && e.usage + 6e6 > e.quota * 0.92) throw Object.assign(quotaErr(), {why: 'space'})} catch (x) {if (isQuota(x)) throw x}
  }
  await store.put(p, t);
  have.add(p);
}
async function getJ(p, t) { // индекс или день: из хранилища, иначе из сети
  if (have.has(p)) {try {const s = await store.get(p); if (s) return JSON.parse(s)} catch {}}
  const r = await fetchOff(p);
  if (!r) {job.fail++; return null}
  await offPut(p, r.t); job.bytes += r.t.length; t.bytes += r.t.length; job.done++;
  return r.j;
}
async function pool(n, items, fn) {
  let i = 0, err = null;
  await Promise.all(Array.from({length: Math.min(n, items.length)}, async () => {
    while (!err && i < items.length) {
      const it = items[i++];
      try {await jobGate(); await fn(it)} catch (e) {err = err || e}
    }
  }));
  if (err) throw err;
}
async function saveMans(targets) {
  for (const t of targets) {
    t.man.bytes = t.bytes; t.man.at = Date.now(); t.man.fail = job.fail;
    mans.set(t.lang + '/' + t.q, t.man);
    try {await store.put(mKey(t.lang, t.q), JSON.stringify(t.man))} catch {}
  }
}
async function runJob() {
  let fin = 'done';
  try {
    job.state = 'prep'; offUi();
    const items = [];
    for (const t of job.targets) {
      const prev = mans.get(t.lang + '/' + t.q);
      t.bytes = prev ? prev.bytes || 0 : 0;
      t.man = {lang: t.lang, q: t.q, lessons: {}, bytes: t.bytes, at: Date.now(), fail: 0};
      const qj = await getJ(qPath(t.lang, t.q), t);
      if (!qj) throw Object.assign(new Error('noq'), {why: 'noq'});
      const ls = arr(qj.lessons).filter(x => x && x.id != null);
      items.push(qPath(t.lang, t.q));
      await pool(3, ls, async les => {
        const lj = await getJ(lPath(t.lang, t.q, les.id), t);
        const ds = lj ? arr(lj.days).map(x => String(x.id)) : [];
        t.man.lessons[String(les.id)] = ds;
        items.push(lPath(t.lang, t.q, les.id), ...ds.map(d => dPath(t.lang, t.q, les.id, d)));
        job.items = items.length; offUi();
      });
    }
    await saveMans(job.targets);
    job.total = items.length; job.done = items.filter(p => have.has(p)).length; job.state = 'run'; offUi();
    const days = job.targets.flatMap(t => Object.entries(t.man.lessons).flatMap(([l, ds]) => ds.map(d => ({t, p: dPath(t.lang, t.q, l, d)})))).filter(x => !have.has(x.p));
    await pool(3, days, async x => {
      const r = await fetchOff(x.p);
      if (!r) {job.fail++; offUi(); return}
      await offPut(x.p, r.t); job.bytes += r.t.length; x.t.bytes += r.t.length; job.done++; offUi();
    });
    fin = 'done';
  } catch (e) {
    if (e instanceof Stop) fin = 'cancel';
    else {fin = 'error'; job.err = isQuota(e) ? (e.why === 'limit' ? 'Достигнут предел офлайн-хранилища.' : 'Не хватает места на устройстве. Скачанное сохранено.') : e.why === 'noq' ? 'Квартал не найден на сервере.' : 'Не удалось скачать: ' + (e.message || 'ошибка')}
  }
  try {await saveMans(job.targets)} catch {}
  job.state = fin;
  const j = job; j.acs.forEach(a => a.abort());
  sr(j.state === 'done' ? (j.fail ? 'Скачано с ошибками' : 'Квартал скачан') : j.state === 'cancel' ? 'Загрузка отменена' : j.err || '');
  offUi(); decorateOff();
}
async function startOff(targets) {
  if (job && !['done', 'cancel', 'error'].includes(job.state)) return;
  await offInit();
  job = {state: 'prep', paused: false, auto: false, cancel: false, waiters: [], acs: new Set(), targets, done: 0, total: 0, fail: 0, bytes: 0, puts: 0, items: 0};
  confirmDel = ''; offUi();
  job.p = runJob();
}
async function startHere() {
  const targets = [{lang: st.lang, q: st.q}];
  if (par.l && par.l !== st.lang) {
    try {
      const j = await api(`${st.lang}/quarterlies/${st.q}/index.json`, {swr: 1});
      const m = await mapTo(par.l, {q: st.q, l: arr(j.lessons)[0]?.id, lStart: arr(j.lessons)[0]?.start_date, qStart: j.quarterly?.start_date || arr(j.lessons)[0]?.start_date, dDate: ''});
      if (m) targets.push({lang: m.lang, q: m.q});
    } catch {}
  }
  startOff(targets);
}
async function deleteOff(all) {
  await offInit();
  if (job && !['done', 'cancel', 'error'].includes(job.state)) {job.cancel = true; job.acs.forEach(a => a.abort()); setPause(false); await job.p}
  const pre = all ? '' : st.lang + '/quarterlies/' + st.q + '/';
  const del = [];
  for (const k of [...have]) if (!pre || k.startsWith(pre)) {del.push(k); have.delete(k)}
  for (const [k, m] of [...mans]) if (all || k === st.lang + '/' + st.q) {del.push(mKey(m.lang, m.q)); mans.delete(k)}
  for (let i = 0; i < del.length; i += 200) await store.del(del.slice(i, i + 200)).catch(() => {});
  if (all) { // заодно кэш открытых уроков: он пересоздаётся сам, личные записи не затрагиваются
    try {Object.keys(localStorage).filter(k => k.startsWith('slovo.ssc.')).forEach(k => localStorage.removeItem(k))} catch {}
    mem.clear();
  }
  root.querySelectorAll('.ssoffb').forEach(el => el.remove());
  confirmDel = ''; job = null; sr(all ? 'Офлайн-хранилище очищено' : 'Скачанное удалено'); offUi(); decorateOff();
}
function panelHtml() {
  const q = st.q, s = qStatus(st.lang, q), act = job && !['done', 'cancel', 'error'].includes(job.state);
  const mine = job && job.targets.some(t => t.lang === st.lang && t.q === q);
  let txt = '', bar = null, bt = '';
  const b = (a, t, c) => `<button data-ssoff="${a}" ${c ? `class="${c}"` : ''}>${t}</button>`;
  if (act) {
    const pr = job.total ? Math.min(100, Math.round(100 * job.done / job.total)) : 0;
    bar = job.total ? pr : null;
    const who = mine ? '' : ' (другой квартал)';
    txt = job.state === 'stopping' ? 'Останавливаю…' : job.state === 'prep' ? `Читаю список уроков…${job.items ? ' ' + job.items : ''}` : job.paused ? `Пауза${job.why ? ': ' + esc(job.why) : ''}: ${job.done} из ${job.total}${who}` : `Скачиваю: ${job.done} из ${job.total} (${pr}%)${who}`;
    bt = job.state === 'stopping' ? '' : (job.paused ? b('resume', 'Продолжить', 'go') : b('pause', 'Пауза')) + b('cancel', 'Отмена');
  } else {
    if (job && job.state === 'error' && mine) txt += `<b>${esc(job.err)}</b> `;
    if (job && job.state === 'done' && mine && job.fail) txt += `<b>Не получены файлов: ${job.fail}.</b> `;
    if (s && s.complete) {txt += `<b>Скачано: ${s.got} из ${s.tot}</b> · ${fmtMB(s.bytes)}. Квартал открывается без сети.`; bar = 100}
    else if (s) {txt += `Скачано ${s.got} из ${s.tot}.`; bar = Math.round(100 * s.got / s.tot); bt += b('start', 'Докачать', 'go')}
    else {txt += 'Квартал можно сохранить на устройстве и читать без сети.'; bt += b('start', '⬇ Скачать квартал для офлайна', 'go')}
    if (s) bt += confirmDel === 'q' ? `<span>Удалить скачанное?</span>` + b('delyes', 'Да, удалить') + b('delno', 'Нет') : b('del', 'Удалить скачанное');
  }
  const all = mans.size ? `<div class="sub">Всего скачано кварталов: ${mans.size} · ${fmtMB(totalBytes())}${backend === 'ls' ? ' (резервное хранилище, лимит 2,5 МБ)' : ''}. ${confirmDel === 'all' ? `Очистить всё? ${b('delallyes', 'Да, очистить')}${b('delno', 'Нет')}` : b('delall', 'Очистить офлайн-кэш')}</div>` : '';
  const barH = bar == null && !act ? '' : `<div class="bar" role="progressbar" aria-label="Загрузка квартала" aria-valuemin="0" aria-valuemax="100" ${bar == null ? '' : `aria-valuenow="${bar}"`}><i style="width:${bar || 0}%"></i></div>`;
  return `<div class="sr" role="status" aria-live="polite">${esc(srMsg)}</div><div>${txt}</div>${barH}<div class="bt">${bt}</div>${all}`;
}
function offUi() {
  if (offTimer) return;
  offTimer = setTimeout(() => {
    offTimer = 0;
    const p = root.querySelector('.ssoff'); if (p) p.innerHTML = panelHtml();
    decorateOff();
  }, 120);
}
function decorateOff() {
  if (!view) return;
  const tag = (el, t, lab) => {
    if (!el || el.querySelector('.ssoffb')) return;
    const b = el.querySelector('b'); if (!b) return;
    const s = document.createElement('span'); s.className = 'tag ssoffb'; s.textContent = t; s.setAttribute('aria-label', lab); b.append(s);
  };
  if (view.startsWith('quarters')) root.querySelectorAll('.row[data-ssq]').forEach(r => {const s = qStatus(st.lang, r.dataset.ssq); if (s && s.complete) tag(r, '⬇ офлайн', 'скачан для чтения без сети')});
  else if (view.startsWith('lessons:')) root.querySelectorAll('.row[data-ssl]').forEach(r => {if (lessonOff(st.lang, st.q, r.dataset.ssl)) tag(r, '⬇', 'скачан для чтения без сети')});
  else if (view.startsWith('days:')) root.querySelectorAll('.row[data-ssd]').forEach(r => {if (r.dataset.ssd && have.has(dPath(st.lang, st.q, st.l, r.dataset.ssd))) tag(r, '⬇', 'скачан для чтения без сети')});
}
function scanLessons() {
  offInit();
  if (!root.querySelector('.ssoff')) {
    const d = document.createElement('div'); d.className = 'ssoff'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Офлайн'); d.innerHTML = panelHtml();
    const a = root.querySelector('.ssin > p.muted:not([data-ssoff])') || root.querySelector('.ssin > header'); a && a.after(d);
  }
  decorateOff();
}
root.addEventListener('click', e => {
  const t = e.target.closest('[data-ssoff]'); if (!t) return;
  const a = t.dataset.ssoff;
  if (a === 'start') startHere();
  else if (a === 'pause') setPause(true, false);
  else if (a === 'resume') setPause(false);
  else if (a === 'cancel') {if (job && !['done', 'cancel', 'error'].includes(job.state)) {job.cancel = true; job.acs.forEach(x => x.abort()); setPause(false); job.state = 'stopping'; offUi()}}
  else if (a === 'del') {confirmDel = 'q'; offUi()}
  else if (a === 'delall') {confirmDel = 'all'; offUi()}
  else if (a === 'delno') {confirmDel = ''; offUi()}
  else if (a === 'delyes') deleteOff(false);
  else if (a === 'delallyes') deleteOff(true);
  const p = root.querySelector('.ssoff'); if (p) p.innerHTML = panelHtml();
});
addEventListener('offline', () => {if (job && job.state === 'run') setPause(true, true, 'Нет сети')});
addEventListener('online', () => {if (job && job.paused && job.auto) setPause(false)});
offInit();

// ---------- (3) конспект урока ----------
const mdNode = n => {
  if (n.nodeType === 3) return n.data.replace(/\s+/g, ' ');
  if (n.nodeType !== 1) return '';
  const t = n.tagName, kids = () => [...n.childNodes].map(mdNode).join('');
  const wrap = m => {const k = kids(), r = /^(\s*)([\s\S]*?)(\s*)$/.exec(k); return r[2] ? r[1] + m + r[2] + m + r[3] : k};
  switch (t) {
    case 'H1': case 'H2': case 'H3': return '\n\n#### ' + kids().trim() + '\n\n';
    case 'H4': case 'H5': case 'H6': return '\n\n##### ' + kids().trim() + '\n\n';
    case 'P': case 'DIV': case 'SECTION': return '\n\n' + kids().trim() + '\n\n';
    case 'BR': return '  \n';
    case 'HR': return '\n\n---\n\n';
    case 'STRONG': case 'B': return wrap('**');
    case 'EM': case 'I': return wrap('*');
    case 'SUP': return '<sup>' + kids().trim() + '</sup>';
    case 'BLOCKQUOTE': return '\n\n' + kids().trim().split('\n').map(l => '> ' + l).join('\n') + '\n\n';
    case 'UL': case 'OL': {
      const it = [...n.children].filter(c => c.tagName === 'LI').map((li, i) => (t === 'OL' ? (i + 1) + '. ' : '- ') + mdNode(li).trim().replace(/\n/g, '\n   '));
      return '\n\n' + it.join('\n') + '\n\n';
    }
    case 'TABLE': {
      const rows = [...n.querySelectorAll('tr')].map(r => '| ' + [...r.children].map(c => norm(c.textContent).replace(/\|/g, '/')).join(' | ') + ' |');
      if (rows.length) rows.splice(1, 0, '|' + ' --- |'.repeat((rows[0].match(/\|/g).length - 1)));
      return '\n\n' + rows.join('\n') + '\n\n';
    }
    case 'A': {const h = n.getAttribute('href'), k = kids(); return h && /^https?:/.test(h) && k.trim() ? `[${k.trim()}](${h})` : k}
    default: return kids();
  }
};
const toMd = el => mdNode(el).replace(/\n{3,}/g, '\n\n').trim();
const lines = (el, s) => {const parts = String(s).split('\n'); parts.forEach((x, i) => {if (i) el.append(document.createElement('br')); el.append(document.createTextNode(x))})};
function qBlocks(box) {return [...box.querySelectorAll('p,li,blockquote')].filter(el => !el.querySelector('p,li,blockquote') && QRE.test(el.textContent.trim()))}
function buildDay(d, j, nkey, tkey2) {
  const o = {id: String(d.id), title: (j && j.title) || d.title || 'День ' + d.id, date: (j && j.date) || d.date || '', err: !j, box: null, g: '', hl: [], orph: [], nq: 0};
  const note = load(nkey, true), tn = LS.get(tkey2, {});
  if (j) {
    const box = document.createElement('div'); box.innerHTML = clean(j.content);
    const bl = qBlocks(box), a = note.a, m = note.m, used = new Set(), key = new Array(bl.length).fill(null);
    const sn = s => norm(s).slice(0, 80), txt = bl.map(el => norm(el.textContent));
    o.nq = bl.length;
    const has = k => a[k] && a[k].trim();
    bl.forEach((el, n) => {const k = 'q' + n; if (has(k) && (!m[k] || sn(m[k]) === sn(txt[n]))) {key[n] = k; used.add(k)}});
    bl.forEach((el, n) => {if (!key[n]) {const k = Object.keys(a).find(x => /^q\d+$/.test(x) && !used.has(x) && has(x) && m[x] && sn(m[x]) === sn(txt[n])); if (k) {key[n] = k; used.add(k)}}});
    bl.forEach((el, n) => {
      const ans = key[n] ? a[key[n]].trim() : '', th = (tn['q' + n] || '').trim();
      const lab = document.createElement('strong'); lab.className = 'spn'; lab.textContent = 'Вопрос ' + (n + 1) + '. ';
      el.insertBefore(lab, el.firstChild);
      if (ans || th) {
        const bq = document.createElement('blockquote'); bq.className = 'spq';
        for (const [t, v] of [['Мой ответ: ', ans], ['Заметка учителя: ', th]]) if (v) {const p = document.createElement('p'), s = document.createElement('strong'); s.textContent = t; p.append(s); lines(p, v); bq.append(p)}
        if (el.tagName === 'LI') el.append(bq); else el.after(bq);
      }
    });
    o.box = box;
    for (const [k, v] of Object.entries(a)) if (/^o/.test(k) && v.trim()) o.orph.push([m[k] || '', v.trim()]);
    for (const k of Object.keys(a)) if (/^q\d+$/.test(k) && !used.has(k) && has(k)) o.orph.push([m[k] || '', a[k].trim()]);
  } else {
    for (const [k, v] of Object.entries(note.a)) if (/^q\d+$/.test(k) && v.trim()) o.orph.push([note.m[k] || k, v.trim()]);
  }
  o.g = (note.a.g || '').trim();
  o.hl = note.h.filter(h => h.x).map(h => [SQ[h.c], norm(h.x)]);
  return o;
}
async function buildPlan(scope) {
  flushNow();
  const lang = st.lang, q = st.q, l = st.l, base = `${lang}/quarterlies/${q}/lessons/${l}/`;
  const lj = await api(base + 'index.json', {swr: 1});
  const qj = await api(`${lang}/quarterlies/${q}/index.json`, {swr: 1}).catch(() => null);
  let ds = arr(lj.days); if (scope === 'day') ds = ds.filter(x => String(x.id) === String(st.d));
  const days = await Promise.all(ds.map(async d => {
    let j = null; try {j = await api(base + `days/${d.id}/read/index.json`, {swr: 1})} catch {}
    return buildDay(d, j, NK + [lang, q, l, d.id].join('/'), 't.' + [lang, q, l, d.id].join('/'));
  }));
  return {scope, lang, q, l, d: st.d, title: lj.lesson?.title || 'Урок ' + l, qTitle: qj?.quarterly?.title || '', start: lj.lesson?.start_date || '', end: lj.lesson?.end_date || '', days};
}
const planHead = P => {
  const meta = [P.qTitle, P.start && P.end ? P.start + ' – ' + P.end : '', LANGS[P.lang]].filter(Boolean).join(' · ');
  return {title: P.scope === 'day' && P.days[0] ? `${P.title} — ${P.days[0].title}` : P.title, meta: `${meta} · конспект от ${stamp()}`};
};
function planMd(P) {
  const h = planHead(P);
  let o = `# ${h.title}\n\n_Слово · Субботняя школа · ${h.meta}_\n`;
  if (P.scope !== 'day') o += '\n**Содержание:** ' + P.days.map(d => d.title).join(' · ') + '\n';
  for (const d of P.days) {
    o += `\n## ${d.title}${d.date ? ' — ' + d.date : ''}\n`;
    o += d.err ? '\n_Текст дня недоступен (нет сети и нет сохранённой копии)._\n' : '\n' + toMd(d.box) + '\n';
    const q = s => s.split('\n').map(x => '> ' + x).join('\n');
    if (d.g) o += `\n**Мои заметки к дню:**\n\n${q(d.g)}\n`;
    if (d.hl.length) o += `\n**Выделения:**\n\n` + d.hl.map(([c, t]) => `- ${c} ${t}`).join('\n') + '\n';
    for (const [m, v] of d.orph) o += `\n**Ответ к прежнему вопросу${m ? ' «' + m + '»' : ''}:**\n\n${q(v)}\n`;
  }
  return o.replace(/\n{3,}/g, '\n\n');
}
function planHtml(P) {
  const h = planHead(P);
  let o = `<article class="spdoc"><h1>${esc(h.title)}</h1><p class="meta">Слово · Субботняя школа · ${esc(h.meta)}</p>`;
  for (const d of P.days) {
    o += `<section class="spday"><h2>${esc(d.title)}${d.date ? ' — ' + esc(d.date) : ''}</h2>`;
    o += d.err ? '<p><i>Текст дня недоступен (нет сети и нет сохранённой копии).</i></p>' : `<div class="spbody">${d.box.innerHTML}</div>`;
    if (d.g) o += `<blockquote class="spq"><p><strong>Мои заметки к дню: </strong>${esc(d.g).replace(/\n/g, '<br>')}</p></blockquote>`;
    if (d.hl.length) o += `<h3>Выделения</h3><ul class="hl">${d.hl.map(([c, t]) => `<li>${c} ${esc(t)}</li>`).join('')}</ul>`;
    for (const [m, v] of d.orph) o += `<blockquote class="spq"><p><strong>Ответ к прежнему вопросу${m ? ' «' + esc(m) + '»' : ''}: </strong>${esc(v).replace(/\n/g, '<br>')}</p></blockquote>`;
    o += '</section>';
  }
  return o + '</article>';
}
function printHtml(html, title) {
  const pr = document.getElementById('ssPrint') || mkdivX('ssPrint');
  pr.innerHTML = html;
  const t0 = document.title; document.title = title;
  const done = () => {document.title = t0; pr.innerHTML = ''; removeEventListener('afterprint', done)};
  addEventListener('afterprint', done);
  window.print();
}
async function openPlan(scope) {
  if (!st.q || !st.l || (scope === 'day' && !st.d)) return;
  toast('Собираю конспект…');
  try {
    const P = await buildPlan(scope), h = planHead(P);
    const md = planMd(P), html = planHtml(P);
    toastEl.classList.remove('on');
    showOut({title: scope === 'day' ? 'Конспект дня' : 'Конспект урока', text: md, name: `slovo-konspekt-${st.q}-${st.l}${scope === 'day' ? '-' + st.d : ''}.md`, mime: 'text/markdown'});
    outState.print = () => printHtml(html, h.title);
    out.querySelector('.bt').insertAdjacentHTML('afterbegin', '<button data-oprint>Печать / PDF</button>');
    outSt(`Файл: ${outState.name}. «Печать / PDF» открывает системную печать с печатной версией (можно сохранить в PDF).`);
  } catch (e) {toast('Не удалось собрать конспект')}
}
out.addEventListener('click', e => {if (e.target.closest('[data-oprint]') && outState && outState.print) outState.print()});
root.addEventListener('click', e => {
  const t = e.target.closest('[data-ssx]'); if (!t) return;
  if (t.dataset.ssx === 'plan-day') openPlan('day'); else if (t.dataset.ssx === 'plan-lesson') openPlan('lesson');
});
function scanDays() {
  const t = root.querySelector('.sstools [data-ssact="exp-lesson"]');
  if (t && !root.querySelector('[data-ssx="plan-lesson"]')) t.insertAdjacentHTML('afterend', '<button data-ssx="plan-lesson">📋 Конспект урока (печать)</button>');
  decorateOff();
}

// ---------- наблюдатель ----------
let xbusy = false;
new MutationObserver(() => {
  if (xbusy || !view) return; xbusy = true;
  try {
    if (view.startsWith('day:')) scanDay();
    else if (view.startsWith('days:')) scanDays();
    else if (view.startsWith('lessons:')) scanLessons();
    else if (view.startsWith('quarters')) decorateOff();
  } catch (e) {} finally {xbusy = false}
}).observe(root, {childList: true, subtree: true});
window.__ssX = {mapTo, pickLesson, pickDay, par, mans, have, qStatus, buildPlan, planMd, planHtml, toMd, backend: () => backend, job: () => job};
}

let busy = false;
let tries = 0;
const watch = () => {
  const row = document.getElementById('modeRow');
  if (!row) {if (++tries < 200) setTimeout(watch, 300); return}
  syncTab();
  new MutationObserver(() => {if (busy) return; busy = true; try {syncTab()} finally {busy = false}}).observe(row, {childList: true, subtree: true, characterData: true});
};
watch();
// Самопроверка: window.__ss.selfcheck() в консоли. Ничего не меняет в записях и интерфейсе (пишет и сразу удаляет один пробный ключ).
function selfcheck() {
  const rows = [], add = (name, ok, info) => rows.push({name, ok: !!ok, info: info === undefined ? '' : String(info)});
  const t = (name, f) => {try {const r = f(); add(name, r === true || (r && r.ok), r && r.info)} catch (e) {add(name, false, 'исключение: ' + (e && e.message))}};
  const ids = ['ssView', 'ssPop', 'ssPal', 'ssOut', 'ssToast', 'ssSrch', 'ssQ', 'ssTm', 'ssExit'];
  t('элементы разделов на месте и id уникальны', () => {
    const bad = ids.filter(i => document.querySelectorAll('#' + i).length !== 1);
    return {ok: !bad.length, info: bad.join(',')};
  });
  t('z-index оверлеев: окно стиха выше остальных, палитра выше раздела', () => {
    const z = i => +getComputedStyle(document.getElementById(i)).zIndex || 0;
    const info = ids.map(i => i + '=' + z(i)).join(' ');
    return {ok: z('ssPop') > Math.max(z('ssOut'), z('ssSrch'), z('ssQ'), z('ssToast')) && z('ssPal') > z('ssView') && z('ssToast') >= z('ssOut'), info};
  });
  t('localStorage доступен для записи', () => {
    const k = 'slovo.ss.probe'; localStorage.setItem(k, '1'); const ok = localStorage.getItem(k) === '1'; localStorage.removeItem(k); return ok;
  });
  t('нет несохранённых записей в памяти (nmem)', () => ({ok: !Object.keys(nmem).length, info: Object.keys(nmem).length}));
  t('clean() убирает скрипты, обработчики, javascript:', () => {
    const o = clean('<p onclick=1>a<script>1</script><img src=x onerror=1><a href="javascript:alert(1)">l</a><a href="https://x.y">ok</a><svg><script>1</script></svg><iframe src=x></iframe></p>');
    return {ok: !/<script|onerror|onclick|javascript:|<img|<svg|<iframe/i.test(o) && /href="https:\/\/x\.y"/.test(o), info: o};
  });
  t('clean() переживает мусор и глубокую вложенность', () => clean(null) === '' && clean('<div>'.repeat(500) + 'x').includes('x'));
  t('parseVerse: Gen127 + «Быт. 1:27» -> 10:1:27', () => {const r = parseVerse('Gen127', 'Быт. 1:27'); return !!r && r.b === 10 && r.c === 1 && r.v === 27});
  t('parseVerse: мусор -> null', () => parseVerse('???', '') === null && parseVerse('', '') === null);
  t('esc() экранирует кавычки и теги', () => esc('<a href="x">\'') === '&lt;a href=&quot;x&quot;&gt;&#39;');
  t('sane(): враждебная запись не ломает структуру и прототип', () => {
    const o = sane({a: {q0: 'x', constructor: 'y', '__proto__': 'z', 'bad key': 'w'}, m: {q0: 'q', toString: 'v'}, h: [{s: 'a', e: 1, c: 1}, {s: 0, e: 3, c: 9}, {s: 0, e: 3, c: 2}], t: 5, qn: 'x'});
    return {ok: Object.keys(o.a).join() === 'q0' && Object.keys(o.m).join() === 'q0' && o.h.length === 1 && !({}).polluted, info: JSON.stringify(o)};
  });
  t('safeId отбрасывает пути и пустое', () => safeId('../x') === '' && safeId('a/b') === '' && safeId('..') === '' && safeId('2026-04-ay') === '2026-04-ay');
  t('даты: parseDate/inRange', () => inRange('26/12/2026', '01/01/2027', new Date(2026, 11, 30)) && !inRange('x', 'y', new Date()));
  t('текущий день: textarea соответствуют данным', () => {
    if (!cur) return {ok: true, info: 'день не открыт'};
    const bad = [...root.querySelectorAll('textarea.ssta')].filter(x => (x.value || '') !== (cur.data.a[x.dataset.ssta] || ''));
    return {ok: !bad.length, info: bad.map(x => x.dataset.ssta).join()};
  });
  t('текущий день: число меток выделений не меньше числа привязанных выделений', () => {
    if (!cur) return true;
    const n = cur.data.h.filter(h => !h.o).length, m = new Set([...root.querySelectorAll('mark.ssh')].map(x => x.dataset.i)).size;
    return {ok: m >= (n ? 1 : 0) || !n, info: n + ' выделений, ' + m + ' меток'};
  });
  t('нет рассинхрона состояния: открыт раздел <-> класс on', () => open === root.classList.contains('on'));
  t('объём служебных структур в разумных пределах', () => {
    const pc = window.__ssT && window.__ssT.stats ? window.__ssT.stats().pcache : 0;
    const info = 'mem=' + mem.size + ' hist=' + hist.length + ' pcache=' + pc + ' scrollMem=' + Object.keys(scrollMem).length;
    return {ok: mem.size <= 30 && hist.length <= 50 && pc <= 80, info};
  });
  const fails = rows.filter(r => !r.ok);
  try {
    console.groupCollapsed('Субботняя школа: самопроверка ' + (fails.length ? 'ЕСТЬ ОШИБКИ (' + fails.length + ')' : 'OK'));
    rows.forEach(r => (r.ok ? console.log : console.warn)((r.ok ? 'OK   ' : 'FAIL ') + r.name + (r.info ? ' [' + r.info + ']' : '')));
    console.groupEnd();
  } catch {}
  return {ok: !fails.length, fails: fails.map(r => r.name), rows};
}
window.__ss = {parseVerse, clean, st, sane, safeId, selfcheck};
})();
