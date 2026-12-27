// Субботняя школа внутри «Слово»: вкладка внизу рядом с «Библия».
// Уроки берутся из открытого API Adventech (sabbath-school.adventech.io), стихи открываются в Библии приложения.
(() => {
const API = 'https://sabbath-school.adventech.io/api/v2/';
// Если localStorage недоступен (приватный режим Safari, запрет cookies, квота), значения живут в памяти до перезагрузки.
const memLS = {};
const LS = {
  get(k, d) {
    try {if (k in memLS) return JSON.parse(memLS[k])} catch {}
    try {const v = localStorage.getItem('slovo.' + k); return v == null ? d : JSON.parse(v)} catch {return d}
  },
  set(k, v) {
    let s; try {s = JSON.stringify(v)} catch {return false}
    try {localStorage.setItem('slovo.' + k, s); delete memLS[k]; return true} catch {memLS[k] = s; return false}
  }
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const safeId = v => typeof v === 'string' && /^[\w.-]{1,40}$/.test(v) && !/^\.+$/.test(v) ? v : '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const LANGS = {ru: 'Русский', ro: 'Română', en: 'English'};
const CODES = {gen:10,exod:20,exo:20,lev:30,num:40,deut:50,deu:50,josh:60,jos:60,judg:70,jdg:70,ruth:80,rut:80,'1sam':90,'1sa':90,'2sam':100,'2sa':100,'1kgs':110,'1ki':110,'2kgs':120,'2ki':120,'1chr':130,'1ch':130,'2chr':140,'2ch':140,ezra:150,ezr:150,neh:160,esth:190,est:190,job:220,ps:230,psa:230,prov:240,pro:240,eccl:250,ecc:250,song:260,sng:260,isa:290,jer:300,lam:310,ezek:330,ezk:330,dan:340,hos:350,joel:360,jol:360,amos:370,amo:370,obad:380,oba:380,jonah:390,jon:390,mic:400,nah:410,hab:420,zeph:430,zep:430,hag:440,zech:450,zec:450,mal:460,matt:470,mat:470,mark:480,mrk:480,luke:490,luk:490,john:500,jhn:500,acts:510,act:510,rom:520,'1cor':530,'1co':530,'2cor':540,'2co':540,gal:550,eph:560,phil:570,php:570,col:580,'1thess':590,'1th':590,'2thess':600,'2th':600,'1tim':610,'1ti':610,'2tim':620,'2ti':620,titus:630,tit:630,phlm:640,phm:640,heb:650,jas:660,'1pet':670,'1pe':670,'2pet':680,'2pe':680,'1john':690,'1jn':690,'2john':700,'2jn':700,'3john':710,'3jn':710,jude:720,jud:720,rev:730};

const CH = {10:50,20:40,30:27,40:36,50:34,60:24,70:21,80:4,90:31,100:24,110:22,120:25,130:29,140:36,150:10,160:13,190:10,220:42,230:150,240:31,250:12,260:8,290:66,300:52,310:5,330:48,340:12,350:14,360:3,370:9,380:1,390:4,400:7,410:3,420:3,430:3,440:2,450:14,460:4,470:28,480:16,490:24,500:21,510:28,520:16,530:16,540:13,550:6,560:6,570:4,580:4,590:5,600:3,610:6,620:4,630:3,640:1,650:13,660:5,670:5,680:3,690:5,700:1,710:1,720:1,730:22};
Object.entries({genesis:10,ge:10,gn:10,ex:20,exodus:20,le:30,lv:30,nu:40,nm:40,dt:50,jsh:60,jg:70,jdgs:70,ru:80,'1s':90,'2s':100,'1k':110,'2k':120,'1c':130,'2c':140,ne:160,es:190,jb:220,psalm:230,psalms:230,pss:230,pr:240,prv:240,qoh:250,sos:260,sol:260,songs:260,is:290,je:300,eze:330,da:340,dn:340,ho:350,joe:360,am:370,ob:380,jnh:390,mi:400,na:410,hb:420,zp:430,hg:440,zc:450,ml:460,mt:470,mk:480,mr:480,lk:490,lu:490,jn:500,joh:500,ac:510,ro:520,rm:520,ga:550,ep:560,ph:570,pp:570,cl:580,'1thes':590,'2thes':600,tt:630,phile:640,he:650,hebr:650,jm:660,jam:660,jms:660,'1pt':670,'2pt':680,'1joh':690,'2joh':700,'3joh':710,jd:720,re:730,revelation:730,apoc:730}).forEach(([k, v]) => {CODES[k] = v});

const st = Object.assign({lang: 'ru', q: '', l: '', d: '', v: '', at: 0}, (v => v && typeof v === 'object' && !Array.isArray(v) ? v : {})(LS.get('ss', {})));
if (!LANGS[st.lang]) st.lang = 'ru';
for (const k of ['q', 'l', 'd', 'v']) st[k] = safeId(st[k]);
if (!Number.isFinite(st.at)) st.at = 0;
if (!st.q) {st.l = ''; st.d = ''} else if (!st.l) st.d = '';
let curBible = [], open = false, qList = null, view = null, token = 0, scrollMem = {}, fromCache = false;
const save = () => {st.at = Date.now(); LS.set('ss', {lang: st.lang, q: st.q, l: st.l, d: st.d, v: st.v, at: st.at})};

// кэш: в памяти (последние 30 ответов) и в localStorage (до 90 записей, старые вытесняются)
const seen = new Set(), mem = new Map(), IDX = 'slovo.ssc.idx', MAXLS = 90;
let offHook = null; // подключается блоком «Офлайн» ниже: скачанные пути читаются из IndexedDB
const readIdx = () => {try {return JSON.parse(localStorage.getItem(IDX)) || {}} catch {return {}}};
function lsPut(key, j) {
  const txt = JSON.stringify(j);
  let idx = readIdx();
  const trim = n => {
    const ks = Object.keys(idx).sort((a, b) => idx[a] - idx[b]);
    ks.slice(0, n).forEach(k => {delete idx[k]; try {localStorage.removeItem('slovo.' + k)} catch {}});
  };
  const over = Object.keys(idx).length - MAXLS + 1;
  if (over > 0) trim(over);
  for (let i = 0; i < 4; i++) {
    try {localStorage.setItem('slovo.' + key, txt); idx[key] = Date.now(); localStorage.setItem(IDX, JSON.stringify(idx)); return}
    catch {if (!Object.keys(idx).length) return; trim(10)}
  }
  try {localStorage.setItem(IDX, JSON.stringify(idx))} catch {}
}
function cached(key) {
  if (mem.has(key)) return mem.get(key);
  try {const c = localStorage.getItem('slovo.' + key); if (c) {const j = JSON.parse(c); if (nonEmpty(j)) return j}} catch {}
  return null;
}
const nonEmpty = j => Array.isArray(j) ? j.length > 0 : !!j && typeof j === 'object' && Object.keys(j).length > 0;
async function api(path, opt = {}) {
  const key = 'ssc.' + path;
  let hit = cached(key);
  const t0 = token;
  // флаг «показана копия» ставит только вызов, начатый на текущем экране (устаревший ответ не должен пачкать новый экран)
  const mark = () => {if (!opt.quiet && !opt.nofc && t0 === token) fromCache = true};
  if (!hit && offHook) {await offHook.ready().catch(() => {}); if (offHook.has(path)) {hit = await offHook.get(path).catch(() => null); if (hit) mem.set(key, hit)}}
  if (hit && navigator.onLine === false) {mark(); return hit}
  if (hit && opt.swr) {
    if (!seen.has(key)) {seen.add(key); setTimeout(() => api(path, {quiet: 1}).catch(() => {}), 2000)}
    return hit;
  }
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), opt.timeout || 9000);
  try {
    const r = await fetch(API + path, {cache: 'no-cache', signal: ac.signal});
    if (!r.ok) {const e = new Error('HTTP ' + r.status); e.status = r.status; throw e}
    const j = await r.json();
    if (!nonEmpty(j)) {const e = new Error('empty'); e.empty = true; throw e}
    mem.set(key, j); if (mem.size > 30) mem.delete(mem.keys().next().value);
    lsPut(key, j);
    if (offHook && offHook.has(path)) offHook.refresh(path, j);
    return j;
  } catch (e) {
    if (hit && !e.empty) {mark(); return hit}
    if (e.name === 'AbortError') {e.timeout = true}
    throw e;
  } finally {clearTimeout(tm)}
}
const errText = e => e?.status === 404 ? ['Урок не найден.', 'Для этого языка или квартала данных нет. Выберите другой квартал или язык.']
  : e?.empty ? ['Сервер вернул пустой ответ.', 'Попробуйте позже или выберите другой язык.']
  : navigator.onLine === false ? ['Нет сети.', 'Этот урок ещё не сохранён на устройстве. Ранее открытые уроки доступны без сети.']
  : e?.timeout ? ['Сервер долго не отвечает.', 'Проверьте интернет и повторите.']
  : e?.status ? ['Ошибка сервера (' + e.status + ').', 'Повторите через минуту.']
  : ['Не удалось загрузить.', 'Нужен интернет. Ранее открытые уроки доступны без сети.'];

// ссылка вида «Gen127» + видимый текст «Быт. 1:27, 28» -> книга/глава/стих приложения
function parseVerse(attr, text) {
  const parts = String(attr || '').split(/[-,;–]/).map(x => x.trim()).filter(Boolean);
  for (const part of parts) {const r = parseOne(part, text); if (r) return r}
  return null;
}
function parseOne(first, text) {
  const m = first.replace(/\./g, '').match(/^(\d?\s?[A-Za-z]+?)\s*(\d+)(?::(\d+))?$/);
  if (!m) return null;
  const b = CODES[m[1].replace(/\s/g, '').toLowerCase()];
  if (!b) return null;
  const max = CH[b] || 150, D = m[2];
  const ok = (c, v) => c >= 1 && c <= max && v >= 1 && v <= 176;
  let c, v;
  if (m[3]) {c = +D; v = +m[3]}
  else {
    const t = String(text || '').match(/(\d+)\s*:\s*(\d+)/);
    if (t && t[1] + t[2] === D && ok(+t[1], +t[2])) {c = +t[1]; v = +t[2]}
    else if (max === 1) {c = 1; v = D.length > 1 && D[0] === '1' ? +D.slice(1) : +D}
    else if (D.length > 1 && !/:/.test(String(text || '')) && new RegExp('(^|\\D)' + D + '(?!\\d)').test(String(text || '')) && ok(+D, 1)) {c = +D; v = 1}
    else if (D.length === 1) {c = +D; v = 1}
    else {
      const cands = [];
      for (let i = 1; i < D.length; i++) {
        const cs = D.slice(0, i), vs = D.slice(i);
        if (cs[0] === '0' || vs[0] === '0') continue;
        if (ok(+cs, +vs)) cands.push({c: +cs, v: +vs, w: vs.length === 2 ? 0 : vs.length === 1 ? 1 : 2});
      }
      cands.sort((x, y) => x.w - y.w || y.c - x.c);
      if (cands[0]) {c = cands[0].c; v = cands[0].v}
      else if (ok(+D, 1)) {c = +D; v = 1}
    }
  }
  if (!ok(c, v)) return null;
  return {b, c, v};
}

// белый список тегов; всё остальное снимается (содержимое остаётся), опасное удаляется вместе с содержимым
const OK = new Set('P BR H1 H2 H3 H4 H5 H6 UL OL LI BLOCKQUOTE B STRONG I EM U S DEL INS SUP SUB SPAN DIV TABLE THEAD TBODY TFOOT TR TD TH CAPTION COLGROUP COL HR SMALL DL DT DD PRE CODE FIGURE FIGCAPTION ABBR CITE Q BIG CENTER FONT'.split(' '));
const DROP = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|IMG|PICTURE|LINK|META|FORM|INPUT|BUTTON|SELECT|OPTION|TEXTAREA|SVG|MATH|VIDEO|AUDIO|SOURCE|TRACK|CANVAS|NOSCRIPT|TEMPLATE|FRAME|FRAMESET|APPLET|BASE|HEAD|TITLE|DIALOG|MAP|AREA)$/;
// в ответах Adventech есть <div style="display: none" class="ss-donation-appeal">: копия текста для сайта, в приложении она не нужна
const isHid = n => /display\s*:\s*none|visibility\s*:\s*hidden/i.test(n.getAttribute('style') || '') || n.hidden === true || /(^|\s)ss-donation-appeal/.test(n.getAttribute('class') || '');
const MAXDEPTH = 40, MAXLEN = 1500000;
function clean(html) {
  html = String(html ?? '');
  if (html.length > MAXLEN) html = html.slice(0, MAXLEN);
  const doc = new DOMParser().parseFromString('<!doctype html><body>' + html, 'text/html');
  const walk = (el, depth) => {
    for (const n of [...el.childNodes]) {
      if (n.nodeType === 8) {n.remove(); continue}
      if (n.nodeType !== 1) continue;
      const name = n.nodeName;
      if (DROP.test(name) || isHid(n)) {n.remove(); continue}
      if (depth > MAXDEPTH) {n.replaceWith(document.createTextNode(n.textContent)); continue}
      if (name === 'A') {
        const raw = n.getAttribute('verse') || '';
        if (n.classList.contains('verse') && raw) {
          const p = parseVerse(raw, n.textContent);
          const txt = n.textContent;
          for (const a of [...n.attributes]) n.removeAttribute(a.name);
          n.textContent = txt;
          n.className = 'ssv'; n.dataset.ssk = raw; if (p) n.dataset.ssgo = p.b + ':' + p.c + ':' + p.v;
          n.setAttribute('role', 'button'); n.tabIndex = 0;
        } else {
          const href = (n.getAttribute('href') || '').trim();
          walk(n, depth + 1);
          if (/^https?:\/\//i.test(href)) {
            for (const a of [...n.attributes]) n.removeAttribute(a.name);
            n.setAttribute('href', href); n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener noreferrer');
          } else n.replaceWith(...n.childNodes);
        }
        continue;
      }
      walk(n, depth + 1);
      if (!OK.has(name)) {n.replaceWith(...n.childNodes); continue}
      const span = (name === 'TD' || name === 'TH') ? ['colspan', 'rowspan'].map(k => [k, +n.getAttribute(k)]).filter(([, v]) => v > 0 && v < 50) : [];
      for (const a of [...n.attributes]) n.removeAttribute(a.name);
      span.forEach(([k, v]) => n.setAttribute(k, v));
    }
  };
  walk(doc.body, 0);
  return doc.body.innerHTML;
}

