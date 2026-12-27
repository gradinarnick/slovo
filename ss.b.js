  const oldA = data.a, oldM = data.m, newA = {}, newM = {}, used = new Set(), done = new Set(), orph = [];
  if (oldA.g != null) newA.g = oldA.g;
  const keys = Object.keys(oldA).filter(k => k !== 'g' && oldA[k].trim());
  for (const k of keys) {
    const m = /^q(\d+)$/.exec(k);
    if (m && +m[1] < qt.length && (!oldM[k] || sn(oldM[k]) === sn(qt[+m[1]]))) {newA[k] = oldA[k]; newM[k] = qt[+m[1]].slice(0, 300); used.add(+m[1]); done.add(k)}
  }
  for (const k of keys) {
    if (done.has(k)) continue;
    const j = oldM[k] ? qt.findIndex((t, i) => !used.has(i) && sn(t) === sn(oldM[k])) : -1;
    if (j >= 0) {newA['q' + j] = oldA[k]; newM['q' + j] = qt[j].slice(0, 300); used.add(j)}
    else {let ok = /^o/.test(k) ? k : 'o' + k; while (ok in newA) ok += 'x'; newA[ok] = oldA[k]; if (oldM[k]) newM[ok] = oldM[k]; orph.push(ok)}
  }
  data.a = newA; data.m = newM;
  blocks.forEach((el, n) => {
    const w = mk('q' + n, 'Мой ответ', qt[n]);
    if (el.tagName === 'LI') el.append(w); else el.after(w);
  });
  b.append(mk('g', 'Мои заметки к дню'));
  orph.forEach(k => b.append(mk(k, 'Ответ к прежнему вопросу', newM[k] || 'вопрос изменился')));
  growAll(b);
  // выделения: ищем заново по тексту и контексту; старый формат переводим на якоря
  const full = ftext();
  data.h.forEach(h => {
    if (typeof h.x !== 'string') {if (h.s >= 0 && h.e <= full.length && h.s < h.e) anchor(h, full); else {h.o = 1; h.x = h.x || ''}; return}
    const r = resolve(h, full);
    if (r) {h.s = r[0]; h.e = r[1]; h.p = full.slice(Math.max(0, r[0] - CTX), r[0]); h.n = full.slice(r[1], r[1] + CTX); delete h.o}
    else {h.o = 1}
  });
  data.h.forEach((h, i) => applyHl(h, i));
  renderOrph();
  cur.meta.qn = blocks.length;
  syncUndo();
  if (had && (JSON.stringify([data.a, data.m, data.h, data.qn]) !== before || data.qn !== blocks.length || !data.t)) saveCur();
}

// ---------- палитра ----------
const pal = document.createElement('div');
pal.id = 'ssPal'; pal.setAttribute('role', 'toolbar'); pal.setAttribute('aria-label', 'Выделение цветом');
pal.innerHTML = [1, 2, 3, 4, 5].map(c => `<button class="c${c}" data-c="${c}" aria-label="Цвет: ${COLORS[c]}"></button>`).join('') + '<button data-c="0" aria-label="Снять выделение">✕</button><button data-ssundo aria-label="Отменить последнее действие" disabled>↶</button>';
document.body.append(pal);
const showPal = () => {clearTimeout(palT); pal.classList.add('on')};
const hidePal = now => {
  clearTimeout(palT);
  const run = () => {if (!now && pal.contains(document.activeElement)) return; pal.classList.remove('on'); pend = null; ctx = null};
  if (now) run(); else palT = setTimeout(run, 350);
};
function applyColor(c) {
  if (!cur) return;
  const full = ftext();
  if (ctx != null) {
    const h = cur.data.h[ctx.i];
    if (!h) return;
    pushHist();
    if (c) h.c = c; else cur.data.h.splice(ctx.i, 1);
  } else if (pend && pend.e > pend.s) {
    pushHist();
    subtract(pend.s, pend.e, full);
    if (c) cur.data.h.push(anchor({s: pend.s, e: pend.e, c}, full));
  } else return;
  pend = null; ctx = null;
  saveCur(true); repaintHl();
  try {getSelection().removeAllRanges()} catch {}
  hidePal(true);
}
pal.addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b || !cur) return;
  e.preventDefault();
  if (b.dataset.ssundo != null) {undo(); return}
  if (selT) {clearTimeout(selT); selT = 0; onSel()}
  applyColor(+b.dataset.c);
});
pal.addEventListener('click', e => { // клавиатура и скринридер: click без pointerdown
  const b = e.target.closest('button'); if (!b || !cur || e.detail !== 0) return;
  if (b.dataset.ssundo != null) undo(); else applyColor(+b.dataset.c);
});
let selT = 0;
document.addEventListener('selectionchange', () => {
  if (!open) return;
  clearTimeout(selT); selT = setTimeout(onSel, 90);
});
function onSel() {
  if (!open) return;
  const sel = getSelection(), b = bodyEl();
  if (!b || !sel.rangeCount || sel.isCollapsed) {if (pal.classList.contains('on') && ctx == null) hidePal(); return}
  const r = sel.getRangeAt(0);
  if (!b.contains(r.commonAncestorContainer) || (r.commonAncestorContainer.parentElement || r.commonAncestorContainer).closest?.('.ssans')) {hidePal(); return}
  const all = tnodes();
  const s = offOf(r.startContainer, r.startOffset, all), e = offOf(r.endContainer, r.endOffset, all);
  if (e > s) {pend = {s, e}; ctx = null; showPal()}
}
root.addEventListener('input', e => {
  const t = e.target.closest('textarea.ssta'); if (!t || !cur) return;
  grow(t);
  const k = t.dataset.ssta;
  if (t.value) {cur.data.a[k] = t.value; const q = t.closest('.ssans')?.dataset.q; if (q) cur.data.m[k] = q.slice(0, 300)}
  else {delete cur.data.a[k]; delete cur.data.m[k]}
  saveCur();
});
root.addEventListener('click', e => {
  const m = e.target.closest('mark.ssh');
  if (!m || !getSelection().isCollapsed) return;
  ctx = {i: +m.dataset.i}; pend = null; showPal();
  clearTimeout(palT); palT = setTimeout(() => {if (ctx) hidePal(true)}, 6000);
});
const closeWatch = new MutationObserver(() => {if (!open) {flushNow(); hidePal(true)}});
closeWatch.observe(root, {attributes: true, attributeFilter: ['class']});
root.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('mark.ssh')) {e.preventDefault(); e.target.click()}
});
document.addEventListener('keydown', e => {
  if (!open) return;
  if (e.key === 'Escape') {
    if (pop.classList.contains('on')) {closePop(true); e.preventDefault()}
    else if (out.classList.contains('on')) {closeOut(); e.preventDefault()}
    else if (document.getElementById('ssQ')?.classList.contains('on') || document.getElementById('ssSrch')?.classList.contains('on')) {
      document.getElementById('ssQ').classList.remove('on'); document.getElementById('ssSrch').classList.remove('on'); e.preventDefault();
    }
    else if (pal.classList.contains('on')) {hidePal(true); pend = null; ctx = null}
    return;
  }
  if (e.target.closest?.('textarea,input,select')) return;
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'z' || e.key === 'я') && view?.startsWith('day:')) {e.preventDefault(); undo(); return}
  if (/^[0-5]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && pal.classList.contains('on')) {e.preventDefault(); applyColor(+e.key)}
});
// свайп влево/вправо на странице дня: следующий/предыдущий день
let tp = null;
root.addEventListener('touchstart', e => {
  const t = e.touches[0];
  if (!view?.startsWith('day:') || e.touches.length !== 1 || e.target.closest('textarea,mark,.sstools,a,.ssorph') || t.clientX < 28 || t.clientX > innerWidth - 28) {tp = null; return}
  tp = {x: t.clientX, y: t.clientY, t: Date.now()};
}, {passive: true});
root.addEventListener('touchend', e => {
  if (!tp) return;
  const t = e.changedTouches[0], dx = t.clientX - tp.x, dy = t.clientY - tp.y, dt = Date.now() - tp.t; tp = null;
  if (dt > 700 || Math.abs(dx) < 80 || Math.abs(dy) > Math.abs(dx) * .5) return;
  if (!getSelection().isCollapsed || pal.classList.contains('on')) return;
  const nb = root.querySelectorAll('.nav [data-ssd]'), btn = nb[dx < 0 ? 1 : 0];
  if (btn && !btn.disabled) btn.click();
}, {passive: true});

