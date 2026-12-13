// Nine picture books, with three families of characters per book. Layouts are
// deliberately authored (not a random seed or hue rotation): the same picture
// always reopens with the same cast, location, pose, props and weather.
const Gallery = (() => {
  const {ink,loop,g,e,dot,p,line,white,gold,pink,mint,berry,star,glints,cloud,
    eye,blush,flower,blooms,sprig,hill,rainbow,pine,skies,originals}=PictureBook;
  const worlds=[
    ['Rainbow Valley','Valea magică',['pony','pegasus','dragon'],0,['🌈','★','✦'],['#ff719a','#ffc02f','#00c69e','#7359e5']],
    ['Baby Pets','Pui de animale',['kitten','dog','hamster'],2,['🐱','♥','🐶'],['#ff774b','#fd5499','#8064ee']],
    ['Coral Reef','Recif de corali',['turtle','whale','octopus'],1,['🐠','🫧','✧'],['#129dec','#ffa545','#47dfbd']],
    ['Flower Garden','Grădina cu flori',['bee','butterfly','ladybird'],-1,['✿','🌸','❀'],['#fa387b','#fca92d','#9c54de']],
    ['Starry Space','Universul stelar',['alien','robot','astro'],-1,['★','🪐','✦'],['#4e8dfe','#ffbd27','#a770fa']],
    ['Dino Island','Insula Dino',['dino','trike','ptero'],4,['🦕','🌋','✹'],['#26ba7b','#f3794c','#58bae5']],
    ['Fox Forest','Pădurea vulpii',['fox','owl','deer'],3,['🍂','🦊','✦'],['#ee723f','#ffbb25','#b76ce7']],
    ['Bunny Picnic','Picnic cu iepuri',['bunny','lop','hare'],5,['🐰','🍓','♥'],['#fc6378','#a44fe1','#74ba4d']],
    ['Little Farm','La fermă',['cow','chick','lamb'],-1,['🐣','✿','🐑'],['#fdb020','#eb595b','#4fc084']]
  ].map(([en,ro,cast,original,glyphs,colors])=>({name:[en,ro],cast,original,glyphs,colors}));
  const titles=[
    ['Rainbow Run','Curcubeu'],['Bubble Time','Baloane'],['Best Friends','Prieteni'],['Treasure','Comoara'],
    ['Little Parade','Parada'],['Sweet Dreams','Vise dulci'],['Flying High','În zbor'],['Sunrise','Răsărit'],
    ['Hide & Seek','La pândă'],['Little Crown','Coronița'],['Twins','Gemeni'],['Happy Day','Sărbătoare'],
    ['Night Lights','Luminițe'],['Tiny Trio','Trei pitici'],['Flower Power','Floricele'],['Speedy','În viteză'],
    ['Best Gift','Cadoul'],['Stargazing','Sub stele']
  ];
  const first=[['Rainbow Run','Curcubeu'],['Sky Kitten','Pisoi în zbor'],['Coral Reef','Sub apă'],['Busy Bees','Albinuțe'],['Orbit','Pe orbită'],['Dino Island','Insula Dino'],['Moonlight','Sub lună'],['Berry Bunny','Iepurașul'],['Meadow','Pajiște']];
  const label=(w,i,locale)=> (i?titles[i]:first[w])[locale];
  const gold2='#ffb345', plum='#673c86', red='#ef5474', blue='#5ca9fb', cream='#ffedcd';
  const base=[
    ['#8edaff','#fff1d2','#bc9bf2','#96cc9e'],['#66cefa','#ffefcc','#e2a2cd','#e88698'],
    ['#29e2e4','#2169c3','#2f87ad','#32b9b1'],['#84e2d9','#fff1ad','#83cb93','#36ab7e'],
    ['#3b247a','#cb6ce3','#877adf','#6952ae'],['#77dcf7','#ffe99b','#83ca71','#38ac90'],
    ['#879cf0','#ffc692','#3da28a','#277266'],['#ffc1cf','#fff1b1','#b0d469','#60ba88'],
    ['#69d6f7','#fff6c1','#c4db62','#6ec46a']
  ];
  // Each actor is drawn in a 260-ish unit frame with the face around (0,0).
  const pair=f=>f(-1)+f(1);
  const flip=(i,body)=>`<g transform="scale(${i} 1)">${body}</g>`;
  const face=(sleep,dy=0,s=1)=>g(0,dy,s,
    pair(i=>sleep?line(`M${i*61}-5q${-i*16} 18 ${-i*32} 0`,ink,6):eye(i*46,-6,.82))+
    blush(-65,16,.71)+blush(65,16,.71)+line('M-14 16Q0 33 14 16',ink,5));
  function soft(kind,sleep,pose) {
    const skins={pony:white,pegasus:'#ffebfd',dragon:'#70e8c1',kitten:'#ffa44e',dog:'#f9c184',
      hamster:'#de9661',dino:'#69e6ab',trike:'#fcb37c',fox:'#fe903f',owl:'#b58be7',
      deer:'#ecac6c',bunny:white,lop:'#ffd2da',hare:'#c8b9ed',cow:white,chick:'#ffdf52',lamb:'#faf4ee'};
    const c=skins[kind],rabbit=['bunny','lop','hare'].includes(kind);
    let back='',front='',accent='';
    if(kind==='kitten'||kind==='fox'||kind==='dragon'||kind==='pony'||kind==='pegasus'){
      back+=pair(i=>flip(i,p('M37-69Q79-129 94-111Q109-51 88-5Z',c)+p('M56-68L84-95 83-42Z',pink)));
    }
    if(['dog','hamster','cow','deer','lamb'].includes(kind)){
      back+=pair(i=>flip(i,g(80,-54,1,e(0,0,kind==='dog'?45:36,kind==='dog'?76:34,kind==='dog'?'#935651':c)+e(0,0,23,24,pink),-25)));
    }
    if(rabbit)back+=pair(i=>flip(i,g(55,-79,1,e(0,-29,30,77,c)+e(0,-29,16,60,'#ff99b8'),kind==='lop'?121:20+pose%3*8)));
    if(kind==='pony'||kind==='pegasus'){
      back+=p('M-24-77L4-153Q10-165 15-145L26-69Z',gold,'#de9054',4)+line('M-4-128l17 6M-12-109l31 10','#ffeeb7',7);
      front+=p('M-87-44C-59-112 52-113 84-57Q31-73 7-35Q-18-48-9-67Q-47-58-87-44',pose%2?mint:pink)+flower(-65,-57,.86,gold);
      if(kind==='pegasus')back+=pair(i=>flip(i,p('M57 71Q118 70 153 2Q158 38 134 54Q165 50 168 39Q140 117 64 104Z','#e7ecff',plum,4)));
    }
    if(kind==='dragon'||kind==='dino'){
      back+=loop(5,i=>g(-82+i*42,-46-25*Math.sin(i*.78),1,p('M-21 0Q-14-78 20-7Z',i%2?gold:red),-34+i*17));
      front+=dot(-22,-44,8,'#28ba8f')+dot(0,-58,11,'#28ba8f')+dot(23,-42,7,'#28ba8f');
      if(kind==='dragon')back+=pair(i=>flip(i,p('M50 76L132-16 150 102Q107 64 75 119Z','#8592eb',plum,5)));
      accent+=p('M-15 17l-3 13 12-6M15 17l3 13-12-6',white);
    }
    if(kind==='trike'){
      back+=loop(7,i=>g(0,-3,1,dot(0,-88,42,'#ed7959')+dot(0,-111,11,'#ffc498'),i*29-87));
      front+=pair(i=>flip(i,p('M27-46L59-119 68-48Q51-34 27-46',cream)))+p('M-11 0L0-28 11 0Z',cream);
    }
    if(kind==='deer'||kind==='cow')back+=pair(i=>flip(i,kind==='deer'?line('M46-54Q40-95 65-121M55-89L82-104','#965746',12):p('M24-56Q38-73 57-116Q69-65 52-47Z',gold2)));
    if(kind==='cow')front+=e(-43,-14,38,47,'#796080')+e(20,-55,32,25,'#796080')+e(0,32,44,28,'#ffb2b1')+dot(-19,38,5,berry)+dot(19,38,5,berry);
    if(kind==='lamb')back+=loop(13,i=>g(0,0,1,dot(0,-81,35,white),i*360/13));
    if(kind==='lamb')front+=loop(4,i=>dot(-46+29*i,-58,23,'#f3d9d4'));
    if(kind==='fox'||kind==='hamster'||kind==='deer'||kind==='dog')front+=p('M-94 15Q-75-33-36 9Q0 37 36 9Q75-33 94 15Q73 83 0 81Q-73 83-94 15Z',cream);
    if(kind==='chick')front+=p('M-22-66Q-49-103-27-105L-8-86Q-7-112 9-112Q39-111 17-64Z',gold2);
    if(kind==='owl')front+=pair(i=>flip(i,dot(41,-5,45,cream)));
    if(kind==='owl'||kind==='chick')accent+=p('M-16 10L0-1 16 10 0 29Z','#fb8545');
    if(kind==='kitten')front+=p('M-34-72Q-20-19-13-77M-9-79Q2-13 13-78M17-77Q20-17 37-73','#d76c40')+pair(i=>flip(i,line('M62 15l48-10M66 23l44 10',ink,3)));
    if(rabbit||['kitten','dog','hamster','fox','deer','lamb'].includes(kind))
      accent+=p('M-10 9Q0 2 10 9Q1 23-10 9',kind==='fox'||kind==='dog'?ink:berry);
    const paws=pair(i=>g(64*i,pose%2===0?102:87,1,e(0,0,28,21,c)+e(0,4,14,9,cream),i*18));
    return back+e(0,68,72,66,c)+e(0,84,47,44,cream)+paws+
      e(0,0,101,81,c)+front+face(sleep)+accent+
      pair(i=>g(i*58,79+(i===1&&pose%3===0?-25:0),1,e(0,0,25,32,c)+e(0,8,16,11,cream),i*(pose%3===0?45:24)));
  }
  function actor(kind,sleep,pose){
    if(kind==='ptero')return pair(i=>flip(i,p('M0 5Q64-108 154-80L126-42 160-39Q119 51 24 79Z','#c77ef1',plum,4)))+e(0,43,47,67,'#a85ce0')+p('M-36-54L63-116 26-55Z',pink)+e(0,-7,79,71,'#e5a1f5')+face(sleep,0,.8)+p('M-22 8L0 57 22 8Z',gold);
    if(kind==='turtle')return pair(i=>flip(i,g(80,25,1,e(12,10,57,23,'#50c793'),36)))+
      e(0,35,107,79,'#217e7c')+e(0,21,98,68,'#63bf75')+e(0,66,79,44,'#ffdc7f')+e(0,-26,87,73,'#83ecac')+face(sleep,-25)+dot(-20,-69,7,'#39bd8d')+dot(0,-81,9,'#39bd8d');
    if(kind==='whale')return p('M-76-9Q-118-6-127-55Q-179-42-143-5Q-190 24-140 31Q-114 80-40 65','#549be6')+
      e(0,0,106,82,'#79b9fa')+p('M-94 34Q0 12 94 34Q67 80 0 82Q-67 80-94 34','#c0f0ff')+line('M0-82Q6-150-47-139M4-86Q11-137 40-116','#bbf7f8',10)+face(sleep);
    if(kind==='octopus')return loop(6,i=>g((i-2.5)*34,47,1,line('M0 0Q-17 68 20 38','#fa7ba9',29),i*18-50))+e(0,-9,95,89,'#ff95bb')+dot(26,-63,13,'#ffd3ce')+dot(47,-48,8,'#ffd3ce')+face(sleep);
    if(['bee','butterfly','ladybird'].includes(kind)){
      const wings=kind==='bee'?pair(i=>flip(i,g(63,-18,1,e(0,0,63,38,'#f4fcff'),-51))):
        pair(i=>flip(i,g(61,14,1,
          kind==='ladybird'?e(0,0,67,86,red)+dot(21,8,14,ink)+dot(-10,43,12,ink):
          e(23,-42,54,75,pose%2?'#f587cf':'#9774f5')+e(23,52,43,48,'#ffba61')+dot(31,-46,25,gold)+dot(35,51,17,red),21)));
      return wings+e(0,39,48,75,kind==='bee'?gold:ink)+(kind==='bee'?line('M-38 61H38M-28 88H28',ink,15):'')+
        pair(i=>flip(i,line('M24-66Q35-107 60-110',ink,6)+dot(60,-110,11,ink)))+
        e(0,-25,67,58,kind==='bee'?gold:'#ffdca6')+face(sleep,-22,.73);
    }
    if(['alien','robot','astro'].includes(kind)){
      const suit=kind==='alien'?mint:kind==='robot'?'#ffd35a':'#d0ebff';
      const head=kind==='robot'?p('M-98-55Q-98-80-73-80H73Q98-80 98-55V30Q98 52 68 52H-68Q-98 52-98 30Z',suit):e(0,-19,94,83,suit);
      return pair(i=>flip(i,line('M53 56L102 18',suit,26)+dot(103,14,17,red)+line('M26 76l14 35',suit,26)))+
        e(0,52,58,51,suit)+head+
        (kind==='astro'?e(0,-19,81,69,'#544681')+g(0,-23,.5,soft('kitten',sleep,pose)):
         line('M0-68V-116',suit,9)+dot(0,-116,15,pink)+face(sleep,-20))+
        star(0,72,.84,'#ee6689');
    }
    return soft(kind,sleep,pose);
  }
  function skyObject(kind,s){
    if(kind===0)return p('M-55 54V-28H55V54Z',cream)+pair(i=>flip(i,p('M23 51V-54H59V51Z','#ffc1d9')+p('M13-51L40-93 69-51Z',plum)+e(40,-26,8,13,blue)))+p('M-15 54V22Q0-10 15 22V54Z','#784e9a')+star(0,-27,1.3,gold);
    if(kind===1)return p('M-62 50V-27H62V50Z','#ffc486')+p('M-88-20L0-92 88-20Z',red)+p('M-25 50V14A25 25 0 0 1 25 14V50Z',plum)+dot(0,-33,14,cream);
    if(kind===2)return p('M-24 0L-65-25-57 28Z',gold2)+e(0,0,43,29,red)+eye(19,-4,.56)+line('M-8-24Q-24 5-7 24',cream,8);
    if(kind===3)return line('M0 50V-44','#177057',9)+p('M0 24Q-59 39-55-1Q-19-4 0 24Z','#178667')+flower(0,-36,2.4,s%2?pink:gold);
    if(kind===4)return dot(0,0,51,s%2?pink:gold)+line('M-41-18Q12 8 44-13M-40 17Q21 39 40 14','#ff9164',11)+line('M-51-13C-146 25-2 48 69 2Q92-22 51-16','#d6e5ff',8);
    if(kind===5)return line('M0 61Q12-8-8-64','#a56149',17)+loop(6,i=>g(-8,-62,1,p('M0 0Q43-42 90-7Q44 22 0 0',i%2?'#29a075':'#80d869'),60*i));
    if(kind===6)return pine(0,71,.87,s%2?'#1f7358':'#214d75');
    if(kind===7)return p('M0 51C-74-6-42-53 0-34C42-53 74-6 0 51',red)+p('M-35-42L-12-46 0-65 11-48 38-42 6-33 4-18-8-35Z','#3c9964')+loop(6,i=>e(-18+i%3*16,-12+Math.floor(i/3)*18,2,4,cream));
    return p('M-63 56V-27L0-80 63-27V56Z','#e55151')+line('M-72-23L0-90 72-23',white,12)+p('M-27 56V-7H27V56Z','#a63c51',white,5)+line('M-25 0L22 53M25 0L-22 53',white,5)+dot(0,-39,12,cream);
  }
  function setting(w,i){
    const [a,b,c,d]=base[w],night=[5,12,17].includes(i),dawn=[7,13,16].includes(i);
    const under=w===2,space=w===4;
    let art=skies(night?'#322565':dawn?'#f698a2':a,night?'#aa74ce':dawn?'#ffdf95':b);
    const x=(i%2?100:690)+(i*47%84)-36,y=95+i*17%83;
    if(under) art+=loop(9,j=>line(`M-5 ${j*11}q80 35 160 0t160 0t160 0t160 0t160 0`,'#ffffff3b',4));
    else if(!space) art+=night?dot(x,y,66,cream)+dot(x+23,y-20,58,'#573579'):dot(x,y,72,'#fff7e33d')+dot(x,y,59,'#ffdf75');
    if(!under&&!space){
      if(w===0||i===6)art+=rainbow(i%2?500:210,321,.87+i%4*.08);
      art+=cloud(76+i*53%253,98+i*17%148,.76)+cloud(552+i*71%248,104+i*43%152,.94);
    }
    art+=glints(night||space?40:12);
    if(w===5)art+=g(i%2?160:617,437,1,p('M-197 0L-52-208 39-211 200 0Z','#7e60a3')+p('M-80-169L-48-211 38-212 94-145 39-169 30-127-12-168-52-132Z','#ff8d48'));
    if(w===6)art+=loop(8,j=>pine((j*111+i*31)%850,429+j*17%62,.8+(j+i)%4*.23,j%2?'#32527d':'#4b8693'));
    if(under||space)art+=g(i%2?660:160,130+i*19%89,1.39,skyObject(w,i),i%2?18:-22);
    art+=hill(night?'#5c5290':c,night?'#3e4379':d);
    if(w===7) art+=p('M137 446H656L850 600H-62Z','#f78d8e')+loop(12,j=>line(`M${141+j*44} 453l${j*23-126} 150`,'#ffffff66',23))+loop(4,j=>line(`M${132-j*54} ${459+j*43}H${666+j*53}`,'#ffffff66',22));
    if(!under&&!space)art+=g(i%2?686:113,344+(i*29)%80,.91+i%3*.23,skyObject(w,i));
    if(w===8||w===1)art+=line('M0 446H800M0 476H800','#fff4d9',12)+loop(11,j=>line(`M${j*78} 417v78`,cream,17));
    if(space)art+=loop(12,j=>e(j*117%791,453+j*71%147,12+j*23%39,7+j*7%11,'#35286977'));
    else art+=sprig(60,546,1.18,d,-13)+sprig(718,560,1.31,night?'#3fabaf':'#148d87',20);
    if(under||i===1)art+=loop(20,j=>g(27+(j*113+i*41)%755,41+(j*83+i*67)%508,.41+(i+j)%5*.33,e(0,0,18,18,'#ffffff19','stroke="#d9ffff" stroke-width="2"')+dot(-6,-7,5,white)));
    return art;
  }
  // [actor, x, y, scale, tilt]. Supporting actors use their own positions,
  // rather than copying the foreground into a different colored background.
  const layouts=[
    [[0,395,319,1.75,-4]], [[1,295,340,1.53,10],[2,628,214,.77,-14]],
    [[2,515,340,1.46,12],[0,212,372,1.14,-8]], [[1,457,279,1.65,-9]],
    [[0,158,367,.99,-11],[1,413,293,1.49,3],[2,658,355,.95,11]],
    [[2,365,313,1.58,-18]], [[0,434,269,1.42,19],[1,184,409,.65,-14]],
    [[2,535,299,1.71,-7]], [[1,246,378,1.64,4],[0,609,333,1.04,-31]],
    [[0,392,343,1.58,0]], [[2,232,302,1.3,-17],[2,549,350,1.29,11]],
    [[1,358,335,1.7,-8],[2,657,399,.66,26]], [[0,242,325,1.44,-17],[2,576,237,1.02,13]],
    [[1,143,332,1.06,5],[2,390,382,1.16,-5],[0,644,316,1.03,-9]],
    [[2,423,324,1.66,8]], [[1,449,309,1.63,25]],
    [[0,529,362,1.41,12],[1,225,249,.93,-13]], [[2,275,352,1.47,-8],[1,588,409,.89,16]]
  ];
  function draw(w,i,small=false){
    const {cast,original}=worlds[w];
    if(!i&&original!==-1) return small?originals[original].replace('1600','400').replace('1200','300'):originals[original];
    let art=setting(w,i);
    if(i===6||i===11) art+=loop(4,j=>g(85+j*198,96+(j*29)%64,1,line('M0 48Q26 112-18 167',cream,4)+e(0,0,43,54,[red,gold,mint,plum][j])+e(-16,-24,8,13,white),j%2?12:-16));
    if(i===12||i===17)art+=loop(12,j=>g(j*117%831,55+j*31%100,1,dot(0,0,22,'#fff3c42b')+star(0,0,.8,gold)));
    if(i===7&&w!==2&&w!==4)art+=loop(4,j=>g(52+j*72,102+j%2*34,.7,line('M-20 1Q-9-9 0 0Q11-13 22-4',plum,6)));
    if(i===15)art+=loop(7,j=>line(`M${j*17} ${165+j*47}h${103+j*73%118}`,white,8));
    for(const [which,x,y,s,r] of layouts[i]){
      const head=actor(cast[which],i===5,i);
      art+=g(x,y,s,head,r);
    }
    if(i===4)art+=loop(8,j=>g(54+j*99,58+43*Math.sin(j/2),1,p('M-37-25L39-25 1 36Z',[gold,pink,mint,blue][j%4]),18-j*5));
    if(i===9)art+=g(392,157,1.4,p('M-48 18L-65-32-24-10 0-55 24-10 65-32 48 18Z',gold,'#cf763c',5)+dot(0,-14,10,red));
    if(i===3||i===16)art+=g(i===3?210:327,476,1.26,
      p('M-63-42H63V45H-63Z',i===3?gold2:red)+line('M0-39V45M-65-23H65',cream,14)+
      line('M0-38C-92-91 2-116 0-38C92-91-2-116 0-38',cream,9));
    if(i===5)art+=cloud(462,560,1.38)+cloud(226,557,1.09);
    if(i===8)art+=loop(4,j=>g(j*220+37,589,1,dot(0,0,124,'#4ca788')+dot(67,-57,76,'#58bd8a')+flower(25,-81,.91)));
    if(i===14)art+=loop(8,j=>flower(84+(j*91)%626,99+(j*109)%165,1.2,[white,pink,mint][j%3]));
    if(w===2||w===4)art+=loop(11,j=>star(57+j*127%740,455+j*59%142,.46+j%4*.26,j%2?white:gold));
    else art+=blooms(20,533);
    if(w===7||w===3||w===2)art+=g(704,487,.86,skyObject(w,i),14)+g(85,492,.72,skyObject(w,i+1),-13);
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${small?400:1600}" height="${small?300:1200}" viewBox="0 0 800 600" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
  return {worlds,draw,label};
})();
