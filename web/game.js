'use strict';
const $=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];
const {Board,canvas,clamp,turn}=Puzzle;
const storeMode=document.documentElement.dataset.storeMode==='true';
const icon=id=>`<svg aria-hidden="true" class="icon"><use href="#i-${id}"></use></svg>`;
const words={
  language:['Language','Limbă'],system:['System','Limba sistemului'],
  notSaved:['Language changed for this session only.','Limba s-a schimbat doar pentru această sesiune.'],
  placeholder:['https://…/picture.jpg','https://…/poza.jpg'],
  pickerUnavailable:['Couldn’t open the photo picker.','Nu am putut deschide galeria.'],
  captureFailed:['Couldn’t open the camera photo. Try again.','Nu am putut deschide fotografia. Încearcă din nou.'],
  artFailed:['Couldn’t open this picture. Choose another.','Nu am putut deschide imaginea. Alege alta.'],
  timed:['Play with a timer','Joc cronometrat'],pace:['Age group','Grupă de vârstă'],
  elapsed:['Time spent playing','Timp de joc'],stars:['stars','stele'],finish:['for finishing','la final'],
  beaten:['Completed','Rezolvat'],musicSetting:['Music in menus & game','Muzică în meniu și joc'],
  erase:['Clear progress','Șterge progresul'],eraseAsk:['Clear all progress?','Ștergi tot progresul?'],
  eraseText:['This removes completion marks and best scores for every puzzle on this device.','Se vor șterge toate marcajele și scorurile puzzle-urilor de pe acest dispozitiv.'],
  cancel:['Keep my progress','Păstrează progresul'],erased:['Progress cleared.','Progres șters.'],
  eraseFailed:['Couldn’t clear saved progress.','Nu am putut șterge progresul salvat.'],
  temporary:['Progress is available only until you close this game.','Progresul e disponibil doar până la închiderea jocului.'],
  settings:['Options','Opțiuni'], earlier:['Previous pictures','Imaginile anterioare'],later:['Next pictures','Imaginile următoare'],
  books:['Picture books','Albume'],guide:['Show picture guide','Arată imaginea pe tablă'],
  turns:['Rotate pieces','Rotește piesele'],turn:['Turn 90° clockwise','Rotește cu 90° spre dreapta'],
  turnHelp:['Tap a piece and use ↻ or press R. Finish with the whole picture upright.','Atinge o piesă și folosește ↻ sau apasă R. La final, imaginea trebuie să stea dreaptă.'],
  nextGame:['Choose rotation before you start.','Alege rotirea înainte de joc.'],
  upright:['Turn the picture upright to finish!','Rotește imaginea până stă dreaptă!'],
  tune:['Choose a song','Alege un cântec'],done:['Done','Gata'],policy:['Privacy policy','Confidențialitate'],
  fullscreen:['Full screen','Ecran complet'],exitScreen:['Exit full screen','Ieși din ecran complet'],
  pick:['Pick a picture','Alege o imagine'], myPhoto:['My photo','Poza mea'],
  pieces:['How many pieces?','Câte piese?'],shapes:['Piece style','Forma pieselor'],
  classic:['Classic','Clasice'],magic:['Animal cuts','Animăluțe'],play:['Play','Joacă'],
  sound:['Mute sounds','Oprește sunetele'],unmute:['Turn on sounds','Pornește sunetele'],
  home:['Back to pictures','Înapoi la imagini'],peek:['See the whole picture','Vezi imaginea întreagă'],
  music:['Music','Muzică'],board:['Puzzle board. Select a piece and use arrows, Enter to place, Escape to cancel.','Tabla de joc. Alege o piesă, folosește săgețile, apasă Enter pentru a o așeza sau Escape pentru a anula.'],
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

};
let locale;
const t=k=>Language.text(words[k]);
const pieceCount=n=>n+(locale==='ro' && n>=20?' de ':' ')+t('total');
function showMessage(id,key){
  $(id).dataset.message=key;
  $(id).textContent=key?t(key):'';
}
const label=(el,s)=>{el.title=s;el.setAttribute('aria-label',s);};
const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let picture=0, book=0, page=0, size=10, magic=false, custom=null, starting=false;
let active=null, guide=true, rotating=false;
let game=null, selection=null, gesture=null, keys=null, won=false;
const board=$('board'), ctx=board.getContext('2d'), hitCtx=canvas(1,1).getContext('2d');
const tray=$('tray');
// Completion keys depend on story identity + exact piece count, never gallery
// position or translation. Scores are personal, normalized by the selected pace.
// We never persist a child's age, name, timer history, photos, or URLs.
const Progress=(()=>{
  // Preserve scores from before the Alidomia rename. This is a persistent storage key.
  const prefix='puzzley:povestara:1:';
  const fallback=new Map();
  let temporary=false;
  const key=(scene,n)=>prefix+scene+':'+n;
  const valid=value=>Number.isInteger(value)&&value>=0&&value<=3;
  function read(scene,n){
    if(!scene)return null;
    const k=key(scene,n);
    let value=fallback.get(k);
    if(!temporary)try{
      const data=localStorage.getItem(k);
      if(data!==null&&/^[0-3]$/.test(data))value=Math.max(value||0,Number(data));
    }catch{temporary=true;}
    return valid(value)?value:null;
  }
  function record(scene,n,stars){
    if(!scene||!valid(stars))return;
    const k=key(scene,n),best=Math.max(read(scene,n)||0,stars);
    fallback.set(k,best);
    if(!temporary)try{localStorage.setItem(k,String(best));}catch{temporary=true;}
  }
  function erase(){
    fallback.clear();
    try{
      const keys=[];
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i);
        if(k?.startsWith(prefix))keys.push(k);
      }
      keys.forEach(k=>localStorage.removeItem(k));temporary=false;return true;
    } catch {temporary=true;return false;}
  }
  return {read,record,erase,get temporary(){return temporary;}};
})();