// ---------- сводка, индикаторы ----------
function allNotes() {
  flushNow();
  if (nidx) return nidx;
  const keys = new Set(Object.keys(nmem));
  try {for (let i = 0; i < localStorage.length; i++) {const k = localStorage.key(i); if (k && k.startsWith('slovo.n.')) keys.add(k.slice(6))}} catch {}
  const out = [];
  for (const key of keys) {
    const m = KRE.test(key) && key.split(/[./]/);
    if (!m) continue;
    const d = load(key, true), a = d.a;
    const ln = key.slice(2).split('/');
    const filled = Object.entries(a).filter(([k, v]) => /^q\d+$/.test(k) && v.trim()).length;
    const extra = Object.entries(a).filter(([k, v]) => !/^q\d+$/.test(k) && v.trim()).length;
    const hl = d.h.filter(h => !h.o).length;
    if (!filled && !extra && !hl) continue;
    out.push({key, lang: ln[0], q: ln[1], l: ln[2], d: ln[3], data: d, filled, extra, total: d.qn || 0, hl});
  }
  out.sort((x, y) => (y.data.u || 0) - (x.data.u || 0) || x.key.localeCompare(y.key));
  return nidx = out;
}
function sumNotes(f) {
  const s = {n: 0, filled: 0, total: 0, hl: 0, extra: 0};
  for (const n of allNotes()) if (f(n)) {s.n++; s.filled += n.filled; s.total += n.total; s.hl += n.hl; s.extra += n.extra}
  return s;
}
function badge(q, l, d) {
  const s = sumNotes(n => n.lang === st.lang && n.q === q && n.l === l && (d == null || n.d === d));
  if (!s.n) return '';
  const parts = [], say = [];
  if (s.filled || s.total) {parts.push('✎ ' + s.filled + (s.total ? '/' + s.total : '')); say.push('отвечено ' + s.filled + (s.total ? ' из ' + s.total : ''))}
  if (s.hl) {parts.push('🖍 ' + s.hl); say.push('выделений ' + s.hl)}
  if (s.extra && !parts.length) {parts.push('✎ заметки'); say.push('есть заметки')}
  if (!parts.length) return '';
  const bar = s.total ? `<i class="ssbar"><i style="width:${Math.round(100 * Math.min(1, s.filled / s.total))}%"></i></i>` : '';
  return `<span class="tag" data-ssbadge aria-label="${esc(say.join(', '))}">${parts.join(' · ')}</span>${bar}`;
}
const dayTools = () => '<div class="sstools" role="toolbar" aria-label="Записи дня"><button data-ssundo disabled aria-label="Отменить последнее выделение">↶ Отменить</button><button data-ssact="exp-day">⇪ Экспорт дня</button></div>';
const lessonTools = () => '<div class="sstools"><button data-ssact="exp-lesson">⇪ Экспорт записей урока</button></div>';

