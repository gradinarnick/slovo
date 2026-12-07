import sqlite3, os, re, gzip, glob, html
from books import BOOKS, BY_CODE, BY_EN, COLORS

D = os.environ.get('DATA', '/home/claude/data')
OUT = os.environ.get('OUT', '/home/claude/app/modules')
os.makedirs(OUT, exist_ok=True)

def new_db(path, info):
    if os.path.exists(path): os.remove(path)
    c = sqlite3.connect(path)
    c.execute('CREATE TABLE info (name TEXT, value TEXT)')
    c.executemany('INSERT INTO info VALUES (?,?)', list(info.items()))
    return c

def add_books(c, present):
    c.execute('CREATE TABLE books (book_color TEXT, book_number NUMERIC, short_name TEXT, long_name TEXT, is_present NUMERIC)')
    for n, code, rs, rl, en in BOOKS:
        if n in present:
            c.execute('INSERT INTO books VALUES (?,?,?,?,1)', (COLORS[n], n, rs, rl))

def finish(c, path):
    c.commit(); c.execute('VACUUM'); c.close()
    with open(path, 'rb') as f, gzip.open(path + '.gz', 'wb', 9) as g: g.write(f.read())
    print(os.path.basename(path), os.path.getsize(path)//1024, 'KB ->', os.path.getsize(path+'.gz')//1024, 'KB gz')

def scrollmapper(src, tbl, path, info):
    s = sqlite3.connect(src)
    names = dict(s.execute(f'SELECT id,name FROM {tbl}_books'))
    nb = s.execute(f'SELECT count(distinct name) FROM {tbl}_books').fetchone()[0]
    c = new_db(path, info)
    c.execute('CREATE TABLE verses (book_number INTEGER, chapter INTEGER, verse INTEGER, text TEXT)')
    present = set(); seen = set(); miss = set()
    for bid, ch, v, t in s.execute(f'SELECT book_id,chapter,verse,text FROM {tbl}_verses WHERE book_id<=? ORDER BY id', (nb,)):
        b = BY_EN.get(names[bid])
        if not b: miss.add(names[bid]); continue
        k = (b[0], ch, v)
        if k in seen: continue
        seen.add(k); present.add(b[0])
        c.execute('INSERT INTO verses VALUES (?,?,?,?)', (b[0], ch, v, (t or '').strip()))
    if miss: print('missing books', miss)
    c.execute('CREATE UNIQUE INDEX verses_index ON verses (book_number, chapter, verse)')
    add_books(c, present)
    finish(c, path)

scrollmapper(f'{D}/RusSynodal.db', 'RusSynodal', f'{OUT}/RST.SQLite3', {
    'description': 'Синодальный перевод', 'language': 'ru', 'detailed_info': 'Русский Синодальный перевод (1876), общественное достояние.',
    'russian_numbering': 'true', 'chapter_string': 'Глава'})
scrollmapper(f'{D}/KJV.db', 'KJV', f'{OUT}/KJV.SQLite3', {
    'description': 'King James Version', 'language': 'en', 'detailed_info': 'King James Version (1769), public domain.', 'chapter_string': 'Chapter'})

# ---------- original language texts (STEPBible TAGNT / TAHOT, CC BY 4.0) ----------
refre = re.compile(r'^([1-3A-Z][A-Za-z0-9]{2})\.(\d+)\.(\d+)(?:\([^)]*\))?#(\d+)=(\S+)')
def num(s):
    m = re.search(r'([GH])0*(\d+)', s)
    return (m.group(1), int(m.group(2))) if m else (None, None)

def orig(files, path, info, greek):
    c = new_db(path, info)
    c.execute('CREATE TABLE verses (book_number INTEGER, chapter INTEGER, verse INTEGER, text TEXT)')
    c.execute('CREATE TABLE words (book_number INTEGER, chapter INTEGER, verse INTEGER, pos INTEGER, word TEXT, translit TEXT, strong TEXT, morph TEXT, gloss TEXT, lemma TEXT)')
    verses = {}; present = set(); order = []
    for f in files:
        for line in open(f, encoding='utf-8'):
            m = refre.match(line)
            if not m: continue
            code, ch, v, pos, typ = m.groups()
            col = line.rstrip('\n').split('\t')
            b = BY_CODE.get(code)
            if not b: continue
            ch, v = int(ch), int(v)
            if v == 0: v = 1  # psalm titles -> verse 1
            if greek:
                if 'NA28' not in col[5] and 'TR' not in col[5].split('+'): continue
                gw = re.sub(r'\s*\(.*\)$', '', col[1]).replace('¶', '').strip()
                tr = (re.search(r'\((.*)\)', col[1]) or [None, ''])[1]
                strong_raw, _, morph = col[3].partition('=')
                lem = col[4].split('=')[0]; gloss = col[2]
                pfx, n = num(strong_raw)
            else:
                gw = col[1].replace('/', '').replace('\\', ' ').strip()
                tr = col[2].replace('/', '')
                mm = re.search(r'\{(H\d+)', col[4]) or re.search(r'(H\d+)', col[4])
                pfx, n = num(mm.group(1)) if mm else (None, None)
                morph = col[5]; gloss = col[3]
                lm = re.search(r'\{H\d+\w?=([^=]+)=', line)
                lem = lm.group(1) if lm else ''
            k = (b[0], ch, v)
            if k not in verses: verses[k] = []; order.append(k)
            present.add(b[0])
            st = f'{pfx}{n}' if n else ''
            verses[k].append(gw + (f'<S>{n}</S>' if n and n < 9000 else '') + (f'<m>{morph}</m>' if morph else ''))
            c.execute('INSERT INTO words VALUES (?,?,?,?,?,?,?,?,?,?)', (b[0], ch, v, int(pos), gw, tr, st, morph, gloss, lem))
    for k in order:
        c.execute('INSERT INTO verses VALUES (?,?,?,?)', (*k, ' '.join(verses[k])))
    c.execute('CREATE UNIQUE INDEX verses_index ON verses (book_number, chapter, verse)')
    c.execute('CREATE INDEX words_index ON words (book_number, chapter, verse)')
    c.execute('CREATE INDEX words_strong ON words (strong)')
    add_books(c, present)
    finish(c, path)

S = f'{D}/step'
orig(sorted(glob.glob(f'{S}/TAGNT_*.txt'), key=lambda x: 'Act' in x), f'{OUT}/GNT.SQLite3', {
    'description': 'Греческий НЗ (NA28/TR) со Стронгом', 'language': 'grc', 'strong_numbers': 'true', 'strong_numbers_prefix': 'G',
    'detailed_info': 'STEPBible TAGNT, CC BY 4.0 (STEPBible.org). Греческий текст Нового Завета с номерами Стронга, морфологией и подстрочником.'}, True)
orig([f'{S}/TAHOT_Gen-Deu_.txt', f'{S}/TAHOT_Jos-Est_.txt', f'{S}/TAHOT_Job-Sng_.txt', f'{S}/TAHOT_Isa-Mal_.txt'], f'{OUT}/WLC.SQLite3', {
    'description': 'Еврейский ВЗ (Ленинградский кодекс) со Стронгом', 'language': 'he', 'strong_numbers': 'true', 'strong_numbers_prefix': 'H', 'right_to_left': 'true',
    'detailed_info': 'STEPBible TAHOT, CC BY 4.0 (STEPBible.org). Еврейский текст с номерами Стронга, морфологией и подстрочником.'}, False)

# ---------- Strong lexicons ----------
def refconv(m):
    r = m.group(1).split(',')[0].strip()
    mm = re.match(r'([1-3A-Z][A-Za-z0-9]{2})\.(\d+)\.(\d+)', r)
    if not mm or mm.group(1) not in BY_CODE: return m.group(2)
    b = BY_CODE[mm.group(1)]
    return f'<a href="B:{b[0]} {mm.group(2)}:{mm.group(3)}">{b[2]} {mm.group(2)}:{mm.group(3)}</a>'

def lexicon(src, path, info, pfx):
    entries = {}; order = []
    for line in open(src, encoding='utf-8'):
        col = line.rstrip('\n').split('\t')
        if len(col) < 8 or not re.match(rf'^{pfx}\d{{4}}', col[0]): continue
        n = int(col[0][1:5]); topic = f'{pfx}{n}'
        d = col[7]
        d = re.sub(r"<ref='([^']*)'>(.*?)</ref>", refconv, d)
        d = re.sub(r"<ref='[^']*'>", '', d).replace('</ref>', '')
        d = d.replace('<BR />', '<br>').replace('<BR>', '<br>').replace('__', '&nbsp;&nbsp;')
        e = entries.get(topic)
        if not e:
            e = entries[topic] = {'lexeme': col[3], 'tr': col[4], 'short': col[6], 'defs': []}; order.append(topic)
        ext = col[1].split('=')[0].strip()
        head = f'<p class="lx-h"><b>{html.escape(col[3])}</b> <i>{html.escape(col[4])}</i> · {html.escape(col[5])} · <b>{html.escape(col[6])}</b> <span class="lx-n">{ext}</span></p>'
        e['defs'].append(head + d)
    c = new_db(path, info)
    c.execute('CREATE TABLE dictionary (topic TEXT, definition TEXT, lexeme TEXT, transliteration TEXT, short_definition TEXT)')
    for t in order:
        e = entries[t]
        c.execute('INSERT INTO dictionary VALUES (?,?,?,?,?)', (t, '<hr>'.join(e['defs']), e['lexeme'], e['tr'], e['short']))
    c.execute('CREATE UNIQUE INDEX dictionary_topic ON dictionary (topic)')
    finish(c, path)

lexicon(f'{S}/TBESG_-_Transl.txt', f'{OUT}/StrongG.dictionary.SQLite3', {'description': 'Греческий лексикон Стронга (Abbott-Smith)', 'language': 'en', 'is_strong': 'true', 'type': 'strong', 'detailed_info': 'STEPBible TBESG, CC BY 4.0.'}, 'G')
lexicon(f'{S}/TBESH_-_Transl.txt', f'{OUT}/StrongH.dictionary.SQLite3', {'description': 'Еврейский лексикон Стронга (BDB)', 'language': 'en', 'is_strong': 'true', 'type': 'strong', 'detailed_info': 'STEPBible TBESH, CC BY 4.0.'}, 'H')

# ---------- cross references (OpenBible.info, CC BY) ----------
c = new_db(f'{OUT}/TSK.crossreferences.SQLite3', {'description': 'Перекрёстные ссылки (OpenBible.info)', 'language': 'en', 'detailed_info': 'OpenBible.info cross references, CC BY.'})
c.execute('CREATE TABLE cross_references (book INTEGER, chapter INTEGER, verse INTEGER, verse_end INTEGER, book_to INTEGER, chapter_to INTEGER, verse_to_start INTEGER, verse_to_end INTEGER, votes INTEGER)')
n = 0
for f in [f'{D}/xref0.db'] + sorted(glob.glob(f'{D}/x[1-9].db')):
    s = sqlite3.connect(f)
    for fb, fc, fv, tb, tc, tvs, tve, votes in s.execute('SELECT from_book,from_chapter,from_verse,to_book,to_chapter,to_verse_start,to_verse_end,votes FROM cross_references'):
        a, b = BY_EN.get(fb), BY_EN.get(tb)
        if not a or not b or (votes or 0) < 8: continue
        c.execute('INSERT INTO cross_references VALUES (?,?,?,?,?,?,?,?,?)', (a[0], fc, fv, 0, b[0], tc, tvs, tve or 0, votes)); n += 1
c.execute('CREATE INDEX cr_index ON cross_references (book, chapter, verse)')
print('xrefs', n)
finish(c, f'{OUT}/TSK.crossreferences.SQLite3')
