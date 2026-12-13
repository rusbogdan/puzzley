// The previous catalogue identity is part of the save format. Exercise both
// real image sizes through the page API and rasterize every master; don't rely
// on V4 source hashes (which say nothing about the rendered illustrations).
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const entry=pathToFileURL(process.env.PUZZLEY_ENTRY?path.resolve(process.env.PUZZLEY_ENTRY):
  path.resolve(__dirname,'../web/index.html')).href;
const catalogue='c04026c22b7c8763fb134030cc009f1f1484234ed892f27c258b65c9a3d39f95';

async function run(browser){
  const page=await browser.newPage({viewport:{width:360,height:720},isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',err=>errors.push(String(err)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.route(/^https?:/,route=>{errors.push('unexpected network request');return route.abort()});
  await page.goto(entry);
  const rows=await page.evaluate(()=>Array.from({length:162},(_,n)=>{
    const b=Math.floor(n/18),i=n%18;return [Gallery.id(b,i),Gallery.label(b,i,0),Gallery.label(b,i,1)];
  }));
  assert.equal(createHash('sha256').update(JSON.stringify(rows)).digest('hex'),catalogue,
    'save identities or English/Romanian titles differ from V3');
  const hashes=new Set(),sizes=[];
  for(let b=0;b<9;b++){
    const results=await page.evaluate(async book=>{
      const canvas=document.createElement('canvas');
      canvas.width=160;canvas.height=120;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const result=[];
      for(let i=0;i<18;i++){
        const name=Gallery.id(book,i);
        const requireTrue=(ok,why)=>{if(!ok)throw Error(name+': '+why)};
        const xml=src=>{
          requireTrue(src.startsWith('data:image/svg+xml;'),'not a self-contained SVG');
          return decodeURIComponent(src.slice(src.indexOf(',')+1));
        };
        const full=Gallery.draw(book,i),small=Gallery.draw(book,i,true),source=xml(full);
        requireTrue(full===Gallery.draw(book,i),'unstable draw');
        requireTrue(source===xml(small).replace('width="400" height="300"','width="1600" height="1200"'),'preview differs from master');
        requireTrue(!/NaN|Infinity|undefined|<image\b|<script\b|foreignObject|<filter\b|<animate\b|@import/.test(source),'invalid number or dependency');
        const doc=new DOMParser().parseFromString(source,'image/svg+xml');
        requireTrue(!doc.querySelector('parsererror'),'invalid XML');
        requireTrue(doc.documentElement.getAttribute('viewBox')==='0 0 800 600','unexpected framing');
        const ids=Array.from(doc.querySelectorAll('[id]'),node=>node.id);
        const defined=new Set(ids);
        requireTrue(defined.size===ids.length,'reused definition id');
        for(const ref of source.matchAll(/(?:href="|url\()([^")]+)/g)){
          requireTrue(ref[1][0]==='#'&&defined.has(ref[1].slice(1)),'external or unresolved paint/object');
        }
        let hash='';
        for(const src of [small,full]){
          const image=new Image();image.src=src;await image.decode();
          const scale=src===full?4:1;
          requireTrue(image.naturalWidth===400*scale&&image.naturalHeight===300*scale,'wrong image dimensions');
          ctx.clearRect(0,0,160,120);ctx.drawImage(image,0,0,160,120);
          const pixels=ctx.getImageData(0,0,160,120).data;
          for(let offset=3;offset<pixels.length;offset+=4)requireTrue(pixels[offset]===255,'unpainted background');
          if(src===full)hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels))).join(',');
          image.src='';
        }
        result.push([hash,full.length]);
      }
      return result;
    },b);
    for(const [hash,size] of results){hashes.add(hash);sizes.push(size);}
  }
  assert.equal(hashes.size,162,'duplicate rasterized scenes');
  assert.deepEqual(errors,[]);
  console.log('PASS 162 ordered V3 identities and bilingual labels; 324 offline SVG decodes; matching framing, local paints, opaque coverage and 162 distinct renders');
  console.log('Encoded master lengths: avg',Math.round(sizes.reduce((a,b)=>a+b)/sizes.length),'max',Math.max(...sizes));
}
(async()=>{
  const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
  try{await run(browser)}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