function snip(text, qq) {
  const t = norm(text);
  if (!qq) return esc(t.slice(0, 110)) + (t.length > 110 ? '…' : '');
  const i = t.toLowerCase().indexOf(qq);
  if (i < 0) return esc(t.slice(0, 110));
  const a = Math.max(0, i - 40), z = Math.min(t.length, i + qq.length + 60);
  return (a ? '…' : '') + esc(t.slice(a, i)) + '<b>' + esc(t.slice(i, i + qq.length)) + '</b>' + esc(t.slice(i + qq.length, z)) + (z < t.length ? '…' : '');
}
function notesList(qq) {
  qq = norm(qq).toLowerCase();
  const res = [];
  for (const n of allNotes()) {
    const a = Object.entries(n.data.a).filter(([, v]) => v.trim());
    const texts = [...a.map(([k, v]) => v), ...a.map(([k]) => n.data.m[k] || ''), ...n.data.h.map(h => h.x || '')];
    const titles = [n.data.t?.l, n.data.t?.d, n.data.t?.q].filter(Boolean).join(' ');
    let hit = null;
    if (qq) {
      hit = texts.find(t => t.toLowerCase().includes(qq)) || (titles.toLowerCase().includes(qq) ? titles : null);
      if (!hit) continue;
    }
    res.push({n, line: qq ? snip(hit, qq) : snip(a.find(([k]) => /^q/.test(k))?.[1] || a[0]?.[1] || n.data.h[0]?.x || '', '')});
  }
  const more = res.length > 200 ? res.length - 200 : 0;
  if (more) res.length = 200;
  if (!res.length) return `<p class="muted" role="status">${qq ? 'Ничего не найдено.' : 'Записей пока нет. Ответы на вопросы и выделения цветом появятся здесь.'}</p>`;
  return (more ? `<p class="muted" role="status">Показаны первые 200, ещё ${more}. Уточните поиск.</p>` : '') + res.map(({n, line}) => {
    const t = n.data.t || {};
    const lab = [n.filled || n.total ? '✎ ' + n.filled + (n.total ? '/' + n.total : '') : '', n.hl ? '🖍 ' + n.hl : '', n.extra ? 'заметки' : ''].filter(Boolean).join(' · ');
    return `<button class="row" data-ssopen="${esc(n.key.slice(2))}"><span class="n">${esc(n.d)}</span><div><b>${esc(t.l || 'Урок ' + n.l)} · ${esc(t.d || 'День ' + n.d)}</b><small>${esc(LANGS[n.lang] || n.lang)} · ${esc(t.q || n.q)}${t.date ? ' · ' + fmt(t.date) : ''}</small><br><small>${lab}</small>${line ? `<br><small>${line}</small>` : ''}</div></button>`;
  }).join('');
}
function notesView() {
  const all = allNotes();
  const tot = all.reduce((s, n) => ({a: s.a + n.filled + n.extra, h: s.h + n.hl}), {a: 0, h: 0});
  return hdr('Мои записи', 'notesback', true)
    + `<p class="muted">Дней с записями: ${all.length} · ответов: ${tot.a} · выделений: ${tot.h}</p>`
    + `<input class="ssq" id="ssNQ" type="search" placeholder="Поиск по ответам и выделениям" aria-label="Поиск по записям" enterkeyhint="search" autocomplete="off">`
    + `<div id="ssNL" aria-live="polite">${notesList('')}</div>`
    + `<div class="ssfoot"><button data-ssact="exp-json">⇪ Экспорт всего (JSON)</button><button data-ssact="exp-md">⇪ Всё в Markdown</button><button data-ssact="import">⇩ Импорт из файла</button></div><p class="ssnote" id="ssUse"></p>`;
}
async function showUse() {
  const el = root.querySelector('#ssUse'); if (!el) return;
  let bytes = 0;
  for (const n of allNotes()) bytes += (rd(n.key) || '').length * 2;
  let t = 'Записи занимают около ' + Math.max(1, Math.round(bytes / 1024)) + ' КБ.';
  try {const e = await navigator.storage?.estimate?.(); if (e?.quota) t += ' Занято в браузере: ' + Math.round(100 * e.usage / e.quota) + '%.'} catch {}
  if (Object.keys(nmem).length) t += ' Есть несохранённые записи: сделайте экспорт.';
  el.textContent = t;
}
root.addEventListener('input', e => {
  if (!e.target.matches('#ssNQ')) return;
  const l = root.querySelector('#ssNL'); if (l) l.innerHTML = notesList(e.target.value);
});

