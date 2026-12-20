// Public entry point: story identities, timed scores, replay, privacy and audio.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const file=pathToFileURL(path.resolve(__dirname,'../web/index.html')).href;
const mark='#pictures [data-picture="0"] .beaten';

async function rules(page){
  const checks=await page.evaluate(()=>{
    const ids=new Set();
    for(let b=0;b<9;b++)for(let i=0;i<18;i++){
      const id=Gallery.id(b,i);
      if(!id||id.includes('undefined'))throw Error('Missing story id');
      ids.add(id);
    }
    const {rate,limits,clock,format}=Challenge;
    let now=5000;
    const watch=clock(()=>now);
    watch.sync(true);now+=900;watch.sync(true);now+=300;
    watch.sync(false);now+=60000;watch.sync(false);watch.sync(true);now+=900;
    if(watch.elapsed()!==2100||format(120001)!=='2:01')throw Error('Pause or rounding');
    let cases=0;
    for(const n of [10,20,36,64,100])for(const pace of [0,1,2])
      for(const rotate of [false,true])for(const cut of [false,true]){
        const bounds=limits(n,pace,rotate,cut),[a,b]=bounds;
        if(!a||b<=a||[a,a+1,b,b+1].map(ms=>rate(ms,bounds)).join()!=='3,2,2,1')
          throw Error('Star boundary');
        if(rotate&&a<=limits(n,pace,false,cut)[0]||cut&&a<=limits(n,pace,rotate,false)[0]
           ||pace>0&&a>=limits(n,pace-1,rotate,cut)[0]||n>10&&a<=limits(10,pace,rotate,cut)[0])
          throw Error('Difficulty did not scale');
        cases++;
      }
    Progress.record(null,10,3); // A camera/gallery/URL puzzle has no story id.
    return [ids.size,cases,localStorage.length];
  });
  assert.deepEqual(checks,[162,60,0]);
  console.log('PASS 162 distinct story ids, 60 pace/size/rotation/style cases, inclusive thresholds and pause clock');
}

async function music(page){
  // Exercise the same note scheduler as the live menu, across every full song.
  const metrics=await page.evaluate(async()=>{
    const result=[];
    for(const [i,s] of Sound.songs.entries()){
      if(s.bars.length!==16||s.changes.length!==16||
         ![...s.bars,...s.counter].every(line=>line.length===s.beats))
        throw Error('Score bar count');
      const rate=22050,n=Math.ceil((s.beats*16*30/s.bpm+2)*rate);
      const audio=await Sound.render(new OfflineAudioContext(2,n,rate),i,16);
      const l=audio.getChannelData(0),r=audio.getChannelData(1);
      let peak=0,diff=0,sum=0;
      for(let j=0;j<n;j++){
        peak=Math.max(peak,Math.abs(l[j]),Math.abs(r[j]));
        diff+=Math.abs(l[j]-r[j]);sum+=l[j]*l[j]+r[j]*r[j];
      }
      result.push([peak,Math.sqrt(sum/(n*2)),diff/n]);
    }
    return result;
  });
  assert.equal(metrics.length,5);
  for(const [peak,rms,stereo] of metrics)assert(peak<1&&rms>.003&&stereo>.0001);
  assert.equal(new Set(metrics.map(m=>m[1].toFixed(5))).size,5);
  assert(await page.evaluate(()=>!window.liveAudio));
  await page.tap('#settingsBtn');
  await page.waitForFunction(()=>window.liveAudio?.state==='running');
  await page.selectOption('#track','3');
  await page.tap('#musicSetting');
  assert(!(await page.evaluate(()=>Sound.music)));
  await page.tap('#musicSetting');await page.tap('#options .primary');
  assert(await page.evaluate(()=>Sound.track===3&&Sound.music));
  console.log('PASS 5 full 16-bar stereo renders, no clipping, first gesture menu playback, mute and track change');
}