const Challenge=(()=>{
  // Initial, intentionally generous design targets, not child-development data.
  // Search takes longer as the tray fills; rotations and inset silhouettes add work.
  function limits(n,pace,rotating,magic){
    const sec=(8+n*[14,9,6][pace]*(1+.17*Math.log2(n/10)))*(rotating?1.55:1)*(magic?1.12:1);
    return [Math.ceil(sec)*1000,Math.ceil(sec*1.6)*1000];
  }
  const rate=(ms,[fast,steady])=>ms<=fast?3:ms<=steady?2:1;
  function format(ms){
    // Round up: the elapsed display and inclusive whole-second cutoffs agree.
    const sec=Math.ceil(ms/1000);
    return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  }
  function clock(now=()=>performance.now()){
    let started=null,total=0;
    return {
      sync(run){
        if(!run&&started!==null){total+=Math.max(0,now()-started);started=null;}
        if(run&&started===null)started=now();
      },
      elapsed(){return total+(started===null?0:Math.max(0,now()-started));}
    };
  }
  return {limits,rate,clock,format};
})();
let timed=false,pace=0,clock=null,clockTicker=0;
function currentArt(){
  return picture<0?null:Gallery.id(book,picture);
}
function tickClock(){
  if(!clock)return;
  $('elapsed').textContent=Challenge.format(clock.elapsed());
}
function syncClock(){
  if(!clock)return;
  const running=!!game&&!won&&!document.hidden&&!document.querySelector('dialog[open]');
  clock.sync(running);clearInterval(clockTicker);
  if(running)clockTicker=setInterval(tickClock,200);
  tickClock();
}
function resetClock(){
  clearInterval(clockTicker);clock=null;
  $('elapsed').hidden=true;$('elapsed').textContent='';
}
function beginClock(){
  resetClock();
  if(!timed)return;
  clock=Challenge.clock();$('elapsed').hidden=false;
  label($('elapsed'),t('elapsed'));syncClock();
}
document.addEventListener('visibilitychange',syncClock);
window.addEventListener('pagehide',()=>{clock?.sync(false);clearInterval(clockTicker);});
window.addEventListener('pageshow',syncClock);
const dialogs=new MutationObserver(syncClock);
all('dialog').forEach(el=>dialogs.observe(el,{attributes:true,attributeFilter:['open']}));
function scoreWin(){
  clock?.sync(false);
  const elapsed=clock?.elapsed()||0;
  const stars=timed?Challenge.rate(elapsed,Challenge.limits(size,pace,rotating,magic)):0;
  Progress.record(currentArt(),size,stars);
  winSummary={stars,elapsed};
  showScore();
  $('temporary').hidden=!currentArt()||!Progress.temporary;
  resetClock();
}
let winSummary;
function showScore(){
  const {stars,elapsed}=winSummary;
  $('result').hidden=!timed;
  $('result').textContent=timed?'★'.repeat(stars)+'☆'.repeat(3-stars):'';
  label($('result'),timed?stars+' / 3 '+t('stars'):'');
  $('celebrate').textContent=pieceCount(size)+'!'+(timed?' · '+Challenge.format(elapsed):'');
}
function updateScores(){
  for(const el of all('#pictures .picture')){
    const i=Number(el.dataset.picture);
    const score=i<0?null:Progress.read(Gallery.id(book,i),size);
    const badge=el.querySelector('.beaten');
    const stars=timed&&score?' '+'★'.repeat(score):'';
    const name=el.querySelector('strong').textContent;
    badge.hidden=score===null;
    badge.textContent=score===null?'':'✓ '+size+stars;
    label(el,name+(score!==null?', '+t('beaten')+' · '+pieceCount(size)+stars:''));
  }
  const scene=currentArt();
  for(const el of all('.levels button')){
    const n=Number(el.textContent),done=Progress.read(scene,n)!==null;
    el.classList.toggle('finished-size',done);
    label(el,pieceCount(n)+(done?', '+t('beaten'):''));
  }
  const replay=Progress.read(scene,size)!==null;
  $('play').querySelector('span').textContent=t(replay?'again':'play');
  $('play').querySelector('use').setAttribute('href',replay?'#i-replay':'#i-play');
}
function challengePanel(){
  $('timed').checked=timed;$('timed').disabled=!!game;
  $('pace').disabled=!!game;$('pace').value=String(pace);
  $('challenge').hidden=!timed;
  const [fast,steady]=Challenge.limits(size,pace,rotating,magic);
  $('targets').textContent=timed?`${pieceCount(size)} · ★★★ ≤ ${Challenge.format(fast)} · ★★ ≤ ${Challenge.format(steady)} · ★ ${t('finish')}`:'';
}
$('timed').onchange=e=>{if(!game){timed=e.target.checked;challengePanel();updateScores();}};
$('pace').onchange=e=>{if(!game){pace=Number(e.target.value);challengePanel();}};
$('erase').onclick=()=>$('eraseDialog').showModal();
$('eraseYes').onclick=()=>{
  const ok=Progress.erase();updateScores();$('eraseDialog').close();
  showMessage('eraseMessage',ok?'erased':'eraseFailed');
};
$('musicSetting').onchange=()=>{
  if(Sound.music!==$('musicSetting').checked)Sound.tune();
  audioUI();
};

