// Original Puzzley picture-book illustrations. The same vector master supplies each
// preview and the high-resolution raster used by the cutter. No network resources.
const PictureBook = (() => {
  const ink = '#402852';
  const loop = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
  const g = (x,y,s,body,r=0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
  const e = (x,y,rx,ry,c,extra='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${extra}/>`;
  const dot = (x,y,r,c) => e(x,y,r,r,c);
  const p = (d,c,stroke='none',w=6) => `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line = (d,c,w) => p(d,'none',c,w);
  const white='#fffcf4', gold='#ffcd4c', pink='#ff779e', mint='#5de7c7', berry='#ad4586';
  const star = (x,y,s,c=white) => g(x,y,s,p('M0 -21 Q4 -3 18 0 Q4 3 0 21 Q-4 3 -18 0 Q-4 -3 0 -21',c));
  const glints = (n,col=white) => loop(n,i=>star(22+(i*137)%760,14+(i*83)%410,.26+(i%5)*.19,i%3?col:'#fff8a0'));
  const cloud = (x,y,s) => g(x,y,s,p('M-100 0 Q-107-44-64-39 C-58-104 34-111 43-53 Q90-60 92-19 Q124-18 126 0 Q0 16-100 0',white));
  const eye = (x,y,s=1) => g(x,y,s,e(0,0,15,20,ink)+dot(-4,-7,6,'white')+dot(6,7,3,'#f3bfed'));
  const blush = (x,y,s=1) => g(x,y,s,e(0,0,23,11,'#ff9b9f')+line('M-9-3l-3 6M2-3l-3 6M13-3l-3 6','#ffcebd',3));
  const flower = (x,y,s,c=white) => g(x,y,s,loop(6,i=>g(0,0,1,e(0,-14,8,11,c),i*60))+dot(0,0,9,gold)+dot(-2,-3,3,white));
  const blooms = (n,y=504) => loop(n,i=>flower(12+i*83%784,y+i*47%(593-y),.32+i%5*.18,[white,pink,'#ffe05e','#efa4ff'][i%4]));
  const sprig = (x,y,s,c,r=0) => g(x,y,s,line('M0 0 Q-8-45 0-96',c,5)+loop(4,i=>g(-3,-(i*22+5),.9-i*.08,p('M0 0Q-48 5-49-32 Q-9-38 0 0 M2-8Q51-10 48-49Q11-46 2-8',c)))+e(0,-102,11,26,c),r);
  const hill = (c1,c2) => p('M0 390 Q160 290 354 425 T800 353V600H0Z',c1)+p('M0 468 Q175 376 389 467 T800 416V600H0Z',c2);
  const rainbow = (x,y,r) => g(x,y,r, ['#ff6e91','#ff995b','#ffdd55','#6cdda5','#5bc5f0','#bc87ee'].map((c,i)=>line(`M${-300+i*21} 0a${300-i*21} ${300-i*21} 0 0 1 ${600-i*42} 0`, c,22)).join(''));
  const pine = (x,y,s,c) => g(x,y,s,line('M0 0v-60','#684370',14)+p('M0-212L-51-122L-32-127L-73-67L-42-73L-81-21Q0-5 81-21L42-73L73-67L32-127L51-122Z',c));
  const skies = (a,b) => `<defs><linearGradient id="sky" x2="0" y2="100%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="600" fill="url(#sky)"/>`;
// Povestara's cast is drawn in local puppet space. Each action moves the
  // joints, head, gaze, paws, hooves or wings, not just the enclosing group.
  const coral='#ff675d',navy='#253861',aqua='#22baa8',amber='#fc9835',cream='#ffedcd';
  const mirror=body=>`<g transform="scale(-1 1)">${body}</g>`;
  const pair=f=>f(-1)+f(1);
  const lamp=(x,y,r,c)=>dot(x,y,r,c+'29')+dot(x,y,r*.62,c+'50')+star(x,y,r/31,c);
  const ring=(x,y,r,c,w=5)=>e(x,y,r,r,'none',`stroke="${c}" stroke-width="${w}"`);
  const feather=(x,y,s,r=0,c=white)=>g(x,y,s,
    p('M-3 32C-41 19-25-38 8-59Q23-50 24-19L12-5 24-9Q18 20-3 32Z',c,'#785690',3)+
    line('M-9 49Q0 10 5-35M-3 14L-15-1M1-7L12-24','#8d80be',4),r);
  const key=(x,y,s,r=0)=>g(x,y,s,ring(0,-21,16,'#a35236',15)+ring(0,-21,16,'#ffd948',10)+
    line('M0-3V45H17M0 26H13','#b86134',14)+line('M0-4V44H17M0 26H13',gold,9)+star(-10,-31,.49),r);
  const chart=(x,y,s,r=0)=>g(x,y,s,p('M-72-39L-24-54 21-40 68-50 71 33 21 49-20 35-71 46Z','#ffe8a6','#a75946',4)+
    p('M-24-49L21-36 19 43-21 31Z','#f3c078')+line('M-53 22Q-7-51 8-1T49-14','#138c9c',6)+line('M36-28l24 23M37-5l22-24',coral,8),r);
  // left hand, right hand, foot stride, head tilt, body lean
  const actions={
    greet:[[-69,69],[91,-58],9,7,-4],skip:[[-95,46],[89,10],44,5,8],
    rest:[[-46,70],[45,69],-17,-14,-13],fly:[[-112,-28],[111,-28],51,-9,21],
    point:[[-45,42],[115,-25],4,-9,7],cheer:[[-88,-60],[88,-60],27,1,-2],
    read:[[-49,63],[49,63],-20,14,2],kneel:[[-89,83],[71,51],-45,17,14],
    show:[[-86,-32],[66,51],18,-7,-7],look:[[-54,51],[76,-34],18,-19,-10],
    dance:[[-93,-42],[106,43],-34,-10,-15],sit:[[-67,78],[65,75],-30,3,0]
  };
  function eyes(pose,dx=0,light=false) {
    return pair(i=>{
      const shut=pose==='rest'||pose==='cheer'||(pose==='dance'&&i<0);
      if(shut)return flip(i,line('M20-2Q34 13 48-2',light?white:ink,5));
      const x=34+(dx+(pose==='point'?6:0))*i,y=pose==='look'?-6:pose==='read'?6:0;
      return flip(i,(light?e(x,y,15,20,white):'')+eye(x,y,.82));
    });
  }
  function unicorn(dark,pose){
    const c=dark?'#344982':'#fffafa',edge=dark?'#192d5a':'#9058af';
    const hair=dark?'#c9e6ff':'#ffce3c',shadow=dark?'#739af1':'#f18c37';
    const light=dark?'#79f5ff':'#fff684';
    const strides={
      greet:[9,-7,-65,8],cheer:[24,48,-90,-62],skip:[51,-14,-59,28],dance:[25,-44,-35,15],
      fly:[66,40,-71,-41],point:[-10,15,-75,8],read:[0,14,-13,15],
      kneel:[-26,33,45,-27],rest:[-59,-32,45,75],sit:[-64,-45,15,0],show:[12,14,-65,11],look:[0,19,-22,5]
    };
    const [a,b,d,f]=strides[pose];
    const leg=(x,r,far=false)=>g(x,60,1,p('M-17 0H19L15 69Q6 77-15 69Z',far?(dark?'#1f3166':'#ddd6f2'):c,edge,4)+p('M-16 51H16L19 72Q0 83-20 72Z',hair,edge,3),r);
    const headAngle=pose==='rest'?28:pose==='kneel'?37:actions[pose][3];
    const low=['rest','read','kneel'].includes(pose);
    const tail=g(-93,25,1,p('M4 23Q-32 89-114 37Q-83 40-68-5Q-42-66 16-8Z',shadow,edge,4)+
      p('M11 8Q-28-15-48 21Q-69 58-113 37Q-72 26-61-18Q-34-72 17-11Z',hair)+
      line('M-78 24Q-46-27-24-25',white,6),pose==='fly'?39:pose==='rest'?-34:-8);
    const head=p('M-42-45Q-73-67-61-111Q-31-111-6-68Z',c,edge,4)+p('M-48-92Q-27-83-19-63L-42-59Z',pink)+
      p('M-38-53Q45-96 75-16Q124 4 99 50Q64 88-31 50C-69 42-82-32-38-53Z',c,edge,5)+
      e(67,29,39,33,dark?'#717dc0':'#ffcedd')+dot(86,19,4,edge)+
      line('M47 36q11 13 29 2',edge,4)+blush(6,21,.78)+
      (['rest','cheer'].includes(pose)?line('M-15-11Q4 14 25-15',dark?white:ink,6):
        (dark?e(7,-12,20,24,white):'')+eye(9,-12,1.14)+line('M-3-24l-11-5M4-30l-7-10',dark?white:ink,4))+
      lamp(72,-125,45,light)+p('M22-62L71-132Q77-139 75-125L61-43Z',light,shadow,4)+
      line('M47-90L68-79M38-77L63-64M57-106L70-98',shadow,4)+
      p('M-42-49Q-9-112 52-67L81-69Q53-31 14-50Q-12-64-21-26Z',hair,shadow,4)+star(74,-133,1,white);
    return tail+leg(-51,b,true)+leg(52,f,true)+
      p('M-82-10Q-36-17-10 3L22-61Q65-116 92-41Q73 1 77 44Q83 90 5 95Q-85 105-106 49Q-118 8-82-10Z',c,edge,5)+
      leg(-73,a)+leg(41,d)+p('M50-76C-70-95 10 29-112 3Q-83 55-17 29Q24 12 50-76',shadow,edge,4)+
      p('M45-67Q-7-81-11-15Q-15 36-92 15Q-53 17-39-29Q-22-115 53-82',hair)+
      g(low?89:57,low?-13:-43,1,head,headAngle)+star(-67,53,1.14,hair)+star(-44,66,.64,light);
  }
  function actor(kind,pose){
    if(kind==='A'||kind==='N')return unicorn(kind==='N',pose);
    const [left,right,stride,tilt,lean]=actions[pose];
    const panda=kind==='B',duck=kind==='M',owl=kind==='V',bot=kind==='R',lamb=kind==='H';
    const human=kind==='L'||kind==='S',cat='CZT'.includes(kind);
    const skins={B:white,M:'#fffbe5',L:'#bb724e',S:'#f8bc85',C:'#ffac51',Z:'#59bafa',T:'#394165',V:'#bf794a',R:'#75e6d7',H:'#fff9db',D:'#8be5ae'};
    const cloth={B:ink,M:'#2d6dbe',L:'#8744ac',S:'#297766',C:skins.C,Z:skins.Z,T:skins.T,V:skins.V,R:'#268baa',H:'#9b694c',D:'#36ae8f'};
    const c=skins[kind],coat=cloth[kind],hair=kind==='L'?'#432c51':'#9f4d2e';
    const edge=cat&&kind==='T'?'#25244b':ink;
    const raised=['fly','skip','cheer','dance'].includes(pose);
    let back='',body='',ears='',head='',badge='';
    if(cat){
      back+=line(raised?'M-28 79C-169 91-116-69-178-17':'M-30 65Q-125 133-134 48Q-139 1-160 11',edge,32)+
        line(raised?'M-28 79C-169 91-116-69-178-17':'M-30 65Q-125 133-134 48Q-139 1-160 11',c,25);
      ears=pair(i=>flip(i,p('M17-55L70-103Q81-105 74-23Z',c,ink,4)+p('M39-50L63-82 64-33Z',pink)));
      head+=pair(i=>flip(i,line('M51 18l50-9M51 26l50 6',kind==='T'?white:edge,3)));
      if(kind==='C')head+=p('M-38-56Q-15-7-18-62M-8-64Q4-1 12-64M20-60Q13-13 41-55','#d06137');
      badge+=p('M-53 13H46L56 35-53 40Z',kind==='C'?coral:kind==='T'?gold:'#7543a6')+
        p('M-16 29Q-60 48-106 24Q-84 75-61 70L-80 80Q-21 78-2 34',kind==='C'?coral:kind==='T'?gold:'#7543a6');
    }
    if(lamb){
      ears=loop(11,i=>g(0,0,1,dot(0,-59,24,white),i*32.72))+pair(i=>flip(i,e(81,-6,32,14,'#88504c')));
      head+=e(0,6,66,54,'#bf815c')+dot(-9,-54,19,cream)+dot(13,-52,17,cream);
      badge+=line('M-50 41Q0 60 50 41',coral,8)+dot(0,53,13,gold);
    }
    if(panda){
      ears=pair(i=>flip(i,dot(58,-51,35,ink)+dot(60,-55,19,'#775281')));
      head+=pair(i=>flip(i,g(33,0,1,e(0,0,24,29,ink),26)))+lamp(7,-121,49,'#75ffb5')+
        p('M-21-57L5-129Q11-136 12-122L23-54Z','#72ffbd','#15917b',4)+
        line('M-10-85L18-76M-5-101L14-96','#148f83',5)+star(8,-126,1.02,'#eeffaf');
      badge+=line('M-35 16Q-24 48 2 65Q29 36 34 21','#e8912c',5)+key(1,71,.65,13);
    }
    if(duck){
      ears=p('M-57-41Q-90-88-46-99Q34-120 58-82L37-49Z','#3264ac',ink,4);
      head+=p('M-65-43Q-9-84 72-51Q113-42 63-28Q16-51-65-31Z','#275198',ink,4)+
        star(-7,-77,.78,gold)+p('M-40 16Q-4-7 42 17Q48 35 6 42Q-36 40-40 16Z',gold,'#f28a36',4)+line('M-29 24Q-2 31 34 24','#cb6b38',3);
      badge+=line('M-36 15L45 81','#8e5846',10)+p('M-55 16H57L51 32Q8 50-56 34Z',coral)+
        feather(42,43,.56,22)+p('M12 67L66 48 66 91 23 103Z','#c67a38',ink,3)+dot(41,76,6,gold);
      if(pose==='show'||pose==='look') badge+=g(left[0],left[1],1,line('M0 0V-38',amber,10)+dot(0,-44,27,gold)+dot(0,-44,21,'#88daec')+line('M-9-41L4-54',white,5),-17);
    }
    if(owl){
      ears=p('M-75-85L-8-52 76-85 70-12H-65Z',coat,ink,4);
      head+=pair(i=>flip(i,dot(33,-1,36,'#ffecbe')+ring(33,-1,29,plum,4)))+p('M-13 14L0 34 13 14Z',gold);
      badge+=loop(3,i=>line(`M-31 ${42+i*16}q11 12 21 0q11 12 21 0q11 12 21 0`,'#9b5541',4));
    }
    if(human){
      ears=dot(0,-8,84,hair)+pair(i=>flip(i,dot(72,7,17,c)));
      head+=p('M-77-4Q-16-2 10-49Q30-19 78-8L66-54Q0-108-69-47Z',hair);
      if(kind==='L'){
        back+=p('M-41-34C-160-2-75 63-140 55C-109 108-18 59-41-34',hair,ink,4);
        head+=p('M-74-37Q-67-108 14-93Q63-84 78-38Q0-68-74-37Z',coral,ink,4)+
          pair(i=>flip(i,dot(33,-59,24,gold)+dot(33,-59,17,'#296ea3')+line('M25-58l8-8',white,4)));
        badge+=p('M-41 23L6 66 49 23Q3 46-41 23Z',mint)+dot(0,54,10,gold);
        if(['read','show','sit'].includes(pose))badge+=chart(0,77,.84,-8);
      }else{
        head+=p('M-69 1Q0 52 69 1Q61 86-4 77Q-63 63-69 1Z',hair)+
          p('M-74-45Q-74-107 3-96Q55-98 77-51Z',aqua,ink,4)+line('M-67-50Q-3-74 69-52','#206c54',22)+dot(-39,-90,18,'#3f9670');
        badge+=p('M-52 40H52L59 101H-59Z','#c98042')+line('M-55 79H55','#713d3d',15)+p('M-15 68H10V90H-15Z',gold);
        if(pose==='point'||pose==='show'||pose==='kneel')badge+=g(right[0],right[1],1,line('M0 7V-53','#a66034',12)+p('M-24-61H26V-42H-24Z','#57718d'),29);
      }
    }
    if(bot){
      ears=line('M0-52V-92',ink,9)+dot(0,-99,16,gold);
      head=p('M-82-37Q-82-66-52-66H52Q82-66 82-37V24Q82 59 52 59H-52Q-82 59-82 24Z',c,ink,5)+
        p('M-65-18Q-65-36-44-36H44Q65-36 65-18V14Q65 34 44 34H-44Q-65 34-65 18Z',navy)+
        pair(i=>flip(i,e(31,-4,9,15,mint)))+line('M-10 12Q0 22 10 12',white,4);
      badge+=dot(0,67,22,gold)+dot(0,67,14,white)+lamp(0,67,22,'#fff075');
      if(['show','dance','greet'].includes(pose))head+=g(0,-62,1,p('M-15 0L10-57 18 2Z',pink,'#b745a3',4)+star(9,-58,.65,gold));
      if(pose==='kneel'||pose==='point')badge+=g(right[0],right[1],1,line('M0-55V40','#9e5e3b',10)+p('M-8 29H8L35 81H-35Z',gold),14);
    }
    if(kind==='D'){
      back+=pair(i=>flip(i,p('M48 51Q98-84 152-35L138 45Q121 11 109 54Q76 40 56 85Z','#7f6bd8',ink,4)));
      ears=pair(i=>flip(i,p('M41-38L52-113Q78-98 72-33Z',gold,ink,4)));
      head+=dot(-19,-42,7,aqua)+dot(-1,-51,8,aqua)+dot(18,-42,7,aqua);
    }
    const foot=i=>{
      const high=raised&&i<0?34:0;
      const footX=i*(34+Math.abs(stride)),footY=124-high;
      return line(`M${i*24} 70L${footX} ${footY}`,edge,27)+line(`M${i*24} 70L${footX} ${footY}`,duck?amber:coat,21)+
        g(footX,footY,1,e(0,0,duck?29:23,14,duck?gold:bot?mint:human?'#754542':coat,`stroke="${edge}" stroke-width="4"`),i*stride*.57);
    };
    const arm=(side,[x,y])=>{
      const path=`M${side*42} 43Q${side*82} ${28+y*.47} ${x} ${y}`;
      return line(path,edge,38)+line(path,duck?white:coat,30)+dot(x,y,16,human?c:duck?white:coat)+
        (owl?g(x,y,.61,feather(0,0,1,0,'#e5a564'),side*58):'');
    };
    body=foot(-1)+foot(1)+e(0,56,64,61,lamb?white:coat,`stroke="${edge}" stroke-width="4"`)+
      (!human&&!bot&&!duck?e(0,71,43,38,panda?white:cream):'')+arm(-1,left)+arm(1,right);
    if(!bot){
      head=ears+e(0,0,78,64,c,`stroke="${edge}" stroke-width="4"`)+head+eyes(pose,0,panda||kind==='T')+
        blush(-54,20,.56)+blush(54,20,.56);
      if(!duck&&!owl)head+=(human?'':p('M-9 10Q0 4 9 10Q0 22-9 10Z',kind==='T'?pink:ink))+
        line('M-11 20Q2 33 16 19',kind==='S'||kind==='T'?white:ink,4);
    }else head=ears+head;
    if(pose==='read'&&kind!=='L')badge+=chart(0,90,.72,-3);
    return g(0,0,1,back+body+g(0,-30,1,head,tilt)+badge,lean);
  }
  const flip=(i,b)=>i<0?mirror(b):b;
  const plum='#714288';
  return {ink,loop,g,e,dot,p,line,white,gold,pink,mint,berry,star,glints,cloud,eye,blush,flower,blooms,sprig,hill,rainbow,pine,skies,
    aqua,cream,navy,amber,coral,plum,lamp,ring,mirror,actor,chart,key,feather};
})();
