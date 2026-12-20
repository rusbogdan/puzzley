// Run from the repository root with Node, Playwright, Chromium and OpenSSL.
// Fixture origins are loopback-only; no internet access or actual photos needed.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../web');
const listen=server=>new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve(server.address().port)));
const errors=[];
const file=pathToFileURL(path.join(root,'index.html')).href;
const options={executablePath:process.env.CHROMIUM || undefined};
const snap=async page=>page.evaluate(()=>({
  g:game?.groups.map(({ids,x,y})=>({ids,x,y})), tray:game?.tray,won,photo:$('photo').open,
  x:camera.x,y:camera.y,k:camera.k,
}));
async function drag(page,start,end,touch=false,trayDrag=false){
  const steps=10,points=[start];
  if(trayDrag) points.push({...start,y:start.y-25});
  const via=points.at(-1);
  for(let i=1;i<=steps;i++) points.push({x:via.x+(end.x-via.x)*i/steps,y:via.y+(end.y-via.y)*i/steps});
  if(touch){
    const cdp=await page.context().newCDPSession(page);
    for(const [i,p] of points.entries()) await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[p]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await cdp.detach();
  } else {
    await page.mouse.move(start.x,start.y);await page.mouse.down();
    for(const p of points.slice(1)) await page.mouse.move(p.x,p.y);
    await page.mouse.up();
  }
}
async function partPoint(page,id,dx=0,dy=0){
  return page.evaluate(([i,x,y])=>{
    const a=game.parts[i],p=screen(a.x+a.w/2+x,a.y+a.h/2+y),r=board.getBoundingClientRect();
    return {x:p.x+r.x,y:p.y+r.y};
  },[id,dx,dy]);
}
async function fromTray(page,id,dx=0,dy=0,touch=false){
  const el=page.locator('#tray [data-id="'+id+'"]');
  await el.evaluate(el=>el.scrollIntoView({block:'nearest',inline:'center'}));
  const box=await el.boundingBox();
  await drag(page,{x:box.x+box.width/2,y:box.y+box.height/2},await partPoint(page,id,dx,dy),touch,true);
}
async function assertFree(page){
  const result=await page.evaluate(()=>{
    const ids=game.tray.slice();game.occupied.fill(0);
    for(const g of game.groups){
      if(!game.fits(g,g.x,g.y))return 'overlap';
      game.fits(g,g.x,g.y,true);ids.push(...g.ids);
      if(g.x+g.l< -game.W/2||g.x+g.r>game.W*1.5||g.y+g.t< -game.H/2||g.y+g.b>game.H*1.5) return 'outside board';
    }
    return ids.length===game.parts.length && new Set(ids).size===ids.length;
  });
  assert.equal(result,true);
}
async function play(page){
  await page.click('#play');await page.waitForSelector('#tray button');
  assert.equal((await snap(page)).photo,false);
}
async function gameplay(browser,entry,width,height,touch){
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,locale:'en-US',reducedMotion:touch?'reduce':'no-preference'});
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(entry);
  assert.equal(await page.locator('.picture').count(),6);
  assert.equal(await page.evaluate(()=>[...document.images].filter(el=>el.closest('.picture')).every(img=>img.naturalWidth===400)),true);
  assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
  await page.click('#language');await page.click('[data-mode=ro]');assert.equal(await page.textContent('#play'),'Joacă');await page.click('#language');await page.click('[data-mode=system]');
  await play(page);
  assert.equal(await page.evaluate(()=>Sound.music&&!Sound.muted),true);
  await page.click('#music');assert.equal(await page.evaluate(()=>Sound.music),false);
  await page.click('#music');await page.click('#game .sound');assert.equal(await page.evaluate(()=>Sound.muted),true);
  await page.click('#game .sound');
  await page.click('#preview');await page.waitForSelector('#peek[open]');await page.click('#peekImage');
  const first=await snap(page);
  assert.equal(first.tray.length,10);
  if(touch){
    const box=await page.locator('#tray').boundingBox();
    await drag(page,{x:box.x+box.width-22,y:box.y+38},{x:box.x+18,y:box.y+38},true);
    assert(await page.evaluate(()=>tray.scrollLeft>20));
    assert.equal((await snap(page)).tray.length,10);
  }
  await fromTray(page,0,0,0,touch);
  const rect=await page.locator('#board').boundingBox();
  const free={x:rect.x+rect.width*.65,y:rect.y+rect.height*.62};
  await drag(page,free,{x:free.x-rect.width*.06,y:free.y-rect.height*.04},touch);
  const moved=await snap(page);assert(Math.hypot(moved.x-first.x,moved.y-first.y)>5);
  await fromTray(page,1,18,16,touch);
  await fromTray(page,2,-13,15,touch);
  assert.deepEqual((await snap(page)).g[0].ids.slice().sort(),[0,1,2]);
  await fromTray(page,8,0,0,touch);
  await drag(page,await partPoint(page,1),await partPoint(page,8),touch);
  const after=await snap(page);
  assert.equal(after.g.length,2);
  assert.deepEqual(after.g.find(a=>a.ids.length===3).ids.slice().sort(),[0,1,2]);
  assert(after.g.some(a=>a.ids[0]===8&&Math.abs(a.x)+Math.abs(a.y)>10));
  await assertFree(page);
  await page.click('#fit');
  for(let i=0;i<5;i++) await page.click('#in');
  // Empty-space swiping must never lose every piece.
  await drag(page,{x:rect.x+22,y:rect.y+20},{x:rect.x+rect.width-28,y:rect.y+rect.height-65},touch);
  assert(await page.evaluate(()=>game.groups.some(g=>g.ids.some(id=>{
    const a=game.parts[id],q=screen(a.x+a.w/2+g.x,a.y+a.h/2+g.y);
    return q.x>=0&&q.x<=camera.w&&q.y>=0&&q.y<=camera.h;
  }))));
  await page.click('#fit');
  await page.click('#leave');await page.click('#confirm .close');
  assert.equal((await snap(page)).g.length,2);
  for(let i=0;i<11 && !(await snap(page)).won;i++) await page.click('#hint');
  assert((await snap(page)).won);await page.waitForSelector('#win[open]');
  if(touch) assert.equal(await page.locator('.spark').count(),0);
  await page.click('#again');await page.waitForSelector('#tray button');
  for(const id of [3,0,6,9,7,5,4,8,2,1]) await fromTray(page,id,0,0,touch);
  assert((await snap(page)).won);
  await page.click('#new');
  await page.click('#magic');await page.locator('.levels button').last().click();await page.locator('.picture').last().click();
  await play(page);
  assert.equal((await snap(page)).tray.length,100);
  await page.locator('#tray button').first().click();await page.locator('#board').click();
  assert.equal((await snap(page)).tray.length,99);
  await page.setViewportSize({width:height,height:width});
  await page.waitForTimeout(100);
  assert.equal((await snap(page)).tray.length,99);
  await page.click('#leave');await page.click('#goHome');
  await page.close();
  console.log('PASS',width+'x'+height,touch?'touch':'mouse','scroll, pan, 3-piece spread, visibility, hints, manual solve, restart, 100 pieces, rotate');
}
async function cuts(browser){
  const page=await browser.newPage();
  await page.goto(file);
  const checks=await page.evaluate(()=>{
    const checks=[];
    for(const portrait of [false,true]) for(const magic of [false,true]) for(const n of [10,20,36,64,100]){
      const source=Puzzle.canvas(portrait?900:1200,portrait?1200:900);
      const puzzle=new Puzzle.Board(source,n,magic);
      if(puzzle.parts.length!==n) throw Error('bad count');
      const set=new Set([0]);
      for(const i of set)for(const id of puzzle.parts[i].links)set.add(id);
      if(set.size!==n)throw Error('disconnected');
      const cover=new Uint8Array(1200*900);
      for(const a of puzzle.parts) for(const key of a.mask) cover[key]++;
      let missing=0,extra=0;
      for(let y=puzzle.H/4;y<puzzle.H*.75;y++)for(let x=puzzle.W/4;x<puzzle.W*.75;x++){
        const count=cover[y*puzzle.W+x];if(!count)missing++;else if(count>1)extra++;
      }
      if(missing+extra>1000)throw Error('non-complementary cuts '+[n,magic,portrait,missing,extra]);
      for(const id of [...puzzle.tray]) puzzle.drop(puzzle.group([id]),0,0);
      if(puzzle.groups.length!==1||puzzle.groups[0].ids.length!==n)throw Error('no win '+[n,magic,portrait,puzzle.groups.length,puzzle.groups[0]?.ids.length]);
      checks.push({n,magic,portrait,missing,extra});
    }
    return checks;
  });
  assert.equal(checks.length,20);
  console.log('PASS 20 cut/count/orientation combinations: coverage, connectivity, shuffled completion');
  await page.evaluate(()=>{
    for(const n of [10,100])for(const magic of [false,true]){
      const b=new Puzzle.Board(Puzzle.canvas(1200,900),n,magic);
      for(const id of [...b.tray]){
        const a=b.parts[id];
        if(!b.drop(b.group([id]),600-a.x-a.w/2,450-a.y-a.h/2)) throw Error('failed placement');
        b.occupied.fill(0);
        for(const g of b.groups){
          if(!b.fits(g,g.x,g.y)) throw Error('overlap after stacking');
          b.fits(g,g.x,g.y,true);
        }
      }
      if(b.tray.length) throw Error('lost tile');
    }
  });
  console.log('PASS 220 successive drops onto occupied centers, checking all group masks after every drop');
  await page.close();
}
async function images(browser,entry){
  const page=await browser.newPage({ignoreHTTPSErrors:true,locale:'en-US'});
  page.on('pageerror',e=>errors.push(String(e)));page.setDefaultTimeout(5000);
  await page.goto(entry);
  const bytes=Buffer.from(await page.evaluate(()=>{
    const c=Puzzle.canvas(70,150),ctx=c.getContext('2d');ctx.fillStyle='red';ctx.fillRect(0,0,70,150);return c.toDataURL().split(',')[1];
  }),'base64');
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'puzzley-'));
  const key=path.join(tmp,'key.pem'),cert=path.join(tmp,'cert.pem');
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-keyout',key,'-out',cert,'-days','1','-nodes','-subj','/CN=localhost'],{stdio:'ignore'});
  const requests=[];
  const server=require('node:https').createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)},(req,res)=>{
    requests.push(req);
    if(req.url!=='/no-cors') res.setHeader('Access-Control-Allow-Origin','*');
    res.setHeader('Content-Type','image/png');
    if(req.url==='/missing'){res.writeHead(404);res.end();}else res.end(bytes);
  });
  try {
    const port=await listen(server);
    await page.click('#openPhoto');
    for(const route of ['/no-cors','/missing','/ok']){
      await page.fill('#url','https://127.0.0.1:'+port+route);
      await page.click('#urlForm button');
      if(route!=='/ok') await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('Gallery'));
      else await page.waitForSelector('#photo',{state:'hidden'});
    }
    assert.equal(requests.length,3);
    assert(requests.every(req=>!req.headers.cookie&&!req.headers.referer));
    assert.equal(await page.locator('.picture').count(),7);
    for(const field of ['camera','gallery']){
      await page.click('#openPhoto');
      const chooser=page.waitForEvent('filechooser');
      await page.click('#'+field+'Btn');
      await (await chooser).setFiles({name:'portrait.png',mimeType:'image/png',buffer:bytes});
      await page.waitForSelector('#photo',{state:'hidden'});
    }
    await play(page);assert.equal(await page.evaluate(()=>game.H),1200);
    assert.equal(requests.length,3);
    console.log('PASS real cross-origin HTTPS, no-CORS rejection, 404 fallback, camera/gallery file inputs, portrait orientation');
  } finally {server.close();fs.unlinkSync(key);fs.unlinkSync(cert);fs.rmdirSync(tmp);await page.close();}
}
(async()=>{
  const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.woff':'font/woff'};
  const server=require('node:http').createServer((req,res)=>{
    const filename=req.url==='/'?'index.html':req.url.slice(1);
    if(!fs.readdirSync(root).includes(filename)){res.writeHead(404);return res.end();}
    res.setHeader('Content-Type',mime[path.extname(filename)]||'text/plain');res.end(fs.readFileSync(path.join(root,filename)));
  });
  const browser=await chromium.launch(options);
  try{
    const entry='http://127.0.0.1:'+await listen(server)+'/';
    await gameplay(browser,file,1280,800,false);
    await gameplay(browser,entry,390,844,true);
    await images(browser,entry);
    await cuts(browser);
    assert.deepEqual(errors,[]);
  } finally {server.close();await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
