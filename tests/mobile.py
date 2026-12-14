from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
sql=Path(sys.argv[1])
def route(r):
    url=r.request.url.split('?')[0]
    name=url.split('/')[-1] or 'index.html'
    if name in ['sql-wasm.js','sql-wasm.wasm']:
        r.fulfill(path=sql/name,headers={'Access-Control-Allow-Origin':'*'})
    elif name in ['index.html','app.js','config.js']:
        r.fulfill(path=root/name)
    else: r.abort()
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    for width in [320,390]:
        page=browser.new_page(viewport={'width':width,'height':740},is_mobile=True,has_touch=True)
        page.set_default_timeout(4000)
        page.route('**/*',route)
        errors=[]
        page.on('pageerror',lambda e: (errors.append(str(e)),print(e)))
        page.add_init_script("""if(!localStorage.getItem('slovo.seeded')){
          localStorage.setItem('slovo.seeded','1');
          localStorage.setItem('slovo.notes','[["10:1:1","test"]]');
        }""")
        page.goto('http://slovo.test/')
        def panel(key):
            page.evaluate("""key=>{let b=document.createElement('button');b.dataset.panel=key;document.body.append(b);b.click();b.remove()}""",key)
        panel('mods')
        for i in (1,2):
            page.locator('#fileIn').set_input_files(dict(name='demo.txt',mimeType='text/plain',buffer='Gen 1:1 В начале\nGen 1:2 Вера и дела\nJoh 1:1 Слово'.encode()))
            page.wait_for_function('n=>JSON.parse(localStorage.getItem("slovo.mods")||"[]").length===n',arg=i)
        page.reload()
        page.wait_for_timeout(350)
        panel('search')
        for query,n in [('’в начале',1),('/вера слово',2),('Gen 1:1-2',2)]:
            page.fill('#sIn',query)
            page.press('#sIn','Enter')
            page.wait_for_function('n=>document.querySelectorAll("[data-sres]").length===n',arg=n)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('[data-sres="10:1:2"]').tap()
        page.wait_for_selector('#ws [data-v="2"]')
        assert 'test' in page.evaluate('localStorage.getItem("slovo.notes")')
        assert not errors,errors
        print(width,'OK')
        page.close()
    browser.close()
