// Субботняя школа внутри «Слово»: вкладка внизу рядом с «Библия».
// Уроки берутся из открытого API Adventech (sabbath-school.adventech.io), стихи открываются в Библии приложения.
(() => {
const API = 'https://sabbath-school.adventech.io/api/v2/';
const LS = {
  get(k, d) {try {const v = localStorage.getItem('slovo.' + k); return v == null ? d : JSON.parse(v)} catch {return d}},
  set(k, v) {try {localStorage.setItem('slovo.' + k, JSON.stringify(v))} catch {}}
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const LANGS = {ru: 'Русский', ro: 'Română', en: 'English'};
const CODES = {gen:10,exod:20,exo:20,lev:30,num:40,deut:50,deu:50,josh:60,jos:60,judg:70,jdg:70,ruth:80,rut:80,'1sam':90,'1sa':90,'2sam':100,'2sa':100,'1kgs':110,'1ki':110,'2kgs':120,'2ki':120,'1chr':130,'1ch':130,'2chr':140,'2ch':140,ezra:150,ezr:150,neh:160,esth:190,est:190,job:220,ps:230,psa:230,prov:240,pro:240,eccl:250,ecc:250,song:260,sng:260,isa:290,jer:300,lam:310,ezek:330,ezk:330,dan:340,hos:350,joel:360,jol:360,amos:370,amo:370,obad:380,oba:380,jonah:390,jon:390,mic:400,nah:410,hab:420,zeph:430,zep:430,hag:440,zech:450,zec:450,mal:460,matt:470,mat:470,mark:480,mrk:480,luke:490,luk:490,john:500,jhn:500,acts:510,act:510,rom:520,'1cor':530,'1co':530,'2cor':540,'2co':540,gal:550,eph:560,phil:570,php:570,col:580,'1thess':590,'1th':590,'2thess':600,'2th':600,'1tim':610,'1ti':610,'2tim':620,'2ti':620,titus:630,tit:630,phlm:640,phm:640,heb:650,jas:660,'1pet':670,'1pe':670,'2pet':680,'2pe':680,'1john':690,'1jn':690,'2john':700,'2jn':700,'3john':710,'3jn':710,jude:720,jud:720,rev:730};

const st = Object.assign({lang: 'ru', q: '', l: '', d: ''}, LS.get('ss', {}));
let curBible = [], open = false, qList = null, view = null, token = 0, scrollMem = {};
const save = () => LS.set('ss', {lang: st.lang, q: st.q, l: st.l, d: st.d});

async function api(path) {
  const key = 'ssc.' + path;
  try {
    const r = await fetch(API + path, {cache: 'no-cache'});
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    try {sessionStorage.setItem(key, JSON.stringify(j))} catch {}
    try {localStorage.setItem('slovo.' + key, JSON.stringify(j))} catch {
      try {Object.keys(localStorage).filter(k => k.startsWith('slovo.ssc.')).slice(0, 20).forEach(k => localStorage.removeItem(k)); localStorage.setItem('slovo.' + key, JSON.stringify(j))} catch {}
    }
    return j;
  } catch (e) {
    const c = sessionStorage.getItem(key) || localStorage.getItem('slovo.' + key);
    if (c) return JSON.parse(c);
    throw e;
  }
}

// ссылка вида «Gen127» + видимый текст «Быт. 1:27, 28» -> книга/глава/стих приложения
function parseVerse(attr, text) {
  const first = String(attr || '').split(/[-,]/)[0].trim();
  const m = first.match(/^(\d?[A-Za-z]+?)(\d+)$/);
  if (!m) return null;
  const b = CODES[m[1].toLowerCase()];
  if (!b) return null;
  const D = m[2];
  let c, v;
  const t = String(text || '').match(/(\d+)\s*:\s*(\d+)/);
  if (t && t[1] + t[2] === D) {c = +t[1]; v = +t[2]}
  else if (D.length <= 2) {c = +D[0]; v = +D.slice(1) || 1}
  else if (b === 230 && D.length >= 4) {c = +D.slice(0, D.length - 2); v = +D.slice(-2)}
  else {c = +D.slice(0, D.length - 2) || +D[0]; v = +D.slice(c.toString().length) || 1}
  return {b, c: c || 1, v: v || 1};
}

const DROP = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|IMG|LINK|META|FORM|INPUT|BUTTON|SVG|VIDEO|AUDIO|SOURCE)$/;
function clean(html) {
  const doc = new DOMParser().parseFromString('<div>' + String(html || '') + '</div>', 'text/html');
  const walk = el => {
    for (const n of [...el.childNodes]) {
      if (n.nodeType !== 1) continue;
      if (DROP.test(n.nodeName)) {n.remove(); continue}
      if (n.nodeName === 'A') {
        if (n.classList.contains('verse')) {
          const raw = n.getAttribute('verse') || '';
          const p = parseVerse(raw, n.textContent);
          for (const a of [...n.attributes]) n.removeAttribute(a.name);
          if (p || raw) {n.className = 'ssv'; n.dataset.ssk = raw; if (p) n.dataset.ssgo = p.b + ':' + p.c + ':' + p.v; n.setAttribute('role', 'button'); n.tabIndex = 0}
          else walk(n);
        } else {walk(n); n.replaceWith(...n.childNodes)}
        continue;
      }
      walk(n);
      for (const a of [...n.attributes]) n.removeAttribute(a.name);
    }
  };
  walk(doc.body.firstChild);
  return doc.body.firstChild.innerHTML;
}

const css = document.createElement('style');
css.textContent = `
#ssView{position:fixed;left:0;right:0;top:0;bottom:var(--foot,58px);z-index:21;background:var(--bg,#fff);color:var(--ink,#111);overflow:auto;-webkit-overflow-scrolling:touch;display:none}
#ssView.on{display:block}
#ssView .ssin{max-width:760px;margin:0 auto;padding:calc(10px + env(safe-area-inset-top)) 14px 28px}
#ssView header{display:flex;align-items:center;gap:8px;position:sticky;top:0;background:var(--bg,#fff);padding:calc(8px + env(safe-area-inset-top)) 0 8px;margin-bottom:6px;border-bottom:1px solid var(--line,#ddd);z-index:2}
#ssView header h2{flex:1;margin:0;font:700 18px/1.25 system-ui;min-width:0}
#ssView header button,#ssView header select,#ssView .row button,#ssView .nav button{font:600 14px system-ui;color:var(--ink,#111);background:var(--pale,#eef3f2);border:0;border-radius:10px;padding:9px 12px;min-height:40px;cursor:pointer}
#ssView .row{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:12px;margin:0 0 8px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--panel,#fff);color:inherit;font:inherit;cursor:pointer}
#ssView .row img{width:54px;height:54px;border-radius:9px;object-fit:cover;flex:none;background:var(--pale,#eef3f2)}
#ssView .row b{display:block;font:650 16px/1.3 system-ui}
#ssView .row small,#ssView .muted{color:var(--ink2,#667);font:13px/1.4 system-ui}
#ssView .row .n{width:34px;height:34px;border-radius:50%;background:var(--pale,#eef3f2);color:var(--sea,#126b62);display:flex;align-items:center;justify-content:center;font:700 14px system-ui;flex:none}
#ssView .body{font:17px/1.65 Georgia,'Times New Roman',serif}
#ssView .body h1,#ssView .body h2,#ssView .body h3,#ssView .body h4{font-family:system-ui;line-height:1.3;margin:1.1em 0 .4em}
#ssView .body blockquote{margin:1em 0;padding:.2em 0 .2em 14px;border-left:3px solid var(--sea,#126b62);color:var(--ink2,#445)}
#ssView .body a.ssv{color:var(--sea,#126b62);text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-weight:600}
#ssView .nav{display:flex;gap:8px;justify-content:space-between;margin-top:22px}
#ssView .nav button{flex:1}
#ssView .nav button[disabled]{opacity:.4}
#ssView .tag{display:inline-block;font:600 11px system-ui;background:var(--pale,#eef3f2);color:var(--sea,#126b62);border-radius:6px;padding:2px 6px;margin-left:6px}
#ssView .err{padding:14px;border:1px solid var(--line,#ddd);border-radius:12px}
#ssView .ssans{margin:6px 0 16px}
#ssView .ssans label{display:block;font:600 12px system-ui;color:var(--ink2,#667);margin:0 0 2px}
#ssView textarea.ssta{display:block;width:100%;box-sizing:border-box;min-height:96px;height:96px;margin:0;padding:0 4px;border:0;border-bottom:1px solid var(--line,#bbb);outline:0;resize:none;overflow:hidden;color:var(--ink,#111);font:17px/32px Georgia,'Times New Roman',serif;background:repeating-linear-gradient(to bottom,transparent 0,transparent 31px,var(--line,#bbb) 31px,var(--line,#bbb) 32px) local;-webkit-appearance:none;border-radius:0}
#ssView textarea.ssta:focus{background-color:color-mix(in srgb,var(--pale,#eef3f2) 55%,transparent)}
#ssView mark.ssh{color:#111;border-radius:3px;padding:0}
mark.ssh.c1{background:#ffe27a}mark.ssh.c2{background:#b7e4a0}mark.ssh.c3{background:#a9d6ff}mark.ssh.c4{background:#ffc2d9}mark.ssh.c5{background:#ffcf99}
#ssPal{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--foot,58px) + 10px);z-index:24;display:none;gap:8px;align-items:center;background:var(--panel,#fff);color:var(--ink,#111);border:1px solid var(--line,#ccc);border-radius:26px;padding:8px 12px;box-shadow:0 4px 18px #0003}
#ssPal.on{display:flex}
#ssPal button{width:34px;height:34px;border-radius:50%;border:2px solid #0002;padding:0;cursor:pointer;font:700 15px system-ui;color:#333;background:#eee;display:flex;align-items:center;justify-content:center}
#ssPal button.c1{background:#ffe27a}#ssPal button.c2{background:#b7e4a0}#ssPal button.c3{background:#a9d6ff}#ssPal button.c4{background:#ffc2d9}#ssPal button.c5{background:#ffcf99}
body.rdhide #ws,body.rdhide #deck{inset:0}
body.rdhide #tb{transform:translateY(-120%)}
body.rdhide #modeRow{transform:translateY(120%)}
body.rdhide #bar{display:none!important}
body #bar .bar-in{overflow-x:auto;max-width:100%;box-sizing:border-box;-webkit-overflow-scrolling:touch;scrollbar-width:none}
body #bar{max-width:98vw}
body #tb,body #modeRow{transition:transform .2s ease}
`;
document.head.append(css);

const root = document.createElement('div');
root.id = 'ssView';
root.setAttribute('role', 'region');
root.setAttribute('aria-label', 'Субботняя школа');
document.body.append(root);

const hdr = (title, back) => `<header>${back ? `<button data-ss="${back}" aria-label="Назад">←</button>` : ''}<h2>${esc(title)}</h2><select data-sslang aria-label="Язык">${Object.entries(LANGS).map(([k, n]) => `<option value="${k}" ${k === st.lang ? 'selected' : ''}>${n}</option>`).join('')}</select></header>`;
const parseDate = s => {const m = String(s || '').match(/(\d+)\/(\d+)\/(\d+)/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null};
const fmt = s => {const d = parseDate(s); return d ? d.toLocaleDateString(st.lang === 'ru' ? 'ru-RU' : st.lang === 'ro' ? 'ro-RO' : 'en-US', {day: 'numeric', month: 'long'}) : esc(s)};
const fail = (e, retry) => `<div class="err"><b>Не удалось загрузить.</b><p class="muted">Нужен интернет. Ранее открытые уроки доступны без сети.</p><p class="muted">${esc(e?.message || '')}</p><button class="row" data-ss="${retry}" style="width:auto">Повторить</button></div>`;

function paint(html) {
  const sc = root.scrollTop;
  root.innerHTML = '<div class="ssin">' + html + '</div>';
  return sc;
}
async function show(kind, arg) {
  const my = ++token;
  scrollMem[view] = root.scrollTop;
  const key = kind + ':' + (arg || '');
  view = key;
  root.innerHTML = '<div class="ssin"><p class="muted" style="padding:30px 0;text-align:center">Загрузка…</p></div>';
  try {
    if (kind === 'quarters') {
      qList ||= {};
      const list = qList[st.lang] ||= await api(st.lang + '/quarterlies/index.json');
      if (my !== token) return;
      const now = new Date();
      const cur = list.find(q => !/-ay$|-cq$|-in$/.test(q.id) && parseDate(q.start_date) <= now && now <= new Date(parseDate(q.end_date).getTime() + 864e5)) || list[0];
      const rows = list.slice(0, 40).map(q => `<button class="row" data-ssq="${esc(q.id)}"><img src="${esc(q.cover || '')}" alt="" loading="lazy"><div><b>${esc(q.title)}${q.id === cur?.id ? '<span class="tag">сейчас</span>' : ''}${/-ay$/.test(q.id) ? '<span class="tag">молодёжь</span>' : ''}</b><small>${esc(q.human_date || q.id)}</small></div></button>`).join('');
      paint(hdr('Субботняя школа') + rows);
      qList.cur = cur;
    } else if (kind === 'lessons') {
      const j = await api(`${st.lang}/quarterlies/${arg}/index.json`);
      if (my !== token) return;
      paint(hdr(j.quarterly.title, 'quarters') + `<p class="muted">${esc(j.quarterly.human_date || '')}</p>` + j.lessons.map(l => `<button class="row" data-ssl="${esc(l.id)}"><span class="n">${esc(l.id)}</span><div><b>${esc(l.title)}</b><small>${fmt(l.start_date)} – ${fmt(l.end_date)}</small></div></button>`).join(''));
    } else if (kind === 'days') {
      const j = await api(`${st.lang}/quarterlies/${st.q}/lessons/${arg}/index.json`);
      if (my !== token) return;
      paint(hdr(j.lesson.title, 'lessons') + `<p class="muted">${fmt(j.lesson.start_date)} – ${fmt(j.lesson.end_date)}</p>` + j.days.map(d => `<button class="row" data-ssd="${esc(d.id)}"><span class="n">${esc(d.id)}</span><div><b>${esc(d.title)}</b><small>${fmt(d.date)}</small></div></button>`).join(''));
    } else if (kind === 'day') {
      const [l, d] = arg.split('/');
      const [day, les] = await Promise.all([api(`${st.lang}/quarterlies/${st.q}/lessons/${l}/days/${d}/read/index.json`), api(`${st.lang}/quarterlies/${st.q}/lessons/${l}/index.json`)]);
      if (my !== token) return;
      curBible = Array.isArray(day.bible) ? day.bible : [];
      const ids = les.days.map(x => x.id), i = ids.indexOf(d);
      const prev = i > 0 ? ids[i - 1] : null, next = i >= 0 && i < ids.length - 1 ? ids[i + 1] : null;
      paint(hdr(les.lesson.title, 'days') + `<h3 style="margin:.6em 0 0;font:700 20px/1.3 system-ui">${esc(day.title)}</h3><p class="muted">${fmt(day.date)}</p><div class="body">${clean(day.content)}</div><div class="nav"><button data-ssd="${prev || ''}" ${prev ? '' : 'disabled'}>← Назад</button><button data-ss="days">Все дни</button><button data-ssd="${next || ''}" ${next ? '' : 'disabled'}>Дальше →</button></div>`);
      decorate(l + '/' + d);
    }
    root.scrollTop = scrollMem[key] || 0;
  } catch (e) {
    if (my === token) paint(hdr('Субботняя школа') + fail(e, kind === 'quarters' ? 'quarters' : 'days'));
  }
}

async function home() {
  if (!st.q) {
    try {
      qList ||= {};
      const list = qList[st.lang] ||= await api(st.lang + '/quarterlies/index.json');
      const now = new Date();
      const cur = list.find(q => !/-ay$|-cq$|-in$/.test(q.id) && parseDate(q.start_date) <= now && now <= new Date(parseDate(q.end_date).getTime() + 864e5));
      if (cur) {st.q = cur.id; save(); return show('lessons', st.q)}
    } catch {}
    return show('quarters');
  }
  if (!st.l) return show('lessons', st.q);
  if (!st.d) return show('days', st.l);
  return show('day', st.l + '/' + st.d);
}
function setOpen(v) {
  open = v;
  root.classList.toggle('on', v);
  syncTab();
  if (v) home();
}

root.addEventListener('click', e => {
  const t = e.target.closest('[data-ss],[data-ssq],[data-ssl],[data-ssd],[data-ssgo],[data-ssk]');
  if (!t) return;
  if (t.dataset.ssgo != null || t.dataset.ssk != null) {popup(t); return}
  if (t.dataset.ssq != null) {st.q = t.dataset.ssq; st.l = ''; st.d = ''; save(); show('lessons', st.q); return}
  if (t.dataset.ssl != null) {st.l = t.dataset.ssl; st.d = ''; save(); show('days', st.l); return}
  if (t.dataset.ssd != null) {if (!t.dataset.ssd) return; st.d = t.dataset.ssd; save(); show('day', st.l + '/' + st.d); return}
  const a = t.dataset.ss;
  if (a === 'quarters') {st.q = ''; st.l = ''; st.d = ''; save(); show('quarters')}
  else if (a === 'lessons') {st.l = ''; st.d = ''; save(); show('lessons', st.q)}
  else if (a === 'days') {st.d = ''; save(); show('days', st.l)}
});
root.addEventListener('keydown', e => {if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('a.ssv')) {e.preventDefault(); e.target.click()}});
root.addEventListener('change', e => {
  if (!e.target.matches('[data-sslang]')) return;
  st.lang = e.target.value; st.q = ''; st.l = ''; st.d = ''; save(); show('quarters');
});

// текст стиха открывается окном внутри раздела, переход в Библию только по кнопке
const popCss = document.createElement('style');
popCss.textContent = `
#ssPop{position:fixed;inset:0;z-index:25;display:none;background:#0006}
#ssPop.on{display:block}
#ssPop .sh{position:absolute;left:0;right:0;bottom:0;max-height:78vh;display:flex;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#111);border-radius:18px 18px 0 0;box-shadow:0 -6px 28px #0004;padding-bottom:env(safe-area-inset-bottom)}
#ssPop .hd{display:flex;align-items:center;gap:8px;padding:12px 14px 8px}
#ssPop .hd b{flex:1;font:700 16px/1.3 system-ui}
#ssPop .tabs{display:flex;gap:6px;padding:0 14px 8px;overflow-x:auto}
#ssPop button{font:600 14px system-ui;color:var(--ink,#111);background:var(--pale,#eef3f2);border:0;border-radius:10px;padding:9px 12px;min-height:40px;cursor:pointer}
#ssPop button.cur{background:var(--sea,#126b62);color:#fff}
#ssPop .tx{overflow:auto;padding:4px 16px 12px;font:18px/1.6 Georgia,'Times New Roman',serif;-webkit-overflow-scrolling:touch}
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
  const tr = curBible.filter(x => x && x.verses && x.verses[key] != null);
  popState = {key, go, title: a.textContent.trim(), tr, i: 0};
  paintPop();
  pop.classList.add('on');
}
function paintPop() {
  const p = popState; if (!p) return;
  const cur = p.tr[p.i];
  const text = cur ? clean(cur.verses[p.key]) : '<p class="muted">Текста нет в уроке. Откройте стих в Библии.</p>';
  pop.innerHTML = `<div class="sh" role="dialog" aria-label="${esc(p.title)}"><div class="hd"><b>${esc(p.title)}</b><button data-pclose aria-label="Закрыть">✕</button></div>`
    + (p.tr.length > 1 ? `<div class="tabs">${p.tr.map((x, i) => `<button data-ptr="${i}" class="${i === p.i ? 'cur' : ''}">${esc(x.name)}</button>`).join('')}</div>` : '')
    + `<div class="tx">${text}</div><div class="ft">${p.go ? '<button data-pgo>Открыть в Библии</button>' : ''}<button data-pclose>Закрыть</button></div></div>`;
}
pop.addEventListener('click', e => {
  if (e.target === pop || e.target.closest('[data-pclose]')) {pop.classList.remove('on'); popState = null; return}
  const t = e.target.closest('[data-ptr]');
  if (t) {popState.i = +t.dataset.ptr; paintPop(); return}
  if (e.target.closest('[data-pgo]')) {
    const g = popState.go; pop.classList.remove('on'); popState = null;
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

// ответы на вопросы (строчки) и выделение цветом, сохраняются на устройстве по дням
let cur = null, pend = null, ctx = null, palT = 0;
const bodyEl = () => root.querySelector('.body');
const QRE = /\?[\s»”"')\]*]*$/;
function grow(t) {t.style.height = 'auto'; t.style.height = Math.max(96, Math.ceil(t.scrollHeight / 32) * 32) + 'px'}
function decorate(dayKey) {
  const b = bodyEl(); if (!b) return;
  const key = 'n.' + [st.lang, st.q, dayKey].join('/');
  const data = LS.get(key, {a: {}, h: []});
  data.a ||= {}; data.h ||= [];
  cur = {key, data};
  const mk = (i, label) => {
    const w = document.createElement('div'); w.className = 'ssans';
    w.innerHTML = `<label>${label}</label><textarea class="ssta" data-ssta="${i}" rows="3" spellcheck="true" autocapitalize="sentences"></textarea>`;
    const t = w.querySelector('textarea'); t.value = data.a[i] || '';
    return w;
  };
  const blocks = [...b.querySelectorAll('p,li,blockquote')].filter(el => !el.querySelector('p,li,blockquote') && QRE.test(el.textContent.trim()));
  blocks.forEach((el, n) => {
    const w = mk('q' + n, 'Мой ответ');
    if (el.tagName === 'LI') el.append(w); else el.after(w);
  });
  b.append(mk('g', 'Мои заметки к дню'));
  b.querySelectorAll('textarea.ssta').forEach(grow);
  data.h.forEach((h, i) => applyHl(h, i));
}
const tnodes = () => {
  const b = bodyEl(), out = []; if (!b) return out;
  const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest('.ssans') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  let n, pos = 0;
  while ((n = w.nextNode())) {out.push({n, s: pos, e: pos + n.length}); pos += n.length}
  return out;
};
function offOf(node, o) {
  const r = document.createRange(); r.setStart(node, o); r.collapse(true);
  const all = tnodes(); let total = 0;
  for (const t of all) {
    if (t.n === node) return t.s + o;
    if (r.comparePoint(t.n, t.n.length) <= 0) {total = t.e; continue}
    return t.s;
  }
  return total;
}
function applyHl(h, i) {
  const segs = [];
  for (const t of tnodes()) {
    const a = Math.max(h.s, t.s), c = Math.min(h.e, t.e);
    if (a < c) segs.push({n: t.n, a: a - t.s, b: c - t.s});
  }
  for (const g of segs) {
    try {
      const r = document.createRange(); r.setStart(g.n, g.a); r.setEnd(g.n, g.b);
      const m = document.createElement('mark'); m.className = 'ssh c' + h.c; m.dataset.i = i;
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
const saveCur = () => cur && LS.set(cur.key, cur.data);
function subtract(s, e) {
  cur.data.h = cur.data.h.flatMap(h => h.e <= s || h.s >= e ? [h] : [...(h.s < s ? [{...h, e: s}] : []), ...(h.e > e ? [{...h, s: e}] : [])]);
}
const pal = document.createElement('div');
pal.id = 'ssPal';
pal.innerHTML = [1, 2, 3, 4, 5].map(c => `<button class="c${c}" data-c="${c}" aria-label="Цвет ${c}"></button>`).join('') + '<button data-c="0" aria-label="Снять выделение">✕</button>';
document.body.append(pal);
const showPal = () => {clearTimeout(palT); pal.classList.add('on')};
const hidePal = (now) => {clearTimeout(palT); palT = setTimeout(() => {pal.classList.remove('on'); pend = null; ctx = null}, now ? 0 : 350)};
pal.addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b || !cur) return;
  e.preventDefault();
  const c = +b.dataset.c;
  if (ctx != null) {
    const h = cur.data.h[ctx.i];
    if (h) {if (c) h.c = c; else cur.data.h.splice(ctx.i, 1)}
  } else if (pend && pend.e > pend.s) {
    subtract(pend.s, pend.e);
    if (c) cur.data.h.push({s: pend.s, e: pend.e, c});
  }
  saveCur(); repaintHl();
  try {getSelection().removeAllRanges()} catch {}
  hidePal(true);
});
document.addEventListener('selectionchange', () => {
  if (!open) return;
  const sel = getSelection(), b = bodyEl();
  if (!b || !sel.rangeCount || sel.isCollapsed) {if (pal.classList.contains('on') && ctx == null) hidePal(); return}
  const r = sel.getRangeAt(0);
  if (!b.contains(r.commonAncestorContainer) || (r.commonAncestorContainer.parentElement || r.commonAncestorContainer).closest?.('.ssans')) {hidePal(); return}
  const s = offOf(r.startContainer, r.startOffset), e = offOf(r.endContainer, r.endOffset);
  if (e > s) {pend = {s, e}; ctx = null; showPal()}
});
root.addEventListener('input', e => {
  const t = e.target.closest('textarea.ssta'); if (!t || !cur) return;
  grow(t);
  cur.data.a[t.dataset.ssta] = t.value;
  if (!t.value) delete cur.data.a[t.dataset.ssta];
  saveCur();
});
root.addEventListener('click', e => {
  const m = e.target.closest('mark.ssh');
  if (!m || !getSelection().isCollapsed) return;
  ctx = {i: +m.dataset.i}; pend = null; showPal();
  clearTimeout(palT); palT = setTimeout(() => {if (ctx) hidePal(true)}, 6000);
});
// закрытие панели цвета вместе с разделом
const closeWatch = new MutationObserver(() => {if (!open) hidePal(true)});
closeWatch.observe(root, {attributes: true, attributeFilter: ['class']});

// автоскрытие панелей при чтении Библии: вниз скрывает, вверх возвращает
{
  const last = new WeakMap(); let quiet = 0;
  const setHide = v => {
    if (document.body.classList.contains('rdhide') === v) return;
    document.body.classList.toggle('rdhide', v); quiet = Date.now() + 500;
  };
  document.addEventListener('scroll', e => {
    const t = e.target;
    if (open || !(t instanceof Element) || !t.matches('.wb')) return;
    const y = t.scrollTop, p = last.has(t) ? last.get(t) : y; last.set(t, y);
    if (Date.now() < quiet) return;
    const d = y - p;
    if (y < 24) setHide(false);
    else if (d > 10 && y > 90) setHide(true);
    else if (d < -10) setHide(false);
  }, true);
  document.addEventListener('click', e => {
    if (e.target.closest('[data-go],[data-mode],[data-windows],[data-morelist],[data-sstab],#sheet,#exitFocus')) setHide(false);
  }, true);
  new MutationObserver(() => {if (open) document.body.classList.remove('rdhide')}).observe(root, {attributes: true, attributeFilter: ['class']});
}

let busy = false;
const watch = () => {
  const row = document.getElementById('modeRow');
  if (!row) {setTimeout(watch, 300); return}
  syncTab();
  new MutationObserver(() => {if (busy) return; busy = true; try {syncTab()} finally {busy = false}}).observe(row, {childList: true, subtree: true, characterData: true});
};
watch();
})();