async function solve(page){
  for(let i=0;i<10;i++)await page.tap('#hint');
  await page.waitForSelector('#win[open]');
}
async function start(page,id='#play'){
  await page.tap(id);await page.waitForSelector('#tray button');
}
async function paused(page){
  const before=await page.evaluate(()=>clock.elapsed());
  await page.waitForTimeout(140);
  assert.equal(await page.evaluate(()=>clock.elapsed()),before);
}
async function scores(page){
  await start(page);
  assert(await page.evaluate(()=>Sound.track===3&&!clock));
  await solve(page);
  assert(!(await page.isVisible('#result')));
  await page.tap('#new');
  assert.equal(await page.textContent(mark),'✓ 10');
  assert.equal(await page.textContent('#play span'),'Play again');
  assert(await page.evaluate(()=>Sound.track===3&&window.liveAudio.state==='running'));
  await page.reload();
  assert.equal(await page.textContent(mark),'✓ 10');
  await page.tap('#levels button:nth-child(2)');
  assert(!(await page.isVisible(mark)));
  assert.equal(await page.locator('#levels .finished-size').count(),1);
  assert.equal(await page.textContent('#levels .finished-size'),'10');
  await page.tap('#levels button:first-child');
  await page.tap('#settingsBtn');await page.tap('#timed');await page.selectOption('#pace','1');
  assert((await page.textContent('#targets')).includes('1:38'));
  await page.tap('#options .primary');await start(page);
  assert(await page.isVisible('#elapsed'));
  await page.tap('#playingOptions');
  assert(await page.isDisabled('#timed'));assert(await page.isDisabled('#pace'));
  await paused(page);await page.tap('#options .primary');
  await page.tap('#preview');await paused(page);await page.tap('#peek .close');
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForFunction(()=>liveAudio.state==='suspended');
  await paused(page);
  const old=await page.evaluate(()=>clock.elapsed());
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForFunction(t=>clock.elapsed()>t+60&&liveAudio.state==='running',old);
  await solve(page);
  assert.equal(await page.textContent('#result'),'★★★');
  await start(page,'#again');
  // Simulate a very leisurely replay without making CI wait several minutes.
  await page.evaluate(()=>{
    const realNow=performance.now.bind(performance);
    performance.now=()=>realNow()+300000;
  });
  await solve(page);
  assert.equal(await page.textContent('#result'),'★☆☆');
  await page.tap('#new');
  assert.equal(await page.textContent(mark),'✓ 10 ★★★');
  await page.tap('#language');await page.tap('[data-mode=ro]');
  assert.equal(await page.textContent('#play span'),'Joacă din nou');
  await page.tap('#settingsBtn');await page.tap('#timed');await page.tap('#options .primary');
  assert.equal(await page.textContent(mark),'✓ 10');
  await start(page);await solve(page);
  assert(!(await page.isVisible('#result')));await page.tap('#new');
  assert.deepEqual(await page.evaluate(()=>Object.entries(localStorage).sort()),[
    ['puzzley:language','ro'],
    ['puzzley:povestara:1:'+await page.evaluate(()=>Gallery.id(0,0))+':10','3']
  ]);
  console.log('PASS untimed + timed wins, modal and hidden pause, exact sizes, reload, RO, slower + untimed replay preserves best');
}
async function privacy(page){
  await page.evaluate(()=>localStorage.setItem('other-app','keep'));
  await page.tap('#settingsBtn');await page.tap('#erase');await page.tap('#eraseDialog .close');
  assert.equal(await page.textContent(mark),'✓ 10');
  await page.tap('#erase');await page.tap('#eraseYes');await page.tap('#options .primary');
  assert(!(await page.isVisible(mark)));
  assert.deepEqual(await page.evaluate(()=>Object.entries(localStorage).sort()),[['other-app','keep'],['puzzley:language','ro']]);
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked');}}));
  await page.reload();await start(page);await solve(page);
  assert(await page.isVisible('#temporary'));await page.tap('#new');
  assert.equal(await page.textContent(mark),'✓ 10');
  console.log('PASS clear progress confirmation, scoped erase, blocked storage session-only play');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  try{
    const page=await browser.newPage({viewport:{width:360,height:720},hasTouch:true,isMobile:true,locale:'en-US'});
    const errors=[];
    page.on('pageerror',err=>errors.push(String(err).slice(0,200)));
    page.setDefaultTimeout(5000);
    await page.addInitScript(()=>{
      const Audio=window.AudioContext;
      window.AudioContext=class extends Audio{
        constructor(...args){super(...args);window.liveAudio=this;}
      };
    });
    await page.goto(file);
    await rules(page);await music(page);await scores(page);await privacy(page);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
