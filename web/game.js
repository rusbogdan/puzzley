'use strict';
const $=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];
const {Board,canvas,clamp}=Puzzle;
const icon=id=>`<svg aria-hidden="true" class="icon"><use href="#i-${id}"></use></svg>`;
const words={
  pick:['Pick a picture','Alege o imagine'], myPhoto:['My photo','Poza mea'],
  pieces:['How many pieces?','Câte piese?'],shapes:['Piece style','Forma pieselor'],
  classic:['Classic','Clasice'],magic:['Animal cuts','Animăluțe'],play:['Play','Joacă'],
  sound:['Mute sounds','Oprește sunetele'],unmute:['Turn on sounds','Pornește sunetele'],
  home:['Back to pictures','Înapoi la imagini'],peek:['See the whole picture','Vezi imaginea întreagă'],
  music:['Music','Muzică'],board:['Puzzle board. Select a piece and use arrows, Enter to place, Escape to cancel.','Tabla de joc. Alege o piesă, folosește săgețile, Enter pentru a pune, Escape pentru a anula.'],
  out:['Zoom out','Micșorează'],in:['Zoom in','Mărește'],fit:['Show all pieces','Vezi toate piesele'],
  prev:['Previous pieces','Piesele anterioare'],next:['Next pieces','Piesele următoare'],
  help:['Hint','Ajutor'],close:['Close','Închide'],camera:['Camera','Cameră'],gallery:['Gallery','Galerie'],
  privacy:['Camera and gallery photos stay on this device.','Pozele din cameră și galerie rămân pe dispozitiv.'],
  link:['Or paste a direct image link','Sau lipește adresa unei imagini'],
  load:['Use this picture','Folosește imaginea'],wait:['Getting your picture…','Se încarcă imaginea…'],
  blocked:['This site won’t share that image or it couldn’t be opened. Save it first, then choose Gallery.','Site-ul nu permite accesul sau imaginea nu se deschide. Salveaz-o și alege Galerie.'],
  invalid:['Use a direct HTTPS image link, e.g. https://…/picture.jpg','Folosește o adresă HTTPS directă, de exemplu https://…/poza.jpg'],
  badPhoto:['Try a JPG, PNG or WebP up to 20 MB.','Încearcă un JPG, PNG sau WebP de cel mult 20 MB.'],
  leave:['Leave this puzzle?','Închizi puzzle-ul?'],lost:['Your pieces will be shuffled again.','Piesele se vor amesteca din nou.'],
  stay:['Keep playing','Continuă jocul'],win:['You did it!','Ai reușit!'],
  new:['Pick another picture','Alege altă imagine'],again:['Play again','Joacă din nou'],
  total:['pieces','piese'],piece:['Piece','Piesa'],joined:['together','unite'],
  drag:['Drag a piece up or tap it, then tap the board.','Trage o piesă în sus sau atinge piesa și apoi tabla.'],
  move:['Swipe empty space to move the board.','Glisează pe spațiul liber pentru a muta tabla.'],
  empty:['Bring the groups together!','Unește grupurile de piese!'],
  tap:['Tap the board to place this piece.','Atinge tabla pentru a pune piesa.'],
  retry:['Try a little more space.','Încearcă un loc mai liber.'],
  titles:[['Rainbow Run','Coral Reef','Sky Kitten','Moonlight','Dino Island','Berry Bunny'],['Curcubeu','În adâncuri','Pisoi în zbor','Sub lună','Insula Dino','Iepurașul']]
};
let locale=navigator.language.toLowerCase().startsWith('ro')?1:0;
const t=k=>words[k][locale];
const label=(el,s)=>{el.title=s;el.setAttribute('aria-label',s);};
const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let picture=0, size=10, magic=false, custom=null, starting=false;
let game=null, selection=null, gesture=null, keys=null, won=false;
const board=$('board'), ctx=board.getContext('2d'), hitCtx=canvas(1,1).getContext('2d');
const tray=$('tray');
const palettes=[['#f588b6','#ffd651','#55dec4','#8972f7'],['#4bb7ff','#f68468','#2fd6bd'],['#ffc247','#ff6589','#937dde'],['#7443d3','#ffe077','#ff8a4d'],['#39c5ac','#f36b85','#ffd65a'],['#ff4a71','#75d975','#ffb254']];
function audioUI(){
  all('.sound').forEach(el=>{
    el.innerHTML=icon(Sound.muted?'mute':'sound');
    label(el,t(Sound.muted?'unmute':'sound'));
  });
  pressed($('music'),Sound.music&&!Sound.muted);
}
all('.sound').forEach(b=>b.onclick=()=>{Sound.toggle();audioUI();});
$('music').onclick=()=>{if(Sound.muted){Sound.toggle();if(!Sound.music) Sound.tune();}else Sound.tune();audioUI();};
function choose(){
  all('.picture').forEach((el,i)=>pressed(el,picture===i));
  all('.levels button').forEach(el=>pressed(el,Number(el.textContent)===size));
  pressed($('classic'),!magic);pressed($('magic'),magic);
}
function lobby(){
  document.documentElement.lang=locale?'ro':'en';
  $('language').textContent=locale?'EN':'RO'; label($('language'),locale?'English':'Română');
  all('[data-t],[data-label]').forEach(el=>{
    const d=el.dataset;
    if(d.icon||d.t) el.innerHTML=(d.icon?icon(d.icon):'')+(d.t?`<span>${t(d.t)}</span>`:'');
    if(d.label) label(el,t(d.label));
  });
  audioUI();
  $('pictures').replaceChildren();
  [...pictures,...(custom?[custom]:[])].forEach((src,i)=>{
    const el=document.createElement('button');
    el.className='picture';
    el.innerHTML=`<img draggable="false" alt=""><strong>${t('titles')[i]||t('myPhoto')}</strong><span class="tick">${icon('check')}</span>`;
    el.querySelector('img').src=src;
    el.onclick=()=>{picture=i;choose();};
    $('pictures').append(el);
  });
  $('levels').replaceChildren();
  for(const n of [10,20,36,64,100]) {
    const b=document.createElement('button');
    b.textContent=n; label(b,n+' '+t('total'));
    b.onclick=()=>{size=n;choose();};
    $('levels').append(b);
  }
  choose();
}
$('classic').onclick=()=>{magic=false;choose();};
$('magic').onclick=()=>{magic=true;choose();};
$('language').onclick=()=>{locale=1-locale;lobby();};
all('button.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
lobby();

// Never assign untrusted strings to HTML, navigate the WebView, or proxy a URL.
// Decode a size-bounded local blob then keep only a flattened, resized picture.
let request;
const LIMIT=20*1024*1024;
function openPhoto(){
  $('message').textContent='';$('url').value='';$('photo').showModal();
}
$('openPhoto').onclick=openPhoto;
$('photo').addEventListener('close',()=>{request?.abort();$('url').value='';});
async function decode(src){
  const img=new Image();
  img.src=src;await img.decode();
  if(!img.naturalWidth||!img.naturalHeight) throw Error();
  return img;
}
function raster(img){
  const portrait=img.naturalHeight>img.naturalWidth;
  const w=portrait?900:1200,h=portrait?1200:900;
  const sheet=canvas(w,h), c=sheet.getContext('2d');
  const ratio=Math.min(w/img.naturalWidth,h/img.naturalHeight);
  const dw=img.naturalWidth*ratio,dh=img.naturalHeight*ratio;
  // Preserve every edge of phone photos. Render a quiet backdrop for letterboxing.
  c.fillStyle='#efe9ff';c.fillRect(0,0,w,h);
  if(dw<w-1||dh<h-1){
    const fill=Math.max(w/img.naturalWidth,h/img.naturalHeight)*1.12;
    const fw=img.naturalWidth*fill,fh=img.naturalHeight*fill;
    c.save();c.filter='blur(18px)';c.globalAlpha=.6;c.drawImage(img,(w-fw)/2,(h-fh)/2,fw,fh);c.restore();
  }
  c.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);
  return sheet;
}
async function setPhoto(file,job){
  if(!file.size||file.size>LIMIT||file.type&&!/^image\/(png|jpeg|webp|gif|avif|bmp)$/i.test(file.type)) throw Error();
  const url=URL.createObjectURL(file);
  try {
    const img=await decode(url);
    if(job.signal.aborted) return;
    custom=raster(img).toDataURL('image/jpeg',.94);
    picture=pictures.length;lobby();$('photo').close();
    $('play').scrollIntoView({block:'nearest'});
  } finally {URL.revokeObjectURL(url);}
}
function startLoad(){
  request?.abort(); request=new AbortController();$('message').textContent=t('wait');return request;
}
for(const id of ['camera','gallery']){
  $(id+'Btn').onclick=()=>$(id).click();
  $(id).onchange=async()=>{
    const file=$(id).files[0];$(id).value='';
    if(!file) return;
    const job=startLoad();
    try {await setPhoto(file,job);}
    catch {if(!job.signal.aborted) $('message').textContent=t('badPhoto');}
  };
}
$('urlForm').onsubmit=async ev=>{
  ev.preventDefault();const job=startLoad();
  let url;
  try {
    url=new URL($('url').value.trim());
    if(url.protocol!=='https:'||url.username||url.password) throw Error();
  } catch {$('message').textContent=t('invalid');return;}
  const timeout=setTimeout(()=>{job.abort();if(request===job&&$('photo').open) $('message').textContent=t('blocked');},15000);
  try {
    const response=await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:job.signal});
    if(!response.ok||new URL(response.url).protocol!=='https:') throw Error();
    const type=(response.headers.get('Content-Type')||'').split(';')[0];
    const reader=response.body.getReader(), chunks=[];
    let bytes=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done) break;
      bytes+=value.length;
      if(bytes>LIMIT){reader.cancel();throw Error();}
      chunks.push(value);
    }
    await setPhoto(new Blob(chunks,{type}),job);
  } catch {
    if(request===job&&$('photo').open) $('message').textContent=t('blocked');
  } finally {clearTimeout(timeout);}
};

