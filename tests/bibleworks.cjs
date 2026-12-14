// node 24 tests/bibleworks.cjs — SQLite из Node с адаптером интерфейса sql.js.
const {DatabaseSync} = require('node:sqlite');
const {readFileSync} = require('node:fs');
const assert = require('node:assert/strict');
const source = readFileSync(__dirname+'/../app.js','utf8');
const databases = [];
class Database {
  constructor(bytes) {
    if (bytes) return databases[bytes[0]];
    this.d = new DatabaseSync(':memory:');
  }
  run(sql,args=[]) {this.d.prepare(sql).run(...args)}
  export() {return Uint8Array.of(databases.push(this)-1)}
  close() {}
  prepare(sql) {
    const st = this.d.prepare(sql);
    let iter, row;
    return {run(args){st.run(...args)},bind(args){iter=st.iterate(...args)},
      step(){row=iter.next().value;return !!row},getAsObject(){return row},
      get(){return Object.values(row)},free(){iter?.return()}};
  }
}
global.addEventListener=()=>{};
const api = new Function('initSqlJs','window','document',source.split('\n(async () => {\n  applyStyle();')[0]
  .replace(/^import .*$/m,'') + '\nreturn {S,db,DBS,loadMeta,importFile,searchRun,bwRows,bwReference,bwHighlight,BOOKS}')(
  process.argv[2] ? require(require('node:path').resolve(process.argv[2],'sql-wasm.js')).bind(null,{locateFile:f=>require('node:path').resolve(process.argv[2],f)}) : async()=>({Database}),{addEventListener(){}},{addEventListener(){},querySelector(){return {addEventListener(){}}}});
(async()=>{
 const {S,db,DBS,loadMeta,importFile,searchRun,bwRows,bwReference,bwHighlight,BOOKS}=api;
 for(const [b,,,code] of BOOKS) assert.equal(bwRows(code+' 1:1 x')[0][0],b,code);
 for(const text of ['','Foo 1:1 a','Gen 0:1 a','Gen 1:1 x\nБыт 1:1 y','Gen 1:1 x\nbad'])
   assert.throws(()=>bwRows(text));
 const data = '\uFEFFGen 1:1\tВ начале, было слово\r\nGen 1:2 В самом начале вера и дела\nJoh 1:1 Вера, любовь\nJas 1:2 Дела <img>\nRev 1:1 Ἐν ἀρχῇ\nPsa 1:1 בְּרֵאשִׁית';
 const add = text=>importFile('demo.txt',new TextEncoder().encode(text));
 const [id]=await add(data);
 const [second]=await add('Gen 1:1 новый');
 assert.notEqual(id,second);
 assert.equal(S.mods.size,2);
 for(const d of DBS.values()) d.close();
 DBS.clear();
 await loadMeta(id);
 await loadMeta(second);
 assert.equal((await searchRun('новый',second,'all')).rows.length,1);
 S.pos={b:10,c:1};
 const run=async (s,scope='all')=>(await searchRun(s,id,scope)).rows;
 for(const [query,n,scope] of [['вер',2],['.вер',0],['.вера дела',1],['/вера дела',3],
   ["'в начале",1],['’в * начале',1],['.в?ра',2],['.люб*',1],['.в*р*',2],['.вера',1,'ot'],
   ['.вера',1,'cur'],['.εν αρχη',1],['.בראשית',1],['Gen 1:1-2',2],['Быт 1:1–2',2],
   ['1:2',1],['2',1],['Ин 1:1',1],['.[]',0],['.дела',1,'nt']])
   assert.equal((await run(query,scope)).length,n,query);
 assert.match(bwHighlight((await run('.дела','nt'))[0]),/^<mark>Дела<\/mark>/);
 const d=await db(id);
 d.run('CREATE TABLE words(book_number,chapter,verse,pos,word,strong,morph)');
 d.run("INSERT INTO words VALUES(500,1,1,1,'test','G26','N-NSF')");
 S.mods.get(id).words=true;
 assert.equal((await run('G26@N-*')).length,1);
 assert.equal((await run('.*@V-*')).length,0);
 assert.equal((await run('G26','ot')).length,0);
 assert.equal((await run('G26','nt')).length,1);
 if (process.argv[3]) {
   global.JSZip=require(require('node:path').resolve(process.argv[2],'jszip.js'));
   const ids=await importFile('morph416.zip',readFileSync(process.argv[3]));
   assert.equal(ids.length,2);
   for (const m of ids) {
     assert.equal(S.mods.get(m).present.length,39);
     const verses=await searchRun('Gen 1:1',m,'all');
     assert.equal(verses.rows.length,1);
     const count=(await searchRun('.*',m,'all')).rows.length;
     console.log(m,count);
     assert.equal(count,23213);
     assert.equal((await searchRun('Rut 1:1',m,'all')).rows.length,1);
     assert.equal((await searchRun('Mal 1:1',m,'all')).rows.length,1);
   }
   const he=await searchRun('*@*','WTM416','all');
   const ar=await searchRun('*%*','WTM416','all');
   assert.equal(he.total+ar.total,432578);
   console.log(he.total,ar.total);
 }
 console.log('OK',BOOKS.length,'book codes, import, duplicate protection, search, references, morphology');
})().catch(e=>{console.error(e);process.exitCode=1});