// ---------- экспорт и импорт ----------
const stamp = () => new Date().toISOString().slice(0, 10);
function mdFor(list, heading) {
  const L = [...list].sort((x, y) => x.lang.localeCompare(y.lang) || x.q.localeCompare(y.q) || x.l.localeCompare(y.l) || x.d.localeCompare(y.d));
  let out = `# ${heading}\n\n_Слово · Субботняя школа · ${stamp()}_\n`, last = '';
  for (const n of L) {
    const t = n.data.t || {}, g = n.lang + '/' + n.q + '/' + n.l;
    if (g !== last) {last = g; out += `\n## ${t.l || 'Урок ' + n.l} (${LANGS[n.lang] || n.lang}, ${t.q || n.q})\n`}
    out += `\n### ${t.d || 'День ' + n.d}${t.date ? ' — ' + t.date : ''}\n`;
    const a = n.data.a, qk = Object.keys(a).filter(k => /^q\d+$/.test(k)).sort((x, y) => +x.slice(1) - +y.slice(1));
    const quote = s => s.trim().split('\n').map(l => '> ' + l).join('\n');
    for (const k of qk) if (a[k].trim()) out += `\n**Вопрос:** ${n.data.m[k] || k}\n\n${quote(a[k])}\n`;
    if (a.g && a.g.trim()) out += `\n**Заметки к дню:**\n\n${quote(a.g)}\n`;
    for (const k of Object.keys(a).filter(k => /^o/.test(k) && a[k].trim())) out += `\n**Ответ к прежнему вопросу${n.data.m[k] ? ' «' + n.data.m[k] + '»' : ''}:**\n\n${quote(a[k])}\n`;
    const hs = n.data.h.filter(h => h.x);
    if (hs.length) out += `\n**Выделения:**\n\n` + hs.map(h => `- ${SQ[h.c]} ${norm(h.x)}`).join('\n') + '\n';
  }
  return out;
}
function jsonAll() {
  const items = {};
  for (const n of allNotes()) items[n.key] = n.data;
  return JSON.stringify({app: 'slovo-ss-notes', v: 2, exported: new Date().toISOString(), items}, null, 1);
}
function closeOut() {out.classList.remove('on'); out.innerHTML = ''; outState = null; try {outFocus?.focus?.()} catch {}}
const out = document.createElement('div');
out.id = 'ssOut';
document.body.append(out);
function showOut(o) {
  outState = o; outFocus = document.activeElement;
  out.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><div class="hd"><b>${esc(o.title)}</b><button data-oclose aria-label="Закрыть">✕</button></div>`
    + `<textarea readonly aria-label="Текст экспорта" id="ssOutTx"></textarea><div class="bt">${navigator.share ? '<button data-oshare>Поделиться</button>' : ''}<button data-odl>Скачать файл</button><button data-ocopy>Копировать</button></div>`
    + `<div class="st" role="status" id="ssOutSt">Файл: ${esc(o.name)}. Если файл не скачался (так бывает во встроенных браузерах), нажмите «Копировать» или «Поделиться».</div></div>`;
  out.querySelector('textarea').value = o.text;
  out.classList.add('on');
  out.querySelector('button[data-oshare],button[data-odl]').focus();
}
const outSt = t => {const s = out.querySelector('#ssOutSt'); if (s) s.textContent = t};
async function copyText(text, ta) {
  try {if (navigator.clipboard?.writeText) {await navigator.clipboard.writeText(text); return true}} catch {}
  try {ta.focus(); ta.select(); ta.setSelectionRange(0, text.length); return document.execCommand('copy')} catch {return false}
}
async function doShare(o) {
  try {
    const f = new File([o.text], o.name, {type: o.mime});
    if (navigator.canShare && navigator.canShare({files: [f]})) await navigator.share({files: [f], title: o.title});
    else await navigator.share({title: o.title, text: o.text});
    outSt('Отправлено.');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    outSt('Не удалось поделиться. Используйте «Копировать» или «Скачать файл».');
  }
}
function download(o) {
  try {
    const u = URL.createObjectURL(new Blob([o.text], {type: o.mime + ';charset=utf-8'}));
    const a = document.createElement('a'); a.href = u; a.download = o.name; a.rel = 'noopener'; a.style.display = 'none';
    document.body.append(a); a.click();
    setTimeout(() => {a.remove(); URL.revokeObjectURL(u)}, 4000);
    outSt('Скачивание запущено: ' + o.name);
  } catch {outSt('Не удалось скачать. Используйте «Копировать».')}
}
out.addEventListener('click', async e => {
  if (e.target === out || e.target.closest('[data-oclose]')) {closeOut(); return}
  if (!outState) return;
  if (e.target.closest('[data-oshare]')) doShare(outState);
  else if (e.target.closest('[data-odl]')) download(outState);
  else if (e.target.closest('[data-ocopy]')) outSt(await copyText(outState.text, out.querySelector('#ssOutTx')) ? 'Скопировано.' : 'Не удалось скопировать: выделите текст и скопируйте вручную.');
  else if (e.target.closest('[data-oimp]')) {const r = importText(out.querySelector('#ssImpTx').value); outSt(r.err || r.msg); if (!r.err) refreshView()}
});
out.addEventListener('keydown', e => { // aria-modal: Tab не уходит за окно
  if (e.key !== 'Tab' || !out.classList.contains('on')) return;
  const f = [...out.querySelectorAll('button,input,textarea,select,[href]')].filter(x => !x.disabled && x.offsetParent !== null);
  if (!f.length) return;
  const a = document.activeElement, first = f[0], last = f[f.length - 1];
  if (e.shiftKey && (a === first || !out.contains(a))) {e.preventDefault(); last.focus()}
  else if (!e.shiftKey && (a === last || !out.contains(a))) {e.preventDefault(); first.focus()}
});
out.addEventListener('change', async e => {
  if (!e.target.matches('#ssImpFile') || !e.target.files[0]) return;
  const f = e.target.files[0];
  if (f.size > 8e6) {outSt('Файл слишком большой.'); return}
  try {
    const txt = f.text ? await f.text() : await new Promise((ok, no) => {const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsText(f)});
    out.querySelector('#ssImpTx').value = txt.length < 2e5 ? txt : '';
    const r = importText(txt); outSt(r.err || r.msg); if (!r.err) refreshView();
  } catch {outSt('Не удалось прочитать файл. Вставьте текст файла в поле ниже.')}
});
function showImport() {
  outState = {title: 'Импорт', text: '', name: '', mime: ''}; outFocus = document.activeElement;
  out.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-label="Импорт записей"><div class="hd"><b>Импорт записей</b><button data-oclose aria-label="Закрыть">✕</button></div>`
    + `<p class="muted">Выберите файл JSON, сохранённый через «Экспорт всего». Существующие записи не стираются: новые добавляются, различающиеся ответы сохраняются оба.</p>`
    + `<input type="file" id="ssImpFile" accept=".json,application/json,text/plain" aria-label="Файл JSON">`
    + `<label for="ssImpTx" class="muted">Или вставьте содержимое файла:</label><textarea id="ssImpTx" aria-label="Содержимое файла JSON"></textarea>`
    + `<div class="bt"><button data-oimp>Импортировать</button><button data-oclose>Закрыть</button></div><div class="st" role="status" id="ssOutSt"></div></div>`;
  out.classList.add('on');
  out.querySelector('#ssImpFile').focus();
}
function importText(txt) {
  if (String(txt).length > 8e6) return {err: 'Файл слишком большой.'};
  let j; try {j = JSON.parse(txt)} catch {return {err: 'Это не JSON-файл.'}}
  if (!j || j.app !== 'slovo-ss-notes' || !j.items || typeof j.items !== 'object') return {err: 'Файл не от раздела «Субботняя школа» («Слово»).'};
  flushNow();
  let add = 0, merged = 0, bad = 0, same = 0;
  const hk = h => h.c + '|' + (h.x != null ? h.x + '|' + (h.p || '') + '|' + (h.n || '') : h.s + '-' + h.e);
  for (const [key, raw] of Object.entries(j.items)) {
    if (!KRE.test(key)) {bad++; continue}
    const inc = sane(raw);
    if (rd(key) == null) {put(key, inc); add++; continue}
    const loc = load(key, true); let ch = false;
    for (const [k, v] of Object.entries(inc.a)) {
      if (!v.trim()) continue;
      const lv = loc.a[k];
      if (lv == null || !lv.trim()) {loc.a[k] = v; if (inc.m[k]) loc.m[k] = inc.m[k]; ch = true}
      else if (!norm(lv).includes(norm(v)) && !norm(v).includes(norm(lv))) {loc.a[k] = lv + '\n— из импорта —\n' + v; ch = true}
    }
    const have = new Set(loc.h.map(hk));
    for (const h of inc.h) if (!have.has(hk(h))) {loc.h.push(h); have.add(hk(h)); ch = true}
    if (!loc.t && inc.t) loc.t = inc.t;
    loc.qn = Math.max(loc.qn || 0, inc.qn || 0) || undefined;
    if (ch) {put(key, loc); merged++} else same++;
  }
  nidx = null;
  return {msg: `Готово. Новых дней: ${add}, объединено: ${merged}, без изменений: ${same}${bad ? ', пропущено неверных ключей: ' + bad : ''}.`};
}
function refreshView() {
  if (!view) return;
  const i = view.indexOf(':');
  show(view.slice(0, i), view.slice(i + 1));
}
function exportAll() {showOut({title: 'Экспорт всех записей (JSON)', text: jsonAll(), name: `slovo-zapisi-${stamp()}.json`, mime: 'application/json'})}
function doAct(a) {
  if (a === 'exp-json') exportAll();
  else if (a === 'exp-md') {const l = allNotes(); if (!l.length) {toast('Записей пока нет'); return} showOut({title: 'Все записи (Markdown)', text: mdFor(l, 'Мои записи по урокам'), name: `slovo-zapisi-${stamp()}.md`, mime: 'text/markdown'})}
  else if (a === 'import') showImport();
  else if (a === 'exp-day' || a === 'exp-lesson') {
    const day = a === 'exp-day' && cur;
    const l = allNotes().filter(n => day ? n.key === cur.key : n.lang === st.lang && n.q === st.q && n.l === st.l);
    if (!l.length) {toast(day ? 'В этом дне пока нет записей' : 'В этом уроке пока нет записей'); return}
    const t = l[0].data.t || {};
    showOut({title: day ? 'Экспорт дня' : 'Экспорт урока', text: mdFor(l, day ? (t.d || 'День') + ' — ' + (t.l || '') : t.l || 'Урок'), name: `slovo-${st.q}-${st.l}${day ? '-' + st.d : ''}.md`, mime: 'text/markdown'});
  }
}
root.addEventListener('click', e => {
  const t = e.target.closest('[data-ssnotes],[data-ss="notesback"],[data-ssopen],[data-ssact],[data-ssundo],[data-ssorphdel]');
  if (!t) return;
  if (t.hasAttribute('data-ssnotes')) {show('notes'); return}
  if (t.dataset.ss === 'notesback') {home(); return}
  if (t.dataset.ssopen) {
    const [lang, q, l, d] = t.dataset.ssopen.split('/');
    st.lang = lang; st.q = q; st.l = l; st.d = d; save(); show('day', l + '/' + d); return;
  }
  if (t.dataset.ssact) {doAct(t.dataset.ssact); return}
  if (t.hasAttribute('data-ssundo')) {undo(); return}
  if (t.dataset.ssorphdel != null && cur) {
    pushHist(); cur.data.h.splice(+t.dataset.ssorphdel, 1); hidePal(true); repaintHl(); renderOrph(); saveCur(true);
  }
});