// Camera coordinates stay in world units; resizing or rotating never re-cuts.
const camera={x:0,y:0,k:1,base:1,w:0,h:0,dpr:1};
const screen=(x,y)=>({x:(x-camera.x)*camera.k+camera.w/2,y:(y-camera.y)*camera.k+camera.h/2});
const world=(x,y)=>({x:(x-camera.w/2)/camera.k+camera.x,y:(y-camera.h/2)/camera.k+camera.y});
const point=e=>{const r=board.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
function view(){
  const a=world(6,5),b=world(camera.w-6,camera.h-6);
  return {l:a.x,r:b.x,t:a.y,b:b.y};
}
function constrain(){
  const c=camera,hx=c.w/(2*c.k),hy=c.h/(2*c.k);
  const limit=(v,d,h)=>h>d?d/2:clamp(v,h-d/2,d*1.5-h);
  c.x=limit(c.x,game.W,hx);c.y=limit(c.y,game.H,hy);
  // Project onto the nearest admissible viewport if a pan would hide every piece.
  const marginX=hx*.72,marginY=hy*.72;
  let best=Infinity,tx,ty;
  for(const g of game.groups) for(const id of g.ids) {
    const a=game.parts[id];
    const x=g.x+a.x+a.w*(a.frame?.07:.5),y=g.y+a.y+a.h*.5;
    const px=clamp(c.x,x-marginX,x+marginX),py=clamp(c.y,y-marginY,y+marginY);
    const dist=Math.hypot(px-c.x,py-c.y);
    if(dist===0) return;
    if(dist<best){best=dist;tx=px;ty=py;}
  }
  if(best<Infinity){c.x=tx;c.y=ty;}
}
function zoom(mult){
  if(!game||gesture) return;
  camera.k=clamp(camera.k*mult,camera.base*.46,camera.base*3.5);
  constrain();draw();
}
function fit(){
  if(!game) return;
  let l=0,r=game.W,t=0,b=game.H;
  for(const g of game.groups){
    l=Math.min(l,g.l+g.x);r=Math.max(r,g.r+g.x);t=Math.min(t,g.t+g.y);b=Math.max(b,g.b+g.y);
  }
  camera.x=(l+r)/2;camera.y=(t+b)/2;
  camera.k=Math.min(camera.w/(r-l),camera.h/(b-t))*.89;draw();
}
function resize(reset=false){
  if(!game||$('game').hidden) return;
  const c=camera,prev=c.k/c.base;
  c.w=board.clientWidth;c.h=board.clientHeight;
  if(!c.w||!c.h) return;
  c.dpr=Math.min(window.devicePixelRatio||1,2);
  board.width=Math.round(c.w*c.dpr);board.height=Math.round(c.h*c.dpr);
  c.base=.89*Math.min(c.w/game.W,c.h/game.H);
  c.k=c.base*prev;
  if(reset||won) fit(); else {constrain();draw();}
}
function draw(){
  if(!game) return;
  const {w,h,k,dpr}=camera;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  ctx.translate(w/2-camera.x*k,h/2-camera.y*k);ctx.scale(k,k);
  ctx.save();
  ctx.fillStyle='#fffef9';ctx.fillRect(-6/k,-6/k,game.W+12/k,game.H+12/k);
  ctx.globalAlpha=won?1:.27;ctx.drawImage(game.source,0,0);
  ctx.restore();
  if(won) return;
  ctx.strokeStyle='#4b4d892b';ctx.lineWidth=1/k;
  for(const p of game.parts) ctx.stroke(p.path);
  function paint(g,held){
    ctx.save();ctx.translate(g.x,g.y);
    ctx.shadowColor=held?'#4330799c':'#3e466866';ctx.shadowBlur=(held?10:4)*dpr;ctx.shadowOffsetY=(held?7:3)*dpr;
    // Cast the shadow under the group, not on top of neighboring pieces.
    for(const id of g.ids) {
      const a=game.parts[id];ctx.fillStyle='#73629e';ctx.fill(a.path,'evenodd');
    }
    ctx.shadowColor='transparent';
    for(const id of g.ids) {
      const a=game.parts[id];ctx.drawImage(a.sprite,a.bounds.l-2,a.bounds.t-2);
      if(held){ctx.strokeStyle='#fff6ab';ctx.lineWidth=2/k;ctx.stroke(a.path);}
    }
    ctx.restore();
  }
  const moving=gesture?.mode==='drag'?gesture:keys;
  for(const g of game.groups) if(g!==moving?.source) paint(g,false);
  if(moving) paint(moving.group,true);
}
function updateButtons(){
  $('prev').disabled=tray.scrollLeft<2;
  $('next').disabled=tray.scrollLeft+tray.clientWidth>=tray.scrollWidth-2;
}
function renderTray(){
  selection=null;
  const pos=tray.scrollLeft;
  tray.replaceChildren();
  game.tray.forEach(id=>{
    const a=game.parts[id],el=document.createElement('button');
    el.dataset.id=id; label(el,t('piece')+' '+(id+1));pressed(el,false);
    el.append(a.sprite);tray.append(el);
  });
  if(!game.tray.length&&!won){
    const msg=document.createElement('p');msg.textContent=t('empty');tray.append(msg);
  }
  tray.scrollLeft=pos;updateButtons();
  const biggest=Math.max(0,...game.groups.map(g=>g.ids.length));
  $('joined').textContent=biggest+' / '+size+' '+t('joined');
  $('bar').max=size;$('bar').value=biggest;
  label($('bar'),$('joined').textContent);
}
function burst(x,y,n,host=document.body){
  if(reduced.matches) return;
  const colors=palettes[picture]||palettes[0];
  for(let i=0;i<n;i++){
    const el=document.createElement('i'),theta=i*6.283/n,r=n>20?110+Math.random()*180:30+Math.random()*64;
    el.className='spark';el.textContent=['✦','★','●'][i%3];
    el.style.cssText=`left:${x}px;top:${y}px;--color:${colors[i%colors.length]};--size:${13+Math.random()*20}px;--dx:${Math.cos(theta)*r}px;--dy:${Math.sin(theta)*r}px`;
    host.append(el);setTimeout(()=>el.remove(),980);
  }
}
let tipTimer;
function tip(text=''){
  clearTimeout(tipTimer);$('tips').textContent=text;
  if(text) tipTimer=setTimeout(()=>tip(),3900);
}
function place(source,x,y,where){
  const result=game.drop(source,x,y,view());
  if(!result){tip(t('retry'));draw();return;}
  won=result.won;renderTray();tip();
  if(won){
    fit();Sound.win();
    $('celebrate').textContent=size+' '+t('total')+'!';
    $('finished').src=$('thumb').src;
    $('win').showModal();burst(innerWidth/2,innerHeight*.38,52,$('win'));
    return;
  }
  Sound.snap(result.joined||result.atHome);
  if(result.joined||result.atHome) burst(where.x,where.y,12);
  if(game.groups.length===1&&game.groups[0].ids.length===1) tip(t('move'));
  constrain();draw();
}
function hint(){
  if(!game||won||gesture) return;
  keys=null;
  const biggest=[...game.groups].sort((a,b)=>b.ids.length-a.ids.length)[0];
  const anchor=biggest||{x:0,y:0};
  const id=biggest ? biggest.ids.flatMap(i=>[...game.parts[i].links]).find(i=>!biggest.ids.includes(i)) : game.tray[0];
  const moving=game.groups.find(g=>g.ids.includes(id))||game.group([id]);
  const a=game.parts[id],loc=screen(a.x+a.w/2+anchor.x,a.y+a.h/2+anchor.y);
  place(moving,anchor.x,anchor.y,{x:loc.x+board.getBoundingClientRect().left,y:loc.y+board.getBoundingClientRect().top});
  if(!won) fit();
}
$('hint').onclick=hint;
$('out').onclick=()=>zoom(.8);$('in').onclick=()=>zoom(1.25);
$('fit').onclick=()=>{if(!gesture)fit();};
$('preview').onclick=()=>$('peek').showModal();
$('peek').onclick=()=>$('peek').close();
function scrollTray(direction){
  tray.scrollBy({left:direction*tray.clientWidth*.8,behavior:reduced.matches?'auto':'smooth'});
}
$('next').onclick=()=>scrollTray(1);$('prev').onclick=()=>scrollTray(-1);
tray.onscroll=updateButtons;
tray.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){tray.scrollLeft+=e.deltaY;e.preventDefault();}};
board.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.9:1.1);};
function startGesture(e){
  if(gesture||won||!game||e.button!==0) return;
  const onTray=e.currentTarget===tray;
  const tile=onTray?e.target.closest('button'):null;
  if(onTray&&!tile) return;
  tip();keys=null;
  const pt=point(e), w=world(pt.x,pt.y);
  let group, mode,offset;
  if(onTray||selection!==null){
    const id=onTray?Number(tile.dataset.id):selection;
    const a=game.parts[id];
    group=game.group([id]);offset={x:a.x+a.w/2,y:a.y+a.h/2};
    mode=onTray?'pending':'drag';
  } else {
    group=game.hit(w.x,w.y,hitCtx);
    mode=group?'drag':'pan';
    if(group) offset={x:w.x-group.x,y:w.y-group.y};
  }
  e.currentTarget.setPointerCapture(e.pointerId);
  gesture={id:e.pointerId,owner:e.currentTarget,mode,source:group,group,offset,pt,
    startX:camera.x,startY:camera.y,left:tray.scrollLeft,tile};
  if(mode==='drag') moveGesture(e);
}
function moveGesture(e){
  const d=gesture;
  if(!d||d.id!==e.pointerId) return;
  const pt=point(e),dx=pt.x-d.pt.x,dy=pt.y-d.pt.y;
  if(d.mode==='pending'&&Math.hypot(dx,dy)>7)
    d.mode=Math.abs(dx)>Math.abs(dy)*1.35?'scroll':'drag';
  if(d.mode==='scroll'){tray.scrollLeft=d.left-dx;return;}
  if(d.mode==='pan'){
    camera.x=d.startX-dx/camera.k;camera.y=d.startY-dy/camera.k;
    constrain();
  }
  if(d.mode==='drag'){
    const w=world(pt.x,pt.y);
    d.group={...d.source,...game.bound(d.source,w.x-d.offset.x,w.y-d.offset.y)};
  }
  draw();
}
function selectTray(el){
  const id=Number(el.dataset.id);
  selection=selection===id?null:id;
  for(const b of tray.querySelectorAll('button')) pressed(b,selection===Number(b.dataset.id));
  tip(selection===null?'':t('tap'));
}
function finishGesture(e){
  const d=gesture;if(!d||d.id!==e.pointerId)return;
  moveGesture(e);gesture=null;
  if(d.mode==='pending') selectTray(d.tile);
  if(d.mode==='drag'){
    const pt=point(e);
    if(pt.y<0||pt.y>camera.h||pt.x<0||pt.x>camera.w){draw();return;}
    place(d.source,d.group.x,d.group.y,{x:e.clientX,y:e.clientY});
  }
}
function cancelGesture(e){
  if(e?.pointerId!==undefined&&e.pointerId!==gesture?.id) return;
  gesture=null;keys=null;draw();
}
for(const element of [tray,board]){
  element.onpointerdown=startGesture;element.onpointermove=moveGesture;
  element.onpointerup=finishGesture;element.onpointercancel=cancelGesture;
  element.onlostpointercapture=cancelGesture;
}
// Keyboard: select a tray button with Enter or Space, arrows move the piece;
// on the board, Space cycles existing loose groups while keyboard control is active.
tray.onclick=e=>{
  const button=e.target.closest('button');
  if(e.detail!==0||!button||won) return;
  selection=null;
  const id=Number(button.dataset.id),a=game.parts[id],source=game.group([id]);
  keys={source,group:{...source,...game.bound(source,camera.x-a.x-a.w/2,camera.y-a.y-a.h/2)}};
  board.focus();draw();
};
board.onkeydown=e=>{
  if(won||gesture) return;
  if(e.key==='Escape'){keys=null;selection=null;renderTray();draw();return;}
  if(e.key===' '&&game.groups.length){
    e.preventDefault();
    const source=game.groups[(game.groups.indexOf(keys?.source)+1)%game.groups.length];
    keys={source,group:{...source}};draw();return;
  }
  if(e.key==='Enter'&&keys){
    const {source,group}=keys;keys=null;e.preventDefault();
    place(source,group.x,group.y,{x:innerWidth/2,y:innerHeight/2});return;
  }
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!dir) return;
  e.preventDefault();const step=game.unit*(e.shiftKey?.55:.15);
  if(keys){
    const g=keys.group;
    Object.assign(g,game.bound(g,g.x+dir[0]*step,g.y+dir[1]*step));
  } else {camera.x+=dir[0]*step;camera.y+=dir[1]*step;constrain();}
  draw();
};
board.onblur=()=>{if(keys){keys=null;draw();}};
window.addEventListener('blur',()=>cancelGesture());
new ResizeObserver(()=>{if(game){cancelGesture();resize();updateButtons();}}).observe(board);