const css = document.createElement('style');
css.textContent = `
#ssView{position:fixed;left:0;right:0;top:0;bottom:var(--foot,58px);z-index:27;background:var(--bg,#fff);color:var(--ink,#111);overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;-webkit-text-size-adjust:100%;display:none}
#ssView.on{display:block}
#ssView .ssin{max-width:760px;margin:0 auto;padding:0 max(14px,env(safe-area-inset-right)) 52px max(14px,env(safe-area-inset-left))}
#ssView header{display:flex;align-items:center;gap:8px;position:sticky;top:0;background:var(--bg,#fff);padding:calc(8px + env(safe-area-inset-top)) 0 8px;margin-bottom:6px;border-bottom:1px solid var(--line,#ddd);z-index:2}
#ssView header h2{flex:1;margin:0;font:700 18px/1.25 system-ui;min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
#ssView header button,#ssView header select,#ssView .row button,#ssView .nav button{font:600 14px system-ui;color:var(--ink,#111);background:var(--pale,#eef3f2);border:0;border-radius:10px;padding:9px 12px;min-height:44px;cursor:pointer;touch-action:manipulation}
#ssView header select{font-size:16px;max-width:36vw}
#ssView .row{display:flex;flex-wrap:nowrap;gap:12px;align-items:center;width:100%;text-align:left;padding:12px;margin:0 0 8px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--panel,#fff);color:inherit;font:inherit;cursor:pointer}
#ssView .row img{width:54px;height:54px;border-radius:9px;object-fit:cover;flex:none;background:var(--pale,#eef3f2)}
#ssView .row b{display:block;font:650 calc(16px * var(--sss,1))/1.3 system-ui}
#ssView .row small,#ssView .muted{color:var(--ink2,#667);font:13px/1.4 system-ui}
#ssView .row .n{width:34px;height:34px;border-radius:50%;background:var(--pale,#eef3f2);color:var(--sea,#126b62);display:flex;align-items:center;justify-content:center;font:700 14px system-ui;flex:none}
#ssView .body{font:calc(17px * var(--sss,1))/1.65 Georgia,'Times New Roman',serif}
#ssView .body h1,#ssView .body h2,#ssView .body h3,#ssView .body h4{font-family:system-ui;line-height:1.3;margin:1.1em 0 .4em}
#ssView .body blockquote{margin:1em 0;padding:.2em 0 .2em 14px;border-left:3px solid var(--sea,#126b62);color:var(--ink2,#445)}
#ssView .body a.ssv{color:var(--sea,#126b62);text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-weight:600}
#ssView .body table{display:block;max-width:100%;overflow-x:auto;border-collapse:collapse;margin:1em 0}
#ssView .body td,#ssView .body th{border:1px solid var(--line,#ccc);padding:6px 8px;vertical-align:top}
#ssView .body ul,#ssView .body ol{padding-left:1.4em}
#ssView .body code{font:inherit;font-weight:600;background:none;padding:0}
#ssView .body hr{border:0;border-top:1px solid var(--line,#ddd);margin:1.4em 0}
#ssView .body blockquote blockquote{margin:.5em 0}
#ssView .body a[href]{color:var(--sea,#126b62)}
#ssView header h2{overflow:hidden;text-overflow:ellipsis}
#ssView .nav{display:flex;gap:8px;justify-content:space-between;margin-top:22px}
#ssView .nav button{flex:1}
#ssView .nav button[disabled]{opacity:.4}
#ssView .tag{display:inline-block;font:600 11px system-ui;background:var(--pale,#eef3f2);color:var(--sea,#126b62);border-radius:6px;padding:2px 6px;margin-left:6px}
#ssView .err{padding:14px;border:1px solid var(--line,#ddd);border-radius:12px}
#ssView .ssans{margin:6px 0 16px}
#ssView .ssans label{display:block;font:600 12px system-ui;color:var(--ink2,#667);margin:0 0 2px}
#ssView textarea.ssta{display:block;width:100%;box-sizing:border-box;min-height:calc(var(--ssl,32px) * 3);height:calc(var(--ssl,32px) * 3);scroll-margin:80px 0 120px;margin:0;padding:0 4px;border:0;border-bottom:1px solid var(--line,#bbb);outline:0;resize:none;overflow:hidden;color:var(--ink,#111);font:17px/var(--ssl,32px) Georgia,'Times New Roman',serif;background:repeating-linear-gradient(to bottom,transparent 0,transparent calc(var(--ssl,32px) - 1px),var(--line,#bbb) calc(var(--ssl,32px) - 1px),var(--line,#bbb) var(--ssl,32px)) local;-webkit-appearance:none;border-radius:0}
#ssView textarea.ssta:focus{background-color:color-mix(in srgb,var(--pale,#eef3f2) 55%,transparent)}
#ssView mark.ssh{color:#111;border-radius:3px;padding:0;-webkit-box-decoration-break:clone;box-decoration-break:clone}
mark.ssh.c1{background:#ffe27a}mark.ssh.c2{background:#b7e4a0}mark.ssh.c3{background:#a9d6ff}mark.ssh.c4{background:#ffc2d9}mark.ssh.c5{background:#ffcf99}
#ssPal{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--foot,58px) + 10px);z-index:28;touch-action:manipulation;-webkit-user-select:none;user-select:none;display:none;gap:8px;align-items:center;background:var(--panel,#fff);color:var(--ink,#111);border:1px solid var(--line,#ccc);border-radius:26px;padding:8px 12px;box-shadow:0 4px 18px #0003}
#ssPal.on{display:flex}
#ssPal button{width:38px;height:38px;border-radius:50%;border:2px solid #0002;padding:0;cursor:pointer;font:700 15px system-ui;color:#333;background:#eee;display:flex;align-items:center;justify-content:center}
#ssPal button.c1{background:#ffe27a}#ssPal button.c2{background:#b7e4a0}#ssPal button.c3{background:#a9d6ff}#ssPal button.c4{background:#ffc2d9}#ssPal button.c5{background:#ffcf99}
`;
document.head.append(css);

