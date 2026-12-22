// Browser review set only. Use the same scenes when capturing signed builds.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const profiles={phone:[640,360,3],tablet7:[960,540,2],tablet10:[1280,720,2],
  iphone:[956,440,3],ipad:[1376,1032,2]};
async function capture(){
 const browser=await chromium.launch();
 try{
  for(const [profile,[width,height,deviceScaleFactor]] of Object.entries(profiles)){
   for(const locale of ['en-US','ro-RO']){
    const dir='store/browser-previews/'+locale+'/'+profile;
    fs.mkdirSync(dir,{recursive:true});
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor,locale,
      reducedMotion:'reduce',isMobile:true,hasTouch:true,offline:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL('out/mobile/index.html').href);
    await p.evaluate(()=>document.fonts.ready);
    for(const [index,scene] of scenes.entries()){
      await play(p,scene,index);
      await p.waitForTimeout(450);
      assert.equal(await p.getAttribute('html','lang'),locale.slice(0,2));
      assert.deepEqual(errors,[]);
      const photo=await p.screenshot();
      await sharp(photo).removeAlpha().jpeg({quality:92,chromaSubsampling:'4:4:4'})
        .toFile(dir+'/0'+(index+1)+'.jpg');
    }
    await p.close();console.log(dir);
   }
  }
 }finally{await browser.close()}
}
capture().catch(error=>{console.error(error);process.exitCode=1});
const scenes=[['inn/bambus',64],['miorava/azura',36],['rail/bell',100],['school/boat',64],
 ['sunmoon/cloud',100],['tarsa/blueprint',36],['ventara/bubbles',64],['verdis/basket',100]];
async function play(p,[slug,n],index){
 if(index){await p.click('#leave');await p.click('#goHome')}
 await p.evaluate(([slug,n])=>{
   book=Gallery.worlds.findIndex(w=>w.slug===slug.split('/')[0]);
   picture=Array.from({length:18},(_,i)=>i).find(i=>Gallery.id(book,i)===slug);
   size=n;choose();
 },[slug,n]);
 await p.click('#play');await p.waitForSelector('#tray button');
 await p.evaluate(index=>{
   // Drop real pieces through the board engine. Keep the central cast
   // intact and vary the missing clusters along the scenery at the edges.
   const score=({x,y,w,h,id})=>{
     const u=(x+w/2)/game.W,v=(y+h/2)/game.H;
     return Math.max(Math.abs(u-.5)*1.7,Math.abs(v-.5)*2)
      +.12*Math.sin(17*id+index*7)+.09*Math.cos(8*u+index);
   };
   const parts=[...game.parts].sort((a,b)=>score(a)-score(b));
   for(const piece of parts.slice(0,Math.round(size*.8))){
     const result=game.drop(game.group([piece.id]),0,0,view(),0);
     if(!result)throw Error('Board rejected '+piece.id);
   }
   renderTray();tip();fit();draw();
 },index);
}
