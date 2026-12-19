// Povestara • paper theatre
// Paths are in illustration coordinates, not game coordinates. Each drawing
// is a standalone SVG: a tiny brush kit, a cast, and the set for this page.
// Repeated marks are references local to the picture; only used paints ship.
const PictureBook=(()=>{
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const n=x=>Math.round(x*100)/100;
  const g=(x,y,k,content,r=0,ky=k)=>'<g transform="translate('+n(x)+' '+n(y)+')'+(r?' rotate('+n(r)+')':'')+(k===1&&ky===1?'':' scale('+n(k)+(ky===k?'':' '+n(ky))+')')+'">'+content+'</g>';
  const op=(a,b)=>'<g opacity="'+n(a)+'">'+b+'</g>';
  const flip=content=>g(0,0,-1,content,0,1);
  const pair=fn=>fn(-1)+fn(1);
  const P=(d,c='none',s,w=3)=>'<path d="'+d+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
  const L=(d,s,w=3)=>P(d,'none',s,w);
  const E=(x,y,rx,ry,c,s,w=3)=>'<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(rx)+'" ry="'+n(ry)+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
  const C=(x,y,r,c,s,w)=>E(x,y,r,r,c,s,w);
  const R=(x,y,w,h,r,c,s,t=3)=>'<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" rx="'+r+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="'+t+'"':'')+'/>';
  const dots=(c,pts)=>pts.map(a=>C(...a,c)).join('');
  const ink='#332743',wine='#793b50',cream='#fff0c8',snow='#fffbea',peach='#ffb085',yellow='#ffd459',red='#f26452',pine='#135e61',dark='#172343';
  // During a draw, collect exactly the gradient and stamp definitions used
  // on that page. Nothing here outlives the SVG. No external hrefs.
  let defs,seed;
  function reset(v){defs=new Map();seed=v;eyeColor=null;}
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const roll=(a,b)=>Math.round(a+(b-a)*rnd());
  const choose=a=>a[roll(0,a.length-1)];
  function ramp(values,kind='v'){
    const tag=kind==='r'?'radialGradient':'linearGradient';
    const key=kind+values.join();
    if(!defs.has(key)){
      const id='p'+defs.size;
      const coords=kind==='r'?'':kind==='v'?' x2="0" y2="1"':kind==='h'?' x2="1" y2="0"':' x2=".76" y2="1"';
      defs.set(key,[id,'<'+tag+' id="'+id+'"'+coords+'>'+values.map((entry,i)=>{
        const [color,at=i/(values.length-1),opacity=1]=Array.isArray(entry)?entry:[entry];
        return '<stop offset="'+n(at)+'" stop-color="'+color+'"'+(opacity<1?' stop-opacity="'+opacity+'"':'')+'/>';
      }).join('')+'</'+tag+'>']);
    }
    return 'url(#'+defs.get(key)[0]+')';
  }
  const grad=(...a)=>ramp(a);
  const diag=(...a)=>ramp(a,'d');
  const bloom=(x,y,r,c,a=.84,ry=r)=>E(x,y,r,ry,ramp([[c,0,a],[c,.4,a*.54],[c,1,0]],'r'));
  function stamp(name,make,x,y,k=1,r=0,ky=k){
    if(!defs.has(name)){
      const payload=make(),id='o'+defs.size;
      defs.set(name,[id,'<g id="'+id+'">'+payload+'</g>']);
    }
    return '<use xlink:href="#'+defs.get(name)[0]+'" transform="translate('+n(x)+' '+n(y)+')'+(r?' rotate('+n(r)+')':'')+' scale('+n(k)+(k===ky?'':' '+n(ky))+')"/>';
  }
  function page(art,small){
    // Fine, slightly irregular flecks bind the cut layers without expensive
    // SVG filter primitives. The same master is used for preview and play.
    let bits=['',''];
    for(let i=0;i<104;i++){
      const x=roll(0,100),y=roll(0,93);
      bits[i%2]+='M'+x+' '+y+'l'+roll(1,3)+' '+roll(-1,1);
    }
    const paper='<pattern id="paper" patternUnits="userSpaceOnUse" width="101" height="94" patternTransform="rotate(-13)">'+L(bits[0],snow,1.3)+L(bits[1],'#763c57',.8)+'</pattern>';
    const veil=R(0,0,800,600,0,ramp([['#ffefcc',0,0],['#ec938f',.78,.018],['#4d1f58',1,.1]],'r'));
    const img='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+(small?400:1600)+'" height="'+(small?300:1200)+'" viewBox="0 0 800 600" stroke-linecap="round" stroke-linejoin="round"><defs>'+Array.from(defs.values(),d=>d[1]).join('')+paper+'</defs>'+art+veil+'<path opacity=".028" fill="url(#paper)" d="M0 0H800V600H0Z"/></svg>';
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(img);
  }
  const glint=(x,y,k=1,c=snow,r=0)=>stamp('glint'+c,()=>P('M0-18C3-5 4-2 14 0C4 3 2 4 0 18C-2 5-4 3-14 0C-4-2-2-4 0-18Z',c),x,y,k,r);
  const star=(x,y,k=1,c=yellow,r=0)=>stamp('star'+c,()=>P('M-3-15Q0-21 4-14L8-7L16-6Q24-5 18 2L12 8L13 16Q14 23 7 20L0 16L-9 20Q-15 22-13 13L-12 8L-19 1Q-22-5-16-6L-7-7Z',c),x,y,k,r);
  const sparks=(x,y,k=1,c=snow)=>g(x,y,k,glint(-7,-3,1,c)+glint(14,-18,.41,c)+dots(c,[[7,11,2],[-16,-24,2.4],[-29,3,1.7]]));
  const shine=(x,y,k=1)=>g(x,y,k,L('M-16 0q1-12 14-14',snow,4)+C(5,-15,2,snow));
  const feath=(x,y,k,r=0,c='#ffdf95')=>g(x,y,k,
    P('M-1 35C-43 28-35-16-16-39Q-14-31-8-28Q-12-47 11-68C25-58 43-34 34-17L20-10L33-11Q29 7 15 13L23 12Q18 32-1 35',diag(snow,c),wine,2.8)+
    P('M-1 33Q18-10 11-55Q28-34 28-20L11-9 23-10Q13 10 5 15L13 15Q10 26-1 33Z','#bd5b542e')+
    L('M-20 54Q7 24 11-48M0 18l-16-22M6-4l-14-22M4 5l15-14','#ba654b',3),r);
  const key=(x,y,k,r=0)=>g(x,y,k,
    P('M-12-19Q-30-13-30-31Q-30-46-16-46Q-18-63-1-63Q16-63 16-46Q32-45 30-28Q27-14 10-18V14H31V30H19V40H31V53H-9V-18Z',diag('#fff6a4','#ffcb40','#d97623'),'#88452f',4)+
    P('M0-49Q9-26 19-33Q3-29 1-24Q-6-33-18-33Q-9-33 0-49',wine)+
    L('M-4-12V45M5 18H22M-23-32q0-9 11-9','#fff497',4)+
    R(-14,-16,28,8,4,cream,'#b85c26',2)+glint(15,-49,.89,snow),r);
  function chart(x,y,k,r=0){
    return g(x,y,k,
      P('M-90-43L-33-60 24-41 84-59 92 44 31 60-29 45-84 61Z',grad('#fff4bd','#ffd68a'),'#79414a',3)+
      P('M-32-56L23-38 30 55-28 41Z','#d5925366')+
      P('M-83 22L-77-7Q-41-34-31-4Q-4 4 6 19Q28 4 41 13Q52-11 84-19L88 39 29 56-30 41-81 56Z','#54b1ae')+
      P('M-3-18Q15-41 34-19L24-2-4-5Z','#b7c668')+
      L('M-70 34C-80 17-28-25-14 2C-6 28 45 38 55-22',snow,4).replace('<path','<path stroke-dasharray="6 8"')+
      L('M39-35l31 25M43-12l25-27',red,7)+dots(cream,[[-57,29,4],[-40,19,3],[41,37,4]]),r);
  }
  // The reflected sky and rim of light are painted inside the iris, even on tiny faces.
  let eyeColor;
  function iris(x,y,k,expression='curious',look=0,edge=ink,tilt=0){
    const dark=edge===snow;
    if(['wink','happy','sleep'].includes(expression)){
      const closed=expression==='sleep';
      return g(x,y,k,
        P(closed?'M-21-3Q0 16 19-4Q1 23-21-3':'M-20 8C-16-13 9-21 20 7Q0-11-20 8',edge)+
        L(closed?'M-12 5l-6 6M-6 8l-1 6':'M-15-1l-6-4M-11-5l-4-6',edge,2.7),tilt);
    }
    const [rim,pool]=eyeColor||['#8d409a','#51edfc'];
    return g(x,y,k,
      E(0,0,20,25,grad('#ddc9f9','#ffffff','#fffef6'))+
      g(look,0,1,E(0,-1,16.9,23.5,grad('#201441','#382567',rim,pool))+
        E(0,-5,13.7,17.1,'#211436')+
        P('M-15 9Q-3 23 14 9Q2 33-15 9',pool)+
        P('M-10 15Q-2 22 10 15Q-1 25-10 15','#ffffdfba')+
        many(5,j=>g(0,0,1,E(0,18,1,1.8,'#ffffe990'),32*j-64))+
        E(-6,-11,6.6,7.7,'white')+C(3,-16,2.6,'white')+C(7,8,3.8,snow)+
        glint(7,-4,.24,'#fff6bb',12)+C(-8,7,1.6,snow))+
      P('M-20 4C-25-37 16-40 20-5C15-30-18-32-20 4',dark?'#211936':edge)+
      P('M-14 17Q-1 30 14 17Q0 34-14 17',dark?'#d992bd':'#722e58'),tilt);
  }
  const cheek=(x,y,k=1,c='#ff7492')=>g(x,y,k,bloom(0,0,30,c,.87,18)+
    L('M-10 3l3-6M-1 4l4-7M8 3l3-6',cream,2.4)+C(15,-3,1.7,snow),-10);
  const grin=(x,y,k,c=ink)=>g(x,y,k,
    P('M-15-3Q1 4 16-4C12 21-10 21-15-3',c)+
    P('M-10 0Q1 4 11-1Q1 8-10 0',snow)+P('M-8 9Q-1 4 8 9Q1 17-8 9','#ff7184'));
  // Aru and Nox. The gait sheets separate front/back legs and mane from
  // the head so a bow, a bank, a trot and a nap have different silhouettes.
  function spire(x,y,k,r,darkness=false,jade=false){
    return g(x,y,k,
      P('M-16 0Q-5-81 4-77C13-74 17-11 16-2Q5 9-16 0',diag(...(jade?['#ecff94','#85ed70','#1baa94']:darkness?['#fffbdc','#dccbff','#9891ea']:['#fffac0','#ffd25c','#e97c2e'])),jade?'#116974':darkness?'#493979':'#aa5932',3)+
      L('M-8-45Q-2-42 9-49M-11-29Q-3-26 12-36M-14-13Q0-9 13-21',jade?'#419977':darkness?'#9779bf':'#df8933',2.7)+
      L('M-10-19L-5-40M-2-53L2-67','#fffcd2',3)+
      glint(6,-72,.56,'#fffada'),r);
  }
  function pony(night,pose){
    const glow=night?'#9dfbff':'#fff7b2',edge=night?'#272150':'#914759',
      coat=night?grad('#5562a3','#394591','#262c63'):grad('#fffde8','#fff8ee','#e8c7d7'),
      shade=night?'#27295a':'#d99fb7',blush=night?'#fa8db4':'#ff8480',
      rim=night?'#e1fdff':'#fff9c1',
      hoof=night?diag('#99feff','#4fd6f3','#5365ba'):diag('#e74d32','#ffd344','#ff9443');
    const nap=pose==='rest',sit=pose==='sit'||nap||pose==='read',air=pose==='fly',leap=pose==='skip',
      point=pose==='point'||pose==='show',bow=pose==='kneel',up=pose==='look'||pose==='cheer',
      jig=pose==='dance'||pose==='cheer';
    const plates=UnicornArt.plates(false,night,nap);
    defs.set(night?'moon':'day',['unicorn',plates.defs]);
    const tail=g(-68,sit?75:33,1,g(-189,-242,.69,plates.tail),nap?1:air?28:leap?13:jig?19:-9);
    const leg=(x,y,r,k=1,far=false)=>g(x,y,k,
      P('M-17-10C-27 4-18 17-11 28C-8 39-17 53-12 67Q3 74 19 63C20 44 14 31 19 17Q26 3 19-6',far?shade:coat,edge,3.5)+
      P('M-12 52Q1 55 18 48L22 66Q6 77-15 69Z',hoof,edge,3.3)+L('M-10 55Q4 58 16 51',rim,2.4)+glint(6,61,.38,rim)+P('M-13 9Q-6 28-9 47Q-1 35-13 9',rim),r);
    const tucked=(x,y,k,r,far=false)=>g(x,y,k,
      P('M-13-11C-27-4-23 23-19 31Q-15 42 13 34L40 28Q46 18 40 3L6 4L4-6',far?shade:coat,edge,3.5)+
      P('M27 5L41 2Q49 12 46 27L30 31Z',hoof,edge,3),r);
    const rear=sit?tucked(-37,76,1,6,true)+leg(27,56,-23,.85,true):
      air||leap?leg(-48,47,51,.88,true)+leg(36,29,-43,1,true):
      bow?leg(-45,46,16,1,true)+tucked(20,65,1,12,true):
      leg(-25,58,-12,.94,true)+leg(49,57,-4,.93,true);
    const neck=sit?'M-82 74C-85 28-23 9-25-37L72-32C54-9 77 17 58 66Q46 114-12 110Q-86 115-82 74Z':
      'M-94 36C-89-17-20 1-28-50L72-34C55 2 81 13 66 44Q56 74 12 76Q-23 79-47 83Q-96 87-94 36Z';
    const body=P(neck,coat,edge,4)+
      P('M-27-39Q13-16 61-28L64-9Q29 19 5 48Q26 10-19 10Z',shade)+
      P('M-33 22Q-77 21-74 45Q-92 23-46 6Z',night?'#758dd8':snow)+
      g(-53,sit?49:29,.83,night?P('M-6-16Q-15 8 15 9C-4 30-32-3-6-16',glow)+glint(6,-8,.62,glow):star(0,0,.79,hoof,-15),-11)+
      dots(hoof,[[-71,sit?41:20,2],[-38,sit?47:23,2.4]]);
    const fore=sit?tucked(-48,83,1.15,11)+leg(22,51,-11,.92):
      air?leg(-67,45,73,1.03)+leg(33,34,-74,1.16):
      leap?tucked(-69,50,1.14,67)+tucked(32,34,1.14,-35):
      jig?leg(-69,51,28,1.06)+leg(24,40,-112,.97):
      bow?leg(-74,40,9,1.1)+tucked(34,81,1.1,10):
      point?leg(-73,54,10,1.02)+leg(34,36,-86,1.04):
      leg(-71,51,17,1.03)+(pose==='greet'?tucked(29,38,1.1,-58):leg(18,53,6,1.06));
    const mane=g(-15,0,1,g(-248,-203,.65,plates.mane),air?13:sit?-10:0);
    const head=g(nap?24:bow?54:24,nap?23:bow?10:-40,1,
      g(-289,-185,.66,plates.head),nap?20:bow?26:up?-19:point?9:air?11:pose==='read'?21:-3);
    return g(17,16,.91,tail+rear+body+fore+mane+head,0);
  }
  // Pose data contains actual limb and face changes, not whole-sprite turns.
  function acting(p){
    return {nap:p==='rest',sit:p==='sit'||p==='rest'||p==='read',hop:p==='skip',fly:p==='fly',bow:p==='kneel',
      read:p==='read',wave:p==='greet',point:p==='point',show:p==='show',high:p==='look',joy:p==='cheer'||p==='dance',dance:p==='dance'};
  }
  function panda(pose){
    const {nap,sit,hop,fly,bow,read,wave,point,show,high,joy,dance}=acting(pose);
    const fur=grad('#77558c','#392d59','#221c3e','#433060'), trim='#251934',chin='#e0bbde',milk=diag('#fffac2','#fffef8','#fff5f4','#dbb8e4'),
      leaf=diag('#eaff78','#4df8a7','#0cc796','#046281');
    const toe=(x,y,k,r)=>g(x,y,k,
      P('M-21-26Q-1-45 19-25Q40-3 30 18Q18 32-15 28Q-43 25-32 3Z',fur,trim,4)+
      L('M-26 8Q-28 1-20-6','#89718f',3)+
      L('M7 17l-2 7M19 14l-2 7','#ab90a0',2.4),r);
    const pads=()=>P('M-17 1Q-6-21 7-6Q29 11 8 15Q-22 24-17 1Z','#fa957e')+
      dots('#ffd2af',[[-16,-12,4],[-3,-19,5],[11,-17,4.5],[21,-7,4.4]]);
    const paw=(x,y,r,dex=1,waving=false)=>g(x,y,dex,
      P('M-20 1C-23-23-24-49-33-52Q-42-66-25-74C-21-104 18-100 22-81Q43-70 27-48Q20-13 18 2Q5 26-20 1Z',fur,trim,4)+
      (waving?g(-1,-67,.94,pads(),5):L('M-20-76q5 14 29 9M-6-86v11M5-84l1 11','#8a7696',3))+
      L('M-17-23L-18-39','#766386',3),r);
    const ears=pair(i=>g(63*i,-77,i,
      P('M-29 18C-58-32 19-58 34-14Q47 15 14 33Z',fur,trim,4)+
      E(1,3,23,20,diag('#512c52','#ee758b','#ffb29c'))+C(12,-15,2.1,cream)+
      L('M-10-25Q9-31 22-15','#967d94',4),i*30,1));
    const head=ears+
      P('M-89-34C-82-76-54-100-25-96Q-36-103-36-114Q-19-112-11-108Q-16-114-10-120Q-1-106 17-102Q71-96 87-39L91-24L96-32Q101-20 96-12L102-15C107 18 82 48 53 51Q9 66-37 55C-76 50-102 28-102-11L-93-8Q-102-23-97-36L-90-28Z',milk,trim,4.4)+
      P('M-88 8Q-79 32-37 35Q27 59 87 18Q69 57 7 55Q-74 54-88 8Z',chin)+
      P('M-84-36Q-73-91-22-92Q-64-81-84-36M-21-106Q-6-94 13-98Q-1-90-21-106','#fffac5')+
      P('M-93 2Q-85 28-56 37Q-83 34-93 2M91 4Q81 24 61 36Q88 27 91 4','#ffddbf')+
      pair(i=>g((i<0?-32:53),-10,i,
        P('M-24-19C-10-49 14-37 29-16C56 19 29 38 7 28Q-36 19-24-19Z',fur,trim,2.4)+
        (nap||joy||(dance&&i<0)?iris(-4,-2,1.02,nap?'sleep':'happy',0,snow):iris(-4,-2,1.02,'open',i*2,snow,i*-8))+
        L('M-8-42Q6-52 15-42','#77516a',3.3),0,i===1?.9:1))+
      cheek(-56,14,1.05)+cheek(72,10,.68)+
      E(14,18,31,20,grad('#fffefa','#fff2e4'))+
      P('M1 6Q14 0 25 6Q29 11 15 16Q4 14 1 6Z',grad('#7a405f','#311633'))+
      L('M6 9L11 8','#ac8799',2.4)+
      (nap||read?L('M15 16Q11 28 3 21M15 16Q21 27 26 21',ink,3.3):
        L('M1 20Q16 30 31 18',ink,3.5)+grin(17,21,1))+
      bloom(14,-137,58,'#b3ff4a',.53)+
      g(4,-89,1,P('M-17 1Q-9-67 3-80Q10-86 16-2Q4 6-17 1',ramp(['#019983','#90ff69','#ffffb9','#44efab','#028379'],'h'),'#146159',3)+
        L('M-12-17Q-1-24 14-17M-9-36Q0-42 12-36M-4-53Q4-59 9-54','#057b75',2.6)+
        L('M-9-14Q-1-18 10-15M-7-33Q3-37 9-33M-3-50L7-52',cream,2)+sparks(9,-79,.78),12)+
      g(-13,-89,.81, P('M0 0Q-25-6-37-25Q-4-25 0 0M11 1Q26-22 49-20Q44-2 11 1',leaf,'#13755d',3)+
        star(8,0,.75,yellow,-8)+glint(6,-2,.36,snow));
    const body=P('M-62 19Q-54 1 5 1Q57 5 61 36Q78 96 40 112C-2 128-83 111-72 72Z',milk,trim,4.3)+
      P('M-62 19Q-47 5 3 7L53 15L65 51Q23 77-68 46Z',fur,trim,3.5)+
      E(-27,79,22,17,'#fff9e9')+L('M-47 85Q-35 104-14 102',chin,4);
    const scarf=P('M-43 44Q-114 19-126 64L-104 61L-103 76Q-89 66-59 70Z',leaf,'#1b595a',3.5)+
      P('M-57 14Q16 39 61 10L63 37Q59 52 21 55L1 78-35 55Q-80 46-57 14Z',leaf,'#1b595a',3.4)+
      P('M-116 51Q-94 31-63 46Q-86 43-116 51M-49 36Q-26 50 42 35Q-8 56-49 36','#c9ff80')+
      L('M-54 42Q-4 64 48 43M-12 57L1 65L21 48','#a3f598',2.4)+
      many(5,j=>glint(-43+j*20,44+Math.sin(j*.79)*8,.23,cream));
    const legs=sit||bow?pair(i=>g(i*44,98,.9,E(0,0,31,36,fur,trim,4)+pads(),i*26)):
      hop||fly||dance?toe(-52,92,1,44)+toe(49,fly?68:96,.99,-42):
      toe(-41,110,.97,9)+toe(40,109,.92,-17);
    const arms=nap?paw(-62,77,97,.79)+paw(57,73,-87,.75):
      paw(-44,36,wave||joy||fly?-54:hop?-96:read||bow?-217:-155,1,wave||joy)+
      paw(43,37,high||joy?33:point?68:fly||show||hop?82:bow?137:read?212:153,.89,joy||fly||show);
    const face=g(bow?13:0,nap?3:bow?-6:-36,.98,head,nap?17:bow||read?13:high?-17:show?8:-4);
    const charm=g(4,59,.95,C(0,0,11,'#ea7950',trim,2)+star(0,-1,.44,cream)+
      (read||nap||bow?'':key(14,24,.43,show?-37:-14)));
    return g(0,13,.98,legs+body+arms+scarf+charm+(read?chart(6,84,.82,8):'')+face);
  }
  function mirror(x,y,k,r=0){
    return g(x,y,k,
      R(-7,13,14,43,6,'#eb9540','#8c4840',3)+
      E(0,0,28,34,'#ffd75a','#8f4e31',4)+
      E(0,-1,22,28,diag('#67b9d1','#c6feff','#62acea'),'#da7c3a',2.8)+
      L('M-17 3L3-21M-8 9L6-8','#edffff',5)+star(1,30,.4,cream)+glint(23,-15,.77,snow),r);
  }
  function mac(pose,item){
    const {nap,sit,hop,fly,bow,read,wave,point,show,high,joy,dance}=acting(pose);
    const down=diag('#fffca8','#ffe545','#ffb326','#ef6528'), bill=grad('#ffde56','#ffa321','#ef5237'),rim='#963d38',
      navy='#21355d',blue=diag('#4cc8d8','#2676b9','#3a439b'),leather=grad('#dc7d39','#ae4830');
    const foot=(x,y,k,r)=>g(x,y,k,P('M-14-26Q-3-31 8-24L12-11Q24-16 42 1Q46 15 31 12Q23 24 11 17Q-4 23-22 14Q-31 6-17-9Z',bill,rim,3.5)+
      L('M27 8Q16 1 9 2M8 11Q-2 3-9 4','#c15434',3),r);
    const wing=(x,y,k,r,folded=false)=>g(x,y,k,folded?
      P('M-18 17C-34-4-16-37 22-30Q39-31 35-20Q55-10 38-1Q56 17 32 18Q26 36-4 28Z',down,rim,3.7)+
      L('M17 0Q29 0 38-3M11-16L29-18','#e47a30',3):
      P('M-19 8C-35-32-14-73 1-94Q16-105 18-86Q30-89 33-72Q49-69 41-48Q43-28 26-5Q15 12-4 13Z',down,rim,3.7)+
      L('M11-58Q19-75 18-86M22-43Q34-62 33-71M-12-47Q-2-64 4-70','#de7a33',3.3)+
      L('M0-83l4-7','#ffffc4',4),r);
    const far=wing(42,34,1,joy?31:show||point||fly?63:hop||wave||item==='mirrors'?88:read?139:146);
    const hat=g(-16,-67,1,
      P('M-57-2C-112-30-80-66-56-67Q-47-87-17-84Q12-96 37-77C85-78 93-31 57-12Z',blue,navy,4)+
      P('M-72-45Q-58-73-37-60Q-7-91 26-70Q-10-64-30-43Q-57-50-72-45','#ace8dc')+
      L('M-39-39Q-38-50-21-61M48-36Q48-56 34-65',navy,2.6)+
      P('M-60-15Q0-34 60-27L65-4Q-4-4-61 8Z',navy,navy,4)+
      L('M-56-8Q-7-26 59-20','#ffd957',5)+
      L('M-49-2Q-4-17 59-14','#fefea1',1.8)+
      P('M-78-38Q-77-64-51-60Q-65-57-78-38M-17-72Q14-96 42-69Q16-80-17-72','#fffec3')+
      many(5,j=>C(j*8+23,-21,1.5,cream))+
      P('M-39-2Q60-21 105-9C100 9 44 14-39 3Z',blue,navy,4)+
      L('M27 4Q68 8 96-6','#79d9ff',3)+
      C(8,-30,20,'#feaf47',navy,3)+C(8,-30,15,navy)+
      star(8,-31,.66,diag('#fffe92','#ff9022'),-9)+glint(21,-47,.66)+shine(8,-30,1.06),-10);
    const face=P('M-79-40C-74-126 74-128 76-35Q98-14 77 17C46 68-56 58-87 20Q-76 23-70 18Q-93 10-95-13L-84-7Q-95-18-91-38L-82-29Z',down,rim,4)+
      P('M-64-31Q-59-62-23-57Q31-73 52-45Q81 5 50 24Q-2 56-46 22Q-73 20-67-11Z',grad('#ffce4d','#fff3a7','#ffe86e'))+
      P('M-74-34Q-78 3-49 15Q-83 7-74-34','#fffec4')+
      iris(-7,-17,1.13,nap?'sleep':joy?'happy':'curious',2)+iris(54,-23,.73,nap?'sleep':joy?'wink':'curious',1,ink,-4)+
      L('M-19-49Q-9-54 1-50M44-51Q53-58 61-52',rim,3.3)+
      cheek(-41,5,1.01,'#f78841')+cheek(65,-5,.61,'#fa7639')+
      (nap?P('M3 8Q36-9 76 1Q107 3 95 17Q67 33 32 20Z',bill,rim,3.8):
        P('M16 12Q33 40 63 36C97 36 96 11 83 9Z',bill,rim,3.8)+
        P('M17 9Q41 36 76 27Q85 24 85 13Z','#962b3a')+E(55,23,14,4,'#ff746d')+
        P('M-1 6Q10 10 17 5Q42-13 60-5C68-3 74 1 88 0Q108-1 104 8Q99 19 75 20Q43 24 18 14Q6 16-1 6Z',bill,rim,3.5)+
        E(53,2,4.4,2.7,'#ad4e2a')+L('M28 3Q36-3 43-2','#ffec7a',3))+
      hat;
    const body=P('M-60 39Q-55 6-7 6Q64 2 74 64Q80 108 16 118C-52 125-90 108-111 63Q-104 53-86 60L-98 45Q-80 38-60 39Z',down,rim,4)+
      E(22,76,45,36,'#ffefab');
    const scarf=P('M-30 47C-90 14-99 54-144 5Q-112 66-74 60Q-110 64-131 89Q-95 70-68 80Z',grad('#fa624e','#e13338'),rim,3.5)+
      P('M-52 27Q0 41 59 15Q72 37 40 49L20 72Q-42 65-52 45Z',grad('#fc7660','#df3442'),rim,3.6)+L('M-36 41Q-17 50 25 45','#ffb45c',3.6);
    const bag=g(-44,78,.97,
      L('M83-49C25-31 10-11-7 12','#773431',17)+L('M83-49C25-31 10-11-7 12','#da8340',10)+
      R(-34,-21,73,56,14,leather,'#813932',3.4)+
      feath(-26,-27,.58,-26,'#6fe1d7')+feath(-15,-36,.68,2)+
      P('M-36-16Q6-23 42-15L37 5L3 15L-30 5Z',grad('#ffc05a','#d57432'),'#803e32',3.4)+
      R(-4,1,15,20,4,'#ffcc42',rim,2.5)+C(3,10,3.5,cream),-12);
    const front=wing(-48,42,1.02,wave||joy?-54:fly?-68:read||bow?41:hop?176:-18,!wave&&!joy&&!fly&&!hop);
    const legs=foot(-37,sit?99:112,.93,sit?30:hop||fly?73:19)+foot(31,sit?96:116,1,sit||hop?-31:fly?52:-10);
    const held=read?chart(50,72,.72,8):item==='mirrors'?mirror(143,-8,1.42,22):'';
    const head=g(bow?22:0,nap?14:bow?7:-24,1,face,nap?15:high?-20:read||bow?15:wave?-5:-1);
    return g(0,6,.99,legs+far+body+scarf+bag+front+held+head);
  }
  function bip(pose,item){
    const {nap,sit,hop,fly,bow,read,wave,point,show,high,joy,dance}=acting(pose);
    const edge='#173b58',metal=diag('#b1ffed','#51e4d0','#1698ac'),brass=diag('#fff091','#ffa842','#ec5b31'),joint='#495571';
    const arm=(x,y,r,k=1,open=false)=>g(x,y,k,
      P('M-15 4V-64H16L14 3Z',joint,edge,4)+
      many(4,i=>R(-16,-59+13*i,32,11,5,metal,edge,2.4))+
      R(-22,-68,44,18,6,brass,edge,4)+
      (open?P('M-20-64Q-49-80-37-91Q-30-96-22-86Q-32-114-21-115Q-14-117-8-94Q-9-128 3-123Q12-119 9-94Q20-119 27-110Q38-101 20-70Z',metal,edge,4):
        P('M-20-64Q-43-91-21-103Q-10-98-18-90Q-6-68 8-89Q-4-112 16-106Q39-86 20-65Z',brass,edge,4))+
      L('M-11-60h18',cream,3),r);
    const boot=(x,y,k,r)=>g(x,y,k,
      R(-18,-35,33,43,8,joint,edge,4)+R(-21,-34,40,9,4,'#6781a1',edge,2.6)+
      P('M-24 10L-22-11Q-12-23 7-18L35-9Q45-3 38 14Z',brass,edge,4)+
      R(-26,7,65,13,6,joint,edge,4)+L('M12-10L24-6',cream,4),r,1);
    const back=pair(i=>boot(i*37,sit||bow?103:119,i,sit?i*-22:fly||hop||dance?i*-42:0))+
      arm(-45,29,wave||joy?-52:fly?-86:read||bow?-202:-154,1,wave||joy)+
      arm(48,27,point||show||fly?74:wave?126:joy?45:read?208:bow?155:146,.89,show||joy);
    const shell=R(-58,9,116,94,34,metal,edge,4)+R(-53,16,104,75,31,grad('#fffde5','#ffd598'),edge,3.1)+
      R(-27,35,52,40,10,joint,edge,3)+
      L('M-19 52L-10 52L-3 43L3 67L10 51H19','#8dffe1',3)+
      pair(i=>C(i*39,54,5,brass,edge,2))+
      many(3,i=>R(i*17-24,82,12,4,2,edge));
    const face=pair(i=>R(i*92-15,-22,27,54,10,brass,edge,4)+C(i*92,2,7,cream,edge,2.7))+
      L('M-15-52L-26-96',edge,10)+L('M-15-52L-26-96',cream,3.6)+
      bloom(-29,-104,40,'#feea7b',.85)+C(-29,-104,15,brass,edge,4)+C(-35,-109,6,cream)+
      P('M-88-29Q-86-72-46-76Q-5-82 48-72Q87-68 89-25L87 22Q86 59 33 61L-42 57Q-88 53-89 15Z',metal,edge,4.8)+
      L('M-78-37Q-75-63-41-66L-22-67','#e5ffeb',6)+C(-11,-68,3,snow)+
      P('M-66-19Q-64-49-26-49L50-45Q75-42 74-11L72 11Q71 42 37 43L-33 42Q-66 37-67 13Z',grad('#18345a','#213e65','#156778'),edge,4.5)+
      P('M-60 0L-60-21Q-55-43-28-43L47-40Q63-36 66-31Q4-40-60 0Z','#467c98')+
      P('M-81 17Q-76 47-49 46L57 49Q77 45 82 24Q84 59 35 56L-46 53Q-82 49-81 17','#146286')+
      L('M-72-23Q-69-54-26-55L42-50M-55 39Q-31 50 40 48','#a4ffef',2.8)+
      many(3,j=>C(-38+8*j,-60,2.35,j?'#1686ac':cream))+
      pair(i=>C(i*77,20,4,brass,edge,1.6)+L('M'+(i*77-1)+' 21l2-2',edge,1))+
      P('M-56 4L-13-41H0L-52 12M-44 17L8-41H14L-43 25','#b8ffff29')+
      pair(i=>g(i*36+9,-5,i<0?1:.86,
        nap||joy?iris(0,1,.75,nap?'sleep':'happy',1,'#8dfff5'):
        bloom(0,0,30,'#49fff4',.6)+E(0,-2,11,18,grad('#e1fff2','#67ffe3'))+C(-3,-8,4,snow)+glint(5,4,.34,snow)))+
      L(nap?'M3 18q6 3 12 0':'M-4 15Q7 32 19 14','#9ffff3',4)+
      pair(i=>g(i*47+7,17,1,L('M-8 3l3-6M0 3l3-6M8 3l3-6','#ff9781',3)))+
      star(54,-56,.6,yellow,4);
    return g(0,2,1,back+shell+(read?chart(2,89,.87,10):'')+
      g(bow?19:3,bow||nap?-13:-43,1,face,nap?12:high?-17:read||bow?17:wave?-6:3));
  }
  // Vela wears these bronze reading glasses in every light. The pinions
  // spread radially on the gliding poses and tuck in at the nest.
  function vela(pose,item){
    const {nap,sit,fly,read,wave,point,show,high,joy,dance}=acting(pose);
    const bark='#572f48', wing=grad('#bb5f47','#8d4354','#613255'), plum=grad('#f39c54','#c76442','#8f4658');
    const fan=(x,y,k,r)=>g(x,y,k,
      many(5,j=>g(0,0,1,P('M11 5Q-16 38-105 32Q-128 22-112 6Q-75-13-7-13Z',j%2?'#9e4861':wing,bark,3.8)+
        P('M-108 11Q-75 2-21-3Q-69 1-109 23Q-116 19-108 11','#ffb46f')+
        L('M-92 4Q-97 15-88 30','#e87756',3.3),j*16-14,1.08-j*.08))+
      P('M2-18C-8-51-101-75-127-42Q-136-32-115-29Q-128-12-101-6Q-100 10-81 9Q-82 29-63 26Q-49 57-16 44Q6 35 2-18Z',plum,bark,3.7)+
      P('M-114-41Q-86-52-54-43Q-28-39-16-9Q-58-43-114-41','#ffca77')+
      L('M-93-28Q-98-15-72-16Q-72-1-56 1Q-55 16-38 13','#ffe5a7',4),r,Math.abs(k));
    const folded=(x,y,k,r)=>g(x,y,k,
      P('M21 0Q15-32-14-31Q-55-23-44 66Q-34 95-21 73Q-1 86-4 55Q13 63 18 42Q28 19 21 0Z',wing,bark,4)+
      L('M-35-1Q-25 16-13 3Q-10 21 6 12M-29 31Q-16 42-7 29','#f9b168',3.7),r,Math.abs(k));
    const one=fly||joy||wave||dance?fan(-44,29,fly?1.15:.99,fly?17:joy?49:29):folded(-51,45,.96,read?-44:-3);
    const two=fly||point||joy||show?fan(47,30,fly?-1.12:-.97,fly?-18:joy?-60:point?-5:11):folded(57,38,-.95,read?48:5);
    const face=P('M-78-47Q-84-50-95-91Q-95-111-76-102L-32-80Q-5-95 34-82L79-108Q104-110 87-70L79-50C116 35 50 61 6 63Q-54 64-77 30Q-101-8-78-47Z',plum,bark,4)+
      P('M-86-95Q-63-86-50-70L-71-64ZM53-72Q61-77 87-97Q78-74 70-65Z',diag('#ffb384','#ff6778'))+
      pair(i=>g(0,0,i,P('M44-60Q66-53 77-75L70-59Q84-60 87-68Q80-48 59-48','#ffe794'),0,1))+
      P('M1-36C-39-89-85-39-74 6Q-68 49 1 57Q68 48 78 8C92-57 29-74 1-36Z',grad('#ffe7ae','#ffe7ca','#ffc982'))+
      pair(i=>g(i*38+3,-2,i,P('M8-21Q22-13 31-27Q29-12 16-10L29-11Q23-5 16-5','#51223d'),0,1))+
      pair(i=>iris(i*38+3,-2,i<0?1.11:1.04,nap?'sleep':joy?'happy':'curious',high?1:0,ink,i*7))+
      pair(i=>cheek(i*54,25,.75,'#fe7260'))+
      many(3,i=>g((i-1)*15,-62+(i%2===0?0:8),.9,P('M-7-11L7-12Q4-1-1 2Z','#ffcf80'),(1-i)*18))+
      L('M-74-7L-89-17M-3-7Q5-15 10-7M77-9L89-18','#5c3448',7)+
      pair(i=>g(i*38+3,0,1,C(0,0,34,'#dae9fa0f','#543045',7)+C(0,-1,34,'none','#ffb642',3.6)+
        L('M-29-11Q-25-24-11-28','#fff7a4',4.7)+
        P('M-32 1L0-32Q10-32 15-28L-27 17Z','#ffffef36')+glint(22,-26,.52)))+
      P('M-9 13Q0-2 17 10Q18 20 4 33Q-10 23-9 13Z',diag('#ffd954','#f08234'),bark,3)+
      L('M-4 13l4-2',cream,3)+
      g(-65,-65,.85,flower(0,0,.68,-3,'#ec4e5e')+leaf(-12,-7,.71,-89,'#6fb051'));
    const body=E(0,42,70,83,plum,bark,4)+E(0,57,51,59,grad('#ffe7ad','#ffb663'))+
      many(3,j=>many(3-j,i=>g((i-1)*24+j*12,56+j*16,1,
        P('M-10-4Q0 3 10-4Q6 7 0 7Q-8 7-10-4',j%2?'#e98b52':'#f6a05a'))))+
      pair(i=>g(i*30,116,1,
        P('M-17 1Q-17-12-4-10C6-17 17-11 19 0Q18 19 11 13Q3 23-5 15Q-15 21-17 1Z','#f99f39',bark,3.5)+
        L('M-6 2l1 11M6 4l1 9','#ae573d',2.7),fly?i*-31:i*7));
    return g(0,6,1,(fly?one+two:'')+body+(!fly?one+two:'')+
      (read?chart(3,78,.86,-4):'')+
      g(nap?-13:3,nap?6:read?-16:-39,1.04,face,high?-27:nap?-16:fly?14:read?12:point?9:show?-11:5),nap?-6:0);
  }
  function kitten(who,pose){
    const {nap,sit,hop,fly,bow,read,wave,point,show,high,joy,dance}=acting(pose);
    const [rim,light,base,shade,tiger,scarf]={
      C:['#793b4e','#ffcc7b','#f78b38','#d95842','#ad4437','#df3848'],
      Z:['#262b63','#89e8fc','#449bd5','#3a5bb3','#394797','#e85057'],
      T:['#211833','#565071','#373152','#241f41','#201935','#e69d36']
    }[who];
    const coat=diag(light,base,shade,who==='T'?'#674074':'#994988'), stripe=who==='T'?'#ffcdab':rim;
    const paw=(x,y,r,k=1,far=false)=>g(x,y,k,
      P('M-15-11Q-11-24 13-16Q23-9 14 29Q17 35 11 41Q-18 50-16 31Z',far?shade:coat,rim,3.3)+
      L('M-12 3Q2 6 9 2M-11 16Q1 20 10 15',tiger,4.4)+
      P('M-16 26C-3 20 16 26 21 36Q21 50 11 49Q0 56-8 51Q-23 51-16 26Z',cream,rim,3.3)+
      L('M1 43L1 50M11 40L11 48','#c8847d',2.5),r);
    const foot=sit||nap?pair(i=>g(39*i,103,.94,E(0,-7,26,30,cream,rim,3)+
      E(0,0,11,8,'#ed836b')+dots(peach,[[-13,-11,3.5],[-3,-17,4.3],[9,-14,4]]),i*20)):
      hop||fly?paw(-48,65,58,.92,true)+paw(-16,77,22,1.05):
      paw(-41,77,dance?55:11,1)+paw(37,76,dance?-24:-13,1.0,true);
    const long=hop||fly;
    const tail=g(-29,72,1,
      P('M9-15C-92-4-44-138-133-123Q-157-122-149-99Q-147-89-122-89C-78-89-117 32 5 18Z',coat,rim,4)+
      P('M-127-119Q-157-125-146-99Q-132-87-118-92Q-102-106-105-113Q-111-119-127-119Z',cream)+
      L('M-91-102Q-91-89-106-79M-75-77Q-77-68-99-58M-70-51Q-76-45-91-39M-61-32Q-69-22-81-18',tiger,7),
      long?-30:nap?-30:dance?25:-12);
    const body=P('M-53 40Q-35 3 15 4Q52 4 59 59Q60 107 7 114Q-78 115-53 40Z',coat,rim,4)+
      P('M-19 35Q13 14 34 36Q55 94 18 103Q-35 111-19 35Z',cream)+
      P('M-27 21Q-91 19-107-13Q-110 19-93 28L-114 39Q-66 59-38 46Z',scarf,rim,3.3)+
      P('M-40 10Q9 37 51 9L55 32Q41 52-9 48Q-43 45-40 10Z',scarf,rim,3.2)+
      L('M-27 33Q-12 44 31 36','#ffe4a1',3)+
      C(11,54,10,yellow,rim,2.4)+C(8,51,4,snow)+L('M11 56V63',rim,3);
    const arms=long?paw(48,31,-73,1.17,true)+paw(17,44,-59,1.07):
      (wave||joy?paw(-31,43,123,1.23):paw(-38,49,nap?-61:bow?-31:show?45:-9,1))+
      (point||joy||show?paw(39,44,joy?-137:point?-105:-79,1.18):paw(40,47,bow?-52:nap?47:dance?-105:7,1));
    const head=P('M-81-47C-88-71-89-104-73-112Q-61-120-36-95L-20-77Q-17-83-24-92Q-6-90 3-83L1-91Q15-88 26-75Q50-107 71-109Q89-105 79-43Q94-17 89-3L96-8Q95 35 47 50Q1 67-53 48Q-89 34-96-3L-88 3Q-91-24-81-47Z',coat,rim,4.3)+
      P('M-69-52Q-78-77-70-96Q-54-92-40-71ZM43-70Q57-90 68-93Q74-75 65-52Z','#ff9e9c',rim,2.6)+
      pair(i=>g(0,0,i,P('M43-68L65-88L61-76Q56-75 51-65L67-71L60-58Z','#ffe2b3'),0,1))+
      P('M-33-72Q-28-61-16-48L-13-75M-7-77Q-5-56 4-44Q13-55 12-75M21-74L22-52L38-68',tiger)+
      P('M-81-25L-58-16L-84-14M-85-3L-59 2L-80 12M84-21L68-14L85-12M86-2L69 1L83 9',tiger)+
      P('M-74 16C-31 21-23-12 4-7Q33 15 73 12L65 20L77 21Q62 44 31 48Q-44 58-74 16Z',grad('#fffbdf','#ffd5af'))+
      iris(-29,-14,1.1,nap?'sleep':joy?'happy':'curious',2,who==='T'?snow:ink,4)+
      iris(44,-17,.92,nap?'sleep':joy||wave?'wink':'curious',2,who==='T'?snow:ink,-7)+
      L('M-47-39Q-37-48-27-44M39-45Q48-48 54-41',stripe,3.2)+
      cheek(-52,10,.88)+cheek(61,6,.68)+
      dots(ink+'99',[[-19,15,1.3],[-25,12,1.9],[28,9,1.6],[33,13,1.5]])+P('M-3 6Q3-2 15 3Q19 7 7 15Q0 12-3 6Z','#f87972',rim,2.3)+
      L('M7 14Q1 26-13 17M7 14Q20 25 25 14',ink,3.3)+(!(nap||high||sit)?grin(7,19,.78):'')+
      pair(i=>g(i*61,14,i,L('M0 0L42-14M-1 6L53 5M0 12L33 23',who==='T'?cream:rim,2.6),0,1))+
      (who==='Z'?g(-60,-56,.76,star(0,0,1,yellow,-15)+glint(-5,-5,.56)):who==='T'?g(-46,-55,.65,P('M-9-17Q-10 10 18 4Q8 23-10 14Q-27 4-9-17',cream)):'');
    return g(0,10,1,tail+foot+body+arms+
      g(long?47:nap?8:bow?31:2,nap?29:bow?5:long?-21:-30,1,head,high?-20:nap?19:show||bow?13:dance?-15:6),long?-7:0);
  }
  function lamb(pose){
    const {nap,sit,hop,wave,joy}=acting(pose);
    const edge='#714258',wool=grad('#fffde4','#fff4d5','#f8c5a1'),nose=grad('#ffd1a4','#ed9978');
    const curl=(x,y,k)=>g(x,y,k,P('M0 16Q-16 12-13-2Q-8-17 8-11Q20-3 11 9Q1 20-6 6Q-6-4 3-3',wool,'#db9577',2.5));
    const leg=(x,y,r)=>g(x,y,1,P('M-12-12H12V39Q9 48-13 39Z',nose,edge,3.2)+
      R(-16,28,34,22,9,'#714058',edge,3)+L('M2 32L2 45','#f5be8c',2.7),r);
    const body=P('M-85 21Q-87-22-45-12Q-15-49 21-12Q71-24 72 9Q99 26 82 56Q95 86 55 96Q38 120 18 106Q-22 121-40 103Q-72 106-77 83Q-104 76-94 45Q-110 20-85 21Z',wool,edge,4)+
      curl(-57,71,1)+curl(-22,91,.83)+curl(41,81,.94)+curl(-73,35,.89);
    const legs=sit?leg(-52,88,60)+leg(28,85,-54):leg(-57,78,hop?64:13)+leg(-25,83,hop?-35:-14)+
      leg(26,79,hop?24:5)+leg(52,70,joy||wave?-89:hop?-58:-9);
    const head=pair(i=>g(i*50,-24,i,P('M-12 8Q33-42 71 4Q63 43 4 25Z',wool,edge,3.5)+
      P('M20 6Q40-4 59 7Q42 29 20 14Z','#fa907d'),i*10,1))+
      P('M-71-16Q-68-72 0-68Q73-74 71-8Q68 67 5 65Q-62 63-71-16Z',nose,edge,4)+
      E(1,34,43,27,'#ffe0b6')+
      many(4,j=>g(j*28-41,-48,.66, P('M-21-6Q-13-20 0-12Q10-8 0 1Q4-10-8-9Z',snow),j*27))+
      iris(-29,2,.89,nap?'sleep':joy?'happy':'curious')+iris(31,2,.79,nap?'sleep':joy?'happy':'curious')+
      cheek(-46,23,.72)+cheek(46,23,.72)+
      P('M-10 24Q0 20 12 24Q10 32 0 34Q-10 30-10 24Z',ink)+
      L('M0 34Q-5 44-13 38M0 34Q5 44 14 37',ink,3)+
      P('M-77-33Q-95-64-62-78Q-67-104-32-101Q-8-126 11-107Q43-121 55-89Q87-89 79-60Q99-42 78-22Q62-11 49-30Q27-14 7-32Q-20-11-36-30Q-59-10-77-33Z',wool,edge,4)+
      curl(-53,-53,1.02)+curl(-11,-60,1.36)+curl(20,-83,.95)+curl(48,-49,1.07)+
      flower(-58,-69,.68,-15,'#fe7b76');
    const bell=g(24,62,1,
      P('M-51-12Q-8 4 45-23L42-7Q-5 25-46 6Z','#e95143',edge,3)+
      C(2,34,8,ink)+P('M-20 34Q-12 23-14 10C-13-5 14-8 15 11Q15 25 23 32Z',diag('#fff88e','#ffb026','#e06c2f'),edge,3.4)+
      L('M-12 26H14',cream,3));
    return g(0,0,1,legs+body+bell+g(hop?40:18,nap?14:-22,1,head,nap?18:hop?7:-6));
  }
  function dragon(pose){
    const {wave,fly}=acting(pose);
    const edge='#254459',coat=grad('#8be08b','#2dbe88','#0e8b81');
    const wing=(x,y,k,r)=>g(x,y,k,
      P('M20 16Q2-73-92-118Q-84-92-135-41Q-79-48-98-4Q-53-15-58 18Q-19 5 20 16Z',diag('#ff9b55','#f45963','#ab3e76'),edge,4)+
      L('M-90-111Q-52-75-97-6M-85-107Q-36-70-57 18M-92-113Q-84-92-132-42','#ffd264',5)+C(-91,-113,8,yellow,edge,3),r);
    const hand=(x,y,k,r)=>g(x,y,k,P('M-14-6Q-19 30-9 35Q-18 55 0 53Q11 61 17 48Q30 49 24 33Q15 26 14-7Z',coat,edge,3.8)+
      L('M-3 42L-1 50M11 39L14 47',edge,2.6),r);
    const tail=P('M5 38C-46 91-129 66-136 21C-153 123-42 137 37 93Z',coat,edge,3.8)+
      P('M-152 19Q-154-7-130-31Q-125-6-104 15Q-136 17-136 38Z','#ff7b51',edge,3.5)+
      L('M-120 71Q-98 97-69 99','#d0ed76',6);
    const body=P('M-54 58Q-60-1 1-29Q74-3 70 48Q79 110 9 114Q-48 119-54 58',coat,edge,4)+
      E(25,60,35,48,grad('#fff4ab','#ffa045'))+
      L('M-4 55Q30 72 56 48M1 80Q34 95 55 71','#efa042',4.2);
    const face=pair(i=>g(i*46,-56,i,P('M-18 4Q-20-47 4-67Q2-41 28-8Z',diag('#ffec87','#fa8646'),edge,3.6)+
      L('M-8-28L9-35M-9-15L14-21','#e18442',2.6),i*22,1))+
      P('M-52-53Q-8-123 50-76Q74-59 73-25C137-13 117 45 68 45Q-16 65-61 24L-105 26L-87 5L-114-17L-76-28L-92-56Z',coat,edge,4)+
      P('M-26 8Q8-13 63-22Q119-20 103 20Q85 49 9 43Q-23 38-26 8Z',grad('#e0f58a','#ffdf90'))+
      E(64,-3,3.8,5.6,edge)+E(89,-5,4.3,5.3,edge)+
      many(4,j=>g(-53+j*12,-21-j*8,.58,P('M-11 0Q-1-19 10-2Q-2 10-11 0',diag('#fff78a','#5defb2')),j*16))+
      iris(-7,-23,1.12,'curious',2)+iris(48,-33,.71,'curious',2)+
      cheek(-33,4,.9)+L('M3 16Q46 43 89 12',edge,3.2)+
      P('M12 21L29 26L16 36Z',snow,edge,2.7)+P('M67 24L79 17L80 31Z',snow,edge,2.5)+
      many(3,i=>g(i*15-38,-63-i*8,.8,P('M-8-5Q-16-25-1-31Q15-30 9-5Z','#f9813e',edge,3.5),i*13-34))+
      dots('#ceef79',[[-54,-16,6],[-46,-29,3.2],[-39,-13,4.5],[-35,-46,5.4]]);
    return tail+wing(-40,11,.83,fly?25:2)+hand(-35,79,.97,fly?56:14)+hand(21,83,1,-17)+body+
      wing(-16,29,.83,fly?-6:-21)+hand(-28,53,1.14,wave?118:51)+hand(55,40,1,fly?-77:-38)+
      g(19,-22,.98,face,fly?13:-12);
  }
  function hammer(x,y,k,r){
    return g(x,y,k,
      R(-7,-66,15,85,6,diag('#eda75a','#aa5241'),'#643547',3.3)+
      P('M-28-76L8-74Q34-73 34-51Q18-63 7-49H-29Z',grad('#d6ebed','#788db1','#496286'),'#273657',3.8)+
      R(-36,-79,14,34,4,'#adc7da','#31365c',3)+
      L('M-14-68H6',snow,4)+C(-3,-59,3,'#334267'),r);
  }
  function guide(leia,pose,item,back=false){
    const {bow,read,point,hop,wave,high,show,joy}=acting(pose);
    const edge=leia?'#512540':'#652f39',wash=leia?'#422448':'#793235',
      skin=leia?diag('#eba864','#cb7449','#a34e3a'):diag('#ffe5ac','#ffbd82','#f08862'),
      mane=leia?diag('#5a3757','#34203c','#261d3d'):grad('#d66a36','#923637','#6f2840'),
      darkHair=leia?'#2a1b37':'#732434',
      jacket=leia?diag('#cf89e6','#8d52c9','#51378c'):diag('#7de49f','#1da687','#166375'),
      seam=leia?'#44245f':'#244457',scarf=leia?'#6aeee0':'#fad76e';
    const boot=(x,y,k,r)=>g(x,y,k,
      R(-18,-31,36,51,10,'#354472',wash,4)+
      P('M-23-9Q-14-17 13-9Q15 0 32 0Q46 1 43 23Q12 30-22 20Z',grad('#e07c46','#9d4141'),'#4e293d',4)+
      L('M-18 17Q5 23 38 18','#ffc75c',3.8)+L('M-7 0L9-5M-4 7L14 0','#ffe2ad',3),r,1);
    const hand=(x,y,k,r,gesture)=>g(x,y,k,
      P('M-17 9Q-23-27-17-47Q-9-66 16-52L19-5Q17 11-2 17Z',jacket,seam,4)+
      R(-21,-55,40,17,5,scarf,seam,3.3)+
      (gesture==='point'?
        P('M-13-55Q-29-85-10-83Q-10-113 0-113Q9-115 7-84Q31-84 16-56Z',skin,edge,3.7):
        gesture==='wave'?
        P('M-14-56Q-36-71-25-81Q-22-83-16-77Q-24-95-15-97Q-7-97-6-82Q-6-104 3-103Q10-104 7-82Q17-98 23-91Q30-82 14-54Z',skin,edge,3.6):
        P('M-16-56Q-26-73-14-81Q-10-92 3-86Q20-88 18-68Q16-51-16-56Z',skin,edge,3.6)+
        L('M-8-64L-11-71M2-64L-1-72',edge,2.4)),r,Math.abs(k));
    const legs=bow?boot(-48,103,-1,64)+boot(47,102,1,-1):boot(-28,113,-1,hop?55:9)+boot(22,113,1,hop?-32:-3);
    const shoulders=P('M-52 40Q-31 13-8 9Q39 0 56 41L59 83Q14 111-57 86Z',jacket,seam,4)+
      L('M-21 50L-25 79M40 43L46 77','#e7fff5',2.5);
    const gown=leia?
      P('M-56 24Q4 54 54 13Q25 47-22 73Z',grad('#9ffdd1','#3cc6bf'),seam,3.4)+
      C(5,55,14,yellow,seam,2.9)+star(5,54,.59,'#8e4a68')+
      P('M-46 60L-68 109L-36 107Q-11 71-46 60Z',scarf,seam,3.1)+
      L('M-46 87L-56 97',seam,2.8):
      P('M-42 14L-22 18V51H22V19L42 18L50 87Q7 105-51 88Z',grad('#ffcc70','#c07946'),edge,3.5)+
      R(-55,67,113,19,5,'#964543',edge,3.2)+R(-13,65,28,21,4,'#fdb645',edge,2.4)+
      R(-7,70,17,11,2,'#954243')+pair(i=>C(i*34,42,5,yellow,edge,2.3))+
      R(-52,73,28,29,4,'#d98746',edge,3)+L('M-46 82H-33',cream,2.5);
    const curls=g(-38,-48,1,
      P('M-10-46C-90-113-118-40-91-28Q-136-23-122 17Q-141 52-103 61Q-95 87-57 55Q-36 65-10 26Z',mane,darkHair,4)+
      L('M-99-42Q-105-74-72-60M-111 17Q-108-8-89 2M-91 48Q-69 49-73 34M-49-33Q-68-20-52-6','#854f68',4.4)+
      g(-67,-28,1,P('M2-14Q-31-30-28-5Q-16 5 0 0L-10 34L14 23L14-7Z',scarf,wash,3.5)+star(4,-9,.71,yellow),-12),14);
    const forehead=P('M-61 8Q-84-33-46-70Q-9-103 41-76Q84-52 73 9Q58 54 8 52Q-42 54-61 8Z',skin,edge,3.6)+
      P('M-60-14Q-68 3-44 24Q-52 6-53-16M-51-23Q-29-20-14-35L7-26L31-30Q62-21 70-14L54-55L-37-54Z','#832d4c47')+
      (leia?pair(i=>g(11+i*32,-7,i,P('M8-16Q14-7 25-22Q23-10 14-8L24-10L14-3',ink),0,1)):'')+
      pair(i=>iris(11+i*32,-7,i<0?.95:.87,joy?'happy':'curious',high?1:2,ink,i*-4))+
      L('M-42-31Q-30-38-16-30M38-32Q48-38 58-31',darkHair,4.7)+
      L('M8 7Q5 13 14 12',leia?'#953d3b':'#e37253',3.4)+
      cheek(-42,14,.9,leia?'#ec6749':'#ff7b5c')+cheek(56,10,.72)+
      dots(edge+'77',[[-18,9,1.8],[-11,13,1.9],[-8,6,1.5],[35,9,1.5],[31,14,1.5]]);
    const smile=grin(12,21,.98,leia?ink:'#5d2033')+L('M4 23Q11 25 19 23',snow,2.6);
    const beard=P('M-64-18Q-53 20-29 17Q-11 28 8 13Q15 11 22 17Q55 26 72-9Q78 64 16 72Q-3 81-18 68Q-46 65-45 47Q-74 35-64-18Z',mane,edge,3.4)+
      P('M-3 19Q10 10 28 18Q44 41 10 45Q-17 42-3 19Z',skin)+
      P('M-55 17Q-51 49-24 51L-29 41Q-9 68 19 64L6 55Q36 63 58 34Q45 57 16 66Q-3 79-19 62Q-48 60-55 17','#67274888')+
      L('M-50 24Q-43 35-36 37M-34 46Q-30 52-20 51M22 56Q33 52 33 47','#d2693e',4);
    const hair=leia?
      P('M-70-1Q-104-46-67-87Q-41-111 3-102Q27-110 48-86Q86-69 77-15Q57-22 45-52Q23-28-8-40Q-38-26-57-33Q-54-16-70-1Z',mane,darkHair,4)+
      L('M-53-48Q-36-42-20-51M0-51Q14-41 28-53M-70-40Q-76-52-66-58','#976171',3.3):
      P('M-64-8Q-90-21-66-77Q-36-119 23-93Q85-97 77-9Q61-17 56-46Q36-28 15-46Q-24-25-51-40Z',mane,darkHair,4)+
      L('M-42-50Q-22-43-10-54M41-60Q60-60 61-44','#ee9d4b',4.7);
    const cap=leia?
      P('M-76-49Q-88-101-29-113Q42-128 67-77Q84-59 79-46Q-11-86-76-49Z',diag('#ff9c53','#ff553e','#ab3453'),edge,4)+
      L('M-71-71Q-7-98 70-68','#643a4c',12)+
      pair(i=>g(10+i*34,-79,1,
        R(-31,-22,61,44,19,grad('#fff496','#ff9943'),edge,4)+
        R(-23,-16,46,31,13,diag('#80e8e4','#4eaed2','#4956a8'),edge,2.4)+
        L('M-18 0L-6-11M-8 4L4-6',snow,4),i*12)):
      P('M-76-48Q-90-114-19-121Q50-128 73-64L76-46Z',jacket,seam,4)+
      C(-43,-114,21,'#73db92',seam,4)+L('M-53-117q6-10 14-7',cream,3)+
      L('M-35-100Q-53-88-50-74M-13-110Q-28-98-28-75M10-109Q20-100 23-84M36-99Q47-88 47-75',seam,3.1)+
      P('M-81-62Q-28-96 68-75Q84-71 77-44Q0-60-75-34Q-85-37-81-62Z',grad('#88eaac','#26ac8c'),seam,4)+
      L('M-74-58Q-46-75-29-73','#daf298',4)+
      R(33,-71,26,22,6,yellow,edge,2.6)+star(46,-61,.41,'#b95442');
    const head=g(bow?20:1,bow?-17:-40,1,(back?E(0,-11,75,82,mane,darkHair,4):
      E(-65,2,17,19,skin,edge,4)+forehead+(leia?'':beard)+smile)+hair+cap+
      (leia?C(-68,15,7,yellow,edge,2.2):''),bow||read?13:high?-19:wave?-5:2);
    const join=leia&&point&&item==='bridge';
    const arm1=hand(-43,44,-1,wave||joy?-56:join?-89:point?-131:read?-210:165,wave||joy?'wave':'');
    const armR=joy?46:join?90:point?77:bow?121:show?92:read?202:144;
    const arm2=hand(42,40,1,armR,point&&!join?'point':joy?'wave':'');
    const tool=(!leia&&item!=='slipper'&&(show||point||bow))?hammer(point?113:bow?95:116,point?21:bow?78:45,.92,bow?38:29):'';
    const print=read||show&&leia?chart(6,81,.94,read?5:19)+pair(i=>g(i*77+5,81,1,E(0,0,10,13,skin,edge,3)+L('M-7 2L5 0M-4 7L5 5',edge,1.8),i*6)):'';
    return g(0,14,.98,(leia&&!back?curls:'')+legs+arm2+shoulders+(back?'':gown)+tool+arm1+head+print+(leia&&back?curls:''),bow?8:0);
  }
  // Facing away from the reader for over-the-shoulder vistas. These aren't
  // mirrored front portraits: the hat backs, tails and satchel are visible.
  function watching(who){
    if(who==='L'||who==='S')return guide(who==='L','look','',true);
    if(who==='M')return E(0,51,78,72,diag('#fff4a6','#f7a43a'),wine,4)+
      P('M-65 31Q-83 40-92 83L-52 60Q-63 95-38 96L10 81Z','#ffb04c',wine,3)+
      L('M44 21L-34 95',wine,19)+L('M44 21L-34 95','#d7823b',10)+
      feath(-62,73,.8,-25)+bound(-37,96,.44,-13)+
      P('M-80-17Q-100-58-53-98Q49-131 78-64C83-24 110-27 114-12Q108 3 82 0Q49 54-22 42Q-66 37-80-17Z',grad('#ffe687','#ffae42'),wine,4)+
      P('M-67 17Q5 48 59 16L60 43Q19 64-43 47L-111 85L-110 61L-142 66L-64 32Z','#ed5143',wine,3.8)+
      P('M-70-53Q-140-106-66-125Q-19-163 27-143Q93-161 94-96L120-85Q119-74 76-71Q-7-84-70-53Z',diag('#58d1d9','#286ab8','#34458b'),'#22345c',4)+
      L('M-71-60Q0-95 74-82','#20385b',19)+L('M-73-62Q0-97 74-84',yellow,5)+
      L('M-72-111Q-59-125-30-118','#86edf3',5.5);
    if(who==='V')return E(0,52,84,86,grad('#bd5d3c','#643451'),wine,4)+
      pair(i=>g(49*i,42,i,P('M10-42Q51-40 41 70Q17 76 8 61Q-25 34-32-3Z',grad('#ec9658','#9f4b52'),wine,4)+
        L('M-20 1Q-9 23 0 11Q29 36 35 13M-7 32Q8 49 14 35','#ffcd7d',4),0,1))+
      P('M-76-63L-91-128L-34-102Q0-118 38-105L83-122L79-71Q124-18 83 21Q30 62-44 35Q-105 11-76-63Z',grad('#f19955','#a14945'),wine,4)+
      many(5,j=>g(j*28-56,-51+(j%2)*18,1,L('M-9-5Q-4 9 10 0','#ffbe71',4.2)))+
      L('M75-36Q97-36 102-15Q99 5 88 8',wine,6)+flower(-61,-76,.71,4,'#f66b71');
    if(who==='R')return R(-57,6,118,104,28,diag('#a2ffde','#18b9ad'),'#213f5b',5)+
      L('M-12-71L-18-143',ink,7)+C(-18,-144,14,'#ffb33d',ink,4)+
      R(-91,-119,187,154,54,diag('#c3fff4','#4fd6c7','#16829e'),'#1d3c65',5)+
      R(-105,-68,37,63,12,yellow,ink,4)+R(-65,-79,101,83,12,'#3396ac','#34507d',5)+
      many(3,j=>R(-52,-65+j*21,76,10,5,'#13496b'))+R(78,-76,24,57,9,yellow,ink,4)+
      bound(-12,89,.63,0);
    if(who==='B')return pair(i=>C(i*64,-102,34,ink,ink,4))+
      E(0,61,83,78,grad('#fff7df','#ffdab9'),ink,4)+
      R(-66,22,123,40,15,ink)+P('M-56 4Q5 37 65 6L65 42L-28 48L-114 80L-96 48L-109 40Z','#39d48c',ink,4)+
      E(0,-54,101,81,diag('#fffef3','#ffe8d6','#cc91a8'),ink,4)+spire(28,-122,.79,18,false,true)+
      E(5,107,24,18,ink);
    const blue=who==='Z',edge=blue?'#2a3571':'#201936',shade=blue?'#2e54a7':'#29203f',
      fur=blue?diag('#83dbf6','#4e9ed6','#3c5fa6'):diag('#555478','#3a2d4d',edge);
    return E(0,48,68,85,fur,edge,4)+
      L('M-13 110Q-109 113-112 55Q-113 19-138 36',edge,34)+
      L('M-13 110Q-109 113-112 55Q-113 19-138 36',fur,26)+
      P('M-59 8Q10 19 67 5L67 33Q17 52-55 40L-100 70L-98 45L-111 30Z',blue?'#e6535b':yellow,edge,4)+
      P('M-78-63Q-93-139-69-153L-16-100Q0-109 25-97L73-136Q92-130 79-58Q108-1 48 18Q-3 38-67 9Q-100-3-78-63Z',fur,edge,4)+
      P('M-58-92L-33-46L-40-95M-27-99L-3-46L-4-102M4-100L22-65L29-96',shade)+
      L('M82-36L127-53M74-24L136-23M72-14L111 1',blue?edge:cream,3.7);
  }
  // Backgrounds are assembled back-to-front. Distant forms take the colour
  // of the air; the edge plants have inked highlights and richer saturation.
  const airLight=[
    ['#466fdb','#58cfff','#fff5cc','#fff8dc','#8dacee','#479ecd','#d9f475','#53d680','#099f8a','#115559'],
    ['#cf60aa','#ff9e7b','#fff8a9','#fff1cb','#cc927f','#9d817c','#ffd36b','#f69553','#8d6562','#55396b'],
    ['#7863ca','#fa92b5','#ffe786','#ffe4a3','#b679a5','#99629a','#faad68','#bd6978','#755388','#4c3267'],
    ['#11153d','#3a45a6','#9281d9','#c9deff','#735ca9','#554990','#8877ca','#5650a0','#273975','#152448'],
    ['#36598b','#769bc2','#f4eaba','#dde6fa','#849bbc','#5e8498','#94c4a4','#4d9b8e','#285577','#1f3554']
  ];
  const leaf=(x,y,k,r,c='#30a974',line='#cdf27b')=>stamp('leaf'+c+line,()=>
    P('M-3 2Q-8-27 21-26Q34-25 43-37Q39 0 2 4Z',diag(line,c,c))+
    P('M4-9Q12-26 34-28Q16-22 4-9','#fffdbc85')+P('M3 0Q15-18 39-30Q35-7 3 0Z','#512e5b27')+
    L('M-4 5Q15-12 30-22M10-7L10-16M17-12L27-10',line,1.65),x,y,k,r);
  const apple=(x,y,k,r=0)=>stamp('apple',()=>
    P('M-1-18C-26-37-40 0-22 20Q-11 33 0 26Q14 34 25 14Q41-21 17-24Q5-25-1-18',diag('#ff9c5e','#f44639','#be264d'),'#982748',2.8)+
    L('M0-12Q2-31-9-39','#704138',4)+L('M-4-15Q1-13 6-16','#9d2636',3)+
    leaf(-1,-30,.61,20)+L('M-20 0q1-12 9-13','#ffdf9a',5)+C(-19,8,2.9,'#ffb77a'),x,y,k,r);
  const flower=(x,y,k,r=0,c='#fff6d5')=>stamp('petal'+c,()=>
    many(6,i=>g(0,0,1,P('M0 0C-8-5-23-21-10-30Q-4-34 0-30Q8-36 13-27C22-15 6-1 0 0',
      grad(snow,c,c,'#ea645e'))+P('M-11-18Q-13-30-2-29Q-10-26-11-18M1-9L6-23L0-16L-4-19Z','#fffbc290'),60*i))+
    C(0,2,12,'#ba214744')+many(10,j=>g(0,0,1,C(0,-12.3,1.55,cream),36*j))+
    C(0,0,11,diag('#fff879','#ffbf14','#f16a31'))+C(-3,-4,3.8,snow),x,y,k,r);
  const tuft=(x,y,k,c,t)=>stamp('tuft'+c+t,()=>
    P('M-38 3Q-41-22-70-65Q-45-68-8-24Q-24-77-7-107Q11-92 7-41Q19-75 56-83Q34-48 24-19Q49-48 73-36Q46-20 39-2Z',c)+
    L('M-6-88Q-9-54 1-15M-13-8Q-28-36-46-47M20-17Q23-34 40-62',t,3.2),x,y,k);
  function stem(x,y,k,r,c,d='#237774',t='#9bdd67'){
    return stamp('stem'+c+d+t,()=>L('M0 0Q-25-73 16-143',d,7)+
      leaf(-4,-40,1.02,-140,d,t)+leaf(-4,-75,.88,14,d,t)+
      flower(15,-129,1.03,-12,c),x,y,k,r);
  }
  function clouds(x,y,k,c,shade,r=0){
    return stamp('cloud'+c+shade,()=>
      P('M-184 23Q-169 14-137 14Q-135-3-99-5C-101-32-76-52-48-45C-38-119 66-123 78-36Q115-49 124-14Q147-19 156 8Q191 9 212 21C172 30 127 26 100 35C62 46 36 27 4 35Q-38 49-79 32Z',grad(c,c,shade,shade))+
      P('M-134 16Q-122-9-88 2Q-94-39-49-39Q-26-31-26-9C-64-26-74 8-66 16Q-95 2-105 19L-148 20M-48-42C-30-131 67-108 77-37Q58-77 31-63Q14-54 19-33Q-18-68-48-42M69-24Q98-55 119-16Q92-37 69-24',c)+
      P('M-137 25Q-79 16-33 25C-39 4-7-8 5 9C10-28 68-32 75 4Q93-8 101 13Q144 8 166 22C92 25 110 40 31 30L-14 40Z',grad(shade,'#9664c545'))+
      P('M4 13Q4-17 42-14Q13-13 9 17M83 3Q96 1 98 14Q89 6 83 7',c)+
      E(-115,33,74,2,c)+E(100,42,53,2,shade)+E(-84,41,28,1.6,c),x,y,k,r);
  }
  function ribbonSky(){
    return g(380,469,1,many(6,i=>{
      const r=422-i*22;
      return L('M-'+r+' 0A'+r+' '+r+' 0 0 1 '+r+' 0',['#f5646e','#ff9e59','#ffde57','#80df7c','#6ad9e4','#a688e7'][i],23);
    })+L('M-438 0A438 438 0 0 1 438 0',cream,3),-10,.93);
  }
  function sky(t,w,i,item){
    const [top,middle,base,light]=airLight[t],night=t===3;
    const sunX=([1,4,8].includes(w)?i%2!==0:i%3===0)?140:681,sunY=night?116:roll(75,206),airy=night?'#957ad0':t===4?'#b4bedb':t===2?'#f5a8bd':'#ffd1ce';
    let art=R(0,0,800,600,0,grad(top,[middle,.4],[base,.73],base))+
      bloom(sunX,sunY,366,base,.75);
    if(night||t===2){
      art+=g(0,0,1,P('M-14 170C169-204 407 311 813-20V-79H-14Z',grad('#7ff0fb03','#7ff0fb45','#ffe9b425'))+
        P('M-10 103Q110-36 305 75T811-23V-49Q586 111 299 55T-10 62','#ffd2f524'));
      art+=many(68,j=>C((j*193+w*17)%800,(j*j*5+i*19+j*9)%344,j%4*.43+.46,'#fffadaad'));
      art+=many(night?44:19,j=>{const x=roll(4,796),y=roll(0,307);return j%6===0?glint(x,y,rnd()*.6+.22,choose([cream,'#94edef',snow])):C(x,y,roll(1,2.7),light)});
    }
    if(night&&item!=='moon'){
      art+=g(sunX,sunY,.94,bloom(0,0,136,'#ffe493',.51)+
        P('M6-53A55 55 0 1 0 53 24Q-18 28 6-53','#fff2bb')+star(27,-19,.72,cream,12)+sparks(-53,42,.53));
    }else if(!night&&t!==4){
      art+=g(sunX,sunY,1,bloom(0,0,190,'#fff7b2',.78)+
        many(18,j=>g(0,0,1,P('M0 0L-45-987H98Z','#fff9c918'),j*20))+
        C(0,0,67,'none','#fff9c6ae',1.8)+C(0,0,86,'none','#fff9c67f',1.3)+
        C(0,0,59,grad('#fffde5','#fffbaa'))+L('M-42-9q6-28 37-33',snow,5));
    }
    if(item==='rainbow')art+=ribbonSky();
    art+=many(4,j=>clouds((j%2?731:67)+roll(-100,100),
      roll(102,202)+Math.floor(j/2)*113,roll(62,118)/100,light,airy,roll(-7,6)));
    return art;
  }
  function hills(t,isRidge=false){
    const a=airLight[t];
    const peak=(x,y,k)=>g(x,y,k,
      P('M-175 55Q-91 35-45-83Q-6-207 30-130Q110 16 213 47L0 160Z',grad(a[3],a[4]))+
      P('M-67-40Q-35-138-11-151Q-2-171 29-134Q70-60 89-50L43-69L41-55L1-109L-17-62L-34-77Z',a[3])+
      P('M-11-150Q-3-122-28-98L-6-107L-30-16L21-42L38 20L82 45L61-25L14-105Z','#77517d28'));
    let art=isRidge?peak(128,290,1.41)+peak(397,333,1.09)+peak(698,352,1.72):
      P('M0 255L45 227L78 269L153 321L234 244L271 288L301 270L409 351L494 282L544 302L641 201L699 264L722 238L805 275V400H0Z',grad(a[4],a[3]))+
      P('M14 245L45 227L78 269L55 256L43 244L35 253L32 243M197 280L234 244L265 280L240 263L235 279L224 261M587 257L641 201L681 246L650 225L638 243L628 226L619 244L611 242',a[3]);
    art+=many(40,j=>stamp('pines'+t,()=>P('M0 0L-15 4L-6-12L-11-9L-4-22L-7-21L0-42L7-21L4-22L10-10L6-13L15 0Z',a[5]),j*21,324+28*Math.sin(j/4),.45+(j*19%21)/34));
    const hill=(y,col,crest,k)=>g(0,y,k,
      P('M-10 48Q94-68 263-23T593-53Q712-103 820-72V276H-10Z',col)+
      L('M-10 48Q94-68 263-23T593-53Q712-103 820-72',crest,4),0,1);
    art+=hill(roll(314,358),a[4],a[3],1)+
      P('M-10 304C130 259 250 338 387 361C518 395 650 292 805 319V604H-10Z',a[5])+
      P('M-6 362Q142 306 313 389Q579 448 809 332V607H-6Z',grad(a[6],a[7],a[8]))+
      P('M-7 378Q137 330 274 389Q78 350-7 425M478 428Q608 419 805 353L810 407Q687 387 478 428',a[3]+'68');
    return art;
  }
  function meadow(t,item){
    const a=airLight[t];
    let art=many(6,j=>stamp('cypress'+t,()=>
      L('M0 12L4-97',a[9],7)+P('M-38-53C-46-90-21-184 2-172C28-175 53-62 32-37Q9-6-21-30Z',diag(a[6],a[8]))+
      L('M0-26L0-133M0-57L-19-83M0-86L18-110',a[8],4)+
      dots(a[3]+'88',[[-12,-110,4],[12,-80,4],[-20,-64,3],[6,-144,3]]),
      j%2===0?roll(-36,191):roll(640,828),roll(350,414),roll(38,97)/100,roll(-13,10)));
    if(item!=='portal')art+=P('M528 381Q431 393 546 419C715 458 449 482 371 510Q278 551 301 610L57 606C129 489 476 478 519 450Q565 421 469 410Q413 386 528 381Z',grad(a[3]+'b0',a[3]+'77'));
    art+=many(29,j=>{
      const x=roll(0,800),y=roll(389,574);
      return j%4===0?flower(x,y,roll(12,36)/100,roll(0,90),choose([snow,yellow,'#ff947b'])):g(x,y,1,
        L('M-8 0L-3-7M0-1L9-2',j%3?a[3]+'a2':a[8]+'98',3),roll(-19,23));
    });
    return art;
  }
  function edging(t,w,i,mode='petals'){
    const a=airLight[t],late=t===3,style=(w+i)%4;
    let art=P('M-3 498C143 499 161 593 341 584Q595 598 802 483V601H-3Z',grad(a[8],a[9]));
    art+=many(8,j=>tuft(j*119-20,roll(609,633),j===0||j===7?1.32:roll(48,108)/100,j%3===0?a[8]:a[9],a[6]));
    if(mode==='petals'){
      const c=[late?'#baa4ff':snow,late?'#ffcf83':'#ffce4d','#ff7462',late?'#91f7eb':'#ff9bb0'];
      art+=many(7,j=>stem(j<3?j*58+29:792-(j-3)*49,roll(618,653),j===0||j===3?1.29:roll(52,106)/100,roll(-22,16),c[(j+style)%4],a[8],a[6]));
    }else if(mode==='apples'){
      art+=apple(77,531,1.5,-21)+apple(122,557,.98,17)+apple(691,551,1.38,29)+
        leaf(730,563,1.4,-12,a[7])+leaf(95,593,1.84,8,a[8]);
    }
    return art;
  }
  function canopy(t,fruit=false){
    const a=airLight[t],hair=fruit?[['#147e68','#57af54','#abce41'],['#7c4753','#dd5740','#f79934'],['#653c63','#ad4654','#ff7439'],['#152957','#214e6e','#158783'],['#204369','#1b7476','#5ab882']][t]:[a[9],a[8],a[7]];
    return pair(i=>g(i<0?0:800,0,-i,
      P('M-10 325Q15 186 88 191Q140 181 138 142Q193 161 210 83Q319 120 326-30H-10Z',grad(hair[2],hair[1],hair[0]))+
      P('M-18 563Q4 319-28 35Q139-13 273 3Q174 12 94 61L199 53Q144 83 92 83Q51 114 48 216Q60 150 142 144C77 172 64 286 60 345Q58 409 110 526Z',diag('#492e4b','#8e4046','#bb6750'))+
      L('M3 365Q4 109 41 74Q57 54 100 39M25 466Q20 306 36 246','#e9956188',7)+
      many(14,j=>leaf(roll(-9,209),roll(-15,118),roll(60,163)/100,roll(-15,147),hair[j%3],hair[2]))+
      many(4,j=>{const x=roll(20,208),y=roll(102,202)-x*.25;return fruit?apple(x,y,roll(70,139)/100,roll(-34,28)):flower(x,y,roll(43,117)/100,roll(-34,28),j%2?snow:'#ff9198')}),
      0,i<0?1:.76));
  }
  function portal(x,y,k=1){
    return g(x,y,k,
      bloom(0,0,355,'#bbffb3')+
      E(0,0,242,257,ramp(['#ddff97','#5edda0','#008b8a','#074769'],'r'),'#13635b',15)+
      many(4,j=>g(0,0,1,P('M-24-242C-202-181-277 46-113 173C-300 73-261-185-24-242Z',grad('#fffbc48c','#6affe145')),j*90))+
      E(0,0,247,261,'none','#a6ff9a',20)+
      E(0,0,252,268,'none','#fcffcf',4)+E(0,0,229,245,'none','#fff9ac',5)+
      many(8,j=>g(0,0,1,P('M-78-260Q0-289 78-260Q0-279-78-260','#fffde8')+
        glint(0,-269,.8,cream)+C(-72,-261,4,'#fffdda'),j*45))+
      many(16,j=>g(0,0,1,(j%2===0?glint(0,-282,.8,'#fff9c1'):leaf(0,-274,.85,38,'#13856c'))+C(43,-271,4,cream),j*22.5))+
      many(20,j=>g(0,0,1,j%2?sparks(0,-198,.62,j%3?cream:'#a9ffad'):L('M-14-207Q22-218 66-196','#baff925b',8),j*18)),
      -12);
  }
  function moon(x,y,k){
    return g(x,y,k,
      bloom(0,0,254,'#ffdea7',.66)+
      P('M14-118A118 118 0 1 0 112 31Q60 47 20 4Q-23-31 14-118',diag('#fffcd1','#fff7ad','#ffc360'),'#ffd97b',3)+
      L('M-97-15Q-79-76-40-83',snow,7)+
      dots('#e49b434d',[[-52,21,17],[-31,44,7],[-87,1,6],[-26,83,12],[44,67,6],[66,67,9]])+
      glint(49,-59,1.58,snow,-8)+star(81,-9,1.23,yellow,-8)+
      sparks(-77,86,.88,cream),11);
  }
  function planet(x,y,k,r){
    return g(x,y,k,bloom(0,0,157,'#ec9efc',.48)+
      C(0,0,78,grad('#ffe986','#ff955f','#db4a83','#8d428a'),'#ffd89e',3)+
      P('M-73-20Q-11-55 71-23L67-36Q-12-71-64-39M-76-6Q-8-26 77-8V8Q-15-16-75 7Z','#fbd56c')+
      P('M-71 17C-275 83 255 94 74 9L75 0C308 90-322 104-78-7Z','#9bf5ef')+
      L('M-36 37Q8 47 63 32','#ffb776',7)+
      star(95,55,.91,'#ffc252',16)+glint(-99,-26,.94,snow),r);
  }
  function skyShelf(t,w,i,item){
    const a=airLight[t],light=a[3],far=t===3?'#8a6fd0':t===4?'#b3bde5':t===2?'#f8b1ce':'#ffce98';
    let art='';
    if(item==='moon')art+=moon(i===16?642:211,160,1.19);
    if((item==='stars'||w===8&&item==='compass'))art+=planet(w===8&&i!==8?637:172,146,.92,-19);
    if(t===3||w===8){
      art+=many(2,j=>g(400,j===0?122:307,1,
        L('M-610 86Q-297-212 90-27T562 18',j===0?'#99fff598':'#ffd9a487',2.6).replace('<path','<path stroke-dasharray="3 9 23 10"'),
        j?16:-19));
      art+=many(12,j=>glint(roll(6,791),roll(180,580),roll(22,72)/100,j%2?'#fff5b4':'#caffea',roll(-12,16)));
    }
    const raised=item==='pillows'||item==='moon';
    art+=many(5,j=>clouds(j*214+roll(-62,45),roll(raised?436:472,548),roll(86,162)/100,light,far,roll(-12,14)))+
      P('M0 500Q169 468 409 530Q605 463 829 491V601H-13Z',grad(light,far,a[4]));
    return art;
  }
  function cloudFront(t){
    const a=airLight[t];
    return clouds(-5,581,1.23,a[3],a[4],12)+clouds(773,586,1.43,a[3],a[4],-9)+
      clouds(382,625,1.55,a[3],a[4],5)+sparks(86,492,.8)+sparks(683,550,.68);
  }
  function evergreen(x,y,k,t,snowcap=false){
    const a=airLight[t];
    return stamp('fir'+t+snowcap,()=>
      P('M-5 0L-1-159L8 4Z',a[9])+
      many(3,i=>g(0,-54-i*39,1-i*.17,
        P('M-65 25Q-26 0 0-84Q15-9 68 26Q25 23-10 38L-9 23Z',grad(a[6],a[8],a[9]))+
        P('M-53 20Q-26 3 0-78Q-1-29-12-12L0-17L-8-3L-32 12L-14-10Z',snowcap?'#f7f5ff':a[6])+
        (snowcap?P('M-48 12Q-22-20 1-88Q14-20 43 2L8-15L22 3L-5-5L-19 9L-17-2Z',grad('#fffdf3','#bfe6fc')):'')))+
      L('M0-50L2-144M2-68L-14-80M1-105L15-118',a[7],3.4),x,y,k);
  }
  function ridges(t,w,i){
    const a=airLight[t];
    const snowcap=t===3||t===4;
    return many(10,j=>evergreen(roll(j<5?-25:585,j<5?220:855),roll(431,552),roll(39,118)/100,t,snowcap))+
      P('M-16 478Q83 424 208 493C342 550 630 424 824 486L817 674H-30Z',grad(snowcap?'#e1f1f2':a[6],a[7],a[8]))+
      P('M-18 522L88 551L168 526L315 568L426 564L543 532L699 550L806 508V601H-3Z',grad(a[5],a[9]))+
      many(9,j=>g(j*94,roll(533,603),roll(36,105)/100,
        P('M-56 38L-47-10L-9-33L42-26L58 42Z',diag(a[7],a[9]))+
        P('M-55-1L-14-39L46-31L53-12L18-15L-3-7L-29-6Z',snowcap?'#dfeef2':a[6])+
        L('M-19 5L-31 25M-12 6L-12 14',a[8],4),roll(-19,13)));
  }
  function butterfly(x,y,k,r=0,hue='#f26b64'){
    return stamp('butterfly'+hue,()=>
      pair(i=>g(0,0,i,
        P('M0 0Q39-80 62-48Q68-20 31 1Q54 22 31 34Q8 34 0 0Z',diag(yellow,hue,'#af3068'),wine,3)+
        P('M9-6Q23-43 52-41Q42-15 9-6M11 5Q43 8 28 24Q22 26 11 5Z',cream)+
        dots(snow,[[50,-17,3],[54,-25,2],[36,-6,2.4]]),0,1))+E(0,-4,5,21,wine)+
      L('M-3-15Q-4-31-16-34M2-15Q3-27 12-36',wine,3)+
      C(-16,-34,3.8,wine)+C(12,-36,3.8,wine),x,y,k,r);
  }
  function fungus(x,y,k,r=0){
    return stamp('mushroom',()=>
      P('M-13-6Q-6-44 0-52H22Q16-20 29-8Q8 6-13-6',grad('#d98466','#fff1b7'),wine,3)+
      P('M-48-36Q-43-91-2-95Q42-103 61-42Q66-34 46-35Q-20-45-48-36Z',grad('#ff975a','#f64753','#bb2f4d'),wine,3.2)+
      dots(cream,[[-22,-62,9],[9,-81,6],[28,-57,8],[42,-50,3.2]])+
      L('M-26-78Q-14-90-4-88',cream,4),x,y,k,r);
  }
  function garden(t,w,i){
    const a=airLight[t];
    const near=([2,4,6,8].includes(i));
    let art=many(12,j=>stem(j*76+roll(-32,27),roll(355,461),roll(37,103)/100,roll(-37,25),
      choose([cream,'#f89874','#ff6387','#ffcf59']),a[8],a[6]));
    if(near){
      art+=many(4,j=>g(j%2?715:85,366-(j>1?110:14),roll(139,227)/100,
        stem(0,0,1,j<2?-15:18,j%2?'#ff8b6a':'#ffe77a',a[8],a[6]),roll(-20,17)));
    }
    return art;
  }
  function woods(t,autumn=false){
    const a=airLight[t],dark=a[9],wood=t===3?'#281f4e':'#542943';
    const bark=autumn?['#c2664c','#693548']:t===3?['#533981','#171941']:['#984944','#4a3041'];
    const canopyColors=autumn?['#ffc252','#f26745','#ab3c4f']:t===3?['#2f9295','#32578a','#251e57']:['#bde673','#59bc78','#248480'];
    let art=many(14,j=>g(j*66+roll(-42,51),426,roll(56,158)/100,
      P('M-14 3L-5-198L-89-298L-14-239L-19-558L11-573L10-380L69-457L17-352L9-39L28 2Z',a[j%3===0?4:5]+'90')))+
      bloom(386,180,422,t===3?'#9785f2':'#fff79d',.87)+
      pair(i=>g(i<0?0:800,0,-i,
        P('M-3 297Q55 355 100 288Q110 249 169 270Q207 206 290 258Q341 294 328 336Q442 329 401 418H-14Z',grad(canopyColors[1],canopyColors[2]))+
        many(13,j=>leaf(roll(0,278),roll(281,411),roll(35,128)/100,roll(-50,170),canopyColors[j%3],canopyColors[0])),
        0,1))+
      P('M-10 376Q218 324 390 388Q590 333 821 365V612H-10Z',grad(canopyColors[0],canopyColors[1],dark))+
      pair(i=>g(i<0?0:800,0,-i,
        P('M-10 545Q66 447 41 316Q20 186 45 76L-14 15L-14-18H152Q128 38 114 134Q203 92 239 22Q215 133 119 177Q81 278 149 460L204 513Q74 465 55 505Z',diag(bark[0],bark[1]),wood,4)+
        P('M116 430Q75 256 100 159L196 80Q186 109 111 170Q85 250 137 443Z','#ffa95169')+
        L('M61 386Q42 212 80 114L89 54M69 458L90 397M60 311Q69 345 74 369M24 509Q98 466 114 490',wood,7)+
        E(73,240,16,36,wood)+L('M67 262Q61 231 75 225','#eca665',4)+
        P('M-18 206Q58 200 59 141Q127 168 173 86Q238 107 278 46Q355 57 370-33H-13Z',grad(canopyColors[0],canopyColors[1],canopyColors[2]))+
        many(18,j=>{const x=roll(4,309);return leaf(x,roll(-30,168)-x*.44,roll(60,163)/100,roll(-15,156),canopyColors[j%3],canopyColors[0])})+
        L('M152 95Q124 160 147 224Q163 263 137 299',canopyColors[2],4)+
        many(6,j=>leaf(143+roll(-5,8),131+j*26,.66,j%2?26:164,canopyColors[j%2],canopyColors[0])),0,1));
    return art+many(17,j=>C(roll(50,762),roll(46,437),roll(1,6),cream+'70'));
  }
  function houseTree(t,winter=false){
    const a=airLight[t];
    return g(515,277,1,
      P('M-235 269Q-93 214-114 21Q-108-87-260-226L-53-129L-80-306H111L85-187L294-265Q227-129 148-91Q119 188 269 255L152 228L105 273L-43 237Z',diag('#723d49','#bf6b42','#884249','#60354b'),'#693349',5.2)+
      L('M-170 220Q-22 115-105-97M167 203Q107 139 126-55M-100 204Q-68 146-65 8M58-143Q184-189 235-197','#5d2f47',8)+
      L('M-144 201Q-89 116-89 58M116 165Q88 18 105-87','#e79253',6.3)+
      R(-116,-111,255,158,24,grad('#ffe39e','#f09649'),wine,5.7)+
      P('M-159-71Q-148-161 7-206Q166-162 179-87Q52-119-159-71Z',grad('#ff8662','#e53b4c','#ad374b'),wine,5)+
      dots(cream,[[-92,-125,14],[19,-163,19],[109,-124,12],[-40,-160,6]])+
      (winter?P('M-154-88Q-137-166 3-210Q125-183 171-112Q154-97 129-119Q110-99 100-135Q80-119 69-136Q-26-164-53-129Q-69-104-99-116Q-136-78-154-88',snow):'')+
      P('M-33 42V-30Q-23-87 40-57Q62-43 57 44Z','#8a453e',wine,5)+
      C(16,-29,21,'#ffef9f',wine,4)+star(16,-31,.78,'#ee8746')+C(41,15,7,yellow)+
      windowPane(-71,-20,1.63)+windowPane(98,-20,1.44)+
      R(-149,28,315,26,10,'#ed9f52',wine,4)+
      L('M-119 39H140',cream,3)+
      g(-26,61,1,L('M-38-11L-75 199M32-11L-4 199','#75404d',13)+
        many(7,j=>g(-5*j,j*29,1,R(-46,0,85,11,5,'#eda95f','#874040',3.3))),-3)+
      many(8,j=>leaf(j*53-178,roll(58,103)-310,1.82,roll(-12,165),winter?'#bddeee':a[8],winter?snow:a[6])));
  }
  const windowPane=(x,y,k,r=0,c='#fff489')=>stamp('arch'+c,()=>
    P('M-13 21V-9C-12-29 12-29 13-9V21Z',grad('#ffd25a',c),'#6b3f53',3)+
    L('M0-21V19M-11-4H11','#b15943',3)+R(-18,17,36,7,3,'#f8aa68','#9e4d44',2.7),x,y,k,r);
  function spireHouse(x,y,k,c,roof,flag){
    return g(x,y,k,
      R(-44,-57,88,196,10,grad(c,'#efa56e'),'#794052',3)+
      R(9,-64,33,197,6,'#ac445c59')+
      P('M-61-39Q-16-93 1-187Q17-108 62-42Q37-22-61-39Z',diag('#ff8c56',roof,'#772e5a'),'#8a4249',3.3)+
      L('M-46-49Q-9-93 0-146M-30-69Q2-61 36-73','#ffc461',4)+
      windowPane(-14,-4,.79)+windowPane(18,-5,.79)+windowPane(-10,76,1.1)+
      C(1,-181,9,yellow,wine,2)+
      (flag?L('M1-189V-223',wine,3.7)+P('M4-224C26-238 40-212 72-223Q38-199 5-204Z',roof,wine,2.6):''));
  }
  function academy(x,y,k){
    return g(x,y,k,spireHouse(-92,-12,.77,'#ffe991','#dc3d67',true)+
      spireHouse(0,-80,1.19,'#fff0af','#e85444',true)+
      spireHouse(115,0,.92,'#ffdb8d','#be4590',false)+
      P('M-105-58L0-115L103-49V101H-105Z',grad('#ffe7a4','#ffb46f'),'#8b4251',3)+
      P('M-122-56L-1-144L125-53L106-44L0-108L-107-44Z','#cd4160','#82314e',4)+
      C(0,-62,26,'#234573',wine,5)+star(0,-63,.95,yellow)+
      P('M-31 99V20C-28-24 27-26 30 18V99Z',grad('#562759','#db5863'),'#79394b',5)+
      pair(i=>windowPane(i*62,10,1.1)));
  }
  function spray(x,y,k,r){
    return stamp('spray',()=>
      P('M-51 49Q3 10-39-85Q2-63 7 11Q29-56 68-43Q22-34 25 48Z',grad('#fffde5','#8ee9f0','#2bb4d3'),'#fafffa',4)+
      L('M-18 29Q5-1-18-48M27-15Q38-35 54-35',snow,4)+
      E(-48,-110,6,14,'#dcfff3')+E(-26,-137,7,9,'#b3f6ff')+
      dots(snow,[[47,-75,5],[67,-66,8],[-36,-57,4],[-15,-90,4]]),x,y,k,r);
  }
  function waves(t,level=342){
    const c=[['#6ce0e5','#219cc6','#235a92'],['#ffcd85','#6cbab8','#367ca8'],['#fdb28d','#b179ac','#424283'],['#9782d8','#32567f','#142853'],['#92c4d5','#4579a7','#20365d']][t];
    return many(4,j=>g(251*j,level,.86,P('M-128 8Q-92-31-41-14Q1-81 41-35Q71-43 118 4Z',grad(airLight[t][4],c[0])),0,.67))+
      R(0,level,800,606-level,0,grad(...c))+
      L('M0 '+level+'h800',airLight[t][3],4)+
      bloom(t%2?184:620,level,143,cream,.5,177)+
      many(22,j=>E((t%2?184:620)+42*Math.sin(74*j),level+j*6,7+(j*17)%47,1.7,'#fffcd594'))+
      many(49,j=>g(roll(0,796),roll(level+6,599),roll(24,128)/100,
        j%9===0?glint(0,0,.64,snow):L('M-18 0Q-4 4 25-2',j%3===0?c[2]+'66':cream+'84',j%5===0?5:3),roll(-5,5)));
  }
  function surf(t,w,i,up=false){
    const a=airLight[t],water=t===3?'#4963ae':t===2?'#b683ce':'#4ed1d7',highlight=t===3?'#a1cffa':t===2?'#ffe9d0':'#ddfff1';
    return g(0,up?472:553,1,
      P('M-9-56Q87-130 155-74Q79-83 111-28C177 19 286-68 373 2Q423 41 608-12C689-44 630-91 603-94Q710-153 821-61V165H-9Z',grad(highlight,water,a[9]))+
      P('M-9-40Q53-100 122-85Q37-60 92-10Q130 16 198 6Q69 82-2 17ZM806-35Q764-120 631-94Q730-39 628 4Q735-12 768 45Z',water)+
      L('M-4-46Q72-128 158-73Q117-85 101-64M620-95Q754-120 804-51M379 3Q445 35 560 4',highlight,7)+
      dots(highlight,[[24,-91,8],[39,-106,4],[166,-61,5],[179,-52,3],[74,28,5],[192,23,4],[675,-130,9],[628,-111,3],[731,12,5],[716,31,9],[526,18,4]])+
      glint(125,-28,.76,snow)+glint(647,-30,.54,snow)+
      L('M134 56Q194 39 230 52M413 39Q501 69 544 41M548 26Q600 5 632 17',highlight,5));
  }
  function falls(t,w,i,bridge){
    const a=airLight[t],bright=t===3?'#b9d1ff':'#e0ffff',water=t===3?'#665bd2':'#44c4df';
    let art=hills(t,true)+
      P('M-4 218L78 191L281 245L375 209L527 218L647 186L815 188V473H-9Z',diag(a[8],a[9]))+
      many(7,j=>evergreen(22+j*129,[217,229,259,227,234,201,204][j],roll(47,103)/100,t))+
      many(21,j=>g(j*43,249+22*Math.sin(j),1,P('M0-19L-20 108L3 127L31 17Z',grad(a[7]+'70',a[8]+'06')),j%3*7-7))+
      L('M-8 213L75 196L281 241L375 214L527 214L647 187L822 192',a[6],14);
    const fall=(x,y,k)=>g(x,y,k,
      P('M-94 203Q-42 130-65 24Q-62-12-47 4Q-4 10 66-4Q86 34 85 85Q109 193 141 249L-102 235Z',grad(bright,water,'#3c7ed5',bright))+
      many(9,j=>g(-56+13*j,4+(j*29)%30,.52,P('M0 0Q41 52 16 293Q31 94 0 0','#fffde491'),9-j*2))+
      L('M-42 8Q-15 33-37 159M22 8Q19 70 55 193M48 20Q61 97 64 144',bright,7)+
      many(7,j=>E(j*40-104,roll(201,226),roll(23,43),roll(17,41),bright)),0,1.05);
    const x=([4,8].includes(w)?232:528);
    art+=fall(x,212,1.21)+fall(x===232?619:131,211,.5)+
      many(4,j=>g(j%2?-46:811,roll(235,440),j%2?1:-1,
        P('M-6 62L34-91L133-67L198 9L153 110L12 97Z',diag(a[5],a[9]))+
        P('M17-64L32-101L148-74L174-29L102-42L50-22Z',a[6])+tuft(134,-53,.69,a[8],a[6]),0,1));
    return art+waves(t,455)+(bridge?'':P('M-10 497Q146 461 277 511Q423 548 620 488Q726 458 810 485V624H-6Z',grad('#5dc4c8','#446aaa',a[9]))+
      E(406,513,270,34,'#ffffff2b','#effffe8c',5));
  }
  function footbridge(t,w,front=false){
    const a=w===8?'#d8dcff':w===0?'#fff092':'#ffc379',edge=w===8?'#8458a5':wine;
    return front?
      many(11,j=>g(j*80,551-Math.sin(j*.314)*16,1,C(0,0,7,'#ffc450',edge,3.8)+
        (w===8?star(0,0,.75,cream):'')))+
      pair(i=>g(i<0?48:753,502,1,
        R(-19,-91,38,172,11,grad('#eb9355','#84413d'),edge,5)+
        R(-21,-98,42,19,8,yellow,edge,4)+L('M-20-70H20M-21-60H20',cream,5))):
      P('M-10 456Q401 398 810 456V564Q398 522-10 564Z',grad(a,'#cc7650','#97444f'),edge,5)+
      many(13,j=>g(j*67,509-Math.sin(j*.26)*27,1,L('M0 26L'+n((6-j)*1.8)+' -45',edge,4)))+
      L('M-6 537Q402 501 806 537',a,9);
  }
  function skiff(x,y,k,r,c='#fa6558'){
    return stamp('skiff'+c,()=>
      E(0,4,68,6,'#23658d60')+
      L('M-5-4V-117','#873a4a',5)+
      P('M-13-105L-60-26L-13-23Z',grad(snow,'#ffb986'),wine,2.4)+
      P('M1-105Q62-74 55-32L2-26Z',c,wine,2.8)+
      L('M13-90Q26-71 28-37',cream,6)+
      P('M-78-22L67-26Q55-2 30 1L-50 1Z','#863b4b')+
      L('M-63-16L48-18',cream,4)+
      P('M-5-116L-38-114L-6-94Z',yellow),x,y,k,r);
  }
  function lighthouse(x,y,k,night,r=0){
    return g(x,y,k,
      (night?P('M-26-143L-537-247L-502-56L-19-122Z',ramp([['#ffec9e',0,.1],['#ffef9f',1,.67]],'h')):'')+
      P('M-48 38L-28-114L28-114L50 40Z',grad('#fffbc6','#ffdbb0'),'#733d54',4)+
      P('M-36-65L-30-102L35-79L41-38ZM-45-5L-40-42L44-13L49 22Z','#ef534f')+
      R(-29,-151,58,50,5,'#fff9ad',wine,5)+
      P('M-44-146L-3-185L44-148Z','#ce3e56',wine,5)+
      R(-44,-104,87,14,4,'#486687',wine,3)+
      L('M-1-145V-108',wine,4)+
      C(-3,-186,7,yellow)+windowPane(-5,-41,.67)+
      bloom(0,-123,91,'#fff98c',.69)+
      P('M-95 61L-70 27L-30 37L24 15L86 39L113 59Z','#3c5a79'),r);
  }
  function cottage(x,y,k,c,roof,flipSide=false){
    return stamp('villa'+c+roof,()=>
      P('M-57 52V-58L-19-98L23-66L60-58V50Z',grad(c,'#f1a470'),wine,3.2)+
      P('M19-50L60-66V50L20 50Z','#8a385747')+
      R(26,-112,17,58,4,'#ffa357',wine,3.2)+
      P('M-72-49L-20-121L33-117L76-64L25-45L-20-88L-49-43Z',grad(roof,'#983854'),wine,4)+
      L('M-10-113L33-56L59-65M-63-54L-24-108','#ffc276',3.3)+
      windowPane(-17,-31,.87)+windowPane(42,-28,.7)+
      R(-39,2,42,54,13,'#665680',wine,3)+
      C(-6,31,4.7,yellow)+R(-68,47,137,10,5,'#d26546',wine,3),x,y,flipSide?-k:k,0,k);
  }
  function quay(t,w,i,level){
    const a=airLight[t],night=t===3;
    let art=P('M-3 285Q24 251 147 272Q247 294 278 311Q415 326 569 259Q789 204 814 282V359H-4Z',a[4])+
      many(7,j=>evergreen(roll(501,813),301,roll(22,74)/100,t))+
      many(8,j=>cottage(j*117-13,level-48+roll(-22,8),roll(54,89)/100,
        j%2===0?'#ffe497':'#ffe6c0',j%3===0?'#fc7954':j%3===1?'#bc4678':'#445b91',j%2===0));
    art+=waves(t,level)+lighthouse(w===5&&i===9?180:672,level-45,1.33,night||t===4,-4)+
      skiff(175,level+37,.76,-5,'#e8446e')+skiff(525,level+20,.5,9,'#dd753c');
    return art;
  }
  function woodDeck(y,night=false){
    const dark=night?'#4f2e50':'#813e47';
    let art=R(0,y,800,612-y,0,grad(night?'#986071':'#ffb464',night?'#592e4e':'#bf6848'))+
      L('M-3 '+y+'h808',dark,6)+
      many(7,j=>g(j*121,y,1,P('M9 5Q41 47 16 148Q36 48 9 5M63 15Q105 64 79 99Q62 116 84 179Q51 113 71 96Q94 68 63 15','#ffdc957d')+
        L('M-1 5H119M29 5Q60 69 36 127','#fff1a57c',2.4),(3-j)*7));
    art+=many(7,j=>g(121*j,y,1,
      L('M0 0L'+(j-3)*34+' 210M8 3L'+((j-3)*34+8)+' 210',dark+'a3',3.2)+
      C(19,14,4,dark)+C(79,15,4,dark)))+
      many(17,j=>g(roll(16,785),roll(y+15,595),roll(28,78)/100,
        L('M0-15Q-14-3 0 15M8-21Q15-9 13 14',dark+'82',3)+
        E(5,0,3,7,dark+'88'),roll(-18,20)));
    return art;
  }
  function buoy(x,y,k,r){
    return g(x,y,k,
      C(0,0,52,'none',wine,32)+C(0,0,52,'none',cream,25)+
      many(4,i=>g(0,0,1,L('M-17-48Q0-54 17-48','#e34549',25).replace('<path','<path style="stroke-linecap:butt"'),i*90))+
      L('M-46-10Q-39-34-20-40',snow,5.6),r);
  }
  function post(x,y,k){
    return g(x,y,k,
      R(-24,-112,48,130,6,grad('#c56f55','#77374a'),wine,4)+
      E(0,-109,24,9,'#fcbf78',wine,3.5)+E(0,-109,12,4,'none','#bb6442',2.4)+
      many(3,i=>R(-29,i*11-82,58,12,6,'#ffe68b','#81443f',3.1))+
      L('M-11-31V-4M2-38V-22','#fb9159',3.3));
  }
  function portRope(){
    return L('M-9 480Q98 623 283 565M588 585Q763 592 804 466',wine,17)+
      L('M-9 480Q98 623 283 565M588 585Q763 592 804 466','#ffcb6b',11)+
      post(47,592,1.34)+post(751,598,1.04)+buoy(121,571,.91,-14);
  }
  function vessel(t,w,i,fore=false){
    const rel=w===8, skin=rel?'#5e3a9d':w===4?'#138b92':'#c23b49',a=airLight[t],side=w===5&&i===17;
    if(!fore)return g(0,0,1,
      L('M168 482L140 35','#7b3644',16)+L('M163 472L136 40','#ffaf62',6)+
      P('M157 66Q447 23 669 143Q617 210 677 316Q359 261 172 348Z',diag('#fffcd1','#ffda86','#efa362'),wine,5)+
      P('M164 81Q386 37 649 149L629 162Q401 72 172 111ZM174 314Q419 226 660 289L660 305Q398 249 174 336Z',skin)+
      P('M133 120Q11 203 18 347L142 373Z',grad('#ffe58e',skin),wine,5)+
      P('M141 32L50 21L73 46L46 69L141 64Z',skin,wine,4)+star(109,44,.68,cream)+
      L('M130 94L41 460M146 39Q407 34 675 119L751 421',wine,4.3)+
      (rel?g(513,166,1,star(0,0,2.12,'#8e5acc',10)+star(0,0,1.33,yellow)):''),side?-1:0);
    return P('M26 351Q327 464 761 343Q728 492 598 532L186 546Q86 510 26 351Z',grad('#fb9151',skin,'#582c57'),wine,6)+
      P('M26 347Q343 439 760 331L751 374Q313 493 45 390Z',grad('#ffed9f','#ffaa4f'),wine,4.3)+
      many(5,j=>g(151+j*118,447+Math.sin(j*.84)*37-j*6,1,
        C(0,0,26,yellow,wine,4)+C(0,0,19,'#295182',wine,3)+L('M-12 0l11-12M-6 8L4-3','#a9f6f7',4)))+
      buoy(658,417,.81,-7)+surf(t,w,i);
  }
  function street(t,w,i){
    const night=t===3,tiles=w===4&&[3,8,11,17].includes(i);
    const a=airLight[t];
    let art=many(6,j=>cottage(j*160+roll(-27,13),326+roll(-25,29),roll(104,163)/100,choose(['#ffdb8d','#fcbb9b','#faedbd']),choose(['#e35853','#805a99','#e36449']),j%2===1));
    if(!tiles)art+=cottage(32,344,2.06,'#ffebae','#cb4d54',true)+cottage(735,366,2.28,'#ff9b72','#426d8a')+
      R(0,405,800,201,0,grad(night?'#a5768a':'#ffe69a',night?'#57365e':'#de7756'))+
      many(37,j=>g(j%9*103+roll(-37,14),431+Math.floor(j/9)*48,1,
        R(-37,-14,roll(62,95),roll(24,37),14,j%2?'#88426242':'#fff3bb63')));
    else art+=P('M-9 328Q340 406 822 359V607H-9Z',grad('#a32e55','#603055'))+
      many(4,j=>many(9,l=>stamp('tile'+(j+l)%3,()=>
        P('M-49-8Q3-29 49-8L66 48Q26 86-47 63Z',grad(['#fa9353','#e45351','#fea366'][(j+l)%3],'#a1355b'),wine,4)+
        L('M-37 0L-33 42Q-28 55-9 57','#ffac6a',5),
        (l-1)*121+63*(j%2),368+68*j,1.14,4)));
    return art;
  }
  function slipper(x,y,k,r,color='#e85262'){
    return stamp('shoe'+color,()=>
      P('M-87-15Q-85-39-56-25Q-26 1-13-15C-1-60 61-59 83-21Q107 22 59 32L-55 33Q-100 31-87-15',grad('#ffb183',color,'#b12957'),wine,4.2)+
      P('M-81-12Q-71-26-59-22Q-33-9-26-13Q-18-8-17-1Q-42 2-81-12Z','#6e2750')+
      P('M-14-17Q-1-59 42-49Q9-35 5 1Z',cream,wine,3)+
      P('M-86 9Q-25 20 85 10Q89 35 33 37L-58 36Q-82 31-86 9Z','#ffcb58',wine,3.8)+
      L('M-70 20Q-11 30 68 19',cream,3).replace('<path','<path stroke-dasharray="6 8"')+
      flower(9,-32,.63,-8,'#fff6b8')+star(54,-14,.76,yellow,-8),x,y,k,r);
  }
  function starDoor(x,y,k,r,c='#146d7a'){
    return g(x,y,k,
      P('M-42 67V-25C-42-92 42-92 42-25V67Z',diag('#6acdcb',c,'#33446c'),'#72384f',5)+
      L('M-27-50V56M-11-63V58M6-64V57M22-54V55','#1a446493',2.4)+
      C(0,-29,24,'#312c62','#e99345',4)+star(1,-30,1,cream,-4)+
      R(-29,7,17,28,5,'#ffb847','#804349',3)+C(-21,20,5,cream)+
      R(-54,56,110,14,4,'#ffb156',wine,4),r);
  }
  function slipperInn(x,y,k,r=0,night=false){
    const gold=grad('#fff097','#ffda4e','#f59c3e'),roof=grad('#ff8c56','#e03553','#9f3157');
    return g(x,y,k,
      clouds(132,-226,.32,'#fff8c5','#f39998')+clouds(150,-249,.41,'#fff8c5','#e8a4ab')+
      R(81,-216,53,123,8,'#e65d4f',wine,5)+
      R(72,-220,73,24,7,'#ff9964',wine,5)+
      L('M94-201L87-135','#ffbb67',5)+
      pair(i=>g(73*i,121,1,
        R(-28,-20,51,60,8,'#ffed91',wine,4)+L('M-25 5H19M-26 21H19',red,9),i*-6))+
      slipper(-75,163,.91,-7)+slipper(87,158,.95,6,'#ed4e67')+
      P('M-154-62L-101-163L-15-155L129-91L142 105Q48 141-146 107Z',gold,wine,5)+
      P('M95-70L154-93L140 107L92 116Z','#dc7846')+
      R(-153,84,301,25,11,'#eb7d49',wine,4.8)+
      L('M-138 94H122','#ffe070',4)+
      P('M-193-73Q-141-122-117-192Q-51-226 82-184Q128-126 180-82Q189-52 138-51L-173-48Z',roof,wine,5)+
      L('M-158-82Q-97-101-69-178M60-178Q75-130 133-80','#ffb466',8)+
      many(8,j=>g(-162+43*j,-66,1,P('M-21-9L20-10Q24 27 1 27Q-20 27-21-9Z',j%2?'#ef5a53':'#ffb161',wine,3.2)))+
      P('M-78-63V-142L-13-195L49-134L52-56Z',gold,wine,4.3)+
      P('M-98-131L-13-223L73-139L57-115L-14-183L-77-116Z',roof,wine,4.6)+
      C(-15,-121,34,night?'#ffe87f':'#4787aa',wine,4)+L('M-45-122H15M-14-151V-91',cream,5)+
      C(-13,-222,10,yellow,wine,3)+
      starDoor(-17,34,1.14,0)+
      windowPane(-105,10,1.59)+windowPane(86,12,1.58)+
      pair(i=>g(i*91-12,47,1,
        R(-34,-4,69,21,5,'#208681',wine,4)+many(4,j=>flower(j*17-24,-5,.39,roll(2,27),j%2?'#e34250':cream))))+
      P('M92-70Q100-144 154-121Q174-113 156-94Q143-81 127-96', 'none',wine,4)+
      L('M125-87L125-60M163-91L163-60',wine,3)+
      R(107,-65,81,56,13,'#945341',wine,5)+R(113,-59,68,43,9,'none','#ffc058',3)+
      slipper(147,-36,.34,4)+
      (night?bloom(-14,-126,104,'#ffd44e',.31)+bloom(-105,10,83,'#ffd44e',.38)+bloom(86,11,82,'#ffc554',.45):''),
      r);
  }
  function lantern(x,y,k,r=0,hang=false){
    return g(x,y,k,
      (hang?L('M0-42V-460','#613a48',4):'')+
      bloom(0,0,131,'#ffd456',.85)+
      C(0,-47,13,'none','#5d3350',5)+
      P('M-30-31H30L26 42H-24Z',grad('#ff9d34','#fff7a4','#f08439'),'#783a4c',4.4)+
      P('M-38-31L-8-52H8L38-31Z',grad('#ffbf48','#e4694a'),wine,4)+
      R(-34,29,69,14,5,'#c95338','#673346',4)+
      P('M0 25Q-23 23-8-1Q-5-7 0-19Q19 3 12 16Q8 25 0 25',snow)+
      L('M-21-19L-16 10M16-15L20-21',cream,3),r);
  }
  const vol=(x,y,k,c,r=0)=>stamp('book'+c,()=>
    R(-17,-104,34,104,5,c,'#582743',3)+R(-13,-92,26,8,2,'#ffc15a')+
    L('M-9-18H9M-9-9H9',cream,3)+star(0,-65,.49,cream),x,y,k,r);
  function stack(x,y,k,r=0){
    return g(x,y,k,many(5,j=>{
      return g(roll(-12,10),-20*j,1,R(-59,-12,126,24,6,
        ['#35a69d','#e1505d','#51449b','#518fc5','#ff8a40'][j],wine,3)+
        R(-42,-8,104,15,3,cream)+L('M-36 0H43','#eca665',2.3),roll(-5,5));
    }),r);
  }
  function library(x,y,k,keys=false){
    const shelfCol=['#ef664b','#fbba57','#4b98ac','#379589','#9d4e82'];
    return g(x,y,k,R(-148,-170,296,344,16,grad('#57314a','#8f4653'))+
      many(3,j=>g(0,-37+j*98,1,
        (keys?
          many(4,l=>g(-105+l*68,-55,.61,
            R(-43,-69,86,125,17,'#66304f','#dc894b',3)+C(0,-40,9,'#301d37',peach,3)+
            key(0,-4,.79,roll(-26,23)))) :
          many(8,l=>vol(-118+l*33,-7,roll(58,90)/100,choose(shelfCol),roll(-8,6))))+
        R(-150,-8,301,18,6,'#b76245',wine,3)+L('M-146-3H143','#ffa865',3.3)))+
      pair(i=>R(i*148-12,-177,27,353,9,'#8e4542','#5a2c46',4))+
      R(-171,-187,343,34,9,'#ba6447','#562743',4)+L('M-147-177H148','#ffbd5b',5));
  }
  function fire(x,y,k){
    return g(x,y,k,
      R(-159,-128,318,278,15,'#af5246','#653351',5)+
      many(4,j=>many(5,l=>R(-155+l*61,-104+j*57,59,54,10,(j+l)%2?'#d16d50':'#c76247','#984043',3)))+
      R(-174,-156,351,42,12,'#dc7949','#683750',4)+L('M-158-147H158','#ffd173',5)+
      P('M-113 135V-7C-109-134 110-136 112-7V135Z',grad('#412439','#722b49'),'#6a3545',8)+
      bloom(0,44,149,'#ffc143',.72)+
      P('M-45 100Q-94 23-48 12L-33 42Q-36-14-4-59Q9 11 31 17L52-9Q91 47 44 102Z',grad('#f96d30','#ffbd32','#e54b2b'))+
      P('M-23 97Q-56 59-21 25L-12 42L4-12Q59 88 17 102Z','#fff498')+
      pair(i=>g(i*11,103,1,R(-84,-10,167,29,8,'#994033',wine,4)+E(-74,4,11,13,peach,wine,3),i*13))+
      R(-151,131,300,29,9,'#cf6c4a',wine,5));
  }
  function roundWindow(x,y,k,t,moonlit=false){
    const a=airLight[t];
    return g(x,y,k,
      C(0,0,145,'#b75947','#683350',5)+C(0,0,129,grad(a[0],a[1],a[2]),'#75324c',5)+
      (moonlit?moon(-40,-31,.49):
        clouds(13,36,.48,a[3],a[2])+C(45,-38,30,t===3?'#fffac9':cream)+glint(-36,-49,.74,snow))+
      L('M-127 0H127M0-127V124','#74354d',14)+L('M-127-3H127M-3-127V124','#dc7742',6)+
      C(0,0,137,'none','#ffa354',4)+
      many(12,j=>g(0,0,1,C(0,136,4.8,cream,wine,2.4),30*j)));
  }
  function inside(t,w,i,spot,item){
    const night=t===3||t===4,hot=item==='tea'||item==='pillows'||item==='lantern';
    const wood=night?'#4d315a':'#ae5250',shadow=night?'#321f45':'#793748';
    let art=R(0,0,800,600,0,grad(...(night?['#221d47','#594069','#873753']:['#7f3946','#f6a05a','#ed7c52'])))+
      many(11,j=>many(5,h=>g(38+j*76,38+74*h,1,P('M0-26Q4-3 19 0Q4 4 0 26Q-4 3-19 0Q-4-4 0-26',hot?'#ffcd762c':'#ffc17b20')+C(0,0,4,'#ffe9924e'))))+
      many(12,j=>L('M'+(j*76)+' 0V430',shadow+'80',3.8)+L('M'+(j*76+7)+' 0V430',peach+'68',2.2))+
      L('M0 380H800',shadow,29)+L('M0 370H800','#f5874b',6.6)+
      pair(j=>g(j<0?0:800,0,-j,P('M0-14L332-5Q66 40 77 412H-14Z',wood,shadow,8)+
        L('M75 5Q64 56 41 83',peach,6),0,1));
    if(spot==='keys'){
      art+=library(123,195,1.1,w===1)+library(664,199,1.08,w===1)+
        (hot?fire(390,249,.93):roundWindow(399,148,.84,t));
    }else if(spot==='door'){
      art+=P('M137 422V194C137-73 649-121 659 181V441Z',grad('#c27551','#533458'),shadow,24)+
        starDoor(394,240,3.36,0,night?'#4a3977':'#177877')+
        lantern(106,145,1.1,-7,true)+lantern(689,128,1.43,4,true);
    }else{
      const study=w===2||w===8||item==='books'||item==='chart';
      art+=roundWindow(item==='moon'?496:i%2?174:611,item==='moon'?150:161,item==='moon'?1:.94,t,item==='moon')+
        (study?library(i%2?642:169,196,1.06,false):
          hot?fire(i%2?610:196,243,.99):library(i%2?642:169,196,1.01,w===1));
      if(item!=='lantern')art+=lantern(i%2?382:420,105,1.15,i%2?7:-8,true);
    }
    art+=woodDeck(395,night)+E(388,499,359,78,grad('#e26869','#a73c5b'),shadow,6)+
      E(388,499,340,66,'none','#ffcb74',6)+
      E(388,499,296,49,'none','#ff9f64',5).replace('<ellipse','<ellipse stroke-dasharray="18 10"')+
      (hot?bloom(406,425,441,'#ffa035',.29,226):'');
    if(spot!=='door'&&spot!=='keys'){
      art+=pair(i=>g(i<0?0:800,0,-i,
        P('M-23-4H138Q91 136 23 203L63 403Q41 428-27 430Z',grad('#e85f56','#af3356','#602850'),shadow,4)+
        L('M92-19Q58 105 13 183M20 237Q44 361 27 416','#ff9273',5.5)+
        R(-14,190,61,23,10,yellow,wine,3.5)+C(37,200,11,cream,wine,3),0,1));
    }
    return art;
  }
  function wheel(x,y,k,r=0,hue='#bf3754'){
    return stamp('wheel'+hue,()=>
      C(0,0,49,'#263653','#342343',4)+C(0,0,42,'#54314d',hue,8)+
      many(8,i=>g(0,0,1,R(-4,-40,8,35,3,'#fdac4a'),45*i))+
      C(0,0,18,hue,'#742b46',4)+C(0,0,9,'#ffb651')+C(-3,-3,3.8,cream)+
      L('M-42-16Q-35-36-14-42','#9ab5d3',4),x,y,k,r);
  }
  function parcel(x,y,k,r=0){
    return stamp('parcel',()=>
      P('M-56-27L-21-46L58-39L71-13L66 48L42 61L-53 53Z',diag('#ffcd84','#e88941','#bc5140'),wine,3.5)+
      P('M-56-27L43-21V60L-52 54Z','#f3ac55',wine,3.2)+
      P('M-53-27L-19-46L66-39L44-21Z','#ffde87',wine,3.4)+
      L('M-53 7L42 14L67 0M-7 54V-24L27-41','#eb4144',11)+
      P('M10-33Q-31-59-36-47Q-29-24 13-34Q54-39 49-55Q28-62 10-33Z','none','#b1304b',6)+
      star(15,35,.77,cream,-9),x,y,k,r);
  }
  function locomotive(x,y,k,r=0,cold=false,steam=false,cargo=false){
    const steel='#213554',jade=grad('#73e6cd','#28a49e','#176184'),lacquer=grad('#ff8853','#df4352','#992b54'),pin='#ffbf4e';
    return g(x,y,k,
      (steam||cold?many(4,j=>clouds(-97+j*122,-250-j*28,.44+j*.1,'#fff7e2','#f8bbc9',roll(-12,10))):'')+
      R(239,-146,331,211,12,grad('#eb8a48','#b24b53'),steel,5)+
      R(218,-166,380,34,11,jade,steel,4)+
      L('M237-157H580M245-128H582',cream,3)+
      many(13,j=>C(252+24*j,-141,3.4,pin,steel,1.2))+
      many(3,j=>g(304+81*j,-68,1,R(-31,-49,66,79,9,'#698cbc',steel,5)+
        R(-25,-43,54,67,6,grad('#fffbc9','#ffb74e'))+L('M1-39V20M-25-10H29',steel,4)))+
      L('M246 4H583M261 25H570',pin,6)+
      wheel(307,60,.75)+wheel(458,60,.75)+
      R(-215,7,467,52,10,steel,'#31223b',5)+
      R(44,-178,197,208,15,lacquer,steel,6)+
      R(70,-156,144,127,13,grad('#fff0ad','#eba34c'),steel,5)+
      R(77,-149,130,113,10,grad('#5b6d99','#35547e'),steel,4)+
      (cargo?parcel(127,-80,.68,5)+parcel(196,-78,.53,-4):L('M143-145V-37M80-130H206',pin,8)+L('M93-90L121-121M154-60L194-110','#a4ddee',7))+
      P('M22-171Q30-207 146-209Q246-208 265-169Q270-151 244-157Q135-183 37-155Q18-153 22-171Z',jade,steel,6)+
      L('M47-182Q118-207 230-184','#b8fff0',6)+
      (cold?P('M21-182Q35-229 131-225Q242-230 266-184Q240-185 238-175Q192-193 172-186Q134-210 97-191Q63-202 21-182',snow):'')+
      P('M-177-94L-189-176H-114L-123-95Z',lacquer,steel,5)+
      R(-201,-199,99,36,13,grad('#ffdf84','#e79233'),steel,5)+
      R(-186,-153,67,14,7,steel)+
      R(-72,-148,65,57,22,diag('#ffe18a','#de6b2e'),steel,5)+
      R(-20,-123,43,41,20,pin,steel,4)+
      R(-189,-111,280,130,32,jade,steel,6)+
      many(3,j=>R(-81+j*68,-111,15,131,5,grad('#ffdc71','#ed8c46'),steel,3.7))+
      L('M-102-88H61','#9ef1cc',6.3)+
      E(-166,-46,58,74,lacquer,steel,7)+
      E(-171,-47,43,57,steel,'#ffbe54',5)+
      star(-174,-48,1.58,pin,-5)+glint(-182,-58,.65,snow)+
      R(-243,2,494,28,8,lacquer,steel,5)+
      L('M-221 12H235',pin,6.6)+
      P('M-215 31L-250 83H-164L-157 34Z',jade,steel,5)+
      L('M-213 45L-231 75M-192 45L-210 75M-174 45L-189 75',pin,4.4)+
      R(-233,-84,31,53,4,pin,steel,4)+
      E(-235,-56,14,23,'#fff7a1',steel,4)+bloom(-237,-57,92,'#ffec82',.77)+
      wheel(-126,62,.76)+wheel(-31,56,.91)+wheel(89,45,1.2)+wheel(196,56,.93)+
      L('M-130 54L-31 45L108 38L200 50',steel,17)+
      L('M-130 54L-31 45L108 38L200 50','#f8a95a',10)+
      (steam?clouds(-168,-214,.31,'#fffced','#ffc7bd',9):''),r);
  }
  function railway(t,i,item){
    const a=airLight[t],snowcap=item==='snow',station=i===16||i===9||i===10;
    const train={
      0:[494,330,.99,-2],1:[681,212,.61,-3],3:[627,296,1.73,2],
      6:[551,330,.88,-4],9:[664,264,.56,-4],10:[244,330,1.01,0],
      13:[569,368,.89,-5],14:[596,292,1.36,-1],16:[683,299,.78,-2],
      17:[553,304,.94,-4]
    }[i];
    const y=train[1]+101*train[2];
    let art=hills(t,true)+many(10,j=>evergreen(roll(-33,854),roll(236,351),roll(31,107)/100,t,snowcap));
    if(station)art+=R(143,232,221,Math.max(14,y-215),6,'#a85e4f',wine,4)+
      many(4,j=>windowPane(168+j*56,Math.min(285,y-46),1.04))+
      R(128,240,252,31,9,'#803547',wine,4)+cottage(254,202,1.69,'#ffe3ac','#ac4156')+
      R(157,214,106,82,5,'#ffb367')+windowPane(210,247,1.84)+
      R(155,284,196,19,4,'#793340')+
      R(-30,56,907,33,13,'#6f3a5a',wine,4)+
      R(162,78,33,343,9,'#853b4c',wine,3.2)+
      lantern(48,137,.78,0,true)+lantern(691,151,.94,0,true);
    art+=g(0,y-train[0]*Math.tan(train[3]*Math.PI/180),1,P('M-15-6H844V392H-32Z',grad(snowcap?'#e1f4ff':a[6],a[8],a[9]))+
      many(12,j=>g(j*74,0,1,
        P('M-20 1H17L-8 71L-48 70Z','#934346','#583047',4)+L('M-19 18L-29 49','#e88957',3.3)))+
      R(-12,-6,840,13,4,'#a2b3c4','#233552',4)+R(-15,40,860,14,4,'#7982a0','#233552',4),
      train[3])+
      locomotive(...train,snowcap,item==='steam',i===10);
    if(i===9)art+=g(529,384,1,R(-10,-67,22,219,8,'#aa6549',wine,4)+
      P('M-31-72H82L129-42L80-7H-32Z',grad('#ffcf82','#e6864b'),wine,4)+star(27,-42,1.13,cream));
    return art;
  }
  // Page objects. Large items are given their own silhouette and foreground
  // masks. A ship's gunwale, nest, kettle or basket can obscure the actors.
  function basket(x,y,k,r=0,fruit=true){
    return g(x,y,k,
      (fruit?L('M-87-21C-62-222 79-188 92-17',wine,20)+L('M-87-21C-62-222 79-188 92-17','#e99046',11):'')+
      E(0,-17,114,42,'#712e42')+
      (fruit?leaf(-69,-47,1.52,-84)+apple(-55,-62,1.32,-16)+apple(45,-62,1.2,15)+apple(11,-92,1.22,-11)+apple(-13,-35,1.4,11)+leaf(62,-55,1.34,26):'')+
      P('M-109-17Q-5-7 111-21L87 64Q7 95-83 66Z',grad('#ffdc71','#ef8d36','#be4f34'),wine,5)+
      many(8,j=>g(j*23-86,21,.93,L('M0-29Q-9 5 5 45','#af5139',6),-10+j*3))+
      L('M-93 9Q2 36 94 9M-81 41Q0 68 89 41','#ffd071',9)+
      L('M-110-17Q-11 0 106-19',wine,26)+L('M-110-17Q-11 0 106-19','#ffbb48',16)+
      flower(-47,-7,.89,3,'#fff7cd')+leaf(-39,-6,.76,51),r);
  }
  function tea(x,y,k,r=0){
    return g(x,y,k,
      E(3,44,138,26,'#65374340')+
      L('M18-44C118-76 98 43 23 19',wine,24)+L('M18-44C118-76 98 43 23 19','#f9af50',15)+
      P('M-39 16Q-88 18-96-41L-128-74L-80-64Q-58-25-47-52Z','#f4ac52',wine,4)+
      E(-6,-5,67,55,diag('#fff4ab','#ffb54f','#f35f4f'),wine,4)+
      P('M-54-41Q-2-99 39-41Z','#2ca38c',wine,4)+C(-10,-72,9,'#fe6a52',wine,3.8)+
      L('M-54-39H39',wine,4)+flower(-14,-3,.97,0,'#fff7da')+
      L('M-114-90C-177-137-58-134-113-191M-82-87C-104-107-55-112-72-139','#fff3c9ac',7)+
      pair(i=>g(103*i,30,.97,
        C(i*21,-6,16,'none',wine,9)+C(i*21,-6,16,'none',cream,5)+
        P('M-34-18H32Q29 19 5 21H-11Q-29 17-34-18Z','#61ceb9',wine,4)+
        E(0,-17,33,8,'#844332',cream,4)+L('M-22 0H19',cream,4)+
        E(0,20,45,5,'#ffb643',wine,2.4))),r);
  }
  function baubleBook(x,y,k,r=0){
    return g(x,y,k,
      P('M0-41L-108-65L-112 47L0 71L112 47L110-65Z','#dd3850',wine,5)+
      P('M-101-58Q-39-69 1-36Q46-66 100-58L101 33Q59 35 0 57Q-51 31-99 35Z',grad(snow,'#ffcb7a'),wine,3.3)+
      L('M1-36V55','#da9464',3.3)+
      pair(i=>g(i*51,-3,i,L('M-34-24L31-36M-34-13L30-22M-34 20L30 10M-34 31L8 22','#bb7452',4),0,1))+
      star(-49,-1,.91,'#f28a36')+leaf(31,5,.79,10,'#34ab77'),r);
  }
  function bound(x,y,k,r=0){
    return g(x,y,k,
      R(-87,-56,166,118,15,diag('#f7aa53','#b14a33'),wine,5.4)+
      R(-50,-76,94,34,11,'none',wine,9)+
      R(-90,-51,173,63,12,'#ffc166',wine,4)+
      pair(i=>R(i*54-9,-57,19,119,4,'#a13e39',wine,4)+R(i*54-18,0,36,26,6,yellow,wine,3)+C(i*54,13,5,wine))+
      star(0,-20,1,yellow,-6)+glint(-5,-28,.57),r);
  }
  function fish(x,y,k,r){
    return g(x,y,k,
      P('M-65-5Q-133-79-144-28L-128 8L-133 51Q-108 63-64 8Z',grad('#ffc560','#ff7760','#cd426b'),wine,4.2)+
      P('M-61-29Q-65-101 18-41ZM-43 26Q-35 93 25 39Z','#ffba43',wine,4)+
      P('M-79 2Q-8-98 104-9Q74 67-36 37Z',diag('#98e9d8','#31afc4','#4278c2'),'#383860',4.4)+
      P('M35-43Q82-37 104-9Q64 41 22 42Q-3-7 35-43Z',grad('#fffbc9','#ffb461'),wine,3.5)+
      iris(56,-10,.54)+L('M72 2Q80 13 89 3M85-2L133-23M88 7L139 19',wine,3.3)+
      many(3,j=>g(-43+j*18,0,1,L('M0-14Q-14-2 0 12','#ffdd67',4)))+
      P('M-117-25Q-178-62-187-15Q-172-24-164-15Q-164-31-117-25',red)+
      L('M-127 19Q-154 76-213 37','#ff9e50',7),r);
  }
  function bird(x,y,k,r,c='#57c8d9'){
    return stamp('bird'+c,()=>
      P('M-35-9Q3-20 1-56Q38-83 35-13L55 7Q41 38-19 29L-71 39L-46 6Z',diag(cream,c),ink,4)+
      P('M4 13Q-32 19-64-31Q-30-46 9-6Z',c,ink,3.2)+
      P('M30-34Q60-25 62-18L31-13Z',yellow,wine,3)+iris(17,-34,.48)+cheek(5,-16,.6),x,y,k,r);
  }
  function sapling(x,y,k,r=0){
    return g(x,y,k,
      bloom(0,-46,103,'#ffef7a',.6)+
      P('M-75 0Q-25-52 23-25Q53-34 75-1Z','#9a4f3d',wine,4.4)+
      dots('#ffd073',[[-37,-10,5],[-25,-15,3],[22,-14,4],[32,-10,3]])+
      L('M0-24Q-20-94 15-141','#176864',8)+
      leaf(-4,-78,2.03,-107,'#2a9858')+leaf(-1,-98,1.87,14,'#5abe4b')+
      leaf(12,-132,1.12,-67,'#a7d943')+sparks(47,-179,1.13),r);
  }
  function broom(x,y,k,r=0){
    return g(x,y,k,
      R(-7,-138,15,210,7,diag('#ffc16a','#db7943'),wine,4)+
      P('M-14 40Q-35 113-63 146Q-35 166 53 157Q68 161 51 142Q29 113 19 43Z',grad('#fff3a6','#ffb741','#c67338'),wine,4)+
      L('M-12 73L-38 144M0 74L-10 153M11 70L27 151','#a14b3e',4)+
      R(-22,31,45,34,6,red,wine,3)+L('M-15 44H14',yellow,4),r);
  }
  function compass(x,y,k,r=0){
    return g(x,y,k,
      C(0,-93,22,'none',wine,11)+C(0,-93,22,'none',yellow,6)+
      C(0,0,84,diag('#fff5b0','#ffb440','#a24a3b'),wine,5)+C(0,0,68,'#213566',wine,4)+
      C(0,0,55,'none','#32618c',3)+
      many(16,j=>g(0,0,1,L('M0-61L0-'+(j%4===0?47:55),cream,4),j*22.5))+
      P('M0-63L16-13L55 0L12 12L0 68L-11 13L-52 0L-14-11Z','#85dfde')+
      g(0,0,1,P('M0-73L13 0L-17 0Z',red,wine,2)+P('M13 0L0 70L-16 0Z',cream),31)+
      C(0,0,11,yellow,wine,3)+glint(-50,-57,.93,snow),r);
  }
  function scales(x,y,k,r=0){
    return g(x,y,k,
      R(-14,-128,29,219,8,'#ffd456',wine,5)+
      R(-66,63,135,25,11,'#ff9343',wine,4)+
      g(0,-118,1,R(-126,-12,251,26,9,'#79d7c6',wine,4.5)+
        pair(i=>g(i*111,0,1,
          L('M-54 119L0 0L55 119',wine,4)+
          (i<0?apple(-20,99,.75,12)+apple(17,99,.96,-9):parcel(-3,87,.53))+
          P('M-66 116H67Q57 157 3 157Q-50 157-66 116Z',grad('#ffcd56','#ee7348'),wine,4.3)+
          C(0,0,7,'#ffbe48',wine,3)),6),-6)+
      C(0,-118,16,'#ffe355',wine,4)+star(0,-155,1.08,yellow),r);
  }
  function cart(x,y,k,r=0,loaded=false){
    return g(x,y,k,
      L('M-83 29L-239-72',wine,20)+L('M-83 29L-239-72','#d78351',11)+
      (loaded?parcel(69,-93,1.06,5)+parcel(-56,-90,1.21,-6)+parcel(-15,-184,.83,6):'')+
      P('M-163-62H167L129 55H-130Z',grad('#ffc16d','#cb5839'),wine,6)+
      L('M-142-20H144M-132 16H137','#a3513f',5)+
      pair(i=>R(i*103-10,-69,20,113,7,'#379696',wine,4))+
      star(0,-8,1.21,cream)+pair(i=>wheel(i*96,61,1.13)),r);
  }
  function pillow(x,y,k,r,c='#da5476'){
    return g(x,y,k,P('M-130-64Q-103-78-90-58Q13-88 99-59Q110-83 134-62L124-36Q144 6 120 38Q141 63 107 65L79 48Q37 68-96 52Q-124 78-136 56L-126 31Q-141-3-123-34Z',grad('#f79b87',c,'#87385f'),wine,4)+
      L('M-113-46Q-14-77 108-44M-116 32Q-35 55 95 36',cream,4.4).replace('<path','<path stroke-dasharray="8 10"')+
      star(70,-7,1.4,'#ffb761',18)+star(-62,7,.82,'#ffc973',-10),r);
  }
  function nest(x,y,k){
    return g(x,y,k,
      P('M-167-41Q6-19 175-40Q128 87-12 62Q-151 58-167-41Z',grad('#ebaa57','#7e4145'),wine,5.3)+
      many(7,j=>g(roll(-18,20),j*10-48,.95-j*.04,
        L('M-195-18Q-70 54 192-6',j%3===0?'#693643':j%2?'#f0aa53':'#f3c379',8.4),roll(-9,9)))+
      leaf(-155,-11,1.2,-138)+leaf(127,-7,1.38,15)+flower(101,6,.86,0,cream));
  }
  function keyFlight(x,y,k,r){
    return g(x,y,k,bloom(0,0,180,'#fff692',.74)+
      pair(i=>g(i*16,-9,i,P('M0 5Q17-33 86-52Q91-34 72-21Q92-15 62 2Q70 19 35 26Q-8 27 0 5Z',grad('#fffdf3','#ffbbbd'),'#8e4764',3.1)+
        L('M16 4L72-20M19 11L60 2','#bf6384',3.2),0,1))+
      key(0,0,1.13)+sparks(73,35,.68,snow),r);
  }
  function comet(x,y,k,r){
    return g(x,y,k,
      P('M-20 17Q127-93 579-54Q165-49 14 62Z',ramp([['#ffb260',0,.95],['#ffc593',1,0]],'h'))+
      L('M7-10Q222-116 544-63M-3 31Q159-53 367-42','#ffd289',4)+
      bloom(0,0,134,'#ffe795')+star(0,0,2.96,'#e98049',-13)+star(0,-2,2.63,'#fff583',-13)+
      many(9,j=>glint(j*47+26,roll(-87,-46),roll(36,76)/100,cream)),r);
  }
  function stream(t,w,i,front=false){
    const c=w===0&&i===1?'#87faef':'#8de6ff';
    const tracks=['M-10 246C84-120 365 103 467 101S722 17 850 57',
      'M-12 51C171 140 74 357 417 262S606 354 840 144',
      'M-18 84C234 29 203 161 474 130S729 51 804 208',
      'M-10 316C229 24 600 226 720 71Q733 59 836 75',
      'M-28 139C194 458 430-69 831 88'];
    const d=front?['M-18 496Q214 622 435 518T828 477','M-12 512Q73 413 301 529C411 590 671 579 815 334'][i%2]:
      tracks[(w+i)%tracks.length];
    return L(d,c+'4a',front?32:48)+L(d,c,front?10:17)+L(d,'#f2ffea',front?3.5:5.7)+
      g(0,front?21:29,1,L(d,'#d7f976',3.6).replace('<path','<path stroke-dasharray="1 13"'));
  }
  function flags(){
    return L('M-5 8Q382 132 807 6',wine,5)+many(15,j=>{
      const x=j*56+8,y=8+x*.31-x*x*.00039;
      return g(x,y,.92,P('M-23 0H23L5 55Z',choose(['#ff6957','#ffd746','#2fae9c','#de4779','#825cc9']),wine,2.7)+
        (j%3===0?star(2,17,.47,cream):j%3===1?C(0,16,6.6,cream):L('M-10 15H12',cream,5)),17-j*2.35);
    });
  }
  function glowBugs(t,k=1){
    return many(17,j=>g(roll(26,774),roll(41,514),k*roll(26,85)/100,
      bloom(0,0,43,'#ffed68',.87)+E(0,0,5,7,snow)+pair(i=>g(i*7,-7,1,E(0,0,4,8,'#e0fff1c9'),i*42))));
  }
  function weather(t,item){
    if(item==='snow')return many(76,j=>{
      const x=roll(4,797),y=roll(5,590),r=roll(15,100)/100;
      return j%8===0?stamp('flake',()=>many(6,l=>g(0,0,1,L('M0 0V-24M-6-20L0-14L6-20',snow,2.8),l*60)),x,y,r,roll(-20,20)):C(x,y,r*4.9,snow);
    });
    if(item==='rain')return many(55,j=>g(roll(-5,828),roll(2,523),roll(45,115)/100,
      L('M9-21L-9 15',j%2?'#d9f9ff96':'#eee6fd90',3.6)+C(-12,23,2,cream+'aa')));
    if(item==='breeze')return many(3,j=>g(j%2===0?122:651,j*139+141,roll(58,143)/100,
      L('M-130 21C-92-51 34-6 92-42C124-63 87-84 72-57Q62-18 133-34M-119 34Q-85 5-18 1',cream+'a9',3.7),roll(-20,9)));
    return '';
  }
  // Each spread has a scene key (100 * book + page, both zero-based).
  // Set, blocking, props and occlusion are intentionally separate: e.g. a
  // crew can stand behind the rail, and a cat can peek out of a basket.
  function set(board,w,i,s){
    const {spot,time:t,prop:item}=board;
    if(['keys','hall','door'].includes(spot))return inside(t,w,i,spot,item);
    let art=sky(t,w,i,item);
    switch(spot){
      case 'ridge':return art+hills(t,true)+ridges(t,w,i);
      case 'sky':return art+skyShelf(t,w,i,item);
      case 'forest':return art+woods(t,item==='leaves');
      case 'tree':return art+woods(t)+houseTree(t,item==='snow');
      case 'falls':return art+falls(t,w,i,item==='bridge');
      case 'rail':return art+railway(t,i,item);
      case 'sea':
        if(s===10)art+=hills(2,true);
        else if(s===517||s===800)art+=lighthouse(702,304,1.43,true,-2);
        art+=waves(t,s===10?335:314);
        if(s===512)art+=woodDeck(408);
        if(item==='boat')art+=vessel(t,w,i);
        else if(s!==10)art+=skiff(i%2?583:122,350,.73,-4);
        return art;
      case 'harbor':return art+quay(t,w,i,311)+woodDeck(424,t===3);
      case 'town':return art+street(t,w,i);
    }
    art+=hills(t);
    if(spot==='inn'){
      const inn={
        101:[506,238,1.15,3],102:[394,249,1.01,-4],106:[407,171,.72,2],
        110:[259,236,1.12,-4],112:[431,242,1.18,7],116:[536,239,1.08,3],
        615:[562,222,1.21,-4],712:[490,210,1.25,-4],817:[411,269,1.03,0]
      }[s];
      art+=meadow(t,item)+E(inn[0],inn[1]+inn[2]*191,inn[2]*179,inn[2]*26,'#391e593e')+
        slipperInn(...inn,t>2);
      if(s===110)art+=woodDeck(492,true)+post(759,562,1.06);
    }else if(spot==='academy'){
      const coords={200:[605,277,.74],204:[474,217,.81],210:[156,242,.85],
        213:[401,237,.89],215:[600,340,1.14],217:[155,290,.84],508:[410,304,1.32],514:[200,391,1.54]}[s];
      art+=academy(...coords);
      if(s===508||s===514)art+=woodDeck(451);
      else art+=meadow(t,item);
    }else{
      art+=meadow(t,item);
      if(spot==='garden')art+=garden(t,w,i);
      if(spot==='orchard'){
        if(s===611||s===606)art+=cottage(168,313,.84,'#fff6b8','#d45147');
        art+=canopy(t,true);
      }
    }
    return art;
  }
  function scenery(board,w,i,s){
    const {spot,time:t,prop:item}=board;
    let art=weather(t,item);
    if(item==='portal'){
      art+=portal(...({
        15:[405,259,.75],100:[386,278,.94],105:[348,256,.84],
        114:[387,271,.93],309:[524,276,.62]
      }[s]));
    }else if(item==='bridge')art+=footbridge(t,w);
    else if(item==='comet')art+=s===3?comet(452,117,.99,-7):s===406?comet(605,137,.7,-3):comet(265,169,1.05,-11);
    else if(item==='stream')art+=stream(t,w,i);
    else if(item==='flags')art+=flags();
    else if(item==='moon'&&spot==='town')art+=moon(158,131,.91);
    else if(item==='pillows'&&spot!=='sky')art+=pillow(260,380,1.39,-11)+pillow(576,406,1.27,6,'#6457b1');
    else if(item==='motes')art+=glowBugs(t);
    else if(item==='wingkey')art+=keyFlight(...({
      108:[464,134,1.24,21],212:[392,133,1.36,26],810:[541,225,1.53,16]
    }[s]));
    else if(item==='feathers')art+=feath(121,205,.99,-35)+feath(700,300,1.07,36,'#ffb39e')+feath(117,388,.66,31);
    else if(item==='butterflies')art+=butterfly(171,94,.96,-17,'#e94384')+
      butterfly(618,146,1.09,33,'#f9753d')+butterfly(694,282,.58,-26,'#6c63c7');
    else if(item==='stars')art+=many(7,j=>star(roll(28,765),roll(24,181),roll(42,120)/100,j%2?'#ffcd52':cream,roll(-25,25)));
    else if(item==='birds')art+=bird(421,123,.84,7,'#ff6151')+bird(300,85,.64,-21)+bird(356,169,.46,24,'#da6085');
    else if(item==='leaves')art+=many(18,j=>g(roll(30,772),roll(26,534),roll(38,134)/100,
      leaf(0,0,1,roll(0,360),j%3===0?'#ea4c3a':j%3===1?'#ffb936':'#873d41',cream),roll(15,76)));
    else if(item==='fish'){
      const [x,y,k,r]=s===400?[407,135,.95,-14]:s===404?[452,148,1.38,4]:[577,211,1.37,-11];
      art+=L(s===400?'M333 154Q346 317 481 382':s===404?
        'M364 194Q215 241 274 445M419 206Q488 386 535 438':'M526 245Q521 409 338 391',snow,4)+fish(x,y,k,r);
    }else if(item==='lantern'&&spot!=='hall'){
      const light={110:[450,151,1.21],317:[435,175,1.29],417:[277,118,1.21],
        509:[282,183,1.14],617:[623,189,1.34],709:[699,415,.91]}[s];
      art+=lantern(...light,-7,s!==709);
      if(s===417||s===317)art+=lantern(737,109,.84,8,true)+lantern(79,116,.76,-4,true);
    }
    switch(s){
      case 3:art+=clouds(192,576,1.38,'#b5b3e8','#957ada',1);break;
      case 2:art+=g(391,221,1,bloom(0,0,84,'#ffe88b')+sparks(0,0,1.33,snow));break;
      case 11:art+=bloom(423,83,170,'#fff588');break;
      case 108:art+=clouds(619,511,.94,cream,'#f2c99e',4);break;
      case 103:art+=bloom(545,157,175,'#ffd546')+key(545,159,2.1,31);break;
      case 104:art+=g(392,232,1,R(-46,-73,92,155,28,diag('#fff78a','#e98742'),wine,5)+
        C(0,-14,22,ink)+P('M-7 0L-16 35H16L7 0Z',ink));break;
      case 109: art+=lantern(401,215,1.32,2,true);break;
      case 115:art+=R(211,175,444,351,80,grad('#ec6960','#a43655'),wine,5)+
        pair(j=>R(397+j*191,345,70,168,38,'#db4355',wine,6));break;
      case 203:art+=g(72,297,1,R(-9,-87,23,244,6,'#bf714a',wine,4)+
        P('M-47-106H88L121-72L87-42H-47Z','#ffcf69',wine,4)+star(24,-73,1.2,'#cc574b'));break;
      case 212:art+=clouds(223,550,1.07,'#fffade','#ffb9b0',3);break;
      case 208:art+=stack(142,394,1.77,4)+stack(618,277,1.52,-9);break;
      case 214:art+=planet(232,123,.61,20);break;
      case 302:art+=bloom(443,228,124,'#ffdc63')+feath(441,225,1.41,26,cream);break;
      case 309:art+=starDoor(519,279,1.55,0,'#2ea186');break;
      case 404:art+=clouds(187,537,.89,cream,'#f8cea4',-3)+clouds(611,539,.91,cream,'#f8cea4',3);break;
      case 410:art+=L('M413 388C440 106 660 118 705 393',wine,22)+L('M413 388C440 106 660 118 705 393','#ffa452',12);break;
      case 502:art+=E(393,467,86,17,'#51305350')+scales(395,374,1,4);break;
      case 509:art+=bloom(164,165,128,'#ffed93');break;
      case 513:art+=bloom(332,114,106,'#ffdc64')+star(332,114,1.63,yellow)+glint(324,107,.82);break;
      case 516:art+=E(371,481,101,17,'#51305350')+scales(366,371,1.16,-5);break;
      case 601:art+=P('M361 352L837 120V493Z',ramp([['#fffeaa',0,.86],['#ffe764',1,.21]],'h'))+
        g(667,350,.95,tuft(1,80,1.2,'#367b78','#94df82')+fungus(4,70,1.17,7)+fungus(-63,99,.63,-8));break;
      case 603:art+=g(559,178,.93,P('M-13 0L-36-103L37-41L20 13Z','#ff7793',wine,4)+
        L('M-25-74L3-86M-8-50L18-62L-9-33L26-44',yellow,5)+star(-37,-103,.82,yellow),9);break;
      case 605:art+=L('M336 199Q323 225 348 221M451 178Q474 184 456 209',cream,5);break;
      case 607:art+=apple(428,173,1.26,-14)+apple(576,128,1.56,13)+apple(663,173,1.14,8);break;
      case 703:art+=wheel(627,412,2.36,8);break;
      case 711:art+=locomotive(591,203,.49,-11,false,true);break;
      case 811:art+=bloom(582,219,176,'#ffcd68')+compass(597,217,1.52,14);break;
    }
    return art;
  }
  function actor(who,pose,item){
    eyeColor=({B:['#8056c6','#47fff0'],M:['#2566c8','#6ff6fc'],V:['#b55836','#ffde57'],
      T:['#008e92','#b7ff93'],Z:['#7536bf','#feadff'],L:['#994252','#ffc658'],D:['#185fae','#46f9b9']})[who];
    if(pose==='watch')return watching(who);
    if(who==='A'||who==='N')return pony(who==='N',pose);
    if(who==='B')return panda(pose);
    if(who==='M')return mac(pose,item);
    if(who==='V')return vela(pose,item);
    if(who==='H')return lamb(pose);
    if(who==='D')return dragon(pose);
    if(who==='L'||who==='S')return guide(who==='L',pose,item);
    if('CZT'.includes(who))return kitten(who,pose);
    return bip(pose,item);
  }
  function castLayer(board){
    const {cast,spot,prop}=board;
    let art='';
    cast.forEach(({who,pose,stage:[x,y,k,r]})=>{
      const body=actor(who,pose,prop);
      if(pose!=='fly'&&spot!=='sky'&&prop!=='boat'&&prop!=='nest'){
        const z=Math.abs(k);
        const floor=Math.min(548,y+z*(pose==='rest'?1.06:1.24));
        art+=bloom(x,floor,z*1.16,'#271751',.41,z*.22)+E(x,floor,z*.71,z*.081,'#28155223');
      }
      art+=g(x,y,Math.abs(k)/100,k<0?flip(body):body,r);
    });
    return art;
  }
  function foreground(board,w,i,s){
    const {spot,time:t,prop:item}=board;
    let art='';
    if(spot==='sky')art+=cloudFront(t);
    if(spot==='sea')art+=s===512?portRope():item==='boat'?vessel(t,w,i,true):surf(t,w,i,s===402);
    if(spot==='harbor')art+=portRope();
    if(spot==='orchard')art+=edging(t,w,i,'apples');
    if(spot==='tree'||spot==='forest')art+=edging(t,w,i,'ferns')+
      fungus(689,587,.96,8)+fungus(738,559,.64,-7)+
      (s===303?'':fungus(88,588,.79,-13));
    if(['valley','academy','garden','inn'].includes(spot))art+=edging(t,w,i);
    if(spot==='rail')art+=edging(t,w,i,item==='snow'?'snow':'ferns');
    if(item==='bridge')art+=footbridge(t,w,true);
    if(item==='stream')art+=s===411?g(0,45,1,stream(t,w,i,true)):stream(t,w,i,true);
    if(item==='spray'||s===209)art+=spray(123,487,1.09,-16)+spray(664,456,.92,25)+
      L('M-10 498Q133 465 249 494Q344 532 447 506Q654 445 811 510',cream+'a1',5)+
      L('M310 522Q411 545 513 508M40 523Q126 505 194 521',snow+'bf',3.3);
    switch(s){
      case 6:art+=stem(511,587,1.29,-7,cream)+flower(507,412,1.42,-7,snow);break;
      case 7:art+=clouds(273,519,1.18,'#fff2cd','#ffb9cf',4)+clouds(563,529,1.03,'#ffead5','#ffd1dd',-8);break;
      case 9:art+=apple(736,279,1.12,12)+apple(368,523,1.28,-21);break;
      case 10:art+=mirror(343,353,1.27,4);break;
      case 11:art+=sparks(433,84,1.27,snow);break;
      case 13:art+=g(526,466,.92,
        R(-90,-61,180,118,12,'#42376c','#eebc62',4)+
        L('M-73-28L-37-4L-18 25L8 16L25-27L65-7',cream,2.4)+
        many(6,j=>star(...[[-73,-28],[-37,-4],[-18,25],[8,16],[25,-27],[65,-7]][j],.4,yellow)),7);break;
      case 17:art+=clouds(456,567,1.33,'#eedafa','#ac9be9',-3);break;
      case 101:art+=sparks(362,441,.81,cream);break;
      case 104:art+=key(333,356,.91,-33);break;
      case 106:art+=bound(387,441,1.2,0);break;
      case 107:case 602:art+=broom(s===107?501:492,s===107?403:412,1.01,12)+sparks(616,474,1.15,yellow)+sparks(500,521,.73,snow);break;
      case 111:art+=glint(587,228,.85,snow);break;
      case 113:art+=slipper(425,464,1.45,3)+
        g(304,476,.86,R(-29,-32,58,65,8,'#49bba6',wine,3)+
          many(5,j=>L('M-29 '+(j*10-21)+'l57 1','#94f6ca',3.3))+pair(j=>R(-35,j*34-7,71,16,6,'#ffd472',wine,3)))+
        L('M325 501C358 513 337 457 389 478Q469 516 495 439','#99ffff',5)+g(485,443,.9,
        R(-44,-27,76,45,7,'#4ab6bc',wine,4)+R(-37,-21,61,34,4,'none',cream,3).replace('<rect','<rect stroke-dasharray="4 5"'),-13);break;
      case 115:art+=tea(215,494,.89,-8);break;
      case 117:art+=pillow(413,560,1.12,-4,'#8e57b2');break;
      case 201:art+=bound(568,428,1.35,-8)+feath(554,293,1.48,6,'#ffba94')+feath(649,348,1.28,24);break;
      case 204:art+=stack(412,487,1.12,-6)+baubleBook(395,367,.71,4);break;
      case 205:art+=glint(224,236,.93);break;
      case 207:art+=baubleBook(414,451,1.45,-6)+stack(670,526,.76,9);break;
      case 208:art+=stack(339,550,1.33,2)+stack(60,553,.93,6);break;
      case 210:art+=parcel(386,414,1.43,9);break;
      case 215:art+=many(8,j=>flower(roll(30,766),roll(47,521),roll(20,65)/100,roll(0,90),j%2?'#ff8b7a':cream));break;
      case 216:art+=nest(411,469,1.3);break;
      case 217:art+=bloom(475,455,116,'#ffda5a')+star(475,454,1.54,yellow)+glint(461,440,.97);break;
      case 303:art+=nest(397,415,1.22);break;
      case 304:art+=sapling(573,493,.89,-6);break;
      case 305:art+=tea(408,474,1.13,0);break;
      case 308:art+=butterfly(309,278,.7,27,'#6582c5');break;
      case 311:art+=sapling(428,492,1.04,8);break;
      case 312:art+=pair(j=>g(393+121*j,414,j,
        P('M-25-4Q-4 4 25-2L33 13Q18 24-9 12Q-29 17-25-4Z',cream,wine,3)+
        P('M-23-4Q-16-9-9-7L-1 7Q-8 15-17 13Z','#734058',wine,2.4),0,1));break;
      case 314:art+=sparks(590,211,.99,yellow)+glint(110,289,.93,snow);break;
      case 315:art+=basket(567,454,1.15,-7);break;
      case 316:art+=nest(400,496,1.28);break;
      case 410:art+=basket(553,447,1.23,1,false);break;
      case 413:art+=pillow(400,547,1.26,-4,'#705dc6');break;
      case 500:art+=compass(604,455,.83,-13);break;
      case 501:art+=R(51,474,149,68,11,'#cc5646',wine,5)+L('M83 483L96 424H167L176 483',wine,12)+R(40,471,167,29,7,'#ffb950',wine,4)+R(111,484,26,34,4,'#ffd663',wine,4);break;
      case 503:art+=cart(592,410,.98,-7);break;
      case 506:art+=g(184,420,1.35,R(-105,-80,211,146,13,'#4e8eb2','#eee2b8',5)+
        L('M-71 41V-19L-5-54L63-18V42H-71M-14 40V4H16V40M-83-13L-5-68L73-13M-60-16H-35V11H-60Z',cream,3),-10);break;
      case 507:art+=R(298,449,244,51,7,'#edad6a',wine,4)+L('M383 469V396M367 397H401',ink,10)+L('M381 464V398','#c3d6e5',4);break;
      case 511:art+=parcel(377,454,1.22,-6)+parcel(494,510,.8,4);break;
      case 512:art+=g(550,446,1,L('M-79 160C-249-6 69-49-54 44C-103 83-143-89-5-18Q50 29 101-96',wine,24)+
        L('M-79 160C-249-6 69-49-54 44C-103 83-143-89-5-18Q50 29 101-96','#ffc374',14)+compass(75,-86,.8,12));break;
      case 514:art+=g(631,491,1,R(-90,-7,167,42,6,'#b33a4b',wine,4)+
        R(-98,-19,167,37,8,'#d75647',wine,4)+R(-83,-35,156,37,7,'#ff774b',wine,4)+
        hammer(67,-57,1.24,-78),-4);break;
      case 515:art+=cart(542,450,1.14,0);break;
      case 601:art+=g(388,402,1,R(-64,-14,75,31,9,'#354974',ink,4)+P('M0-12L32-29L30 29L0 14Z',yellow,ink,3)+E(31,0,9,28,cream,ink,3),-14);break;
      case 606:art+=basket(525,455,1.24,6);break;
      case 608:art+=parcel(382,459,1.13,3)+parcel(510,465,.83,-5);break;
      case 609:art+=cart(536,395,1.12,-7,true);break;
      case 610:art+=apple(365,270,1.22,-7)+apple(621,98,1.17,33)+apple(408,534,1.41,-18);break;
      case 611:art+=sapling(228,486,.84,12);break;
      case 612:art+=sapling(415,510,.91,4);break;
      case 613:art+=apple(397,145,1.51,-12)+apple(445,456,.98,9);break;
      case 614:art+=broom(399,408,1.16,18);break;
      case 615:art+=parcel(345,492,1.19,7);break;
      case 616:art+=tea(418,486,1.05,3)+apple(346,502,.8,-7);break;
      case 702:art+=g(574,339,1.32,
        R(-71,-34,141,68,8,yellow,wine,4)+R(-60,-26,120,52,5,'none',wine,3)+
        star(-26,-1,1,'#e7544b')+L('M7-11H44M9 0H44M8 11H35',wine,3),-20);break;
      case 703:art+=wheel(396,438,1.76,-12);break;
      case 704:art+=hammer(396,476,1.18,-19)+wheel(420,475,1.1,13);break;
      case 707:art+=g(340,481,1,R(-99,-80,178,99,9,'#ca5241',wine,5)+
        R(-82,-101,143,50,5,'#ffac49',wine,4)+hammer(-33,-62,1.18,-21)+R(-97,-55,184,19,6,'#f3a347',wine,3),-4);break;
      case 710:art+=parcel(403,450,1.07,-8)+parcel(533,473,.87,7);break;
      case 712:art+=slipper(194,542,.59,-8)+slipper(91,546,.59,7);break;
      case 714:art+=wheel(372,449,1.73,3);break;
      case 715:art+=pillow(419,525,1.42,-3,'#835ab8');break;
      case 805:art+=lantern(330,396,1.01,12);break;
      case 813:art+=baubleBook(403,466,1.17,3)+stack(727,502,.85,-8);break;
      case 815:art+=many(7,j=>star(68+109*j,471-Math.sin(j*.52)*40,.63,j%2?cream:yellow,roll(-14,18)));break;
    }
    return art;
  }
  // Last depth plane. Keep the middle clear for hands, props and smaller figures.
  function margin({spot,time:t},s){
    const c=airLight[t],land=['valley','academy','garden','forest','orchard','inn','tree','rail'].includes(spot);
    const sea=['sea','harbor','falls'].includes(spot);
    const sky=spot==='sky'||spot==='ridge';
    const blossoms=[t===3?'#ae9aff':'#ff5169',snow,'#ffa52c','#8b79ef'];
    let art='';
    if(land)art+=pair(i=>g(i<0?0:800,600,-i,
      many(18,j=>leaf(13*j,-28+3*j,roll(58,126)/100,roll(-99,4),j%2?c[8]:c[9],c[6]))+
      many(8,j=>flower(9+25*j+roll(-12,10),Math.min(1,-69+10*j)+roll(-18,10),roll(36,89)/100,j*31,blossoms[(s+j+(i+1))%4])),0,1));
    if(sea)art+=many(14,j=>g(j%2?roll(0,120):roll(687,800),roll(490,605),roll(26,88)/100,
      C(0,0,13,'#c7ffff44','#fff7ccaa',2.1)+L('M-9-3Q-7-9-2-9',snow,2.6)+C(6,7,2,cream)));
    if(sky)art+=pair(i=>g(i<0?0:800,600,-i,
      P('M0-61Q55-88 86-42Q141-54 174-18Q205-30 252 6H0Z',grad(c[3],c[4]))+
      P('M0-61Q57-87 86-42Q45-62 31-29Q23-50 0-44',c[3]),0,1));
    // Motes pick up the hue of the closest light source.
    return art+many(14,j=>{
      const x=j%2?roll(8,145):roll(660,794),y=roll(12,586),k=roll(19,80)/100;
      return j%3===1?C(x,y,3*k,cream):stamp('firefly',()=>bloom(0,0,27,'#fff8a0',.68)+glint(0,0,.98,snow,12)+C(10,-9,2,cream),x,y,k);
    });
  }
  function scene(board,w,i,small){
    const s=w*100+i;
    reset((w+1)*137+i*73);
    if(s===0){
      const cover=UnicornArt.plates(true);
      defs.set('cover',['cover',cover.defs]);
      return page(cover.head,small);
    }
    const art=set(board,w,i,s)+scenery(board,w,i,s)+bloom(i%2?713:83,45,282,airLight[board.time][3],.29)+
      castLayer(board)+foreground(board,w,i,s)+margin(board,s);
    return page(art,small);
  }
  return {scene};
})();
