// Playwright regression tests for Puzzley picture books and quarter-turns.
const {chromium}=require('playwright');
const path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const file=pathToFileURL(path.resolve(__dirname,'../web/index.html')).href;
const errors=[];
async function launch(browser,store=false){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'en-US'});
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(String(e)));
  if(store){
    await page.route('**/index.html',async route=>{
      const fs=require('node:fs');
      const html=fs.readFileSync(path.resolve(__dirname,'../web/index.html'),'utf8');
      await route.fulfill({contentType:'text/html',body:html.replace('data-store-mode="false"','data-store-mode="true"')});
    });
  }
  await page.goto(file);
  return page;
}
async function gallery(browser){
  const page=await launch(browser);
  const bytes=new Set();
  for(let book=0;book<9;book++){
    await page.tap('#books');
    assert.equal(await page.locator('#collections button').count(),9);
    await page.locator('#collections button').nth(book).tap();
    for(let n=0;n<3;n++){
      if(n)await page.tap('#later');
      assert.equal(await page.locator('#page').textContent(),(n+1)+' / 3');
      const hashes=await page.evaluate(async ()=>{
        const all=[];
        for(const card of document.querySelectorAll('#pictures button')){
          const thumb=card.querySelector('img');await thumb.decode();
          const src=Gallery.draw(book,Number(card.dataset.picture));
          const master=await decode(src);
          if(master.naturalWidth!==1600||thumb.naturalWidth!==400)throw Error('wrong resolution');
          const cv=Puzzle.canvas(80,60);cv.getContext('2d').drawImage(master,0,0,80,60);
          const pixels=cv.getContext('2d').getImageData(0,0,80,60).data;
          const hash=await crypto.subtle.digest('SHA-256',pixels);all.push([...new Uint8Array(hash)].join(','));
        }
        return all;
      });
      assert.equal(hashes.length,6);
      hashes.forEach(h=>bytes.add(h));
    }
    await page.locator('#pictures button').last().tap();
    await page.tap('#play');await page.waitForSelector('#tray button');
    const fx=await page.evaluate(()=>{
      burst(20,50,6);
      const glyphs=[...document.querySelectorAll('.spark')].map(e=>e.textContent);
      const colors=[...document.querySelectorAll('.spark')].map(e=>e.style.getPropertyValue('--color'));
      const w=Gallery.worlds[book];
      return w.glyphs.every(g=>glyphs.includes(g))&&w.colors.every(c=>colors.includes(c))&&$('thumb').src===Gallery.draw(book,17);
    });
    assert(fx);await page.tap('#leave');
  }
  assert.equal(bytes.size,162);
  await page.click('#language');await page.click('[data-mode=ro]');await page.click('#books');
  assert.equal(await page.textContent('#worlds h2'),'Albume');
  await page.close();
  console.log('PASS 9 books, 27 pages, 162 thumbnail and full SVG decodes, 162 distinct pixel hashes, all effect families, EN/RO');
}
async function play(browser){
  const page=await launch(browser);
  await page.tap('#settingsBtn');
  assert(!(await page.isChecked('#turns')));
  await page.tap('#turns');
  const scores=await page.evaluate(()=>Sound.songs.map(s=>JSON.stringify(s.notes)));
  assert.equal(new Set(scores).size,5);
  for(let n=0;n<5;n++){
    await page.selectOption('#track',String(n));
    assert.equal(await page.evaluate(()=>Sound.track),n);
  }
  await page.tap('#options .primary');await page.tap('#play');await page.waitForSelector('#tray button');
  const old=await page.evaluate(()=>({tray:game.tray.slice(),angles:game.angles.slice(),k:camera.k}));
  assert.equal(new Set(old.angles).size,4);
  const before=await page.locator('#board').screenshot();
  await page.tap('#guideBtn');
  assert(!(await page.evaluate(()=>guide)));
  assert(!before.equals(await page.locator('#board').screenshot()));
  assert.deepEqual(old,await page.evaluate(()=>({tray:game.tray.slice(),angles:game.angles.slice(),k:camera.k})));
  await page.tap('#playingOptions');
  assert(await page.isDisabled('#turns'));assert(!(await page.isChecked('#guide')));
  await page.tap('#options .primary');
  // Touch selection and the explicit turn button move an individual tray piece.
  await page.locator('#tray button').first().tap();
  const id=old.tray[0];
  await page.tap('#rotate');
  assert.equal(await page.evaluate(i=>game.angles[i],id),(old.angles[id]+1)%4);
  await page.tap('#board');
  assert.equal(await page.evaluate(()=>game.groups.length),1);
  const pose=await page.evaluate(()=>game.groups[0].q);
  await page.tap('#rotate');
  assert.equal(await page.evaluate(()=>game.groups[0].q),(pose+1)%4);
  await page.locator('#tray button').first().focus();
  await page.keyboard.press('Enter');
  const preview=await page.evaluate(()=>keys.group.q);
  await page.keyboard.press('r');
  assert.equal(await page.evaluate(()=>keys.group.q),(preview+1)%4);
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>active.q),(preview+1)%4);
  const state=()=>page.evaluate(()=>JSON.stringify([game.groups,game.tray,game.angles,camera.x,camera.y,camera.k]));
  const snapshot=await state();
  await page.tap('#guideBtn');await page.tap('#guideBtn');assert.equal(await state(),snapshot);
  for(let i=0;i<15&&!(await page.evaluate(()=>won));i++) await page.tap('#hint');
  assert(await page.isVisible('#win[open]'));await page.tap('#new');
  await page.locator('#levels button').last().tap();await page.tap('#magic');await page.tap('#play');
  await page.waitForSelector('#tray button');
  assert.equal(await page.locator('#tray button').count(),100);
  await page.tap('#hint');await page.tap('#hint');await page.tap('#hint');
  const g=await page.evaluate(()=>active.ids.slice().sort());
  assert.equal(g.length,3);
  for(let q=1;q<=4;q++){
    await page.tap('#rotate');
    assert.deepEqual(await page.evaluate(()=>active.ids.slice().sort()),g);
    assert.equal(await page.evaluate(()=>active.q),q%4);
  }
  assert(await page.evaluate(()=>!guide));
  await page.close();
  console.log('PASS 5 selectable scores, hidden guide is state-neutral, tray, placed, keyboard and 3-piece turns, 100-piece mobile');
}
async function geometry(browser){
  const page=await launch(browser);
  const checks=await page.evaluate(()=>{
    let result=0;
    for(const portrait of [false,true])for(const magic of [false,true])for(const n of [10,100]){
      const source=Puzzle.canvas(portrait?900:1200,portrait?1200:900);
      const b=new Puzzle.Board(source,n,magic,true);
      // A and B have identical translations but mismatched rotations: never join.
      b.drop(b.group([0]),0,0,null,0);
      b.drop(b.group([1]),0,0,null,1);
      if(b.groups.length!==2)throw Error('opposite rotation joined');
      for(const q of [1,2,3,0]){
        b.groups=[];b.tray=b.parts.map(p=>p.id);
        const mid=Puzzle.turn(b.W/2,b.H/2,q);
        const dx=b.W/2-mid.x,dy=b.H/2-mid.y;
        let done=false;
        for(const i of b.tray){
          const res=b.drop(b.group([i]),dx,dy,null,q);
          if(!res)throw Error('lost tile '+i);
          done=res.won;
        }
        if(done!==(q===0)||b.groups.length!==1||b.groups[0].ids.length!==n)throw Error('wrong completion '+[q,n]);
        const joined=b.groups[0];
        let now=joined;
        for(let angle=1;angle<=4;angle++){
          const r=b.rotate(now);
          const res=b.drop(now,r.x,r.y,null,r.q);
          if(!res||res.won!==((q+angle)%4===0))throw Error('wrong orientation win');
          now=res.group;
          for(const id of now.ids)for(const k of b.mask(b.parts[id],now.q)){
            const ix=k+now.y/2*b.W+now.x/2;
            if(ix<0||ix>=b.occupied.length)throw Error('mask escaped');
          }
        }
        if(now.x!==joined.x||now.y!==joined.y||now.q!==joined.q)throw Error('rotation drift');
        result++;
      }
      b.groups=[];b.tray=b.parts.map(p=>p.id);
      for(const id of b.tray){
        const g=b.group([id]),a=b.parts[id],p=Puzzle.turn(a.x+a.w/2,a.y+a.h/2,g.q);
        if(!b.drop(g,b.W/2-p.x,b.H/2-p.y))throw Error('no room');
        b.occupied.fill(0);
        for(const piece of b.groups){
          if(!b.fits(piece,piece.x,piece.y)) throw Error('overlap after stacking');
          b.fits(piece,piece.x,piece.y,true);
        }
      }
    }
    return result;
  });
  assert.equal(checks,32);await page.close();
  console.log('PASS 32 rotated assembly fixtures, incompatible turns rejected, upright-only wins, no group drift, 440 rotated stack drops');
}
async function store(browser){
  const page=await launch(browser,true);
  await page.tap('#openPhoto');
  assert(!(await page.isVisible('#urlForm')));
  assert(await page.evaluate(()=>$('urlForm').onsubmit===null&&$('url').disabled));
  assert(await page.isVisible('#cameraBtn'));assert(await page.isVisible('#galleryBtn'));
  await page.tap('#photo .close');
  assert(await page.isVisible('#privacyPage'));
  assert.equal(await page.getAttribute('#privacyPage','href'),'privacy.html');
  await page.close();
  console.log('PASS store variant: no URL form or handler, local gallery/camera kept, policy link present');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  try {await play(browser);await geometry(browser);await store(browser);await gallery(browser);assert.deepEqual(errors,[]);}
  finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
