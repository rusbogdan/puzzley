const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const listings = require('../store/listings.json');
const game = require('../package.json').name;
const read = f=>fs.readFileSync('web/'+f+'.js','utf8');
const source = read('game');
const words = vm.runInNewContext('('+source.match(/const words=(\{[\s\S]*?\n *\});/)[1]+')');
const labels = vm.runInNewContext(read('gallery')+';Gallery.worlds.flatMap((w,i)=>[w.name[0],...Array.from({length:18},(_,j)=>Gallery.label(i,j,0))])').concat([...read('audio').matchAll(/name:\['([^']+)'/g)].map(m=>m[1]));
const phrases = new Set([...Object.values(words).map(pair=>pair[0]), ...labels]);
const catalogs = vm.runInNewContext(read('world')+';({languageNames,translations})');
const tags = Object.keys(listings);
assert.equal(tags.length,31);
assert.deepEqual(tags.map(t=>t.split('-')[0]),Object.keys(catalogs.languageNames));
for(const lang of Object.keys(catalogs.languageNames)){
  if(lang!=='en'&&lang!=='ro'){
    for(const key of phrases)assert(catalogs.translations[lang][key]?.trim(),lang+' missing '+key);
  }
  const apple = ({zh:'zh-Hans',pt:'pt-BR',tl:'fil'})[lang] || lang;
  const file = 'ios/'+apple+'.lproj/InfoPlist.strings';
  const strings = fs.readFileSync(file,'utf8');
  for(const key of ['NSCameraUsageDescription','NSPhotoLibraryUsageDescription']){
    assert(strings.includes('"'+key+'" = "')&&!strings.includes('= "";'),file+' '+key);
  }
  assert(fs.readFileSync('ios/Puzzley.xcodeproj/project.pbxproj','utf8').includes(file.slice(4)),file);
}
(async()=>{
  const browser = await chromium.launch();
  try{
    const p = await browser.newPage({offline:true,locale:'en-US'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const choose = async lang=>{await p.click('#language');await p.click('[data-mode='+lang+']');};
    const check = async lang=>{
      assert.equal(await p.getAttribute('html','lang'),lang);
      assert.equal(await p.getAttribute('html','dir'),['ar','fa','ur'].includes(lang)?'rtl':'ltr');
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),lang);
    };
    await p.goto(pathToFileURL(process.argv[2]||'web/index.html').href);
    for(const [i,tag] of tags.entries()){
      const lang=tag.split('-')[0];
      const [width,height]=[[320,568],[844,390],[1024,768]][i%3];
      await p.setViewportSize({width,height});
      await p.evaluate(({game,tag})=>{
        window[game+'AndroidLocales']=['zz-ZZ',tag];
        Language.select('system');
      },{game,tag});
      await check(lang);
      await choose(lang);
      await p.reload();
      await p.waitForSelector('#language');
      await check(lang);
      assert.equal(await p.evaluate(game=>localStorage.getItem(game+':language'),game),lang);
      await choose('system');
      await check('en');
    }
    // Exercise the packaged document, including dynamically translated sections.
    if(process.argv[2]?.endsWith('mobile/index.html')){
      await p.goto(new URL('privacy.html',p.url()).href);
      for(const lang of Object.keys(catalogs.languageNames)){
        await p.evaluate(code=>Language.select(code),lang);
        const section=p.locator('section[data-language]:visible');
        assert.equal(await section.getAttribute('lang'),lang);
        const text=await section.innerText();
        assert(text.includes('office@timel.es')&&text.length>200&&!text.includes('undefined'),lang);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS 31 system locales, manual choices, reloads and resets,',phrases.size,'source phrases');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
