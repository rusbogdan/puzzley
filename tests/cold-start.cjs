// Run after npm run build:store. Exercise the Android asset origin in real
// Chromium processes. Routes stand in for PuzzleActivity's asset interceptor.
const {chromium}=require('playwright');
const {mkdtempSync,readFileSync,rmSync}=require('node:fs');
const assert=require('node:assert/strict');
const profile=mkdtempSync('out/language-profile-');
const origin='https://appassets.androidplatform.net';
const score='puzzley:povestara:1:sunmoon/dawn:10';
const errors=[];
async function launch(tags,check){
  const browser=await chromium.launchPersistentContext(profile,{
    executablePath:process.env.CHROMIUM || undefined,locale:'en-US',offline:true,
    viewport:{width:360,height:720},
  });
  try{
    await browser.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.origin!==origin){errors.push(url.href);return route.abort();}
      const path='out/mobile'+url.pathname;
      if(url.pathname==='/locale.js')return route.fulfill({
        contentType:'application/javascript',
        body:'window.puzzleyAndroidLocales='+JSON.stringify(tags)+';'+readFileSync(path,'utf8'),
      });
      return route.fulfill({path});
    });
    const p=browser.pages()[0];
    p.on('pageerror',error=>errors.push(error.message));
    await p.goto(origin+'/index.html');
    const choose=async mode=>{
      await p.click('#language');
      await p.click('[data-mode='+mode+']');
    };
    await check(p,choose);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
(async()=>{
  try{
    await launch(['zz-ZZ','ro-MD','en-GB'],async(p,choose)=>{
      assert.equal(await p.textContent('#play'),'Joacă');
      await p.evaluate(k=>localStorage.setItem(k,'3'),score);
      await choose('ro');
    });
    await launch(['en-GB'],async(p,choose)=>{
      assert.equal(await p.textContent('#play'),'Joacă din nou');
      await p.click('#privacyPage');
      await p.waitForSelector('section[lang=ro] h1');
      await p.click('a[href="index.html"]');
      await choose('system');
      assert.equal(await p.textContent('#play'),'Play again');
      assert.equal(await p.evaluate(()=>localStorage.getItem('puzzley:language')),null);
    });
    await launch(['zz-ZZ','ro-RO'],async p=>{
      assert.equal(await p.textContent('#play'),'Joacă din nou');
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),score),'3');
    });
    console.log('PASS three offline browser process launches at Android asset origin, override, privacy, System, progress');
  }finally{rmSync(profile,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