// ---- поправки интерфейса (мобильные): панель действий, автоскрытие, клавиатура, динамический шрифт, контраст
const fix = document.createElement('style');
fix.textContent = `
html{overscroll-behavior-y:none}
:root[data-dark="1"] body .dot{box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}
:root[data-dark="1"] body .dot.on{box-shadow:0 0 0 2px var(--acc)}
:root[data-dark="1"] #ssView mark.ssh{color:var(--ink,#e4e6ea)}
:root[data-dark="1"] mark.ssh.c1{background:var(--hlc1)}:root[data-dark="1"] mark.ssh.c2{background:var(--hlc2)}:root[data-dark="1"] mark.ssh.c3{background:var(--hlc3)}:root[data-dark="1"] mark.ssh.c4{background:var(--hlc4)}:root[data-dark="1"] mark.ssh.c5{background:var(--hlc5)}
:root[data-dark="1"] #ssPal{border-color:#fff4;box-shadow:0 4px 18px #000a}
body.sskb #ssView{top:var(--vvt,0px);bottom:auto;height:var(--vvh,100%)}
body.sskb #modeRow{display:none}
body.sskb .sheet-ov{top:var(--vvt,0px);bottom:auto;height:var(--vvh,100%)}
body.sskb .sheet{max-height:calc(var(--vvh,100%) - 12px)}
@media(max-height:470px){body #bar .bar-in button{min-height:38px}#ssView header{padding-top:max(4px,env(safe-area-inset-top))}}
@supports (-webkit-touch-callout:none){input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color]):not([type=file]):not([type=button]),textarea,select{font-size:16px!important}}
`;
document.head.append(fix);

{ // динамический шрифт iOS (Dynamic Type): масштаб текста раздела по системной настройке
  const typeScale = () => {
    let k = 1;
    try {
      if (CSS.supports('font', '-apple-system-body')) {
        const d = document.createElement('div');
        d.style.cssText = 'font:-apple-system-body;position:absolute;visibility:hidden;pointer-events:none';
        document.body.append(d);
        const px = parseFloat(getComputedStyle(d).fontSize); d.remove();
        if (px > 0) k = Math.min(1.7, Math.max(1, px / 17));
      }
    } catch {}
    const was = root.style.getPropertyValue('--sss');
    root.style.setProperty('--sss', k.toFixed(3));
    root.style.setProperty('--ssl', Math.round(32 * k) + 'px');
    if (was !== k.toFixed(3)) root.querySelectorAll('textarea.ssta').forEach(grow);
  };
  typeScale();
  document.addEventListener('visibilitychange', () => {if (!document.hidden) typeScale()});
  addEventListener('focus', typeScale);
  addEventListener('pageshow', typeScale);
}

const $b = document.body, vv = window.visualViewport;
let kbOn = false;
const isField = el => !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(range|checkbox|radio|color|file|button)$/.test(el.type || '');
function focusIntoView() {
  const t = document.activeElement;
  if (isField(t) && root.contains(t)) setTimeout(() => {try {t.scrollIntoView({block: 'center', behavior: 'smooth'})} catch {}}, 260);
}
function kbSync() { // клавиатура iOS не меняет layout viewport: подгоняем оверлеи под visualViewport
  if (!vv) return;
  const hid = innerHeight - vv.height;
  const on = isField(document.activeElement) && vv.scale < 1.05 && hid > 120;
  const de = document.documentElement.style;
  if (on) {de.setProperty('--vvh', vv.height + 'px'); de.setProperty('--vvt', vv.offsetTop + 'px')}
  if (on !== kbOn) {kbOn = on; $b.classList.toggle('sskb', on); if (on) {$b.classList.remove('rdhide'); focusIntoView()}}
}
if (vv) {vv.addEventListener('resize', kbSync); vv.addEventListener('scroll', kbSync)}
document.addEventListener('focusin', () => {kbSync(); setTimeout(kbSync, 350)});
document.addEventListener('focusout', () => setTimeout(kbSync, 120));

// раздел «Суб. школа» открыт или поле ввода в фокусе: панели чтения (автоскрытие в app.js) возвращаются
new MutationObserver(() => {if (open) $b.classList.remove('rdhide')}).observe(root, {attributes: true, attributeFilter: ['class']});