const root = document.createElement('div');
root.id = 'ssView';
root.setAttribute('role', 'region');
root.setAttribute('aria-label', 'Субботняя школа');
document.body.append(root);

const hdr = (title, back, nn) => `<header>${back ? `<button data-ss="${back}" aria-label="Назад">←</button>` : ''}<h2>${esc(title)}</h2>${nn ? '' : '<button class="ssnb" data-ssnotes aria-label="Мои записи" title="Мои записи">✎</button>'}<button data-ss="today" aria-label="Сегодня">Сегодня</button><select data-sslang aria-label="Язык">${Object.entries(LANGS).map(([k, n]) => `<option value="${k}" ${k === st.lang ? 'selected' : ''}>${n}</option>`).join('')}</select></header>`;
const parseDate = s => {
  s = String(s || '');
  let m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
};
const today0 = () => {const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate())};
const inRange = (a, b, t) => {a = parseDate(a); b = parseDate(b); return !!(a && b && t >= a && t <= b)};
const sameDay = (a, t) => {a = parseDate(a); return !!a && a.getTime() === t.getTime()};
const variantOf = id => (String(id).match(/^\d{4}-\d\d-([a-z]+)$/) || [])[1] || '';
const fmt = s => {const d = parseDate(s); return d ? d.toLocaleDateString(st.lang === 'ru' ? 'ru-RU' : st.lang === 'ro' ? 'ro-RO' : 'en-US', {day: 'numeric', month: 'long'}) : esc(s)};
const isDay = d => /^\d+$/.test(d.id);
function dayDate(d, lesson, list){
  if(!d||!isDay(d))return '';
  if(parseDate(d.date))return d.date;
  const x=parseDate(lesson?.start_date), offset=list.filter(isDay).findIndex(a=>a.id===d.id);
  if(!x||offset<0||offset>6)return '';
  x.setDate(x.getDate()+offset);
  return [x.getDate(),x.getMonth()+1,x.getFullYear()].join('/');
}
function dateLabel(s){
 const x=parseDate(s);if(!x)return '';
 const v=x.toLocaleDateString(({ru:'ru-RU',en:'en-US',ro:'ro-RO'})[st.lang],{weekday:'long',day:'numeric',month:'long'});
 return esc(v.charAt(0).toUpperCase()+v.slice(1));
}
function weekList(j,ds,t,arg){
 const rows=ds.filter(isDay).map(d=>{
 const date=dayDate(d,j.lesson,ds),now=sameDay(date,t);
 return `<button class="row weekDay" data-ssd="${esc(d.id)}" ${now?'aria-current="date"':''}><div><time>${dateLabel(date)||'Занятие'}${now?'<span class="tag">Сегодня</span>':''}</time><b>${esc(d.title)}</b>${badge(st.q,arg,d.id)}</div></button>`;
 }).join('');
 const more=ds.filter(d=>!isDay(d)).map(d=>`<button class="row extraDay" data-ssd="${esc(d.id)}"><div><b>${esc(d.title||(d.id==='teacher-comments'?'Для учителя':'Комментарий'))}</b>${badge(st.q,arg,d.id)}</div></button>`).join('');
 return rows+(more?'<h4 class="ssExtra">Дополнительно</h4>'+more:'')||noData('В уроке нет дней.');
}
const catalogYear = date => parseDate(date)?.getFullYear()||'';
const rangeLabel=(a,b)=>[a,b].filter(Boolean).map(d=>fmt(d)+(catalogYear(a)!==catalogYear(b)?' '+catalogYear(d):'')).join(' — ')+(catalogYear(a)===catalogYear(b)?' '+catalogYear(a):'');
const ssLayout=document.createElement('style');
ssLayout.textContent=`
#ssView .ssin{padding-inline:max(16px,env(safe-area-inset-left))}
#ssView header{display:grid;grid-template-columns:auto 1fr auto auto auto;gap:5px;position:static;margin:0;border:none}
#ssView header h2{grid-column:1/-1;grid-row:2;display:block;overflow:visible;margin:12px 0 0;letter-spacing:-.5px;font:700 23px/1.22 system-ui}
#ssView header button,#ssView header select{min-height:41px;background:transparent;color:var(--sea);padding:5px 8px;border-radius:12px}
#ssView header button[data-ss=today]{grid-column:2;grid-row:1;justify-self:start;background:var(--pale)}
#ssView header .ssnb{grid-column:3;grid-row:1;background:none}
#ssView header [data-t=search]{grid-column:4;grid-row:1}
#ssView header select{grid-column:5;grid-row:1;max-width:23vw;font-size:13px}
#ssView .weekDay,#ssView .extraDay,#ssView .row[data-ssl]{padding:13px 5px;background:none;border:none;border-bottom:1px solid var(--line);border-radius:0;margin:0;justify-content:space-between}
#ssView .weekDay time,#ssView .dayDate,#ssView .ssExtra{display:block;font:600 14px/1.45 system-ui;color:var(--sea);margin:0 0 4px}
#ssView .weekDay b,#ssView .extraDay b{font-weight:500}
#ssView .weekDay[aria-current]{background:var(--pale);border-radius:14px;padding-inline:12px}
#ssView .ssExtra{margin-top:24px}
#ssView .weekDay .ok{color:var(--sea)}
#ssView .ssprog{padding:5px 0 7px;background:none;border:0;font-size:13px}
#ssView .ssprog .bar{height:4px}
#ssView .ssprog button{background:none;color:var(--sea);text-align:left;padding:4px 0;min-height:32px}
#ssView .ssin>.muted{margin:3px 0 8px}
#ssView .ssin>.dayDate{margin:10px 0 4px}
#ssView .ssin:has(.dayDate) header h2{font:500 14px/1.4 system-ui;letter-spacing:0;color:var(--ink2);margin-top:5px}
#ssView .ssin>h3.dayHeading{font:700 24px/1.25 system-ui;letter-spacing:-.4px;margin:0 0 12px}
#ssView .ssToolsFold{margin:5px 0 10px;border-block:1px solid var(--line)}
#ssView .ssToolsFold summary{cursor:pointer;color:var(--sea);padding:12px 2px;font:600 14px system-ui}
#ssView .ssToolsFold .ssx{flex-wrap:wrap}
#ssView .ssToolsFold button{max-width:100%;white-space:normal}
#ssView .body{font-size:calc(19px * var(--sss,1));line-height:1.6}
#ssView .ssin .nav button{min-height:44px;padding-inline:8px}
#ssView.ssproj .ssToolsFold{display:none}
#ssView .ssin>.weekWarning{font:14px/1.45 system-ui;padding:10px 12px;background:var(--pale);border-radius:12px}
`;
document.head.append(ssLayout);

