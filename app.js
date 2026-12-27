// «Слово» — читалка Библии с модулями MyBible, e-Sword, Zefania, OSIS, BibleQuote, USFM
import {firebaseConfig} from './config.js';
const VER = '2.0.0-beta.4';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast = (t, ms = 2600) => {const e = $('#toast'); e.textContent = t; e.classList.remove('hid'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hid'), ms)};
const ICON = {
  chev:'<path d="m6 9 6 6 6-6"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>', left:'<path d="m15 6-6 6 6 6"/>', right:'<path d="m9 6 6 6-6 6"/>',
  cols:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>', copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  bm:'<path d="M6 3.5h12v17l-6-4-6 4z"/>', spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  tr:'<path d="M4 5h9M8.5 3v2c0 4-2 7-5 8.5M6 9c1.5 2.5 3.5 4 6 4.5"/><path d="m13 21 4-10 4 10M14.5 17.5h5"/>', aa:'<path d="M3 18 8 6l5 12M4.8 14h6.4"/><path d="M14 18l3.5-8.5L21 18M15.2 15.3h4.6"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
};
const ic = (n, s = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${s}>${ICON[n]}</svg>`;

/* ---------------- книги ---------------- */
const BOOKS = [[10,'Быт','Бытие','Gen'],[20,'Исх','Исход','Exo'],[30,'Лев','Левит','Lev'],[40,'Чис','Числа','Num'],[50,'Втор','Второзаконие','Deu'],[60,'Нав','Иисус Навин','Jos'],[70,'Суд','Судьи','Jdg'],[80,'Руф','Руфь','Rut'],[90,'1Цар','1 Царств','1Sa'],[100,'2Цар','2 Царств','2Sa'],[110,'3Цар','3 Царств','1Ki'],[120,'4Цар','4 Царств','2Ki'],[130,'1Пар','1 Паралипоменон','1Ch'],[140,'2Пар','2 Паралипоменон','2Ch'],[790,'Мол','Молитва Манассии','Man'],[150,'Езд','Ездра','Ezr'],[160,'Неем','Неемия','Neh'],[165,'2Езд','2 Ездры','1Es'],[170,'Тов','Товит','Tob'],[180,'Иудф','Иудифь','Jdt'],[190,'Есф','Есфирь','Est'],[220,'Иов','Иов','Job'],[230,'Пс','Псалтирь','Psa'],[240,'Прит','Притчи','Pro'],[250,'Еккл','Екклесиаст','Ecc'],[260,'Песн','Песнь Песней','Sng'],[270,'Прем','Премудрость','Wis'],[280,'Сир','Сирах','Sir'],[290,'Ис','Исаия','Isa'],[300,'Иер','Иеремия','Jer'],[310,'Плач','Плач Иеремии','Lam'],[315,'Посл','Послание Иеремии','LJe'],[320,'Вар','Варух','Bar'],[330,'Иез','Иезекииль','Ezk'],[340,'Дан','Даниил','Dan'],[350,'Ос','Осия','Hos'],[360,'Иоил','Иоиль','Jol'],[370,'Ам','Амос','Amo'],[380,'Авд','Авдий','Oba'],[390,'Иона','Иона','Jon'],[400,'Мих','Михей','Mic'],[410,'Наум','Наум','Nam'],[420,'Авв','Аввакум','Hab'],[430,'Соф','Софония','Zep'],[440,'Агг','Аггей','Hag'],[450,'Зах','Захария','Zec'],[460,'Мал','Малахия','Mal'],[462,'1Мак','1 Маккавейская','1Ma'],[464,'2Мак','2 Маккавейская','2Ma'],[466,'3Мак','3 Маккавейская','3Ma'],[468,'3Езд','3 Ездры','2Es'],[470,'Мф','От Матфея','Mat'],[480,'Мк','От Марка','Mrk'],[490,'Лк','От Луки','Luk'],[500,'Ин','От Иоанна','Jhn'],[510,'Деян','Деяния','Act'],[660,'Иак','Иакова','Jas'],[670,'1Пет','1 Петра','1Pe'],[680,'2Пет','2 Петра','2Pe'],[690,'1Ин','1 Иоанна','1Jn'],[700,'2Ин','2 Иоанна','2Jn'],[710,'3Ин','3 Иоанна','3Jn'],[720,'Иуд','Иуды','Jud'],[520,'Рим','Римлянам','Rom'],[530,'1Кор','1 Коринфянам','1Co'],[540,'2Кор','2 Коринфянам','2Co'],[550,'Гал','Галатам','Gal'],[560,'Еф','Ефесянам','Eph'],[570,'Флп','Филиппийцам','Php'],[580,'Кол','Колоссянам','Col'],[590,'1Фес','1 Фессалоникийцам','1Th'],[600,'2Фес','2 Фессалоникийцам','2Th'],[610,'1Тим','1 Тимофею','1Ti'],[620,'2Тим','2 Тимофею','2Ti'],[630,'Тит','Титу','Tit'],[640,'Флм','Филимону','Phm'],[650,'Евр','Евреям','Heb'],[730,'Откр','Откровение','Rev']];
const BK = new Map(BOOKS.map(b => [b[0], b]));
const PROTO = [10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,190,220,230,240,250,260,290,300,310,330,340,350,360,370,380,390,400,410,420,430,440,450,460,470,480,490,500,510,520,530,540,550,560,570,580,590,600,610,620,630,640,650,660,670,680,690,700,710,720,730];
// e-Sword / Zefania / OSIS порядковый номер 1..66 → номер MyBible
const ESW = [10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,190,220,230,240,250,260,290,300,310,330,340,350,360,370,380,390,400,410,420,430,440,450,460,470,480,490,500,510,520,530,540,550,560,570,580,590,600,610,620,630,640,650,660,670,680,690,700,710,720,730];
const OSIS = {Gen:10,Exod:20,Lev:30,Num:40,Deut:50,Josh:60,Judg:70,Ruth:80,'1Sam':90,'2Sam':100,'1Kgs':110,'2Kgs':120,'1Chr':130,'2Chr':140,Ezra:150,Neh:160,Esth:190,Job:220,Ps:230,Prov:240,Eccl:250,Song:260,Isa:290,Jer:300,Lam:310,Ezek:330,Dan:340,Hos:350,Joel:360,Amos:370,Obad:380,Jonah:390,Mic:400,Nah:410,Hab:420,Zeph:430,Hag:440,Zech:450,Mal:460,Matt:470,Mark:480,Luke:490,John:500,Acts:510,Rom:520,'1Cor':530,'2Cor':540,Gal:550,Eph:560,Phil:570,Col:580,'1Thess':590,'2Thess':600,'1Tim':610,'2Tim':620,Titus:630,Phlm:640,Heb:650,Jas:660,'1Pet':670,'2Pet':680,'1John':690,'2John':700,'3John':710,Jude:720,Rev:730,Tob:170,Jdt:180,Wis:270,Sir:280,Bar:320,EpJer:315,'1Macc':462,'2Macc':464,'3Macc':466,'1Esd':165,'2Esd':468,PrMan:790};
const USFM = {GEN:10,EXO:20,LEV:30,NUM:40,DEU:50,JOS:60,JDG:70,RUT:80,'1SA':90,'2SA':100,'1KI':110,'2KI':120,'1CH':130,'2CH':140,EZR:150,NEH:160,EST:190,JOB:220,PSA:230,PRO:240,ECC:250,SNG:260,ISA:290,JER:300,LAM:310,EZK:330,DAN:340,HOS:350,JOL:360,AMO:370,OBA:380,JON:390,MIC:400,NAM:410,HAB:420,ZEP:430,HAG:440,ZEC:450,MAL:460,MAT:470,MRK:480,LUK:490,JHN:500,ACT:510,ROM:520,'1CO':530,'2CO':540,GAL:550,EPH:560,PHP:570,COL:580,'1TH':590,'2TH':600,'1TI':610,'2TI':620,TIT:630,PHM:640,HEB:650,JAS:660,'1PE':670,'2PE':680,'1JN':690,'2JN':700,'3JN':710,JUD:720,REV:730,TOB:170,JDT:180,WIS:270,SIR:280,BAR:320,'1MA':462,'2MA':464,'3MA':466,'1ES':165,'2ES':468,MAN:790};
const isNT = b => b >= 470 && b <= 730;
const bkName = (b, mod) => mod?.books?.get(b)?.[1] || BK.get(b)?.[2] || ('Книга ' + b);
const bkShort = (b, mod) => mod?.books?.get(b)?.[0] || BK.get(b)?.[1] || String(b);
const refStr = (b, c, v, v2) => `${bkShort(b)} ${c}${v ? ':' + v : ''}${v2 && v2 !== v ? '–' + v2 : ''}`;

/* ---------------- хранилище ---------------- */
const idb = (() => {
  let p;
  const open = () => p ||= new Promise((res, rej) => {const r = indexedDB.open('slovo', 1); r.onupgradeneeded = () => {const d = r.result; d.createObjectStore('mods'); d.createObjectStore('kv')}; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error)});
  const tx = async (st, mode, fn) => {const d = await open(); return new Promise((res, rej) => {const t = d.transaction(st, mode); const s = t.objectStore(st); const r = fn(s); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error)})};
  const safe = real => async (...a) => {
    try{return await real(...a)}
    catch(e){p=null;warnStorage();throw e}
  };
  return {
    get: safe((st,k)=>tx(st,'readonly',s=>s.get(k))),
    set: safe((st,k,v)=>tx(st,'readwrite',s=>s.put(v,k))),
    del: safe((st,k)=>tx(st,'readwrite',s=>s.delete(k))),
    keys: safe(st=>tx(st,'readonly',s=>s.getAllKeys())),
  };
})();
function warnStorage(){
 if($('#storageWarn'))return;
 const el=document.createElement('div');el.id='storageWarn';el.setAttribute('role','alert');
 el.innerHTML='Не удалось сохранить данные. Проверьте место на устройстве. <button data-panel="data">Сделать копию</button> <button aria-label="Закрыть">×</button>';
 el.onclick=()=>el.remove();document.body.append(el);
}
const LS = {get(k, d) {try {const v = localStorage.getItem('slovo.' + k); return v == null ? d : JSON.parse(v)} catch {return d}}, set(k, v) {try {localStorage.setItem('slovo.' + k, JSON.stringify(v));return true} catch {warnStorage();return false}}};

const S = {
  view: 'read', pos: LS.get('pos', {b: 500, c: 1}), main: LS.get('main', 'RST'), par: LS.get('par', []), sel: null,
  tab: LS.get('tab', 'cm'), set: Object.assign({theme: 'mybible', showPen: true, showCmk: false, poetry: true, fs: 22, lh: 1.5, font: 'Literata', vnl: true, showCh: true, showVn: true, showSh: true, showXr: true, ital: true, tapWord: true, dicAuto: true, col: {}, fav: ['strong', 'tapWord'], jred: true, bcol: false, strong: false, morph: false, gkey: '', gmodel: 'gemini-flash-latest', autoTr: false, cmOff: [], syncDir: 'both', layP: {mode: 'col', per: 2}, layL: {mode: 'col', per: 2}}, LS.get('set2', {})),
  win: LS.get(LS.get('mode','read')==='study'?'studyWin':'win', null), dic: LS.get('dic', 'G26'), panel: null,
  mods: new Map(), // id -> meta {id,type,name,lang,size,info,rtl}
  notes: new Map(LS.get('notes', [])), user: null, ai: LS.get('ai', {}),
};
const saveSet = () => LS.set('set2', S.set);
if (!LS.get('lay3', 0)) {S.set.layL = {mode: 'col', per: 2}; S.set.layP = {mode: 'col', per: 2}; LS.set('lay3', 1); LS.set('set2', S.set)}


/* ---------------- SQLite ---------------- */
let SQL;
const sqlReady = (async () => {SQL = await initSqlJs({locateFile: f => './vendor/' + f})})();
const DBS = new Map();
async function db(id) {
  if (DBS.has(id)) return DBS.get(id);
  await sqlReady;
  const bytes = await idb.get('mods', id);
  if (!bytes) throw new Error('Модуль не найден: ' + id);
  const d = new SQL.Database(new Uint8Array(bytes));
  DBS.set(id, d);
  return d;
}
function q(d, sql, p = []) {const st = d.prepare(sql); const out = []; try {st.bind(p); while (st.step()) out.push(st.getAsObject())} finally {st.free()} return out}
const hasTable = (d, t) => q(d, "SELECT 1 FROM sqlite_master WHERE type='table' AND lower(name)=lower(?)", [t]).length > 0;
const cols = (d, t) => q(d, `PRAGMA table_info("${t}")`).map(r => r.name.toLowerCase());

/* ---------------- модули: определение типа и метаданные ---------------- */
function inspect(d, fname) {
  const info = {};
  if (hasTable(d, 'info')) for (const r of q(d, 'SELECT * FROM info')) info[String(r.name).toLowerCase()] = r.value;
  let type = null;
  if (hasTable(d, 'verses')) type = 'bible';
  else if (hasTable(d, 'commentaries')) type = 'commentary';
  else if (hasTable(d, 'dictionary')) type = 'dictionary';
  else if (hasTable(d, 'cross_references')) type = 'xref';
  else if (hasTable(d, 'subheadings') || hasTable(d, 'stories')) type = 'sub';
  if (!type && /\.(crossreferences)\./i.test(fname)) type = 'xref';
  return {type, info};
}
const TYPE_RU = {bible: 'Библия', commentary: 'Комментарий', dictionary: 'Словарь', xref: 'Ссылки', sub: 'Подзаголовки'};

async function loadMeta(id) {
  const d = await db(id); const m = S.mods.get(id) || {id};
  const {type, info} = inspect(d, m.file || id);
  Object.assign(m, {type, info, name: m.name || info.description || id, lang: info.language || '', rtl: info.right_to_left === 'true'});
  if (type === 'bible') {
    m.books = new Map();
    if (hasTable(d, 'books')) for (const r of q(d, 'SELECT * FROM books')) m.books.set(+r.book_number, [r.short_name || bkShort(+r.book_number), r.long_name || bkName(+r.book_number), r.book_color]);
    m.present = q(d, 'SELECT DISTINCT book_number b FROM verses ORDER BY b').map(r => +r.b);
    m.words = hasTable(d, 'words');
    m.strong = info.strong_numbers === 'true' || m.words;
  }
  if (type === 'dictionary') m.strong = info.is_strong === 'true' || info.type === 'strong' || /strong/i.test(m.name) || q(d, "SELECT 1 FROM dictionary WHERE topic GLOB '[GH][0-9]*' LIMIT 1").length > 0;
  S.mods.set(id, m);
  return m;
}
function saveModList() {LS.set('mods', [...S.mods.values()].map(m => ({id: m.id, name: m.name, type: m.type, size: m.size, file: m.file, src: m.src})))}

/* ---------------- импорт разных форматов ---------------- */
function newMB(info) {
  const d = new SQL.Database();
  d.run('CREATE TABLE info (name TEXT, value TEXT)');
  for (const [k, v] of Object.entries(info)) d.run('INSERT INTO info VALUES (?,?)', [k, String(v)]);
  return d;
}
function mbBible(d, rows, present) {
  d.run('CREATE TABLE verses (book_number INTEGER, chapter INTEGER, verse INTEGER, text TEXT)');
  d.run('BEGIN'); const st = d.prepare('INSERT INTO verses VALUES (?,?,?,?)');
  for (const r of rows) st.run(r); st.free(); d.run('COMMIT');
  d.run('CREATE INDEX verses_index ON verses (book_number, chapter, verse)');
  d.run('CREATE TABLE books (book_color TEXT, book_number NUMERIC, short_name TEXT, long_name TEXT)');
  for (const b of [...new Set(rows.map(r => r[0]))]) d.run('INSERT INTO books VALUES (?,?,?,?)', ['', b, bkShort(b), (present && present[b]) || bkName(b)]);
}
const rtfText = s => String(s || '').replace(/\\par[d]?/g, '\n').replace(/\{\\\*[^}]*\}/g, '').replace(/\\'([0-9a-f]{2})/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\u(-?\d+)\??/g, (m, n) => String.fromCharCode((+n + 65536) % 65536)).replace(/\\[a-z]+-?\d* ?/gi, '').replace(/[{}]/g, '').trim();
const isRtf = s => /^\s*\{?\\rtf|\\[a-z]+\d* /.test(String(s || ''));

function fromESword(src, fname) {
  const ext = fname.toLowerCase().split('.').pop();
  const det = hasTable(src, 'Details') ? q(src, 'SELECT * FROM Details')[0] || {} : {};
  const title = det.Title || det.Abbreviation || fname.replace(/\.[^.]+$/, '');
  const info = {description: title, language: '', detailed_info: rtfText(det.Description || '')};
  if (hasTable(src, 'Bible')) {
    const rows = q(src, 'SELECT Book,Chapter,Verse,Scripture FROM Bible').map(r => [ESW[r.Book - 1] || r.Book * 10, r.Chapter, r.Verse, eswText(r.Scripture)]);
    const d = newMB(info); mbBible(d, rows); return {d, type: 'bible', name: title};
  }
  if (hasTable(src, 'VerseCommentary') || hasTable(src, 'BookCommentary') || hasTable(src, 'ChapterCommentary')) {
    const d = newMB(info);
    d.run('CREATE TABLE commentaries (book_number NUMERIC, chapter_number_from NUMERIC, verse_number_from NUMERIC, chapter_number_to NUMERIC, verse_number_to NUMERIC, marker TEXT, text TEXT)');
    const ins = d.prepare('INSERT INTO commentaries VALUES (?,?,?,?,?,?,?)');
    if (hasTable(src, 'VerseCommentary')) for (const r of q(src, 'SELECT * FROM VerseCommentary')) ins.run([ESW[r.Book - 1], r.ChapterBegin, r.VerseBegin, r.ChapterEnd || r.ChapterBegin, r.VerseEnd || r.VerseBegin, '', eswHtml(r.Comments)]);
    if (hasTable(src, 'ChapterCommentary')) for (const r of q(src, 'SELECT * FROM ChapterCommentary')) ins.run([ESW[r.Book - 1], r.Chapter, 0, r.Chapter, 0, '', eswHtml(r.Comments)]);
    if (hasTable(src, 'BookCommentary')) for (const r of q(src, 'SELECT * FROM BookCommentary')) ins.run([ESW[r.Book - 1], 0, 0, 0, 0, '', eswHtml(r.Comments)]);
    ins.free(); d.run('CREATE INDEX ci ON commentaries (book_number, chapter_number_from)');
    return {d, type: 'commentary', name: title};
  }
  if (hasTable(src, 'Dictionary')) {
    const d = newMB(info); d.run('CREATE TABLE dictionary (topic TEXT, definition TEXT)');
    const ins = d.prepare('INSERT INTO dictionary VALUES (?,?)');
    for (const r of q(src, 'SELECT Topic,Definition FROM Dictionary')) ins.run([r.Topic, eswHtml(r.Definition)]);
    ins.free(); d.run('CREATE INDEX di ON dictionary (topic)');
    return {d, type: 'dictionary', name: title};
  }
  throw new Error('Не понял содержимое e-Sword файла .' + ext);
}
function eswText(s) {s = String(s || ''); if (isRtf(s)) s = rtfText(s.replace(/\\cf15\s*([^\\}]*)/g, '<J>$1</J>')); return s.replace(/<num>([GH]?)(\d+)<\/num>/gi, '<S>$2</S>').trim()}
function eswHtml(s) {s = String(s || ''); if (isRtf(s)) return esc(rtfText(s)).replace(/\n/g, '<br>'); return s}

function fromXml(text, fname) {
  const x = new DOMParser().parseFromString(text, 'application/xml');
  if (x.querySelector('parsererror')) throw new Error('Файл XML повреждён');
  const root = x.documentElement.nodeName.toLowerCase();
  const rows = [];
  if (root === 'xmlbible') { // Zefania
    const title = x.querySelector('INFORMATION title, information title')?.textContent || fname;
    for (const b of x.getElementsByTagName('BIBLEBOOK')) {
      const n = ESW[+b.getAttribute('bnumber') - 1]; if (!n) continue;
      for (const c of b.getElementsByTagName('CHAPTER')) for (const v of c.getElementsByTagName('VERS'))
        rows.push([n, +c.getAttribute('cnumber'), +v.getAttribute('vnumber'), zefVerse(v)]);
    }
    const d = newMB({description: title, language: x.querySelector('language')?.textContent || ''}); mbBible(d, rows); return {d, type: 'bible', name: title};
  }
  if (root === 'osis') {
    const title = x.querySelector('work title')?.textContent || fname;
    for (const v of x.querySelectorAll('verse[osisID]')) {
      const [bk, c, vv] = v.getAttribute('osisID').split(' ')[0].split('.'); const n = OSIS[bk]; if (!n) continue;
      rows.push([n, +c, +vv, osisVerse(v)]);
    }
    if (!rows.length) { // milestone verses (sID/eID)
      const walker = x.createTreeWalker(x.documentElement, NodeFilter.SHOW_ALL); let cur = null, buf = '';
      const flush = () => {if (cur) {const [bk, c, vv] = cur.split('.'); if (OSIS[bk]) rows.push([OSIS[bk], +c, +vv, buf.trim().replace(/\s+/g, ' ')])} buf = ''};
      for (let n = walker.currentNode; n; n = walker.nextNode()) {
        if (n.nodeType === 1 && n.nodeName === 'verse') {if (n.getAttribute('sID')) {flush(); cur = n.getAttribute('osisID')} else if (n.getAttribute('eID')) {flush(); cur = null}}
        else if (n.nodeType === 3 && cur && !n.parentNode.closest?.('note')) buf += n.nodeValue;
      }
    }
    const d = newMB({description: title}); mbBible(d, rows); return {d, type: 'bible', name: title};
  }
  throw new Error('Неизвестный XML: ' + root);
}
function zefVerse(v) {let s = ''; for (const n of v.childNodes) {if (n.nodeType === 3) s += esc(n.nodeValue); else if (n.nodeName === 'gr') s += esc(n.textContent) + (n.getAttribute('str') ? `<S>${n.getAttribute('str')}</S>` : ''); else if (n.nodeName === 'STYLE' && /red/i.test(n.getAttribute('css') || n.getAttribute('fs') || '')) s += `<J>${esc(n.textContent)}</J>`; else if (n.nodeName !== 'NOTE') s += esc(n.textContent)} return s.trim()}
function osisVerse(v) {let s = ''; const walk = el => {for (const n of el.childNodes) {if (n.nodeType === 3) s += esc(n.nodeValue); else if (n.nodeName === 'note') continue; else if (n.nodeName === 'w') {s += esc(n.textContent); const l = (n.getAttribute('lemma') || '').match(/strong:[GH]?0*(\d+)/); if (l) s += `<S>${l[1]}</S>`} else if (n.nodeName === 'q' && n.getAttribute('who') === 'Jesus') {s += '<J>'; walk(n); s += '</J>'} else walk(n)}}; walk(v); return s.trim().replace(/\s+/g, ' ')}

function fromUsfm(text, fname) {
  const rows = []; let b = 0, c = 0, title = fname;
  for (const part of text.split(/\\(?=(?:id|c|v|h|toc1|mt1?)\s)/)) {
    const m = part.match(/^(id|c|v|h|toc1|mt1?)\s+(\S+)\s*([\s\S]*)$/); if (!m) continue;
    if (m[1] === 'id') b = USFM[m[2].toUpperCase()] || 0;
    else if (m[1] === 'h' || m[1] === 'toc1') title = title;
    else if (m[1] === 'c') c = +m[2];
    else if (m[1] === 'v' && b) rows.push([b, c, parseInt(m[2]), esc(m[3].replace(/\\f .*?\\f\*/g, '').replace(/\\x .*?\\x\*/g, '').replace(/\\w ([^|\\]+)\|[^\\]*\\w\*/g, '$1').replace(/\\[a-z0-9]+\*?/g, '').replace(/\s+/g, ' ').trim())]);
  }
  const d = newMB({description: fname.replace(/\.[^.]+$/, '')}); mbBible(d, rows); return {d, type: 'bible', name: fname.replace(/\.[^.]+$/, '')};
}

async function fromBibleQuote(zip, files) {
  const iniName = Object.keys(files).find(n => /bibleqt\.ini$/i.test(n));
  const dir = iniName.replace(/[^/]*$/, '');
  const raw = await zip.file(iniName).async('uint8array');
  const dec = buf => {try {return new TextDecoder('utf-8', {fatal: true}).decode(buf)} catch {return new TextDecoder('windows-1251').decode(buf)}};
  const ini = dec(raw);
  const val = k => (ini.match(new RegExp('^\\s*' + k + '\\s*=\\s*(.*)$', 'mi')) || [])[1]?.trim();
  const title = val('BibleName') || 'BibleQuote';
  const verseSign = val('VerseSign') || '<p>', chapSign = val('ChapterSign') || '<h4>';
  const books = []; let cur = null;
  for (const line of ini.split(/\r?\n/)) {const m = line.match(/^\s*(PathName|FullName|ShortName|ChapterQty)\s*=\s*(.*)$/i); if (!m) continue; const k = m[1].toLowerCase(); if (k === 'pathname') books.push(cur = {path: m[2].trim()}); else if (cur) cur[k] = m[2].trim()}
  const rows = []; const names = {};
  const ot = val('OldTestament') !== 'N', nt = val('NewTestament') !== 'N';
  const order = [...(ot ? ESW.slice(0, 39) : []), ...(nt ? [470,480,490,500,510,660,670,680,690,700,710,720,520,530,540,550,560,570,580,590,600,610,620,630,640,650,730] : [])];
  for (let i = 0; i < books.length; i++) {
    const bk = books[i]; const fn = Object.keys(files).find(n => n.toLowerCase() === (dir + bk.path).toLowerCase()); if (!fn) continue;
    const n = guessBook(bk.fullname, bk.shortname) || order[i] || 1000 + i; names[n] = bk.fullname;
    const html = dec(await zip.file(fn).async('uint8array'));
    const chs = html.split(new RegExp(chapSign.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')).slice(1);
    chs.forEach((ch, ci) => {
      const vs = ch.split(new RegExp(verseSign.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')).slice(1);
      vs.forEach((v, vi) => {const t = bqText(v); if (t.replace(/<[^>]+>/g, '').trim()) rows.push([n, ci + 1, vi + 1, t])});
    });
  }
  const lang = (val('Language') || '').split(/[_-]/)[0].toLowerCase(); const sn = val('BibleShortName') || '';
  const d = newMB({description: title.replace(/\s+[A-Za-z]{5,}$/, ''), abbreviation: sn, language: lang, detailed_info: val('Copyright') || ''}); mbBible(d, rows, names); return {d, type: 'bible', name: title, id: sn.replace(/[^\p{L}\p{N}_+-]/gu, '').slice(0, 12)};
}
function bqText(v) {
  const out = []; const st = []; const re = /<(\/?)([A-Za-z]+)([^>]*?)(\/?)>|([^<]+)/g; let m, first = true;
  v = v.replace(/<sup>[^<]*<\/sup>/gi, '').replace(/^\s*\d+\s*/, '');
  while ((m = re.exec(v))) {
    if (m[5] != null) {out.push(esc(m[5].replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' '))); continue}
    const close = m[1] === '/', tag = m[2].toLowerCase();
    if (tag === 'p' && m[4] === '/') {out.push('<pb/>'); continue}
    if (tag === 'br') {out.push('<br/>'); continue}
    if (tag === 'i' || tag === 'b') {out.push(`<${close ? '/' : ''}${tag}>`); continue}
    if (tag === 'font') {if (close) {const t = st.pop(); if (t) out.push('</J>')} else {const j = /darkred|#?8b0000|red/i.test(m[3]); st.push(j); if (j) out.push('<J>')} continue}
  }
  while (st.length) if (st.pop()) out.push('</J>');
  return out.join('').replace(/^(\s|<pb\/>|<br\/>)+/, '').replace(/(\s|<br\/>|<pb\/>)+$/, '').replace(/\s{2,}/g, ' ').trim();
}
function guessBook(full, short) {
  const s = (full + ' ' + short).toLowerCase();
  for (const b of BOOKS) {const nm = b[2].toLowerCase(); if (s.includes(nm) || (short || '').toLowerCase().split(/\s+/).includes(b[1].toLowerCase())) return b[0]}
  return 0;
}

function modIdFrom(fname) {
  let n = fname.split('/').pop().replace(/\.(sqlite3|sqlite|db|bblx|cmtx|dctx|bbli|xml|osis|usfm|sfm|zip|gz)$/gi, '').replace(/\.(commentaries|dictionary|crossreferences|subheadings|crossreferences)$/i, '');
  let id = n.replace(/[^\p{L}\p{N}_+-]/gu, '_').slice(0, 40) || 'mod';
  const kind = /\.commentaries\./i.test(fname) ? '.cm' : /\.dictionary\./i.test(fname) ? '.dic' : /\.crossreferences\./i.test(fname) ? '.xr' : /\.subheadings\./i.test(fname) ? '.sh' : /\.cmtx$/i.test(fname) ? '.cm' : /\.dctx$/i.test(fname) ? '.dic' : '';
  return id + kind;
}
// Westminster 4.16. Локальное чтение исходной транскрипции без включения базы в поставку.
const westBooks = new Map('gn ex lv nu dt js ju ru 1s 2s 1k 2k 1c 2c er ne es jb ps pr ec ca is je lm ek da ho jl am ob jn mi na hb zp hg zc ma'.split(' ').map((k,i)=>[k,ESW[i]]));
async function westImport(text, morphology) {
  const base = morphology ? 'WTM416' : 'WLC416';
  const name = 'Westminster 4.16 · ' + (morphology ? 'Морфология' : 'Транскрипция');
  let id = base, suffix = 2;
  const keys = new Set(await idb.keys('mods'));
  while (keys.has(id) || S.mods.has(id)) id = base + '_' + suffix++;
  const d = newMB({description:name, west:morphology?'morph':'wlc'});
  const rows = [], seen = new Set();
  let st, current, key, count = 0;
  try {
    if (morphology) {
      d.run('CREATE TABLE west (book_number INTEGER,chapter INTEGER,verse INTEGER,word TEXT,lemma TEXT,morph TEXT)');
      d.run('BEGIN');
      st = d.prepare('INSERT INTO west VALUES(?,?,?,?,?,?)');
    }
    for (const [i,line] of text.split(/\r?\n/).entries()) {
      if (!line || line.startsWith('#')) continue;
      const err = () => new Error('Westminster, неверная строка ' + (i+1));
      if (morphology && !line.startsWith('>')) {
        const part = line.match(/^([^,]+),\S+ +(\S+) +(\S+)([@%])(\S+)$/);
        if (!part || part[1] !== key) throw err();
        st.run([...current.slice(0,3),part[2],part[3],part[4]+part[5]]);
        current[3] += (current[3] ? ' ' : '') + esc(part[2]);
        if (++count % 10000 === 0) await new Promise(resolve=>setTimeout(resolve,0));
        continue;
      }
      const ref = line.match(morphology ? /^>((..)(\d+):(\d+))$/ : /^((..)(\d+):(\d+)) +(.+)$/);
      if (!ref || !westBooks.has(ref[2]) || seen.has(ref[1])) throw err();
      key = ref[1]; seen.add(key);
      current = [westBooks.get(ref[2]),+ref[3],+ref[4],esc(ref[5] || '')];
      rows.push(current);
    }
    if (!rows.length || (morphology && !count)) throw new Error('Нет данных Westminster');
    if (st) {
      st.free(); st=null; d.run('COMMIT');
      d.run('CREATE INDEX west_ref ON west(book_number,chapter,verse)');
    }
    mbBible(d,rows);
  } catch(e) {st?.free(); d.close(); throw e}
  return storeConverted({d,name},id);
}

async function importFile(name, buf, src = 'file') {
  await sqlReady;
  let u8 = new Uint8Array(buf);
  if (u8[0] === 0x1f && u8[1] === 0x8b) {u8 = new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); name = name.replace(/\.gz$/i, '')}
  const head = new TextDecoder().decode(u8.slice(0, 16));
  const out = [];
  if (u8[0] === 0x50 && u8[1] === 0x4b) { // zip
    const zip = await JSZip.loadAsync(u8); const files = zip.files;
    const west = Object.keys(files).filter(n=>/(^|\/)(morph416\.wts|wlc416_ps\.txt)$/i.test(n));
    if (west.length && /^morph416\.zip$/i.test(name.split('/').pop())) {
      for (const n of west) out.push(...await importFile(n,await files[n].async('uint8array'),src));
      return out;
    }
    if (Object.keys(files).some(n => /bibleqt\.ini$/i.test(n))) {const r = await fromBibleQuote(zip, files); out.push(await storeConverted(r, r.id || modIdFrom(name)))}
    else for (const n of Object.keys(files)) {if (files[n].dir || /(^|\/)\.|__MACOSX/.test(n)) continue; try {out.push(...await importFile(n, await files[n].async('uint8array'), src))} catch (e) {importErrors.push(n+' — '+e.message)}}
    return out;
  }
  if (head.startsWith('SQLite format 3')) {
    const d = new SQL.Database(u8);
    const {type} = inspect(d, name);
    if (type) {
      const id = modIdFrom(name) + (type === 'commentary' && !/\.cm$/.test(modIdFrom(name)) ? '.cm' : type === 'dictionary' && !/\.dic$/.test(modIdFrom(name)) ? '.dic' : type === 'xref' && !/\.xr$/.test(modIdFrom(name)) ? '.xr' : type === 'sub' && !/\.sh$/.test(modIdFrom(name)) ? '.sh' : '');
      d.close(); await storeRaw(id, u8, name, src); out.push(id); return out;
    }
    const r = fromESword(d, name); d.close(); out.push(await storeConverted(r, modIdFrom(name))); return out;
  }
  const text = new TextDecoder().decode(u8);
  if (/^# The Westminster Hebrew Bible Morphology .*4\.16/.test(text)) return [await westImport(text,true)];
  if (/^# The Westminster Leningrad Codex .*4\.16/.test(text)) return [await westImport(text,false)];
  if (/^\s*(<\?xml|<XMLBIBLE|<osis)/i.test(text)) {out.push(await storeConverted(fromXml(text, name), modIdFrom(name))); return out}
  if (/\\id\s+[A-Z0-9]{3}/.test(text)) {out.push(await storeConverted(fromUsfm(text, name), modIdFrom(name))); return out}
  if (/\.(txt|bwt)$/i.test(name) && (/\.bwt$/i.test(name) || /^\s*\S+\s+\d+:\d+\s+/u.test(text))) {
    if (text.includes('�')) throw new Error('Проверьте кодировку UTF-8');
    const rows = bwRows(text);
    const title = name.split('/').pop().replace(/\.[^.]+$/, '');
    const base = 'BW_' + modIdFrom(title);
    let id = base, i = 2;
    while (S.mods.has(id) || await idb.get('mods',id)) id = base + '_' + i++;
    const d = newMB({description:title});
    mbBible(d,rows);
    out.push(await storeConverted({d,name:title},id));
    return out;
  }
  if (/\.(ini|txt|htm|html|css|jpg|png|gif)$/i.test(name)) return out;
  throw new Error('Формат файла не распознан: ' + name);
}
async function storeConverted(r, id) {const bytes = r.d.export(); r.d.close(); await storeRaw(id, bytes, r.name, 'conv'); return id}
async function storeRaw(id, u8, file, src) {
  await idb.set('mods', id, u8.buffer.byteLength === u8.byteLength ? u8.buffer : u8.slice().buffer);
  DBS.get(id)?.close(); DBS.delete(id); CACHE.delete(id);
  S.mods.set(id, {id, size: u8.byteLength, file, src});
  await loadMeta(id); saveModList();
}
async function removeMod(id) {DBS.get(id)?.close(); DBS.delete(id); CACHE.delete(id); await idb.del('mods', id); S.mods.delete(id); saveModList(); if (S.main === id) S.main = [...S.mods.values()].find(m => m.type === 'bible')?.id || ''; S.par = S.par.filter(p => p !== id); persist()}

/* ---------------- встроенный каталог ---------------- */
const CATALOG = [
  {id: 'RST', file: 'RST.SQLite3.gz', name: 'Синодальный перевод', type: 'bible', mb: 2.5, auto: 1},
  {id: 'KJV', file: 'KJV.SQLite3.gz', name: 'King James Version', type: 'bible', mb: 1.8, auto: 1},
  {id: 'GNT', file: 'GNT.SQLite3.gz', name: 'Греческий НЗ со Стронгом и подстрочником', type: 'bible', mb: 5.5, auto: 1},
  {id: 'WLC', file: 'WLC.SQLite3.gz', name: 'Еврейский ВЗ со Стронгом и подстрочником', type: 'bible', mb: 14.3},
  {id: 'StrongG.dic', file: 'StrongG.dictionary.SQLite3.gz', name: 'Греческий лексикон Стронга', type: 'dictionary', mb: 1.7, auto: 1},
  {id: 'StrongH.dic', file: 'StrongH.dictionary.SQLite3.gz', name: 'Еврейский лексикон Стронга', type: 'dictionary', mb: 1.0, auto: 1},
  {id: 'TSK.xr', file: 'TSK.crossreferences.SQLite3.gz', name: 'Перекрёстные ссылки', type: 'xref', mb: 1.6, auto: 1},
];
const DL = {}; // id -> progress 0..1
async function download(c) {
  if (DL[c.id] != null) return; DL[c.id] = 0; render();
  try {
    let r = await fetch('modules/' + c.file + '.b64.txt'), b64 = r.ok;
    if (!b64) {r = await fetch('modules/' + c.file); if (!r.ok) throw new Error('Ошибка загрузки ' + r.status)}
    const total = +r.headers.get('content-length') || c.mb * 1048576 * (b64 ? 1.34 : 1); const rd = r.body.getReader(); const parts = []; let got = 0;
    for (;;) {const {done, value} = await rd.read(); if (done) break; parts.push(value); got += value.length; DL[c.id] = Math.min(got / total, .99); updBar(c.id)}
    let gz = new Blob(parts);
    if (b64) {const s = await gz.text(); const bin = atob(s.trim()); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); gz = new Blob([u])} const u8 = new Uint8Array(await new Response(gz.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    await storeRaw(c.id, u8, c.file.replace(/\.gz$/, ''), 'cat'); S.mods.get(c.id).name = c.name; saveModList();
  } catch (e) {toast(e.message)} finally {delete DL[c.id]; render()}
}
function updBar(id) {const el = document.querySelector(`[data-bar="${id}"] i`); if (el) el.style.width = (DL[id] * 100).toFixed(1) + '%'}

/* ---------------- разметка текста MyBible ---------------- */
function verseHtml(t, rtl) {
  t = String(t ?? '');
  // убрать мусор, затем безопасно перевести теги
  const out = []; const re = /<(\/?)([A-Za-z]+)([^>]*)>|([^<]+)/g; let m; const open = [];
  while ((m = re.exec(t))) {
    if (m[4] != null) {out.push(esc(m[4].replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'))); continue}
    const close = m[1] === '/', tag = m[2];
    if (tag === 'S') {const end = t.indexOf('</S>', re.lastIndex); if (!close && end > -1) {const n = t.slice(re.lastIndex, end); re.lastIndex = end + 4; out.push(`<sup class="S" data-s="${esc(n.trim())}">${esc(n.trim())}</sup>`)} continue}
    if (tag === 'm') {const end = t.indexOf('</m>', re.lastIndex); if (!close && end > -1) {const n = t.slice(re.lastIndex, end); re.lastIndex = end + 4; out.push(`<sup class="M">${esc(n)}</sup>`)} continue}
    if (tag === 'f') {const end = t.indexOf('</f>', re.lastIndex); if (!close && end > -1) {const n = t.slice(re.lastIndex, end); re.lastIndex = end + 4; out.push(`<sup class="fn">${esc(n.replace(/[\[\]]/g, ''))}</sup>`)} continue}
    if (tag === 'h') {const end = t.indexOf('</h>', re.lastIndex); if (!close && end > -1) {re.lastIndex = end + 4} continue}
    const map = {J: 'span class="J"', n: 'span class="nt"', i: 'i', e: 'b', t: 'span', b: 'b', em: 'i', strong: 'b', font: 'span'};
    if (tag === 'br' || tag === 'pb') {out.push(S.set.poetry === false ? ' ' : '<span class="ln"></span>'); continue}
    if (!map[tag]) continue;
    if (close) {if (open.includes(tag)) {out.push(`</${map[tag].split(' ')[0]}>`); open.splice(open.lastIndexOf(tag), 1)}} else {out.push(`<${map[tag]}>`); open.push(tag)}
  }
  while (open.length) out.push(`</${{J: 'span', n: 'span', i: 'i', e: 'b', t: 'span', b: 'b', em: 'i', strong: 'b', font: 'span'}[open.pop()]}>`);
  return out.join('');
}
const plain = t => String(t ?? '').replace(/<S>.*?<\/S>|<m>.*?<\/m>|<f>.*?<\/f>|<h>.*?<\/h>|<n>.*?<\/n>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// безопасный HTML комментариев и словарей
const ALLOW = new Set(['B', 'I', 'U', 'EM', 'STRONG', 'P', 'BR', 'HR', 'UL', 'OL', 'LI', 'SPAN', 'DIV', 'SUP', 'SUB', 'H1', 'H2', 'H3', 'H4', 'H5', 'BLOCKQUOTE', 'TABLE', 'TR', 'TD', 'TH', 'TBODY', 'THEAD', 'A', 'FONT', 'SMALL']);
function safeHtml(h) {
  const doc = new DOMParser().parseFromString('<div>' + String(h ?? '') + '</div>', 'text/html');
  const walk = el => {for (const n of [...el.childNodes]) {
    if (n.nodeType === 1) {
      if (!ALLOW.has(n.nodeName)) {if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|IMG|LINK|META)$/.test(n.nodeName)) n.remove(); else {walk(n); n.replaceWith(...n.childNodes)} continue}
      const href = n.nodeName === 'A' ? n.getAttribute('href') || '' : '';
      for (const a of [...n.attributes]) n.removeAttribute(a.name);
      if (href) {if (/^(B|S|C|T|https?):/i.test(href)) {n.setAttribute('data-href', href); if (/^https?:/i.test(href)) {n.setAttribute('href', href); n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener')} else n.setAttribute('href', '#')}}
      walk(n);
    } else if (n.nodeType !== 3) n.remove();
  }};
  walk(doc.body.firstChild); return doc.body.firstChild.innerHTML;
}

/* ---------------- морфология ---------------- */
const GM = {
  pos: {N: 'сущ.', V: 'глагол', A: 'прил.', T: 'артикль', P: 'местоим.', R: 'относ. мест.', C: 'взаимн. мест.', D: 'указ. мест.', K: 'соотнос. мест.', I: 'вопрос. мест.', X: 'неопр. мест.', Q: 'соотнос. мест.', F: 'возвр. мест.', S: 'притяж. мест.', ADV: 'наречие', CONJ: 'союз', PREP: 'предлог', PRT: 'частица', INJ: 'междометие', COND: 'условн. частица', HEB: 'евр. слово', ARAM: 'арам. слово', ARAM: 'арам.'},
  tense: {P: 'настоящее', I: 'имперфект', F: 'будущее', A: 'аорист', R: 'перфект', L: 'плюсквамперфект', '2A': 'аорист II', '2F': 'будущее II', '2R': 'перфект II', '2L': 'плюсквамперф. II'},
  voice: {A: 'действ.', M: 'средн.', P: 'страд.', E: 'средн./страд.', D: 'средн. отлож.', O: 'страд. отлож.', N: 'средн./страд. отлож.'},
  mood: {I: 'изъяв.', S: 'сослаг.', O: 'желат.', M: 'повел.', N: 'инфинитив', P: 'причастие'},
  cas: {N: 'им.', G: 'род.', D: 'дат.', A: 'вин.', V: 'зват.'}, num: {S: 'ед.', P: 'мн.'}, gen: {M: 'м.р.', F: 'ж.р.', N: 'ср.р.'},
};
function morphGr(m) {
  if (!m) return ''; const p = m.split('-'); const head = p[0];
  if (GM.pos[head] && p.length === 1) return GM.pos[head];
  if (head === 'V') {
    const t = p[1] || ''; const mt = t.match(/^(2?[PIFARL])([AMPEDON])([ISOMNP])$/); let s = 'глагол';
    if (mt) s += `, ${GM.tense[mt[1]] || mt[1]}, ${GM.voice[mt[2]] || ''} залог, ${GM.mood[mt[3]] || ''}`;
    const r = p[2] || ''; const pm = r.match(/^([123])([SP])$/); if (pm) s += `, ${pm[1]} л., ${GM.num[pm[2]]} ч.`;
    const cm = r.match(/^([NGDAV])([SP])([MFN])$/); if (cm) s += `, ${GM.cas[cm[1]]} п., ${GM.num[cm[2]]} ч., ${GM.gen[cm[3]]}`;
    return s;
  }
  let s = GM.pos[head] || head; const r = p[1] || '';
  const cm = r.match(/^([123]?)([NGDAV])([SP])([MFN]?)$/); if (cm) s += `${cm[1] ? ', ' + cm[1] + ' л.' : ''}, ${GM.cas[cm[2]]} п., ${GM.num[cm[3]]} ч.${cm[4] ? ', ' + GM.gen[cm[4]] : ''}`;
  if (p.includes('P')) s += ', имя собств.'; if (p.includes('C')) s += ', сравн. ст.'; if (p.includes('S') && head === 'A') s += ', превосх. ст.';
  return s;
}
const HP = {A: 'прил.', C: 'союз', D: 'наречие', N: 'сущ.', P: 'местоим.', R: 'предлог', S: 'суффикс', T: 'частица', V: 'глагол', Np: 'имя собств.', Td: 'артикль', To: 'указ. дополн.', Ti: 'вопрос.', Tn: 'отрицание'};
const HSTEM = {q: 'Кал', N: 'Нифал', p: 'Пиэль', P: 'Пуал', h: 'Хифил', H: 'Хофал', t: 'Хитпаэль', o: 'Полел', O: 'Полал', r: 'Хитполел', m: 'Поэль', M: 'Поал', k: 'Палел', K: 'Пулал', Q: 'Кал пасс.', l: 'Пилпел', L: 'Полпал', f: 'Хитпалпел', D: 'Нитпаэль', j: 'Пиальал', i: 'Пилел', u: 'Хотпаал', c: 'Тифил', v: 'Хиштафел', w: 'Нитпаэль', y: 'Хитпаэль'};
const HFORM = {p: 'перфект', q: 'перфект с вав', i: 'имперфект', w: 'имперфект с вав (вайиктол)', h: 'когортатив', j: 'юссив', v: 'повел.', r: 'причастие действ.', s: 'причастие страд.', a: 'инф. абсолютный', c: 'инф. конструкт'};
function morphHe(m) {
  if (!m) return ''; m = m.replace(/^[HA]/, ''); const lang = /^A/.test(m) ? 'арам. ' : '';
  return m.split('/').map(seg => {
    if (/^V/.test(seg)) {const st = HSTEM[seg[1]] || seg[1]; const fm = HFORM[seg[2]] || ''; const rest = seg.slice(3); const pm = rest.match(/^([123]?)([mfcb]?)([spd]?)/); return `глагол ${st}, ${fm}${pm && pm[0] ? ', ' + [pm[1] && pm[1] + ' л.', {m: 'м.р.', f: 'ж.р.', c: 'общ.р.'}[pm[2]], {s: 'ед.ч.', p: 'мн.ч.', d: 'двойств.'}[pm[3]]].filter(Boolean).join(' ') : ''}`}
    const k = HP[seg.slice(0, 2)] || HP[seg[0]] || seg; const rest = seg.slice(seg.slice(0, 2) in HP ? 2 : 1);
    const gm = rest.match(/^[a-z]?([mfcb])([spd])([ac])?/); return gm ? `${k} ${({m: 'м.р.', f: 'ж.р.', c: 'общ.р.', b: ''})[gm[1]]} ${({s: 'ед.ч.', p: 'мн.ч.', d: 'двойств.'})[gm[2]]}${gm[3] === 'c' ? ', сопряж.' : ''}` : k;
  }).join(' + ').replace(/^/, lang);
}
const morph = (m, he) => he ? morphHe(m) : morphGr(m);

/* ---------------- синхронизация (Firebase) ---------------- */
let FB = null;
async function fb() {
  if (FB) return FB;
  const V = '10.12.2', G = `https://www.gstatic.com/firebasejs/${V}/`;
  const [a, au, f] = await Promise.all([import(G + 'firebase-app.js'), import(G + 'firebase-auth.js'), import(G + 'firebase-firestore.js')]);
  const app = a.initializeApp(firebaseConfig, 'slovo');
  const auth = au.getAuth(app); const fs = f.getFirestore(app);
  FB = {au, f, auth, fs};
  au.getRedirectResult(auth).catch(e => toast('Ошибка входа Google · '+(e.code||'повторите вход')));
  au.onAuthStateChanged(auth, u => {S.user = u; startSync(); render()});
  return FB;
}
let unsub = null;
addEventListener('online',()=>{if(S.user&&FB)startSync();else fb().catch(()=>syncState('без синхронизации'))});
addEventListener('offline',()=>syncState('офлайн'));
function startSync() {
  unsub?.(); unsub = null; if (!S.user || !FB) {syncState('офлайн'); return}
  const {f, fs} = FB; const col = f.collection(fs, 'users', S.user.uid, 'bible_notes');
  syncState('синхронизация…');
  unsub = f.onSnapshot(col, snap => {
    let ch = false;
    if (S.set.syncDir !== 'up') for (const d of snap.docs) {const r = d.data(); const loc = S.notes.get(d.id); if (!loc || (r.t || 0) > (loc.t || 0)) {S.notes.set(d.id, r); ch = true}}
    const remote = new Set(snap.docs.map(d => d.id));
    if (S.set.syncDir !== 'down') for (const [id, n] of S.notes) if (!remote.has(id) || (n.t || 0) > (snap.docs.find(d => d.id === id)?.data().t || 0)) push(id);
    LS.set('notes', [...S.notes]); syncState(!navigator.onLine?'офлайн':pending.size?'сохранение…':'синхронизировано ' + new Date().toLocaleTimeString('ru', {hour: '2-digit', minute: '2-digit'})); if (ch) render();
  }, e => syncState(e.code === 'permission-denied' ? 'нет доступа к базе' : 'ошибка синхронизации'));
  // ключ Gemini из Gradinarian, если свой не задан
  if (!S.set.gkey) f.getDoc(f.doc(fs, 'users', S.user.uid)).then(d => {const k = d.data()?.settings?.geminiKey; if (k) {S.set.gkey = k; S.set.gFrom = 'gradinarian'; saveSet(); render()}}).catch(() => {});
}
const pending = new Set(); let pushT;
function push(id) {if (S.set.syncDir === 'down') return; pending.add(id); clearTimeout(pushT); pushT = setTimeout(async () => {if (!S.user || !FB) return; const {f, fs} = FB; for (const k of [...pending]) {pending.delete(k); const n = S.notes.get(k); try {await f.setDoc(f.doc(fs, 'users', S.user.uid, 'bible_notes', k), n)} catch (e) {pending.add(k);syncState('ошибка сохранения');toast('Нет синхронизации. Проверьте соединение')}}}, 600)}
function syncState(t) {S.sync = t; const e = $('#sync'); if (e) e.textContent = t}
async function signIn() {try {const {au, auth} = await fb(); const p = new au.GoogleAuthProvider(); p.setCustomParameters({prompt: 'select_account'}); try {await au.signInWithPopup(auth, p)} catch (e) {if (/popup-blocked|not-supported/.test(e.code)) await au.signInWithRedirect(auth, p); else if (!/popup-closed|cancelled/.test(e.code)) toast('Не получилось войти: ' + (e.code || e.message))}} catch (e) {toast('Нет связи с сервером входа')}}
async function signOut() {const {au, auth} = await fb(); await au.signOut(auth)}

const nkey = (b, c, v) => `${b}_${c}_${v}`;
let snapshotQueue=Promise.resolve();
function snapshotNotes(){
 const today=new Date().toLocaleDateString('sv-SE');
 if(!S.notes.size||LS.get('snapDay','')===today)return;
 const notes=[...S.notes];
 snapshotQueue=snapshotQueue.then(async()=>{
   const prev=await idb.get('kv','noteSnaps')||[];
   if(!prev.some(s=>s.day===today))await idb.set('kv','noteSnaps',[{day:today,t:Date.now(),notes},...prev].slice(0,3));
   LS.set('snapDay',today)
 }).catch(()=>warnStorage());
}
function setNote(b, c, v, patch) {snapshotNotes();const k = nkey(b, c, v); const n = Object.assign({b, c, v, text: '', color: 0, bm: false}, S.notes.get(k), patch, {t: Date.now()}); S.notes.set(k, n); LS.set('notes', [...S.notes]);snapshotNotes(); push(k); if(studying&&studyTab==='notes')paintStudy()}

/* ---------------- Gemini ---------------- */
async function gemini(prompt, system) {
  if (!S.set.gkey) throw new Error('Нужен ключ Gemini: главное меню → ИИ (Gemini)');
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${S.set.gmodel || 'gemini-flash-latest'}:generateContent`, {method: 'POST', headers: {'content-type': 'application/json', 'x-goog-api-key': S.set.gkey},
    body: JSON.stringify({systemInstruction: system ? {parts: [{text: system}]} : undefined, contents: [{role: 'user', parts: [{text: prompt}]}]})});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error?.message || 'Gemini ответил ошибкой ' + r.status);
  return (j.candidates?.[0]?.content?.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join('').trim();
}
const hash = s => {let h = 2166136261; for (let i = 0; i < s.length; i++) {h ^= s.charCodeAt(i); h = Math.imul(h, 16777619)} return (h >>> 0).toString(36) + s.length};
async function translate(htmlText) {
  const k = 'tr_' + hash(htmlText); const c = await idb.get('kv', k); if (c) return c;
  const out = await gemini(htmlText, 'Ты переводчик богословской литературы. Переведи присланный текст библейского комментария или словарной статьи на русский язык. Сохрани HTML-разметку и все теги <a ...> без изменений, переводи только текст. Библейские книги называй по-русски (Быт, Исх, Мф, Ин, Рим…). Греческие и еврейские слова оставь как есть. Ответь только переводом, без пояснений и без ```.');
  const clean = out.replace(/^```(?:html)?\s*|\s*```$/g, '');
  await idb.set('kv', k, clean); return clean;
}
const md = s => esc(s).replace(/^### (.*)$/gm, '<b>$1</b>').replace(/^## (.*)$/gm, '<b>$1</b>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/^\s*[-*] /gm, '• ').replace(/\n/g, '<br>');

/* ---------------- чтение данных ---------------- */
const bibles = () => [...S.mods.values()].filter(m => m.type === 'bible');
const ofType = t => [...S.mods.values()].filter(m => m.type === t);
async function chapter(id, b, c) {const d = await db(id); return q(d, 'SELECT verse, text FROM verses WHERE book_number=? AND chapter=? ORDER BY verse', [b, c])}
async function chapters(id, b) {const d = await db(id); return q(d, 'SELECT MAX(chapter) n FROM verses WHERE book_number=?', [b])[0]?.n || 0}
async function verseText(id, b, c, v, v2) {const d = await db(id); return q(d, 'SELECT verse,text FROM verses WHERE book_number=? AND chapter=? AND verse BETWEEN ? AND ? ORDER BY verse', [b, c, v, v2 || v])}
async function subheads(b, c, mid = S.main) {
  const res = {};
  for (const m of [...ofType('sub'), S.mods.get(mid)].filter(Boolean)) {
    const d = await db(m.id);
    if (hasTable(d, 'subheadings')) for (const r of q(d, 'SELECT verse, subtitle t FROM subheadings WHERE book_number=? AND chapter=? ORDER BY order_if_several', [b, c])) (res[r.verse] ||= []).push(r.t);
    else if (hasTable(d, 'stories')) for (const r of q(d, 'SELECT verse, title t FROM stories WHERE book_number=? AND chapter=? ORDER BY order_if_several', [b, c])) (res[r.verse] ||= []).push(r.t);
    if (Object.keys(res).length) break;
  }
  return res;
}
async function cmVerses(b, c) {
  const set = new Set(); let ab = '';
  for (const m of ofType('commentary')) {
    if (S.set.cmOff.includes(m.id)) continue;
    try {const d = await db(m.id);
      for (const r of q(d, 'SELECT chapter_number_from cf,verse_number_from vf,chapter_number_to ct,verse_number_to vt FROM commentaries WHERE book_number=? AND chapter_number_from<=? AND (CASE WHEN chapter_number_to>0 THEN chapter_number_to ELSE chapter_number_from END)>=? LIMIT 800', [b, c, c])) {
        const cf = +r.cf, vf = +r.vf, ct = +r.ct || cf, vt = +r.vt || vf; if (!vf) continue;
        const a = c > cf ? 1 : vf, z = c < ct ? 400 : vt; for (let v = a; v <= Math.min(z, a + 40); v++) set.add(v);
      } if (set.size) ab = "✦"} catch {}
  }
  return {set, ab};
}
async function comments(b, c, v) {
  const out = [];
  for (const m of ofType('commentary')) {
    if (S.set.cmOff.includes(m.id)) continue;
    const d = await db(m.id); let rows;
    try {rows = q(d, 'SELECT * FROM commentaries WHERE book_number=? AND chapter_number_from<=? AND (CASE WHEN chapter_number_to>0 THEN chapter_number_to ELSE chapter_number_from END)>=? LIMIT 400', [b, c || 0, c || 0])} catch {continue}
    const hit = rows.filter(r => {
      const cf = +r.chapter_number_from, vf = +r.verse_number_from, ct = +r.chapter_number_to || cf, vt = +r.verse_number_to || (vf === 0 ? 999 : vf);
      const a = cf * 1000 + vf, z = ct * 1000 + vt, x = c * 1000 + v; return x >= a && x <= z;
    });
    // если на сам стих ничего нет — показать вступление к главе
    hit.sort((a, b) => (+b.verse_number_from === 0) - (+a.verse_number_from === 0) || a.verse_number_from - b.verse_number_from);
    for (const r of hit) out.push({mod: m, r, label: +r.verse_number_from === 0 ? `к главе ${r.chapter_number_from}` : refStr(b, r.chapter_number_from, r.verse_number_from, (+r.chapter_number_to || r.chapter_number_from) === +r.chapter_number_from ? +r.verse_number_to : 0)});
  }
  return out;
}
async function xrefs(b, c, v) {
  const out = [];
  for (const m of ofType('xref')) {const d = await db(m.id); out.push(...q(d, 'SELECT * FROM cross_references WHERE book=? AND chapter=? AND verse=? ORDER BY votes DESC LIMIT 60', [b, c, v]))}
  return out;
}
async function origWords(b, c, v) {
  for (const m of bibles().filter(m => m.words && m.present.includes(b))) {const d = await db(m.id); const w = q(d, 'SELECT * FROM words WHERE book_number=? AND chapter=? AND verse=? ORDER BY pos', [b, c, v]); if (w.length) return {m, w}}
  return null;
}
async function lexicon(code) {
  code = String(code).toUpperCase().replace(/^([GH])0+/, '$1');
  const out = [];
  for (const m of ofType('dictionary')) {const d = await db(m.id); const r = q(d, 'SELECT * FROM dictionary WHERE topic=? OR topic=? LIMIT 1', [code, code.replace(/^([GH])(\d+)$/, (x, a, n) => a + n.padStart(4, '0'))]); if (r[0]) out.push({m, r: r[0]})}
  return out;
}
async function concordance(code) {
  code = String(code).toUpperCase().replace(/^([GH])0+/, '$1');
  for (const m of bibles().filter(m => m.words)) {const d = await db(m.id); const r = q(d, 'SELECT book_number b,chapter c,verse v,word FROM words WHERE strong=? ORDER BY book_number,chapter,verse', [code]); if (r.length) return {m, r}}
  return null;
}


/* поиск */
const CACHE = new Map();
const norm = s => s.toLowerCase().replace(/ё/g, 'е');
const GROUPS = {all: () => true, ot: b => b < 470, pent: b => b >= 10 && b <= 50, hist: b => b >= 60 && b <= 190, poet: b => b >= 220 && b <= 260, prophets: b => b >= 290 && b <= 460, major: b => [290, 300, 310, 330, 340].includes(b), minor: b => b >= 350 && b <= 460, nt: b => b >= 470, gospels: b => b >= 470 && b <= 500, acts: b => b === 510, epist: b => b >= 520 && b <= 720, paul: b => b >= 520 && b <= 650, general: b => b >= 660 && b <= 720, rev: b => b === 730};
const inScope = (sc, b) => sc === 'cur' || sc === 'bk' ? b === S.pos.b : (GROUPS[sc] || GROUPS.all)(b);
// Ссылки и построчный текст BibleWorks. Нумерацию стихов сохраняем как в источнике.
const bwBooks = new Map();
for (const [key, b] of Object.entries({...OSIS, ...USFM})) bwBooks.set(norm(key), b);
for (const [b, short, full, code] of BOOKS)
  for (const key of [short, full, code]) bwBooks.set(norm(key), b);
for (const [key, b] of Object.entries({mar:480,joh:500,'1jo':690,'2jo':700,'3jo':710,
  phi:570,phl:570,joe:360,nah:410,eze:330,son:260,sos:260,jam:660,jud:720}))
  bwBooks.set(key,b);

function bwReference(input, pos) {
  const m = input.trim().match(/^(?:(.+?)\.?\s+)?(?:(\d{1,3}):)?(\d{1,3})(?:[-–](\d{1,3}))?$/u);
  if (!m || (m[1] && !m[2])) return null;
  const b = m[1] ? bwBooks.get(norm(m[1])) : pos.b;
  return b ? {b, c: m[2] ? +m[2] : pos.c, v: +m[3], end: +(m[4] || m[3])} : null;
}

function bwRows(text) {
  const rows = [], seen = new Set();
  for (const [i, line] of text.split(/\r\n?|\n/).entries()) {
    if (!line.trim()) continue;
    const m = line.trim().match(/^(\S+)\s+(\d{1,3}):(\d{1,3})\s+(.+)$/u);
    const b = m && bwBooks.get(norm(m[1]));
    if (!b || !+m[2]) throw new Error('Проверьте книгу и ссылку в строке ' + (i+1));
    const key = [b,+m[2],+m[3]].join(':');
    if (seen.has(key)) throw new Error('Повтор ссылки в строке ' + (i+1));
    seen.add(key);
    rows.push([b,+m[2],+m[3],esc(m[4])]);
  }
  if (!rows.length) throw new Error('Нет стихов');
  return rows;
}

// Маски сравниваются посимвольно, без построения регулярного выражения из запроса.
function bwMask(pattern) {
  if (!/[*?]/.test(pattern)) return word => word === pattern;
  const p = Array.from(pattern);
  return word => {
    const w = Array.from(word);
    let i = 0, j = 0, star = -1, start = 0;
    while (i < w.length) {
      if (p[j] === '?' || p[j] === w[i]) {i++; j++}
      else if (p[j] === '*') {star = j++; start = i}
      else if (star >= 0) {j = star + 1; i = ++start}
      else return false;
    }
    while (p[j] === '*') j++;
    return j === p.length;
  };
}
const bwNorm = s => norm(s).replace(/[\p{Script=Greek}\p{Script=Hebrew}]/gu, ch => ch.normalize('NFD')).replace(/\p{M}/gu,'').replace(/ς/g,'σ');
function bwQuery(input) {
  const op = input[0];
  const parts = bwNorm(input.slice(1)).match(/[\p{L}\p{N}*?]+/gu) || [];
  const tests = parts.map(bwMask);
  const phrase = op !== '.' && op !== '/';
  return text => {
    if (!tests.length) return null;
    const words = text.match(/[\p{L}\p{N}\p{M}]+/gu) || [];
    const tokens = words.map(bwNorm);
    if (phrase) {
      const i = tokens.findIndex((_, k) => k + tests.length <= tokens.length &&
        tests.every((test,j) => test(tokens[k+j])));
      return i < 0 ? null : [i, i + tests.length];
    }
    const found = test => tokens.some(test);
    if (!(op === '.' ? tests.every(found) : tests.some(found))) return null;
    return tokens.map(t => tests.some(test => test(t)));
  };
}
function bwHighlight(row) {
  let i = 0;
  return row.p.replace(/[\p{L}\p{N}\p{M}]+|[^\p{L}\p{N}\p{M}]+/gu, word => {
    if (!/^[\p{L}\p{N}\p{M}]/u.test(word)) return esc(word);
    const j = i++;
    const hit = typeof row.hits[0] === 'number'
      ? j >= row.hits[0] && j < row.hits[1] : row.hits[j];
    return hit ? '<mark>' + word + '</mark>' : word;
  });
}

async function searchRun(qs, id, scope) {
  qs = qs.trim();
  const ref = bwReference(qs, S.pos);
  if (ref) {
    const {b,c,v,end} = ref;
    const rows = q(await db(id), 'SELECT book_number b, chapter c, verse v, text FROM verses WHERE book_number=? AND chapter=? AND verse BETWEEN ? AND ? ORDER BY verse', [b,c,v,end]);
    return {rows};
  }
  if (S.mods.get(id)?.info?.west === 'morph' && /^\.?[^@%\s]+[@%]/.test(qs)) {
    const parts = qs.match(/^\.?([^@%\s]+)([@%]\S+)$/);
    if (!parts) return {rows:[]};
    const lemma = bwMask(parts[1]), morph = bwMask(parts[2]);
    const d = await db(id), rows = [];
    let total = 0;
    for (const b of S.mods.get(id).present.filter(b=>inScope(scope,b))) {
      const st = d.prepare('SELECT chapter,verse,word,lemma,morph FROM west WHERE book_number=? ORDER BY chapter,verse,rowid');
      try {
        st.bind([b]);
        while (st.step()) {
          const [c,v,form,root,tag] = st.get();
          if (!lemma(root) || !morph(tag)) continue;
          total++;
          rows.push({b,c,v,p:form+' · '+root+tag});
        }
      } finally {st.free()}
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    return {rows,total};
  }
  const morphQuery = qs.match(/^\.?([GH]\d+|\*)@([a-zA-Z0-9*?/-]+)$/i);
  if (morphQuery) {
    const code = morphQuery[1].toUpperCase();
    const matches = bwMask(morphQuery[2]);
    const rows = [];
    let total = 0;
    const seen = new Set();
    const sources = bibles().filter(m => m.words).sort((a,b) => Number(b.id===id)-Number(a.id===id));
    for (const m of sources) {
      const d = await db(m.id);
      for (const b of m.present) {
        if (!inScope(scope,b) || seen.has(b)) continue;
        seen.add(b);
        const st = d.prepare('SELECT chapter, verse, word, morph FROM words WHERE book_number=?' +
          (code === '*' ? '' : ' AND strong=?') + ' ORDER BY chapter,verse,pos');
        try {
          st.bind(code === '*' ? [b] : [b,code]);
          while (st.step()) {
            const [c,v,word,tag] = st.get();
            if (tag && matches(tag)) {
              total++;
              rows.push({b,c,v,word,p:word});
            }
          }
        } finally {st.free()}
      }
    }
    return {strong:code, rows, total};
  }
  if (/^[GHgh]\d+$/.test(qs.trim())) {const r = await concordance(qs.trim()); return {strong: qs.trim().toUpperCase(), rows: r ? r.r.filter(x => inScope(scope,x.b)) : []}}
  if (!CACHE.has(id)) {const d = await db(id); CACHE.set(id, q(d, 'SELECT book_number b, chapter c, verse v, text FROM verses').map(r => ({...r, p: plain(r.text), n: norm(plain(r.text))})))}
  if (/^[./'‘’«“"]/u.test(qs)) {
    const match = bwQuery(qs), rows = [];
    for (const row of CACHE.get(id)) {
      if (!inScope(scope,row.b)) continue;
      const hits = match(row.p);
      if (hits) rows.push({...row,hits});
    }
    return {rows};
  }
  const words = norm(qs).split(/\s+/).filter(Boolean); if (!words.length) return {rows: []};
  const rows = CACHE.get(id).filter(r => inScope(scope, r.b) && words.every(w => r.n.includes(w)));
  return {rows, words};
}
/* =================== ЧИТАЛКА: epub, fb2, docx, pdf, txt, md, html, rtf =================== */
ICON.rdleft = '<path d="M15 5l-7 7 7 7"/>'; ICON.rdright = '<path d="M9 5l7 7-7 7"/>'; ICON.rdtrash = '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'; ICON.rdcopy = '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 16V6a2 2 0 0 1 2-2h8"/>';
ICON.lib = '<path d="M4 4.5h5a3 3 0 0 1 3 3V20a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M20 4.5h-5a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H20z"/>';
const RD = {books: LS.get('books', []), cur: null, fs: LS.get('rdfs', 19), sel: null};
const rdSave = () => LS.set('books', RD.books);
const rdAnn = id => LS.get('bkann:' + id, {hl: []});
const rdAnnSave = (id, a) => LS.set('bkann:' + id, a);
const RD_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'li', 'pre']);
const RD_INL = new Set(['i', 'b', 'em', 'strong', 'u', 'sup', 'sub', 'br', 'span']);

/* --- нормализация: из любого DOM в чистый HTML с data-p --- */
function rdClean(root) {
  const out = []; let n = 0;
  const open = (tag, inner) => {const t = /^h[1-6]$/.test(tag) ? tag : tag === 'blockquote' ? 'blockquote' : 'p'; if (!inner.replace(/<[^>]+>/g, '').trim()) return; out.push(`<${t} data-p="${n++}">${inner}</${t}>`)};
  const inl = node => {
    let s = '';
    for (const c of node.childNodes) {
      if (c.nodeType === 3) s += esc(c.nodeValue.replace(/\s+/g, ' '));
      else if (c.nodeType === 1) {
        const t = c.localName.toLowerCase();
        if (t === 'br') s += '<br>';
        else if (t === 'img' || t === 'script' || t === 'style' || t === 'svg' || t === 'image') continue;
        else if (['i', 'em', 'emphasis', 'cite'].includes(t)) s += `<i>${inl(c)}</i>`;
        else if (['b', 'strong'].includes(t)) s += `<b>${inl(c)}</b>`;
        else if (t === 'sup' || t === 'sub' || t === 'u') s += `<${t}>${inl(c)}</${t}>`;
        else s += inl(c);
      }
    }
    return s;
  };
  const walk = node => {
    for (const c of node.childNodes) {
      if (c.nodeType === 3) {const t = c.nodeValue.replace(/\s+/g, ' ').trim(); if (t) open('p', esc(t))}
      else if (c.nodeType === 1) {
        const t = c.localName.toLowerCase();
        if (['script', 'style', 'head', 'img', 'svg', 'image', 'binary', 'title-info'].includes(t)) continue;
        if (RD_TAGS.has(t) || ['title', 'subtitle', 'v', 'epigraph', 'text-author'].includes(t)) {
          const hasBlock = [...c.children].some(x => RD_TAGS.has(x.localName.toLowerCase()) || ['p', 'v'].includes(x.localName.toLowerCase()));
          if (hasBlock) walk(c); else open(t === 'title' ? 'h2' : t === 'subtitle' ? 'h3' : t === 'epigraph' ? 'blockquote' : t === 'v' ? 'p' : t, inl(c));
        } else if (['div', 'section', 'body', 'article', 'main', 'ul', 'ol', 'table', 'tbody', 'tr', 'poem', 'stanza', 'cite', 'a', 'span', 'font', 'td', 'th', 'dd', 'dt', 'dl', 'figure', 'center', 'html'].includes(t)) {
          const hasBlock = [...c.querySelectorAll('*')].some(x => RD_TAGS.has(x.localName.toLowerCase()) || ['p', 'v'].includes(x.localName.toLowerCase()));
          if (hasBlock) walk(c); else open('p', inl(c));
        } else if (t === 'empty-line') {} else open('p', inl(c));
      }
    }
  };
  walk(root); return out.join('');
}
const rdParseHtml = (html, mime = 'text/html') => new DOMParser().parseFromString(html, mime);
const rdText = html => {const d = document.createElement('div'); d.innerHTML = html; return d.textContent};

/* --- форматы --- */
async function rdEpub(buf) {
  const zip = await JSZip.loadAsync(buf);
  const dec = async n => new TextDecoder('utf-8').decode(await zip.file(n).async('uint8array'));
  const cont = rdParseHtml(await dec('META-INF/container.xml'), 'text/xml');
  const opfPath = cont.querySelector('rootfile')?.getAttribute('full-path'); const base = opfPath.replace(/[^/]*$/, '');
  const opf = rdParseHtml(await dec(opfPath), 'text/xml');
  const man = {}; opf.querySelectorAll('manifest > item').forEach(i => man[i.getAttribute('id')] = i);
  const title = opf.querySelector('metadata > *|title, metadata title')?.textContent || '', author = opf.querySelector('metadata > *|creator, metadata creator')?.textContent || '';
  const spine = [...opf.querySelectorAll('spine > itemref')].map(i => man[i.getAttribute('idref')]).filter(Boolean);
  const secs = [], toc = []; const resolve = h => decodeURIComponent((base + h).replace(/[^/]+\/\.\.\//g, ''));
  const hrefIdx = {};
  for (const it of spine) {
    const p = resolve(it.getAttribute('href')); const f = zip.file(p) || zip.file(it.getAttribute('href')); if (!f) continue;
    const doc = rdParseHtml(new TextDecoder('utf-8').decode(await f.async('uint8array')), 'text/html');
    const h = rdClean(doc.body || doc.documentElement); if (!rdText(h).trim()) continue;
    hrefIdx[p] = secs.length; const head = doc.querySelector('h1,h2,h3')?.textContent?.trim();
    secs.push(h); toc.push({t: (head || 'Раздел ' + secs.length).slice(0, 80), i: secs.length - 1});
  }
  // оглавление из nav/ncx
  try {
    const nav = [...opf.querySelectorAll('manifest > item')].find(i => /nav/.test(i.getAttribute('properties') || '')) || man[opf.querySelector('spine')?.getAttribute('toc')];
    if (nav) {
      const np = resolve(nav.getAttribute('href')); const nd = rdParseHtml(await dec(np), /ncx$/i.test(np) ? 'text/xml' : 'text/html'); const nb = np.replace(/[^/]*$/, '');
      const pts = [...nd.querySelectorAll('navPoint')].length ? [...nd.querySelectorAll('navPoint')].map(n => [n.querySelector('text')?.textContent, n.querySelector('content')?.getAttribute('src')]) : [...nd.querySelectorAll('nav a')].map(a => [a.textContent, a.getAttribute('href')]);
      const t2 = []; for (const [t, h] of pts) {if (!h || !t) continue; const k = decodeURIComponent((nb + h.split('#')[0]).replace(/[^/]+\/\.\.\//g, '')); if (hrefIdx[k] != null) t2.push({t: t.trim().slice(0, 80), i: hrefIdx[k]})}
      if (t2.length > 1) {toc.length = 0; toc.push(...t2)}
    }
  } catch {}
  let cover;
  const item=Object.values(man).find(n=>n.getAttribute('properties')?.includes('cover-image'))||man[opf.querySelector('meta[name="cover"]')?.getAttribute('content')];
  const img=item&&zip.file(resolve(item.getAttribute('href')));
  if(img&&/\.(jpe?g|webp|png)$/i.test(img.name))cover=await img.async('blob');
  return {title, author, secs, toc,cover};
}
async function rdFb2(buf) {
  let txt = new TextDecoder('utf-8').decode(buf); const enc = (txt.match(/encoding="([^"]+)"/) || [])[1];
  if (enc && !/utf-?8/i.test(enc)) try {txt = new TextDecoder(enc).decode(buf)} catch {}
  const doc = rdParseHtml(txt, 'text/xml');
  const title = doc.querySelector('book-title')?.textContent || '', author = [...(doc.querySelector('author')?.children || [])].map(x => x.textContent).filter(Boolean).join(' ');
  const secs = [], toc = [];
  const bodies = [...doc.querySelectorAll('FictionBook > body, body')].filter(b => !b.getAttribute('name') || b.getAttribute('name') !== 'notes');
  for (const b of bodies) {
    const tops = [...b.children].filter(c => c.localName === 'section');
    if (!tops.length) {const h = rdClean(b); if (h) {secs.push(h); toc.push({t: 'Текст', i: secs.length - 1})}} else for (const s of tops) {
      const flat = [s]; const h = rdClean(s); if (!rdText(h).trim()) continue; secs.push(h); toc.push({t: (s.querySelector(':scope > title')?.textContent || 'Часть ' + secs.length).trim().replace(/\s+/g, ' ').slice(0, 80), i: secs.length - 1});
    }
  }
  return {title, author, secs, toc};
}
async function rdDocx(buf) {
  const zip = await JSZip.loadAsync(buf); const xml = await zip.file('word/document.xml').async('string'); const doc = rdParseHtml(xml, 'text/xml');
  const out = []; let n = 0; const secs = [], toc = []; let cur = [];
  const flush = (t) => {if (cur.length) {secs.push(cur.join('')); toc.push({t: t || 'Раздел ' + secs.length, i: secs.length - 1}); cur = []; n = 0}};
  let curTitle = '';
  for (const p of doc.getElementsByTagName('w:p')) {
    const st = p.getElementsByTagName('w:pStyle')[0]?.getAttribute('w:val') || ''; const h = (st.match(/Heading\s*(\d)|Заголовок\s*(\d)/i) || []);
    let s = '';
    for (const r of p.getElementsByTagName('w:r')) {
      const t = [...r.getElementsByTagName('w:t')].map(x => x.textContent).join(''); if (!t && !r.getElementsByTagName('w:br').length) continue;
      let h2 = esc(t) + (r.getElementsByTagName('w:br').length ? '<br>' : '');
      if (r.getElementsByTagName('w:b').length) h2 = `<b>${h2}</b>`; if (r.getElementsByTagName('w:i').length) h2 = `<i>${h2}</i>`; s += h2;
    }
    if (!s.replace(/<[^>]+>/g, '').trim()) continue;
    const lvl = +(h[1] || h[2] || 0);
    if (lvl === 1 || lvl === 2) {flush(curTitle); curTitle = rdText(s).slice(0, 80)}
    cur.push(`<${lvl ? 'h' + Math.min(4, lvl + 1) : 'p'} data-p="${n++}">${s}</${lvl ? 'h' + Math.min(4, lvl + 1) : 'p'}>`);
  }
  flush(curTitle); return {title: '', author: '', secs: secs.length ? secs : [''], toc};
}
let rdPdfLib;
async function loadPdfEngine(){
  if (!rdPdfLib) {
    rdPdfLib=await import('./vendor/pdf.min.mjs');
    rdPdfLib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href;
  }
}
async function displayScan(el,id){
 try{
  await loadPdfEngine();
  const data=await idb.get('kv','book:'+id);
  const pdf=await rdPdfLib.getDocument({data,isEvalSupported:false}).promise;
  try{
   const page=await pdf.getPage(+el.dataset.scan);
   const initial=page.getViewport({scale:1});
   const viewport=page.getViewport({scale:Math.min(1500/initial.width,2000/initial.height)});
   const canvas=document.createElement('canvas');canvas.width=viewport.width;canvas.height=viewport.height;canvas.style.width='100%';
   await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
   el.replaceChildren(canvas)
  } finally{await pdf.destroy()}
 }catch{el.textContent='Не удалось показать скан этой страницы.'}
}
async function rdPdf(buf){
  await loadPdfEngine();
  const pdf = await rdPdfLib.getDocument({data: buf.slice(0),isEvalSupported:false}).promise; const secs = [], toc = [];
  const per = 1; let cur = [], n = 0;
  for (let i = 1; i <= pdf.numPages; i++) {
    const tc = await (await pdf.getPage(i)).getTextContent(); let line = '', y = null, paras = [];
    for (const it of tc.items) {
      if(typeof it.str!=="string")continue;
      if (y != null && Math.abs(it.transform[5] - y) > 2) {paras.push(line); line = ''}
      line += it.str + (it.hasEOL ? ' ' : ''); y = it.transform[5];
    }
    if (line) paras.push(line);
    // склеить строки в абзацы: новый абзац после строки, оканчивающейся на . ! ? » и короче 70% максимума
    const mx = Math.max(...paras.map(p => p.length), 1); let acc = '';
    for (const p of paras) {acc += (acc && !/-$/.test(acc) ? ' ' : '') + p.trim(); acc = acc.replace(/-$/, ''); if (/[.!?»:]$/.test(acc) && p.length < mx * 0.8) {cur.push(`<p data-p="${n++}">${esc(acc.trim())}</p>`); acc = ''}}
    if (acc.trim()) cur.push(`<p data-p="${n++}">${esc(acc.trim())}</p>`);
    if(!cur.length)cur.push(`<div data-scan="${i}">Страница без текстового слоя. Открываю изображение…</div>`);
    if (i % per === 0 || i === pdf.numPages) {secs.push(cur.join('')); toc.push({t: `Страница ${i}`, i: secs.length - 1}); cur = []; n = 0}
  }
  await pdf.destroy();return {title: '', author: '', secs, toc};
}
function rdTxt(txt, kind) {
  const secs = [], toc = []; let cur = [], n = 0, title = '';
  const flush = t => {if (cur.length) {secs.push(cur.join('')); toc.push({t: t || 'Часть ' + (secs.length), i: secs.length - 1}); cur = []; n = 0}};
  const lines = txt.replace(/\r/g, '').split('\n'); let para = [];
  const push = () => {if (para.length) {cur.push(`<p data-p="${n++}">${esc(para.join(' ').trim())}</p>`); para = []; if (cur.length >= 60) flush(title)}};
  for (const L of lines) {
    const t = L.trim();
    const hm = kind === 'md' && t.match(/^(#{1,4})\s+(.*)$/);
    if (hm) {push(); if (hm[1].length <= 2) {flush(title); title = hm[2].slice(0, 80)} cur.push(`<h${hm[1].length + 1} data-p="${n++}">${esc(hm[2])}</h${hm[1].length + 1}>`); continue}
    if (/^(глава|chapter|часть|книга|псалом)\s+[\dIVXLCивх]+/i.test(t) && t.length < 60) {push(); flush(title); title = t; cur.push(`<h3 data-p="${n++}">${esc(t)}</h3>`); continue}
    if (!t) push(); else para.push(t);
  }
  push(); flush(title); return {title: '', author: '', secs: secs.length ? secs : ['<p data-p="0"></p>'], toc};
}
async function rdParse(name, buf) {
  const ext = (name.match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase() || '';
  const u8 = new Uint8Array(buf);
  const text = () => {try {return new TextDecoder('utf-8', {fatal: true}).decode(u8)} catch {return new TextDecoder('windows-1251').decode(u8)}};
  if (ext === 'epub') return rdEpub(buf);
  if (ext === 'fb2') return rdFb2(buf);
  if (ext === 'docx') return rdDocx(buf);
  if (ext === 'pdf') return rdPdf(buf);
  if (ext === 'zip' && /\.fb2\.zip$/i.test(name)) {const z = await JSZip.loadAsync(buf); const f = Object.keys(z.files).find(n => /\.fb2$/i.test(n)); return rdFb2(await z.file(f).async('arraybuffer'))}
  if (ext === 'html' || ext === 'htm' || ext === 'xhtml') {const d = rdParseHtml(text()); const h = rdClean(d.body); return {title: d.title || '', author: '', secs: [h], toc: [{t: d.title || 'Документ', i: 0}]}}
  if (ext === 'rtf') return rdTxt(text().replace(/\\par[d]?/g, '\n').replace(/\\'([0-9a-f]{2})/gi, (m, h) => new TextDecoder('windows-1251').decode(new Uint8Array([parseInt(h, 16)]))).replace(/\\u(-?\d+)\??/g, (m, c) => String.fromCharCode(c < 0 ? +c + 65536 : +c)).replace(/\{\\\*[^}]*\}/g, '').replace(/\\[a-z]+-?\d* ?/gi, '').replace(/[{}]/g, ''), 'txt');
  if (ext === 'md' || ext === 'markdown') return rdTxt(text(), 'md');
  return rdTxt(text(), 'txt');
}

/* --- библиотека --- */
const RD_KIND = n => (n.match(/\.([a-z0-9]+)$/i) || [, 'txt'])[1].toUpperCase();
async function rdAdd(file) {
  try {
    toast('Читаю «' + file.name + '»…', 8000);
    const buf = await file.arrayBuffer(); const p = await rdParse(file.name, buf.slice(0));
    const id = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    if(p.cover){await saveCover(id,p.cover).catch(()=>{});delete p.cover}
    await idb.set('kv', 'book:' + id, buf); await idb.set('kv', 'bookp:' + id, p);
    RD.books.unshift({id, title: p.title || file.name.replace(/\.[^.]+$/, ''), author: p.author || '', kind: RD_KIND(file.name), size: file.size, added: Date.now(), secs: p.secs.length, last: {s: 0, y: 0}}); rdSave(); toast('Добавлено');
  } catch (e) {console.error(e); toast('Не удалось открыть: ' + (e.message || e), 5000)}
}
function rdRoot() {
  let r = $('#rd'); if (r) return r;
  r = document.createElement('div'); r.id = 'rd'; r.innerHTML = '<div class="rdh"></div><div class="rdb"></div><div class="rdsel hid"></div><div class="rdpop hid"></div>';
  document.body.appendChild(r); return r;
}
function openReader() {rdLibrary()}
function rdClose() {$('#rd')?.remove(); document.removeEventListener('selectionchange', rdSelChange); RD.cur = null}
const localBooks=()=>LS.get('verseBooks',[]);
const verseKey=s=>nkey(s.b,s.c,s.v);
function linkBook(){
 const c=RD.cur;
 if(!c)return;
 const raw=prompt('К какому стиху привязать этот раздел?',S.sel?refStr(S.sel.b,S.sel.c,S.sel.v):bkShort(S.pos.b)+' '+S.pos.c+':1');
 if(!raw)return;
 const p=bwReference(raw,S.pos);
 if(!p||!p.c||!p.v||p.v!==p.end)return toast('Укажите один стих, например Ин 1:1');
 const refs=localBooks(),k=verseKey(p);
 const rec={k,id:c.id,s:c.s,y:$('#rd .rdb').scrollTop,label:c.p.toc?.find(x=>x.i===c.s)?.t||'Раздел '+(c.s+1)};
 const next=refs.filter(x=>!(x.k===k&&x.id===c.id&&x.s===c.s));
 if(LS.set('verseBooks',[rec,...next]))toast('Сохранено · '+refStr(p.b,p.c,p.v));
}
async function openSection(id,section,y=0){
 if(!RD.books.some(b=>b.id===id))return toast('Добавьте книгу в библиотеку');
 rdRoot();await rdOpen(id);if(RD.cur?.id!==id)return;
 rdGo(section);$('#rd .rdb').scrollTop=y;
}
function librarySearch(root){
 const body=root.querySelector('.rdb');body.onscroll=null;clearTimeout(body._t);body.className='rdb';
 if(!RD.books.length)return;
 body.insertAdjacentHTML('afterbegin','<div class="libsearch"><input type="search" id="libraryFilter" placeholder="Искать во всех книгах" aria-label="Поиск по библиотеке"></div><div id="libResults"></div>');
 const input=$('#libraryFilter'),out=$('#libResults'),list=body.querySelector('.rdlib');
 let seq=0,timer;
 input.oninput=()=>{
   clearTimeout(timer);const token=++seq,query=normText(input.value);
   list.hidden=query.length>=2;out.innerHTML='';
   if(!list.hidden)return;
   out.textContent='Ищу…';
   timer=setTimeout(async()=>{
    const matches=[];let skipped=0;
    for(const book of RD.books){
     if(token!==seq||!out.isConnected)return;
     if(normText(book.title+' '+book.author).includes(query))matches.push({book,i:0,sn:'Название или автор'});
     const parsed=await idb.get('kv','bookp:'+book.id).catch(()=>null);
     if(!parsed){skipped++;continue}
     for(let i=0;i<parsed.secs.length;i++){
      if(i%25===0){await new Promise(r=>setTimeout(r,0));if(token!==seq||!out.isConnected)return}
      const txt=rdText(parsed.secs[i]),at=normText(txt).indexOf(query);
      if(at>=0)matches.push({book,i,sn:txt.slice(Math.max(0,at-38),at+query.length+66)});
     }
    }
    if(token!==seq)return;
    out.innerHTML='<p>Совпадений по разделам и заголовкам — '+matches.length+(skipped?' · недоступно книг '+skipped:'')+'</p>';
    let page=0;
    function draw(){
      out.querySelector('.nextResults')?.remove();
      const section=matches.slice(page,page+30);page+=section.length;
      out.insertAdjacentHTML('beforeend',section.map(({book,i,sn})=>`<button class="libhit" data-rd="result" data-id="${esc(book.id)}" data-i="${i}"><b>${esc(book.title)} · ${i+1}</b><span>${esc(sn)}</span></button>`).join(''));
      if(page<matches.length){const more=document.createElement('button');more.className='btn nextResults';more.textContent='Ещё';more.onclick=draw;out.append(more)}
    }
    draw();
   },260);
 };
 for(const book of RD.books){
   const slot=Array.from(list.querySelectorAll('.rdbk')).find(e=>e.dataset.id===book.id)?.querySelector('.rdcov');
   if(!slot)continue;
   slot.textContent=book.title.slice(0,1).toUpperCase();
   slot.style.background=['#365a54','#705041','#384763','#783f4a'][book.title.length%4];
   idb.get('kv','cover:'+book.id).then(src=>{if(src&&slot.isConnected){const im=new Image();im.src=src;im.alt='';slot.replaceChildren(im)}}).catch(()=>{});
 }
}
const normText=s=>s.trim().toLocaleLowerCase().replaceAll('ё','е');
async function saveCover(id,source){
 if(!source)return;
 const img=await createImageBitmap(source);
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=182;
 canvas.getContext('2d').drawImage(img,0,0,128,182);img.close();
 await idb.set('kv','cover:'+id,canvas.toDataURL('image/jpeg',.78));
}
async function addStudyModule(file){
 const data=JSON.parse(await file.text());
 if(!['syntax','variants'].includes(data.type)||!data.title||!Array.isArray(data.entries)||!data.entries.length)throw Error('Нужен JSON с типом syntax или variants, названием и записями');
 const index={};
 for(const row of data.entries){
   const p=bwReference(String(row.ref||''),S.pos);
   if(!p||!p.c||!p.v||p.end!==p.v||!String(row.ref).includes(':')||typeof row.text!=='string'||!row.text.trim())throw Error('Проверьте запись '+String(row.ref));
   (index[verseKey(p)]||=[]).push({text:row.text,source:String(row.source||'')});
 }
 const key='study:'+data.type+':'+String(data.title).trim();
 await idb.set('kv',key,{title:String(data.title),index});
 return String(data.title);
}
function syntaxRows(text){
 return '<small>BibleWorks · Роли слов в схеме</small>'+text.split(' · ').map(s=>{const [w,r]=s.split(' — ');return '<div class="bwrow"><span>'+esc(w)+'</span>'+esc(r||'')+'</div>'}).join('');
}
async function extraStudy(tab,b,c,v){
 const k=nkey(b,c,v);
 if(tab==='books'){
   const refs=localBooks().filter(r=>r.k===k&&RD.books.some(b=>b.id===r.id));
   return (refs.map(r=>`<article><button class="st action" data-book-ref="${esc(r.id)}" data-sec="${+r.s}" data-y="${+r.y}">${esc(RD.books.find(b=>b.id===r.id).title)} · ${esc(r.label)}</button><button class="st action" data-unlink="${esc(r.id)}" data-sec="${+r.s}">Отвязать</button></article>`).join('')||'<p>Откройте книгу и нажмите «Связать со стихом».</p>')+'<button class="st action" data-act="reader">Библиотека</button>';
 }
 if(tab==='mt'){
   if(isNT(b))return 'Для сравнения откройте стих Ветхого Завета.';
   const all=bibles().filter(m=>m.present?.includes(b));
   const choose=(key,title,rx)=>{const m=all.find(m=>m.id===LS.get(key,''))||all.find(m=>rx.test(m.id+' '+m.name));
    return [m,`<label class="source">${title}<select data-source="${key}"><option value="">Выбрать модуль</option>${all.map(x=>`<option value="${esc(x.id)}" ${x===m?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`]};
   const panels=[choose('mtBook','Масоретский текст',/\b(WLC|BHS|WTT|BHT)\b|масорет/i),choose('lxxBook','Септуагинта',/\bLXX\b|septuagint|септуагинт/i)];
   return '<small>Сравнение по номеру стиха. Нумерация может различаться.</small>'+(await Promise.all(panels.map(async([m,label])=>{
    const row=m&&(await verseText(m.id,b,c,v))[0];
    return label+(row?`<article><p dir="auto">${esc(plain(row.text))}</p></article>`:m?'Стих отсутствует':'Подключите текст в модулях.');
   }))).join('')+getModules;
 }
 const keys=(await idb.keys('kv')).filter(x=>String(x).startsWith('study:'+tab+':'));
 const parts=[];
 const attached=tab==='syntax'?'BW-Syntax.cm':'Metzger.cm';
 const bundled=S.mods.has(attached)&&!S.set.cmOff.includes(attached);
 if(bundled){
   for(const item of await comments(b,c,v)){
     if(item.mod.id!==attached)continue;
     const text=plain(item.r.text);
     parts.push(tab==='syntax'?syntaxRows(text):'<article><b>'+esc(item.mod.name)+'</b><p>'+esc(text)+'</p></article>');
   }
 }
 for(const key of keys){
   const source=await idb.get('kv',key);
   if(bundled&&parts.length&&/BibleWorks|Метцгер|Мецгер/i.test(source.title))continue;
   if(tab==='syntax'&&/BibleWorks/i.test(source.title)){for(const row of source.index[k]||[])parts.push(syntaxRows(row.text));continue}
   for(const row of source.index[k]||[])parts.push(`<article><b>${esc(source.title)}</b><p dir="auto">${esc(row.text)}</p><small>${esc(row.source)}</small></article>`);
 }
 if(tab==='syntax'){
   const o=await origWords(b,c,v);
   if(o?.w?.length)parts.push('<h4>Грамматические формы</h4>'+o.w.map(x=>`<article><b dir="auto">${esc(x.word)}</b> · ${esc(x.lemma||'')}<br>${esc(x.morph?morph(x.morph,!isNT(b)):'Без разметки')}</article>`).join(''));
 }
 return (!keys.length&&!bundled&&!parts.length?'<p>Для этого раздела загрузите разметку JSON через «Модули».</p>':!parts.length?'В подключённых материалах нет записи для этого стиха.':'')+parts.join('')+getModules;
}
document.addEventListener('change',e=>{if(['mtBook','lxxBook'].includes(e.target.dataset.source)){LS.set(e.target.dataset.source,e.target.value);paintStudy()}});

function rdLibrary() {
  const r = rdRoot(); RD.cur = null;
  r.querySelector('.rdh').innerHTML = `<button class="rdx" data-rd="close" aria-label="Закрыть">${ic('rdleft')}</button><b class="rdt">Библиотека</b><label class="rdadd">${ic('plus')} Добавить<input type="file" id="rdFile" hidden multiple accept=".epub,.fb2,.docx,.pdf,.txt,.md,.markdown,.html,.htm,.xhtml,.rtf,.zip"></label>`;
  const bs = RD.books;
  r.querySelector('.rdb').innerHTML = bs.length ? `<div class="rdlib">${bs.map(b => `<div class="rdbk" data-rd="open" data-id="${b.id}"><div class="rdcov">${esc(b.kind)}</div><div class="rdinf"><b>${esc(b.title)}</b><span>${esc(b.author || '')}</span><span class="rdprog"><i style="width:${Math.round(100 * ((b.last?.s || 0) + (b.last?.f || 0)) / Math.max(1, b.secs))}%"></i></span></div><button class="rdmore" data-rd="del" data-id="${b.id}" aria-label="Удалить">${ic('rdtrash')}</button></div>`).join('')}</div>` : `<div class="rdempty">${ic('lib')}<h3>Здесь будут ваши книги</h3><p>Форматы: EPUB, FB2, DOCX, PDF, TXT, MD, HTML, RTF.<br>Можно выделять текст, красить и писать заметки.</p></div>`;
  librarySearch(r);
  r.querySelector('#rdFile').onchange = async e => {for (const f of e.target.files) await rdAdd(f); rdLibrary()};
}
async function rdOpen(id) {
  const meta = RD.books.find(b => b.id === id); if (!meta) return;
  let p = await idb.get('kv', 'bookp:' + id);
  if (!p) {const buf = await idb.get('kv', 'book:' + id); if (!buf) {toast('Файл книги не найден, добавьте её снова'); return} p = await rdParse(meta.title + '.' + meta.kind.toLowerCase(), buf); await idb.set('kv', 'bookp:' + id, p)}
  RD.cur = {id, meta, p, s: Math.min(meta.last?.s || 0, p.secs.length - 1), ann: rdAnn(id)}; rdView(true);
  document.addEventListener('selectionchange', rdSelChange);
}
function rdView(restore) {
  const r = rdRoot(), c = RD.cur; if (!c) return;
  r.querySelector('.rdh').innerHTML = `<button class="rdx" data-rd="lib" aria-label="К библиотеке">${ic('rdleft')}</button><b class="rdt">${esc(c.meta.title)}</b><button data-rd="toc" aria-label="Оглавление">${ic('menu')}</button><button data-rd="find" aria-label="Поиск">${ic('search')}</button><button data-rd="notes" aria-label="Заметки">${ic('note')}</button><button data-rd="fs" aria-label="Шрифт">${ic('fsz')}</button>`;
  const b = r.querySelector('.rdb'); b.className = 'rdb read'; b.style.setProperty('--rfs', RD.fs + 'px');
  b.innerHTML = `<button data-rd="linkverse" class="booklink">+ Связать со стихом</button><article class="rdtxt">${c.p.secs[c.s]}</article><div class="rdnav"><button data-rd="prev" ${c.s ? '' : 'disabled'}>${ic('rdleft')} Назад</button><span>${c.s + 1} / ${c.p.secs.length}</span><button data-rd="next" ${c.s < c.p.secs.length - 1 ? '' : 'disabled'}>Дальше ${ic('rdright')}</button></div>`;
  const scan=b.querySelector('[data-scan]');if(scan)displayScan(scan,c.id);
  rdApply(); b.scrollTop = restore && c.meta.last?.s === c.s ? (c.meta.last.y || 0) : 0;
  b.onscroll = () => {clearTimeout(b._t); b._t = setTimeout(() => {c.meta.last = {s: c.s, y: b.scrollTop, f: b.scrollTop / Math.max(1, b.scrollHeight - b.clientHeight)}; rdSave()}, 400)};
}
function rdGo(s) {const c = RD.cur; if (!c || s < 0 || s >= c.p.secs.length) return; c.s = s; c.meta.last = {s, y: 0, f: 0}; rdSave(); rdView(false); rdHideSel()}

/* --- подсветки и заметки --- */
const RD_COL = ['#ffe36b', '#9be08a', '#ff9fb4', '#8fd3ff'];
function rdApply() {
  const c = RD.cur, art = $('#rd .rdtxt'); if (!c || !art) return;
  for (const h of c.ann.hl.filter(h => h.s === c.s)) {
    const el = art.querySelector(`[data-p="${h.p}"]`); if (!el) continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let pos = 0, node; const segs = [];
    while ((node = walker.nextNode())) {const len = node.nodeValue.length, s = Math.max(h.a, pos), e = Math.min(h.b, pos + len); if (e > s) segs.push([node, s - pos, e - pos]); pos += len}
    for (const [nd, a, b] of segs.reverse()) {const rg = document.createRange(); rg.setStart(nd, a); rg.setEnd(nd, b); const m = document.createElement('mark'); m.className = 'rdhl'; m.dataset.h = h.id; m.style.background = RD_COL[h.c] + 'aa'; if (h.note) m.classList.add('hasn'); rg.surroundContents(m)}
  }
}
function rdOffsets(range) {
  const art = $('#rd .rdtxt'); const out = [];
  const paras = [...art.querySelectorAll('[data-p]')].filter(p => range.intersectsNode(p));
  for (const p of paras) {
    const pr = document.createRange(); pr.selectNodeContents(p);
    const st = range.compareBoundaryPoints(Range.START_TO_START, pr) > 0 ? range.startContainer : pr.startContainer, so = range.compareBoundaryPoints(Range.START_TO_START, pr) > 0 ? range.startOffset : pr.startOffset;
    const en = range.compareBoundaryPoints(Range.END_TO_END, pr) < 0 ? range.endContainer : pr.endContainer, eo = range.compareBoundaryPoints(Range.END_TO_END, pr) < 0 ? range.endOffset : pr.endOffset;
    const a = document.createRange(); a.setStart(p, 0); a.setEnd(st, so); const b = document.createRange(); b.setStart(p, 0); b.setEnd(en, eo);
    // textContent длина без учёта <mark>: считаем по текстовым узлам — совпадает с textContent
    const A = a.toString().length, B = b.toString().length; if (B > A) out.push({p: +p.dataset.p, a: A, b: B, txt: p.textContent.slice(A, B)});
  }
  return out;
}
let rdSelT;
function rdSelChange() {
  clearTimeout(rdSelT); rdSelT = setTimeout(() => {
    const sel = getSelection(); if (!RD.cur) return;
    if (!sel || sel.isCollapsed || !sel.rangeCount || !$('#rd .rdtxt')?.contains(sel.anchorNode)) {if (!RD.keep) rdHideSel(); return}
    RD.sel = {range: sel.getRangeAt(0).cloneRange()}; rdShowSel(null);
  }, 220);
}
function rdShowSel(hid) {
  const bar = $('#rd .rdsel'); bar.classList.remove('hid');
  bar.innerHTML = RD_COL.map((c, i) => `<button class="rdcol" data-rd="hl" data-c="${i}" style="background:${c}" aria-label="Выделить"></button>`).join('') + `<button data-rd="note">${ic('note')}<span>Заметка</span></button><button data-rd="copy">${ic('rdcopy')}<span>Копировать</span></button>${hid ? `<button data-rd="unhl" data-h="${hid}">${ic('rdtrash')}<span>Убрать</span></button>` : ''}`;
  bar.dataset.h = hid || '';
}
function rdHideSel() {$('#rd .rdsel')?.classList.add('hid'); $('#rd .rdpop')?.classList.add('hid'); RD.sel = null; RD.keep = false}
function rdAddHl(colour, note) {
  const c = RD.cur; if (!RD.sel) return; const offs = rdOffsets(RD.sel.range); if (!offs.length) return; const g = 'h' + Date.now().toString(36);
  offs.forEach((o, i) => c.ann.hl.push({id: g + '_' + i, g, s: c.s, p: o.p, a: o.a, b: o.b, c: colour, txt: o.txt, note: i === 0 ? note || '' : '', t: Date.now()}));
  rdAnnSave(c.id, c.ann); getSelection().removeAllRanges(); RD.sel = null; const y = $('#rd .rdb').scrollTop; rdView(false); $('#rd .rdb').scrollTop = y; rdHideSel();
}
function rdNoteDialog(init, onSave) {
  const pop = $('#rd .rdpop'); pop.classList.remove('hid'); RD.keep = true;
  pop.innerHTML = `<b>Заметка</b><textarea rows="5" placeholder="Ваша мысль…">${esc(init || '')}</textarea><div class="rdrow"><button data-rd="pcancel" class="sec">Отмена</button><button data-rd="psave">Сохранить</button></div>`;
  const ta = pop.querySelector('textarea'); setTimeout(() => ta.focus(), 50);
  pop.querySelector('[data-rd="psave"]').onclick = () => {const v = ta.value.trim(); pop.classList.add('hid'); RD.keep = false; onSave(v)};
  pop.querySelector('[data-rd="pcancel"]').onclick = () => {pop.classList.add('hid'); RD.keep = false};
}
function rdToc() {
  const c = RD.cur; const pop = $('#rd .rdpop'); pop.classList.remove('hid');
  pop.innerHTML = `<b>Оглавление</b><div class="rdlist">${c.p.toc.map(t => `<button data-rd="sec" data-i="${t.i}" class="${t.i === c.s ? 'on' : ''}">${esc(t.t)}</button>`).join('')}</div><div class="rdrow"><button data-rd="pcancel" class="sec">Закрыть</button></div>`;
  pop.querySelector('[data-rd="pcancel"]').onclick = () => pop.classList.add('hid');
}
function rdFind() {
  const c = RD.cur; const pop = $('#rd .rdpop'); pop.classList.remove('hid');
  pop.innerHTML = `<b>Поиск по книге</b><input type="search" placeholder="Слово или фраза" autofocus><div class="rdlist"></div><div class="rdrow"><button data-rd="pcancel" class="sec">Закрыть</button></div>`;
  const inp = pop.querySelector('input'), list = pop.querySelector('.rdlist'); setTimeout(() => inp.focus(), 50);
  pop.querySelector('[data-rd="pcancel"]').onclick = () => pop.classList.add('hid');
  inp.oninput = () => {
    const q = inp.value.trim().toLowerCase(); if (q.length < 2) {list.innerHTML = ''; return}
    const res = []; c.p.secs.forEach((h, si) => {const t = rdText(h); let i = -1, n = 0; const low = t.toLowerCase(); while ((i = low.indexOf(q, i + 1)) > -1 && n < 5 && res.length < 80) {res.push([si, t.slice(Math.max(0, i - 40), i + q.length + 60), i]); n++}});
    list.innerHTML = res.map(([si, sn]) => `<button data-rd="sec" data-i="${si}"><small>${si + 1}</small> ${esc(sn)}</button>`).join('') || '<p>Ничего не найдено</p>';
  };
}
function rdNotesList() {
  const c = RD.cur; const pop = $('#rd .rdpop'); pop.classList.remove('hid');
  const list = c.ann.hl.slice().sort((a, b) => a.s - b.s || a.p - b.p || a.a - b.a);
  pop.innerHTML = `<b>Выделения и заметки (${list.length})</b><div class="rdlist">${list.map(h => `<button data-rd="sec" data-i="${h.s}" data-p="${h.p}"><i class="rdsw" style="background:${RD_COL[h.c]}"></i> ${esc(h.txt.slice(0, 140))}${h.note ? `<em>${esc(h.note)}</em>` : ''}</button>`).join('') || '<p>Пока пусто. Выделите текст, и появится панель.</p>'}</div><div class="rdrow"><button data-rd="exp" class="sec">Экспорт</button><button data-rd="pcancel">Закрыть</button></div>`;
  pop.querySelector('[data-rd="pcancel"]').onclick = () => pop.classList.add('hid');
}
function rdExport() {
  const c = RD.cur; const L = [`# ${c.meta.title}`, c.meta.author, ''];
  for (const h of c.ann.hl.slice().sort((a, b) => a.s - b.s || a.p - b.p || a.a - b.a)) {L.push(`> ${h.txt}`); if (h.note) L.push('', h.note); L.push('')}
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\n')], {type: 'text/markdown'})); a.download = c.meta.title.replace(/[^\p{L}\p{N} _-]/gu, '') + '-заметки.md'; a.click();
}

document.addEventListener('click', async e => {
  const t = e.target.closest('#rd [data-rd], #rd .rdhl'); if (!t) return;
  if (t.classList?.contains('rdhl')) {const h = RD.cur.ann.hl.find(x => x.id === t.dataset.h); if (h) {RD.keep = true; RD.sel = null; rdShowSel(h.id); if (h.note) {const pop = $('#rd .rdpop'); pop.classList.remove('hid'); pop.innerHTML = `<b>Заметка</b><p>${esc(h.note)}</p><div class="rdrow"><button data-rd="pcancel" class="sec">Закрыть</button><button data-rd="editn" data-h="${h.id}">Изменить</button></div>`; pop.querySelector('[data-rd="pcancel"]').onclick = () => pop.classList.add('hid')}} return}
  const a = t.dataset.rd, c = RD.cur;
  switch (a) {
    case 'close': rdClose(); break;
    case 'linkverse': linkBook();break;
    case 'result': await openSection(t.dataset.id,+t.dataset.i);break;
    case 'lib': rdHideSel(); rdLibrary(); document.removeEventListener('selectionchange', rdSelChange); break;
    case 'open': rdOpen(t.dataset.id); break;
    case 'del': e.stopPropagation(); if (confirm('Удалить книгу и все её заметки?')) {const id = t.dataset.id; RD.books = RD.books.filter(b => b.id !== id); rdSave();LS.set('verseBooks',localBooks().filter(x=>x.id!==id));await idb.del('kv','cover:'+id);await idb.del('kv', 'book:' + id); await idb.del('kv', 'bookp:' + id); try {localStorage.removeItem('slovo.bkann:' + id)} catch {} rdLibrary()} break;
    case 'prev': rdGo(c.s - 1); break; case 'next': rdGo(c.s + 1); break;
    case 'toc': rdToc(); break; case 'find': rdFind(); break; case 'notes': rdNotesList(); break;
    case 'sec': {const i = +t.dataset.i, p = t.dataset.p; $('#rd .rdpop').classList.add('hid'); rdGo(i); if (p != null) setTimeout(() => $(`#rd [data-p="${p}"]`)?.scrollIntoView({block: 'center'}), 50); break}
    case 'fs': RD.fs = RD.fs >= 28 ? 14 : RD.fs + 2; LS.set('rdfs', RD.fs); $('#rd .rdb').style.setProperty('--rfs', RD.fs + 'px'); toast('Размер ' + RD.fs); break;
    case 'hl': rdAddHl(+t.dataset.c, ''); break;
    case 'note': {const hid = $('#rd .rdsel').dataset.h; if (hid) {const h = c.ann.hl.find(x => x.id === hid); rdNoteDialog(h.note, v => {h.note = v; rdAnnSave(c.id, c.ann); const y = $('#rd .rdb').scrollTop; rdView(false); $('#rd .rdb').scrollTop = y; rdHideSel()})} else if (RD.sel) {const keep = RD.sel; rdNoteDialog('', v => {RD.sel = keep; rdAddHl(0, v)})} break}
    case 'editn': {const h = c.ann.hl.find(x => x.id === t.dataset.h); rdNoteDialog(h.note, v => {h.note = v; rdAnnSave(c.id, c.ann); const y = $('#rd .rdb').scrollTop; rdView(false); $('#rd .rdb').scrollTop = y; rdHideSel()}); break}
    case 'copy': {const txt = RD.sel ? RD.sel.range.toString() : (c.ann.hl.find(x => x.id === $('#rd .rdsel').dataset.h)?.txt || ''); try {await navigator.clipboard.writeText(txt); toast('Скопировано')} catch {toast('Не удалось скопировать')} rdHideSel(); break}
    case 'unhl': {const h = c.ann.hl.find(x => x.id === t.dataset.h); c.ann.hl = c.ann.hl.filter(x => x.g !== h?.g); rdAnnSave(c.id, c.ann); const y = $('#rd .rdb').scrollTop; rdView(false); $('#rd .rdb').scrollTop = y; rdHideSel(); break}
    case 'exp': rdExport(); break;
  }
}, true);
/* ---------------- рабочая область: окна как в MyBible MP ---------------- */
const WT = {bible: 'Библия', cm: 'Комментарии', dic: 'Словарь', nt: 'Заметки'};
Object.assign(ICON, {more: '<circle cx="12" cy="5" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="19" r="1.7" fill="currentColor"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>', check: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 12 3 3 5-6"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', star: '<path d="m12 3.5 2.6 5.5 6 .7-4.4 4.1 1.2 6-5.4-3-5.4 3 1.2-6L3.4 9.7l6-.7z"/>'});
const WICON = {bible: 'book', cm: 'chat', dic: 'dict', nt: 'note'};
Object.assign(ICON, {
  book: '<path d="M4 5.5c2.7-1.2 5.3-1 8 .8 2.7-1.8 5.3-2 8-.8v13c-2.7-1.2-5.3-1-8 .8-2.7-1.8-5.3-2-8-.8z"/><path d="M12 6.3v13"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>', dict: '<path d="M6 3.5h11a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2v-12a2 2 0 0 1 1-2z"/><path d="M5 17.5a2 2 0 0 1 2-2h11"/><path d="M9 8h6"/>',
  note: '<path d="M6 3.5h9l4 4v13H6z"/><path d="M9 11h7M9 15h7"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', dots: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', mods: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16 5 3.8-1 3 15.4-3.8 1z"/>', style: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 2-1 2-2s-1-1.7-1-2.7 1-1.8 2.2-1.8H18a2.5 2.5 0 0 0 2.5-2.5A8.5 8.5 0 0 0 12 3.5z"/><circle cx="8" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8" r="1"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/>', grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  data: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.5"/>', plus: '<path d="M12 5v14M5 12h14"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  il: '<path d="M4 6h5M4 10h4M13 6h7M13 10h5M4 15h5M4 19h4M13 15h7M13 19h5"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', fwd: '<path d="M5 12h14M13 6l6 6-6 6"/>', swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
});
Object.assign(ICON, {
  pen: '<path d="M4 20l.8-3.6L16.2 5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L7.6 19.2z"/><path d="M14.5 6.8l2.7 2.7"/>',
  hist: '<path d="M20 8H6M10 4 6 8l4 4"/><path d="M13 18h1.5M16.5 18H18M20.5 18H22"/>',
  fsz: '<path d="M3 19 8.5 5 14 19M5 14.5h7M17 9v8M13.5 12.5H20.5"/>',
  hash: '<path d="M9 4 7 20M17 4l-2 16M4 9h16M3.5 15h16"/>',
  head: '<path d="M6 5v14M18 5v14M6 12h12"/>',
  para: '<path d="M4 6h16M4 11h10M4 16h16M4 21h8"/>',
  quote: '<path d="M10 7c-3 1-5 3.500-5 6.800C5 15.700 6 17 8 17s3-1.300 3-3-1-3-3-3M19 7c-3 1-5 3.500-5 6.800 0 1.900 1 3.200 3 3.200s3-1.300 3-3-1-3-3-3"/>',
  ital: '<path d="M10 5h7M7 19h7M14 5 10 19"/>',
  xref: '<path d="M8 4v16M5 7l3-3 3 3M16 20V4M13 17l3 3 3-3"/>',
  sub: '<path d="M4 7h10M4 12h16M4 17h12"/><path d="M4 4v6"/>',
  cmk: '<path d="M5 5h14v10H11l-4 4v-4H5z"/>',
  morph: '<path d="M4 18 9 6l5 12M5.500 14h7M17 8c1-1 3-1 3.500.500S19 11 18 12l2.500 3"/>',
  strongn: '<path d="M5 19V5h4.500a3 3 0 0 1 0 6H5M13 19l3-6 3 6"/>',
  word: '<path d="M4 6h16M4 12h8"/><path d="M16 12l4 4-4 4-4-4z"/>',
  win: '<rect x="3.500" y="4" width="17" height="16" rx="2"/><path d="M3.500 12h17"/>',
  ai2: '<path d="m12 3 1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/><path d="M18 16l.8 2.200L21 19l-2.200.8L18 22l-.8-2.200L15 19l2.200-.8z"/>',
  tap: '<path d="M9 11V5a2 2 0 0 1 4 0v8l3 .5a2 2 0 0 1 1.500 2.500L16.500 20H10l-4-5 1.500-1.500L9 15"/>',
  moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',
  sync: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2"/><path d="M20 4v5h-5M4 20v-5h5"/>',
  mic2: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',
});
const uid = () => Math.random().toString(36).slice(2, 8);
const winPos = w => (w && w.pos) || S.pos;
const bibleWins = () => S.win.filter(w => w.t === 'bible');
const navW = () => S.win.find(w => w.id === S.navWin && w.t === 'bible') || bibleWins()[0];
function defWins() {
  const bs = bibles(); const rst = bs.find(b => b.id === 'RST')?.id || bs[0]?.id || '';
  return [{id: uid(), t: 'bible', m: rst}];
}
const saveWin = () => LS.set(studying?'studyWin':'win', (S.win||[]).map(({jump,_wb,...w})=>w));
let scrollSave;
addEventListener('pagehide',()=>{if(S.win?.length)saveWin()});

const portrait = () => innerHeight > innerWidth;
const lay = () => portrait() ? S.set.layP : S.set.layL;
const BGROUP = [[10, 50, 'Пятикнижие', '#b5651d'], [60, 190, 'Исторические', '#c08a2e'], [220, 260, 'Поэтические', '#5c8a3a'], [270, 280, 'Неканонические', '#8a8a8a'], [290, 340, 'Большие пророки', '#2f7d7a'], [350, 460, 'Малые пророки', '#3a6f9a'], [462, 468, 'Неканонические', '#8a8a8a'], [470, 500, 'Евангелия', '#b03a3a'], [510, 510, 'Деяния', '#c0567d'], [520, 650, 'Послания Павла', '#6a4fb0'], [660, 720, 'Соборные послания', '#3f55c0'], [730, 730, 'Откровение', '#7a2e7a'], [790, 790, 'Неканонические', '#8a8a8a'], [165, 180, 'Неканонические', '#8a8a8a'], [315, 320, 'Неканонические', '#8a8a8a']];
const bgroup = b => BGROUP.find(g => b >= g[0] && b <= g[1] && !(b === 315 || b === 320 || b === 165 || b === 170 || b === 180) || (g[0] === b)) || [0, 0, '', '#888'];
const bcolor = b => [165, 170, 180, 270, 280, 315, 320, 462, 464, 466, 468, 790].includes(b) ? '#8a8a8a' : (BGROUP.find(g => b >= g[0] && b <= g[1] && g[2] !== 'Неканонические') || [0, 0, '', '#888'])[3];

/* ---------------- стили оформления ---------------- */
const STYLES = [
  {id: 'mbtan', name: 'MyBible тёплый', bg: '#e1cdac', bg2: '#d6c19c', bg3: '#cbb58c', ink: '#000000', ink2: '#3a3226', ink3: '#6e6350', line: '#bfa97f', acc: '#2e6fb5', acc2: 'rgba(46,111,181,.22)', jesus: '#a31515', panel: '#d6c19c', tb: '#3a3a3a', vn: '#6b6b6b', head: '#2e7d78', xm: '#3a9a62', nt: '#8c8c8c'},
  {id: 'mbtan', name: 'Песочный', bg: '#e3cfa9', bg2: '#d9c395', bg3: '#cdb685', ink: '#000000', ink2: '#3d3326', ink3: '#6f624a', line: '#c9b48a', acc: '#2a7f7a', acc2: 'rgba(42,127,122,.25)', jesus: '#b3261e', panel: '#d9c395', tb: '#333333', vn: '#7b7b7b', head: '#2a7f7a', xm: '#3a9a5a', nt: '#6f624a'},
  {id: 'mybible', name: 'Бумага', bg: '#fbf9f4', bg2: '#f3f1ec', bg3: '#e9eee9', ink: '#202e2d', ink2: '#425350', ink3: '#636e69', line: '#dfe4df', acc: '#12675f', acc2: '#dcefe9', jesus: '#a03232', panel: '#ffffff', tb: '#204943'},
  {id: 'mbdark', name: 'Чёрный MyBible', dark: 1, bg: '#000000', bg2: '#121212', bg3: '#222222', ink: '#e8e8e8', ink2: '#b0b0b0', ink3: '#7a7a7a', line: '#2a2a2a', acc: '#d4a84a', acc2: 'rgba(212,168,74,.28)', jesus: '#ff8a80', panel: '#101010', tb: '#262626'},
  {id: 'light', name: 'Светлый', bg: '#ffffff', bg2: '#f4f5f8', bg3: '#e9ebf0', ink: '#1b1d22', ink2: '#5b606b', ink3: '#8b909a', line: '#e2e4e9', acc: '#2f54c9', acc2: '#e6ecfb', jesus: '#b3261e', panel: '#f7f8fa'},
  {id: 'cloud', name: 'Облако', bg: '#f3f6fa', bg2: '#e7edf4', bg3: '#dbe3ed', ink: '#1d2733', ink2: '#56657a', ink3: '#8796a8', line: '#d9e1eb', acc: '#2a7ab8', acc2: '#dcebf6', jesus: '#c0392b', panel: '#ffffff'},
  {id: 'sepia', name: 'Бумага', bg: '#f6efdf', bg2: '#ede3cc', bg3: '#e3d6b9', ink: '#3a2e20', ink2: '#6e5e48', ink3: '#9a8a72', line: '#ddd0b3', acc: '#8a5a1f', acc2: '#ecdcbd', jesus: '#a3301f', panel: '#fbf6ea'},
  {id: 'mint', name: 'Мята', bg: '#f2f8f5', bg2: '#e3f0ea', bg3: '#d3e7dd', ink: '#17302a', ink2: '#4d6a61', ink3: '#83a097', line: '#d4e6dd', acc: '#16866a', acc2: '#d5efe5', jesus: '#b8372b', panel: '#fbfefc'},
  {id: 'eink', name: 'Чернила', bg: '#ffffff', bg2: '#f0f0f0', bg3: '#e0e0e0', ink: '#000000', ink2: '#333333', ink3: '#666666', line: '#cccccc', acc: '#000000', acc2: '#e8e8e8', jesus: '#000000', panel: '#ffffff'},
  {id: 'dark', name: 'Ночь', dark: 1, bg: '#14161b', bg2: '#1c1f26', bg3: '#262a33', ink: '#e4e6ea', ink2: '#a3a9b5', ink3: '#737a87', line: '#2c303a', acc: '#8ea8ff', acc2: '#252e4a', jesus: '#ff8a80', panel: '#191c22'},
  {id: 'navy', name: 'Полночь', dark: 1, bg: '#0f1a2b', bg2: '#16233a', bg3: '#203050', ink: '#e3e9f3', ink2: '#9fb0c9', ink3: '#6f81a0', line: '#22324d', acc: '#f2c36b', acc2: '#2b3a58', jesus: '#ff9b8a', panel: '#13203a'},
  {id: 'amoled', name: 'Чёрный', dark: 1, bg: '#000000', bg2: '#0e0e0e', bg3: '#1c1c1c', ink: '#d9d9d9', ink2: '#9a9a9a', ink3: '#6a6a6a', line: '#222222', acc: '#79b8ff', acc2: '#11243a', jesus: '#ff7b72', panel: '#080808'},
];
const FONTS = [['Literata', 'Literata'], ['PT Serif', 'PT Serif'], ['Noto Serif', 'Noto Serif'], ['Inter', 'Inter'], ['Georgia', 'Georgia']];
const ELS = [['txt', 'Текст Библии', '.txt .v'], ['vn', 'Номера стихов', '.txt .vn'], ['ct', 'Заголовки глав', '.txt .ct'], ['sh', 'Заголовки разделов', '.txt .sh'], ['J', 'Слова Иисуса', '.txt .J'], ['nt', 'Вставленные слова', '.txt .nt'], ['xm', 'Перекрёстные ссылки', '.txt .xm'], ['cmk', 'Ссылки на комментарии', '.txt .cmk'], ['fn', 'Сноски', '.txt .fn']];
function elCss(dark) {
  const E = S.set.el || {}; let css = '';
  for (const [k, , sel] of ELS) {const e = E[k]; if (!e) continue; const col = dark ? e.cn || e.c : e.c;
    css += `${sel}{${col ? `color:${col}!important;` : ''}${e.b != null ? `font-weight:${e.b ? 700 : 400}!important;` : ''}${e.i != null ? `font-style:${e.i ? 'italic' : 'normal'}!important;` : ''}${e.u != null ? `text-decoration:${e.u ? 'underline' : 'none'}!important;` : ''}${e.sz ? `font-size:${e.sz}%!important;` : ''}}`}
  let s = document.getElementById('elcss'); if (!s) {s = document.createElement('style'); s.id = 'elcss'; document.head.appendChild(s)} s.textContent = css;
}
function pEls() {
  const E = S.set.el || {};
  return `<h4 class="sub">Элементы текста (как «Тема оформления» в MyBible)</h4><div class="els">${ELS.map(([k, l]) => {const e = E[k] || {}; return `<div class="elr"><b>${l}</b><label>день <input type="color" data-el="${k}.c" value="${e.c || '#000000'}"></label><label>ночь <input type="color" data-el="${k}.cn" value="${e.cn || '#ffffff'}"></label>
      <label><input type="checkbox" data-el="${k}.b" ${e.b ? 'checked' : ''}> жирный</label><label><input type="checkbox" data-el="${k}.i" ${e.i ? 'checked' : ''}> курсив</label><label><input type="checkbox" data-el="${k}.u" ${e.u ? 'checked' : ''}> подчёрк.</label>
      <label>размер <input type="range" min="60" max="200" step="5" value="${e.sz || 100}" data-el="${k}.sz"> ${e.sz || 100}%</label><button class="btn sec" data-elreset="${k}">Сброс</button></div>`}).join('')}</div>`;
}
function applyStyle() {
  const st = STYLES.find(s => s.id === S.set.theme) || STYLES[0]; const r = document.documentElement.style;
  for (const k of ['bg', 'bg2', 'bg3', 'ink', 'ink2', 'ink3', 'line', 'acc', 'acc2', 'jesus', 'panel']) r.setProperty('--' + k, st[k]);
  r.setProperty('--fs', S.set.fs + 'px'); r.setProperty('--lh', S.set.lh); r.setProperty('--ff', `"${S.set.font}", Georgia, serif`);
  r.setProperty('--tb', st.tb || (st.dark ? '#1c1c1c' : '#3a3a3a')); r.setProperty('--vn', st.vn || st.acc); r.setProperty('--head', st.head || st.ink); r.setProperty('--nt', st.nt || st.ink3); r.setProperty('--xm', st.xm || st.vn || st.acc);
  const C = S.set.col || {}; for (const [k, v] of Object.entries({bg: 'bg', ink: 'ink', vn: 'vn', head: 'head', jesus: 'jesus', sel: 'acc2', nt: 'nt', tb: 'tb'})) if (C[k]) r.setProperty('--' + v, C[k]);
  elCss(!!st.dark);
  r.colorScheme = st.dark ? 'dark' : 'light'; document.documentElement.dataset.dark = st.dark ? 1 : '';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', C.tb || st.tb || (st.dark ? '#1c1c1c' : '#3a3a3a'));
}

/* ---------------- рендер ---------------- */
function render() {
  if (S.seeding) return;
  applyStyle();
  if (!S.win || !S.win.length) {S.win = defWins(); saveWin()}
  S.win = S.win.filter(w => w.t !== 'bible' || S.mods.get(w.m) || (w.m = bibles()[0]?.id));
  if(bibles().length&&!S.win.some(w=>w.t==='bible'))S.win.unshift(...defWins());
  const primary=S.win.findIndex(w=>w.t==='bible');
  if(primary>0)S.win.unshift(...S.win.splice(primary,1));
  S.main = S.win.find(w => w.t === 'bible')?.m || bibles()[0]?.id || '';
  renderWs(); renderTb(); renderBar(); renderPanel();
}

/* ---------------- Содержимое окон ---------------- */

async function renderWin(w, i) {
  const el = document.querySelector(`.win[data-w="${w.id}"]`); if (!el) return;
  const body = el.querySelector('.wb'); const sel = S.sel;
  if(w.t!=='bible'){
    const ref=sel?refStr(sel.b,sel.c,sel.v):'';
    if(body.dataset.ref!==ref){body.scrollTop=0; body.dataset.ref=ref}
  }
  if(w.t==='bible'){
    const stamp=body._render=(body._render||0)+1;
    await renderBible(w,body,stamp);bindSync(body,w);
  }else if(w.t==='cm')await renderCm(body);else if(w.t==='dic')await renderDic(body);else renderNt(body);
}
const abbr = m => !m ? '—' : (m.id.replace(/\.(cm|dic|xr|sh)$/, '').length <= 7 ? m.id.replace(/\.(cm|dic|xr|sh)$/, '') : m.name.split(/\s+/).map(x => x[0]).join('').slice(0, 5).toUpperCase());

async function renderBible(w, body, stamp) {
  const {b, c} = winPos(w); const m = S.mods.get(w.m); if (!m) {body.innerHTML = ''; return}
  const key = `${w.m}|${b}|${c}|${w.il ? 1 : 0}|${S.set.showCmk}${S.set.poetry}${S.set.showPen}${S.set.strong}${S.set.morph}${S.set.vnl}${S.set.jred}${S.set.showCh}${S.set.showVn}${S.set.showSh}${S.set.showXr}${S.set.ital}${S.set.tapWord}${S.set.bcol}|${[...S.notes.values()].filter(n => n.b === b && n.c === c).map(n => n.t).join()}`;
  const sameCh = body.dataset.ch === `${w.m}|${b}|${c}`;
  if (body.dataset.key === key) {markSel(body);placeVerse(w,body,false);return}
  if (!m.present.includes(b)) {body.dataset.key = key; body.dataset.ch = ''; body.innerHTML = `<p class="muted pad">В модуле «${esc(m.name)}» нет книги «${esc(bkName(b))}».</p>`; return}
  const [rows, sh, n] = await Promise.all([chapter(w.m, b, c), subheads(b, c, w.m).catch(() => ({})), chapters(w.m, b)]);
  let words = null;
  if ((w.il || S.set.tapWord) && m.words) {const d = await db(w.m); words = {}; for (const r of q(d, 'SELECT verse,word,translit,strong,morph,gloss FROM words WHERE book_number=? AND chapter=? ORDER BY verse,pos', [b, c])) (words[r.verse] ||= []).push(r)}
  const cmk = S.set.showCmk !== false ? await cmVerses(b, c).catch(() => ({set: new Set(), ab: ''})) : {set: new Set(), ab: ''};
  let xc = {}; if (S.set.showXr) {try {for (const xm of ofType('xref')) {const d = await db(xm.id); for (const r of q(d, 'SELECT verse,COUNT(*) n FROM cross_references WHERE book=? AND chapter=? GROUP BY verse', [b, c])) xc[r.verse] = (xc[r.verse] || 0) + r.n}} catch {}}
  const cls = `txt ${S.set.showVn ? '' : 'nonum'} ${S.set.ital ? '' : 'noital'} ${m.rtl ? 'he' : ''} ${S.set.strong ? '' : 'hideS'} ${S.set.morph ? '' : 'hideM'} ${S.set.vnl ? 'vnl' : ''} ${S.set.jred ? '' : 'nored'}`;
  const vc = v => {const x = S.notes.get(nkey(b, c, v)); return `v${x?.text ? ' hasnote' : ''}${x?.bm ? ' bm' : ''}${x?.color ? ' hl' + x.color : ''}`};
  const html = `<div class="${cls}">${S.set.showCh ? `<h3 class="ct" style="${S.set.bcol ? '--bc:' + bcolor(b) : ''}">${esc(bkName(b, m))} ${c}</h3>` : ''}`
    + rows.map(r => `${S.set.showSh ? (sh[r.verse] || []).map(t => `<div class="sh">${esc(plain(t))}</div>`).join('') : ''}<span class="${vc(r.verse)}" data-v="${r.verse}"><span class="vn">${r.verse}</span>${w.il!==false && words && words[r.verse] ? `<span class="il">${words[r.verse].map(x => `<span class="iw" data-strong="${esc(x.strong)}"><b>${esc(x.word)}</b><i>${esc(x.gloss)}</i><small>${esc(x.strong)} ${esc(x.morph)}</small></span>`).join('')}</span>` : words && words[r.verse] && S.set.tapWord ? words[r.verse].map(x => `<span class="tw" data-strong="${esc(x.strong)}">${esc(x.word)}${S.set.strong ? `<sup class="tws">${esc(x.strong)}</sup>` : ''}</span>`).join(' ') : verseHtml(r.text)}${cmk.set.has(r.verse) ? `<sup class="cmk">${esc(cmk.ab || 'К')}</sup>` : ''}${xc[r.verse] ? ` <span class="xm" data-xr="${r.verse}">[⇅&#8201;${xc[r.verse]}]</span>` : ''}${S.set.showPen !== false ? `&#8288;<button class="pen" data-pen="${r.verse}" aria-label="Выделить стих"></button>` : ''}</span> `).join('')
    + `</div><div class="chnav"><button data-act="prev">${ic('left')} Назад</button><span class="muted">${c} / ${n}</span><button data-act="next">Дальше ${ic('right')}</button></div>`;
  if(stamp!==body._render)return; const st = body.scrollTop; body.innerHTML = html; body.dataset.key = key;
  prepareWords(body,w.m,b,c);if(!sameCh)body._anchor=null;
  body.scrollTop=sameCh?st:0;
  body.dataset.ch = `${w.m}|${b}|${c}`;
  placeVerse(w,body,!sameCh);
  markSel(body);
}
function placeVerse(w,body,fresh){
 const {b,c}=winPos(w), j=w.jump;
 delete w.jump;
 const a=w.anchor;
 if(j&&j.b===b&&j.c===c){
   const el=body.querySelector('[data-v="'+Number(j.v)+'"]');
   if(el)el.scrollIntoView({block:'center'});
   else {body.scrollTop=0;if(j.v)toast('В этом переводе нет стиха '+j.v)}
 }else if(fresh&&a&&a.b===b&&a.c===c){
   const el=body.querySelector('[data-v="'+Number(a.v)+'"]');
   if(el)body.scrollTop+=el.getBoundingClientRect().top-body.getBoundingClientRect().top-a.delta;
 }else if(fresh&&S.sel?.b===b&&S.sel.c===c&&(linked||w===S.win[0]))body.querySelector('[data-v="'+Number(S.sel.v)+'"]')?.scrollIntoView({block:'center'});
}
function markSel(root = document) {
  root.querySelectorAll('.v.sel').forEach(e => e.classList.remove('sel'));
  if (!S.sel) return;
  const els = root.classList?.contains('wb') ? [root.closest('.win')] : [...document.querySelectorAll('.win')];
  for (const el of els) {const w = S.win.find(x => x.id === el?.dataset.w); if (!w || w.t !== 'bible') continue; const P = winPos(w); if (S.sel.b === P.b && S.sel.c === P.c) el.querySelectorAll(`.v[data-v="${S.sel.v}"]`).forEach(e => e.classList.add('sel'))}
}

let cmSeq = 0;
async function renderCm(body) {
  const seq = ++cmSeq; const s = S.sel || {b: S.pos.b, c: S.pos.c, v: 1};
  if (!ofType('commentary').length) {body.innerHTML = `<div class="pad muted">Модулей комментариев пока нет. Добавьте файлы MyBible <b>.commentaries.SQLite3</b> или e-Sword <b>.cmtx</b> в разделе «Модули».<p><button class="btn sec" data-panel="mods">Модули</button></p></div>`; return}
  const cm = await comments(s.b, s.c, s.v); if (seq !== cmSeq) return; S._cm = cm;
  body.innerHTML = `<div class="pad">${!S.sel ? '<p class="muted">Нажмите на стих, чтобы увидеть комментарии к нему.</p>' : ''}${cm.length ? cm.map((x, i) => cmCard(x, i)).join('') : S.sel ? '<p class="muted">На этот стих в установленных комментариях ничего нет.</p>' : ''}</div>`;
  if (S.set.autoTr && S.set.gkey) body.querySelectorAll('[data-trc]').forEach(x => x.click());
}
function isEn(t) {const p = plain(t).slice(0, 300); return /[a-z]{4,}/i.test(p) && !/[а-яё]/i.test(p)}
const cmCard = (x, i) => `<div class="cm"><div class="cm-h"><span>${esc(x.mod.name)}</span><span class="grow">${esc(x.label)}</span>${isEn(x.r.text) ? `<button class="chip" data-trc="${i}">${ic('tr')} Перевести</button>` : ''}</div><div class="cm-b">${safeHtml(x.r.text)}</div></div>`;

let dicSeq = 0;
async function renderDic(body) {
  const seq = ++dicSeq; const s = S.sel;
  const o = s ? await origWords(s.b, s.c, s.v) : null;
  if(seq!==dicSeq)return;
  if(o?.w?.length&&!o.w.some(x=>x.strong===S.dic))S.dic=o.w.find(x=>x.strong)?.strong||S.dic;
  const lx = await lexicon(S.dic); if (seq !== dicSeq) return; S._lx = lx;
  const he = s && !isNT(s.b);
  body.innerHTML = `<div class="pad">${o ? `<div class="ow ${he ? 'he' : ''}">${o.w.map(x => `<button class="owb ${x.strong === S.dic ? 'on' : ''}" data-dicset="${esc(x.strong)}"><b>${esc(x.word)}</b><i>${esc(x.gloss)}</i></button>`).join('')}</div>` : ''}
    ${lx.length ? lx.map((x, i) => `<div class="cm"><div class="cm-h"><span>${esc(x.m.name)}</span><span class="grow"></span><button class="chip" data-trl="${i}">${ic('tr')} Перевести</button></div><div class="cm-b lx">${safeHtml(x.r.definition)}</div></div>`).join('') : `<p class="muted">Статьи ${esc(S.dic)} нет в установленных словарях.</p>`}
    ${o ? o.w.filter(x => x.strong === S.dic).map(x => `<p class="morph"><b>${esc(x.word)}</b> — ${esc(morph(x.morph, he))} <span class="muted">${esc(x.morph)}</span></p>`).join('') : ''}
    <button class="btn sec" data-conc="${esc(S.dic)}">${ic('search')} Все места употребления</button></div>`;
}
function bindNote(ta,b,c,v){
 if(!ta)return;
 const save=()=>{setNote(b,c,v,{text:ta.value});document.querySelectorAll('.win .v[data-v="'+v+'"]').forEach(e=>e.classList.toggle('hasnote',!!ta.value))};
 ta.oninput=save;
}
function renderNt(body) {
  const s = S.sel; const n = s ? S.notes.get(nkey(s.b, s.c, s.v)) || {} : null;
  const list = [...S.notes.values()].filter(x => x.text).sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 30);
  body.innerHTML = `<div class="pad">${s ? `<textarea class="note" data-note placeholder="Заметка к ${esc(refStr(s.b, s.c, s.v))}…">${esc(n.text || '')}</textarea>` : '<p class="muted">Нажмите на стих, чтобы написать к нему заметку.</p>'}
    <h4 class="sub">Последние заметки</h4>${list.map(x => `<div class="res" data-go="${x.b}:${x.c}:${x.v}"><b>${esc(refStr(x.b, x.c, x.v))}</b><div>${esc(x.text).slice(0, 200)}</div></div>`).join('') || '<p class="muted">Пока нет.</p>'}</div>`;
  if(s)bindNote(body.querySelector('[data-note]'),s.b,s.c,s.v);
}

/* нижняя панель действий выделенного стиха */
let verseActions='';
function renderBar() {
  paintStudy();
  const bar = $('#bar'); const s = S.sel;
  LS.set('lastSelection',s);
  if (!s) {bar.classList.remove('open'); return}
  const n = S.notes.get(nkey(s.b, s.c, s.v)) || {};
  verseActions = `<div class="bar-in"><b class="bref">${esc(refStr(s.b, s.c, s.v))}</b>
    <div class="dots">${[1, 2, 3, 4, 5].map(i => `<button class="dot hl${i} ${n.color === i ? 'on' : ''}" data-hl="${n.color === i ? 0 : i}" title="Подкраска ${i}"></button>`).join('')}</div>
    <button class="ab ${n.bm ? 'on' : ''}" data-act="bm" title="Закладка">${ic('bm')}<span>Закладка</span></button>
    <button class="ab" data-balloon="cm" title="Комментарии">${ic('chat')}<span>Коммент.</span></button>
    <button class="ab" data-balloon="or" title="Оригинал">${ic('dict')}<span>Оригинал</span></button>
    <button class="ab" data-balloon="xr" title="Ссылки">${ic('link')}<span>Ссылки</span></button>
    <button class="ab" data-balloon="tr" title="Сравнить переводы">${ic('cols')}<span>Сравнить</span></button>
    <button class="ab" data-balloon="nt" title="Заметка">${ic('note')}<span>Заметка</span></button>
    <button class="ab" data-balloon="ai" title="Спросить ИИ">${ic('spark')}<span>ИИ</span></button>
    <button class="ab" data-act="copyv" title="Копировать">${ic('copy')}<span>Копировать</span></button>
    <button class="hb" data-act="unsel" title="Снять выделение">${ic('x')}</button></div>`;
  bar.innerHTML=`<div class="bar-in"><button data-act="bm" class="ab ${n.bm?'on':''}" aria-label="Закладка">${ic('bm')}</button><button data-balloon="nt">Заметка</button><button data-act="copyv">Копия</button><button data-actions="1">Ещё</button><button data-act="unsel" aria-label="Снять выделение">${ic('x')}</button></div>`;
  bar.classList.add('open');
}

/* выноски (balloon) */
async function balloon(kind) {
  const s = S.sel; if (!s) return; S.bk = kind; const {b, c, v} = s;
  const title = {cm: 'Комментарии', or: 'Оригинал', xr: 'Перекрёстные ссылки', tr: 'Переводы', nt: 'Заметка', ai: 'ИИ (Gemini)'}[kind];
  const el = openSheet(`${title} · ${refStr(b, c, v)}`, '<span class="spin"></span>'); const box = el.querySelector('.sbody'); let h = '';
  if (kind === 'cm') {const cm = await comments(b, c, v); S._cm = cm; h = cm.length ? cm.map(cmCard).join('') : `<p class="muted">${ofType('commentary').length ? 'На этот стих комментариев нет.' : 'Комментариев пока нет: добавьте модули комментариев в разделе «Модули».'}</p>`}
  else if (kind === 'or') {const o = await origWords(b, c, v); const he = !isNT(b); h = !o ? `<p class="muted">Нет текста оригинала для этой книги.</p>${he && !S.mods.has('WLC') ? '<button class="btn" data-dl="WLC">Загрузить еврейский ВЗ (14 МБ)</button>' : ''}` : `<div class="ilb ${he ? 'he' : ''}">${o.w.map(w => `<span class="iw" data-strong="${esc(w.strong)}"><b>${esc(w.word)}</b><i>${esc(w.gloss)}</i><small>${esc(w.strong)}</small></span>`).join('')}</div>` + o.w.map(w => `<div class="wd" data-strong="${esc(w.strong)}"><span class="w ${he ? 'he' : ''}">${esc(w.word)}</span><span class="s">${esc(w.strong)}</span><span class="g">${esc(w.lemma ? w.lemma + ' — ' : '')}${esc(w.gloss)}</span><span class="t">${esc(w.translit)}</span><span class="m">${esc(morph(w.morph, he))} <span class="muted">${esc(w.morph)}</span></span></div>`).join('')}
  else if (kind === 'xr') {const xr = await xrefs(b, c, v); const rows = await Promise.all(xr.map(async x => ({x, t: (await verseText(S.main, x.book_to, x.chapter_to, x.verse_to_start, x.verse_to_end || x.verse_to_start).catch(() => [])).map(r => plain(r.text)).join(' ')}))); h = rows.map(({x, t}) => `<div class="xr" data-go="${x.book_to}:${x.chapter_to}:${x.verse_to_start}"><b>${esc(refStr(x.book_to, x.chapter_to, x.verse_to_start, x.verse_to_end))}</b><span>${esc(t.slice(0, 220))}${t.length > 220 ? '…' : ''}</span></div>`).join('') || '<p class="muted">Ссылок нет.</p>'}
  else if (kind === 'tr') {const rows = await Promise.all(bibles().filter(m => m.present?.includes(b)).map(async m => ({m, t: (await verseText(m.id, b, c, v).catch(() => []))[0]?.text}))); h = rows.filter(r => r.t).map(r => `<div class="tr-r"><small>${esc(r.m.name)}</small><div class="${r.m.rtl ? 'he' : ''}">${verseHtml(r.t)}</div></div>`).join('')}
  else if (kind === 'nt') {const n = S.notes.get(nkey(b, c, v)) || {}; h = `<textarea class="note" data-note2 placeholder="Мысли, наблюдения, план проповеди…">${esc(n.text || '')}</textarea><p class="muted">${S.user ? 'Сохраняется сама и синхронизируется.' : 'Сохраняется на этом устройстве. Для синхронизации: главное меню → Облачная синхронизация.'}</p>`}
  else if (kind === 'ai') {h = aiHtml()}
  if (S.bk !== kind || !box.isConnected) return;
  box.innerHTML = h;
const ta=box.querySelector('[data-note2]');if(ta){bindNote(ta,b,c,v);ta.focus()}
  if (kind === 'cm' && S.set.autoTr && S.set.gkey) box.querySelectorAll('[data-trc]').forEach(x => x.click());
}
function aiHtml() {
  const s = S.sel; const hist = S.ai[nkey(s.b, s.c, s.v)] || [];
  return `<div class="ai" id="aiBox">${hist.map(m => m.r === 'u' ? `<div class="q">${esc(m.t)}</div>` : m.r === 'e' ? `<div class="err">${esc(m.t)}</div>` : `<div class="a">${md(m.t)}</div>`).join('') || `<p class="muted">ИИ видит этот стих в ваших переводах, контекст главы и слова оригинала со Стронгом.</p><div class="chips">${['Экзегетический разбор', 'Исторический контекст', 'Ключевые слова оригинала', 'Мысли для проповеди'].map(t => `<button class="chip" data-aiq="${t}">${t}</button>`).join('')}</div>`}</div>
    <form class="ai-in" id="aiForm"><input id="aiIn" placeholder="${S.set.gkey ? 'Вопрос о стихе…' : 'Сначала добавьте ключ Gemini: меню → ИИ'}" autocomplete="off"><button class="btn" ${S.set.gkey ? '' : 'disabled'}>${ic('spark')}</button></form>`;
}
function openSheet(title, body, wide) {
  closeSheet(); const o = document.createElement('div'); o.className = 'sheet-ov'; o.id = 'sheet';
  o.innerHTML = `<div class="sheet ${wide ? 'wide' : ''}" role="dialog" aria-label="${esc(title)}"><div class="grip"></div><div class="sh-h"><h3>${esc(title)}</h3><button class="hb" data-act="sclose">${ic('x')}</button></div><div class="sbody">${body}</div></div>`;
  o.addEventListener('click', e => {if (e.target === o) closeSheet()}); document.body.appendChild(o);
  let y0 = null; o.querySelector('.sheet').addEventListener('touchstart', e => {if (e.target.closest('.grip,.sh-h')) y0 = e.touches[0].clientY}, {passive: true}); o.addEventListener('touchend', e => {if (y0 != null && e.changedTouches[0].clientY - y0 > 70) closeSheet(); y0 = null});
  return o;
}
const closeSheet = () => {$('#sheet')?.remove(); S.bk = null};

/* ---------------- экраны главного меню (панели) ---------------- */
const MENU = [['mods', 'Модули', 'mods'], ['search', 'Поиск в Библии', 'search'], ['notes', 'Аннотации и заметки', 'note'], ['open', 'Открыть окно', 'plus'], ['layout', 'Расположение окон', 'grid'], ['styles', 'Стили оформления', 'style'], ['sync', 'Облачная синхронизация', 'cloud'], ['ai', 'ИИ (Gemini)', 'spark'], ['data', 'Экспорт и импорт данных', 'data'], ['about', 'О программе', 'info']];
function renderPanel() {
  const p = $('#panel');
  if (!S.panel) {p.className = ''; p.innerHTML = ''; return}
  if (S.panel === 'menu') {
    p.className = 'drawer'; p.innerHTML = `<div class="dr"><div class="dr-h"><svg class="logo" viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="var(--acc)"/><path d="M10 12c4-1.6 7.3-1 10 1.4 2.7-2.4 6-3 10-1.4v16c-4-1.6-7.3-1-10 1.4-2.7-2.4-6-3-10-1.4z" fill="var(--bg)"/></svg><div><b>Слово</b><span>${esc(S.user ? S.user.email : 'Библия для изучения')}</span></div></div>
      ${MENU.map(([k, l, i]) => `<button class="mi" data-panel="${k}">${ic(i)}<span>${l}</span></button>`).join('')}
      <div class="dr-f"><div class="seg">${STYLES.slice(0, 1).concat(STYLES.filter(s => s.id === 'sepia' || s.id === 'dark')).map(s => `<button class="${S.set.theme === s.id ? 'on' : ''}" data-theme-set="${s.id}">${s.name}</button>`).join('')}</div></div></div>`;
    return;
  }
  p.className = 'screen';
  const T = {rec: 'Диктофон', settings: 'Настройки', show: 'Показать', mods: 'Модули', search: 'Поиск в Библии', notes: 'Аннотации и заметки', open: 'Открыть окно', layout: 'Расположение окон', styles: 'Стили оформления', sync: 'Облачная синхронизация', ai: 'ИИ (Gemini)', data: 'Экспорт и импорт данных', about: 'О программе'};
  p.innerHTML = `<div class="sc-h"><button class="hb" data-act="pback">${ic('back')}</button><h2>${T[S.panel]}</h2><span class="grow"></span><span id="sync" class="muted">${esc(S.sync || '')}</span></div><div class="sc-b" id="scb"></div>`;
  const B = $('#scb');
  ({rec: pRec, settings: pSettings, show: pShow, mods: pMods, search: pSearch, notes: pNotes, open: pOpen, layout: pLayout, styles: pStyles, sync: pSync, ai: pAi, data: pData, about: pAbout})[S.panel](B);
}


/* ---------------- диктофон для проповедей ---------------- */
const R = {on: false, paused: false, chunks: [], t0: 0, acc: 0, mr: null, stream: null, timer: 0, lock: null};
const recs = () => LS.get('recs', []);
const fmtT = s => {s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s % 60).padStart(2, '0')};
const recSec = () => (R.acc + (R.on && !R.paused ? (Date.now() - R.t0) / 1000 : 0));
function recItem(r) {
  return `<div class="ritem" data-rid="${r.id}"><div class="rt"><b>${esc(r.title)}</b><span>${new Date(r.t).toLocaleString('ru-RU', {day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit'})} · ${fmtT(r.dur)} · ${fmtMB(r.size)}${r.ref ? ' · ' + esc(r.ref) : ''}</span></div><div class="rbt"><button data-rec="play:${r.id}">Слушать</button><button data-rec="dl:${r.id}">Скачать</button><button data-rec="ren:${r.id}">Имя</button><button data-rec="del:${r.id}">Удалить</button></div><div class="rpl"></div></div>`;
}
function pRec(B) {
  const list = recs();
  B.innerHTML = `<div class="rec"><div class="rbig"><div id="recT" class="${R.on ? 'on' : ''}">${fmtT(recSec())}</div>
    <div class="rctl"><button class="rbtn ${R.on ? 'on' : ''}" data-rec="toggle" aria-label="${R.on ? 'Остановить и сохранить' : 'Начать запись'}">${R.on ? '<i class="sq"></i>' : '<i class="ci"></i>'}</button>${R.on ? `<button class="rps" data-rec="pause">${R.paused ? 'Продолжить' : 'Пауза'}</button>` : ''}</div>
    <input id="recTitle" placeholder="Название, например «Проповедь: Ин 1»" autocomplete="off" value="${esc(R.title || '')}">
    <p class="muted">${R.on ? (R.paused ? 'Пауза. Нажмите «Продолжить».' : 'Идёт запись. Экран можно не гасить: приложение просит телефон не засыпать.') : 'Нажмите красную кнопку. Запись сохранится на этом устройстве и привяжется к текущему месту чтения.'}</p></div>
    <h4 class="shd">Записи (${list.length})</h4>${list.length ? list.map(recItem).join('') : '<p class="pad muted">Пока нет записей.</p>'}</div>`;
  $('#recTitle')?.addEventListener('input', e => {R.title = e.target.value});
  clearInterval(R.timer); if (R.on) R.timer = setInterval(() => {const el = $('#recT'); if (el) el.textContent = fmtT(recSec()); else clearInterval(R.timer)}, 500);
}
async function recStart() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {toast('Этот браузер не умеет записывать звук', 5000); return}
  try {R.stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: true}})} catch (e) {toast('Нет доступа к микрофону. Разрешите его в настройках браузера. Внутри Claude он закрыт: откройте версию на GitHub Pages.', 7000); return}
  const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported?.(t)) || '';
  R.mr = new MediaRecorder(R.stream, mime ? {mimeType: mime, audioBitsPerSecond: 64000} : {audioBitsPerSecond: 64000}); R.chunks = []; R.acc = 0; R.t0 = Date.now(); R.on = true; R.paused = false; R.ref = refStr(S.pos.b, S.pos.c, S.sel?.v);
  R.mr.ondataavailable = e => {if (e.data.size) R.chunks.push(e.data)};
  R.mr.onstop = recSave; R.mr.start(5000);
  try {R.lock = await navigator.wakeLock?.request('screen')} catch {}
  renderPanel(); renderTb();
}
async function recSave() {
  const dur = recSec(); const mime = R.mr.mimeType || R.chunks[0]?.type || 'audio/webm'; const blob = new Blob(R.chunks, {type: mime});
  R.stream?.getTracks().forEach(t => t.stop()); try {R.lock?.release()} catch {} clearInterval(R.timer);
  const id = uid() + Date.now().toString(36); const d = new Date();
  const title = (R.title || '').trim() || 'Проповедь ' + d.toLocaleDateString('ru-RU', {day: '2-digit', month: '2-digit'}) + ' ' + d.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'});
  await idb.set('kv', 'rec:' + id, blob);
  LS.set('recs', [{id, title, t: Date.now(), dur, ref: R.ref, mime, size: blob.size}, ...recs()]);
  Object.assign(R, {on: false, paused: false, chunks: [], acc: 0, title: '', mr: null, stream: null, lock: null});
  toast('Запись сохранена'); if (S.panel === 'rec') renderPanel(); renderTb();
}
async function recAct(a) {
  const [k, id] = a.split(':');
  if (k === 'toggle') {if (R.on) {R.acc = recSec(); R.mr.stop()} else recStart(); return}
  if (k === 'pause') {if (R.paused) {R.mr.resume(); R.t0 = Date.now(); R.paused = false} else {R.mr.pause(); R.acc = recSec(); R.paused = true} renderPanel(); return}
  const r = recs().find(x => x.id === id); if (!r) return;
  const blob = await idb.get('kv', 'rec:' + id); const ext = /mp4|aac/.test(r.mime) ? 'm4a' : /ogg/.test(r.mime) ? 'ogg' : 'webm';
  if (k === 'play') {const box = document.querySelector(`[data-rid="${id}"] .rpl`); if (!blob) {toast('Файл записи не найден'); return} if (box.firstChild) {box.firstChild.pause(); box.innerHTML = ''; return} const au = document.createElement('audio'); au.controls = true; au.autoplay = true; au.src = URL.createObjectURL(blob); box.appendChild(au)}
  if (k === 'dl') {if (!blob) {toast('Файл записи не найден'); return} const a2 = document.createElement('a'); a2.href = URL.createObjectURL(blob); a2.download = r.title.replace(/[^\p{L}\p{N} ._-]/gu, '') + '.' + ext; document.body.appendChild(a2); a2.click(); setTimeout(() => {URL.revokeObjectURL(a2.href); a2.remove()}, 4000)}
  if (k === 'ren') {const n = prompt('Название записи', r.title); if (n && n.trim()) {LS.set('recs', recs().map(x => x.id === id ? {...x, title: n.trim()} : x)); renderPanel()}}
  if (k === 'del') {if (confirm('Удалить запись «' + r.title + '» насовсем?')) {await idb.del('kv', 'rec:' + id); LS.set('recs', recs().filter(x => x.id !== id)); renderPanel()}}
}
/* ---------------- Настройки: гибкие, с поиском и звёздочками ---------------- */
const COLS = [['bg', 'Цвет фона', 'win'], ['ink', 'Цвет текста', 'fsz'], ['vn', 'Цвет номеров стихов', 'hash'], ['head', 'Цвет заголовков', 'head'], ['jesus', 'Цвет слов Иисуса', 'quote']];
const SHOW = [['showCh', 'Название главы', 'head'], ['showVn', 'Номера стихов', 'hash'], ['vnl', 'Каждый стих с новой строки', 'para'], ['poetry', 'Строки стихов с отступом', 'sub'], ['showSh', 'Подзаголовки', 'sub'], ['jred', 'Слова Иисуса цветом', 'quote'], ['ital', 'Добавленные слова курсивом', 'ital'], ['strong', 'Номера Стронга', 'strongn'], ['morph', 'Морфология', 'morph'], ['showXr', 'Число перекрёстных ссылок в конце стиха', 'xref', '[⇅ 25]'], ['showCmk', 'Метки комментариев', 'cmk'], ['showPen', 'Карандашик у каждого стиха', 'pen'], ['bcol', 'Цвета групп книг', 'style']];
const SETSEC = [
  ['Вид', [{t: 'btn', id: 'th', l: 'Тема оформления', i: 'style', panel: 'styles'}, {t: 'font', id: 'ff', l: 'Шрифт', i: 'fsz'}, {t: 'range', id: 'fs', k: 'fs', min: 13, max: 38, step: 1, l: 'Размер текста', i: 'fsz'}, {t: 'range', id: 'lh', k: 'lh', min: 1.2, max: 2.2, step: .05, l: 'Межстрочный интервал', i: 'para'}, ...COLS.map(([k, l, i]) => ({t: 'color', id: 'c_' + k, k, l, i})), {t: 'btn', id: 'cr', l: 'Сбросить мои цвета', i: 'sync', act: 'colreset'}]],
  ['В тексте', SHOW.map(([k, l, i, h]) => ({t: 'check', id: k, k, l, i, h}))],
  ['Оригинал', [{t: 'check', id: 'tapWord', k: 'tapWord', i: 'tap', l: 'Показывать слова из модуля с разметкой'}, {t: 'check', id: 'dicAuto', k: 'dicAuto', i: 'dict', l: 'Открывать окно словаря само'}]],
  ['Окна', [{t: 'btn', id: 'bl', l: 'Расположение окон', i: 'win', panel: 'layout'}, {t: 'btn', id: 'bo', l: 'Открыть окно', i: 'plus', panel: 'open'}, {t: 'btn', id: 'bm', l: 'Модули', i: 'data', panel: 'mods'}]],
  ['Ещё', [{t: 'btn', id: 'br', l: 'Диктофон', i: 'mic2', panel: 'rec'}, {t: 'btn', id: 'ba', l: 'Gemini: ключ и перевод', i: 'ai2', panel: 'ai'}, {t: 'btn', id: 'bs', l: 'Синхронизация заметок', i: 'cloud', panel: 'sync'}, {t: 'btn', id: 'bn', l: 'Заметки и закладки', i: 'note', panel: 'notes'}, {t: 'btn', id: 'bd', l: 'Экспорт и импорт', i: 'data', panel: 'data'}]],
];
const swatch = k => {const m = {bg: '--bg', ink: '--ink', vn: '--vn', head: '--head', jesus: '--jesus', sel: '--acc2', nt: '--nt', tb: '--tb'}[k]; const v = (S.set.col || {})[k] || getComputedStyle(document.documentElement).getPropertyValue(m).trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : (/^#[0-9a-f]{3}$/i.test(v) ? '#' + [...v.slice(1)].map(c => c + c).join('') : (k === 'sel' ? '#e6d9a0' : '#888888'))};
const setRow = d => {
  const si = `<i class="si">${ic(d.i || 'check')}</i>`;
  if (d.t === 'check') return `<div class="srow" data-sid="${d.id}">${si}<span>${d.l}${d.h ? `<small>${d.h}</small>` : ''}</span><button class="sw ${S.set[d.k] ? 'on' : ''}" data-stg="${d.k}" role="switch" aria-checked="${!!S.set[d.k]}" aria-label="${esc(d.l)}"><i></i></button></div>`;
  if (d.t === 'color') return `<div class="srow" data-sid="${d.id}">${si}<span>${d.l}${(S.set.col || {})[d.k] ? '<small>свой цвет</small>' : ''}</span><input type="color" class="clr" data-col="${d.k}" value="${swatch(d.k)}"></div>`;
  if (d.t === 'range') return `<div class="srow col" data-sid="${d.id}"><div class="rr">${si}<span>${d.l}</span><b id="rv_${d.k}">${S.set[d.k]}</b></div><input type="range" data-rng="${d.k}" min="${d.min}" max="${d.max}" step="${d.step}" value="${S.set[d.k]}"></div>`;
  if (d.t === 'font') return `<div class="srow col" data-sid="${d.id}"><div class="rr">${si}<span>${d.l}</span></div><div class="seg wrap">${FONTS.map(([f, l]) => `<button data-font="${f}" class="${S.set.font === f ? 'on' : ''}" style="font-family:'${f}'">${l}</button>`).join('')}</div></div>`;
  return `<button class="srow go" data-sid="${d.id}" ${d.panel ? `data-panel="${d.panel}"` : `data-act="${d.act}"`}>${si}<span>${d.l}</span><i class="chv">${ic('right')}</i></button>`;
};
function pSettings(B, only) {
  const secs = only ? SETSEC.filter(s => only.includes(s[0])) : SETSEC;
  B.innerHTML = `<div class="sbar">${ic('gear')}<b>${only ? 'Показывать' : 'Настройки'}</b></div><div class="sfind"><input id="setq" type="search" placeholder="Найти настройку" autocomplete="off"></div><div class="sbody2">${secs.map(([n, ds]) => `<h4 class="shd">${n}</h4>${ds.map(setRow).join('')}`).join('')}</div>`;
}
const pShow = B => pSettings(B, ['В тексте']);
function pOpen(B) {B.innerHTML = `<div class="lst">${Object.entries(WT).map(([t, l]) => `<button class="mi big" data-addwin="${t}">${ic(WICON[t])}<span><b>${l}</b><small>${{bible: 'Ещё один перевод рядом, синхронно', cm: 'Комментарии к выбранному стиху', dic: 'Лексикон Стронга и слова оригинала', nt: 'Заметка к выбранному стиху'}[t]}</small></span></button>`).join('')}</div>`}
function pLayout(B) {
  const L = lay(); const k = portrait() ? 'layP' : 'layL';
  B.innerHTML = `<div class="lst"><p class="muted">Настройки для ${portrait() ? 'книжной' : 'альбомной'} ориентации экрана.</p>
    <div class="row"><div class="grow"><b>Расположение</b></div><div class="seg"><button data-lay="${k}:mode:row" class="${L.mode === 'row' ? 'on' : ''}">Рядом</button><button data-lay="${k}:mode:col" class="${L.mode === 'col' ? 'on' : ''}">Друг под другом</button></div></div>
    <div class="row"><div class="grow"><b>${L.mode === 'row' ? 'Окон в ряду' : 'Окон в столбце'}</b></div><div class="seg">${[1, 2, 3, 4].map(n => `<button data-lay="${k}:per:${n}" class="${L.per === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    <h4 class="sub">Окна</h4>${S.win.map((w, i) => `<div class="row"><span class="wico">${ic(WICON[w.t])}</span><div class="grow"><b>${WT[w.t]}</b><span>${w.t === 'bible' ? esc(S.mods.get(w.m)?.name || '') : ''}</span></div><button class="hb" data-wup="${i}" ${i ? '' : 'disabled'} title="Поменять с предыдущим">${ic('up')}</button><button class="hb" data-wclose="${w.id}" title="Закрыть">${ic('trash')}</button></div>`).join('')}
    <p><button class="btn sec" data-panel="open">${ic('plus')} Открыть окно</button> <button class="btn sec" data-act="wreset">Как было по умолчанию</button></p></div>`;
}
function pStyles(B) {
  B.innerHTML = `<div class="lst"><div class="stg">${STYLES.map(s => `<button class="stc ${S.set.theme === s.id ? 'on' : ''}" data-theme-set="${s.id}" style="background:${s.bg};color:${s.ink};border-color:${S.set.theme === s.id ? s.acc : s.line}"><span class="stp" style="background:${s.panel};border-color:${s.line}"><i style="background:${s.acc}"></i><i style="background:${s.line}"></i></span><span class="stt" style="font-family:${S.set.font}"><sup style="color:${s.acc}">16</sup>Ибо так возлюбил Бог мир, <span style="color:${s.jesus}">что отдал Сына</span></span><b>${s.name}</b></button>`).join('')}</div>
    <h4 class="sub">Текст Библии</h4>
    <div class="row"><div class="grow"><b>Шрифт</b></div><div class="seg wrap">${FONTS.map(([f, l]) => `<button data-font="${f}" class="${S.set.font === f ? 'on' : ''}" style="font-family:'${f}'">${l}</button>`).join('')}</div></div>
    <div class="row"><div class="grow"><b>Размер текста</b><span>${S.set.fs}px</span></div><div class="seg"><button data-fs="-1">A−</button><button data-fs="1">A+</button></div></div>
    <div class="row"><div class="grow"><b>Межстрочный интервал</b><span>${S.set.lh}</span></div><div class="seg">${[1.45, 1.6, 1.75, 1.9].map(v => `<button data-lh="${v}" class="${S.set.lh === v ? 'on' : ''}">${v}</button>`).join('')}</div></div>
    ${[['vnl', 'Каждый стих с новой строки', 'Как в MyBible: стихи столбиком'], ['jred', 'Слова Иисуса красным', ''], ['bcol', 'Цвета групп книг', 'Пятикнижие, Евангелия, Послания и т. д.'], ['strong', 'Номера Стронга в тексте', 'Если они есть в модуле'], ['morph', 'Морфология в тексте', 'Коды разбора после слов']].map(([k, l, d]) => `<div class="row"><div class="grow"><b>${l}</b>${d ? `<span>${d}</span>` : ''}</div><button class="sw ${S.set[k] ? 'on' : ''}" data-tg="${k}" role="switch" aria-checked="${!!S.set[k]}"><i></i></button></div>`).join('')}</div>`;
  B.insertAdjacentHTML('beforeend', `<div class="lst">${pEls()}</div>`);
}
function pSync(B) {
  const u = S.user; const inClaude = /claude\.ai|claudeusercontent/.test(location.host + document.referrer);
  B.innerHTML = `<div class="lst">
    <div class="row">${ic('user', 'width=22 height=22')}<div class="grow"><b>${u ? esc(u.displayName || u.email) : 'Не подключено'}</b><span>${u ? esc(u.email) + ' · ' + esc(S.sync || '') : 'Вход через Google включает синхронизацию заметок, закладок и выделений.'}</span></div>${u ? '<button class="btn sec" data-act="out">Отключить</button>' : '<button class="btn" data-act="in">Войти через Google</button>'}</div>
    <h4 class="sub">Направление синхронизации на этом устройстве</h4>
    <div class="seg wrap">${[['both', 'Двусторонняя'], ['up', 'Только выгрузка'], ['down', 'Только загрузка']].map(([k, l]) => `<button data-sdir="${k}" class="${S.set.syncDir === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <p class="muted">Двусторонняя — изменения отправляются и принимаются. «Только выгрузка» экономит батарею: это устройство лишь отправляет. «Только загрузка» — лишь принимает.</p>
    ${inClaude ? '<p class="warn">Внутри Claude вход в Google заблокирован. Синхронизация работает в установленной версии приложения.</p>' : ''}</div>`;
}
function pAi(B) {
  B.innerHTML = `<div class="lst"><div class="row"><div class="grow"><b>Ключ Gemini API</b><span>${S.set.gFrom === 'gradinarian' && S.set.gkey ? 'Взят из Gradinarian. ' : ''}Бесплатный ключ: <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> → Create API key.</span></div><input type="password" id="gkey" value="${esc(S.set.gkey)}" placeholder="AIza…" autocomplete="off"></div>
    <div class="row"><div class="grow"><b>Модель</b></div><div class="seg">${[['gemini-flash-latest', 'Flash'], ['gemini-flash-lite-latest', 'Lite'], ['gemini-pro-latest', 'Pro']].map(([k, l]) => `<button data-gm="${k}" class="${S.set.gmodel === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <div class="row"><div class="grow"><b>Сразу переводить английские комментарии</b><span>Перевод сохраняется, второй раз лимит не тратится</span></div><button class="sw ${S.set.autoTr ? 'on' : ''}" data-tg="autoTr"><i></i></button></div></div>`;
  $('#gkey').addEventListener('change', e => {S.set.gkey = e.target.value.trim(); S.set.gFrom = ''; saveSet(); toast('Ключ сохранён')});
}
function pData(B) {
  B.innerHTML = `<div class="lst"><p class="muted">Заметки, закладки, подкраска, окна и настройки одним файлом. Включены рабочие пространства и привязки. Файлы книг, их внутренние пометки и модули сохраняются отдельно. При импорте приоритет у более новых заметок.</p>
    <p><button class="btn" data-act="exp">${ic('data')} Экспорт данных</button> <label class="btn sec">Импорт данных<input type="file" id="impData" accept=".json" hidden></label></p><div id="expOut"></div></div>`;
  B.insertAdjacentHTML('beforeend','<div class="lst"><h3>Локальная копия заметок</h3><p>Сохраняется на этом устройстве раз в день при изменении заметок. Хранятся три последние даты. Для переноса на другое устройство используйте экспорт.</p><div id="snapList"></div></div>');
  idb.get('kv','noteSnaps').then(items=>{
   const list=B.querySelector('#snapList');if(!list)return;
   list.textContent=items?.length?'':'Копий пока нет';
   for(const snap of items||[]){
    const button=document.createElement('button');button.className='btn sec';button.textContent='Выгрузить · '+new Date(snap.t).toLocaleDateString('ru')+' · '+snap.notes.length;
    button.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'slovo',notes:snap.notes})],{type:'application/json'}));a.download='Slovo-'+snap.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
    list.append(button)
   }
  }).catch(()=>{});
  $('#impData').addEventListener('change',async e=>{
   try{
    const j=JSON.parse(await e.target.files[0].text());
    const validPos=p=>p&&Number.isInteger(p.b)&&Number.isInteger(p.c)&&p.b>0&&p.c>0;
    const validWins=win=>Array.isArray(win)&&win.every(w=>w&&/^[a-z0-9_-]+$/i.test(w.id)&&['bible','nt','dic','cm'].includes(w.t)&&(!w.pos||validPos(w.pos)));
    if(j.app!=='slovo'||!Array.isArray(j.notes)||!j.notes.every(([k,v])=>validPos(v)&&Number.isInteger(v.v)&&nkey(v.b,v.c,v.v)===k&&typeof v.text==='string'))throw Error('Неверный формат заметок');
    for(const w of [j.win,j.readWin,j.studyWin])if(w&&!validWins(w))throw Error('Некорректные окна');
    if(j.layouts&&!j.layouts.every(a=>validPos(a.pos)&&validWins(a.win)&&a.win.length&&typeof a.name==='string'&&Object.hasOwn(studyTabs,a.studyTab)))throw Error('Некорректное пространство');
    const next=new Map(S.notes),changed=[];
    for(const [k,n] of j.notes)if(!next.has(k)||(n.t||0)>(next.get(k).t||0)){next.set(k,n);changed.push(k)}
    snapshotNotes();
    if(!LS.set('notes',[...next]))return;
    S.notes=next;for(const k of changed)push(k);
    if(j.set)for(const k of Object.keys(S.set))if(!['gkey','gFrom','syncDir','el'].includes(k)&&typeof j.set[k]===typeof S.set[k]&&typeof j.set[k]!=='object')S.set[k]=j.set[k];
    if(j.layouts)LS.set('layouts',j.layouts);
    if(Array.isArray(j.verseBooks))LS.set('verseBooks',j.verseBooks.filter(x=>x&&typeof x.k==='string'&&Number.isInteger(x.s)&&typeof x.id==='string'));
    if(j.readWin)LS.set('win',j.readWin);
    if(j.studyWin)LS.set('studyWin',j.studyWin);
    if(validPos(j.pos)){S.pos=j.pos;LS.set('pos',S.pos);S.sel=null}
    if(j.win?.length){
      studying=j.mode==='study';LS.set('mode',studying?'study':'read');S.win=j.win;
      linked=j.linked!==false;LS.set('linked',linked);activePane=j.activePane||'';LS.set(paneKey(),activePane);
      LS.set('split-x',+j.x||50);LS.set('split-y',+j.y||50);
    }
    saveSet();saveWin();render();toast('Обновлено заметок: '+changed.length);
   }catch(err){toast('Файл не подошёл: '+err.message)}
  });
}
function pAbout(B) {B.innerHTML = `<div class="lst"><h3 class="ct">Слово ${VER}</h3><p>Читалка для изучения Библии: окна переводов, оригинал со Стронгом и подстрочником, комментарии, словари, ссылки, заметки, ИИ.</p><p><b>Возможности</b> Импорт текстов BibleWorks (TXT, «Gen 1:1 текст») и Westminster 4.16 в «Модули». Поиск как в BibleWorks: <code>.вера дела</code>, <code>/вера дела</code>, <code>’в начале</code>, маски <code>*</code> и <code>?</code>, ссылки <code>Быт 1:1–3</code>, морфология <code>G26@N-*</code>. Подсказка по синтаксису — в окне поиска.</p><p class="muted">Разметка синтаксиса и варианты текста загружаются в формате JSON. Открывает модули MyBible (.SQLite3, .zip), e-Sword (.bblx, .cmtx, .dctx), Zefania XML, OSIS, BibleQuote (.zip), USFM.</p><p class="muted">Встроенные данные: Синодальный перевод и KJV — общественное достояние; греческий и еврейский текст, лексиконы — STEPBible.org (CC BY 4.0); перекрёстные ссылки — OpenBible.info (CC BY).</p></div>`}
function pNotes(B) {
  const list = [...S.notes.values()].filter(n => n.text || n.bm || n.color || n.fragments?.length); const f = S.nf || 'all';
  const sh = list.filter(n => f === 'all' || (f === 'bm' && n.bm) || (f === 'nt' && n.text) || (f === 'hl' && (n.color||n.fragments?.length))).sort((a, b) => S.nsort === 'bible' ? a.b - b.b || a.c - b.c || a.v - b.v : (b.t || 0) - (a.t || 0));
  B.innerHTML = `<div class="lst"><div class="seg wrap">${[['all', 'Все'], ['bm', 'Закладки'], ['nt', 'Заметки'], ['hl', 'Подкраска']].map(([k, l]) => `<button data-nf="${k}" class="${f === k ? 'on' : ''}">${l}</button>`).join('')}</div> <div class="seg"><button data-nsort="time" class="${S.nsort !== 'bible' ? 'on' : ''}">Сначала новые</button><button data-nsort="bible" class="${S.nsort === 'bible' ? 'on' : ''}">По порядку Библии</button></div>
    <div style="margin-top:10px">${sh.map(n => `<div class="res" data-go="${n.b}:${n.c}:${n.v}"><b>${esc(refStr(n.b, n.c, n.v))}</b> ${n.bm ? '<span class="tag">закладка</span>' : ''} ${n.color ? `<span class="dot hl${n.color} mini"></span>` : ''}<div>${esc(n.text || '').replace(/\n/g, '<br>')}</div></div>`).join('') || '<p class="muted">Пусто. Нажмите на стих при чтении, чтобы поставить закладку, подкрасить или написать заметку.</p>'}</div></div>`;
}
const SCOPES = [['cur', 'Текущая книга', '#6de38d'], ['all', 'Вся Библия'], ['ot', 'Ветхий Завет'], ['pent', 'Пятикнижие Моисея', '#bdb6f2'], ['hist', 'Исторические книги', '#f6c79b'], ['poet', 'Поэтические книги', '#6de38d'], ['prophets', 'Пророки'], ['major', 'Большие пророки', '#f595b4'], ['minor', 'Малые пророки', '#f5ef8a'], ['nt', 'Новый Завет'], ['gospels', 'Евангелия', '#ff6a00'], ['acts', 'Деяния', '#1fe6ef'], ['epist', 'Послания'], ['paul', 'Послания Павла', '#f2f200'], ['general', 'Соборные послания', '#18e019'], ['rev', 'Откровение', '#ff7070']];
function pSearch(B) {
  const s = S.srch ||= {q: '', id: S.main, scope: 'all', res: null}; const sc = SCOPES.find(x => x[0] === (s.scope === 'bk' ? 'cur' : s.scope)) || SCOPES[1]; const tap = S.set.srTap || 'go';
  B.innerHTML = `<div class="swh"><form class="swr" id="sForm"><button type="button" class="swb" data-act="pclose" aria-label="Назад">${ic('left')}</button><input id="sIn" value="${esc(s.q)}" placeholder="Поиск" autocomplete="off" enterkeyhint="search"><button type="submit" class="swb" aria-label="Искать">${ic('search')}</button></form>
    <div class="swr2"><button type="button" class="swb" data-act="smods" aria-label="Перевод для поиска">${ic('gear')}</button><button type="button" class="swscope" data-act="sscope">${esc(sc[1])}</button><button type="button" class="swb" data-act="sscope" aria-label="Где искать">${ic('more')}</button><span class="grow"></span><span class="swcnt">${s.res ? (s.res.total ?? s.res.rows.length) : 0}</span></div>
    <div class="swr3"><span>Касание:</span><button type="button" data-stap="copy" class="${tap === 'copy' ? 'on' : ''}">копировать</button><button type="button" data-stap="go" class="${tap === 'go' ? 'on' : ''}">перейти</button></div></div>
    <div id="sRes" class="swres">${s.res ? '' : '<p class="muted pad">Все слова сразу, без учёта регистра и «ё». Номер Стронга (G26, H430) покажет все места в оригинале. Область поиска выбирается кнопкой ⋮.<br><br>Быт 1:1–3 или Gen 1:1–3 — стихи<br>2:3 — в этой книге, 6 — в этой главе<br>.вера дела — оба слова целиком<br>/вера дела — любое из слов<br>’в начале — точная фраза<br>.люб* — любое окончание, ? — одна буква<br>В оригинале G26@N-* или *@V-AAI* — по коду морфологии модуля с учётом регистра.<br>В Westminster 4.16 выберите модуль «Морфология». *@v* — глаголы, *%v* — арамейские глаголы. Вместо * перед знаком можно ввести лемму.</p>'}</div>`;
  if (s.res) showRes(s.res); setTimeout(() => $('#sIn')?.focus(), 50);
}
function hlHtml(html, words) {
  if (!words || !words.length) return html; const re = new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/е/g, '[её]')).join('|') + ')', 'gi');
  return html.replace(/(<[^>]*>)|([^<]+)/g, (m, t, tx) => t ? t : tx.replace(re, '<mark>$1</mark>'));
}
function showRes(r,page=0) {
  const box = $('#sRes'); if (!box) return; const lim = 300, total = r.total ?? r.rows.length; const m = S.mods.get(S.srch.id);
  const rows = r.rows.slice(page*lim, (page+1)*lim); const by = new Map(); for (const x of rows) (by.get(x.b) || by.set(x.b, []).get(x.b)).push(x);
  box.innerHTML = [...by].map(([b, xs]) => `<div class="rb"><b>${esc(bkName(b, m))}</b><span>${xs.length}</span></div>` + xs.map(x => `<div class="rs" data-sres="${x.b}:${x.c}:${x.v}"><b>${esc(refStr(x.b, x.c, x.v))}</b><div class="${r.strong && !isNT(x.b) ? 'he' : ''}">${r.strong ? esc(x.word) : x.hits ? bwHighlight(x) : hlHtml(verseHtml(x.text ?? x.p), r.words)}</div></div>`).join('')).join('') + (total > lim ? `<div class="pager pad"><button class="btn sec" data-result-page="${page-1}" ${page?"":"disabled"}>‹</button><span>${page*lim+1}–${page*lim+rows.length} из ${total}</span><button class="btn sec" data-result-page="${page+1}" ${(page+1)*lim<total?"":"disabled"}>›</button></div>` : '') + (!rows.length ? '<p class="muted pad">Ничего не найдено.</p>' : '');
}
const fmtMB = n => n ? (n / 1048576).toFixed(n > 10485760 ? 0 : 1) + ' МБ' : '';
function pMods(B) {
  const ord = ['bible', 'commentary', 'dictionary', 'xref', 'sub']; const inst = [...S.mods.values()].sort((a, b) => ord.indexOf(a.type) - ord.indexOf(b.type));
  const cat = CATALOG.filter(c => !S.mods.has(c.id));
  B.innerHTML = `<div class="lst"><label class="drop" id="drop"><input type="file" id="fileIn" multiple hidden accept=".sqlite3,.SQLite3,.sqlite,.db,.zip,.gz,.bblx,.cmtx,.dctx,.bbli,.xml,.osis,.usfm,.sfm,.txt,.bwt,.wts,.json"><b>${ic('plus', 'width=18 height=18 style="vertical-align:-4px"')} Добавить модули из файлов</b><br><span class="muted">MyBible (.SQLite3, .zip), e-Sword (.bblx, .cmtx, .dctx), Zefania XML, OSIS, BibleQuote (.zip), USFM, BibleWorks TXT (UTF-8, Gen 1:1 текст), Westminster 4.16 (morph416.zip, .wts, wlc416_ps.txt) для локального использования по лицензии</span><div id="impSt"></div></label>
    <p class="muted">ZIP можно выбрать целиком. Личные модули остаются на устройстве.</p>${bibles().length?'<button class="textSetup" data-edittexts="">Настроить меню переводов · '+chosenTexts(bibles()).length+' из '+bibles().length+'</button>':''}<h4 class="sub">Установлено</h4>${inst.map(m => `<div class="mod"><span class="ab">${esc(abbr(m).slice(0, 5))}</span><span class="nm"><b>${esc(m.name)}</b><span>${TYPE_RU[m.type] || '?'} · ${fmtMB(m.size)}${m.lang ? ' · ' + esc(m.lang) : ''}${m.strong ? ' · Стронг' : ''}</span></span>${m.type === 'commentary' ? `<button class="sw ${S.set.cmOff.includes(m.id) ? '' : 'on'}" data-cmt="${esc(m.id)}" title="Показывать"><i></i></button>` : ''}<button class="hb" data-rm="${esc(m.id)}" title="Удалить">${ic('trash')}</button></div>`).join('') || '<p class="muted">Пока ничего.</p>'}
    ${cat.length ? `<h4 class="sub">Каталог</h4>${cat.map(c => `<div class="mod"><span class="ab">${esc(c.id.replace(/\.(dic|xr)$/, '').slice(0, 4))}</span><span class="nm"><b>${esc(c.name)}</b><span>${TYPE_RU[c.type]} · ${c.mb} МБ</span>${DL[c.id] != null ? `<div class="bar" data-bar="${c.id}"><i style="width:${DL[c.id] * 100}%"></i></div>` : ''}</span><button class="btn sec" data-dl="${c.id}" ${DL[c.id] != null ? 'disabled' : ''}>${ic('dl')} Загрузить</button></div>`).join('')}` : ''}
    <p class="muted" style="margin-top:20px">Модули MyBible можно скачать на <a href="https://mybible.zone/ru/modules/" target="_blank" rel="noopener">mybible.zone</a> или взять из папки MyBible на телефоне.</p></div>`;
  const fi = $('#fileIn'), dr = $('#drop'); fi.addEventListener('change', () => doImport([...fi.files]));
  dr.addEventListener('dragover', e => {e.preventDefault(); dr.classList.add('on')}); dr.addEventListener('dragleave', () => dr.classList.remove('on'));
  dr.addEventListener('drop', e => {e.preventDefault(); dr.classList.remove('on'); doImport([...e.dataTransfer.files])});
}
let importErrors=[];
async function doImport(files) {
  importErrors=[];
  const st = $('#impSt'); let ok = [], bad = [];
  for (const f of files) {if (st) st.innerHTML = `<p><span class="spin"></span> ${esc(f.name)}…</p>`; try {if(/\.json$/i.test(f.name))ok.push(await addStudyModule(f));else ok.push(...await importFile(f.name, await f.arrayBuffer()))} catch (e) {bad.push(f.name + ': ' + e.message)}}

  bad.push(...importErrors);render();
  if(bad.length)openSheet('Отчёт об импорте','<p>Добавлено: '+ok.length+' · Пропущено: '+bad.length+'</p>'+bad.map(m=>'<p>'+esc(m)+'</p>').join(''));
  toast(ok.length ? `Добавлено модулей: ${ok.length}` + (bad.length ? `, ошибок: ${bad.length}` : '') : bad[0] || 'Ничего не добавлено', 4000);
}

/* выбор книги → главы → стиха */
function bookPicker(stage = 'b', pb, pc) {
  const nw = navW(); const m = S.mods.get(nw?.m); if (!m) return; const NP = winPos(nw);
  if (stage === 'b') {
    const pres = new Set(m.present); const sec = (t, arr) => arr.length ? `<div class="bk-sec">${t}</div><div class="bk-g">${arr.map(b => `<button class="bk ${NP.b === b ? 'on' : ''}" style="--c:${S.set.bcol ? bcolor(b) : 'var(--acc)'}" data-pb="${b}" title="${esc(bkName(b, m))}">${esc(bkShort(b, m))}</button>`).join('')}</div>` : '';
    const all = m.present; const ot = all.filter(b => !isNT(b) && PROTO.includes(b)), ap = all.filter(b => !PROTO.includes(b) && BK.has(b)), nt = all.filter(b => isNT(b)), ex = all.filter(b => !BK.has(b));
    const picker=openSheet('Книга', '<form id="jumpForm"><input required autocomplete="off" placeholder="Ин 3:16 или 3:16" aria-label="Ссылка на стих"><button class="btn">Перейти</button></form>'+sec('Ветхий Завет', ot) + sec('Новый Завет', nt.sort((a, b) => BOOKS.findIndex(x => x[0] === a) - BOOKS.findIndex(x => x[0] === b))) + sec('Неканонические', ap) + sec('Другие', ex), true);
    picker.querySelector('form').onsubmit=async e=>{
      e.preventDefault();
      const ref=bwReference(e.target.querySelector('input').value,NP);
      if(!ref||!ref.v||!ref.c||!pres.has(ref.b))return toast('Проверьте ссылку и выбранный перевод');
      const found=await verseText(nw.m,ref.b,ref.c,ref.v).catch(()=>[]);
      if(!picker.isConnected)return;
      if(!found.length)return toast('Стих не найден в выбранном переводе');
      S.navWin=nw.id;go(ref.b,ref.c,ref.v);
    };
  } else if (stage === 'c') {
    chapters(nw.m, pb).then(n => {if (n === 1) return bookPicker('v', pb, 1); openSheet(bkName(pb, m), `<div class="ch-g">${Array.from({length: n}, (_, i) => `<button class="${NP.b === pb && NP.c === i + 1 ? 'on' : ''}" data-pc="${pb}:${i + 1}">${i + 1}</button>`).join('')}</div>`, true)});
  } else {
    chapter(nw.m, pb, pc).then(r => openSheet(`${bkName(pb, m)} ${pc}`, `<button class="btn sec" data-go="${pb}:${pc}:0" style="margin-bottom:10px">Вся глава</button><div class="ch-g">${r.map(x => `<button data-go="${pb}:${pc}:${x.verse}">${x.verse}</button>`).join('')}</div>`, true));
  }
}
function chosenTexts(all){
  const ids=LS.get('pickerTexts',null);
  return Array.isArray(ids)?all.filter(m=>ids.includes(m.id)):all;
}
function textRow(m){
  return `<strong>${esc(abbr(m))}</strong><span>${esc(m.name)}${m.lang?' · '+esc(m.lang):''}</span>`;
}
function filterTexts(root){
 const field=root.querySelector('.textFilter');
 if(!field)return;
 field.oninput=()=>{
   const q=field.value.trim().toLowerCase();
   let n=0;
   for(const row of root.querySelectorAll('.textRow')){
     row.hidden=!(row.innerText+' '+row.textContent+' '+row.dataset.code).toLowerCase().includes(q);
     if(!row.hidden)n++;
   }
   root.querySelector('.noTexts').hidden=!!n;
 };
}
function modPicker(wid, el, full=false){
 const w=S.win.find(x=>x.id===wid);
 if(!w)return;
 const all=bibles(),chosen=chosenTexts(all),items=full?all:chosen;
 const sheet=openSheet(full?'Все переводы':'Перевод',`<div class="textPick">
 <div class="textTop"><button data-edittexts="${esc(wid)}">Настроить список</button>
 ${chosen.length<all.length?`<button data-alltexts="${esc(wid)}" data-full="${full?'0':'1'}">${full?'К выбранным':'Все ('+all.length+')'}</button>`:''}</div>
 ${items.length>6?'<input type="search" class="textFilter" placeholder="Название или сокращение" aria-label="Найти перевод">':''}
 <div class="textRows">${items.map(m=>`<button class="textRow" data-code="${esc(m.id)}" data-setmod="${esc(wid)}:${esc(m.id)}" aria-pressed="${m.id===w.m}">${textRow(m)}<i>${m.id===w.m?'✓':''}</i></button>`).join('')}
 <p class="noTexts muted" ${items.length?'hidden':''}>${items.length?'Перевод не найден':'Выберите переводы в настройках списка.'}</p></div>
 <button class="textAdd" data-panel="mods">＋ Добавить модули</button></div>`);
 filterTexts(sheet);
}
function editTexts(wid){
 const all=bibles(),active=chosenTexts(all),selected=new Set(active.map(m=>m.id));
 const sheet=openSheet('Меню переводов',`<div class="textPick">
 <p class="textHint">Отметьте переводы для быстрого выбора. Остальные останутся на телефоне.</p>
 <div class="textTop"><button data-pickall>Выбрать все</button><button data-picknone>Снять все</button></div>
 ${all.length>6?'<input type="search" class="textFilter" placeholder="Найти перевод" aria-label="Найти перевод">':''}
 <div class="textRows">${all.map(m=>`<label class="textRow" data-code="${esc(m.id)}">${textRow(m)}<input type="checkbox" value="${esc(m.id)}" ${selected.has(m.id)?'checked':''}></label>`).join('')}
 <p class="noTexts muted" hidden>Перевод не найден</p></div>
 <button class="btn textDone" data-pickdone></button></div>`);
 const checks=Array.from(sheet.querySelectorAll('.textRow input')),done=sheet.querySelector('[data-pickdone]');
 function update(){
   const n=checks.filter(c=>c.checked).length;
   done.disabled=!n;done.textContent=n?'Сохранить · '+n+' из '+checks.length:'Выберите хотя бы один перевод';
 }
 sheet.onchange=update;
 for(const a of ['all','none'])sheet.querySelector('[data-pick'+a+']').onclick=()=>{for(const c of checks)c.checked=a==='all';update()};
 done.onclick=()=>{
   const ids=checks.filter(c=>c.checked).map(c=>c.value);
   if(!ids.length||!LS.set('pickerTexts',ids.length===checks.length?null:ids))return;
   closeSheet();
   if(wid)modPicker(wid);else if(S.panel==='mods')renderPanel();
 };
 filterTexts(sheet);update();
}
function winMenu(wid, el) {
  const i = S.win.findIndex(x => x.id === wid); const w = S.win[i];
  showPop(el, `<b>${WT[w.t]}</b><div class="pm">${w.t === 'bible' ? `<button data-wmod="${wid}">Сменить модуль</button>${S.mods.get(w.m)?.words ? `<button data-il="${wid}">${w.il ? 'Обычный текст' : 'Подстрочный режим'}</button>` : ''}` : ''}${i ? `<button data-wup="${i}">Поменять с предыдущим</button>` : ''}<button data-panel="open">Открыть окно…</button><button data-panel="layout">Расположение окон</button>${S.win.length > 1 ? `<button data-wclose="${wid}">Закрыть окно</button>` : ''}</div>`);
}

/* ---------------- события ---------------- */
function persist() {LS.set('pos', S.pos); LS.set('main', S.main); LS.set('dic', S.dic); saveWin()}
async function go(b, c, v) {
  const nw = navW(), main = bibleWins()[0]; const m = S.mods.get(nw?.m);
  if (m && !m.present.includes(b)) {const alt = bibles().find(x => x.present.includes(b)); if (alt && nw) nw.m = alt.id}
  if (nw && nw !== main && !linked) nw.pos = {b, c};
  else if(!linked){for(const other of bibleWins())if(other!==main&&!other.pos)other.pos={...S.pos}}
  if (!(nw && nw !== main && !linked)) {
    if (S.pos.b !== b || S.pos.c !== c) {(S.hist ||= []).push({...S.pos}); S.fwd = []; if (S.hist.length > 60) S.hist.shift()}
    S.pos = {b, c}; for (const w of bibleWins()) if (w.pos && (linked || w === nw)) delete w.pos;
  }
  if(nw)nw.jump={b,c,v:v||0};
  S.origin=nw?.m;S.navWin = null; S.sel = v ? {b, c, v} : null; S.scrollTo = v || null; S.panel = null; persist(); closeSheet(); $('.pop')?.remove(); render();
}
async function step(d, wid) {
  S.navWin = wid || null; const w = navW(); const m = S.mods.get(w?.m); if (!m) return; let {b, c} = winPos(w); const n = await chapters(w.m, b);
  if (d > 0 && c < n) c++; else if (d < 0 && c > 1) c--; else {const i = m.present.indexOf(b) + d; if (i < 0 || i >= m.present.length) {S.navWin = null; return} b = m.present[i]; c = d > 0 ? 1 : await chapters(w.m, b)}
  go(b, c);
}
function selVerseAt(el, toggle) {
  const wEl = el.closest('.win'), w = S.win.find(x => x.id === wEl?.dataset.w); if (!w) return; const P = winPos(w), v = +el.dataset.v;
  S.origin=w.m;
  const same = S.sel && S.sel.v === v && S.sel.b === P.b && S.sel.c === P.c;
  S.sel = same && toggle ? null : {b: P.b, c: P.c, v}; markSel(); renderBar(); refreshSide();
  const bar=$('#bar'), body=el.closest('.wb');
  if(S.sel && toggle && body && bar.offsetHeight){
    const limit=bar.getBoundingClientRect().top-8, rect=el.getBoundingClientRect();
    const available=rect.top-body.getBoundingClientRect().top-4;
    if(rect.bottom>limit && available>0)body.scrollTop+=Math.min(available,rect.bottom-limit);
  }
}
function selVerse(v) {
  S.sel = S.sel && S.sel.v === v && S.sel.b === S.pos.b && S.sel.c === S.pos.c ? null : {b: S.pos.b, c: S.pos.c, v};
  markSel(); renderBar(); refreshSide();
}
function refreshSide() {S.win.forEach((w, i) => {if (w.t !== 'bible'){if(w.id===activePane)renderWin(w,i)} else {const el = document.querySelector(`.win[data-w="${w.id}"] .pos`); if (el) el.textContent = `${bkShort(winPos(w).b, S.mods.get(w.m))} ${winPos(w).c}${S.sel && S.sel.b === winPos(w).b && S.sel.c === winPos(w).c ? ':' + S.sel.v : ''}`}})}
function strongTap(code) {
  if (/^\d+$/.test(code)) {const m = S.mods.get(S.main); code = (m?.info?.strong_numbers_prefix || (isNT(S.pos.b) ? 'G' : 'H')) + code}
  code = code.toUpperCase().replace(/^([GH])0+/, '$1'); S.dic = code; persist();
  if (S.win.some(w=>w.t==='dic')||S.set.dicAuto)createPane('dic');else strongPopup(code);
}
async function strongPopup(code) {
  const lx = await lexicon(code); S._lx = lx;
  openSheet('Стронг ' + code + (lx[0]?.r.lexeme ? ' · ' + lx[0].r.lexeme : ''), (lx.length ? lx.map((x, i) => `<div class="cm"><div class="cm-h"><span>${esc(x.m.name)}</span><span class="grow"></span><button class="chip" data-trl="${i}">${ic('tr')} Перевести</button></div><div class="cm-b lx">${safeHtml(x.r.definition)}</div></div>`).join('') : `<p class="muted">Статьи ${esc(code)} нет в словарях.</p>`) + `<button class="btn sec" data-conc="${esc(code)}">Все места употребления</button>`);
}
async function linkClick(href, el) {
  const m = href.match(/^B:\s*(\d+)\s+(\d+)(?::(\d+))?(?:-(\d+))?/i);
  if (m) {const [b, c, v, v2] = [+m[1], +m[2], +(m[3] || 1), +(m[4] || 0)]; const t = await verseText(S.main, b, c, v, v2 || v).catch(() => []); showPop(el, `<b>${esc(refStr(b, c, v, v2))}</b><div>${t.map(r => esc(plain(r.text))).join(' ') || '—'}</div><p><button class="chip" data-go="${b}:${c}:${v}">Перейти</button></p>`); return}
  const s = href.match(/^S:\s*([GH]?\d+)/i); if (s) strongTap(s[1]);
}
function showPop(el, html, cls = '') {
  $('.pop')?.remove(); const p = document.createElement('div'); p.className = 'pop ' + cls; p.innerHTML = html; document.body.appendChild(p);
  const r = el.getBoundingClientRect(); const top = r.bottom + 8 + p.offsetHeight > innerHeight ? r.top - p.offsetHeight - 8 : r.bottom + 8;
  p.style.top = Math.max(8, top) + 'px'; p.style.left = Math.max(8, Math.min(innerWidth - p.offsetWidth - 8, r.left)) + 'px';
}
async function aiAsk(text) {
  const {b, c, v} = S.sel; const k = nkey(b, c, v); const hist = S.ai[k] ||= [];
  hist.push({r: 'u', t: text}); const upd = () => {const bx = $('#sheet .sbody'); if (bx && S.bk === 'ai') {bx.innerHTML = aiHtml(); bx.scrollTop = bx.scrollHeight}}; upd();
  try {
    const tr = await Promise.all(bibles().filter(m => m.present?.includes(b) && !m.words).slice(0, 4).map(async m => `${m.name}: ${plain((await verseText(m.id, b, c, v))[0]?.text || '')}`));
    const o = await origWords(b, c, v);
    const ctx = (await verseText(S.main, b, c, Math.max(1, v - 3), v + 3)).map(r => `${r.verse}. ${plain(r.text)}`).join('\n');
    const orig = o ? o.w.map(w => `${w.word} (${w.strong}, ${w.morph}, «${w.gloss}»)`).join(' ') : '';
    const prompt = `Стих: ${refStr(b, c, v)} (${bkName(b)} ${c}:${v})\n\nПереводы:\n${tr.join('\n')}\n\n${orig ? 'Оригинал со Стронгом и морфологией:\n' + orig + '\n\n' : ''}Контекст:\n${ctx}\n\n${hist.filter(m => m.r !== 'e').slice(-7, -1).map(m => (m.r === 'u' ? 'Вопрос: ' : 'Ответ: ') + m.t).join('\n')}\nВопрос: ${text}`;
    hist.push({r: 'a', t: await gemini(prompt, 'Ты помощник пастора и знаток библейской экзегезы, греческого и еврейского языков. Отвечай по-русски, ясно и по делу, с опорой на текст, контекст и оригинал. Ссылки на стихи пиши как «Ин 3:16». Различай то, что прямо сказано в тексте, и толкования разных традиций. Короткие абзацы и списки.')});
  } catch (e) {hist.push({r: 'e', t: e.message})}
  LS.set('ai', S.ai); upd();
}
async function exportData() {
  saveWin();
  const j = JSON.stringify({mode:studying?'study':'read',layouts:layouts(),linked,activePane,verseBooks:localBooks(),readWin:LS.get('win',[]),studyWin:LS.get('studyWin',[]),x:LS.get('split-x',50),y:LS.get('split-y',50),app: 'slovo', v: VER, at: new Date().toISOString(), notes: [...S.notes], set: {...S.set, gkey: ''}, win: S.win, pos: S.pos}, null, 1);
  const url = URL.createObjectURL(new Blob([j], {type: 'application/json'}));
  $('#expOut').innerHTML = `<p><a class="btn" href="${url}" download="slovo-dannye.json">${ic('dl')} Скачать файл</a> <button class="btn sec" data-copyexp>Скопировать текст</button></p><p class="muted">${S.notes.size} записей.</p>`; S._exp = j;
}

document.addEventListener('click', async e => {
  const t = e.target.closest('button,[data-v],[data-go],[data-strong],[data-xr],a[data-href],.S,label,.iw');
  if (S.gm && !(t && t.closest('#tb,#gm'))) {S.gm = false; renderTb()}
  else if (S.gm && t && t.closest('#gm') && !t.dataset.act?.startsWith('gm')) setTimeout(() => {S.gm = false; renderTb()}, 0);
  if (!e.target.closest('.pop') && !(t && t.matches('a[data-href]'))) $('.pop')?.remove();
  if (!t) return; const d = t.dataset;
  if(d.reload){LS.set('seedPending',true);location.reload();return}
  if(d.bookRef){openSection(d.bookRef,+d.sec,+d.y);return}
  if(d.unlink&&S.sel){LS.set('verseBooks',localBooks().filter(r=>!(r.id===d.unlink&&r.s===+d.sec&&r.k===verseKey(S.sel))));paintStudy();return}
  if(d.flip){
    const i=S.win.findIndex(w=>w.id===activePane);
    if(i>0&&S.win[i].t==='bible'){
     const a=S.win[0],b=S.win[i],oldPos={...S.pos};
     if(!linked){S.pos={...winPos(b)};delete b.pos;a.pos=oldPos;S.sel=null}
     S.win[0]=b;S.win[i]=a;persist();showPane(a.id);
    }
    return
  }
  if(d.focus){closeSheet();focusPane(d.focus);return}
  if(d.layouts){layoutSheet();return}
  if(d.space!=null){restoreSpace(+d.space);return}
  if(d.forget!=null){const list=layouts();list.splice(+d.forget,1);LS.set('layouts',list);layoutSheet();return}
  if(d.mode){
    focusPane();
    const study=d.mode==='study';
    if(studying===study){if(!study){S.sel=null;markSel()}showPane(study?'study':'')}
    else changeMode(study);
    return
  }
  if(d.windows||['open','layout'].includes(d.panel)){S.panel=null;renderPanel();paneSheet();return}
  if(d.morelist){moreSheet();return}
  if(d.pane){
    if(!linked&&d.pane===activePane&&t.closest('#rail')&&bibleWins().some(w=>w.id===activePane)){S.navWin=activePane;bookPicker();return}
    showPane(d.pane);return
  }
  if(d.solo){S.win=S.win.slice(0,1);showPane(studying?'study':'');return}
  if(d.compare){createPane('bible',d.compare);return}
  if(d.linkpanes){linked=!linked;if(linked){for(const w of bibleWins())delete w.pos;saveWin()}LS.set('linked',linked);closeSheet();render();toast(linked?'Прокрутка связана':'Прокрутка раздельная');return}
  if(d.actions){openSheet(refStr(S.sel.b,S.sel.c,S.sel.v),'<div id="actions">'+verseActions+'</div>');return}
  if(t.closest('#actions')&&(d.act||d.hl!=null))closeSheet();
  if(d.studyMenu){openSheet('Разделы экзегезы','<div class="studyGrid">'+Object.entries(studyTabs).filter(([k])=>!['words','versions','cm'].includes(k)).map(([k,n])=>`<button class="btn sec" data-study="${k}">${esc(n)}</button>`).join('')+'</div>');return}
  if(d.parallel&&S.sel){
   const id=d.parallel;
   if(id===S.win[0].m||!S.mods.has(id))return;
   let w=sideList().find(w=>w.t==='bible'&&w.m===id);
   if(!w){w={id:uid(),t:'bible',m:id};S.win.push(w)}
   const {b,c,v}=S.sel;
   if(!linked)w.pos={b,c};
   w.jump={b,c,v};showPane(w.id);return
  }
  if(d.bookOnly){bookOnly=!bookOnly;hitPage=0;paintStudy();return}
  if(d.wtmView){LS.set('wtmView',d.wtmView==='west');selectedWord=0;hitPage=0;formOnly=false;paintStudy();return}
  if(d.readings){LS.set('phonetic',!LS.get('phonetic',false));paintStudy();return}
  if(d.hitPage!=null){hitPage=+d.hitPage;paintStudy();return}
  if(d.lemmaToggle){byLemma=!byLemma;hitPage=0;paintStudy();return}
  if(d.study){closeSheet();hitPage=0;studyTab=d.study; LS.set('studyTab',studyTab);paintStudy();return}
  if(d.wordIndex!=null){hitPage=0;selectedWord=+d.wordIndex;formOnly=false;paintStudy();return}
  if(d.formFilter){hitPage=0;formOnly=!formOnly;paintStudy();return}
  if(d.sample){S.srch={q:d.sample,id:S.main,scope:'all',res:null};S.panel='search';renderPanel();return}
  if (t.matches('a[data-href]')) {e.preventDefault(); if (/^https?:/.test(d.href)) {open(d.href, '_blank', 'noopener'); return} linkClick(d.href, t); return}
  if (t.classList.contains('S')) {e.stopPropagation(); strongTap(d.s); return}
  if (d.rec) {recAct(d.rec); return}
  if (d.xr) {e.stopPropagation();const origin=S.win.find(w=>w.id===t.closest('.win')?.dataset.w); S.sel = {...winPos(origin),v:+d.xr}; markSel(); renderBar(); refreshSide(); balloon('xr'); return}
  if (d.stg) {S.set[d.stg] = !S.set[d.stg]; saveSet(); t.classList.toggle('on', S.set[d.stg]); t.setAttribute('aria-checked', S.set[d.stg]); renderWs(); return}
  if (d.fav) {const f = S.set.fav ||= []; S.set.fav = f.includes(d.fav) ? f.filter(i => i !== d.fav) : [...f, d.fav]; saveSet(); t.classList.toggle('on'); return}
  if (d.strong) {strongTap(d.strong); return}
  if (d.dicset) {S.dic = d.dicset; persist(); S.win.forEach((w, i) => w.t === 'dic' && renderWin(w, i)); return}
  if (d.panel) {closeSheet(); $('.pop')?.remove(); if (d.panel === 'search') S.srch = S.srch || null; S.panel = d.panel; renderPanel(); return}
  if (d.go) {const [b, c, v] = d.go.split(':').map(Number); go(b, c, v); return}
  if (d.pen) {selVerseAt(t.closest('.v'), true); return}
  if (d.v && t.closest('.win')) return;
  if (d.pb) {bookPicker('c', +d.pb); return}
  if (d.pc) {const [b, c] = d.pc.split(':').map(Number); bookPicker('v', b, c); return}
  if(d.edittexts!==undefined){editTexts(d.edittexts);return}
  if(d.alltexts){modPicker(d.alltexts,null,d.full==='1');return}
  if (d.wmod) {$('.pop')?.remove(); modPicker(d.wmod, t); return}
  if (d.setmod) {const [wid, ...rest] = d.setmod.split(':'); const w = S.win.find(x => x.id === wid);
    const next=rest.join(':'),other=bibleWins().find(x=>x!==w&&x.m===next);
    if(other){other.m=w.m;other.il=w.il}
    if(next!==w.m){w.m=next;delete w.il} saveWin(); closeSheet(); $('.pop')?.remove(); render(); return}
  if (d.wmenu) {winMenu(d.wmenu, t); return}
  if (d.il) {const w = S.win.find(x => x.id === d.il); w.il = !(w.il??S.set.tapWord); closeSheet();saveWin(); render(); return}
  if(d.wclose){removePane(d.wclose);return}
  if (d.wup) {const i = +d.wup; $('.pop')?.remove(); [S.win[i - 1], S.win[i]] = [S.win[i], S.win[i - 1]]; saveWin(); render(); return}
  if(d.addwin){if(d.addwin==='bible')paneSheet();else createPane(d.addwin);return}
  if (d.hl != null) {const {b, c, v} = S.sel; setNote(b, c, v, {color: +d.hl}); document.querySelectorAll(`.win .v[data-v="${v}"]`).forEach(x => {x.className = x.className.replace(/\bhl\d\b/g, '').trim(); if (+d.hl) x.classList.add('hl' + d.hl)}); renderBar(); return}
  if (d.balloon) {balloon(d.balloon); return}
  if (d.dl) {const c = CATALOG.find(x => x.id === d.dl); if (c) {await download(c); if (S.bk) balloon(S.bk)} return}
  if (d.rm) {if (t.dataset.sure) {await removeMod(d.rm); render()} else {t.dataset.sure = 1; t.innerHTML = '<span style="font-size:12px;color:var(--jesus);font-weight:600">Удалить?</span>'; t.style.width = 'auto'; setTimeout(() => {if (t.isConnected) {delete t.dataset.sure; t.innerHTML = ic('trash'); t.style.width = ''}}, 3000)} return}
  if (d.cmt) {S.set.cmOff = S.set.cmOff.includes(d.cmt) ? S.set.cmOff.filter(x => x !== d.cmt) : [...S.set.cmOff, d.cmt]; saveSet(); render(); return}
  if (d.themeSet) {S.set.theme = d.themeSet; saveSet(); applyStyle(); renderPanel(); return}
  if (d.font) {S.set.font = d.font; saveSet(); render(); return}
  if (d.lh) {S.set.lh = +d.lh; saveSet(); render(); return}
  if (d.fs) {S.set.fs = Math.max(13, Math.min(32, S.set.fs + +d.fs)); saveSet(); render(); return}
  if (d.tg) {S.set[d.tg] = !S.set[d.tg]; saveSet(); render(); return}
  if (d.gm) {S.set.gmodel = d.gm; saveSet(); render(); return}
  if (d.sdir) {S.set.syncDir = d.sdir; saveSet(); startSync(); render(); return}
  if (d.nf) {S.nf = d.nf; renderPanel(); return}
  if (d.nsort) {S.nsort = d.nsort; renderPanel(); return}
  if (d.scope) {$('.pop')?.remove(); S.srch.scope = d.scope; $('#sForm').requestSubmit(); return}
  if (d.stap) {S.set.srTap = d.stap; saveSet(); t.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === t)); return}
  if (d.smod) {$('.pop')?.remove(); S.srch.id = d.smod; $('#sForm').requestSubmit(); return}
  if(d.resultPage!=null&&S.srch?.res){showRes(S.srch.res,+d.resultPage);$('#sRes').scrollTop=0;return}
  if (d.sres) {const [b, c, v] = d.sres.split(':').map(Number); if ((S.set.srTap || 'go') === 'copy') {const row = S.srch.res.rows.find(r => r.b === b && r.c === c && r.v === v); try {await navigator.clipboard.writeText(`${plain(row?.text ?? row?.p ?? row?.word ?? '')} (${refStr(b, c, v)})`); toast('Скопировано')} catch {toast('Не удалось скопировать')}} else go(b, c, v); return}
  if (d.aiq) {aiAsk(d.aiq); return}
  if (d.copyexp != null) {try {await navigator.clipboard.writeText(S._exp); toast('Скопировано')} catch {toast('Не удалось скопировать')} return}
  if (d.conc) {closeSheet(); S.srch = {q: d.conc, id: S.main, scope: 'all', res: null}; S.panel = 'search'; renderPanel(); S.srch.res = await searchRun(d.conc, S.main, 'all'); showRes(S.srch.res); return}
  if (d.trc != null || d.trl != null) {
    const box = t.closest('.cm').querySelector('.cm-b'); const src = d.trc != null ? S._cm[+d.trc].r.text : S._lx[+d.trl].r.definition;
    if (t.dataset.done) {const tr = t.dataset.done === 'tr'; box.innerHTML = safeHtml(tr ? src : box.dataset.tr); t.dataset.done = tr ? 'or' : 'tr'; t.innerHTML = ic('tr') + (tr ? ' Перевод' : ' Оригинал'); return}
    t.disabled = true; t.innerHTML = '<span class="spin"></span> Перевожу';
    try {const r = await translate(src); box.dataset.tr = r; box.innerHTML = safeHtml(r); t.dataset.done = 'tr'; t.innerHTML = ic('tr') + ' Оригинал'} catch (err) {t.innerHTML = ic('tr') + ' Перевести'; toast(err.message, 5000)}
    t.disabled = false; return;
  }
  switch (d.act) {
    case 'menu': S.panel = S.panel === 'menu' ? null : 'menu'; renderPanel(); break;
    case 'pback': S.panel = null; renderPanel(); break;
    case 'gm': S.gm = !S.gm; renderTb(); break;
    case 'hfwd': {const p = S.fwd?.pop(); if (p) {(S.hist ||= []).push({...S.pos}); S.pos = {b: p.b, c: p.c}; S.sel = null; persist(); render()} break}
    case 'hback': {const p = S.hist?.pop(); if (p) {(S.fwd ||= []).push({...S.pos}); S.pos = {b: p.b, c: p.c}; S.sel = null; persist(); render()} break}
    case 'more': showPop(t, `<b>Ещё</b><div class="pm"><button data-panel="layout">Расположение окон</button><button data-panel="ai">ИИ (Gemini)</button><button data-panel="sync">Облачная синхронизация</button><button data-panel="notes">Аннотации и заметки</button><button data-panel="data">Экспорт и импорт данных</button></div>`); break;
    case 'colreset': S.set.col = {}; saveSet(); applyStyle(); renderPanel(); break;
    case 'reader': closeSheet(); S.gm = false; renderTb(); openReader(); break;
    case 'prev': step(-1, t.closest('.win')?.dataset.w); break; case 'next': step(1, t.closest('.win')?.dataset.w); break;
    case 'books': S.navWin = d.nw || null; bookPicker(); break;
    case 'par': paneSheet(); break;
    case 'sclose': closeSheet(); break;
    case 'pclose': S.panel = null; renderPanel(); break;
    case 'sscope': showPop(t, `<div class="pm mp sc">${SCOPES.map(([k, l, col]) => `<button data-scope="${k}" style="${col ? 'color:' + col : ''}">${l}</button>`).join('')}</div>`, 'dk'); break;
    case 'smods': showPop(t, `<div class="pm mp">${bibles().map(m => `<button class="${m.id === S.srch.id ? 'on' : ''}" data-smod="${esc(m.id)}"><b>${esc(abbr(m))}</b><span>${esc(m.name)}</span></button>`).join('')}</div>`, 'dk'); break;
    case 'unsel': S.sel = null; markSel(); renderBar(); refreshSide(); break;
    case 'bm': {const {b, c, v} = S.sel; const n = S.notes.get(nkey(b, c, v)) || {}; setNote(b, c, v, {bm: !n.bm}); document.querySelectorAll(`.win .v[data-v="${v}"]`).forEach(x => x.classList.toggle('bm', !n.bm)); renderBar(); break}
    case 'copyv': {const {b, c, v} = S.sel; const t2 = (await verseText(S.mods.has(S.origin)?S.origin:S.main, b, c, v))[0]?.text; try {await navigator.clipboard.writeText(`${plain(t2)} (${refStr(b, c, v)})`); toast('Стих скопирован')} catch {toast('Не удалось скопировать')} break}
    case 'wreset': S.win = defWins(); saveWin(); render(); break;
    case 'exp': exportData(); break;
    case 'in': signIn(); break; case 'out': signOut(); break;
  }
});
document.addEventListener('click', e => {if (S.panel === 'menu' && e.target.id === 'panel') {S.panel = null; renderPanel()}});
document.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'aiForm') {const i = $('#aiIn'); if (i.value.trim()) {const v = i.value.trim(); i.value = ''; aiAsk(v)}}
  if (e.target.id === 'sForm') {const s = S.srch; s.q = $('#sIn').value; $('#sRes').innerHTML = '<div class="pad"><span class="spin"></span></div>'; const request = s.request = Symbol();
    try {
      const result = await searchRun(s.q, s.id, s.scope);
      if (request !== s.request || S.srch !== s || S.panel !== 'search') return;
      s.res = result;
      pSearch($('#scb'));
    } catch (err) {
      if (request === s.request && S.srch === s && $('#sRes')) $('#sRes').textContent = 'Ошибка поиска. ' + err.message;
    }
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.el) {const [k, f] = t.dataset.el.split('.'); const e = ((S.set.el ||= {})[k] ||= {}); e[f] = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value; saveSet(); applyStyle(); if (t.type === 'range') t.nextSibling && (t.nextSibling.textContent = ' ' + t.value + '%'); return}
  if (t.dataset.col) {(S.set.col ||= {})[t.dataset.col] = t.value; saveSet(); applyStyle()}
  else if (t.dataset.rng) {S.set[t.dataset.rng] = +t.value; saveSet(); applyStyle(); const o = $('#rv_' + t.dataset.rng); if (o) o.textContent = t.value}
  else if (t.id === 'setq') {const q = t.value.toLowerCase().trim(); document.querySelectorAll('.sbody2 .srow').forEach(r => r.classList.toggle('hid', !!q && !r.textContent.toLowerCase().includes(q))); document.querySelectorAll('.sbody2 .shd').forEach(h => {let n = h.nextElementSibling, any = false; while (n && !n.classList.contains('shd')) {if (!n.classList.contains('hid')) any = true; n = n.nextElementSibling} h.classList.toggle('hid', !!q && !any)})}
});

document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select')) return;
  if(e.key==='Escape'&&document.body.dataset.focus){focusPane();return}
  if (e.key === 'Escape') {if ($('#sheet')) closeSheet(); else if (S.panel) {S.panel = null; renderPanel()} else if (S.sel) {S.sel = null; markSel(); renderBar(); refreshSide()}}
  if (!S.panel && !$('#sheet')) {if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1)}
});
{let x0 = null, y0 = 0, swipeId; const ws = $('#ws'); ws.addEventListener('touchstart', e => {if (e.target.closest('.wb') && !e.target.closest('.il')) {swipeId=e.target.closest('.win')?.dataset.w;x0 = e.touches[0].clientX; y0 = e.touches[0].clientY}}, {passive: true}); ws.addEventListener('touchend', e => {if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 90 && Math.abs(dy) < 50) step(dx < 0 ? 1 : -1,swipeId); x0 = null})}
let rT; addEventListener('resize', () => {clearTimeout(rT); rT = setTimeout(renderWs, 200)});
const searchRunOrig = searchRun;


// Два рабочих режима. Библиотека, позиция и заметки общие.
let studying = LS.get('mode','read') === 'study', studyTab = LS.get('studyTab','words');
let hitPage=0,byLemma=true,bookOnly=false;
let studySeq = 0, selectedWord = 0, lastVerse = '', studyWords = [], formOnly = false;
const studyTabs = {words:'Оригинал', versions:'Переводы', lex:'Словари', hits:'Употребления', refs:'Ссылки', cm:'Комментарии', notes:'Заметки',find:'Поиск',syntax:'Синтаксис',variants:'Варианты текста',mt:'МТ и LXX',books:'Книги'};
if (!Object.prototype.hasOwnProperty.call(studyTabs,studyTab)) studyTab='words';
const resumeVerse=LS.get('lastSelection',studying?LS.get('studyVerse',null):null);
if(resumeVerse?.b===S.pos.b && resumeVerse.c===S.pos.c && Number.isInteger(resumeVerse.v)){
  S.sel=resumeVerse; S.scrollTo=S.sel.v;
}
const studyStyle = document.createElement('style');
studyStyle.textContent = `
#modeRow button,#studyBox button.st{font:600 13px/1.3 system-ui;color:var(--ink);border-radius:9px;padding:8px 10px;white-space:nowrap;border:0;background:transparent;cursor:pointer}
#modeRow button[aria-pressed=true],#studyBox button.st[aria-pressed=true]{color:white;background:#126b62}
#studyBox nav,#studyBox .tools{display:flex;overflow:auto;align-items:center;gap:4px;padding:5px 8px;flex:none;border-bottom:1px solid var(--line);scrollbar-width:thin}
#studyBox .tools{background:var(--bg);white-space:nowrap;font-size:13px}
#studyBox .tools b{margin-right:auto;padding:0 6px}
#studyBox .tools button{padding:6px}
#studyBody{overflow:auto;overscroll-behavior:contain;padding:12px 14px 26px;overflow-wrap:anywhere;flex:1}
#studyBody .tiles{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
#studyBody button.tile{white-space:normal;background:var(--bg);border:1px solid var(--line);max-width:100%}
#studyBody .tile b{font:23px/1.4 Georgia,serif}
#studyBody small{display:block;font-size:13px;opacity:.82}
#studyBody article{padding:10px 0;border-bottom:1px solid var(--line)}
#studyBody article p{font:18px/1.55 Georgia,serif;margin:5px 0}
#studyBody button.action{color:var(--ink);background:var(--bg);border:1px solid var(--line);margin:3px;white-space:normal}
#studyBody article[data-go]{cursor:pointer}
#scb .row:has([data-act="in"]){flex-wrap:wrap}
#scb .row:has([data-act="in"]) .grow{min-width:140px}
#gm{max-height:calc(100dvh - 52px - env(safe-area-inset-top));overflow:auto}
`;
document.head.append(studyStyle);
$('#tb').insertAdjacentHTML('afterend','<div id="modeRow"></div>');
$('#ws').insertAdjacentHTML('afterend','<aside id="studyBox" hidden aria-label="Экзегеза"><nav></nav><div class="tools"></div><div id="studyBody"></div></aside>');
function modeRow(){
  document.body.classList.toggle('studying',studying);
  $('#studyBox').hidden=activePane!=='study'||!bibles().length;
}
function changeMode(next){
  if(next===studying)return;
  const lastAnchor=S.win[0]?.anchor;
  saveWin();
  studying=next; activePane=LS.get(paneKey(),next?'study':''); LS.set('mode',next?'study':'read');
  S.win=LS.get(next?'studyWin':'win',null);
  if(!S.win?.length) S.win=[{id:uid(),t:'bible',m:S.main}];
  S.navWin=null; S.gm=false; closeSheet();if(next) activePane='study';
  if(!S.sel && studying){
    const body=$('#ws .wb');
    const first=body&&Array.from(body.querySelectorAll('.txt .v')).find(el=>el.getBoundingClientRect().bottom>body.getBoundingClientRect().top);
    if(first) S.sel={...S.pos,v:+first.dataset.v};
  }
  if(S.sel&&S.sel.b===S.pos.b&&S.sel.c===S.pos.c)S.win[0].jump={...S.sel};
  else if(lastAnchor)S.win[0].anchor=lastAnchor;
  S.scrollTo=S.sel?.v||null;
  render();
}
const getModules='<button class="st action" data-panel="mods">Открыть модули</button>';
const studyAction=(id,label)=>`<button class="st action" data-study="${id}">${label}</button>`;
function paintStudy(){
  const seq=++studySeq;
  if(!studying||activePane!=='study')return;
  LS.set('studyVerse',S.sel);
  const box=$('#studyBody'), nav=$('#studyBox nav'), s=S.sel;
  if(nav.dataset.tab!==studyTab){
    nav.dataset.tab=studyTab;
    const pinned=['words','cm','versions'];
    nav.innerHTML=pinned.map((id,i)=>`<button class="st" data-study="${id}" aria-pressed="${id===studyTab}">${['Слова','Комментарии','Переводы'][i]}</button>`).join('')+`<button class="st" data-study-menu="1" aria-pressed="${!['words','cm','versions','syntax','variants','notes'].includes(studyTab)}">Ещё ▾</button>`;
  }
  $('#studyBox .tools').innerHTML=s?`<b>${esc(refStr(s.b,s.c,s.v))}</b>${['words','versions','cm'].includes(studyTab)?'':'<span>'+esc(studyTabs[studyTab])+'</span>'}<button class="st" data-study="notes" aria-pressed="${studyTab==='notes'}">Заметка</button>`:'Выберите стих';
  box.scrollTop=0;
  if(!s){box.innerHTML='Коснитесь слова для разбора или номера стиха для выбора всего стиха. '+studyAction('find','Поиск по Библии');if(studyTab!=='find')return}
  const key=s?[s.b,s.c,s.v].join(':'):'';
  if(key!==lastVerse){hitPage=0;selectedWord=0;formOnly=false;lastVerse=key}
  box.innerHTML='<span class="spin"></span>';
  studyContent(s,studyTab,seq).then(html=>{if(seq===studySeq)box.innerHTML=(['words','lex','hits','syntax','cm','variants'].includes(studyTab)?'':'<h3 class="subhead">'+esc(studyTabs[studyTab])+'</h3>')+html}).catch(()=>{if(seq===studySeq)box.innerHTML='Не удалось прочитать модуль. '+getModules});
}
async function studyContent(s,tab,seq){
  if(tab==='find')return `<b>Поиск по Библии</b><p>Выберите пример, затем измените запрос и нажмите «Искать».</p>${['.вера любовь','/милость благодать',"'в начале",'Ин 1:1','G3056'].map((q,i)=>`<p>${['Все слова','Любое слово','Точная фраза','Ссылка','Номер Стронга'][i]}<br><button class="st action" data-sample="${esc(q)}">${esc(q)}</button></p>`).join('')}`;
  const {b,c,v}=s, he=!isNT(b);
  if(tab==='notes')return `<button class="st action" data-balloon="nt">Редактировать заметку</button><article style="white-space:pre-wrap">${esc(S.notes.get(nkey(b,c,v))?.text||'Заметок к этому стиху пока нет.')}</article><button class="st action" data-panel="notes">Все заметки</button>`;
  if(tab==='cm'){
    const list=(await comments(b,c,v)).filter(x=>!['BW-Syntax.cm','Metzger.cm'].includes(x.mod.id));
    return list.map((x,i)=>`<details class="comm" ${i?'':'open'}><summary>${esc(x.mod.name)} · ${esc(x.label)}</summary><div>${safeHtml(x.r.text)}</div></details>`).join('')||'Нет комментариев к этому стиху. '+getModules;
  }
  if(['syntax','variants','mt','books'].includes(tab))return extraStudy(tab,b,c,v);
  if(tab==='versions'){
    const rows=await Promise.all(bibles().filter(m=>m.present?.includes(b)).map(async m=>{
      const row=(await verseText(m.id,b,c,v).catch(()=>[]))[0];
      return `<article><div class="vhead"><b>${esc(m.name)}</b>${row&&m.id!==S.win[0].m?`<button class="st action" data-parallel="${esc(m.id)}">Открыть рядом</button>`:''}</div><p dir="auto">${esc(row?plain(row.text):'Нет стиха с этим номером')}</p></article>`;
    }));
    return '<small>Сопоставление по номеру стиха. Нумерация переводов может отличаться.</small>'+rows.join('')+getModules;
  }
  if(tab==='refs'){
    const list=await xrefs(b,c,v);
    return (await Promise.all(list.map(async x=>{
      const {book_to:B,chapter_to:C,verse_to_start:V,verse_to_end:E}=x;
      const text=(await verseText(S.main,B,C,V,E||V).catch(()=>[])).map(r=>plain(r.text)).join(' ');
      return `<article data-go="${+B}:${+C}:${+V}"><b>${esc(refStr(B,C,V,E))}</b><p>${esc(text)}</p></article>`;
    }))).join('')||'Нет перекрёстных ссылок. '+getModules;
  }
  const normal=await origWords(b,c,v);
  const wm=he&&bibles().find(m=>m.info?.west==='morph'&&m.present.includes(b));
  let original=normal, west=false;
  if(wm&&(!normal||LS.get('wtmView',false))){
    const wd=await db(wm.id);
    const words=q(wd,'SELECT word,lemma,morph FROM west WHERE book_number=? AND chapter=? AND verse=? ORDER BY rowid',[b,c,v]);
    if(words.length){original={m:wm,w:words};west=true}
  }
  const sourceSwitch=normal&&wm?`<button class="st action" data-wtm-view="${west?'normal':'west'}">${west?'Еврейский текст':'Westminster 4.16'}</button>`:'';

  if(seq!==studySeq)return '';
  studyWords=original?.w||[];
  if(!studyWords.length&&!he&&S.mods.has('BW-Syntax.cm'))return '<small>Для подстрочника нужен GNT. Ниже показаны роли слов.</small>'+await extraStudy('syntax',b,c,v);
  if(!studyWords.length)return 'Для этого стиха нет размеченного оригинала. '+getModules+studyAction('versions','Сравнить переводы');
  const x=studyWords[selectedWord]||studyWords[0];
  const label=`<b dir="auto">${esc(x.word)}</b> · ${esc(x.strong||x.lemma||'')} · ${esc(original.m.name)}`;
  if(tab==='words'){
    const westCode=String(x.morph||'').slice(1);
    let analysis=west?({Pp:'предлог',Pa:'артикль',Pc:'союз',Po:'показатель прямого дополнения'})[westCode]||'':simpleMorph(x.morph,he);
    if(west&&/^nc[mfcb][spd][acd]$/.test(westCode))analysis=morphHe('N'+westCode.slice(1));
    if(west&&/^vqp[123][mfcb][sp]$/.test(westCode))analysis=morphHe('V'+westCode.slice(1));
    const phonetic=LS.get('phonetic',false);
    const same=w=>x.lemma?w.lemma===x.lemma:!!x.strong&&w.strong===x.strong;
    const total=studyWords.filter(same).length;
    const tiles=studyWords.map((w,i)=>`<button class="st tile ${same(w)?'related':''}" data-word-index="${i}" aria-pressed="${w===x}"><b dir="auto">${esc(w.word)}</b>${phonetic&&w.translit?'<small>'+esc(w.translit)+'</small>':''}<small dir="auto">${esc(w.gloss||w.morph||'—')}</small></button>`).join('');
    return `<section class="insight"><div class="vhead"><strong dir="auto">${esc(x.word)}</strong><span>${esc(x.translit||'')}</span><small>${esc(x.strong||'')}</small></div>
    <div>${esc(x.gloss||'')} ${x.lemma?(x.gloss?' · начальная форма':'Начальная форма')+' <bdi>'+esc(x.lemma)+'</bdi>':''}</div>
    <div>${esc(analysis||'')}</div>
    <small>${west?'Westminster · транскрипция':esc(original.m.id)} · ${esc(x.morph||'')}${total>1?' · В стихе × '+total:''}</small>
    ${x.strong?studyAction('lex','Словарь'):''}${x.strong||x.lemma?studyAction('hits','Где встречается'):''}${sourceSwitch}</section>
    <div class="vhead"><small>Выберите слово</small>${studyWords.some(w=>w.translit)?`<button class="st" data-readings="1" aria-pressed="${phonetic}">Транслитерация</button>`:''}</div>
    <div class="tiles" dir="${he&&!west?'rtl':'ltr'}">${tiles}</div>`;
  }
  if(!x.strong&&!(tab==='hits'&&x.lemma))return label+'<p>Нет номера Стронга.</p>'+studyAction('words','К словам');
  if(tab==='lex'){
    const entries=await lexicon(x.strong);
    return label+'<br>'+studyAction('hits','Употребления')+(entries.map(e=>`<article><b>${esc(e.m.name)}</b><div>${safeHtml(e.r.definition)}</div></article>`).join('')||'Статья не найдена. '+getModules);
  }
  const d=await db(original.m.id);
  const exact=formOnly&&x.morph;
  const lemma=(byLemma||!x.strong)&&x.lemma;
  const where=(west?' FROM west WHERE ':' FROM words WHERE ')+(lemma?'lemma':'strong')+'=?'+(exact?' AND morph=?':'')+(bookOnly?' AND book_number=?':'');
  const params=[lemma||x.strong];if(exact)params.push(x.morph);if(bookOnly)params.push(b);
  const count=q(d,'SELECT count(*) n'+where,params)[0].n, size=40;
  hitPage=Math.max(0,Math.min(hitPage,Math.ceil(count/size)-1));
  const offset=size*hitPage;
  const rows=q(d,'SELECT book_number b,chapter c,verse v,word,morph'+where+' ORDER BY book_number,chapter,verse,'+(west?'rowid':'pos')+' LIMIT ? OFFSET ?',[...params,size,offset]);
  const pages=`<div class="pager"><button class="st action" data-hit-page="${hitPage-1}" ${offset?'':'disabled'}>‹ Назад</button><span>${count?offset+1:0}–${offset+rows.length} из ${count}</span><button class="st action" data-hit-page="${hitPage+1}" ${offset+size<count?'':'disabled'}>Далее ›</button></div>`;
  const main=S.main;
  const contexts=new Map();
  const src=await db(main);
  if(seq!==studySeq)return '';
  for(const r of rows){
   const k=nkey(r.b,r.c,r.v);
   if(!contexts.has(k))contexts.set(k,plain(q(src,'SELECT text FROM verses WHERE book_number=? AND chapter=? AND verse=? LIMIT 1',[r.b,r.c,r.v])[0]?.text||''))
  }
  const distribution=q(d,'SELECT book_number b,count(*) n'+where+' GROUP BY book_number ORDER BY n DESC,book_number',params);
  const chart=distribution.length>1?`<details class="comm"><summary>По книгам · ${distribution.length}</summary>${distribution.map(r=>`<div class="freq"><span>${esc(bkShort(r.b))}</span><meter min="0" max="${distribution[0].n}" value="${r.n}"></meter><b>${r.n}</b></div>`).join('')}</details>`:'';
  const grouped=new Map();
  for(const r of rows){
    const k=nkey(r.b,r.c,r.v);
    if(!grouped.has(k))grouped.set(k,{...r,forms:new Map(),total:0});
    const g=grouped.get(k);
    g.total++;g.forms.set(JSON.stringify([r.word,r.morph]),r);
  }
  return label+chart+`<p>Поиск по ${lemma?'лемме '+esc(lemma):'номеру Стронга'}</p>`+
    `<button class="st action" data-book-only="1" aria-pressed="${bookOnly}">${bookOnly?'Все книги':'Только '+esc(bkShort(b))}</button>`+
    (x.strong&&x.lemma?`<button class="st action" data-lemma-toggle="1">${lemma?'По Стронгу':'По лемме'}</button>`:'')+
    (x.morph?`<button class="st action" data-form-filter="1">${exact?'Все формы':'Только '+esc(x.morph)}</button>`:'')+pages+
    [...grouped.values()].map(r=>`<article data-go="${+r.b}:${+r.c}:${+r.v}"><b>${esc(refStr(r.b,r.c,r.v))}</b> ${r.total>1?'× '+r.total:''} · ${[...r.forms.values()].map(f=>'<bdi>'+esc(f.word)+'</bdi> · '+esc(f.morph)).join(' / ')}<p dir="auto">${esc((contexts.get(nkey(r.b,r.c,r.v))||'').replaceAll('&quot;',String.fromCharCode(34)))}</p></article>`).join('')+(rows.length>8?pages:'');
}
$('#ws').addEventListener('click',e=>{
  if(e.target.closest('button,a,.xm,.cmk'))return;
  const el=e.target.closest('.txt .v');
  if(!el||window.getSelection()?.toString())return;
  if(!studying){
    if(e.target.closest('[data-strong],.S'))return;
    selVerseAt(el,!activePane);
    if(linked&&activePane&&S.sel&&S.win.find(w=>w.id===activePane)?.t==='bible'){
      const target=$('#ws .secondary:not([hidden]) [data-v="'+S.sel.v+'"]');
      if(target&&!target.contains(el))target.scrollIntoView({block:'nearest'})
    }
    return;
  }
  selVerseAt(el,false);
  const code=e.target.closest('[data-strong],.S');
  if(code){
    e.stopPropagation();
    const id=code.dataset.strong||code.dataset.s;
    const key=lastVerse, token=studySeq;
    origWords(S.sel.b,S.sel.c,S.sel.v).then(o=>{
      if(token!==studySeq||lastVerse!==key)return;
      const index=Array.from(el.querySelectorAll('[data-strong]')).indexOf(code);
      const idx=o?.w[index]?.strong===id?index:(o?.w.findIndex(w=>w.strong===id)??-1);
      if(idx<0){strongPopup(id);return}
      selectedWord=idx;studyTab='words';paintStudy();
    }).catch(()=>toast('Не удалось открыть оригинал'));
  }
});


let activePane=LS.get(studying?'studyPane':'readPane',studying?'study':null);
let linked=LS.get('linked',true);
const paneKey=()=>studying?'studyPane':'readPane';
const sideList=()=>S.win.slice(1);
const paneTitle=w=>w.t==='bible'?abbr(S.mods.get(w.m)):WT[w.t];
const panelIcon=(key,label,attr,on=false)=>`<button ${attr} aria-label="${esc(label)}" class="${on?'chosen':''}">${ic(key)}<span>${esc(label)}</span></button>`;
const deck=document.createElement('section');
deck.id='deck';
deck.innerHTML='<div id="splitLine" role="separator" tabindex="0" aria-label="Размер окон" aria-valuemin="30" aria-valuemax="70"></div><div id="rail"></div>';
$('#ws').after(deck);
const axis=()=>innerWidth>=820||innerWidth>innerHeight?'x':'y';
function arrange(value){
 const dir=axis(), key='split-'+dir;
 const ratio=Math.max(30,Math.min(70,Number(value??LS.get(key,dir==='y'&&activePane==='study'?34:50))||50));
 const line=$('#splitLine');
 line.setAttribute('aria-orientation',dir==='x'?'vertical':'horizontal');
 line.setAttribute('aria-valuenow',Math.round(ratio));
 document.body.dataset.axis=dir;
 document.body.style.setProperty('--share',ratio+'%');
 document.body.style.setProperty('--other',(100-ratio)+'%');
 if(value!=null)LS.set(key,ratio);
}
{
 const line=$('#splitLine');
 line.onpointerdown=e=>{line.setPointerCapture(e.pointerId);e.preventDefault()};
 line.onpointermove=e=>{
  if(!line.hasPointerCapture(e.pointerId))return;
  const r=deck.getBoundingClientRect();
  arrange(100*(axis()==='x'?(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height));
 };
 line.ondblclick=()=>arrange(50);
 line.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();e.stopPropagation();arrange(+line.getAttribute('aria-valuenow')+(/Right|Down/.test(e.key)?5:-5))};
}
function focusPane(side=''){
 document.body.dataset.focus=side;
 $('#exitFocus')?.remove();
 if(!side)return;
 const el=document.createElement('button');el.id='exitFocus';el.textContent='↙ Вернуться';el.onclick=()=>focusPane();document.body.append(el);
}
const layouts=()=>LS.get('layouts',[]);
function layoutSheet(){
 const dlg=openSheet('Рабочие пространства',`<div class="pick">
 <form id="saveLayout"><input maxlength="40" required placeholder="Например, Подготовка проповеди"><button class="btn">Сохранить</button></form>
 ${layouts().map((a,i)=>`<div class="opened"><button class="choice" data-space="${i}"><span>${esc(a.name)}<small>${esc(refStr(a.pos.b,a.pos.c,a.sel?.v||1))}</small></span></button><button data-forget="${i}" aria-label="Удалить">${ic('x')}</button></div>`).join('')}</div>`);
 dlg.querySelector('form').onsubmit=e=>{
  e.preventDefault();const name=e.target.querySelector('input').value.trim();if(!name)return;
  saveWin();const items=layouts();
  items.unshift({name,pos:S.pos,sel:S.sel,studying,studyTab,linked,activePane,win:LS.get(studying?'studyWin':'win',[]),x:LS.get('split-x',50),y:LS.get('split-y',50)});
  if(LS.set('layouts',items))layoutSheet();
 };
}
function restoreSpace(i){
 const a=layouts()[i];if(!a)return;
 if(a.win.some(w=>w.t==='bible'&&!S.mods.has(w.m)))return toast('Сначала установите переводы этого пространства');
 saveWin();studying=a.studying;LS.set('mode',studying?'study':'read');studyTab=a.studyTab;LS.set('studyTab',studyTab);
 linked=a.linked;LS.set('linked',linked);LS.set('split-x',a.x);LS.set('split-y',a.y);
 S.pos=a.pos;S.sel=a.sel;S.win=a.win;S.navWin=null;persist();showPane(a.activePane);
}
function showPane(id){
 focusPane();
 const selected=$('#ws .primary .sel');
 const keep=selected&&selected.getBoundingClientRect().bottom>selected.closest('.wb').getBoundingClientRect().top&&selected.getBoundingClientRect().top<selected.closest('.wb').getBoundingClientRect().bottom;

 activePane=id;LS.set(paneKey(),id);S.panel=null;closeSheet();$('.pop')?.remove();saveWin();render();
 if(keep&&selected.isConnected)selected.scrollIntoView({block:'nearest'});
}
function createPane(type,m){
 let match=S.win.find(w=>w.t===type&&(type!=='bible'||w.m===m));
 if(match===S.win[0]&&match)return;
 if(!match){match={id:uid(),t:type,m};S.win.push(match)}
 if(!S.sel&&type!=='bible'){
  const body=$('#ws .wb');
  const first=body&&Array.from(body.querySelectorAll('.v[data-v]')).find(v=>v.getBoundingClientRect().bottom>body.getBoundingClientRect().top);
  if(first)S.sel={...S.pos,v:+first.dataset.v};
 }
 showPane(match.id);
}
function removePane(id){
 if(!sideList().some(w=>w.id===id))return;
 const pos=S.win.findIndex(w=>w.id===id);
 S.win.splice(pos,1);
 if(id===activePane)activePane=S.win[pos]?.id||sideList().at(-1)?.id||(studying?'study':'');
 showPane(activePane);
}
function paneSheet(){
 const main=S.win[0];
 const row=(icon,title,attr,hint='')=>`<button class="choice" ${attr}>${ic(icon)}<span>${esc(title)}${hint?`<small>${esc(hint)}</small>`:''}</span>${ic('right')}</button>`;
 const others=bibles().filter(m=>m.id!==main?.m&&m.present?.includes(S.pos.b));
 const tools=['cm','dic','nt'].map(k=>row(WICON[k],WT[k],`data-addwin="${k}"`,sideList().some(x=>x.t===k)?'Уже открыто':'')).join('');
 const open=sideList().map(w=>`<div class="opened">${row(WICON[w.t],paneTitle(w),`data-pane="${w.id}"`,w.id===activePane?'На экране':'')}<button data-wclose="${w.id}" aria-label="Закрыть ${esc(paneTitle(w))}">${ic('x')}</button></div>`).join('');
 const versions=others.map(m=>row('book',m.name,`data-compare="${esc(m.id)}"`,sideList().some(w=>w.m===m.id)?'Уже открыто':abbr(m))).join('');
 openSheet('Окна',`<div class="pick">
 ${open?`<div class="sector">Открытые вкладки</div>${open}${row('x','Закрыть все дополнительные окна','data-solo="1"')}`:''}
 ${bibleWins().filter(w=>S.mods.get(w.m)?.words).map(w=>row('book',paneTitle(w)+' · '+((w.il??S.set.tapWord)?'Обычный текст':'Подстрочник'),`data-il="${w.id}"`)).join('')}
 <div class="sector">Рядом с текстом</div>${tools}
 <div class="sector">Сравнить с переводом</div>${versions||row('mods','Загрузить перевод','data-panel="mods"')}
 ${sideList().some(w=>w.id===activePane&&w.t==='bible')?row('cols','Поменять переводы местами','data-flip="1"'):''}
 ${row('cols','Рабочие пространства','data-layouts="1"')}
 ${row('book','Чтение на весь экран','data-focus="main"')}
 ${activePane?row('cols','Второе окно на весь экран','data-focus="side"'):''}
 ${sideList().some(w=>w.t==='bible')?row('link',linked?'Прокрутка связана':'Прокрутка раздельная','data-linkpanes="1"'):''}
 </div>`);
}
function moreSheet(){
 const list=[['notes','Закладки и заметки','bm'],['reader','Библиотека','lib'],['mods','Модули','mods'],['rec','Диктофон','mic'],['show','Отображение текста','check'],['styles','Шрифт и тема','style'],['sync',S.user?.displayName||S.user?.email||'Войти через Google','user'],['ai','ИИ · Gemini','spark'],['data','Импорт и экспорт','data'],['settings','Настройки','gear'],['about','О программе','info']];
 openSheet('Ещё',`<div class="pick">${list.map(([k,l,i])=>`<button class="choice" ${k==='reader'?'data-act="reader"':`data-panel="${k}"`}>${ic(i)}<span>${esc(l)}</span>${ic('right')}</button>`).join('')}</div>`)
}
function renderTb(){
 modeRow();
 const w=S.win[0],m=S.mods.get(w?.m),{b,c}=S.pos;
 $('#tb').innerHTML=`<button data-wmod="${w?.id}" aria-label="Перевод" ${m?'':'disabled'}>${esc(abbr(m))}</button>
 <button data-act="books" class="chapter">${esc(bkShort(b,m))} ${c}<svg viewBox="0 0 20 20"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
 <button data-act="hback" aria-label="Вернуться к предыдущей главе" ${S.hist?.length?'':'disabled'}>${ic('hist')}</button>
 <button data-panel="search" aria-label="Поиск">${ic('search')}</button>`;
 $('#modeRow').innerHTML=panelIcon('book','Чтение','data-mode="read"',!studying)+panelIcon('dict','Разбор','data-mode="study"',studying)+panelIcon('cols','Окна','data-windows="1"',!!activePane&&activePane!=='study')+panelIcon('more',R.on?'Запись':'Ещё','data-morelist="1"');
}
let tabDrag;
const railTarget=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#rail [data-pane]');
$('#rail').addEventListener('pointerdown',e=>{
 const t=e.target.closest('[data-pane]');if(!t||t.dataset.pane==='study'||e.button!==0)return;
 tabDrag={t,id:e.pointerId,x:e.clientX,y:e.clientY};
});
$('#rail').addEventListener('pointermove',e=>{
 if(!tabDrag||tabDrag.id!==e.pointerId)return;
 if(Math.hypot(e.clientX-tabDrag.x,e.clientY-tabDrag.y)>9){
  tabDrag.t.setPointerCapture(e.pointerId);tabDrag.t.classList.add('dragging');
 }
});
$('#rail').addEventListener('pointercancel',()=>{tabDrag?.t.classList.remove('dragging');tabDrag=null});
$('#rail').addEventListener('pointerup',e=>{
 const start=tabDrag;tabDrag=null;if(!start?.t.classList.contains('dragging'))return;
 start.t.classList.remove('dragging');
 const from=S.win.findIndex(w=>w.id===start.t.dataset.pane),to=S.win.findIndex(w=>w.id===railTarget(e)?.dataset.pane);
 if(from>0&&to>0&&to!==from){S.win.splice(to,0,...S.win.splice(from,1));saveWin();renderRail()}
});
function renderRail(){
 const rail=$('#rail'),current=S.win.find(w=>w.id===activePane);
 let tabs=studying?`<button class="tab" data-pane="study" aria-pressed="${activePane==='study'}">Разбор</button>`:'';
 tabs+=sideList().map(w=>`<button class="tab" data-pane="${w.id}" aria-pressed="${activePane===w.id}">${esc(paneTitle(w))}${!linked&&w.t==='bible'?' · '+esc(bkShort(winPos(w).b,S.mods.get(w.m)))+' '+winPos(w).c+' ▾':''}</button>`).join('');
 if(activePane==='study'&&!sideList().length){
 rail.innerHTML='<button class="returnRead" data-mode="read">‹ К чтению</button><button class="returnRead" data-focus="side">Развернуть ⛶</button>';return}
 rail.innerHTML=`<div class="tablist">${tabs}</div>
 ${current?.t==='bible'?`<button class="linker" aria-pressed="${linked}" data-linkpanes="1" aria-label="Связать прокрутку">${ic('link')}</button>`:''}
 <button data-focus="side" aria-label="Развернуть второе окно">⛶</button><button data-windows="1" aria-label="Добавить окно">${ic('plus')}</button>
 <button aria-label="Закрыть активное окно" ${current?`data-wclose="${current.id}"`:'data-mode="read"'}>${ic('x')}</button>`;
 const a=rail.querySelector('[aria-pressed=true].tab');if(a)a.parentNode.scrollLeft=a.offsetLeft-12;
}
function renderWs(){
 const ws=$('#ws');arrange();
 if(!bibles().length){
  document.body.classList.remove('paired');$('#studyBox').hidden=true;
  ws.innerHTML='<div class="empty"><h2>Библиотека пуста</h2><p>Проверьте подключение или добавьте свой файл.</p><button class="btn" data-reload="1">Повторить загрузку</button> <button class="btn" data-panel="mods">Добавить перевод</button></div>';return;
 }
 if(linked)for(const w of bibleWins())delete w.pos;
 if(!sideList().some(w=>w.id===activePane))activePane=studying?'study':'';
 const pair=!!activePane;
 document.body.classList.toggle('paired',pair);
 $('#studyBox').hidden=activePane!=='study';
 renderRail();
 ws.querySelectorAll(':scope > *').forEach(el=>{if(!S.win.some(w=>w.id===el.dataset.w)){el.querySelector('.wb')?._observer?.disconnect();el.remove()}});
 for(const [i,w] of S.win.entries()){
  let el=ws.querySelector('[data-w="'+w.id+'"]');
  if(!el){el=document.createElement('section');el.className='win';el.dataset.w=w.id;el.innerHTML='<header class="wh"></header><div class="wb"></div>';ws.appendChild(el)}
  el.classList.toggle('primary',!i);el.classList.toggle('secondary',!!i);el.hidden=i>0&&w.id!==activePane;
  if(el.hidden)continue;
  if(i===0&&ws.firstElementChild!==el)ws.prepend(el);
  renderWin(w,i).then(()=>{
   if(i&&w.t==='bible'&&linked&&!el.hidden&&el.isConnected){
    const src=ws.querySelector('.primary .wb'),dst=el.querySelector('.wb');
    if(src&&src.offsetHeight&&dst.offsetHeight)syncTo(src,dst)
   }
  });
 }
}


deck.append($('#studyBox'));
studyStyle.textContent+=`
:root{--roof:calc(54px + env(safe-area-inset-top));--foot:calc(62px + env(safe-area-inset-bottom));--sea:#12675f;--pale:#dcefe9}
html[data-dark="1"]{--sea:#83d9c7;--pale:#1a3936}
body #tb,body #modeRow{position:fixed;left:0;right:0;display:flex;align-items:center;color:var(--ink);background:var(--panel);padding-inline:max(10px,calc((100vw - 1080px)/2));gap:4px}
body #tb{height:var(--roof);border-bottom:1px solid var(--line)}
body #tb button,body #modeRow button,#rail button,.pick button{display:flex;align-items:center;justify-content:center;gap:5px;background:none;border:0;color:inherit;min-width:40px;min-height:40px;font:600 14px system-ui;cursor:pointer;border-radius:11px}
body #tb button:disabled{opacity:.28}
body #tb button:first-child{background:var(--pale);color:var(--sea);padding:6px 12px;max-width:28vw;min-height:34px}
body #tb .chapter{font-size:18px;margin-right:auto}
body #tb .chapter svg{width:16px}
body #modeRow{top:auto;bottom:0;height:var(--foot);padding-block:4px calc(4px + env(safe-area-inset-bottom));border-top:1px solid var(--line);z-index:22}
body #modeRow button{flex:1;flex-direction:column;font-size:11px;padding:3px;gap:2px;color:var(--ink2);height:100%}
body #modeRow button.chosen,#rail button[aria-pressed=true]{background:var(--pale);color:var(--sea)}
#modeRow svg,#rail svg,.pick svg{width:21px;height:21px;flex:none}
body #ws,body #deck{position:fixed;inset:var(--roof) 0 var(--foot);padding:0;display:block;background:var(--bg)}
body #deck{pointer-events:none;background:none;z-index:13;display:none}
body.paired #deck{display:block}
#ws .win{position:absolute;inset:0;min-width:0;min-height:0}
#ws .wh,#ws .win[hidden],#studyBox[hidden],body #gm{display:none!important}
#ws .wb{min-height:0}
#ws .txt{max-width:755px;margin:auto;padding:8px clamp(16px,4vw,38px) 90px}
#ws .txt .ct{font:600 1.28em/1.25 Georgia,serif;color:var(--ink);margin:.5em 0 .7em}
#ws .txt .vn{font:600 .61em system-ui;vertical-align:super;margin-right:6px;color:var(--sea)}
#ws .txt .pen{display:none}
#ws .txt .v{cursor:pointer}
#ws .txt .v.sel{border-radius:4px}
#rail,#splitLine{position:absolute;pointer-events:auto;display:flex;align-items:center;justify-content:center;background:var(--panel);border-block:1px solid var(--line)}
#rail{height:46px;gap:1px;padding:2px 6px}
#rail .tablist{display:flex;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none;position:relative;gap:3px}
#rail button.tab{flex:none;padding-inline:12px;min-height:35px;font-size:13px}
#splitLine{touch-action:none;cursor:row-resize;z-index:4}
#splitLine:before{content:"";height:4px;width:48px;border-radius:5px;background:var(--ink3);opacity:.55}
body[data-axis=y].paired #ws .primary{bottom:calc(var(--other) + 8px)}
body[data-axis=y] #splitLine{left:0;right:0;top:calc(var(--share) - 8px);height:16px;border-bottom:0}
body[data-axis=y] #rail{left:0;right:0;top:calc(var(--share) + 8px);border-top:0}
body[data-axis=y] #ws .secondary{top:calc(var(--share) + 54px)}
body[data-axis=x].paired #ws .primary{right:calc(var(--other) + 7px)}
body[data-axis=x] #splitLine{cursor:col-resize;left:calc(var(--share) - 7px);width:14px;top:0;bottom:0;border-inline:1px solid var(--line)}
body[data-axis=x] #splitLine:before{height:44px;width:4px}
body[data-axis=x] #rail{left:calc(var(--share) + 7px);top:0;right:0}
body[data-axis=x] #ws .secondary{left:calc(var(--share) + 7px);top:46px}
body #studyBox{position:absolute;inset:0;background:var(--panel);color:var(--ink);width:auto;display:flex;flex-direction:column;pointer-events:auto;min-height:0;z-index:1;padding:0}
body[data-axis=y] #studyBox{top:calc(var(--share) + 54px)}
body[data-axis=x] #studyBox{left:calc(var(--share) + 7px);top:46px}
body #tb button{flex:none;height:40px}body #tb .chapter{flex:1;justify-content:flex-start;overflow:hidden}body #tb button:first-child{height:36px}body #studyBox nav button.st,body #studyBox .tools>*{flex:none}body #studyBox nav{flex:none;position:relative}
body #studyBox .tools{flex:none}
body #studyBox #studyBody{min-height:0}
.pick .choice{width:100%;text-align:left;min-height:48px;padding:8px 10px;gap:14px}
.pick .choice span{flex:1;min-width:0;overflow-wrap:anywhere}
.pick small{display:block;font-weight:400;color:var(--ink3);margin-top:2px}
.pick .choice svg:first-child{color:var(--sea)}
.pick .choice svg:last-child{width:15px;opacity:.5}
.pick .choice:hover{background:var(--pale)}
.pick .opened{display:flex}
.pick .opened .choice{flex:1}
.pick .sector{margin:12px 10px 4px;color:var(--ink3);font-size:12px;font-weight:600}
body #bar{bottom:calc(var(--foot) + 6px);width:calc(100% - 16px);max-width:400px;left:0;right:0;margin-inline:auto;display:none;transition:none}
body:not(.studying):not(.paired) #bar.open{display:block;transform:none}
body #bar .bar-in{display:grid;grid-template-columns:44px minmax(0,1.35fr) minmax(0,1fr) minmax(0,.86fr) 44px;gap:0;background:var(--panel);color:var(--ink);border-color:var(--line);padding:2px 3px}
body #bar .bar-in button{display:grid;place-items:center;color:var(--ink);min-width:0;min-height:44px;padding:0;font:600 clamp(12px,3.6vw,14px) system-ui}
body #bar .bar-in svg{width:19px;height:19px}
body #bar .bar-in .on{color:var(--sea)}
#actions .bar-in{background:transparent;color:var(--ink);flex-wrap:wrap;box-shadow:none;border:0;justify-content:center}
#actions .bar-in>*{color:var(--ink)}
#actions .dots{width:100%;justify-content:center;gap:12px;padding-block:8px}
#actions .bref{display:none}
#actions .ab{min-width:70px;padding:9px}
body .sc-h{background:var(--panel);color:var(--ink)}
body .sc-h .hb{color:var(--ink)}
body .sheet .sbody{padding-top:4px}
body .sheet-ov{z-index:42}
@media(max-height:470px){:root{--roof:44px;--foot:46px}body #modeRow button{flex-direction:row}body #modeRow{padding:0}body #studyBox .tools{padding:0 5px}}

`;
studyStyle.textContent+="body #studyBox nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;padding:4px}\nbody #studyBox nav button.st{min-width:0;font-size:clamp(11px,3.15vw,14px);padding:9px 0;overflow:hidden;text-overflow:ellipsis}\nbody #studyBox .tools{padding:3px 6px;font-size:12px}\nbody #studyBox .tools button.st{padding:6px 4px;font-size:12px}\n#studyBox{container-type:inline-size}\n@container(max-width:285px){body #studyBox nav{grid-template-columns:repeat(2,minmax(0,1fr))}body #studyBox .tools{flex-wrap:wrap}}\n.studyGrid{display:grid;grid-template-columns:1fr 1fr;gap:7px;padding:12px}\n.studyGrid button{white-space:normal;min-height:48px}\n#studyBody .subhead{font:600 18px Georgia;margin:0 0 12px}\n.pager,#saveLayout{display:flex;align-items:center;gap:5px;justify-content:space-between;font-size:13px}\n.pager button:disabled{opacity:.35}\n#saveLayout input,#libraryFilter{min-width:0;flex:1;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:16px system-ui;padding:12px;border-radius:10px}\n#storageWarn{position:fixed;bottom:8px;inset-inline:8px;background:#7c221e;color:white;padding:14px;z-index:10000}\n#storageWarn button{color:white;text-decoration:underline;padding:6px}\nbody[data-focus=main] #deck,body[data-focus=side] .primary,body[data-focus=main] .secondary,body[data-focus=side] #splitLine,body[data-focus=main] #modeRow,body[data-focus=side] #modeRow{display:none!important}\nbody[data-focus=main] #ws .primary{inset:0!important}\nbody[data-focus=side] #rail{inset:0 0 auto}\nbody[data-focus=side] #studyBox,body[data-focus=side] #ws .secondary{inset:46px 0 0!important}\nbody[data-focus=main],body[data-focus=side]{--foot:0px}\n#exitFocus{position:fixed;right:12px;bottom:18px;z-index:25;border-radius:24px;background:var(--sea);color:var(--panel);padding:10px 16px;box-shadow:0 3px 15px #0002}\n#studyBody{padding-bottom:72px}\n#rd .libsearch{display:flex;padding:12px}\n#rd .rdlib[hidden]{display:none}\n#rd #libResults{padding-inline:16px}\n#rd .libhit{display:grid;text-align:left;padding:12px 0;border-bottom:1px solid var(--line);color:var(--ink);width:100%;gap:5px}\n#rd .libhit span{font:16px/1.5 Georgia;overflow-wrap:anywhere}\n#rd .rdcov{font:26px Georgia;overflow:hidden;color:#fff}\n#rd .rdcov img{width:100%;height:100%;object-fit:cover}\n#rd .booklink{border:1px solid var(--line);color:var(--sea);padding:10px;margin:8px;border-radius:12px;font:600 14px system-ui}\n.source{display:grid;gap:5px;margin-block:14px;font-weight:bold}\n.source select{background:var(--bg);color:var(--ink);padding:10px;font:15px system-ui;border:1px solid var(--line);min-width:0;border-radius:10px}\n#toast{pointer-events:none;bottom:calc(var(--foot) + 12px)}\n#jumpForm{display:flex;gap:8px;margin:4px 8px 14px}\n#jumpForm input{min-width:0;flex:1;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:12px;font:16px system-ui;padding:10px}\n#rail button.dragging{outline:2px solid var(--sea);outline-offset:-2px}\n#rail button.tab{user-select:none}\n#rail .tablist{padding-block:3px}\n";
/* ---------------- запуск ---------------- */
(async () => {
  applyStyle();
  $('#ws').innerHTML = '<div class="empty"><span class="spin"></span><p>Открываю библиотеку…</p></div>';
  try {await sqlReady} catch {$('#ws').innerHTML = '<div class="empty"><h2>Нет связи</h2><p>Для первого запуска нужен интернет.</p><button class="btn" data-reload="1">Повторить</button></div>'; return}
  const keys = await idb.keys('mods').catch(()=>null);if(!keys){$('#ws').innerHTML='<div class="empty"><p>Хранилище недоступно</p><button data-reload="1" class="btn">Повторить</button></div>';return}
  const saved = new Map(LS.get('mods', []).map(m => [m.id, m]));
  for (const id of keys) {S.mods.set(id, Object.assign({id}, saved.get(id))); try {await loadMeta(id); if (saved.get(id)?.name) S.mods.get(id).name = saved.get(id).name} catch (e) {S.mods.delete(id);console.warn(id, e);toast("Не удалось открыть модуль "+id)}}
  if ((!keys.length||LS.get('seedPending',false))&&!LS.get('skipSeed',false)) {
    LS.set('seedPending',true); S.seeding = true;
    $('#ws').innerHTML = `<div class="empty"><h2>Загружаю базовые модули</h2><p>Синодальный перевод, KJV, греческий НЗ, лексиконы Стронга и перекрёстные ссылки. Один раз, около 15 МБ.</p><div class="bar" style="max-width:320px;margin:16px auto"><i id="seedBar"></i></div></div>`;
    const auto = CATALOG.filter(c => c.auto&&!S.mods.get(c.id)?.type); let i = 0;
    for (const c of auto) {await download(c); $('#seedBar') && ($('#seedBar').style.width = (++i / auto.length * 100) + '%')}
    S.seeding = false;
    const missing=auto.filter(c=>!S.mods.get(c.id)?.type);
    LS.set('seedPending',!!missing.length);LS.set('seeded',!missing.length);
    if(missing.length&&bibles().length)toast('Не загрузилось модулей: '+missing.length+'. Повторим при запуске.',6000);

  }
  render();
  if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
  if (location.hash === '#reader') openReader();
  fb().catch(() => syncState('без синхронизации'));
  if ('serviceWorker' in navigator && (location.protocol === 'https:'||location.hostname==='localhost') && !/claude/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
document.addEventListener('click', e => {const b = e.target.closest('[data-elreset]'); if (b) {delete (S.set.el || {})[b.dataset.elreset]; saveSet(); applyStyle(); const B = document.getElementById('scb'); if (B) pStyles(B)}});

/* ---------- синхронная прокрутка окон Библии ---------- */
let SYNCING = false;
function syncMap(body) {
  const key = body.scrollHeight + ':' + body.clientHeight + ':' + body.clientWidth;
  if (body._mk === key && body._mp) return body._mp;
  const max = Math.max(0, body.scrollHeight - body.clientHeight), base = body.getBoundingClientRect().top - body.scrollTop;
  const m = new Map(); let last = -1;
  for (const e of body.querySelectorAll('.v[data-v]')) {const v = +e.dataset.v; if (m.has(v)) continue; const t = Math.min(max, Math.max(last, e.getBoundingClientRect().top - base)); m.set(v, t); last = t}
  body._mk = key; body._mp = {m, max}; return body._mp;
}
function syncTo(src, dst) {
  const A = syncMap(src), B = syncMap(dst); const s = src.scrollTop;
  const xs = [0], ys = [0];
  for (const [v, t] of A.m) {const u = B.m.get(v); if (u == null || t <= xs[xs.length - 1]) continue; xs.push(t); ys.push(Math.max(u, ys[ys.length - 1]))}
  if (A.max > xs[xs.length - 1]) {xs.push(A.max); ys.push(Math.max(B.max, ys[ys.length - 1]))}
  let i = 0; while (i < xs.length - 2 && s >= xs[i + 1]) i++;
  const dx = xs[i + 1] - xs[i]; const f = dx > 0 ? Math.min(1, Math.max(0, (s - xs[i]) / dx)) : 0;
  const y = xs.length < 2 ? s : ys[i] + f * (ys[i + 1] - ys[i]);
  if (Math.abs(dst.scrollTop - y) < 0.5) return;
  dst._set = y; dst.scrollTop = y;
}
function bindSync(body, w) {
  if (body._sync) return; body._sync = true;
  body._width=body.clientWidth;
  const observer=new ResizeObserver(()=>{
    if(!body.clientWidth||body._width===body.clientWidth)return;
    body._width=body.clientWidth;
    const a=body._anchor;
    if(!a||(linked&&w.id!==S.win[0]?.id))return;
    const v=body.querySelector('.v[data-v="'+a.v+'"]');
    if(v)body.scrollTop+=v.getBoundingClientRect().top-body.getBoundingClientRect().top-Math.max(1-v.offsetHeight,a.delta);
  });
  observer.observe(body);body._observer=observer;
  body.addEventListener('scroll', () => {
    if (body._set != null && Math.abs(body.scrollTop - body._set) < 2) {body._set = null; return}
    const P = winPos(w);
    if(body.offsetHeight&&body.clientWidth===body._width){
      const top=body.getBoundingClientRect().top;
      const v=Array.from(body.querySelectorAll('.v[data-v]')).find(el=>el.getBoundingClientRect().bottom>top);
      body._anchor=v?{v:v.dataset.v,delta:v.getBoundingClientRect().top-top}:null;
      if(body._anchor&&S.win.includes(w)){
        w.anchor={...P,...body._anchor};clearTimeout(scrollSave);scrollSave=setTimeout(saveWin,180);
      }
    }
    for (const o of bibleWins()) {
      if (!linked || !body.offsetHeight || o.id === w.id) continue; const Q = winPos(o); if (Q.b !== P.b || Q.c !== P.c) continue;
      const ob = (o._wb && o._wb.isConnected) ? o._wb : (o._wb = document.querySelector(`.win[data-w="${o.id}"] .wb`)); if (ob?.offsetHeight) syncTo(body, ob);
    }
  }, {passive: true});
}

/* ---------- удержание стиха = панель действий ---------- */
{
  const ws = $('#ws'); let lp = null, fired = 0;
  ws.addEventListener('pointerdown', e => {
    const v = e.target.closest('.txt .v'); if (!v || e.target.closest('button,.xm,.cmk,a') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    v.classList.add('press'); lp = {v, x: e.clientX, y: e.clientY, t: setTimeout(() => {fired = Date.now(); try {navigator.vibrate && navigator.vibrate(30)} catch {} v.classList.remove('press'); selVerseAt(v, false);const first=e.target.closest(".rw");if(first)pickText(v,first);else openSheet(refStr(S.sel.b,S.sel.c,S.sel.v),'<div id="actions">'+verseActions+'</div>'); lp = null}, 420)};
  });
  const cancel = () => {if (lp) {clearTimeout(lp.t); lp.v.classList.remove('press'); lp = null}};
  ws.addEventListener('pointermove', e => {if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 10) cancel()});
  ws.addEventListener('pointerup', cancel); ws.addEventListener('pointercancel', cancel); ws.addEventListener('scroll', cancel, true);
  // Touch release may target the newly opened sheet, outside the reader.
  document.addEventListener('pointerdown',()=>{fired=0;cancel()},true);
  document.addEventListener('pointerup',()=>{if(fired)fired=Date.now()},true);
  document.addEventListener('click', e => {if (fired && Date.now() - fired < 650) {e.stopImmediatePropagation(); e.preventDefault(); fired = 0}}, true);
  ws.addEventListener('contextmenu', e => {if (e.target.closest('.txt')) e.preventDefault()});
}
// Word boundaries belong to one rendering of a module. Never align translations by position.
const markColors=['','#ffe08b','#a2e2bd','#b7dafe','#ffbad0','#d8bcff'];
function prepareWords(body,id,b,c){
 const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT), nodes=[];
 for(let n;n=walker.nextNode();)if(n.parentElement.closest('.v')&&!n.parentElement.closest('button,a,.vn,.il,.tw,sup,.xm,.fn,.nt,.S,.M'))nodes.push(n);
 for(const n of nodes){
   const f=document.createDocumentFragment();let i=0;
   for(const m of n.data.matchAll(/[\p{L}\p{M}\p{N}]+(?:[’'‑-][\p{L}\p{M}\p{N}]+)*/gu)){
     const s=document.createElement('span');s.className='rw';s.textContent=m[0];
     f.append(n.data.slice(i,m.index),s);i=m.index+m[0].length;
   }
   if(i){f.append(n.data.slice(i));n.replaceWith(f)}
 }
 for(const el of body.querySelectorAll('.txt .v')){
   const tokens=[...el.querySelectorAll('.rw,.tw,.iw')];
   let hash=2166136261;
   tokens.forEach((x,i)=>{
     x.classList.add('rw');x.dataset.pos=i;x.setAttribute('role','button');x.tabIndex=i?-1:0;
     x.dataset.surface=x.querySelector('b')?.textContent||x.firstChild.textContent;
     for(const ch of x.dataset.surface+' ')hash=Math.imul(hash^ch.codePointAt(0),16777619);
   });
   el.dataset.fragment=id+'/'+hash;
   for(const r of S.notes.get(nkey(b,c,+el.dataset.v))?.fragments||[]){
     if(r.key===el.dataset.fragment&&markColors[r.color])for(const x of tokens.slice(r.start,r.end+1)){
       x.style.backgroundColor=markColors[r.color];x.style.color='#192623';x.style.borderRadius='3px';
     }
   }
 }
}
function pickText(el,first){
 const {b,c,v}=S.sel, tokens=[...el.querySelectorAll('.rw')], key=el.dataset.fragment;
 let start=+first.dataset.pos, end=start, value='';
 const sheet=openSheet(refStr(b,c,v),`<div class="wc"><small>Нажмите последнее слово фразы. Можно выбрать и в обратную сторону.</small>
 <div class="phrase" dir="auto"></div><div class="wcRow"><button data-pick="all">Весь стих</button><button data-pick="reset">Заново</button></div>
 <div class="wcRow">${markColors.map((color,i)=>`<button data-colorpick="${i}" aria-label="${['Снять выделение','Жёлтый','Зелёный','Голубой','Розовый','Сиреневый'][i]}" style="${i?'background:'+color:''}">${i?'':'×'}</button>`).join('')}</div>
 <div class="wcRow"><button data-pick="copy">Копировать</button><button data-pick="note">В заметку</button><button data-actions="1">Ещё</button></div></div>`);
 const view=sheet.querySelector('.phrase'), clone=el.cloneNode(true);
 clone.querySelectorAll('.vn,sup,.xm,button,.fn,.nt').forEach(x=>x.remove());
 clone.querySelectorAll('.rw').forEach(x=>{x.textContent=x.dataset.surface;if(x.matches('.iw'))x.after(' ')});
 view.append(...clone.childNodes);
 const words=[...view.querySelectorAll('.rw')];
 function update(){
   const a=Math.min(start,end),z=Math.max(start,end);
   words.forEach((x,i)=>{x.classList.toggle('picked',i>=a&&i<=z);x.tabIndex=0});
   const range=document.createRange();range.setStartBefore(words[a]);range.setEndAfter(words[z]);
   value=(a===0&&z===tokens.length-1?view.textContent:range.toString()).replace(/\u2060/g,'').trim();
   sheet.querySelectorAll('[data-colorpick],[data-pick=copy],[data-pick=note]').forEach(x=>x.disabled=start<0);
 }
 update();
 sheet.addEventListener('click',async e=>{
   const btn=e.target.closest('[data-pos],[data-colorpick],[data-pick]');if(!btn)return;
   const {pos,colorpick,pick}=btn.dataset, old=S.notes.get(nkey(b,c,v))||{};
   if(pos!=null){if(start<0)start=+pos;end=+pos;update();return}
   if(pick==='all'){start=0;end=words.length-1;update();return}
   if(pick==='reset'){start=end=-1;words.forEach(x=>x.classList.remove('picked'));sheet.querySelectorAll('[data-colorpick],[data-pick=copy],[data-pick=note]').forEach(x=>x.disabled=true);return}
   if(pick==='copy'){try{await navigator.clipboard.writeText(value);closeSheet();toast('Скопировано')}catch{openSheet('Скопируйте фразу','<textarea readonly class="note">'+esc(value)+'</textarea>').querySelector('textarea').select()}return}
   if(pick==='note'){setNote(b,c,v,{text:[old.text,'«'+value+'»'].filter(Boolean).join('\n')});render();balloon('nt');return}
   if(colorpick!=null){
     const a=Math.min(start,end),z=Math.max(start,end),fragments=[];
     for(const r of old.fragments||[]){
       if(r.key!==key||r.end<a||r.start>z){fragments.push(r);continue}
       if(r.start<a)fragments.push({...r,end:a-1});
       if(r.end>z)fragments.push({...r,start:z+1});
     }
     if(+colorpick)fragments.push({key,start:a,end:z,color:+colorpick});
     setNote(b,c,v,{fragments});closeSheet();render();
   }
 });
}
function simpleMorph(code,he){
 let text=morph(code,he);
 for(const [a,b] of Object.entries({'сущ.':'существительное','прил.':'прилагательное','местоим.':'местоимение','им. п.':'именительный падеж','род. п.':'родительный падеж','дат. п.':'дательный падеж','вин. п.':'винительный падеж','зват. п.':'звательный падеж','ед. ч.':'единственное число','мн. ч.':'множественное число','ед.ч.':'единственное число','мн.ч.':'множественное число','м.р.':'мужской род','ж.р.':'женский род','ср.р.':'средний род','действ.':'действительный','страд.':'страдательный','изъяв.':'изъявительное наклонение','повел.':'повелительное наклонение','сослаг.':'сослагательное наклонение',' л.':' лицо'}))text=text.replaceAll(a,b);
 return text;
}
async function wordCard(x){
 const el=x.closest('.v'),word=x.dataset.surface,id=S.win.find(w=>w.id===el.closest('.win').dataset.w)?.m;
 selVerseAt(el,false);
 const {b,c,v}=S.sel,ref=refStr(b,c,v),code=x.dataset.strong||x.nextSibling?.dataset?.s;
 const sheet=openSheet(word,`<div class="wc"><small>${esc(ref)} · ${esc(id)}</small>
 <div class="wcRow"><button data-wc="find">Найти в Библии</button><button data-wc="pick">Выделить фразу</button></div>
 <div class="wResult">Загрузка…</div></div>`);
 const out=sheet.querySelector('.wResult');
 let index=0,seq=0,o;
 sheet.addEventListener('click',e=>{
   const btn=e.target.closest('[data-wc],[data-orig]');if(!btn)return;
   const {wc,orig}=btn.dataset;
   if(wc==='pick')return pickText(el,x);
   if(wc==='find'){closeSheet();S.srch={q:word,id,scope:'all',res:null};S.panel='search';renderPanel();$('#sForm')?.requestSubmit();return}
   if(orig!=null){detail(+orig);return}
   if(wc==='list'){list();return}
   if(wc==='study'||wc==='hits'){
     lastVerse=[b,c,v].join(':');selectedWord=index;formOnly=false;hitPage=0;studyTab=wc==='hits'?'hits':'words';
     closeSheet();if(studying)showPane('study');else changeMode(true);
   }
 });
 function list(){
   seq++;
   out.innerHTML='<b>Оригинал стиха</b><p>У этого слова нет точной привязки. Выберите слово оригинала для разбора.</p><div class="wcTokens">'+o.w.map((r,i)=>`<button data-orig="${i}"><b dir="auto">${esc(r.word)}</b><small>${esc(r.gloss||r.translit||'')}</small></button>`).join('')+'</div>';
 }
 async function detail(i,label=''){
   const ticket=++seq;index=i;const r=o.w[i];
   out.innerHTML=`<small>${esc(label)}</small><h2 dir="auto">${esc(r.word)}</h2><div>${esc([r.translit,r.gloss].filter(Boolean).join(' · '))}</div>
   <p>${esc(r.morph?simpleMorph(r.morph,!isNT(b)):'')}</p><small>${esc([r.lemma,r.strong].filter(Boolean).join(' · '))}</small>
   <div class="wLex"></div><div class="wcRow"><button data-wc="list">Оригинал</button><button data-wc="study">Разбор</button><button data-wc="hits">Где ещё</button></div>`;
   const entries=r.strong?await lexicon(r.strong).catch(()=>[]):[];
   if(ticket===seq&&entries.length)out.querySelector('.wLex').innerHTML='<b>'+esc(entries[0].m.name)+'</b><br>'+esc(plain(entries[0].r.definition).slice(0,350));
 }
 o=await origWords(b,c,v).catch(()=>null);
 if(!sheet.isConnected)return;
 if(!o&&code){const entries=await lexicon(code).catch(()=>[]);out.innerHTML='<b>'+esc(code)+'</b>'+(entries.length?safeHtml(entries[0].r.definition):'<p>Добавьте словарь для разбора.</p>'+getModules);return}
 if(!o){out.innerHTML='<p>Для разбора стиха нужен модуль оригинала с разметкой.</p>'+getModules;return}
 const norm=s=>String(s||'').normalize('NFC').toLowerCase();
 const exact=o.w.map((r,i)=>({r,i})).filter(({r})=>code?norm(r.strong)===norm(code):norm(r.word)===norm(word));
 if(o.m.id===id&&x.hasAttribute('data-strong')&&o.w[x.dataset.pos]?.strong===code)return detail(+x.dataset.pos);
 if(exact.length===1)return detail(exact[0].i);
 const guesses=o.w.map((r,i)=>({r,i})).filter(({r})=>norm(r.gloss)===norm(word));
 if(!code&&guesses.length&&new Set(guesses.map(({r})=>[r.strong,r.word,r.morph].join('|'))).size===1)return detail(guesses[0].i,'Возможное соответствие по переводу');
 list();
}
$('#ws').addEventListener('click',e=>{
 const x=e.target.closest('.txt .v .rw');if(!x||window.getSelection()?.toString())return;
 e.stopImmediatePropagation();e.preventDefault();wordCard(x).catch(()=>toast('Не удалось открыть слово'));
},true);
document.addEventListener('keydown',e=>{
 const x=e.target.closest('.rw');if(!x)return;
 if(e.key==='Enter'||e.key===' '){e.preventDefault();x.click()}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
   const items=[...x.closest('.v,.phrase').querySelectorAll('.rw')];
   const next=items[items.indexOf(x)+(e.key==='ArrowRight'?1:-1)];
   if(next){e.preventDefault();next.focus()}
 }
});


studyStyle.textContent+=`
.bwrow{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13px;padding:12px 0;border-bottom:1px solid var(--line)}.bwrow span{font:22px Georgia,serif}
body #studyBox nav{grid-template-columns:1.15fr 1.55fr 1.08fr .7fr;padding:4px 6px}
body #studyBox nav button.st{font-size:clamp(11px,3.15vw,14px);min-height:42px}
body #rail:has(.returnRead){justify-content:space-between;padding:0 12px}
body #rail button.returnRead{width:auto;color:var(--sea);font:600 14px system-ui;padding:0 8px;min-height:40px}
#studyBox .tools{justify-content:space-between;gap:0}
#studyBox .tools button.st{font-size:clamp(11px,3.2vw,14px);min-height:38px;color:var(--sea)}
#studyBox .tools b{margin:0}
#studyBody article p{line-height:1.6}
#studyBody .bwrow span{color:var(--sea)}
`;

studyStyle.textContent+=`
.freq{display:grid;grid-template-columns:5em 1fr 4em;align-items:center;gap:8px;padding:6px 0}.freq meter{width:100%;accent-color:var(--sea)}.freq b{text-align:right}
#studyBody .insight{padding:12px 14px;border:1px solid var(--line);border-radius:15px;background:var(--bg);line-height:1.48;margin-bottom:8px}
#studyBody .insight strong{font:27px/1.3 Georgia,serif;color:var(--sea)}
#studyBody .vhead{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
#studyBody .insight .action,#studyBody .vhead .action{margin:6px 5px 0 0;padding:8px 10px;min-height:40px;color:var(--sea);border-color:var(--sea)}
#studyBody .tiles{gap:5px;margin-top:5px}
#studyBody .tiles button.tile{flex-grow:1;background:transparent;border:1px solid transparent;padding:7px 8px}
#studyBody .tiles button.related{border-color:var(--sea)}
#studyBody .tiles button[aria-pressed=true],#studyBox .tools button[aria-pressed=true],#studyBody button.st[aria-pressed=true]{background:#126b62;color:white}
#studyBody .tile small{font-weight:400}
#studyBody .comm{border-bottom:1px solid var(--line);padding:6px 0}
#studyBody .comm summary{cursor:pointer;color:var(--sea);padding:12px 0;font-weight:600}
#studyBody .comm div{font:18px/1.56 Georgia,serif}
#studyBox .tools{overflow-wrap:anywhere;flex-wrap:wrap}
#studyBox .tools button.st{min-height:40px;padding:5px}
`;
studyStyle.textContent+=`
#sheet .sbody:has(.textPick){display:flex;min-height:0;padding:4px 14px 14px}
.textPick{display:flex;flex-direction:column;min-width:0;width:100%;gap:6px}
.textPick>*{flex:none}
.textHint{margin:6px 2px;font-size:14px;line-height:1.42}
.textTop{display:flex;justify-content:space-between;gap:4px;flex-wrap:wrap}
.textTop button,.textAdd,.textSetup{min-height:44px;font-weight:600;color:var(--sea);font-size:14px;padding:5px 6px}
.textRows{overflow:auto;overscroll-behavior:contain;min-height:0;flex:0 1 auto}
.textRow:not([hidden]){width:100%;display:grid;grid-template-columns:23% 1fr 26px;align-items:center;gap:9px;text-align:left;min-height:56px;padding:11px 8px;border-bottom:1px solid var(--line);color:var(--ink);overflow-wrap:anywhere;cursor:pointer}
.textRow strong,.textRow i{color:var(--sea);font:700 15px system-ui}
.textRow span{font:14px/1.4 system-ui}
.textRow[aria-pressed=true]{background:var(--bg2);border-radius:12px}
.textRow input[type=checkbox]{width:22px;height:22px;accent-color:var(--sea);margin:0;cursor:pointer}
.textFilter{width:100%;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--panel);color:var(--ink);font-size:16px}
.textDone{width:100%;min-height:46px;margin-top:5px}
.textDone:disabled{opacity:.55}
@media(max-height:500px){.textHint{display:none}.textTop button,.textAdd{min-height:34px}.textPick{gap:2px}}
`;