function audioUI(){
  $('musicSetting').checked=Sound.music;
  all('.sound').forEach(el=>{
    el.innerHTML=icon(Sound.muted?'mute':'sound');
    label(el,t(Sound.muted?'unmute':'sound'));
  });
  pressed($('music'),Sound.music&&!Sound.muted);
}
all('.sound').forEach(b=>b.onclick=()=>{Sound.toggle();audioUI();});
$('music').onclick=()=>{if(Sound.muted){Sound.toggle();if(!Sound.music) Sound.tune();}else Sound.tune();audioUI();};
function choose(){
  updateScores();
  all('#pictures .picture').forEach(el=>pressed(el,picture===Number(el.dataset.picture)));
  all('.levels button').forEach(el=>pressed(el,Number(el.textContent)===size));
  pressed($('classic'),!magic);pressed($('magic'),magic);
}
function card(src,name,index,handler){
  const el=document.createElement('button');
  el.className='picture';el.dataset.picture=index;
  el.innerHTML=`<img draggable="false" alt=""><strong>${name}</strong><span class="beaten" hidden aria-hidden="true"></span><span class="tick">${icon('check')}</span>`;
  el.querySelector('img').src=src;
  label(el,name);el.onclick=handler;
  return el;
}
function shelf(){
  const world=Gallery.worlds[book];
  $('books').innerHTML=icon('grid')+'<span>'+Language.text(world.name)+'</span> ▾';
  label($('books'),t('books')+': '+Language.text(world.name));
  $('page').textContent=(page+1)+' / 3';
  const items=[];
  for(let i=page*6;i<page*6+6;i++){
    items.push(card(Gallery.source(book,i,true),Language.text([Gallery.label(book,i,0),Gallery.label(book,i,1)]),i,()=>{picture=i;choose();}));
  }
  if(custom) items.push(card(custom,t('myPhoto'),-1,()=>{picture=-1;choose();}));
  $('pictures').replaceChildren(...items);choose();
}
function browse(delta){
  page=(page+delta+3)%3;picture=page*6;shelf();
}
$('earlier').onclick=()=>browse(-1);$('later').onclick=()=>browse(1);
function renderBooks(){
  const items=Gallery.worlds.map((world,w)=>{
    const el=card(Gallery.source(w,0,true),Language.text(world.name),w,()=>{
      book=w;page=picture=0;shelf();$('worlds').close();
    });
    pressed(el,w===book);return el;
  });
  $('collections').replaceChildren(...items);
}
$('books').onclick=()=>{
  renderBooks();$('worlds').showModal();
};
$('worlds').onclose=()=>$('collections').replaceChildren();
function toggleGuide(on){
  guide=on;$('guide').checked=on;pressed($('guideBtn'),on);draw();
}
$('guideBtn').onclick=()=>toggleGuide(!guide);
$('guide').onchange=e=>toggleGuide(e.target.checked);
$('turns').onchange=e=>{if(!game){rotating=e.target.checked;challengePanel();}};
$('track').onchange=e=>{Sound.select(Number(e.target.value));audioUI();};
function renderOptions(){
  challengePanel();audioUI();
  $('turns').disabled=!!game;$('turns').checked=rotating;$('guide').checked=guide;
  $('turnHelp').textContent=t('turnHelp')+(game?' '+t('nextGame'):'');
  $('track').replaceChildren(...Sound.songs.map((s,i)=>new Option(Language.text(s.name),i,false,i===Sound.track)));
}
function options(){
  showMessage('eraseMessage','');renderOptions();$('options').showModal();
}
$('settingsBtn').onclick=$('playingOptions').onclick=options;
const full=all('.fullscreen')[0];
function fullscreenUI(){
  full.hidden=!document.fullscreenEnabled||!document.documentElement.requestFullscreen||storeMode;
  label(full,t(document.fullscreenElement?'exitScreen':'fullscreen'));
}
full.onclick=async()=>{
  try{
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {full.hidden=true;}
};
document.addEventListener('fullscreenchange',fullscreenUI);
function lobby(){
  all('[data-t],[data-label]').forEach(el=>{
    const d=el.dataset;
    if(d.icon||d.t) el.innerHTML=(d.icon?icon(d.icon):'')+(d.t?`<span>${t(d.t)}</span>`:'');
    if(d.label) label(el,t(d.label));
  });
  audioUI();
  $('privacyPage').hidden=!storeMode;$('privacyPage').textContent=t('policy');
  fullscreenUI();shelf();
  $('levels').replaceChildren();
  for(const n of [10,20,36,64,100]) {
    const b=document.createElement('button');
    b.textContent=n; label(b,pieceCount(n));
    b.onclick=()=>{size=n;choose();};
    $('levels').append(b);
  }
  choose();
}
$('classic').onclick=()=>{magic=false;choose();};
$('magic').onclick=()=>{magic=true;choose();};
for(const [code,name] of Object.entries(Language.names)){
  if(code==='en'||code==='ro')continue;
  const b=document.createElement('button');
  b.dataset.mode=b.lang=code;b.dir='auto';b.textContent=name;
  $('languages').insertBefore(b,$('languageWarning'));
}
$('language').onclick=()=>{
  $('languages').showModal();
  $('languages').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
};
all('[data-mode]').forEach(button=>button.onclick=()=>{
  Language.select(button.dataset.mode);
  if($('languageWarning').hidden)$('languages').close();
});
all('dialog h2').forEach(h=>{
  h.id=h.parentElement.id+'Title';
  h.parentElement.setAttribute('aria-labelledby',h.id);
});
Language.onchange=(lang,mode,saved)=>{
  const next=lang;
  if(locale!==next){
    locale=next;
    lobby();
    $('url').placeholder=t('placeholder');
    all('[data-message]').forEach(el=>showMessage(el.id,el.dataset.message));
    if($('worlds').open)renderBooks();
    if($('options').open)renderOptions();
    if(game){
      label($('elapsed'),t('elapsed'));
      all('#tray button').forEach(el=>label(el,t('piece')+' '+(Number(el.dataset.id)+1)));
      updateTrayText();
      if(won)showScore();
    }
  }
  $('language').textContent=lang.toUpperCase();
  label($('language'),t('language')+': '+(mode==='system'?t('system')+' · ':'')+Language.names[lang]);
  all('[data-mode]').forEach(b=>pressed(b,b.dataset.mode===mode));
  $('languageWarning').hidden=saved;
};
all('button.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
Language.refresh();

// Never assign untrusted strings to HTML, navigate the WebView, or proxy a URL.
// Decode a size-bounded local blob then keep only a flattened, resized picture.
let request;
const LIMIT=20*1024*1024;
function openPhoto(){
  showMessage('message','');$('url').value='';$('photo').showModal();
}
$('openPhoto').onclick=openPhoto;
$('photo').addEventListener('close',()=>{request?.abort();$('url').value='';});
async function decode(src){
  const img=new Image();
  img.src=src;await img.decode();
  if(!img.naturalWidth||!img.naturalHeight) throw Error();
  return img;
}
// Keep geometry fixed at 1200 x 900. On small devices one 1x sheet is enough.
// A packed image is already a bitmap, so only the standalone SVG needs flattening.
const economy=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4;
function illustration(img){
  const dense=!economy&&Math.min(innerWidth/1200,innerHeight/900)*Math.min(devicePixelRatio||1,2)>1;
  const resolution=dense?4/3:1;
  let bitmap=img;
  if(!Gallery.packed){
    bitmap=canvas(1200*resolution,900*resolution);
    bitmap.getContext('2d').drawImage(img,0,0,bitmap.width,bitmap.height);
  }
  return {width:1200,height:900,bitmap,resolution};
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
  if(!file.size||file.size>LIMIT||file.type&&!/^image\/(png|jpeg|webp|gif|avif|heic|heif|bmp)$/i.test(file.type)) throw Error();
  const url=URL.createObjectURL(file);
  try {
    const img=await decode(url);
    if(job.signal.aborted) return;
    custom=raster(img).toDataURL('image/jpeg',.94);
    picture=-1;lobby();$('photo').close();
    $('play').scrollIntoView({block:'nearest'});
  } finally {URL.revokeObjectURL(url);}
}
function startLoad(){
  request?.abort(); request=new AbortController();showMessage('message','wait');return request;
}
for(const id of ['camera','gallery']){
  $(id+'Btn').onclick=()=>$(id).click();
  $(id).onchange=async()=>{
    const file=$(id).files[0];$(id).value='';
    if(!file) return;
    const job=startLoad();
    try {await setPhoto(file,job);}
    catch {if(!job.signal.aborted) showMessage('message','badPhoto');}
  };
}
if(storeMode){
  $('urlForm').hidden=true;$('url').disabled=true;
  $('urlForm').querySelector('button').disabled=true;
} else $('urlForm').onsubmit=async ev=>{
  ev.preventDefault();const job=startLoad();
  let url;
  try {
    url=new URL($('url').value.trim());
    if(url.protocol!=='https:'||url.username||url.password) throw Error();
  } catch {showMessage('message','invalid');return;}
  const timeout=setTimeout(()=>{job.abort();if(request===job&&$('photo').open) showMessage('message','blocked');},15000);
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
    if(request===job&&$('photo').open) showMessage('message','blocked');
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
    const local=turn(a.x+a.w*(a.frame?.07:.5),a.y+a.h*.5,g.q);
    const x=g.x+local.x,y=g.y+local.y;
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
function resize(){
  if(!game||$('game').hidden) return;
  const c=camera;
  const bounds=board.getBoundingClientRect();
  c.w=bounds.width;c.h=bounds.height;
  if(!c.w||!c.h) return;
  c.dpr=Math.min(window.devicePixelRatio||1,economy?1.5:2);
  board.width=Math.round(c.w*c.dpr);board.height=Math.round(c.h*c.dpr);
  c.base=.89*Math.min(c.w/game.W,c.h/game.H);
  // A new viewport must include loose groups too, even after manual zoom.
  fit();
}
let pendingPaint=0;
function draw(){
  if(pendingPaint){cancelAnimationFrame(pendingPaint);pendingPaint=0;}
  if(!game) return;
  const {w,h,k,dpr}=camera;
  ctx.setTransform(board.width/w,0,0,board.height/h,0,0);ctx.clearRect(0,0,w,h);
  ctx.translate(w/2-camera.x*k,h/2-camera.y*k);ctx.scale(k,k);
  ctx.save();
  ctx.fillStyle='#fffef9';ctx.fillRect(-6/k,-6/k,game.W+12/k,game.H+12/k);
  if(guide||won) {
    ctx.globalAlpha=won?1:.27;
    ctx.drawImage(game.source.bitmap||game.source,0,0,game.W,game.H);
  }
  ctx.restore();
  if(won) return;
  ctx.strokeStyle='#4b4d892b';ctx.lineWidth=1/k;
  if(guide) for(const p of game.parts) ctx.stroke(p.path);
  function paint(g,held){
    ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.q*Math.PI/2);
    ctx.shadowColor=held?'#4330799c':'#3e466866';ctx.shadowBlur=(held?8:economy?0:4)*dpr;ctx.shadowOffsetY=(held?7:3)*dpr;
    // Cast the shadow under the group, not on top of neighboring pieces.
    for(const id of g.ids) {
      const a=game.parts[id];ctx.fillStyle='#73629e';ctx.fill(a.path,'evenodd');
    }
    ctx.shadowColor='transparent';
    for(const id of g.ids) {
      const a=game.parts[id];ctx.drawImage(a.sprite,a.bounds.l-2,a.bounds.t-2,a.sprite.width/a.scale,a.sprite.height/a.scale);
      if(held||rotating&&active===g&&selection===null){ctx.strokeStyle='#fff6ab';ctx.lineWidth=2/k;ctx.stroke(a.path);}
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
    a.sprite.style.transform='rotate('+(game.angles[id]*90)+'deg)';
    el.append(a.sprite);tray.append(el);
  });
  if(!game.tray.length&&!won)tray.append(document.createElement('p'));
  updateTrayText();
  tray.scrollLeft=pos;updateButtons();
}
function updateTrayText(){
  const msg=tray.querySelector('p');
  if(msg)msg.textContent=t(game.groups.length===1?'upright':'empty');
  const biggest=Math.max(0,...game.groups.map(g=>g.ids.length));
  $('joined').textContent=biggest+' / '+size+' '+t('joined');
  $('bar').max=size;$('bar').value=biggest;
  label($('bar'),$('joined').textContent);
}
function burst(x,y,n,host=document.body){
  if(reduced.matches) return;
  if(economy)n=Math.min(n,12);
  const {colors,glyphs}=Gallery.worlds[book];
  for(let i=0;i<n;i++){
    const el=document.createElement('i'),theta=i*6.283/n,r=n>20?110+Math.random()*180:30+Math.random()*64;
    el.setAttribute('aria-hidden','true');el.className='spark';el.textContent=glyphs[i%glyphs.length];
    el.style.cssText=`left:${x}px;top:${y}px;--color:${colors[i%colors.length]};--size:${13+Math.random()*20}px;--dx:${Math.cos(theta)*r}px;--dy:${Math.sin(theta)*r}px`;
    host.append(el);setTimeout(()=>el.remove(),980);
  }
}
let tipTimer;
function tip(text=''){
  clearTimeout(tipTimer);showMessage('tips',text);
  if(text) tipTimer=setTimeout(()=>tip(),3900);
}
function place(source,x,y,where,q=source.q){
  const result=game.drop(source,x,y,view(),q);
  if(!result){tip('retry');draw();return;}
  won=result.won;active=result.group;renderTray();tip();
  if(won){
    scoreWin();fit();Sound.win();
    $('finished').src=$('thumb').src;
    $('win').showModal();burst(innerWidth/2,innerHeight*.38,52,$('win'));
    return;
  }
  Sound.snap(result.joined||result.atHome);
  if(result.joined||result.atHome) burst(where.x,where.y,12);
  if(game.groups.length===1&&game.groups[0].ids.length===1) tip(rotating?'turnHelp':'move');
  if(result.group.ids.length===size) tip('upright');
  constrain();draw();
}
function hint(){
  if(!game||won||gesture) return;
  keys=null;
  const biggest=[...game.groups].sort((a,b)=>b.ids.length-a.ids.length)[0];
  if(biggest?.q){
    place(biggest,0,0,{x:innerWidth/2,y:innerHeight/2},0);fit();return;
  }
  const anchor=biggest||{x:0,y:0};
  const id=biggest ? biggest.ids.flatMap(i=>[...game.parts[i].links]).find(i=>!biggest.ids.includes(i)) : game.tray[0];
  const moving=game.groups.find(g=>g.ids.includes(id))||game.group([id]);
  const a=game.parts[id],loc=screen(a.x+a.w/2+anchor.x,a.y+a.h/2+anchor.y);
  place(moving,anchor.x,anchor.y,{x:loc.x+board.getBoundingClientRect().left,y:loc.y+board.getBoundingClientRect().top},0);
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
    group=game.group([id]);offset=turn(a.x+a.w/2,a.y+a.h/2,group.q);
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
  if(!pendingPaint)pendingPaint=requestAnimationFrame(()=>{pendingPaint=0;draw();});
}
function selectTray(el){
  const id=Number(el.dataset.id);
  selection=selection===id?null:id;
  for(const b of tray.querySelectorAll('button')) pressed(b,selection===Number(b.dataset.id));
  tip(selection===null?'':'tap');draw();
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
// A tray selection turns in its slot. A placed group turns about its own
// center. Keyboard previews are transactions: Enter commits, Escape cancels.
function rotate(){
  if(!game||!rotating||gesture||won) return;
  if(keys){keys.group=game.rotate(keys.group);draw();return;}
  if(selection!==null){
    const id=selection;
    game.angles[id]=(game.angles[id]+1)%4;
    game.parts[id].sprite.style.transform='rotate('+(game.angles[id]*90)+'deg)';
    return;
  }
  if(!active){tip('turnHelp');return;}
  const next=game.rotate(active);
  place(active,next.x,next.y,{x:innerWidth/2,y:innerHeight/2},next.q);
}
$('rotate').onclick=rotate;
document.addEventListener('keydown',e=>{
  if(!game||!rotating||e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')) return;
  if(e.key.toLowerCase()==='r'){e.preventDefault();rotate();}
});
// Keyboard: select a tray button with Enter or Space, arrows move the piece;
// on the board, Space cycles existing loose groups while keyboard control is active.
tray.onclick=e=>{
  const button=e.target.closest('button');
  if(e.detail!==0||!button||won) return;
  selection=null;
  const id=Number(button.dataset.id),a=game.parts[id],source=game.group([id]);
  const center=turn(a.x+a.w/2,a.y+a.h/2,source.q);
  keys={source,group:{...source,...game.bound(source,camera.x-center.x,camera.y-center.y)}};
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
    place(source,group.x,group.y,{x:innerWidth/2,y:innerHeight/2},group.q);return;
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
function refit(){
  if(!game||$('game').hidden)return;
  cancelGesture();resize();updateButtons();
}
new ResizeObserver(refit).observe(board);
window.addEventListener('resize',refit);

async function start(){
  if(starting) return;
  starting=true;$('play').disabled=true;
  document.querySelector('.lobby').inert=true;
  const src=picture===-1?custom:Gallery.source(book,picture);
  Sound.play(true);
  try {
    const img=await decode(src);
    const sheet=picture===-1?raster(img):illustration(img);
    game=new Board(sheet,size,magic,rotating);
    Sound.playing(true);
    active=null;$('rotate').hidden=!rotating;pressed($('guideBtn'),guide);
    won=false;keys=gesture=selection=null;
    $('thumb').src=$('peekImage').src=src;
    $('home').hidden=true;$('game').hidden=false;
    tray.scrollLeft=0;resize();renderTray();tip('drag');audioUI();beginClock();
  } catch(error) {
    console.error(error);Sound.play(false);openPhoto();showMessage('message',picture===-1?'badPhoto':'artFailed');
  } finally {document.querySelector('.lobby').inert=false;starting=false;$('play').disabled=false;}
}
function home(){
  tip();resetClock();Sound.playing(false);Sound.play(true);
  for(const d of all('dialog[open]'))d.close();
  $('game').hidden=true;$('home').hidden=false;
  tray.replaceChildren();game=gesture=keys=selection=active=null;
  board.width=board.height=1;
  for(const id of ['thumb','peekImage','finished']) $(id).removeAttribute('src');
  window.scrollTo(0,0);audioUI();choose();
}
$('play').onclick=start;
$('new').onclick=$('goHome').onclick=home;
$('again').onclick=()=>{$('win').close();start();};
$('leave').onclick=()=>game.groups.length?$('confirm').showModal():home();
$('win').oncancel=e=>{e.preventDefault();home();};