const fail = (e, kind, arg) => {const [h, p] = errText(e); return `<div class="err"><b>${esc(h)}</b><p class="muted">${esc(p)}</p><button class="row" data-ssretry="${esc(kind)}" data-ssarg="${esc(arg || '')}" style="width:auto">Повторить</button></div>`};
const noData = t => `<div class="err"><b>${esc(t)}</b></div>`;
const BACK = {lessons: 'quarters', days: 'lessons', day: 'days'};

function paint(html) {
  root.innerHTML = '<div class="ssin">' + (fromCache ? '<p class="muted" data-ssoff>Нет связи с сервером: показана сохранённая копия.</p>' : '') + html + '</div>';
  // фокус после смены экрана: иначе он теряется на <body> (скринридер и клавиатура начинают с начала страницы)
  const ae = document.activeElement, h = root.querySelector('header h2');
  if (h && open && (!ae || ae === document.body || root.contains(ae))) {h.tabIndex = -1; try {h.focus({preventScroll: true})} catch {}}
}
const coverUrl = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
const good = (a, f) => (Array.isArray(a) ? a : []).filter(x => x && typeof x === 'object' && f(x));
const quarters = async () => {
  qList ||= {};
  const lang = st.lang;
  let list = qList[lang] ||= await api(lang + '/quarterlies/index.json', {swr: 1});
  if (Array.isArray(list) && !pickQuarter(good(list, q => safeId(q.id)), '', today0()) && !(qList.forced ||= {})[lang]) {
    qList.forced[lang] = 1;
    try {list = qList[lang] = await api(lang + '/quarterlies/index.json')} catch {}
  }
  if (!Array.isArray(list)) {delete qList[lang]; const e = new Error('empty'); e.empty = true; throw e}
  return good(list, q => safeId(q.id));
};
const pickQuarter = (list, v, t) => list.find(q => variantOf(q.id) === v && inRange(q.start_date, q.end_date, t));
const isNow = (list, q) => (pickQuarter(list, variantOf(q.id), today0()) || {}).id === q.id;