async function start(){
  if(starting) return;
  starting=true;$('play').disabled=true;
  document.querySelector('.lobby').inert=true;
  const src=pictures[picture]||custom;
  Sound.play(true);
  try {
    const img=await decode(src);
    game=new Board(raster(img),size,magic);
    won=false;keys=gesture=selection=null;
    $('thumb').src=$('peekImage').src=src;
    $('home').hidden=true;$('game').hidden=false;
    tray.scrollLeft=0;resize(true);renderTray();tip(t('drag'));audioUI();
  } catch(error) {
    console.error(error);Sound.play(false);openPhoto();$('message').textContent=t('badPhoto');
  } finally {document.querySelector('.lobby').inert=false;starting=false;$('play').disabled=false;}
}
function home(){
  tip();Sound.play(false);
  for(const d of all('dialog[open]'))d.close();
  $('game').hidden=true;$('home').hidden=false;
  tray.replaceChildren();game=gesture=keys=selection=null;
  board.width=board.height=1;
  for(const id of ['thumb','peekImage','finished']) $(id).removeAttribute('src');
  window.scrollTo(0,0);audioUI();
}
$('play').onclick=start;
$('new').onclick=$('goHome').onclick=home;
$('again').onclick=()=>{$('win').close();start();};
$('leave').onclick=()=>game.groups.length?$('confirm').showModal():home();
$('win').oncancel=e=>{e.preventDefault();home();};
