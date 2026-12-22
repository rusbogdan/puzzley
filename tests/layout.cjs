const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
// CSS pixels, in both orientations. Include the transitions between layouts.
const sizes=[[280,653],[320,480],[320,568],[360,640],[360,720],[360,800],[375,667],
  [375,812],[390,844],[393,852],[412,915],[430,932],[480,800],[540,960],[600,1024],
  [768,1024],[800,1280],[820,1180],[912,1368],[1024,1280],[1024,1366],[320,320],
  [360,410],[440,460],[540,540],[720,720],[717,835],[673,841],[853,1024],
  [720,1280],[1080,1920],[1080,2520],[900,1440],[720,2560],[1080,2400]];
const views=sizes.flatMap(([w,h])=>w===h?[[w,h]]:[[w,h],[h,w]]);
const entry=pathToFileURL(process.argv[2]||'web/index.html').href;

async function check(engine,dpr){
  const browser=await engine.launch();
  try{
    const p=await browser.newPage({deviceScaleFactor:dpr,hasTouch:true,offline:true,
      locale:dpr===1?'en-US':'ro-RO',reducedMotion:'reduce'});
    const faults=[];
    p.on('pageerror',err=>faults.push(err.message));
    await p.goto(entry);
    await p.evaluate(()=>document.fonts.ready);
    for(const [width,height] of [[280,653],[320,480],[375,667],[480,320],[568,320],[812,375],[768,1024]]){
      await p.setViewportSize({width,height});
      const clipped=await p.evaluate(()=>[...document.querySelectorAll('#home button,#home h1')].filter(el=>{
        const r=el.getBoundingClientRect();
        return r.width&&(r.left<-.5||r.right>innerWidth+.5);
      }).map(el=>el.id||el.className));
      assert.deepEqual(clipped,[],[width,height].join('x'));
    }
    if(dpr===3)await p.addStyleTag({content:'@media(orientation:portrait){#game{padding:47px 0 34px}} @media(orientation:landscape){#game{padding:0 44px 21px}}'});
    for(const job of ['gallery','portrait','wide']){
      await p.evaluate(async mode=>{
        if(game)home();
        size=mode==='gallery'?10:100;
        rotating=timed=true;magic=mode==='portrait';
        if(mode!=='gallery'){
          const sheet=document.createElement('canvas');
          sheet.width=magic?300:1400;sheet.height=magic?900:500;
          const c=sheet.getContext('2d');
          c.fillStyle='#ff0000';c.fillRect(0,0,sheet.width,sheet.height);
          c.fillStyle='#00ff00';c.fillRect(8,8,sheet.width-16,sheet.height-16);
          custom=sheet.toDataURL();picture=-1;
        }
        await start();
        if(mode!=='gallery'){
          const sheet=game.source,c=sheet.getContext('2d');
          const w=magic?400:1200,h=magic?1200:1200*500/1400;
          for(const [x,y] of [[2,2],[2,h-2],[w-2,2],[w-2,h-2]]){
            const [r,g]=c.getImageData((sheet.width-w)/2+x,(sheet.height-h)/2+y,1,1).data;
            if(r<190||g>60)throw Error('Missing photo border');
          }
        }
        hint();zoom(2);
        // Keep the longest message present while testing all controls.
        clearTimeout(tipTimer);
        $('tips').textContent=t('turnHelp');
      },job);
      // Exercise live rotation, split view and cutouts without restarting.
      const matrix=dpr===3?[[390,844],[844,390],[360,800],[800,360],[412,915],[915,412]]:views;
      for(const [width,height] of matrix){
        await p.setViewportSize({width,height});
        const errors=await p.evaluate(async()=>{
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
          const errors=[];
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          function inside(box,outer){
            return box.left>=outer.left-.2&&box.right<=outer.right+.2&&box.top>=outer.top-.2&&box.bottom<=outer.bottom+.2;
          }
          function overlap(a,b){
            return Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5;
          }
          const screenBox={left:0,top:0,right:innerWidth,bottom:innerHeight};
          function controls(selector,area,limit=screenBox){
            const seen=[];
            for(const el of document.querySelectorAll(selector)){
              const box=el.getBoundingClientRect(),key=el.id||el.className;
              if(!box.width||!box.height){errors.push(key+' empty');continue}
              if(!inside(box,limit)||overlap(area,box))errors.push(key+' outside or occluding artwork');
              if(el.matches('button')&&!el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)))errors.push(key+' blocked');
              for(const [name,other] of seen)if(overlap(box,other))errors.push(key+' overlaps '+name);
              seen.push([key,box]);
            }
          }
          const area=rect('#board');
          if(!inside(area,screenBox)||area.height<90||area.width<100)errors.push('board clipped or too small');
          if(Math.abs(area.width-camera.w)>.1||Math.abs(area.height-camera.h)>.1)errors.push('stale camera');
          const boxes=[{l:0,t:0,r:game.W,b:game.H,x:0,y:0},...game.groups];
          for(const g of boxes){
            const a=screen(g.l+g.x,g.t+g.y),b=screen(g.r+g.x,g.b+g.y);
            if(a.x<0||a.y<0||b.x>camera.w||b.y>camera.h)errors.push('cropped group or picture');
            if(Math.abs((b.x-a.x)/(g.r-g.l)-(b.y-a.y)/(g.b-g.t))>1e-6)errors.push('stretch');
          }
          if(game.tray.length!==size-1)errors.push('lost progress');
          controls('#game header button,#game .progress,.sideTools button,.boardTools button,footer>.round,#tray',area);
          const tipBox=rect('#tips');
          if(!inside(tipBox,rect('#surface'))||overlap(tipBox,area))errors.push('tips');
          const tile=rect('#tray button'),sprite=rect('#tray canvas');
          if(!inside(sprite,tile)||sprite.height<4||sprite.width<4)errors.push('piece clipped');
          return errors;
        });
        if(errors.length)faults.push([job,width,height,...errors]);
      }
    }
    assert.deepEqual(faults.slice(0,12),[]);
    console.log('PASS',engine.name(),'DPR',dpr,dpr===3?6:views.length,'viewports per case');
  }finally{await browser.close()}
}
(async()=>{
  await check(chromium,1);
  if(process.env.CHROMIUM_ONLY!=='1')await check(webkit,2);
  await check(chromium,3);
})().catch(err=>{console.error(err);process.exitCode=1});
