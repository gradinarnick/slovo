"""Run with Python, Playwright and Chromium. Uses temporary local test data."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from tempfile import TemporaryDirectory
import sqlite3, gzip,shutil,os
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with TemporaryDirectory() as directory, sync_playwright() as p:
 os.chdir(directory)
 for name in ['app.js','index.html','sw.js']:shutil.copy(root/name,name)
 shutil.copytree(root/'vendor','vendor');Path('config.js').write_text('export const firebaseConfig={};')
 Path('modules').mkdir()
 for id in ['RST','KJV','GNT','StrongG.dictionary','StrongH.dictionary','TSK.crossreferences']:
  d=sqlite3.connect(':memory:')
  if 'dictionary' in id:d.execute('create table dictionary(topic text,definition text)')
  elif 'crossreferences' in id:d.execute('create table cross_references(book,chapter,verse,book_to,chapter_to,verse_to_start,verse_to_end,votes)')
  else:
   d.execute('create table verses(book_number,chapter,verse,text)')
   d.executemany('insert into verses values(500,1,?,?)',[(i,'Проба '+id+' образец текста для тестовой главы.') for i in range(1,52)])
   if id=='GNT':
    d.execute('create table words(book_number,chapter,verse,pos,word,lemma,strong,morph,gloss,translit)')
    d.executemany("insert into words values(500,1,?,?,'λόγος','λόγος','G3056','N-NSM','слово','logos')",[(i//5+1,i%5) for i in range(253)])
  d.commit();Path('modules/'+id+'.SQLite3.gz').write_bytes(gzip.compress(d.serialize()));d.close()
 server=ThreadingHTTPServer(('127.0.0.1',0),Handler);Thread(target=server.serve_forever,daemon=True).start()
 browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 ctx=browser.new_context(viewport={'width':412,'height':915},is_mobile=True,has_touch=True)
 t=ctx.new_page();errors=[];t.on('pageerror',lambda e:(print(str(e)[:100]),errors.append(str(e))))
 t.set_default_timeout(5500)
 def tap(x):t.tap(x);t.wait_for_timeout(220)
 t.goto('http://localhost:'+str(server.server_port)+'/')
 t.wait_for_selector('.primary .v')
 t.evaluate('()=>navigator.serviceWorker.ready.then(()=>true)')
 tap('[data-act=books]');tap('[data-pb="500"]');tap('[data-go="500:1:40"]')
 visible="""()=>{let v=document.querySelector('.primary .sel').getBoundingClientRect(),b=document.querySelector('.primary .wb').getBoundingClientRect();return v.top>=b.top&&v.bottom<=b.bottom+1}"""
 assert t.evaluate(visible)
 tap('#modeRow [data-windows]');tap('[data-compare=KJV]');assert t.evaluate(visible)
 tap('[data-linkpanes]');t.locator('.secondary .wb').evaluate('e=>e.scrollTop=230');tap('.primary .sel')
 assert t.locator('.secondary .wb').evaluate('e=>e.scrollTop')==230
 tap('[data-mode=study]');tap('[data-study=hits]');tap('[data-lemma-toggle]')
 for i in range(6):tap('.pager:first-of-type button:last-child' if t.locator('.pager:first-of-type button:last-child').count()==1 else '#studyBody .pager:nth-of-type(1) button:last-child')
 assert '241–253' in t.locator('#studyBody').inner_text()
 print('Pagination, navigation, split OK')
 tap('#modeRow [data-windows]');tap('[data-addwin=nt]');t.fill('[data-note]','Saved note')
 t.wait_for_timeout(550);ctx.set_offline(True);t.reload(wait_until='domcontentloaded');t.wait_for_selector('[data-note]')
 assert t.locator('[data-note]').input_value()=='Saved note'
 assert t.locator('.primary .sel').get_attribute('data-v')=='40'
 print('Offline restart with selected verse and note OK')
 tap('[data-morelist]');tap('[data-panel=data]');tap('[data-act=exp]')
 assert t.locator('#expOut a').is_visible()
 assert not errors,errors
 print('Export OK')
 import json
 backup=t.evaluate("async()=>await(await fetch(document.querySelector('#expOut a').href)).json()")
 assert backup['notes'][0][1]['text']=='Saved note'
 assert not backup['set'].get('gkey')
 backup['notes'][0][1]['t']+=10000;backup['notes'][0][1]['text']='Restored'
 t.locator('#impData').set_input_files(dict(name='save.json',mimeType='application/json',buffer=json.dumps(backup).encode()))
 t.wait_for_timeout(550)
 assert 'Restored' in t.evaluate("localStorage.getItem('slovo.notes')")
 print('Restore OK')
 tap('[data-act=pclose]' if t.locator('[data-act=pclose]').count() else '[data-act=pback]')
 tap('[data-act=books]');t.fill('#jumpForm input','Ин 1:19');tap('#jumpForm button')
 assert t.locator('.primary .sel').get_attribute('data-v')=='19' and t.evaluate(visible)
 print('Quick reference OK')
 assert not errors
 browser.close();server.shutdown()