// ===== Блок «Учитель»: прогресс и серия, поиск, подготовка к занятию (вопросы, заметки учителя, проекция, таймер, шрифт) =====
// Добавлено отдельным блоком: существующие функции выше не менялись, всё цепляется через наблюдатель за #ssView.
{
const T = {};
const today = () => {const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')};
const dkey = (l, d) => [st.lang, st.q, l, d].join('/');
const tcss = document.createElement('style');
tcss.textContent = `
#ssView{--ssfs:17px;--sslh:1.65}
#ssView .body{font-size:calc(var(--ssfs) * var(--sss,1));line-height:var(--sslh)}
#ssView .sstb{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}
#ssView .sstb button,#ssSrch button,#ssQ button,#ssTm button{font:600 13px system-ui;color:var(--ink,#111);background:var(--pale,#eef3f2);border:0;border-radius:10px;padding:8px 10px;min-height:38px;cursor:pointer}
#ssView .sstb button.on{background:var(--sea,#126b62);color:#fff}
#ssView .ssprog{margin:8px 0 12px;padding:10px 12px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--panel,#fff)}
#ssView .ssprog .bar{height:8px;border-radius:5px;background:var(--pale,#eef3f2);overflow:hidden;margin:6px 0}
#ssView .ssprog .bar i{display:block;height:100%;background:var(--sea,#126b62)}
#ssView .ssprog button{margin-top:4px;font:600 14px system-ui;color:#fff;background:var(--sea,#126b62);border:0;border-radius:10px;padding:9px 12px;min-height:40px;cursor:pointer}
#ssView .row .ok{margin-left:auto;color:var(--sea,#126b62);font:700 18px system-ui;flex:none}
#ssView.ssproj .body{font-size:max(28px,calc(var(--ssfs) * var(--sss,1) * 1.6));line-height:1.5}
#ssView.ssproj .ssans,#ssView.ssproj .sstb,#ssView.ssproj .nav,#ssView.ssproj header{display:none}
#ssView.ssproj .ssin{max-width:none}
#ssExit{position:fixed;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:30;display:none;font:600 14px system-ui;border:0;border-radius:10px;padding:10px 12px;background:#000a;color:#fff;cursor:pointer}
#ssExit.on{display:block}
#ssSrch,#ssQ{position:fixed;inset:0;z-index:29;display:none;background:var(--bg,#fff);color:var(--ink,#111);overflow:auto}
#ssSrch.on,#ssQ.on{display:block}
#ssSrch .in,#ssQ .in{max-width:760px;margin:0 auto;padding:calc(10px + env(safe-area-inset-top)) 14px 40px}
#ssSrch .top,#ssQ .top{display:flex;gap:8px;align-items:center;margin-bottom:10px}
#ssSrch input{flex:1;min-width:0;font:16px system-ui;padding:10px 12px;border:1px solid var(--line,#bbb);border-radius:10px;background:var(--panel,#fff);color:inherit}
#ssSrch .hit{display:block;width:100%;text-align:left;margin:0 0 8px;padding:10px 12px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--panel,#fff);color:inherit;font:14px/1.45 system-ui;cursor:pointer}
#ssSrch .hit b{display:block;font:650 14px system-ui;margin-bottom:2px}
#ssSrch .hit mark{background:#ffe27a;color:#111;border-radius:2px}
#ssQ .qi{margin:0 0 14px;padding:10px 12px;border:1px solid var(--line,#ddd);border-radius:12px}
#ssQ .qi p{margin:0 0 6px;font:600 16px/1.45 Georgia,serif;cursor:pointer}
#ssQ textarea{display:block;width:100%;box-sizing:border-box;min-height:64px;padding:8px;border:1px solid var(--line,#bbb);border-radius:8px;font:15px/1.5 system-ui;background:var(--panel,#fff);color:inherit}
mark.ssflash{background:#ffe27a;color:#111;border-radius:3px;transition:background 2s}
#ssTm{position:fixed;left:10px;bottom:calc(var(--foot,58px) + 10px);z-index:28;display:none;align-items:center;gap:6px;background:var(--panel,#fff);color:var(--ink,#111);border:1px solid var(--line,#ccc);border-radius:26px;padding:6px 10px;box-shadow:0 4px 18px #0003}
#ssTm.on{display:flex}
#ssTm .t{font:700 20px/1 system-ui;font-variant-numeric:tabular-nums;min-width:62px;text-align:center}
#ssTm.end .t{color:#d33}
#ssTm button{padding:6px 9px;min-height:34px}
`;
document.head.append(tcss);
const mkdiv = (id, html) => {const e = document.createElement('div'); e.id = id; if (html) e.innerHTML = html; document.body.append(e); return e};
const srch = mkdiv('ssSrch'), qpan = mkdiv('ssQ'), tm = mkdiv('ssTm');
for (const [e, n] of [[srch, 'Поиск по урокам'], [qpan, 'Вопросы для обсуждения']]) {e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', n)}
tm.setAttribute('role', 'timer'); tm.setAttribute('aria-label', 'Таймер урока');
const exitB = document.createElement('button'); exitB.id = 'ssExit'; exitB.textContent = 'Выйти из проекции'; document.body.append(exitB);

// --- шрифт ---
const fnt = Object.assign({size: 17, lh: 1.65}, (v => v && typeof v === 'object' ? v : {})(LS.get('ssfont', {})));
if (!(fnt.size >= 13 && fnt.size <= 34)) fnt.size = 17;
if (!(fnt.lh >= 1 && fnt.lh <= 3)) fnt.lh = 1.65;
const applyFont = () => {root.style.setProperty('--ssfs', fnt.size + 'px'); root.style.setProperty('--sslh', fnt.lh); LS.set('ssfont', fnt)};
applyFont();
T.font = (dsz, lh) => {if (dsz) fnt.size = Math.max(13, Math.min(34, fnt.size + dsz)); if (lh) fnt.lh = lh; applyFont()};

// --- прогресс чтения и серия ---
let rdC = null; // кэш: isRead вызывается на каждом событии прокрутки
const getRd = () => rdC ||= (r => r && typeof r === 'object' && !Array.isArray(r) ? r : {})(LS.get('rd', {}));
T.isRead = (l, d) => !!own(getRd(), dkey(l, d));
T.setRead = (l, d, v) => {const r = getRd(), k = dkey(l, d); if (v) r[k] = r[k] || today(); else delete r[k]; if (!LS.set('rd', r)) warnMem()};
let warnedMem = 0;
const warnMem = () => {if (Date.now() - warnedMem > 8000) {warnedMem = Date.now(); toast('Память браузера недоступна: отметки и заметки учителя сохранятся только до закрытия вкладки.')}};
T.streak = () => {
  const days = new Set(Object.values(getRd()));
  const dt = new Date(); let n = 0;
  const f = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  if (!days.has(f(dt))) dt.setDate(dt.getDate() - 1);
  while (days.has(f(dt))) {n++; dt.setDate(dt.getDate() - 1)}
  return n;
};
const dayWord = n => n % 10 === 1 && n % 100 !== 11 ? 'день' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'дня' : 'дней';
function enhanceDays() {
  const rows = [...root.querySelectorAll('.weekDay[data-ssd]')];
  if (!rows.length || root.querySelector('.ssprog')) return;
  const l = st.l;
  let nRead = 0, firstUn = null;
  rows.forEach(r => {
    const id = r.dataset.ssd;
    if (T.isRead(l, id)) {nRead++; const o = document.createElement('span'); o.className = 'ok'; o.textContent = '✓'; r.append(o)}
    else if (!firstUn) firstUn = id;
  });
  const p = document.createElement('div'); p.className = 'ssprog';
  const s = T.streak();
  p.innerHTML = `<b>Прочитано ${nRead} из ${rows.length}</b>${s ? ` · серия ${s} ${dayWord(s)} подряд` : ''}<div class="bar"><i style="width:${Math.round(nRead / rows.length * 100)}%"></i></div>`
    + (firstUn ? `<button data-ssd="${esc(firstUn)}">Продолжить: ${esc((rows.find(r => r.dataset.ssd === firstUn).querySelector('time').firstChild || {}).textContent || '')}</button>` : '<span class="muted">Весь урок прочитан.</span>');
  const anchor = root.querySelector('.ssin > .muted') || root.querySelector('header');
  anchor.after(p);
}

// --- панель инструментов дня ---
let readTimer = 0;
function enhanceDay() {
  const b = bodyEl(); if (!b || root.querySelector('.sstb')) return;
  const [l, d] = view.slice(4).split('/');
  const bar = document.createElement('div'); bar.className = 'sstb';
  const rd = T.isRead(l, d);
  bar.innerHTML = `<button data-t="read" class="${rd ? 'on' : ''}">${rd ? '✓ Прочитано' : 'Отметить прочитанным'}</button><button data-t="q">Вопросы</button><button data-t="proj">Проекция</button><button data-t="tm">⏱ Таймер</button><button data-t="fm" aria-label="Меньше">A−</button><button data-t="fp" aria-label="Больше">A+</button><button data-t="lh" aria-label="Межстрочный интервал">↕</button>`;
  const h3 = root.querySelector('.ssin > h3');
  const fold=root.querySelector('.ssToolsFold'); if(fold)fold.append(bar);else h3.after(bar);
  clearTimeout(readTimer);
  readTimer = setTimeout(() => {if (open && !document.hidden && view === 'day:' + l + '/' + d) markRead(l, d, true)}, T.readMs ?? 20000);
  if (T.find) {const f = T.find; T.find = null; setTimeout(() => flashText(f), 30)}
}
function markRead(l, d, v) {
  T.setRead(l, d, v);
  const bt = root.querySelector('[data-t=read]');
  if (bt) {bt.classList.toggle('on', v); bt.textContent = v ? '✓ Прочитано' : 'Отметить прочитанным'}
}
root.addEventListener('scroll', () => {
  if (!view || !view.startsWith('day:') || !bodyEl()) return;
  if (root.scrollTop + root.clientHeight >= root.scrollHeight - 80 && root.scrollHeight > root.clientHeight + 100) {
    const [l, d] = view.slice(4).split('/'); if (!T.isRead(l, d)) markRead(l, d, true);
  }
}, {passive: true});

// --- поиск ---
const plainT = h => new DOMParser().parseFromString('<div>' + h + '</div>', 'text/html').body.textContent.replace(/\s+/g, ' ');
const pcache = {};
function corpus() {
  const out = [], seen = new Set();
  const keys = [];
  try {for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i))} catch {}
  for (const k of keys) {
    let m = k.match(/^slovo\.ssc\.(\w+)\/quarterlies\/([^/]+)\/lessons\/([^/]+)\/days\/([^/]+)\/read\/index\.json$/);
    if (m) {
      const id = m.slice(1).join('/'); if (seen.has(id)) continue; seen.add(id);
      try {
        const raw = localStorage.getItem(k);
        let j = pcache[k];
        if (!j || j.raw !== raw) { // кэш по тексту записи: обновлённый урок не остаётся в старом виде; не больше 80 штук
          const v = JSON.parse(raw);
          j = pcache[k] = {raw, title: v.title || '', text: plainT(clean(v.content)), low: ''};
          j.low = j.text.toLowerCase();
          const ks = Object.keys(pcache); if (ks.length > 80) delete pcache[ks[0]];
        }
        out.push({kind: 'text', lang: m[1], q: m[2], l: m[3], d: m[4], title: j.title, text: j.text, low: j.low});
      } catch {}
      continue;
    }
    m = k.match(/^slovo\.n\.(\w+)\/([^/]+)\/(\d+)\/(\d+)$/);
    if (m) {
      try {
        const v = JSON.parse(localStorage.getItem(k));
        const t = Object.values(v.a || {}).join(' ¶ ');
        if (t) out.push({kind: 'note', lang: m[1], q: m[2], l: m[3], d: m[4], title: 'Мои ответы', text: t.replace(/\s+/g, ' ')});
      } catch {}
    }
  }
  return out;
}
T.search = q => {
  q = String(q || '').trim().toLowerCase(); if (q.length < 2) return [];
  const res = [];
  for (const c of corpus()) {
    const low = c.low || c.text.toLowerCase(); let i = low.indexOf(q), n = 0;
    while (i >= 0 && n < 3) {
      res.push({...c, at: i, snip: c.text.slice(Math.max(0, i - 40), i) + '\u0001' + c.text.slice(i, i + q.length) + '\u0002' + c.text.slice(i + q.length, i + q.length + 70), q});
      n++; i = low.indexOf(q, i + q.length);
    }
    if (res.length > 60) break;
  }
  return res;
};
function paintSearch() {
  const q = srch.querySelector('input')?.value || '';
  const res = T.search(q);
  const box = srch.querySelector('.res');
  box.innerHTML = q.trim().length < 2 ? '<p class="muted">Введите от двух букв. Ищу по открытым ранее урокам и по вашим ответам.</p>'
    : res.length ? res.map((r, i) => `<button class="hit" data-hit="${i}"><b>${r.kind === 'note' ? '✎ ' : ''}${esc(r.title)} · ${esc(LANGS[r.lang] || r.lang)} ${esc(r.q)} · урок ${esc(r.l)}, день ${esc(r.d)}</b>${esc(r.snip).replace('\u0001', '<mark>').replace('\u0002', '</mark>')}</button>`).join('')
    : '<p class="muted">Ничего не найдено среди загруженных уроков.</p>';
  srch._res = res;
}
function openSearch() {
  srch.innerHTML = '<div class="in"><div class="top"><input type="search" placeholder="Поиск по урокам и заметкам" aria-label="Поиск"><button data-sx>Закрыть</button></div><div class="res"></div></div>';
  srch.classList.add('on'); clearTimeout(srchT); paintSearch();
  srch.querySelector('input').focus();
}
let srchT = 0;
srch.addEventListener('input', () => {clearTimeout(srchT); srchT = setTimeout(paintSearch, 180)});
srch.addEventListener('click', e => {
  if (e.target.closest('[data-sx]')) {srch.classList.remove('on'); return}
  const h = e.target.closest('[data-hit]'); if (!h) return;
  const r = srch._res[+h.dataset.hit]; srch.classList.remove('on');
  gotoHit(r);
});
function gotoHit(r) {
  st.lang = r.lang; st.q = r.q; st.l = r.l; st.d = r.d; save();
  T.find = r.kind === 'note' ? null : r.q;
  show('day', r.l + '/' + r.d);
}
function flashText(q) {
  const b = bodyEl(); if (!b) return false;
  const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest('.ssans') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  let n; q = q.toLowerCase();
  while ((n = w.nextNode())) {
    const i = n.data.toLowerCase().indexOf(q); if (i < 0) continue;
    try {
      const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + q.length);
      const m = document.createElement('mark'); m.className = 'ssflash'; r.surroundContents(m);
      m.scrollIntoView({block: 'center'});
      setTimeout(() => {m.style.background = 'transparent'}, 2500);
      return true;
    } catch {}
  }
  return false;
}
T.flash = flashText;

