// Povestara: nine illustrated storybooks. Original characters drawn in SVG.
// Every storyboard row supplies its own staging. Never use translated titles
// or shelf position as save keys: the two permanent slugs identify each picture.
const Gallery=(()=>{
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
  const poses={w:'watch',g:'greet',s:'skip',r:'rest',f:'fly',p:'point',c:'cheer',b:'read',k:'kneel',v:'show',l:'look',d:'dance',t:'sit'};
  // slug | English | Romanian | backdrop/time | story prop | actors
  // Aa,x,y,scale%,tilt°: first letter = cast, second = action. Negative scale
  // reverses facing. Later actors are drawn closer to the reader.
  const boards=[
`dawn|Aru|Aru|valley0|rainbow|As,401,321,155,-8
ribbon|Nox|Nox|ridge3|stream|Nf,479,305,-141,8
hello|First hello|Primul salut|valley1|motes|Ag,224,381,99,5 Nv,579,377,-103,-6
comet|The comet|Cometa|sky3|comet|Nl,229,430,102,-8
bridge|Golden path|Drum de aur|falls2|bridge|Ap,287,374,88,6 Bc,598,373,-80,-10
puddle|Puddle jump|Stropi|falls0|spray|Ns,429,273,-138,-8
daisy|Sun daisy|Margareta|garden1|flowers|Ak,284,318,117,6 Mg,648,413,-62,-6
cloud|Cloud nap|Somn pufos|sky2|pillows|Ar,237,326,108,-3 Nr,567,359,-93,4
spiral|Sky dance|Dans pe cer|sky4|stream|Nd,528,287,-103,-16 Df,182,193,78,-16
apple|Apple race|La întrecere|orchard0|apples|As,509,292,127,-9 Rs,133,381,81,-3
lake|Mirror lake|Lacul oglinzii|sea2|waves|Nt,491,319,-101,1 Mv,202,373,90,-7
horn|Glow|Licărire|ridge4|glow|Al,389,360,151,-7
garden|Tiny guest|Un musafir|forest0|butterflies|Av,327,398,97,-2 Ct,653,435,-70,-9
stars|Star map|Harta stelară|sky3|stars|Nb,608,373,-89,8 Lb,217,373,104,-4
breeze|Wind race|Cu vântul|ridge1|breeze|Af,548,184,-75,5 Nf,269,397,101,-9
keyhole|Open sky|Poarta cerului|valley4|portal|Bg,260,363,78,-5 Ap,579,381,-91,3
festival|Light parade|Parada|garden2|flags|Ac,187,361,72,-6 Bc,393,338,104,0 Nc,625,371,-72,5
goodnight|Good night|Noapte bună|sky3|moon|Nr,486,300,-138,-6`,
`bambus|Bambus|Bambus|valley1|portal|Bg,412,321,143,-8
felt|Felt slippers|Papuci moi|inn0|feet|Bv,173,414,94,6
wake|Rise and shine|Bună ziua|inn1|sun|Cs,604,409,-92,5 Mg,186,439,64,-4
hall|Room of keys|Cheițe|keys2|goldkey|Bl,261,380,116,-8
turn|The right key|Cheia bună|door3|lock|Bp,205,379,102,-8 Sv,631,373,-95,5
jump|A green door|Ușa verde|hall1|portal|Bs,441,298,128,12
bag|Packed up|Bagajul|inn2|bag|Mb,174,422,81,-4 Bt,606,364,-111,6
broom|Floor polish|Curățenie|keys0|spark|Rk,326,321,148,5
flew|Flying key|Cheia zboară|sky0|wingkey|Bf,212,350,112,-11 Vp,612,379,-84,5
quiet|Quiet room|În liniște|hall3|lantern|Cr,219,343,112,8 Br,517,361,-97,-6
porch|On the porch|Pe prispă|inn4|lantern|Tv,637,404,-94,8
pockets|Tiny mirror|Oglinda|keys1|mirrors|Mv,343,330,158,-6
caravan|Off we go|La plimbare|inn0|flags|Bs,182,402,93,-10 Hs,664,461,-67,-3
repair|Patchwork|Peticel|hall2|slipper|Sk,206,339,114,-4 Bp,643,387,-82,3
rings|Portal rings|Cercuri verzi|door4|portal|Ac,491,361,-117,-4
plush|A cozy chair|La căldură|keys2|tea|Bt,435,337,136,3
step|One more step|Încă un pas|inn3|motes|Nl,210,400,86,3
night|Sleepy inn|Somn ușor|hall4|moon|Br,354,325,129,4`,
`captain|Commander Mac|Comandantul|academy0|feathers|Mv,385,324,159,-4
satchel|Feather bag|Trăistuța|hall2|feathers|Mg,264,346,134,3
flight|Flying lesson|Lecția de zbor|sky0|breeze|Mf,316,230,123,-11 Vf,635,421,-67,-12
finder|Hidden trail|Poteca|forest1|chart|Mb,525,329,-143,9
owl|Teacher Vela|Vela|academy1|books|Vp,246,337,103,-4 Mt,572,413,-83,10
mirror|Reflections|Reflexii|sea0|mirrors|Ml,463,323,-144,5
map|Map breeze|Vânt pe hartă|ridge2|breeze|Lb,568,355,-112,2 Mp,213,396,84,-1
page|New page|Pagina nouă|hall0|books|Mk,384,305,141,-10
maze|Lost in books|Între cărți|keys3|books|Cl,176,372,89,-8 Mv,576,345,-129,0
rain|Rain dance|În ploaie|falls4|rain|Md,369,346,135,2
bundle|Big delivery|Pachetul|academy0|parcel|Rs,205,368,98,2 Ms,587,385,-87,6
boat|Little boat|Bărcuță|sea1|boat|Mg,437,296,111,5
beak|Look up|În sus|sky2|wingkey|Ml,207,388,115,3 Bw,601,456,-124,3
race|School race|Cursa|academy2|flags|Ms,154,343,78,0 Zs,425,318,87,0 Ts,657,405,69,6
glasses|Starlight|Stele|hall3|stars|Vb,492,341,-133,5
cheer|Well done|Bravo|academy1|flowers|Mc,428,300,155,-8
perch|Best friends|Prieteni|forest2|nest|Vg,273,313,101,-2 Mc,534,356,-92,4
badge|Captain’s star|Insigna|academy3|glow|Mv,479,372,-186,-6`,
`vela|Vela’s wings|Aripile Velei|forest0|feathers|Vf,417,285,150,-11
ladder|Tree house|Casa din copac|tree1|breeze|Vw,155,431,114,-6
shed|A gift|Un dar|garden2|feather|Mk,222,354,117,1 Vp,620,366,-84,6
nest|The nest|Cuibul|tree0|nest|Vt,398,271,123,4
secret|Secret seed|Sâmburele|forest3|sprout|Bk,305,342,132,-4
scent|Spring picnic|Picnic|garden0|tea|Zt,208,360,109,-1 Tt,601,366,-100,4
lesson|Whirlwind|Vârtejul|forest1|breeze|Vp,572,288,-107,5 Mf,202,375,87,-10
dew|Dew drops|Rouă|falls0|spray|Ck,258,375,104,-8 Rg,596,364,-94,1
wing|Little wings|Aripioare|garden1|butterflies|Al,481,358,-134,-3
burrow|An open door|Ușa din trunchi|tree2|portal|Bk,204,372,91,3
leaves|Leaf dance|Frunzele|forest2|leaves|Vd,417,281,-134,6
sprout|Grow tall|Mugurul|garden1|sprout|Sk,196,348,115,-7 Rp,626,365,-93,3
bridge|Holding hands|Împreună|falls0|bridge|Hg,198,371,77,-3 Lp,392,367,94,-2 Hs,585,383,-73,6
winter|Snow day|Ninsoare|tree4|snow|Vc,175,358,77,-6
dewlight|Fireflies|Licurici|forest3|motes|Nl,399,367,126,2
basket|Berry basket|Coșul cu fructe|garden2|basket|Vv,272,348,109,-6
hush|Soft landing|Aterizare|forest4|nest|Vr,409,318,146,7
lanterns|Night song|Cântec|tree3|lantern|Vg,238,351,97,5 Mr,607,424,-62,6`,
`siblings|Two cats|Doi pisoi|harbor0|fish|Zg,222,347,109,-5 Tv,587,362,-111,3
sima|Sima’s scarf|Fularul Simei|town1|flags|Cs,451,295,142,-6
azura|Azura|Azura|sea0|waves|Zd,396,299,150,-10
coal|Tăciune|Tăciune|town3|moon|Tl,458,339,-151,3
kite|Fish kite|Zmeul-pește|sky0|fish|Zp,190,418,89,-1 Tp,616,419,-82,4
whiskers|Whiskers|Mustăți|harbor1|breeze|Cv,384,344,163,-3
leap|Flying kitten|Pisoi în zbor|ridge2|comet|Zf,357,267,125,-14
friend|Little dragon|Dragonul|sky1|rainbow|Dg,429,309,-142,-3
perch|Roof patrol|Pe acoperiș|town2|birds|Tw,201,446,133,-2 Cg,577,330,-103,8
splash|Wet paws|Lăbuțe ude|falls1|spray|Tk,351,303,145,5
basket|Who's there?|Cine-i?|harbor0|basket|Zt,547,312,-111,4 Cl,167,355,98,-2
ribbon|Blue ribbons|Panglici|town4|stream|Nf,523,251,-98,11 Zs,203,412,81,4
circle|Round and round|Un cerc|garden1|butterflies|Cd,185,334,84,6 Zd,403,317,86,5 Td,628,367,-74,6
purr|Nap time|La culcare|hall3|pillows|Tr,287,331,117,6 Zr,564,329,-93,7
scales|Dragon scales|Solzi|ridge4|stars|Df,529,218,-111,5 Tl,160,397,83,-4
gust|Strong breeze|Adiere|harbor2|fish|Cp,259,381,113,-8
ship|Afloat|Pe apă|sea2|boat|Tg,296,305,88,-4 Zc,526,281,-90,3
tails|Three tails|Trei codițe|town3|lantern|Zt,167,402,78,0 Cc,410,336,113,-2 Tt,652,404,-83,3`,
`leia|Leia’s map|Harta Leiei|harbor0|compass|Lb,369,321,144,-5
builder|Steve|Steve|town1|tools|Sv,374,334,148,-4
balance|Balance|Balanța|harbor2|scales|Lp,188,353,101,-3 Mv,636,387,-86,4
cart|Rolling cart|Cărucior|town0|cart|Sk,215,367,118,2
bridge|Fit the plank|Scândura|harbor1|bridge|Sp,284,365,104,-2 Rv,620,396,-75,3
crew|All aboard|La bord|sea0|boat|Lg,275,307,93,-3 Mg,533,321,-81,3
blueprint|The plan|Planul|hall0|chart|Sb,555,335,-123,5
nail|Here to help|De ajutor|town2|tools|Rk,593,346,-94,3 Sk,223,362,117,1
towers|New school|Școala nouă|academy0|flags|Lw,170,450,125,-2 Sw,653,425,-124,4
storm|Beacon|Farul|harbor4|lantern|Lp,528,337,-120,1
spring|Testing time|La probă|falls1|bridge|Ss,377,309,122,-6
supply|Supplies|Provizii|harbor0|parcel|Bv,174,370,92,1 Lp,590,340,-101,-4
rope|A sailor knot|Nodul|sea2|compass|Ll,257,344,131,-2
signal|Lookout|De veghe|ridge3|glow|Ml,191,390,92,1 Ll,550,337,-123,4
tiles|Red roof|Țigle roșii|academy1|tools|Sc,429,351,143,-5
wheels|Four wheels|Patru roți|town0|cart|Sg,165,387,93,4 Rt,549,324,-81,-3
market|Market day|La piață|harbor1|scales|Mg,166,413,75,0 Sc,649,338,-106,-5
anchor|Home port|Acasă|sea3|boat|Lw,442,307,118,3`,
`bip|Bip|Bip|orchard0|apples|Rg,409,315,152,-9
flash|Flashlight|Lanterna|forest3|glow|Rv,238,345,127,-8
broom|Handy broom|Mătura|hall1|leaves|Rk,314,343,138,-9
horn|Funny horn|Cornul haios|orchard2|flags|Rd,531,352,-118,5 Mc,184,394,79,4
route|The route|Traseu|garden0|chart|Rb,441,333,-143,1
ears|Listen|Ascultă|forest2|birds|Rl,191,358,108,-3 Vl,616,373,-91,3
pick|Picking apples|La cules|orchard1|basket|Rp,240,361,103,-6
ladder|Up the tree|Sus în pom|tree0|apples|Rf,233,260,100,-13
packing|Packing up|La pachet|hall0|parcel|Sp,187,375,94,0 Rt,606,354,-110,3
parcel|Fast delivery|Livrare|town0|cart|Rs,191,365,102,-10
bump|Bumpy road|Hopuri|ridge1|apples|Rs,528,289,-117,-4 Hs,194,408,82,1
farm|Little lamb|Mielușel|orchard0|sprout|Ht,468,357,143,0
seed|Plant a tree|Un pom nou|garden1|sprout|Rk,175,360,116,-6 Bv,650,393,-84,6
waltz|Apple waltz|Valsul|orchard2|apples|Cd,222,344,103,7 Rd,563,307,-121,9
sweep|Autumn|Toamnă|forest2|leaves|Rp,557,341,-119,3
arrival|One more box|Încă o cutie|inn2|parcel|Rw,157,428,117,-2
jam|Sweet picnic|Dulceață|garden0|tea|Rt,213,363,114,5 Zt,608,340,-112,2
night|The last light|Ultima lumină|orchard3|lantern|Rr,413,369,137,-6`,
`engine|The engine|Locomotiva|rail0|steam|Sw,132,419,104,-4
flock|Woolly delay|Turma|rail1|flowers|Hs,170,425,71,-6 Ht,396,352,113,1 Hg,627,433,-68,4
ticket|Tickets please|Biletele|hall1|tickets|Mv,343,319,151,4
trouble|A loose wheel|Roata|rail2|wheel|Sk,205,345,118,-4
inspect|Inspection|Revizie|ridge0|tools|Sp,593,373,-118,-1 Rl,180,379,83,-6
bell|Tiny bell|Clopoțel|garden1|butterflies|Hg,402,331,156,2
whistle|Whistle|Fluierul|rail0|steam|Mc,186,370,107,-2
patch|Toolbox|Trusa|hall2|tools|Sk,558,321,-127,-2 Rg,169,402,80,-3
splish|River crossing|Râul|falls0|bridge|As,214,348,78,-5 Hs,539,370,-81,-3
sign|Which way?|Încotro?|rail4|lantern|Lb,222,328,127,0
parcel|Mail coach|Poșta|rail1|parcel|Rc,156,364,84,3
fast|Full steam|În viteză|sky2|breeze|Mf,231,236,107,-11 Vf,569,340,-107,5
boots|Warm feet|Papucei|inn0|feet|Ht,160,416,98,-2
rain|Rainy tracks|Pe ploaie|rail4|rain|Np,208,356,80,-4
lift|Helping hand|Ajutor|rail0|wheel|Bp,193,374,88,-5
dream|Quiet coach|Vagon de vis|hall3|pillows|Hr,248,325,126,-6 Cr,525,361,-97,5
arrival|Station lights|Gara|rail3|flags|Sw,118,447,95,-6 Mg,324,441,-63,6
snow|Snow express|Prin zăpadă|rail3|snow|Hc,168,383,105,6`,
`night|Night voyage|Călătorie|sea3|boat|Lv,282,296,94,-4 Mg,512,308,-86,8
spark|Light keeper|Paznicul|sky4|stream|Nf,366,286,136,-13
gust|Crosswinds|Vânturi|ridge4|breeze|Mp,408,333,-141,-4
duet|Two lights|Două lumini|sky3|stream|Af,206,376,83,-11 Nf,568,220,-88,15
bubbles|Sea mist|Ceață|sea1|spray|Df,436,265,-142,12
lamp|A safe light|Lumină|harbor3|glow|Rg,177,345,107,2 Ll,538,346,-99,-6
tempest|Gentle rain|Ploaie lină|sky4|rain|Ap,405,337,147,4
wish|Make a wish|O dorință|ridge3|comet|Bl,546,393,-102,3
orbit|Orbits|Orbita|sky3|stars|Vf,304,237,99,4 Mf,614,408,-74,-8
dawn|Clear skies|Cer senin|sea0|rainbow|Ac,395,341,-126,6
secret|Moon key|Cheia lunii|door3|wingkey|Bl,235,372,113,-4
light|Star compass|Busola|sky3|compass|Lp,212,357,117,-2
ship|Dream boat|Barca de vis|sea2|boat|Bt,417,302,119,2
tale|A story|O poveste|hall3|books|Vb,210,346,99,2 Bt,606,371,-88,-6
together|Friendly glow|Prietenie|garden2|motes|Nt,157,365,67,-7 Br,425,386,102,-1 At,650,360,-67,3
ladder|Star bridge|Pod de stele|falls3|bridge|Zs,249,354,91,-5 Ts,555,374,-81,9
sky|Silver mane|Coama de argint|sky3|moon|Nl,342,396,147,-5
home|Sweet dreams|Vise plăcute|inn3|motes|Br,162,414,87,3 Mr,656,442,-70,8`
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

  function draw(w,i,small=false){
    return PictureBook.scene(boards[w][i],w,i,small);
  }
  // A store package is baked from this exact catalogue at build time.
  const packed=typeof document!=='undefined'&&document.documentElement.hasAttribute('data-baked');
  function source(w,i,small=false){
    return packed?'art/'+id(w,i)+(small?'-small':'')+'.webp':draw(w,i,small);
  }
  return {worlds,id,draw,label,source,packed};
})();