async function show(kind, arg) {
  const my = ++token;
  flushNow(); cur = null; hist = [];
  hidePal(true); // палитра и выбранное выделение относятся к прежнему экрану
  scrollMem[view] = root.scrollTop;
  const key = kind + ':' + (arg || '');
  view = key; fromCache = false;
  if (kind !== 'day') curBible = [];
  root.innerHTML = '<div class="ssin"><p class="muted" style="padding:30px 0;text-align:center">Загрузка…</p></div>';
  try {
    if (kind !== 'quarters' && kind !== 'notes' && !arg.split('/').every(safeId)) {const e = new Error('bad id'); e.status = 404; throw e}
    if (kind === 'quarters') {
      const list = await quarters();
      if (my !== token) return;
      const t = today0();
      const rows = [...list.filter(q => isNow(list, q)), ...list.filter(q => !isNow(list, q))].slice(0, 60).map(q => `<button class="row" data-ssq="${esc(q.id)}"><img src="${esc(coverUrl(q.cover))}" alt="" loading="lazy" referrerpolicy="no-referrer"><div><b>${esc(q.title)}${isNow(list, q) ? '<span class="tag">сейчас</span>' : ''}${variantOf(q.id) === 'ay' ? '<span class="tag">молодёжь</span>' : variantOf(q.id) ? `<span class="tag">${esc(q.quarterly_group?.name || variantOf(q.id))}</span>` : ''}</b><small>${esc(q.human_date || q.id)}</small></div></button>`).join('');
      paint(hdr('Субботняя школа') + (rows || noData('Список кварталов пуст для этого языка.')));
    } else if (kind === 'lessons') {
      const j = await api(`${st.lang}/quarterlies/${arg}/index.json`, {swr: 1});
      if (my !== token) return;
      const ls = good(j.lessons, l => safeId(l.id)), t = today0();
      paint(hdr(j.quarterly?.title || 'Субботняя школа', 'quarters') + `<p class="muted">${esc(j.quarterly?.human_date || '')}</p>` + (ls.map(l => `<button class="row" data-ssl="${esc(l.id)}"><span class="n">${esc(l.id)}</span><div><b>${esc(l.title)}${inRange(l.start_date, l.end_date, t) ? '<span class="tag">сейчас</span>' : ''}</b><small>${fmt(l.start_date)} – ${fmt(l.end_date)}</small>${badge(arg, l.id)}</div></button>`).join('') || noData('В квартале нет уроков.')));
    } else if (kind === 'days') {
      const j = await api(`${st.lang}/quarterlies/${st.q}/lessons/${arg}/index.json`, {swr: 1});
      if (my !== token) return;
      const ds = good(j.days, d => safeId(d.id)), t = today0();
      const prevWeek=expiredWeek===st.q+'/'+arg;
      paint(hdr(j.lesson?.title || 'Урок', 'lessons') + `<p class="muted">${rangeLabel(j.lesson?.start_date,j.lesson?.end_date)}</p>${prevWeek?'<p class="weekWarning">На сегодня урок пока недоступен. Открыта последняя доступная неделя.</p>':''}<details class="ssToolsFold"><summary>Конспект и экспорт</summary>${lessonTools()}</details>` + weekList(j,ds,t,arg));
    } else if (kind === 'day') {
      const [l, d] = arg.split('/');
      const base = `${st.lang}/quarterlies/${st.q}/lessons/${l}/`;
      const [day, les] = await Promise.all([api(base + `days/${d}/read/index.json`, {swr: 1}), api(base + 'index.json', {swr: 1}).catch(() => null)]);
      if (my !== token) return;
      curBible = Array.isArray(day.bible) ? day.bible.filter(x => x && x.verses && typeof x.verses === 'object') : [];
      const ds=good(les?.days,x=>safeId(x.id)), current=ds.find(x=>x.id===d)||{id:d};
      const realDate=dayDate({...current,date:day.date||current.date},les?.lesson,ds);
      const ids = ds.filter(isDay).map(x => x.id), i = ids.indexOf(d);
      const prev = i > 0 ? ids[i - 1] : null, next = i >= 0 && i < ids.length - 1 ? ids[i + 1] : null;
      const body = clean(day.content);
      paint(hdr(les?.lesson?.title || 'Урок', 'days') + `<p class="dayDate">${dateLabel(realDate)||'Дополнительные материалы'}</p><h3 class="dayHeading">${esc(day.title||current.title)}</h3><details class="ssToolsFold"><summary>Инструменты и записи</summary>${dayTools()}</details><div class="body" lang="${esc(st.lang)}">${body.replace(/<[^>]*>|\s|&nbsp;/g, '') ? body : '<p class="muted">В этот день текста нет.</p>'}</div><div class="nav"><button data-ssd="${esc(prev || '')}" ${prev ? '' : 'disabled'}>← Назад</button><button data-ss="days">Все дни</button><button data-ssd="${esc(next || '')}" ${next ? '' : 'disabled'}>Дальше →</button></div>`);
      decorate(l + '/' + d, {qt: les?.quarterly?.title, lt: les?.lesson?.title, dt: day.title, date: realDate});
    } else if (kind === 'notes') {
      paint(notesView()); showUse();
    }
    root.scrollTop = scrollMem[key] || 0;
  } catch (e) {
    if (my === token) {root.innerHTML = ''; paint(hdr('Субботняя школа', BACK[kind]) + fail(e, kind, arg))}
  }
}

// «Сегодня»: текущий квартал (того же вида, что выбран, напр. молодёжный) -> урок недели -> сегодняшний день.
// Суббота открывает урок недели (список дней), воскресенье…пятница сразу нужный день.
let expiredWeek="";
async function resolveToday() {
  expiredWeek="";
  const t = today0(), list = await quarters();
  const q = pickQuarter(list, st.v, t) || (st.v && pickQuarter(list, '', t));
  if(!q){
    const sorted=list.filter(x=>parseDate(x.end_date)&&parseDate(x.end_date)<t).sort((a,b)=>parseDate(b.end_date)-parseDate(a.end_date));
    const recent=sorted.find(x=>variantOf(x.id)===st.v)||sorted.find(x=>!variantOf(x.id));
    if(!recent)return {q:'',l:'',d:''};
    const rq=await api(`${st.lang}/quarterlies/${recent.id}/index.json`,{swr:1});
    const last=good(rq.lessons,x=>safeId(x.id)&&parseDate(x.start_date)<=t).sort((a,b)=>parseDate(b.start_date)-parseDate(a.start_date))[0];
    if(last)expiredWeek=recent.id+'/'+last.id;
    return {q:recent.id,l:last?.id||'',d:''};
  }
  const j = await api(`${st.lang}/quarterlies/${q.id}/index.json`, {swr: 1});
  const les = good(j.lessons, x => safeId(x.id)).find(x => inRange(x.start_date, x.end_date, t));
  if (!les) return {q: q.id, l: '', d: ''};
  if (t.getDay() === 6) return {q: q.id, l: les.id, d: ''};
  const lj = await api(`${st.lang}/quarterlies/${q.id}/lessons/${les.id}/index.json`, {swr: 1});
  const ds=good(lj.days,x=>safeId(x.id));const day=ds.find(x=>sameDay(dayDate(x,lj.lesson,ds),t));
  return {q: q.id, l: les.id, d: day ? day.id : ''};
}
const go = () => st.q ? (st.l ? (st.d ? show('day', st.l + '/' + st.d) : show('days', st.l)) : show('lessons', st.q)) : show('quarters');
async function goToday() {
  const my = ++token;
  fromCache = false;
  root.innerHTML = '<div class="ssin"><p class="muted" style="padding:30px 0;text-align:center">Загрузка…</p></div>';
  try {
    const r = await resolveToday();
    if (my !== token) return;
    Object.assign(st, r); save(); go();
    if (r.l) prefetch(r.q, r.l);
  } catch (e) {
    if (my === token) paint(hdr('Субботняя школа') + fail(e, 'today'));
  }
}
// предзагрузка недели: уроку и его дням, чтобы читать без сети
let pf = 0;
async function prefetch(q, l) {
  const me = ++pf, lang = st.lang;
  if (navigator.onLine === false || navigator.connection?.saveData) return;
  try {
    const base = `${lang}/quarterlies/${q}/lessons/${l}/`;
    const lj = await api(base + 'index.json', {swr: 1, nofc: 1});
    for (const d of Array.isArray(lj.days) ? lj.days : []) {
      if (me !== pf || !open) return;
      if (!d || !safeId(d.id) || !/^\d+$/.test(d.id)) continue; // «commentary» и т.п. весят 300 КБ, их не грузим заранее
      await api(base + `days/${d.id}/read/index.json`, {swr: 1, nofc: 1}).catch(() => {});
    }
  } catch {}
}
function home() {
  const same = st.q && st.at && new Date(st.at).toDateString() === new Date().toDateString();
  if (same) {go(); if (st.l) prefetch(st.q, st.l); return}
  return goToday();
}
function setOpen(v) {
  open = v;
  root.classList.toggle('on', v);
  syncTab();
  if (v) home(); else pf++;
}

root.addEventListener('click', e => {
  const t = e.target.closest('[data-ss],[data-ssq],[data-ssl],[data-ssd],[data-ssgo],[data-ssk],[data-ssretry]');
  if (!t) return;
  if (t.dataset.ssgo != null || t.dataset.ssk != null) {popup(t); return}
  if (t.dataset.ssretry != null) {const k = t.dataset.ssretry; if (k === 'today') goToday(); else show(k, t.dataset.ssarg); return}
  if (t.dataset.ssq != null) {st.q = t.dataset.ssq; st.v = variantOf(st.q); st.l = ''; st.d = ''; save(); show('lessons', st.q); return}
  if (t.dataset.ssl != null) {st.l = t.dataset.ssl; st.d = ''; save(); show('days', st.l); return}
  if (t.dataset.ssd != null) {if (!t.dataset.ssd) return; st.d = t.dataset.ssd; save(); show('day', st.l + '/' + st.d); return}
  const a = t.dataset.ss;
  if (a === 'today') goToday();
  else if (a === 'quarters') {st.q = ''; st.l = ''; st.d = ''; save(); show('quarters')}
  else if (a === 'lessons') {st.l = ''; st.d = ''; save(); show('lessons', st.q)}
  else if (a === 'days') {st.d = ''; save(); show('days', st.l)}
});
root.addEventListener('keydown', e => {if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('a.ssv')) {e.preventDefault(); e.target.click()}});
root.addEventListener('change', e => {
  if (!e.target.matches('[data-sslang]')) return;
  st.lang = LANGS[e.target.value] ? e.target.value : 'ru'; st.q = ''; st.l = ''; st.d = ''; save(); goToday();
});