// --- вопросы для обсуждения и заметки учителя ---
const tkey = () => 't.' + dkey(...view.slice(4).split('/'));
function questions() {
  return [...root.querySelectorAll('textarea[data-ssta^=q]')].map(t => {
    const w = t.closest('.ssans'), host = w.parentElement.tagName === 'LI' ? w.parentElement : w.previousElementSibling;
    const c = host.cloneNode(true); c.querySelectorAll('.ssans').forEach(x => x.remove());
    return {id: t.dataset.ssta, text: c.textContent.trim().replace(/\s+/g, ' '), host};
  });
}
function openQ() {
  const qs = questions(), notes = LS.get(tkey(), {});
  qpan._q = qs;
  qpan.innerHTML = `<div class="in"><div class="top"><b style="flex:1;font:700 17px system-ui">Вопросы для обсуждения (${qs.length})</b><button data-qcopy>Копировать</button><button data-qx>Закрыть</button></div>`
    + (qs.length ? qs.map((q, i) => `<div class="qi"><p data-qgo="${i}">${i + 1}. ${esc(q.text)}</p><textarea data-qn="${q.id}" placeholder="Заметка учителя: что ответить, пример, время" rows="2">${esc(notes[q.id] || '')}</textarea></div>`).join('') : '<p class="muted">В тексте дня нет вопросов.</p>') + '</div>';
  qpan.classList.add('on');
  try {qpan.querySelector('[data-qx]').focus({preventScroll: true})} catch {}
}
qpan.addEventListener('input', e => {
  const t = e.target.closest('[data-qn]'); if (!t) return;
  const k = tkey(), n = LS.get(k, {});
  if (t.value) n[t.dataset.qn] = t.value; else delete n[t.dataset.qn];
  if (!LS.set(k, n)) warnMem();
});
qpan.addEventListener('click', e => {
  if (e.target.closest('[data-qx]')) {qpan.classList.remove('on'); return}
  const g = e.target.closest('[data-qgo]');
  if (g) {qpan.classList.remove('on'); qpan._q[+g.dataset.qgo].host.scrollIntoView({block: 'center'}); return}
  if (e.target.closest('[data-qcopy]')) {
    const n = LS.get(tkey(), {});
    const txt = qpan._q.map((q, i) => `${i + 1}. ${q.text}${n[q.id] ? '\n   → ' + n[q.id] : ''}`).join('\n');
    const bt = e.target.closest('[data-qcopy]');
    Promise.resolve().then(() => navigator.clipboard.writeText(txt)).then(() => {bt.textContent = 'Скопировано'}, () => {bt.textContent = 'Не удалось скопировать'});
  }
});

