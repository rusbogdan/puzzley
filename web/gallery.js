// Povestara: nine illustrated storybooks. Original characters drawn in SVG.
// Every storyboard row supplies its own staging. Never use translated titles
// or shelf position as save keys: the two permanent slugs identify each picture.
const Gallery=(()=>{
  const {ink,loop,g,e,dot,p,line,white,gold,pink,mint,berry,star,glints,cloud,eye,blush,flower,blooms,sprig,hill,rainbow,pine,skies,
    aqua,cream,navy,amber,coral,plum,lamp,ring,mirror,actor,chart,key,feather}=PictureBook;
  const worlds=[
    ['sunmoon','Aru & Nox','Aru și Nox',['🌈','★','✦'],['#ff719a','#ffc02f','#00c69e','#7359e5']],
    ['inn','Slipper Inn','Hanul în Papuci',['🐼','♥','🗝️'],['#ff774b','#fd5499','#8064ee']],
    ['school','Captain Mac','Căpitanul Mac',['🦆','🪶','✧'],['#129dec','#ffa545','#47dfbd']],
    ['verdis','Verdis','Verdis',['✿','🌸','❀'],['#fa387b','#fca92d','#9c54de']],
    ['miorava','Miorava','Miorava',['🐱','🐟','✦'],['#4e8dfe','#ffbd27','#a770fa']],
    ['tarsa','Tarsa Harbor','Portul Tarsa',['⚓','⛵','✹'],['#26ba7b','#f3794c','#58bae5']],
    ['tovela','Tovela','Tovela',['🍂','🍎','✦'],['#ee723f','#ffbb25','#b76ce7']],
    ['rail','Cloud Express','Trenul norilor',['🐑','🚂','♥'],['#fc6378','#a44fe1','#74ba4d']],
    ['ventara','Ventara','Ventara',['★','🪐','✧'],['#fdb020','#eb595b','#4fc084']]
  ].map(([slug,en,ro,glyphs,colors])=>({slug,name:[en,ro],glyphs,colors}));
  const poses={g:'greet',s:'skip',r:'rest',f:'fly',p:'point',c:'cheer',b:'read',k:'kneel',v:'show',l:'look',d:'dance',t:'sit'};
  // slug | English | Romanian | backdrop/time | story prop | actors
  // Aa,x,y,scale%,tilt°: first letter = cast, second = action. Negative scale
  // reverses facing. Later actors are drawn closer to the reader.
  const boards=[
`dawn|Aru|Aru|valley0|rainbow|As,397,333,155,-8
ribbon|Nox|Nox|ridge3|stream|Nf,445,317,-146,11
hello|First hello|Primul salut|valley1|motes|Ag,226,344,94,-5 Nv,588,361,-97,5
comet|The comet|Cometa|sky3|comet|Nl,316,374,119,-8
bridge|Golden path|Drum de aur|falls2|bridge|Ap,313,365,108,5 Bc,625,367,-88,-9
puddle|Puddle jump|Stropi|falls0|spray|Ns,437,295,-121,-14
daisy|Sun daisy|Margareta|garden1|flowers|Ak,341,362,113,5 Mg,658,384,-70,0
cloud|Cloud nap|Somn pufos|sky2|pillows|Ar,278,308,99,-3 Nr,586,341,-83,9
spiral|Sky dance|Dans pe cer|sky4|stream|Nd,534,332,-116,-18 Df,176,248,81,-11
apple|Apple race|La întrecere|orchard0|apples|As,452,342,132,-7 Rs,162,326,81,3
lake|Mirror lake|Lacul oglinzii|sea2|waves|Nt,507,343,-109,6 Mv,213,396,103,-7
horn|Glow|Licărire|ridge4|glow|Al,389,357,146,-3
garden|Tiny guest|Un musafir|forest0|butterflies|Av,315,346,107,-2 Ct,638,432,-74,-9
stars|Star map|Harta stelară|sky3|stars|Nb,518,351,-105,6 Lb,202,376,110,-6
breeze|Wind race|Cu vântul|ridge1|breeze|Af,526,259,-102,11 Nf,260,391,99,-4
keyhole|Open sky|Poarta cerului|valley4|portal|Bg,247,379,97,-5 Ap,575,361,-93,4
festival|Light parade|Parada|garden2|flags|Ac,181,359,78,-8 Bc,417,373,117,0 Nc,636,387,-69,0
goodnight|Good night|Noapte bună|sky3|moon|Nr,449,373,128,-7`,
`bambus|Bambus|Bambus|valley1|portal|Bg,410,336,149,-5
felt|Felt slippers|Papuci moi|inn0|feet|Bv,230,396,103,7
wake|Rise and shine|Bună ziua|inn1|sun|Cs,615,403,-99,5 Mg,208,420,74,-4
hall|Room of keys|Cheițe|keys2|goldkey|Bl,286,381,107,-10
turn|The right key|Cheia bună|door3|lock|Bp,257,398,107,-7 Sv,623,387,-111,6
jump|A green door|Ușa verde|hall1|portal|Bs,442,307,131,12
bag|Packed up|Bagajul|inn2|bag|Mb,177,408,83,-4 Bt,528,385,-109,4
broom|Floor polish|Curățenie|keys0|spark|Rk,428,339,151,-4
flew|Flying key|Cheia zboară|sky0|wingkey|Bf,264,387,109,-16 Vp,591,395,-83,2
quiet|Quiet room|În liniște|hall3|lantern|Cr,230,362,116,7 Br,540,374,-107,-6
porch|On the porch|Pe prispă|inn4|lantern|Tv,594,426,-83,4
pockets|Tiny mirror|Oglinda|keys1|mirrors|Mv,376,332,151,1
caravan|Off we go|La plimbare|inn0|flags|Bs,189,445,77,-8 Hs,671,453,-65,-3
repair|Patchwork|Peticel|hall2|slipper|Sk,278,365,126,-6 Bp,640,375,-93,4
rings|Portal rings|Cercuri verzi|door4|portal|Ac,488,341,-116,-5
plush|A cozy chair|La căldură|keys2|tea|Bt,396,330,143,3
step|One more step|Încă un pas|inn3|motes|Nl,233,386,87,0
night|Sleepy inn|Somn ușor|hall4|moon|Br,396,376,128,4`,
`captain|Commander Mac|Comandantul|academy0|feathers|Mv,394,336,163,-4
satchel|Feather bag|Trăistuța|hall2|feathers|Mg,302,354,142,6
flight|Flying lesson|Lecția de zbor|sky0|breeze|Mf,413,282,133,-17 Vf,660,409,-65,-12
finder|Hidden trail|Poteca|forest1|chart|Mb,499,357,-132,6
owl|Teacher Vela|Vela|academy1|books|Vp,241,337,121,-4 Mt,585,401,-98,8
mirror|Reflections|Reflexii|sea0|mirrors|Ml,371,355,-145,8
map|Map breeze|Vânt pe hartă|ridge2|breeze|Lb,532,358,-121,6 Mp,227,382,98,-2
page|New page|Pagina nouă|hall0|books|Mk,395,324,134,-13
maze|Lost in books|Între cărți|keys3|books|Cl,228,381,89,-8 Mv,552,341,-136,0
rain|Rain dance|În ploaie|falls4|rain|Md,393,354,139,3
bundle|Big delivery|Pachetul|academy0|parcel|Rs,238,390,97,2 Ms,562,390,-98,6
boat|Little boat|Bărcuță|sea1|boat|Mg,387,322,118,4
beak|Look up|În sus|sky2|wingkey|Ml,239,392,126,3 Bl,574,425,-86,4
race|School race|Cursa|academy2|flags|Ms,151,379,89,0 Zs,398,353,103,0 Ts,642,403,-69,3
glasses|Starlight|Stele|hall3|stars|Vb,507,353,-134,4
cheer|Well done|Bravo|academy1|flowers|Mc,411,313,161,-8
perch|Best friends|Prieteni|forest2|nest|Vg,286,320,105,-4 Mc,531,346,-89,4
badge|Captain’s star|Insigna|academy3|glow|Mv,481,321,-139,-6`,
`vela|Vela’s wings|Aripile Velei|forest0|feathers|Vf,417,308,158,-15
ladder|Tree house|Casa din copac|tree1|breeze|Vl,219,376,99,-4
shed|A gift|Un dar|garden2|feather|Mk,276,361,114,1 Vp,612,331,-91,6
nest|The nest|Cuibul|tree0|nest|Vt,396,293,119,4
secret|Secret seed|Sâmburele|forest3|sprout|Bk,410,350,137,-9
scent|Spring picnic|Picnic|garden0|tea|Zt,268,387,103,-1 Tt,546,375,-92,2
lesson|Whirlwind|Vârtejul|forest1|breeze|Vp,563,317,-118,6 Mf,226,382,83,-11
dew|Dew drops|Rouă|falls0|spray|Ck,293,374,117,-9 Rg,626,369,-93,3
wing|Little wings|Aripioare|garden1|butterflies|Al,461,334,-125,-6
burrow|An open door|Ușa din trunchi|tree2|portal|Bk,259,384,100,2
leaves|Leaf dance|Frunzele|forest2|leaves|Vd,435,312,-148,7
sprout|Grow tall|Mugurul|garden1|sprout|Sk,261,356,124,-9 Rp,597,367,-111,6
bridge|Holding hands|Împreună|falls0|bridge|Hg,193,393,70,-2 Lp,431,347,109,-2 Hs,668,392,-64,3
winter|Snow day|Ninsoare|tree4|snow|Vc,187,361,92,-7
dewlight|Fireflies|Licurici|forest3|motes|Nl,351,358,125,1
basket|Berry basket|Coșul cu fructe|garden2|basket|Vv,285,361,135,-6
hush|Soft landing|Aterizare|forest4|nest|Vr,373,337,151,7
lanterns|Night song|Cântec|tree3|lantern|Vg,227,347,115,2 Mr,582,426,-71,11`,
`siblings|Two cats|Doi pisoi|harbor0|fish|Zg,235,349,121,-4 Tv,561,356,-115,5
sima|Sima’s scarf|Fularul Simei|town1|flags|Cs,424,332,153,-8
azura|Azura|Azura|sea0|waves|Zd,392,329,143,-8
coal|Tăciune|Tăciune|town3|moon|Tl,409,353,-154,3
kite|Fish kite|Zmeul-pește|sky0|fish|Zp,246,403,99,-3 Tp,562,402,-94,4
whiskers|Whiskers|Mustăți|harbor1|breeze|Cv,345,356,136,-5
leap|Flying kitten|Pisoi în zbor|ridge2|comet|Zf,388,305,136,-12
friend|Little dragon|Dragonul|sky1|rainbow|Dg,394,317,-150,-4
perch|Roof patrol|Pe acoperiș|town2|birds|Tl,274,375,107,0 Cg,577,337,-115,5
splash|Wet paws|Lăbuțe ude|falls1|spray|Tk,373,321,135,0
basket|Who's there?|Cine-i?|harbor0|basket|Zt,525,312,-113,2 Cl,193,343,94,-3
ribbon|Blue ribbons|Panglici|town4|stream|Nf,522,277,-107,11 Zs,206,409,89,2
circle|Round and round|Un cerc|garden1|butterflies|Cd,210,353,84,6 Zd,428,341,91,5 Td,624,386,-77,6
purr|Nap time|La culcare|hall3|pillows|Tr,295,361,108,0 Zr,541,344,-101,7
scales|Dragon scales|Solzi|ridge4|stars|Df,510,249,-121,7 Tl,186,403,87,-3
gust|Strong breeze|Adiere|harbor2|fish|Cp,366,383,118,-9
ship|Afloat|Pe apă|sea2|boat|Tg,298,328,84,-4 Zc,505,301,-92,4
tails|Three tails|Trei codițe|town3|lantern|Zt,152,408,75,0 Cc,402,330,126,1 Tt,638,404,-75,4`,
`leia|Leia’s map|Harta Leiei|harbor0|compass|Lb,399,317,147,-5
builder|Steve|Steve|town1|tools|Sv,381,315,153,-4
balance|Balance|Balanța|harbor2|scales|Lp,223,352,107,-3 Mv,602,365,-95,6
cart|Rolling cart|Cărucior|town0|cart|Sk,223,349,114,0
bridge|Fit the plank|Scândura|harbor1|bridge|Sp,313,376,115,-4 Rv,617,397,-80,6
crew|All aboard|La bord|sea0|boat|Lg,276,307,101,-3 Mg,521,343,-77,3
blueprint|The plan|Planul|hall0|chart|Sb,532,314,-128,5
nail|Here to help|De ajutor|town2|tools|Rk,591,359,-104,3 Sk,267,387,112,0
towers|New school|Școala nouă|academy0|flags|Lg,207,378,103,-4 Sg,571,351,-118,4
storm|Beacon|Farul|harbor4|lantern|Lp,477,354,-121,-6
spring|Testing time|La probă|falls1|bridge|Ss,425,325,123,-6
supply|Supplies|Provizii|harbor0|parcel|Bv,203,357,89,1 Lp,535,331,-119,-4
rope|A sailor knot|Nodul|sea2|compass|Ll,273,356,138,-2
signal|Lookout|De veghe|ridge3|glow|Ml,224,362,98,1 Ll,554,338,-115,7
tiles|Red roof|Țigle roșii|academy1|tools|Sc,423,346,147,-5
wheels|Four wheels|Patru roți|town0|cart|Sg,177,394,94,4 Rt,539,325,-83,-3
market|Market day|La piață|harbor1|scales|Mg,172,425,76,0 Sc,598,353,-119,-5
anchor|Home port|Acasă|sea3|boat|Lb,410,285,116,2`,
`bip|Bip|Bip|orchard0|apples|Rg,411,311,154,-9
flash|Flashlight|Lanterna|forest3|glow|Rv,288,342,127,-8
broom|Handy broom|Mătura|hall1|leaves|Rk,379,343,140,-9
horn|Funny horn|Cornul haios|orchard2|flags|Rd,514,345,-129,5 Mc,204,406,83,4
route|The route|Traseu|garden0|chart|Rb,442,326,-148,2
ears|Listen|Ascultă|forest2|birds|Rl,244,333,118,-4 Vl,589,354,-105,3
pick|Picking apples|La cules|orchard1|basket|Rp,282,378,105,-7
ladder|Up the tree|Sus în pom|tree0|apples|Rf,229,298,103,-15
packing|Packing up|La pachet|hall0|parcel|Sp,195,389,89,0 Rt,572,343,-118,3
parcel|Fast delivery|Livrare|town0|cart|Rs,225,373,96,-10
bump|Bumpy road|Hopuri|ridge1|apples|Rs,498,309,-122,-7 Hs,217,395,84,2
farm|Little lamb|Mielușel|orchard0|sprout|Ht,394,359,150,1
seed|Plant a tree|Un pom nou|garden1|sprout|Rk,219,357,119,-6 Bv,619,387,-92,4
waltz|Apple waltz|Valsul|orchard2|apples|Cd,244,362,112,5 Rd,534,310,-122,9
sweep|Autumn|Toamnă|forest2|leaves|Rp,469,343,-124,4
arrival|One more box|Încă o cutie|inn2|parcel|Rg,182,368,101,-5
jam|Sweet picnic|Dulceață|garden0|tea|Rt,254,369,106,5 Zt,555,366,-108,2
night|The last light|Ultima lumină|orchard3|lantern|Rr,398,342,136,-6`,
`engine|The engine|Locomotiva|rail0|steam|Sg,171,384,102,3
flock|Woolly delay|Turma|rail1|flowers|Hs,166,418,77,-6 Ht,394,340,122,1 Hg,620,413,-76,4
ticket|Tickets please|Biletele|hall1|tickets|Mv,391,318,159,4
trouble|A loose wheel|Roata|rail2|wheel|Sk,218,347,128,-7
inspect|Inspection|Revizie|ridge0|tools|Sp,565,353,-129,0 Rl,190,377,86,-6
bell|Tiny bell|Clopoțel|garden1|butterflies|Hg,421,342,153,2
whistle|Whistle|Fluierul|rail0|steam|Mc,183,362,112,-4
patch|Toolbox|Trusa|hall2|tools|Sk,501,332,-125,-2 Rg,191,397,87,4
splish|River crossing|Râul|falls0|bridge|As,222,353,83,-5 Hs,558,363,-92,-2
sign|Which way?|Încotro?|rail4|lantern|Lb,249,355,112,0
parcel|Mail coach|Poșta|rail1|parcel|Rc,160,358,92,3
fast|Full steam|În viteză|sky2|breeze|Mf,260,277,113,-9 Vf,552,342,-122,8
boots|Warm feet|Papucei|inn0|feet|Ht,172,413,92,1
rain|Rainy tracks|Pe ploaie|rail4|rain|Np,222,349,89,-4
lift|Helping hand|Ajutor|rail0|wheel|Bp,189,375,92,-2
dream|Quiet coach|Vagon de vis|hall3|pillows|Hr,281,341,119,-6 Cr,550,379,-93,4
arrival|Station lights|Gara|rail3|flags|Sg,173,397,86,-9 Mg,350,431,-67,6
snow|Snow express|Prin zăpadă|rail3|snow|Hc,242,371,114,4`,
`night|Night voyage|Călătorie|sea3|boat|Lv,294,292,104,-4 Mg,513,319,-87,9
spark|Light keeper|Paznicul|sky4|stream|Nf,364,317,131,-13
gust|Crosswinds|Vânturi|ridge4|breeze|Mp,426,326,-145,-4
duet|Two lights|Două lumini|sky3|stream|Af,213,353,82,-10 Nf,564,275,-84,14
bubbles|Sea mist|Ceață|sea1|spray|Df,481,301,-151,14
lamp|A safe light|Lumină|harbor3|glow|Rg,213,357,112,2 Ll,567,349,-105,-6
tempest|Gentle rain|Ploaie lină|sky4|rain|Ap,377,354,135,4
wish|Make a wish|O dorință|ridge3|comet|Bl,482,376,-120,4
orbit|Orbits|Orbita|sky3|stars|Vf,326,272,124,3 Mf,608,371,-82,-8
dawn|Clear skies|Cer senin|sea0|rainbow|Ac,433,360,-126,6
secret|Moon key|Cheia lunii|door3|wingkey|Bl,296,386,111,-4
light|Star compass|Busola|sky3|compass|Lp,241,372,128,-3
ship|Dream boat|Barca de vis|sea2|boat|Bt,377,312,124,0
tale|A story|O poveste|hall3|books|Vb,239,337,118,0 Bt,569,370,-91,-7
together|Friendly glow|Prietenie|garden2|motes|Nt,193,376,73,-7 Br,417,357,107,-1 At,641,390,-71,3
ladder|Star bridge|Pod de stele|falls3|bridge|Zs,225,345,94,-5 Ts,540,374,-87,9
sky|Silver mane|Coama de argint|sky3|moon|Nl,455,372,-132,-5
home|Sweet dreams|Vise plăcute|inn3|motes|Br,187,407,83,3 Mr,624,438,-65,8`
  ].map(rows=>rows.split('\n').map(row=>{
    const [slug,en,ro,set,prop,cast]=row.split('|');
    return {slug,title:[en,ro],spot:set.slice(0,-1),time:Number(set.slice(-1)),prop,
      cast:cast.split(' ').map(item=>{
        const [code,...nums]=item.split(',');
        return {who:code[0],pose:poses[code[1]],stage:nums.map(Number)};
      })};
  }));
  const id=(w,i)=>worlds[w].slug+'/'+boards[w][i].slug;
  const label=(w,i,locale)=>boards[w][i].title[locale];
// Backdrops use the illustrated objects below in different settings. The seed
  // varies only secondary details; cast, action and shot are in the boards above.
  const palette=[
    ['#56caff','#ffe6f4','#89dec1','#27b58b'],['#ffaba2','#ffe695','#a5d97c','#58b279'],
    ['#8c7ae5','#ffb888','#b090dd','#526aae'],['#1e215c','#7358bf','#5d4f9b','#323778'],
    ['#495fa7','#e7c7fc','#5194b4','#276b88']
  ];
  const apple=(x,y,s)=>g(x,y,s,dot(-8,0,20,'#fc5c62')+dot(8,0,21,'#ef4f55')+
    line('M0-11l7-21','#944c4a',6)+p('M2-20Q-27-16-21-38Q1-43 2-20','#147d63')+dot(-15,-6,5,'#ffb182'));
  const leaf=(x,y,s,r,c)=>g(x,y,s,p('M-25 3Q-3-30 27-9Q13 22-25 3Z',c)+line('M-28 6L14-6',cream,2),r);
  const windowAt=(x,y,s)=>g(x,y,s,
    p('M-19 28V-7A19 19 0 0 1 19-7V28Z','#fff2a1','#8c494f',5)+line('M0-23V26M-18 2H18','#ec9451',4));
  const cottage=(x,y,s,c,roof)=>g(x,y,s,p('M-76-67H76V54H-76Z',c,plum,5)+
    p('M-100-55L0-153 100-55Z',roof,plum,5)+p('M-21 54V8A21 21 0 0 1 21 8V54Z',plum)+
    windowAt(46,-17,.75)+windowAt(-46,-17,.75)+dot(0,-95,16,cream)+dot(0,-95,10,blue));
  const blue='#44b9e8';
  const shoes=()=>p('M-54-9Q-82-47-114-13Q-125 24-66 26H47Q60 17 42-16Q27-33 10-19Z',coral,'#8e4457',5)+
    line('M-101 18Q-28 31 44 20',cream,9)+e(-17,-18,30,10,cream)+flower(-71,-16,.6);
  const inn=()=>g(0,0,1.14,
    p('M-118-100L-120-168H-83V-100Z',coral,plum,4)+
    g(-71,123,.79,shoes(),-9)+g(85,123,.81,mirror(shoes()),11)+
    p('M-148-96H148V95Q0 121-148 95Z','#ffd451',plum,6)+
    p('M-174-62Q-151-125-94-152L-16-175 124-134 176-60Z','#e2546b',plum,6)+
    p('M-56-60L0-145 60-60Z','#ffd65f',plum,5)+windowAt(0,-88,.7)+
    line('M-146 14Q0 29 147 12','#df864a',11)+
    loop(4,i=>windowAt(-110+i*73,-26,.86))+windowAt(-91,58,1.14)+windowAt(91,58,1.14)+
    p('M-33 105V56A33 32 0 0 1 33 56V105Z','#289788',plum,4)+key(2,66,.74,-9)+
    dot(-103,-192,17,white)+dot(-125,-220,23,'#ffffffaa')+dot(-154,-245,33,'#ffffff68'));
  const wheel=(x,y,s)=>g(x,y,s,dot(0,0,48,navy)+dot(0,0,37,coral)+
    loop(6,i=>g(0,0,1,line('M0 0V-35',cream,5),i*60))+dot(0,0,12,gold));
  const train=()=>p('M-170-42H25V-152H148V64H-170Z',coral,navy,6)+
    p('M-152-50V-113H-175V-145H-96V-113H-116V-50Z',navy)+
    line('M10-152H162',navy,21)+windowAt(85,-88,1.68)+p('M-166-55H20V30H-166Z',aqua,navy,6)+
    line('M-182 47H163','#782f59',17)+wheel(-115,62,.84)+wheel(-22,62,.84)+wheel(92,62,1.08)+lamp(-163,-14,34,gold);
  const ship=(x,y,s)=>g(x,y,s,line('M0 0V-173',navy,7)+p('M-8-167L-91-12H-8Z',white)+
    p('M8-141L84-12H8Z',pink)+p('M-108-5H104L61 43H-65Z','#934c57',navy,5)+
    line('M-81 6H84',gold,9)+dot(0,23,9,mint));
  const tree=(x,y,s,orchard,seed)=>g(x,y,s,
    p('M-45 0Q-16-84-50-214L2-197 37-232Q15-41 54 0','#915443')+
    line('M-3-169L-70-250M-9-180L58-268','#935035',22)+
    loop(6,i=>dot(Math.cos(i)*66,-257+Math.sin(i)*68,78,i%2?'#158d74':'#2eae71'))+
    dot(0,-287,102,'#68bf62')+loop(12,i=>e(-91+(i*43+seed)%178,-251-(i*31+seed)%111,13,6,'#a8e773'))+
    (orchard?loop(11,i=>apple(-100+i*79%206,-211-(i*43+seed)%133,.62)):''));
  const blossom=(x,y,s)=>g(x,y,s,line('M0 0Q-14-52 2-87','#27835a',9)+
    leaf(-26,-31,.9,35,'#33a26c')+leaf(17,-51,.81,-36,'#38bc85')+flower(0,-93,1.94,pink));
  function backdrop(spot,time,j){
    const [sky,light,back,grass]=palette[time],dark=time>=3;
    let art=skies(sky,light);
    const x=j%2?108+j%83:612+j%72;
    if(dark)art+=glints(48)+dot(x,102,77,'#ffffff16')+dot(x,102,56,'#fff6b8')+dot(x+22,84,54,sky);
    else art+=dot(x,109,91,'#ffffff29')+dot(x,109,65,'#fff28d')+glints(14);
    art+=`<g opacity="${dark?.27:.84}">`+cloud(53+j%202,121+j%74,.79)+cloud(640+j%145,117+(j*13)%100,.94)+'</g>';
    if(spot==='sky')return art+cloud(0,478,1.62)+cloud(673,527,1.99)+cloud(287,608,1.66)+cloud(35,601,1.9)+cloud(525,623,1.55);
    if(['keys','hall','door'].includes(spot)){
      art+=p('M0 0H800V600H0Z',dark?'#38275b':'#d18b80')+loop(13,i=>line(`M${i*67} 0v600`,'#6633552b',8))+
        p('M0 0Q75 96 205 49Q409 112 584 49Q717 101 800 0Z',berry)+
        p('M0 434H800V600H0Z',dark?'#6e4a77':'#f1bc8a')+
        loop(11,i=>line(`M${80*i} 434l${(i-5)*57} 177`,'#72385247',4))+
        e(400,490,330,71,'#a75175')+e(400,487,275,51,'#ef878b');
      if(spot!=='keys')art+=p('M285 431V175A115 115 0 0 1 515 175V431Z',sky,'#713c60',19)+
        dot(365,175,46,'#fff7b2')+cloud(449,271,.5)+line('M400 75V420M285 236H510','#74466d',13);
      for(const side of [0,1]) art+=g(143+side*522,196,1,
        p('M-108-120H108V189H-108Z','#814754','#69344b',10)+
        loop(3,r=>line(`M-105 ${r*94-12}h210`,'#fcbd76',11)+
          (spot==='keys'||(r+side)%2===0?loop(3,i=>key(-65+i*64,r*94-65,.86,i%2?11:-12)):
            loop(7,i=>line(`M${-82+i*27} ${r*94-29}v-${35+i*13%32}`,[aqua,pink,blue,gold][i%4],21)))));
      return art;
    }
    art+=hill(back,grass);
    if(['ridge','falls','rail','valley'].includes(spot)){
      for(let i=0;i<5;i++){
        const height=143+(i*63+j*7)%137;
        art+=g(i*202,393,1,p(`M-188 0L0-${height} 184 0Z`,i%2?back:'#696bb1')+
          p(`M0-${height}l48 ${height*.27}-32-13-18 23-19-24-28 12Z`,'#f3edff'));
      }
      art+=p('M0 410Q257 322 452 419T800 388V600H0Z',grass);
    }
    if(['town','harbor','academy'].includes(spot)){
      for(let i=0;i<7;i++)art+=cottage(31+i*130,313-i*23%67,.71+i%3*.13,[cream,pink,gold][i%3],[coral,berry,navy][i%3]);
      if(spot==='academy')art+=cottage(370,290,1.52,cream,plum)+cottage(478,319,1.26,'#d7c6f9',plum)+
        line('M370 65V11',navy,6)+p('M370 11L445 29 370 47Z',coral);
    }
    if(spot==='sea'||spot==='harbor'||spot==='falls'){
      art+=p('M0 317Q90 297 178 324T357 323T535 323T713 321L800 317V600H0Z',dark?'#24438e':'#27b7cc')+
        loop(32,i=>line(`M${(j+i*71)%793} ${356+i*37%234}q22 9 44-1`,'#dcffff99',5));
      if(spot==='sea')art+=ship(115,327,.68)+ship(693,321,.47);
      if(spot==='falls')art+=p('M300 204Q400 178 513 202L580 397Q430 467 224 393Z','#6ed5ed')+
        loop(8,i=>line(`M${311+i*26} 219l${(i-4)*14} ${85+i*33%81}`,'#d6ffffa0',9))+
        cloud(420,420,1.48)+p('M0 393Q85 360 207 428L238 600H0ZM800 406Q651 388 557 442L490 600H800Z',grass);
      if(spot==='harbor')art+=p('M0 446H800V600H0Z','#ae6b51')+
        loop(12,i=>line(`M${i*70} 448l${(i-5)*37} 154`,'#783f49',5))+line('M0 450H800','#f7b578',15);
    }
    if(['forest','orchard','tree','inn'].includes(spot)){
      for(let i=0;i<11;i++)art+=pine(i*83,398+(i*37)%77,.62+(i+j)%5*.145,dark?'#1e4858':'#25847c');
      if(spot!=='inn'){
        art+=tree(63,482,.94+j%5*.07,spot==='orchard',j)+tree(744,450,.8+j%3*.17,spot==='orchard',j+47);
        if(spot==='tree')art+=tree(528,538,1.41,false,j)+cottage(534,236,1.19,gold,plum)+
          line('M403 295H678M572 299L613 528M622 299L664 522','#744655',17)+
          loop(6,i=>line(`M${577+i*7} ${319+i*36}h48`,'#e5a667',8));
      }else art+=g(459,272,1.25,inn(),j%2?4:-5);
      art+=sprig(72,567,1.16,'#168767',-14)+sprig(731,547,1.21,'#218b74',25);
    }
    if(spot==='rail')art+=loop(15,i=>line(`M${i*58} 419l-24 109`,'#975449',24))+
      line('M0 431H800M0 507H800','#42476a',16)+line('M0 429H800M0 504H800','#b3def0',5)+g(534,322,1.34,train());
    if(spot==='garden')art+=loop(9,i=>blossom(i*106+9,535,.79+((i*3+j)%7)*.21));
    return art;
  }
  function prop(kind,j){
    const x=j%2?129:677;
    switch(kind){
      case 'rainbow':return rainbow(395,473,1.46)+cloud(65,470,1.1)+cloud(704,464,1);
      case 'stream':return loop(4,i=>line(`M-42 ${207+i*21}C201-96 357 537 863 ${97+i*27}`,['#4080f2','#51c9ff','#80efff','#dbfffd'][i],19-i*3));
      case 'glow':return loop(13,i=>g(397,290,1,p('M-13 0L-64-617 53-607Z','#fff49550'),i*360/13))+glints(25);
      case 'motes':return loop(22,i=>lamp(30+i*119%741,39+i*63%506,12+i%4*6,'#fffaa5'));
      case 'stars':return loop(18,i=>g(33+i*89%747,62+i*43%360,1,star(0,0,1.3,gold)+ring(0,0,34,'#ffffff54',3)));
      case 'comet':return line('M863-9Q426-20 174 189','#ffc259',28)+line('M805 0Q429-11 184 179','#fff999',12)+lamp(178,184,109,'#fff789');
      case 'bridge':return line('M-20 517Q399 289 820 517','#804050',67)+loop(16,i=>line(`M${i*54} ${419+1.6*(i-7.5)**2}v-42`,'#efad5f',43))+
        line('M0 356Q414 148 800 356','#a86453',10)+loop(9,i=>line(`M${i*100} ${255+6*(i-4)**2}v128`,'#975145',13));
      case 'spray':return loop(25,i=>g(13+i*121%776,87+i*167%466,.3+i%5*.22,dot(0,0,21,'#c7ffff42')+ring(0,0,21,white,3)+dot(-6,-8,6,white)));
      case 'waves':return loop(5,i=>line(`M0 ${332+i*47}q40 41 80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0`,'#a9f4f4',7));
      case 'flowers':return loop(10,i=>flower(52+i*161%724,75+i*47%419,1.02+i%4*.38,[coral,pink,gold,white][i%4]));
      case 'moon':return lamp(x,110,119,'#fff6c1')+dot(x,111,85,'#fff2b1')+dot(x+37,87,74,'#6954a2')+star(x+21,108,1.7);
      case 'breeze':return line('M-43 262C122 293 249 71 135 75C32 78 339 302 534 161S818 152 751 193Q708 219 655 136','#e6fbff',11)+
        loop(7,i=>feather(60+i*113,100+i*43%174,.42+i%3*.16,43*i));
      case 'wings':case 'birds':return loop(9,i=>g(43+i*93,122+Math.sin(i)*72,.7+i%4*.16,line('M-29 0Q-8-19 0 0Q8-19 30 0',navy,6)));
      case 'portal':return e(411,267,238,238,'#155f71a0')+loop(4,i=>ring(411,267,191+i*17,['#fcffa3','#71ffc5','#15d2a4','#efffa6'][i],11))+
        loop(14,i=>g(411,267,1,star(0,-234,1.4),i*360/14));
      case 'flags':return line('M-10 14Q386 185 817 16',navy,5)+loop(12,i=>g(i*69+11,21+81*Math.sin(i/11*Math.PI),1,p('M-26 0H26L1 55Z',[coral,mint,gold,white][i%4]),18-i*3));
      case 'goldkey':return key(631,240,2.4,32)+lamp(568,143,45,'#ffef7f');
      case 'lock':return dot(400,231,96,gold)+dot(400,223,31,navy)+p('M380 234H420L439 306H364Z',navy);
      case 'wingkey':return g(576,151,1,feather(-67,0,1.2,-55)+feather(76,-12,1.2,45)+key(0,6,1.67,28),12);
      case 'sun':return lamp(93,92,95,'#fff990')+glints(17);
      case 'spark':case 'mirrors':return loop(8,i=>g(49+i*103,91+i*73%265,1,dot(0,0,38,gold)+dot(0,0,31,'#70daed')+star(-13,-12,.9)));
      case 'feather':return feather(423,142,2.31,55)+lamp(520,115,40,'#ffec85');
      case 'feathers':return loop(8,i=>feather(64+i*117%735,71+i*37%327,.75+i%3*.28,i*81,i%2?white:'#ffe58f'));
      case 'butterflies':return loop(10,i=>g(57+i*149%735,84+i*93%323,.6+i%3*.25,e(-14,-4,15,21,pink)+e(14,-4,15,21,gold)+e(0,9,5,21,ink),i*46));
      case 'leaves':return loop(27,i=>leaf(17+i*117%788,42+i*79%516,.6+i%4*.34,i*37,[amber,gold,coral][i%3]));
      case 'rain':case 'snow':return loop(78,i=>g(13+i*129%811,18+i*47%582,1,kind==='snow'?dot(0,0,i%5+3,white):line('M0 0l-7 21','#b4f8ff',4)));
      case 'fish':return g(433,146,1.08,line('M-91 13Q-375 92-277 205T-336 314',white,6)+p('M-72-9L-148-76-136 42Z',gold)+
        p('M-99-9Q-1-133 121 0Q29 110-99-9',coral,plum,5)+line('M-60-33Q-79-11-53 22M-23-54Q-61-12-19 40M9-53Q-26 0 7 47',cream,12)+
        eye(64,-13,.8)+line('M87 7l77-15M84 16l77 11M80 24l69 36',ink,4),-12);
      case 'steam':return loop(6,i=>dot(351+i*75,96-i*11,29+i*6,'#ffffffbc'));
      case 'lantern':return loop(5,i=>g(79+i*163,65+i*13%57,1,line('M0-128V-22',navy,4)+lamp(0,0,65,'#fff596')+p('M-21-23H21V25H-21Z','#ffde72','#b25a46',5)+star(0,0,.7)));
      case 'books':return loop(4,i=>g(95+i*193,97+i*23%61,1,p('M-56-35Q-18-43 0-22Q21-43 56-35V22Q21 15 0 37Q-24 14-56 22Z',cream,berry,5)+line('M0-23V33',berry,4),i%2?21:-14));
      case 'tickets':return loop(9,i=>g(43+i*91,84+i*41%299,1,p('M-42-21H43V21H-42Z',i%2?mint:cream,berry,4)+star(0,0,.8,berry),i*57));
      case 'compass':return g(617,188,1,dot(0,0,93,gold)+dot(0,0,80,navy)+loop(8,i=>g(0,0,1,line('M0-67v12',white,4),i*45))+p('M0-51L16 0 0 51-16 0Z',cream)+p('M0-51L16 0H-16Z',coral),27);
      case 'scales':return line('M391 119V506M215 179H563',navy,17)+dot(391,141,25,gold)+
        loop(2,i=>g(215+348*i,179,1,line('M-73 140L0 0 73 140',navy,6)+p('M-84 131H84Q0 247-84 131Z',gold,navy,4)));
      default:return '';
    }
  }
  function front(kind,j){
    switch(kind){
      case 'boat':return g(400,432,1,p('M-264-30Q0 8 264-30L194 75Q0 115-200 75Z','#a25b55',navy,8)+
        line('M-253-22Q0 12 253-22',gold,19)+loop(5,i=>dot(-170+i*85,33,23,cream)+dot(-170+i*85,33,16,aqua))+
        line('M-392 94q97-17 163 2t158 0t158 0t158 0t157 0','#72e6f4',30));
      case 'pillows':return cloud(187,555,1.05)+cloud(627,557,1.45)+cloud(379,590,1.35);
      case 'slipper':return g(466,487,1.39,shoes(),-7);
      case 'feet':return g(115,544,.76,shoes())+g(674,528,.8,mirror(shoes()));
      case 'wheel':return wheel(557,411,2.12);
      case 'cart':return g(526,425,1,p('M-163-62H167L136 48H-136Z','#eb9456',navy,7)+line('M-167-35H163M-150 8H154',gold,12)+wheel(-94,56,.9)+wheel(94,56,.9)+line('M-160-37L-262-104',navy,14));
      case 'tools':return g(408,501,1,p('M-117-61H119V36H-117Z',coral,navy,6)+line('M-38-59V-92H38V-59',navy,12)+line('M-117-15H119',navy,7)+p('M-23-36H22V9H-23Z',gold));
      case 'sprout':return blossom(401,527,1.05);
      case 'basket':case 'nest':return g(kind==='nest'?408:527,482,1,
        (kind==='basket'?line('M-91-11C-66-172 65-172 96-12','#8d533d',11)+loop(4,i=>apple(-74+i*48,-35,.92)):'')+
        p('M-141-23H141L88 49H-98Z','#b27452','#764639',7)+
        loop(5,i=>line(`M${-94+i*44}-6l24 35`,'#e9b869',10)));
      case 'chart':return chart(233,456,1.37,7);
      case 'apples':return loop(6,i=>apple(72+i*134,510+i*23%64,.74+i%3*.2));
      case 'tea':return g(396,514,1,e(0,0,266,48,'#ec6987')+loop(6,i=>line(`M${-187+i*73}-31v59`,'#ffd9a9',10))+
        loop(2,i=>g(-83+i*161,-48,1,ring(38,1,17,cream,8)+p('M-40-18H40Q37 43 0 43Q-37 43-40-18Z',cream)+e(0,-15,36,9,'#a25346'))));
      case 'bag':case 'parcel':return g(j%2?553:292,457,1,p('M-84-56H84V60H-84Z',kind==='bag'?berry:'#f4a54d',navy,5)+
        line('M-85-7H85M0-56V60',cream,14)+p('M0-54Q-74-117-71-68Q-74-37 0-54Q70-28 67-77Q60-113 0-54',pink));
      default:return '';
    }
  }
  function draw(w,i,small=false){
    const {cast,spot,time,prop:item}=boards[w][i],j=(w+1)*137+i*73;
    let art=backdrop(spot,time,j)+prop(item,j);
    for(const {who,pose,stage:[x,y,scale,tilt]} of cast){
      if(pose!=='fly'&&spot!=='sky'&&item!=='boat')art+=e(x,Math.min(556,y+Math.abs(scale)*1.23),Math.abs(scale)*.84,Math.abs(scale)*.14,'#291a5e26');
      const body=actor(who,pose);
      art+=g(x,y,Math.abs(scale)/100,scale<0?mirror(body):body,tilt);
    }
    if(['valley','forest','orchard','garden'].includes(spot))art+=blooms(20,540);
    art+=front(item,j);
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${small?400:1600}" height="${small?300:1200}" viewBox="0 0 800 600" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
  return {worlds,id,draw,label};
})();
