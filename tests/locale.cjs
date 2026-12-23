// Run against web/index.html, the single-file export, or out/mobile/index.html.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const entry = pathToFileURL(resolve(process.argv[2] || 'web/index.html')).href;

async function exercise(browser) {
  const context = await browser.newContext({offline:true, viewport:{width:320,height:568}, locale:'en-US'});
  const errors = [];
  context.on('page', page=>page.on('pageerror', e=>errors.push(e.message)));
  await context.addInitScript(()=>{
    Object.defineProperty(navigator,'languages',{configurable:true,value:['zz-ZZ','ro-MD','en-GB']});
  });
  let p = await context.newPage();
  const language = ()=>p.getAttribute('html','lang');
  const choose = async mode=>{
    await p.click('#language');
    await p.click('[data-mode='+mode+']');
  };
  const change = tags=>p.evaluate(tags=>{
    Object.defineProperty(navigator,'languages',{value:tags});
    dispatchEvent(new Event('languagechange'));
  },tags);
  await p.goto(entry);
  assert.equal(await language(),'ro');
  const catalogue = await p.evaluate(()=>{
    const pairs = {...words};
    for(const [i,w] of Gallery.worlds.entries()){
      pairs['book'+i]=w.name;
      for(let j=0;j<18;j++)pairs[Gallery.id(i,j)]=[0,1].map(l=>Gallery.label(i,j,l));
    }
    Sound.songs.forEach((s,i)=>pairs['song'+i]=s.name);
    return pairs;
  });
  for(const [id,pair] of Object.entries(catalogue)){
    assert.equal(pair.length,2,id);
    for(const text of pair)assert(text?.trim() && !/[şţŞŢ]/.test(text),id);
  }
  for(const path of ['web/game.js','web/index.html','android/src/com/rusbogdan/puzzley/PuzzleActivity.java']){
    const src = readFileSync(path,'utf8');
    for(const match of src.matchAll(/(?:data-(?:label|t)=|\bt\(|\btip\(|showMessage\('\w+',)['"]([a-zA-Z]+)['"]/g)){
      assert(Object.hasOwn(catalogue,match[1]),path+' missing '+match[1]);
    }
  }
  await change(['zz-ZZ','en-AU','ro']);
  assert.equal(await language(),'en');
  await change(['ro']);
  assert.equal(await language(),'ro');
  await change(['rom','zz-ZZ']);
  assert.equal(await language(),'en');
  await change(['RO-Latn-RO']);
  assert.equal(await language(),'ro');
  await p.click('#books');
  assert.match(await p.textContent('#collections'),/Portul Tarsa/);
  await change(['en']);
  assert.match(await p.textContent('#collections'),/Tarsa Harbor/);
  await p.click('#worlds .close');
  await change(['ro']);
  await p.click('#openPhoto');
  if(await p.isVisible('#urlForm')){
    await p.fill('#url','bad');
    await p.click('#urlForm button');
    assert.match(await p.textContent('#message'),/adresă HTTPS/);
  }
  await p.click('#photo .close');
  await choose('en');
  await change(['zz-ZZ','ro']);
  assert.equal(await language(),'en');
  await p.close();
  p = await context.newPage();
  await p.goto(entry);
  assert.equal(await language(),'en');
  await choose('system');
  assert.equal(await language(),'ro');
  assert.equal(await p.evaluate(()=>localStorage.getItem('puzzley:language')),null);
  await p.click('#play');
  await p.waitForSelector('#tray button');
  await p.click('#tray button');
  await p.evaluate(()=>{window.originalGame=game;window.puzzleyAndroidLocales=['zz-ZZ','en-CA','ro'];Language.refresh();});
  assert.equal(await language(),'en');
  assert.equal(await p.getAttribute('#tray button','aria-pressed'),'true');
  assert.match(await p.getAttribute('#board','aria-label'),/^Puzzle board/);
  await p.click('#playingOptions');
  await p.evaluate(()=>{window.puzzleyAndroidLocales=['zz-ZZ','ro-MD'];Language.refresh();});
  assert.equal(await p.textContent('#options h2'),'Opțiuni');
  assert.match(await p.getAttribute('#tray button','aria-label'),/^Piesa /);
  assert(await p.evaluate(()=>game===window.originalGame));
  await p.click('#options .primary');
  await p.click('#leave');
  await choose('ro');
  if(await p.isVisible('#privacyPage')){
    await p.click('#privacyPage');
    await p.waitForSelector('section[lang=ro] h1');
    assert(await p.isHidden('section[lang=en]'));
    await p.click('a[href="index.html"]');
    await p.waitForSelector('#play');
    assert.equal(await language(),'ro');
  }
  await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}}));
  await p.reload();
  await choose('en');
  assert(await p.isVisible('#languageWarning'));
  assert.equal(await language(),'en');
  assert.deepEqual(errors,[]);
  console.log('PASS',entry,Object.keys(catalogue).length,'translation pairs, ordered locales, override, System, live game, storage failure');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  try {await exercise(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