// --- таймер урока ---
const TM = {left: 0, run: false, iv: 0, total: 0, end: 0};
const fmtT = s => String(Math.floor(Math.abs(s) / 60)).padStart(2, '0') + ':' + String(Math.abs(s) % 60).padStart(2, '0');
function paintTm() {
  tm.innerHTML = `<button data-tm="-300">−5</button><span class="t">${(TM.left < 0 ? '-' : '') + fmtT(TM.left)}</span><button data-tm="300">+5</button><button data-tm="go">${TM.run ? '❚❚' : '▶'}</button><button data-tm="x" aria-label="Закрыть таймер">✕</button>`;
  tm.classList.toggle('end', TM.left <= 0 && TM.total > 0);
}
function tick() { // по часам, а не по числу вызовов: в фоне и на слабом телефоне интервал отстаёт
  const was = TM.left;
  TM.left = Math.round((TM.end - Date.now()) / 1000);
  if (was > 0 && TM.left <= 0) {try {navigator.vibrate?.([300, 150, 300])} catch {}}
  const t = tm.classList.contains('on') && TM.left !== was && tm.querySelector('.t');
  if (t) { // меняем только цифры: перерисовка кнопок раз в секунду срывает нажатие
    t.textContent = (TM.left < 0 ? '-' : '') + fmtT(TM.left);
    tm.classList.toggle('end', TM.left <= 0 && TM.total > 0);
  }
}
T.timer = {
  show() {if (!TM.total) {TM.total = TM.left = 600} tm.classList.add('on'); paintTm()},
  state: () => ({...TM}),
  tick,
};
tm.addEventListener('click', e => {
  const b = e.target.closest('[data-tm]'); if (!b) return;
  const a = b.dataset.tm;
  if (a === 'go') {TM.run = !TM.run; clearInterval(TM.iv); if (TM.run) {TM.end = Date.now() + TM.left * 1000; TM.iv = setInterval(tick, 1000)}}
  else if (a === 'x') {TM.run = false; clearInterval(TM.iv); TM.total = TM.left = 0; tm.classList.remove('on'); return}
  else {TM.left = Math.max(0, TM.left + +a); TM.total = Math.max(TM.total, TM.left); if (TM.run) TM.end = Date.now() + TM.left * 1000}
  paintTm();
});

// --- проекция ---
const setProj = v => {root.classList.toggle('ssproj', v); exitB.classList.toggle('on', v && open)};