// текст стиха открывается окном внутри раздела, переход в Библию только по кнопке
const popCss = document.createElement('style');
popCss.textContent = `
#ssPop{position:fixed;inset:0;z-index:41;display:none;background:#0006}
#ssPop.on{display:block}
#ssPop .sh{position:absolute;left:0;right:0;bottom:0;max-height:78vh;max-height:78dvh;display:flex;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#111);border-radius:18px 18px 0 0;box-shadow:0 -6px 28px #0004;padding-bottom:env(safe-area-inset-bottom);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
#ssPop .hd{display:flex;align-items:center;gap:8px;padding:12px 14px 8px}
#ssPop .hd b{flex:1;font:700 16px/1.3 system-ui}
#ssPop .tabs{display:flex;gap:6px;padding:0 14px 8px;overflow-x:auto}
#ssPop button{font:600 14px system-ui;color:var(--ink,#111);background:var(--pale,#eef3f2);border:0;border-radius:10px;padding:9px 12px;min-height:44px;cursor:pointer;touch-action:manipulation}
#ssPop button.cur{background:var(--sea,#126b62);color:#fff}
#ssPop .tx{overflow:auto;overscroll-behavior:contain;padding:4px 16px 12px;font:18px/1.6 Georgia,'Times New Roman',serif;-webkit-overflow-scrolling:touch}
#ssPop .tx h2{font:700 15px system-ui;margin:.2em 0 .5em;color:var(--ink2,#667)}
#ssPop .tx sup{color:var(--sea,#126b62);font:600 12px system-ui;margin-right:2px}
#ssPop .ft{display:flex;gap:8px;padding:8px 14px 12px;border-top:1px solid var(--line,#ddd)}
#ssPop .ft button{flex:1}
`;
document.head.append(popCss);
const pop = document.createElement('div');
pop.id = 'ssPop';
document.body.append(pop);
let popState = null;
function popup(a) {
  const key = a.dataset.ssk || '', go = a.dataset.ssgo || '';
  const tr = curBible.filter(x => x && x.verses && own(x.verses, key) && x.verses[key] != null);
  popState = {key, go, title: a.textContent.trim(), tr, i: 0, back: a};
  paintPop();
  pop.classList.add('on');
  try {pop.querySelector('button[data-pclose]').focus({preventScroll: true})} catch {}
}
function closePop(refocus) {
  const b = popState && popState.back;
  pop.classList.remove('on'); popState = null;
  if (refocus && b && b.isConnected) try {b.focus({preventScroll: true})} catch {}
}
function paintPop() {
  const p = popState; if (!p) return;
  const cur = p.tr[p.i];
  const text = cur ? clean(cur.verses[p.key]) : '<p class="muted">Текста нет в уроке. Откройте стих в Библии.</p>';
  pop.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-label="${esc(p.title)}"><div class="hd"><b>${esc(p.title)}</b><button data-pclose aria-label="Закрыть">✕</button></div>`
    + (p.tr.length > 1 ? `<div class="tabs">${p.tr.map((x, i) => `<button data-ptr="${i}" class="${i === p.i ? 'cur' : ''}">${esc(x.name)}</button>`).join('')}</div>` : '')
    + `<div class="tx">${text}</div><div class="ft">${p.go ? '<button data-pgo>Открыть в Библии</button>' : ''}<button data-pclose>Закрыть</button></div></div>`;
}
pop.addEventListener('click', e => {
  if (e.target === pop || e.target.closest('[data-pclose]')) {closePop(true); return}
  const t = e.target.closest('[data-ptr]');
  if (t) {popState.i = +t.dataset.ptr; paintPop(); try {pop.querySelector('.tabs button.cur').focus({preventScroll: true})} catch {} return}
  if (e.target.closest('[data-pgo]')) {
    const g = popState.go; closePop(false);
    setOpen(false);
    const b = document.createElement('button');
    b.dataset.go = g; b.style.display = 'none';
    document.body.append(b); b.click(); b.remove();
  }
});
new MutationObserver(() => {if (!open) {pop.classList.remove('on'); popState = null}}).observe(root, {attributes: true, attributeFilter: ['class']});

// вкладка внизу: «Библия | Разбор | Суб. школа | Окна | Ещё»
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5 7.8 4.4 4 4.8v13c3.8-.4 6.3.2 8 1.7 1.7-1.5 4.2-2.1 8-1.7v-13c-3.8-.4-6.3.2-8 1.7z"/><path d="M12 6.5v13"/><path d="M15 9.5h2.5M15 12.5h2.5"/></svg>';
function syncTab() {
  const row = document.getElementById('modeRow');
  if (!row) return;
  let b = row.querySelector('[data-sstab]');
  const read = row.querySelector('[data-mode="read"]');
  if (read) {
    const sp = read.querySelector('span'); if (sp && sp.textContent !== 'Библия') sp.textContent = 'Библия';
    read.setAttribute('aria-label', 'Библия');
  }
  if (!b) {
    b = document.createElement('button');
    b.dataset.sstab = '1';
    b.setAttribute('aria-label', 'Субботняя школа');
    b.innerHTML = ICON + '<span>Суб. школа</span>';
    const anchor = row.querySelector('[data-mode="study"]') || read;
    if (anchor) anchor.after(b); else row.prepend(b);
  }
  b.classList.toggle('chosen', open);
  b.setAttribute('aria-pressed', open ? 'true' : 'false');
  if (open) row.querySelectorAll('button.chosen:not([data-sstab])').forEach(x => x.classList.remove('chosen'));
}
document.addEventListener('click', e => {
  const row = e.target.closest('#modeRow');
  if (!row) return;
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.sstab) {e.stopPropagation(); e.preventDefault(); setOpen(!open); return}
  if (open) setOpen(false);
}, true);

// ===== личные записи: ответы на вопросы (строчки) и выделение цветом =====
// Хранение: localStorage «slovo.n.<язык>/<квартал>/<урок>/<день>» = {a: ответы, m: тексты вопросов, h: выделения, t: названия, qn: число вопросов, u: время}
// Выделение: {s, e, c, x: текст, p: контекст до, n: контекст после}; позиция ищется заново по тексту и контексту.
const NK = 'n.', KRE = /^n\.[a-z]{2}\/[^/]+\/[^/]+\/[^/]+$/;
let cur = null, pend = null, ctx = null, palT = 0, hist = [], dirty = false, dirtyT = 0, nidx = null, outState = null, outFocus = null;
const nmem = {};
const bodyEl = () => root.querySelector('.body');
const QRE = /\?[\s»”"')\]*]*$/;
const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const COLORS = {1: 'жёлтый', 2: 'зелёный', 3: 'синий', 4: 'розовый', 5: 'оранжевый'};
const SQ = {1: '🟨', 2: '🟩', 3: '🟦', 4: '🟥', 5: '🟧'};
const CTX = 32;

const notesCss = document.createElement('style');
notesCss.textContent = `
#ssView .sstools{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px}
#ssView .sstools button,#ssView .ssfoot button,#ssView header .ssnb,#ssOut button,#ssToast button{font:600 14px system-ui;color:var(--ink,#111);background:var(--pale,#eef3f2);border:0;border-radius:10px;padding:9px 12px;min-height:44px;min-width:44px;cursor:pointer}
#ssView button[disabled]{opacity:.4;cursor:default}
#ssView .ssbar{display:block;height:4px;border-radius:2px;background:var(--line,#ddd);margin-top:6px;max-width:160px;overflow:hidden}
#ssView .ssbar i{display:block;height:100%;background:var(--sea,#126b62)}
#ssView .row .tag{margin:4px 0 0}
#ssView mark.ssh{cursor:pointer}
#ssView mark.ssh:focus-visible,#ssView button:focus-visible,#ssView textarea:focus-visible,#ssView input:focus-visible,#ssPal button:focus-visible,#ssOut button:focus-visible{outline:3px solid var(--sea,#126b62);outline-offset:2px}
#ssPal{flex-wrap:wrap;justify-content:center;max-width:96vw;gap:6px}
#ssPal button{width:44px;height:44px}
#ssPal button[data-ssundo]{background:var(--pale,#eef3f2)}
#ssView .ssorph{margin:18px 0;padding:10px 12px;border:1px dashed var(--line,#bbb);border-radius:12px;font:14px/1.5 system-ui}
#ssView .ssorph h4{margin:0 0 6px;font:700 13px system-ui}
#ssView .ssor{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:4px 6px;border-radius:6px;margin:3px 0}
#ssView .ssor.c1{background:#ffe27a}#ssView .ssor.c2{background:#b7e4a0}#ssView .ssor.c3{background:#a9d6ff}#ssView .ssor.c4{background:#ffc2d9}#ssView .ssor.c5{background:#ffcf99}
#ssView .ssor{color:#111}
#ssView .ssor button{min-height:44px;min-width:44px;border:0;border-radius:8px;background:#fff8;font:700 14px system-ui;cursor:pointer}
#ssView input.ssq{display:block;width:100%;box-sizing:border-box;margin:6px 0 12px;padding:10px 12px;min-height:44px;border:1px solid var(--line,#bbb);border-radius:10px;font:16px system-ui;background:var(--panel,#fff);color:var(--ink,#111)}
#ssView .ssfoot{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}
#ssView .ssnote{font:600 12px system-ui;color:var(--ink2,#667)}
#ssView .row b b{color:var(--sea,#126b62)}
#ssToast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--foot,58px) + 74px);z-index:30;display:none;gap:10px;align-items:center;max-width:92vw;background:#222;color:#fff;border-radius:14px;padding:10px 14px;font:14px/1.4 system-ui;box-shadow:0 4px 18px #0005}
#ssToast.on{display:flex}
#ssToast button{background:#fff;color:#111}
#ssOut{position:fixed;inset:0;z-index:29;display:none;background:#0006}
#ssOut.on{display:block}
#ssOut .sh{position:absolute;left:0;right:0;bottom:0;max-height:90vh;display:flex;flex-direction:column;gap:8px;background:var(--bg,#fff);color:var(--ink,#111);border-radius:18px 18px 0 0;box-shadow:0 -6px 28px #0004;padding:12px 14px calc(12px + env(safe-area-inset-bottom));overflow:auto}
#ssOut .hd{display:flex;align-items:center;gap:8px}
#ssOut .hd b{flex:1;font:700 16px/1.3 system-ui}
#ssOut textarea{width:100%;box-sizing:border-box;min-height:34vh;font:14px/1.45 ui-monospace,Menlo,monospace;border:1px solid var(--line,#bbb);border-radius:10px;padding:8px;background:var(--panel,#fff);color:var(--ink,#111)}
#ssOut .bt{display:flex;gap:8px;flex-wrap:wrap}
#ssOut .bt button{flex:1}
#ssOut .st{font:13px/1.4 system-ui;color:var(--ink2,#667);min-height:1.4em}
`;
document.head.append(notesCss);
const toastEl = document.createElement('div');
toastEl.id = 'ssToast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
document.body.append(toastEl);
let toastT = 0, toastFn = null;
function toast(msg, act, fn) {
  clearTimeout(toastT); toastFn = fn || null;
  toastEl.innerHTML = '<span>' + esc(msg) + '</span>' + (act ? '<button data-sstoast>' + esc(act) + '</button>' : '');
  toastEl.classList.add('on');
  toastT = setTimeout(() => toastEl.classList.remove('on'), act ? 10000 : 3500);
}
toastEl.addEventListener('click', e => {if (e.target.closest('[data-sstoast]')) {toastEl.classList.remove('on'); toastFn && toastFn()}});

// ---------- хранилище ----------
function rd(key) {
  if (key in nmem) return nmem[key];
  try {return localStorage.getItem('slovo.' + key)} catch {return null}
}
function sane(d) {
  const o = {a: {}, m: {}, h: []};
  if (!d || typeof d !== 'object') return o;
  if (d.a && typeof d.a === 'object') for (const [k, v] of Object.entries(d.a)) if (typeof v === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(k) && !(k in Object.prototype)) o.a[k] = v.slice(0, 50000);
  if (d.m && typeof d.m === 'object') for (const [k, v] of Object.entries(d.m)) if (typeof v === 'string' && own(o.a, k)) o.m[k] = v.slice(0, 300);
  if (Array.isArray(d.h)) for (const h of d.h.slice(0, 2000)) {
    if (!h || !Number.isFinite(h.s) || !Number.isFinite(h.e) || !(h.c >= 1 && h.c <= 5)) continue;
    const r = {s: h.s | 0, e: h.e | 0, c: h.c | 0};
    for (const f of ['x', 'p', 'n']) if (typeof h[f] === 'string') r[f] = h[f].slice(0, 3000);
    if (h.o) r.o = 1;
    o.h.push(r);
  }
  if (d.t && typeof d.t === 'object') {o.t = {}; for (const k of ['q', 'l', 'd', 'date']) if (typeof d.t[k] === 'string') o.t[k] = d.t[k].slice(0, 200)}
  if (Number.isFinite(d.qn)) o.qn = d.qn | 0;
  if (Number.isFinite(d.u)) o.u = d.u;
  return o;
}
function load(key, quiet) {
  const raw = rd(key);
  if (raw == null) return sane(null);
  try {return sane(JSON.parse(raw))} catch {
    try {localStorage.setItem('slovo.nbak.' + key, raw)} catch {}
    if (!quiet) toast('Запись повреждена, копия сохранена отдельно');
    return sane(null);
  }
}
let warnedAt = 0, persisted = false;
function wr(key, s) {
  const fk = 'slovo.' + key;
  try {localStorage.setItem(fk, s); delete nmem[key]; if (!persisted) {persisted = true; try {navigator.storage?.persist?.().catch(() => {})} catch {}} return true} catch {}
  try { // место закончилось: сначала выбрасываем кэш уроков, записи важнее
    Object.keys(localStorage).filter(k => k.startsWith('slovo.ssc.')).forEach(k => localStorage.removeItem(k));
    localStorage.setItem(fk, s); delete nmem[key]; return true;
  } catch {}
  nmem[key] = s;
  if (Date.now() - warnedAt > 8000) {warnedAt = Date.now(); toast('Не удалось сохранить: память браузера переполнена или недоступна. Сделайте экспорт.', 'Экспорт', () => exportAll())}
  return false;
}
function put(key, data) {
  nidx = null;
  const empty = !Object.values(data.a).some(v => v.trim()) && !data.h.length;
  if (empty) {delete nmem[key]; try {localStorage.removeItem('slovo.' + key)} catch {} return true}
  data.u = Date.now();
  return wr(key, JSON.stringify(data));
}
function retryMem() {for (const k of Object.keys(nmem)) wr(k, nmem[k])}
function saveCur(now) {dirty = true; clearTimeout(dirtyT); if (now) flushNow(); else dirtyT = setTimeout(flushNow, 350)}
function flushNow() {
  clearTimeout(dirtyT);
  if (!cur || !dirty) return;
  dirty = false;
  if (cur.meta) {cur.data.t = cur.meta.t; cur.data.qn = cur.meta.qn}
  put(cur.key, cur.data);
  retryMem();
}
window.addEventListener('pagehide', flushNow);
window.addEventListener('beforeunload', flushNow);
document.addEventListener('visibilitychange', () => {if (document.visibilityState === 'hidden') flushNow()});
document.addEventListener('freeze', flushNow);

// ---------- привязка выделений по тексту и контексту ----------
const tnodes = () => {
  const b = bodyEl(), out = []; if (!b) return out;
  const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest('.ssans') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  let n, pos = 0;
  while ((n = w.nextNode())) {out.push({n, s: pos, e: pos + n.length}); pos += n.length}
  return out;
};
const ftext = () => tnodes().map(t => t.n.data).join('');
function anchor(h, full) {
  h.x = full.slice(h.s, h.e); h.p = full.slice(Math.max(0, h.s - CTX), h.s); h.n = full.slice(h.e, h.e + CTX);
  delete h.o; return h;
}
function resolve(h, full) {
  if (typeof h.x !== 'string' || !h.x) return h.e <= full.length && h.s < h.e && h.s >= 0 ? [h.s, h.e] : null;
  const cand = [];
  for (let i = full.indexOf(h.x); i >= 0 && cand.length < 400; i = full.indexOf(h.x, i + 1)) cand.push([i, i + h.x.length]);
  if (!cand.length && h.x.trim()) { // текст чуть поменялся в пробелах/переносах
    try {
      const re = new RegExp(h.x.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'g');
      let m; while ((m = re.exec(full)) && cand.length < 400) {cand.push([m.index, m.index + m[0].length]); if (!m[0].length) re.lastIndex++}
    } catch {}
  }
  if (!cand.length) return null;
  const p = h.p || '', n = h.n || '';
  let best = null, bs = -Infinity; // -Infinity: совпадение без общего контекста тоже годится (раньше отбрасывалось, если текст сдвинулся)
  for (const [s, e] of cand) {
    let a = 0, b = 0;
    while (a < p.length && full[s - 1 - a] === p[p.length - 1 - a]) a++;
    while (b < n.length && full[e + b] === n[b]) b++;
    const sc = (a + b) * 100000 - Math.min(99999, Math.abs(s - h.s));
    if (sc > bs) {bs = sc; best = [s, e]}
  }
  return best;
}
function offOf(node, o, all) {
  const r = document.createRange(); r.setStart(node, o); r.collapse(true);
  all ||= tnodes(); let total = 0;
  for (const t of all) {
    if (t.n === node) return t.s + o;
    if (r.comparePoint(t.n, t.n.length) <= 0) {total = t.e; continue}
    return t.s;
  }
  return total;
}
function applyHl(h, i) {
  if (h.o || h.e <= h.s) return;
  const segs = [];
  for (const t of tnodes()) {
    const a = Math.max(h.s, t.s), c = Math.min(h.e, t.e);
    if (a < c) segs.push({n: t.n, a: a - t.s, b: c - t.s});
  }
  for (const g of segs) {
    try {
      const r = document.createRange(); r.setStart(g.n, g.a); r.setEnd(g.n, g.b);
      const m = document.createElement('mark'); m.className = 'ssh c' + h.c; m.dataset.i = i;
      m.tabIndex = 0; m.setAttribute('role', 'button'); m.setAttribute('aria-label', 'Выделение, ' + COLORS[h.c] + '. Нажмите, чтобы изменить цвет или снять');
      r.surroundContents(m);
    } catch {}
  }
}
function repaintHl() {
  const b = bodyEl(); if (!b || !cur) return;
  b.querySelectorAll('mark.ssh').forEach(m => m.replaceWith(...m.childNodes));
  b.normalize();
  cur.data.h.forEach((h, i) => applyHl(h, i));
}
function subtract(s, e, full) {
  cur.data.h = cur.data.h.flatMap(h => {
    if (h.o || h.e <= s || h.s >= e) return [h];
    const out = [];
    if (h.s < s) out.push(anchor({c: h.c, s: h.s, e: s}, full));
    if (h.e > e) out.push(anchor({c: h.c, s: e, e: h.e}, full));
    return out;
  });
}
function renderOrph() {
  const b = bodyEl(); if (!b || !cur) return;
  let s = b.querySelector('.ssorph');
  const list = cur.data.h.map((h, i) => [h, i]).filter(([h]) => h.o);
  if (!list.length) {s && s.remove(); return}
  if (!s) {s = document.createElement('div'); s.className = 'ssorph ssans'; b.append(s)}
  s.innerHTML = '<h4>Выделения, текст которых изменился или пропал</h4>' + list.map(([h, i]) => `<div class="ssor c${h.c}"><span>«${esc((h.x || '').slice(0, 160))}»</span><button data-ssorphdel="${i}" aria-label="Удалить это выделение">✕</button></div>`).join('');
}

// ---------- отмена ----------
function syncUndo() {root.querySelectorAll('[data-ssundo]').forEach(b => {b.disabled = !hist.length}); pal.querySelector('[data-ssundo]').disabled = !hist.length}
function pushHist() {hist.push(JSON.stringify(cur.data.h)); if (hist.length > 50) hist.shift(); syncUndo()}
function undo() {
  if (!cur || !hist.length) return;
  cur.data.h = JSON.parse(hist.pop());
  repaintHl(); renderOrph(); saveCur(true); syncUndo();
  pend = null; ctx = null; try {getSelection().removeAllRanges()} catch {}
  hidePal(true);
  toast('Отменено');
}

// ---------- разметка дня ----------
const LH = () => Math.round(32 * (+getComputedStyle(root).getPropertyValue('--sss') || 1));
function grow(t) {const l = LH(); t.style.height = 'auto'; t.style.height = Math.max(3 * l, Math.ceil(t.scrollHeight / l) * l) + 'px'}
function growAll(b) {
  const l = LH(), ts = [...b.querySelectorAll('textarea.ssta')];
  ts.forEach(t => {t.style.height = 'auto'});
  const hs = ts.map(t => Math.max(3 * l, Math.ceil(t.scrollHeight / l) * l));
  ts.forEach((t, i) => {t.style.height = hs[i] + 'px'});
}
function decorate(dayKey, info) {
  const b = bodyEl(); if (!b) return;
  info ||= {};
  const key = NK + [st.lang, st.q, dayKey].join('/');
  const data = load(key);
  hist = []; dirty = false; clearTimeout(dirtyT);
  cur = {key, data, meta: {t: {q: info.qt || '', l: info.lt || '', d: info.dt || '', date: info.date || ''}, qn: 0}};
  const had = data.u != null || Object.keys(data.a).length || data.h.length;
  const before = JSON.stringify([data.a, data.m, data.h, data.qn]);
  const mk = (k, label, qtext) => {
    const w = document.createElement('div'); w.className = 'ssans'; w.dataset.q = qtext || '';
    const lab = label + (qtext ? ': ' + norm(qtext).slice(0, 80) : '');
    w.innerHTML = `<label for="ssta-${k}">${esc(label)}</label><textarea id="ssta-${k}" class="ssta" data-ssta="${k}" rows="3" spellcheck="true" autocapitalize="sentences" aria-label="${esc(lab)}"></textarea>`;
    w.querySelector('textarea').value = data.a[k] || '';
    return w;
  };
  // В данных Adventech вопрос и задание оформлены как <p><code>…</code></p> (бывает без «?»: «…следующие!», «Dan. 2:38 Head of gold»).
  // Если такая разметка есть, вопросы берём только по ней; иначе (комментарий учителя: ol/li) ищем «?» в конце абзаца.
  const leaf = [...b.querySelectorAll('p,li,blockquote')].filter(el => !el.querySelector('p,li,blockquote'));
  const codeQ = leaf.filter(el => {const c = norm([...el.querySelectorAll('code')].map(x => x.textContent).join(' ')); return c && c.length >= norm(el.textContent).length * 0.6});
  const blocks = codeQ.length ? codeQ : leaf.filter(el => QRE.test(el.textContent.trim()));
  const qt = blocks.map(el => norm(el.textContent));
  const sn = s => norm(s).slice(0, 80);
  // ответы привязаны к вопросу по тексту: если API добавил/убрал вопрос, ответ остаётся у своего вопроса
