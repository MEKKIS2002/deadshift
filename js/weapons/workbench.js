function compatible(a,i){
 if(!a||fixedFitting(i)?.slot===a[3]||a[0]==='race'&&rarity(i)===rarities[0])return false
 if(signature(i)?.base===27&&a[3]==='Muzzle')return false
 i=frameGun(i)
 if(gunBans[i]?.includes(a[0]))return false
 // Silencers are for sidearms only.
 if(a[0]==='silencer'&&!sidearm(i))return false
 // Light vision fits every sidearm; it takes the rail, so it replaces a laser or lamp.
 if(a[0]==='nv'&&sidearm(i))return true
 if(shotguns.includes(i))return Array.isArray(a[5])&&a[5].includes(i)
 if(sidearm(i))return a[0]==="stockpile"||shortKits[i].split(' ').includes(a[0])||Array.isArray(a[5])&&a[5].includes(i)&&['slim','pad','fork','iron'].includes(a[0])
 return !a[5]||a[5]==='long'||Array.isArray(a[5])&&a[5].includes(i)
}
function has(id,i=p.gun){return id==='silencer'&&signature(i)?.base===27||p.mods[i].includes(id)}
function reserveMax(i){return Math.round(packs[i]*(sidearm(i)?Math.max(3,420/packs[i]):1)*tune(i,10)*(1+(sidearm(i)?0:p.kit.vest?.extra||0)/100)*(p.reserveSkill||1))}
function addReserve(i,n){p.reserve[i]=Math.min(reserveMax(i),p.reserve[i]+n)}
// Alt-fire (right click): a 3-round burst that spends three rounds, or both barrels at once.
const altFire={10:'burst',16:'burst',19:'both',24:'both'}
function gunDesc(i){
 let base=guns[i]?.[7]||'',af=altFire[i]
 if(!af)return base
 if(/alt-?fire/i.test(base))return base
 return (base?base+' · ':'')+'Alt-fire (RMB): '+(af==='burst'?'3-round burst':'both barrels at once')
}
function cap(i){return altFire[i]==='both'?2:Math.round(guns[i][2]*tune(i,1))}
function delay(i){return guns[i][4]*tune(i,2)/(p.rate+(active('Overclock')?(p.ranks?.['Quick draw']?.27:.22):0))}
function power(i){return guns[i][3]*tune(i,3)*(sidearm(i)?.7:.65)*(p.power+(active('Glass cannon')?.2:active('Hot barrel')?(p.ranks?.['Heavy hitter']?.2:.15):0))*(active('Parasite')?.9:1)}
// Keep one part's full effect, then smoothly reduce overlapping bonuses.
function softLimit(k,start,floor){
 if(k>=start)return k
 let span=start-floor
 return floor+span*span/(span+start-k)
}
function kickScale(i){return (p.cleaned&&time<300?.9:1)*(signature(i)?.base===5&&!p.walking?.7:1)*softLimit(tune(i,4),.72,.51)*(p.recoilSkill||1)}
// Original side elevations for the workshop, drawn in local design coordinates.
function profileFront(i){
 i=frameGun(i)
 return sidearm(i)?(i===20?252:i===22?274:i===17?318:[14,19].includes(i)?286:[0,16].includes(i)?332:372):([1,6,12,23,27].includes(i)?246:i===8?114:i===3?152:[4,9,10].includes(i)?226:174+i%3*8)
}
// Built-in parts so every model has its own silhouette in the workbench and inventory.
// Built-in shapes only (no attachments): each model's own furniture, barrel and action.
const gunLooks={1:[],2:['nomag','woodfurn','pump'],3:['longbar'],4:['nomag','fatbore','woodfurn'],5:[],6:['tri','nomag'],7:['beltbox','longbar'],8:['longbar','bolt'],9:[],10:['carry'],11:['fatbore'],12:[],
 13:[],14:['longslide'],15:[],16:['woodgrip'],17:['cyl','woodgrip'],18:[],19:['tri','woodfurn'],20:['cyl','longslide'],21:[],22:['cyl'],
 23:[],24:['tri','nomag','woodfurn'],25:['woodfurn'],26:['woodfurn'],27:[]}
function assemblyArt(i,real,fixed=fixedFitting(i)){
 const weapon=i,finish=profile.mastery?.[i]?.finish
 const unique=signature(i)
 i=frameGun(i)
 let mods=[...new Set([...real,...(gunLooks[i]||[])])]
 const pistol=sidearm(i),has=k=>mods.includes(k)
 const bull=[6,9,10,12].includes(i),woodStock=[2,4,24,25].includes(i),revolver=[17,20,22].includes(i)
 const heavy=[2,7,8,10,11,14,17,22].includes(i),tech=[3,4,6,9,10,11,12,18,21,22].includes(i)
 let tone=['#8f775d','#5e6870','#ad7041','#6c8aa9','#a86c3c','#59646d','#6a5e78','#5e694d','#5c6947','#5b6e5c','#545c63','#6e5a48','#418784','#7b888e','#906141','#586962','#8c725b','#526e8c','#434b54','#8a5c38','#787084','#35424f','#676478','#5c656b','#7a5233','#7a5233','#8a5a32','#49525c'][i]
 if(finish)tone=serviceFinishes[finish][2]
 if(has('woodfurn')||has('woodgrip'))tone='#7a4f2c'
 let html=''
 const add=s=>html+=s,rep=(n,fn)=>{for(let j=0;j<n;j++)fn(j)}
 function shape(d,f='steel',stroke='#101419',w=1.6){add('<path d="'+d+'" fill="'+paint(f)+'" stroke="'+stroke+'" stroke-width="'+w+'"/>')}
 function paint(f){return f[0]==='#'||f==='none'?f:'url(#'+f+')'}
 function r(x,y,w,h,f='steel',radius=2,stroke='#101417'){add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+radius+'" fill="'+paint(f)+'" stroke="'+stroke+'" stroke-width="1.3"/>')}
 function line(x,y,u,v,col='#fff6',w=1){shape('M'+x+' '+y+'L'+u+' '+v,'none',col,w)}
 function screw(x,y,s=4){add('<circle cx="'+x+'" cy="'+y+'" r="'+s+'" fill="#161b1e" stroke="#899096"/><circle cx="'+x+'" cy="'+y+'" r="'+s*.52+'" fill="#444b50"/>');line(x-s*.45,y+s*.3,x+s*.45,y-s*.3,'#101419',1.4)}
 function group(transform,fn){add('<g transform="'+transform+'">');fn();add('</g>')}
 let defs=''
 for(let [name,colors] of Object.entries({steel:['#9ba2a2','#62686b','#383e43','#484e52','#22272d','#0f1419','#4a5051'],black:['#676d71','#393e41','#272d32','#181d23','#0c1014','#393f42'],alloy:['#d1cdbe','#a5aaad','#626c73','#31363b','#161a1d','#696d6d'],coat:['#d0c9a8',tone,tone,'#34383a','#191e20'],glass:['#12191d','#5198a3','#243e4a','#0b1419']})){
 if(finish&&name==='steel'){
  const [,edge,body]=serviceFinishes[finish]
  colors=[edge,body,'#333a3f','#23262a',body,'#111418','#44474a']
 }
 defs+='<linearGradient id="'+name+'" x2="0" y2="1">'+colors.map((c,j)=>'<stop offset="'+j/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 }
 let front=profileFront(i),rear=pistol?646:665
 let barrel=pistol?front-14:front-63
 let optic=pistol?554:535,grip=pistol?(i===15?565:555):(i===23?505:bull?525:590),mag=pistol?grip:(i===23?505:bull?670:i===27?455:453)
 function texture(x,y,w,h,n=8){rep(n,j=>line(x+j*w/n,y,x+j*w/n+1,y+h,'#0b0f1399',2))}
 function rails(x,y,n){rep(n,j=>r(x+j*10,y,9,6,'steel',.6))}
 function muzzle(){
 let len=has('silencer')?96:has('veil')?55:has('comp')?49:has('helix')?39:has('iris')?52:11
 if(i===14){
  if(len<=12)return
  let mx=front-36
  r(mx-len,232,len+8,26,'black',3)
  if(has('silencer')){r(mx-93,234,87,24,'steel');r(mx-88,233,5,26,'black');r(mx-25,233,15,26,'black')}
  else{r(mx-12,231,13,28,'steel');rep(has('veil')?6:3,j=>r(mx-len+8+j*(has('veil')?5:8),237,has('veil')?2:5,16,'#10151a',1,'#484c50'))}
  return
 }
 if(revolver){
  if(len<=12)return
  let my=i===22?249:227
  r(front-len,my,len+6,24,'black',3)
  if(has('silencer')){r(front-93,my+1,87,22,'steel');r(front-88,my,5,24,'black')}
  else{r(front-12,my-1,13,26,'steel');rep(has('veil')?6:3,j=>r(front-len+8+j*(has('veil')?5:8),my+4,has('veil')?2:5,16,'#10151a',1,'#484c50'))}
  return
 }
 if(i===19){
  r(barrel,228,front-barrel+18,20,'steel');r(barrel,250,front-barrel+18,20,'black')
  r(barrel-4,226,8,46,'black',2)
  if(has('fan')){shape('M'+(barrel-28)+' 222l28 6v42l-28 6Z','steel');r(barrel-30,220,6,58,'black')}
  else if(has('tight')||has('iris')){r(barrel-24,227,24,20,'black',2);r(barrel-24,249,24,20,'black',2);if(has('iris'))r(barrel-20,231,6,34,'#78cbe7')}
  return
 }
 if(i===24){
  r(barrel,228,front-barrel+18,17,'steel');r(barrel,247,front-barrel+18,17,'black')
  r(barrel-4,226,6,40,'black',2);return
 }
 if(i===11){
  r(barrel-18,236,front-barrel+34,26,'steel')
  r(barrel-48,229,34,40,'black',3);r(barrel-48,229,6,40,'steel')
  rep(2,j=>r(barrel-38+j*12,235,7,28,'#10151a',1,'#ea7a38'));return
 }
 if(i===8){
  r(barrel,245,front-barrel+16,18,'alloy')
  r(barrel-44,237,46,34,'black',3);r(barrel-44,237,5,34,'steel')
  rep(3,j=>r(barrel-36+j*11,243,6,22,'#10151a',1,'#687075'));return
 }
 if(i===4){
  r(barrel+10,224,front-barrel+10,44,'steel',2);r(barrel+4,222,12,48,'black',3);return
 }
 r(barrel,246,front-barrel+16,18,'alloy');r(barrel,244,12,22,'black')
 let size=len>12?34:23
 r(barrel-len,255-size/2,len+4,size,'black',3)
 r(barrel-len,255-size/2,5,size,'steel')
 if(has('tri')){for(let j of [-1,1])r(barrel-34,250+j*20,40,12,'black',4);r(barrel-38,236,10,38,'steel')}
 if(i===26&&len<=12){shape('M'+(barrel-18)+' 242l18 2v20l-24 2Z','black')}
 if(has('silencer')){r(barrel-93,241,87,29,'steel');r(barrel-88,240,5,31,'black');r(barrel-25,240,15,31,'black');texture(barrel-23,242,12,26,4)}else if(len>12){r(barrel-12,239,13,32,'steel');texture(barrel-10,241,10,28,4)
 rep(has('veil')?6:3,j=>r(barrel-len+8+j*(has('veil')?5:8),245,has('veil')?2:5,18,'#10151a',1,'#484c50'))}
 }
 function handle(){
 if(i===19){
  // Sawed-off curved wooden pistol-grip stock
  shape('M545 252q45 0 72 24l42 42-22 30-46-40q-26-20-48-20Z','coat')
  r(634,316,18,36,has('brace')?'steel':'black',4)
  shape('M495 276q0 32 14 34h52l6-12h-48q-10 0-10-22Z','black');return
 }
 if(woodStock){
  // Classic swept rifle wrist without separate AR pistol grip
  shape('M'+(grip-68)+' 274q12 18 32 18h45l6-13h-38q-16 0-24-18Z','black')
  shape('M'+(grip-38)+' 274q-12 12 4 21q-5-10 8-20Z','alloy');return
 }
 if(revolver){
  // Curved revolver grip sweeping back from the rounded recoil shield + tight trigger guard
  shape('M574 268q16-6 30 6l40 84-26 14-40-10q12-40-4-94Z','coat')
  rep(9,j=>line(586+j*2.5,284+j*8,616+j*2.5,278+j*8,'#10141966',1.5))
  if(has('brace'))shape('M600 274l40 84-10 6-38-82Z','steel')
  if(has('ext')||has('box')||has('quick'))r(614,358,32,has('box')?18:11,has('quick')?'coat':'steel',3)
  screw(612,324,3.5)
  shape('M500 274q0 32 14 34h48l6-12h-44q-10 0-10-22Z','black')
  shape('M530 274q-10 12 4 21q-5-10 6-20Z','alloy');return
 }
 group('translate('+grip+' 0) skewX('+(i===22?20:13)+')',()=>{
 let x=-68
 shape('M-72 271h61l-4 31 8 67-13 6h-49l4-17-5-39 6-14Z','black')
 r(x+3,297,51,69,(pistol&&i!==14)||has('wrap')||i===26?'coat':'black',7)
 rep(15,j=>{line(x+9,303+j*4,x+48,303+j*4,'#10161999',1.8);line(x+10,304+j*4,x+47,304+j*4,'#ffffff23')})
 if(has('brace'))r(x+47,293,11,78,'steel',4)
 screw(x+29,306,3);screw(x+29,356,3)
 let h=pistol?(has('ext')?28:has('quick')?4:has('box')?37:i===16||i===18?28:9):(i===23?38:4)
 r(x+3,369,54,h,'steel');r(x,368+h,61,6,has('quick')?'coat':'black')
 if(i===23)r(x+6,374,48,54,'black',2)
 if(has('drum')&&pistol)r(x-10,362,80,47,'black',14)
 })
 shape('M'+(grip-78)+' 280q0 39 14 40h65l8-13h-62q-12 0-12-27Z','black')
 shape('M'+(grip-42)+' 280q-15 14 3 24q-7-12 8-23Z','alloy')
 }
 function stock(){
 if(has('wire')||i===23||i===27){
  r(645,236,36,28,'black');r(678,234,152,9,'steel',3);r(678,262,146,8,'steel',3);r(822,226,18,54,'black',4);screw(831,253,5);return
 }
 if(i===1&&!has('steady')&&!has('hollow')){
  // UMP45 rectangular folding polymer stock
  r(650,232,32,36,'black');shape('M678 232H852v88l-22 2-30-32H678Z','black')
  shape('M702 246h112v36l-36 12H702Z','#13181e','#4a5157',2);r(842,230,16,92,'black',4);return
 }
 if(i===3&&!has('steady')&&!has('hollow')){
  // Mk14 EBR twin-rod tactical chassis stock
  r(655,232,36,44,'steel');r(688,236,195,9,'alloy',2);r(688,264,195,9,'alloy',2)
  r(730,218,98,22,'black',5);r(876,222,22,92,'black',5);return
 }
 if(i===8&&!has('steady')&&!has('hollow')){
  // AWM iconic olive thumbhole chassis stock
  shape('M600 264h92l48-34h176v98l-24 4-62-26H685l-30-24Z','coat')
  shape('M668 272h82v34h-54Z','#11161c','#3a4236',2)
  r(738,216,104,18,'black',4);r(908,228,18,102,'black',5);return
 }
 if(bull&&!has('steady')&&!has('hollow')){
  // Integrated bullpup buttstock extending cleanly from the rear receiver
  let end=i===12?818:866
  shape('M640 226H'+(end-14)+'L'+end+' 238V330l-24 4-48-24H640Z',i===12?'black':'coat')
  if(i===12){shape('M655 248h92v42l-92-12Z','#13181e','#4f575d',2)}
  else if(i===9){shape('M650 242h120v30l-120-8Z','black','#4a544e',1.5)}
  r(end-16,226,18,108,'black',5);return
 }
 if(woodStock&&!has('steady')&&!has('hollow')){
  // Traditional swept wood rifle/shotgun stock
  shape('M590 250l90-14 235-4v98l-24 3-135-48-145-10Z','coat')
  r(906,230,18,102,'black',5);rep(12,j=>line(912,238+j*7,920,238+j*7,'#888e9244',2))
  // Shell loops: on a pistol-sized gun they wrap the frame above the grip instead of floating behind it.
  if(has('loop')){if(pistol){r(548,270,70,26,'black',3);rep(5,j=>{r(552+13*j,273,10,20,'#884136');r(552+13*j,271,10,6,'#c6a577')})}else{r(734,238,88,42,'black');rep(5,j=>{r(739+16*j,242,13,34,'#884136');r(739+16*j,240,13,8,'#c6a577')})}}
  return
 }
 if(i===26&&!has('steady')&&!has('hollow')){
  // AKM slanted wooden buttstock
  shape('M652 240l242 6v84l-24 2-218-48Z','coat');r(884,244,16,88,'black',4);return
 }
 let end=bull?854:944
 r(645,235,end-656,29,'black');r(648,231,36,37,'steel');texture(655,233,25,31)
 group('translate('+end+' 0)',()=>{
 shape('M-217 228H-21L-4 239V329l-22 5-62-50-117-14Z',has('steady')?'black':'coat')
 if(has('hollow')||(!has('steady')&&i%3===1))shape('M-161 258H-35v46l-56-32Z','#222a2f')
 else{shape('M-176 246h130v31l-105-11Z','black','#aaa5');texture(-136,249,73,14,12)}
 r(-19,226,21,106,'black',6);rep(16,j=>line(-9,232+j*6,-1,232+j*6,'#a1a5a755',2))
 r(-195,217,159,20,'steel',5);screw(-32,251);screw(-160,255)
 if(has('stockpile')||has('rig')){r(-130,231,92,55,'coat',8);rep(3,j=>r(-123+30*j,230,13,58,'black'))}
 })
 }
 function magazine(){
 if(i===12){
  // P90 top horizontal translucent 5.7mm magazine
  r(268,213,332,21,'#18222a',4,'#7a8a94');rep(14,j=>r(282+j*21,218,14,10,'#c99c4a',1));return
 }
 if(i===23){return}
 if(i===15){
  // Skorpion curved forward magazine in front of trigger guard
  group('translate(446 0)',()=>{
   shape('M-18 274h38l-8 82-36-4q8-36 6-78Z','black')
   r(-48,348,40,9,'steel');return
  })
  return
 }
 if(has('nomag'))return
 if(has('beltbox')){
  let olive='#4a5232',hi='#6b7445',dk='#2f3420'
  if(has('drum')){r(380,290,126,96,olive,8);r(386,296,114,10,hi);r(392,330,102,3,dk);rep(3,j=>r(398+j*34,346,24,30,dk,3));shape('M506 300q28-18 30 -40','none','#8a7a4a',5)}
  else if(has('box')){r(372,292,66,82,olive,4);r(442,292,66,82,olive,4);r(376,297,58,8,hi);r(446,297,58,8,hi);screw(405,350,5);screw(475,350,5)}
  else if(has('ext')){r(395,292,96,104,olive,4);r(400,297,86,9,hi);r(402,340,82,2,dk);screw(443,372,5)}
  else if(has('quick')){r(405,292,76,56,olive,4);r(410,297,66,8,hi);r(430,276,26,10,'black',3);screw(443,326,4)}
  else{r(395,292,96,74,olive,4);r(400,297,86,9,hi);r(402,330,82,2,dk);screw(443,350,5)}
  // Visible brass cartridge belt feeding up into M249 receiver
  rep(5,j=>{r(470+j*9,254+j*5,7,14,'#d9ad4e',1);r(470+j*9,250+j*5,7,5,'#b85b35',1)})
  return
 }
 let end=has('ext')?424:has('quick')?363:has('box')?414:i===8?336:i===25?372:i===11?416:393
 group('translate('+mag+' 0)',()=>{
  if(has('drum')){r(-36,286,72,50,'steel');add('<circle cx="0" cy="367" r="59" fill="url(#black)" stroke="#080d11" stroke-width="5"/>')
  rep(16,j=>group('rotate('+j*22.5+' 0 367)',()=>r(-5,314,10,25,'steel')));screw(0,367,17);return}
  let bend=i===26?40:i===27?-26:i===25?10:[1,3,10].includes(i)?0:20
  let fillCol=i===26?'#8c4a2b':i===9?'#4e5e56':has('ext')?'coat':'steel'
  if(i===11){
   // XM-29 Frag heavy 20mm curved mag with explosive orange indicator window
   shape('M-38 282H40Q36 '+(end-20)+' 14 '+end+'l-76-4Q-34 335-38 282Z','black')
   rep(4,j=>r(-24,302+j*20,44,11,'#ea7a38',2,'#111519'))
   r(-52,end-8,78,11,'steel');return
  }
  shape('M-30 284H30Q30 '+(end-28)+' '+(30-bend)+' '+end+'l-64 -6Q-27 330-30 284Z',fillCol)
  rep(4,j=>{let x=-20+j*13;shape('M'+x+' 304Q'+x+' '+(end-30)+' '+(x-bend+3)+' '+(end-10),'none','#13191da8',5)})
  r(-34-bend,end-7,70,10,has('quick')?'coat':'black')
 })
 }
 function opticArt(){
 if(!(has('scope')||has('range'))&&!has('dot')&&!has('halo')&&!has('scout'))return
 let big=(has('scope')||has('range'))||has('scout')
 let ox=i===12?380:revolver?530:optic,oy=i===10||i===12?-28:i===15?-14:revolver?10:0
 group('translate('+ox+' '+oy+')',()=>{
 r(-39,205,76,13,'black');r(-30,199,55,9,'steel')
 if(big){r(-70,171,138,29,'black',7);r(-80,164,43,43,'steel',4);r(39,167,39,36,'steel')
 texture(44,169,30,32);r(-10,160,25,13,'steel');screw(0,185,10);r(-81,167,5,37,'glass')}
 else{shape('M-22 202V178l7-6h12l17 19h12l7 12Z',has('halo')?'coat':'black');r(-20,177,7,22,'glass');screw(12,197)}
 })
 }
 group(pistol?'translate(-276 -139) scale(1.48)':'translate(0 4)',()=>{
 if(!pistol){stock();magazine()}
 else if(i===15)magazine()
 handle();muzzle()
 if(!pistol){
  // Handguard / Forend per primary archetype
  if(i===12){
   // P90 ergonomic thumbhole front body & top sight bridge
   shape('M240 236h395v54l-35 28h-65l-12-32h-160l-14 34h-54l-24-32v-28Z','black')
   shape('M325 262h78v28h-78Z','#13181e','#3a4046',2)
   r(305,190,145,22,'black',4);r(335,196,85,10,'glass')
  }else if(i===27){
   // KRISS Vector deep dropped Super-V housing + short shrouded rail
   r(front,224,425-front,48,'black',4);rails(front+6,216,Math.floor((410-front)/10))
   shape('M392 224h195v58h-58l-38 66h-76l-24-70Z','black')
   r(420,280,58,52,'coat',4);texture(428,286,42,40,5)
  }else if(i===26){
   // AKM exposed 45-deg gas tube + front sight tower + wooden handguard
   r(front+25,226,415-front,16,'steel')
   shape('M'+(front+35)+' 226l20-16h12v34h-20Z','black')
   r(front+8,200,14,44,'black',2)
   r(front+70,224,148,54,'coat',5);r(front+74,244,140,8,'#3a2212')
  }else if(i===25){
   // Ruger Mini-14: slim exposed barrel, ramped front sight, gas block, black upper handguard & wood forend
   r(front+16,246,320-front,14,'alloy')
   shape('M'+(front+16)+' 246l12-22h10v22Z','black')
   r(268,248,34,18,'black',2)
   r(305,235,120,14,'black',3);rep(6,j=>r(316+j*18,238,10,4,'#101418'))
   shape('M258 250h178v28H278l-24-12Z','coat')
  }else if(i===24){
   // S686 slim wood forend under twin barrels
   r(front+18,224,415-front,6,'steel');r(front+45,260,155,24,'coat',5);texture(front+55,264,135,16,12)
  }else if(i===4){
   // M79 stubby 40mm wooden forend + tall leaf ladder sight
   r(front+22,268,148,24,'coat',5);texture(front+30,271,130,18,10)
   r(325,184,22,40,'black',2);rep(4,j=>r(328,189+j*8,16,3,'steel'))
  }else if(i===7){
   // M249 perforated LMG heatshield + front sight + folded bipod
   r(front+20,222,415-front,44,'black',4)
   rep(7,j=>r(front+32+j*24,230,16,12,'#11161a',4,'#7a8082'))
   r(front+8,196,14,48,'black',2);r(front+16,270,155,10,'steel',2);r(front+168,266,22,18,'black',3)
  }else if(i===9){
   // AUG A3 streamlined polymer body + folded front vertical grip
   r(front+18,226,415-front,46,'coat',5);rails(front+40,216,16)
   shape('M'+(front+35)+' 274h32l-10 62h-26Z','black')
  }else if(i===11){
   // XM-29 Frag heavy vented 20mm barrel shroud + elevated bridge with amber accent
   r(front,222,425-front,58,'coat',5);rep(6,j=>r(front+18+j*32,232,22,14,'#10151a',3,'#ea7a38'))
   r(front+32,202,380-front,20,'black',4);r(front+48,208,340-front,6,'#ff7a38',2)
  }else{
   r(front,225,449-front,60,i%2?'black':'coat',6);rails(front+5,218,Math.floor((425-front)/10))
   rep(Math.floor((410-front)/26),j=>{r(front+10+j*26,234,20,8,'#11161a',4,'#787e7e');r(front+10+j*26,252,20,12,'#11161a',4,'#747878')})
   if(i===2||i===8){r(front-48,272,198,20,'steel');r(front+13,252,151,35,'coat',8);texture(front+26,255,128,27,20)}
   if(tech&&i!==3){r(front+10,213,112,19,'black',5);rep(7,j=>r(front+18+14*j,219,10,5,tone));r(front-17,225,30,59,'steel');texture(front-12,228,20,52,5)}
   r(front+4,269,416-front,12,'black');rails(front+21,283,Math.floor((390-front)/10))
  }
  if(has('grip')){
  r(270,285,64,14,'alloy');r(278,297,46,11,'black')
  shape('M281 304h40l-5 17v40l8 12h-46l6-12v-40Z','black')
  rep(8,j=>r(282,314+6*j,36,4,'steel',1));r(277,370,48,9,'black')
  screw(279,291);screw(326,291)
  }else if(has('angle')){
  shape('M229 285h156v15h-24l-58 45h-24l-44-37Z','coat')
  shape('M264 302h72l-39 28h-12Z','#21282e','#74797b',3)
  r(227,285,159,13,'black')
  rep(6,j=>line(315+j*7,337-j*5,311+j*7,331-j*5,'#0a111b',3))
  screw(243,291);screw(372,291)
  }else if(has('vector')){
  r(248,285,104,12,'steel');shape('M255 296h86v12h-30l-8 24h-26l-11-15Z','coat')
  r(276,326,30,8,'black');screw(265,292);screw(334,292)
  rep(5,j=>line(272+j*6,302,276+j*6,319,'#27272c',3))
  }
  if(has('tube')){r(front-10,293,207,39,'black');r(front,292,99,41,'steel');texture(front+5,294,90,37,15)}
 }
 // Receiver / Sidearm Action
 if(pistol){
  if(revolver){
   // True revolver frame: slim top strap, rounded recoil shield, crisp fluted 6-shot cylinder & distinct barrel
   let bodyCol=i===20?'alloy':i===22?'black':'steel'
   if(i===20){
    // Colt Python: 6" barrel, open sky-through ventilated top rib, full-length heavy underlug & target sight
    r(front,226,488-front,20,bodyCol)
    r(front,212,488-front,6,'steel');r(front+6,204,14,9,'black',1)
    rep(5,j=>r(front+28+j*40,218,8,8,'steel'))
    r(front+2,246,486-front,20,'alloy')
   }else if(i===22){
    // Mateba 6: 6-o'clock bottom-aligned barrel, open upper gap, floating ventilated shroud & recoil carriage
    r(front,250,488-front,22,'steel')
    r(front,218,22,34,'black',2);r(front+10,208,14,10,'black',1)
    r(front+14,218,476-front,9,'black')
    r(474,216,130,14,'steel',2);r(474,230,18,22,'steel')
   }else{
    // R45: heavy 4" combat revolver barrel, half-length ejector shroud & ramped front sight
    r(front,225,488-front,23,'steel');r(front+6,214,16,11,'black',1)
    r(front+44,248,444-front,14,'alloy',4)
   }
   // Contoured revolver frame wrapping cylinder + rounded rear recoil shield + spurred hammer
   shape('M474 218H588l18 14v24l-24 20H474V268h98v-40H474Z',bodyCol)
   r(568,210,22,9,'black',1)
   shape('M588 222l18-12 6 8-14 14Z','alloy')
   // Fluted 6-shot cylinder inside the frame window
   r(486,227,82,42,i===20?'steel':'alloy',5)
   line(490,230,564,230,'#ffffff88',1.5);line(490,266,564,266,'#00000066',2)
   r(494,233,66,9,'#1a2026',3);r(494,254,66,9,'#1a2026',3)
   r(476,227,8,42,'#0c1014')
   screw(484,274,3.5);screw(578,266,3.5)
  }else if(i===19){
   // Sawed-off break-action receiver + short wooden forend + twin hammers
   r(front,224,485-front,22,'steel');r(front,248,485-front,22,'black')
   r(front+26,266,145,22,has('pumpGrip')?'black':'coat',4);texture(front+34,269,125,16,8)
   shape('M475 224h88l10 18v34l-14 8H475Z','alloy')
   shape('M540 222l22-10 4 12-18 12Z','black')
   screw(500,256,5);screw(535,256,4)
  }else if(i===15){
   // Skorpion vz.61 compact rounded upper + charging knob + folded over-top wire stock
   r(front-24,240,32,18,'black');r(front,228,622-front,44,'black',6)
   r(front+12,232,600-front,20,'steel',4);r(470,222,42,10,'alloy',2)
   r(465,246,32,14,'steel',4)
   // Wire stock folded up & over top
   shape('M622 238h18v-36H450l-18 14v18h14v-16h176Z','steel')
  }else{
   // Semi-auto pistols: distinct slide & frame shapes
   let x=front
   if(i===14){
    // Desert Eagle: iconic brushed-alloy fixed triangular barrel, stepped rear slide, black rubber grip & combat guard
    let bx=x-36
    // Fixed heavy barrel with signature 45-deg slanted muzzle & top weaver rib
    shape('M'+(bx+14)+' 220H470v52H'+bx+'V242Z','alloy')
    r(bx+18,214,148,7,'black',1);r(bx+20,210,16,8,'black',1)
    r(bx+2,248,472-bx,22,'steel')
    // Full-length dustcover frame extending flush to muzzle
    shape('M'+(bx+4)+' 270H642l8 12v14H548l-16 14H452l-18-14H'+(bx+10)+'Z','steel')
    // Stepped rear slide + ejection port + rear thumb safety + exposed hammer
    shape('M470 220H634l12 10v40H470Z','alloy')
    line(474,223,632,223,'#ffffff88',1.6)
    r(474,226,64,18,'#101416',3,'#919692');r(476,227,50,13,'steel')
    texture(588,225,38,38,8)
    r(614,210,24,10,'black',1);r(606,226,18,9,'black',2)
    shape('M642 224l18-10 4 12-16 12Z','steel')
    for(let u of [bx+22,450,560])screw(u,279,4)
    add(stampPath('DE-50AE / DESERT EAGLE',340,256,'#1a2026'))
   }else{
    shape('M'+x+' 228l12-10H'+(rear-18)+'l18 14v42l-13 10h-128l-21 13H'+x+'Z',heavy||tech?'coat':'steel')
    r(x+4,224,rear-x-8,42,i===13?'alloy':i===18||i===21?'coat':'steel',4)
    line(x+7,227,rear-9,227,'#ffffff77',1.6)
    if(i===13||i===16){
     // Open-top Beretta slide exposing round barrel
     r(x+18,220,128,16,'alloy',4);r(x+28,224,112,10,'#2a3036')
    }
    if(i===16){
     // Beretta 93R ported extended barrel + hinged folding foregrip
     r(x-38,224,42,14,'steel');r(x-32,226,6,6,'#111')
     shape('M445 278h22l-24 58h-20Z','black')
    }
    if(i===18){
     // Glock 18C top slide compensator ports & squared striker rear
     rep(3,j=>r(x+28+j*14,224,8,6,'#111519'))
    }
    if(i===21){
     // Five-seveN futuristic faceted polymer slide & cyan sight accent
     r(x+16,220,110,8,'#28313a');r(x+16,223,8,4,'#4fd3ff')
    }
    if(i===0){
     // P1911 beavertail & spurred hammer
     shape('M644 224l18-10 4 12-16 12Z','alloy');r(640,248,22,12,'steel',4)
    }
   }
   if(i!==14){
    r(x+9,267,rear-x-22,7,'steel')
    r(449,229,89,21,'#101416',4,'#919692');r(451,230,70,16,'alloy')
    texture(rear-62,228,47,33,heavy?7:12)
    r(front+8,213,14,7,'black');r(rear-35,211,31,9,'black');r(front+3,279,121,10,'black');texture(front+5,230,38,26)
    for(let u of [x+15,rear-23,560])screw(u,279,4)
    r(512,271,32,10,'black');screw(537,275,3)
    add(stampPath('DS-'+(110+i*7)+' / '+guns[i][0].toUpperCase(),412,254,'#d4dada'))
   }
  }
 }else if(i===25){
  // Mini-14 sleek low-profile Garand-style receiver, op-rod charging handle, rear peep sight, full wood wrist
  shape('M425 250h198l35 28H425Z','coat')
  r(425,230,198,24,'steel',3);line(428,233,618,233,'#ffffff66',1.4)
  r(465,228,82,14,'alloy',2);r(302,244,212,7,'alloy',2);r(504,238,18,16,'black',3)
  r(600,218,22,14,'black',2);r(606,220,8,6,'steel')
  add(stampPath('DS-'+(110+i*7)+' / MINI14',472,268,'#d4dada'))
 }else{
  let x=i===23?355:i===1?380:i===27?405:417
  let recFill=i===24?'alloy':heavy||tech?'coat':'steel'
  shape('M'+x+' 228l12-10H'+(rear-18)+'l18 14v42l-13 10h-128l-21 13H'+x+'Z',recFill)
  r(x+4,224,rear-x-8,42,i===24?'alloy':i===26||i===1||i===23?'steel':'black',4)
  line(x+7,227,rear-9,227,'#ffffff77',1.6)
  r(x+9,267,rear-x-22,7,'steel')
  if(i===23)r(452,208,34,14,'black',2)
  if(i===7){r(425,192,165,24,'black',3);r(445,196,125,8,'steel')}
  if(i===26){texture(490,224,150,12,18)}
  r(461,229,112,21,'#101416',4,'#919692');r(463,230,87,16,'alloy')
  texture(rear-62,228,47,33,heavy?7:12)
  if(!bull&&!woodStock&&i!==23&&i!==27&&i!==26)rails(x,212,21)
  if(!woodStock&&i!==26){r(412,277,82,24,'black');r(415,292,77,8,'steel')}
  for(let u of [x+15,rear-23,560])screw(u,279,4)
  r(512,271,32,10,'black');screw(537,275,3)
  add(stampPath('DS-'+(110+i*7)+' / '+guns[i][0].toUpperCase(),479,254,'#d4dada'))
 }
 if(pistol&&[15,16,18,21].includes(i)&&i!==15)rails(front+4,211,10)
 if(has('wrap')){
  if(revolver)rep(5,j=>line(586+j*3,300+j*8,624+j*3,294+j*8,'#34383b',6))
  else if(i===19)rep(5,j=>line(590+j*8,274+j*7,572+j*8,296+j*7,'#34383b',6))
  else rep(5,j=>line(576+j*2,320+j*8,615+j*2,314+j*8,'#34383b',6))
 }
 let ammo=real.find(id=>slotOfPart(id)==='Ammo')
 if(ammo){
  let acol=({heavyRound:'#ea9456',pierceRound:'#b7c8d6',matchRound:'#ffda71',tightRound:'#94b889',magnum:'#e05a47',slugRound:'#74c8e0'})[ammo]||'#ea9456'
  if(revolver)rep(3,j=>r(498+j*20,242,11,9,acol,2))
  else if(i===19)rep(2,j=>r(490+j*18,236,10,16,acol,2))
  else if(i===14)rep(3,j=>r(482+j*12,273,8,8,acol,1))
  else rep(3,j=>r((pistol?front:417)+66+j*10,279,7,8,acol))
 }
 if(real.some(id=>slotOfPart(id)==='Trigger'))r(revolver?528:i===19?522:grip-49,282,8,16,'#d6ad71')
 opticArt()
 if(has('offset')){let ox=i===12?455:600,oy=i===10||i===12?168:i===11?186:196;r(ox,oy,23,23,'steel');r(ox+3,oy+3,17,13,'glass')}
 // Profile overlays for specialist parts.
 if(has('fold')){r(648,227,29,52,'alloy');screw(662,239,7);screw(662,268,7);r(683,230,134,8,'black')}
 if(has('buffer')){r(259,284,85,16,'alloy');r(273,300,57,38,'black',8);rep(4,j=>r(278,304+j*8,46,4,'coat'))}
 if(has('split')||has('iron')){
 let u=revolver?526:i===19?502:pistol?574:508,sy=revolver||i===19?210:204
 r(u-12,sy,66,12,'steel')
 for(let j of [0,1]){r(u+26*j,has('iron')?sy-11:sy-23,13,26,'black');r(u+3+26*j,has('iron')?sy-10:sy-21,6,5,has('iron')?'#e3c691':'#9efbec')}
 }
 if(has('bead'))r(front+6,214,12,10,'#e8b84e',3)
 if(i===19&&(has('loop')||has('saddle'))){r(482,228,62,42,'black',3);rep(4,j=>{r(486+j*14,232,10,32,'#884136');r(486+j*14,230,10,9,'#c6a577')})}
 if(has('loop')&&!woodStock&&!pistol){r(724,232,95,47,'black');rep(5,j=>{r(729+17*j,236,14,39,'#884136');r(729+17*j,234,14,10,'#c6a577');r(730+17*j,249,12,13,'black')})}
 if(has('ridge')||has('focus')){
 shape('M745 221l17-25h134l20 25Z',has('ridge')?'coat':'black')
 rep(8,j=>line(768+j*16,202,761+j*16,217,'#101722',4))
 }
 if(has('link')){shape('M694 267Q795 365 911 293','none','#161a1d',13);shape('M694 267Q795 365 911 293','none','#9e865b',6);screw(694,267);screw(911,293)}
 if(has('rest')){r(235,282,102,18,'steel');for(let s of [-1,1]){line(286,297,286+54*s,365,'#101518',16);line(286,297,286+54*s,365,'#888e8a',6);r(270+54*s,362,32,11,'black')}screw(286,295,8)}
 if(has('range')){r(404,151,80,58,'black');r(401,152,10,57,'glass');texture(420,153,50,53,10);r(601,163,33,44,'coat')}
 if(has('vent')){r(barrel-42,236,65,40,'black');rep(7,j=>r(barrel-39+j*9,232,5,48,'alloy'))}
 if(has('bank')){let end=i===12?818:944;r(end-136,237,91,64,'black');rep(3,j=>{r(end-130+j*27,241,24,54,'steel');r(end-126+j*27,249,15,8,'#64cacc')})}
 if(has('slim'))rep(5,j=>line(573+j*3,317+j*8,612+j*3,311+j*8,'#a68156',4))
 if(has('pad')){
  if(revolver)r(604,358,44,14,'coat',5)
  else if(i===14)r(486,374,68,14,'coat',5)
  else r(561,377,78,15,'coat',6)
 }
 if(has('fork'))shape('M550 298l23 63 49-3 4 11-62 6-29-75Z','alloy')

 // Built-in shape features.
 if(has('longbar')){r(barrel-62,249,66,12,'black');r(barrel-60,252,62,4,'steel');r(barrel-58,236,6,14,'steel')}
 if(has('fatbore')){r(front-46,230,front>200?250:220,50,'coat',12);r(front-52,226,16,58,'black',4);r(front-40,236,8,38,'#0b0f12',2)}
 if(has('pump')){r(front+18,278,150,24,'coat',6);rep(10,j=>line(front+28+j*13,281,front+28+j*13,299,'#2a1d14',2))}
 if(has('carry')){let cx=i===10?345:470,cw=i===10?315:130;r(cx,182,cw,16,'black',4);r(cx+8,187,cw-16,7,'steel');r(cx+2,196,12,30,'black');r(cx+cw-14,196,12,30,'black');if(i===10)r(cx+cw/2-10,196,16,28,'black')}
 if(has('bolt')){r(590,270,26,7,'steel',2);add('<circle cx="618" cy="274" r="9" fill="url(#black)" stroke="#0b0f12" stroke-width="2"/>')}
 if(finish){
  const [,edge,body]=serviceFinishes[finish],x=pistol?515:490
  r(x,235,76,18,body,2);line(x+2,237,x+73,237,edge,2)
  rep(finish,j=>line(x+5+j*5,250,x+9+j*5,240,edge,2))
  add(stampPath(engraving(weapon)||'NW-'+String(weapon).padStart(2,'0'),x+31,241,edge))
  screw(x+69,244,3)
 }
 if(unique)signatureFinish(unique,{r,line,shape,screw,rep,add})
 // Rail gear goes on last so built-in shrouds never hide it; on a fat bore it clamps on top, on pistols underbarrel.
 let railShift=has('fatbore')?'translate(0 -44)':pistol?(i===15?'translate(0 16)':revolver||i===19?'translate(0 18)':'translate(0 30)'):''
 group(railShift,()=>{
 if(has('lamp')||has('laser')||has('blink')||has('nv')){
 let lamp=has('lamp')||has('nv'),color=has('nv')?'#7dff8a':lamp?'#ffe8a1':has('blink')?'#44b4ff':'#ff4537'
 let mount=i===12?front+48:i===17?front+48:i===19?front+36:i===20||i===22?front+16:front+8
 r(mount+8,243,82,28,'black');screw(mount+82,257)
 if(lamp){
 r(mount-8,245,75,24,'steel');r(mount-18,241,29,32,'alloy');texture(mount-15,244,23,25,7)
 r(mount-22,244,6,26,color);texture(mount+25,247,35,20,9)
 }else{
 r(mount,247,68,20,'steel');r(mount-4,249,15,16,'black')
 r(mount-6,252,6,10,color);r(mount+44,252,12,7,color);texture(mount+15,248,22,17,5)
 line(mount-6,257,mount-70,257,color,2.5)
 }
 }
 })
 if(fixed){
  const color=fixed.color
  if(fixed.id==='frost'){
   r(barrel-23,244,57,29,'black',5)
   rep(5,j=>{r(barrel-19+j*10,242,7,33,'steel');r(barrel-18+j*10,249,4,17,color)})
  }else if(fixed.id==='leech'){
   r(front+17,244,72,31,'black',4);r(front+23,249,55,20,'steel')
   line(front+29,259,front+69,259,color,5);line(front+49,251,front+49,267,color,5)
  }else if(fixed.id==='return'){
   const u=mag-22,v=pistol?308:288
   r(u,v,44,39,'black',4);rep(3,j=>r(u+6,v+5+j*10,32,6,color))
  }else{
   const u=pistol?462:bull?474:515
   r(u,261,48,21,'black',3);rep(4,j=>r(u+5+j*10,265,6,12,color))
  }
 }
 })
 return '<defs>'+defs+'<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".54" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs><g id="profile">'+html+'</g><use href="#profile" filter="url(#grain)" opacity=".21" style="mix-blend-mode:overlay"/>'
}

function tune(i,k){
 let n=1
 for(let id of p.mods[i])n*=id==='heavyRound'&&k===3&&rarity(i)===rarities[0]?1.05:(partById.get(id)?.[6]?.[k]??1)
 return n
}
const partById=new Map(parts.map(a=>[a[0],a]))
function reloadTime(i){return guns[i][6]*(active('Overclock')?1.2:active('Hot barrel')?1.15:1)/p.quick*softLimit(tune(i,6),.84,.75)}
let draft,slotName,benchDrafts,compareStock=false
const gunFamilies=['Pistol','SMG','Shotgun','Arc rifle','Heavy energy','Assault rifle','Scatter','Heavy AR','Marksman','SMG','Heavy volley','Heavy explosive','Arc SMG','Compact','Heavy pistol','Auto pistol','Volley pistol','Heavy pistol','Auto pistol','Volley pistol','Marksman','Arc pistol','Heavy pistol','SMG','Shotgun','Marksman','Assault rifle','SMG',...signatures.map(s=>s.family)]
// Each workbench stocks most parts; every part has a 20% chance to be missing at a given
// bench (rolled once per bench per raid). Parts you already built for a gun stay available.
let benchStation=null
function benchStock(id){
 if(!id||!benchStation)return true
 benchStation.missing??=new Set(parts.filter(()=>rnd(1)<.2).map(a=>a[0]))
 return !benchStation.missing.has(id)||p.built[p.gun]?.includes(id)
}
function bench(q){
 if(p.main==null&&p.side==null)return say('No weapon equipped')
 if(q)benchStation=q
 benchDrafts=new Map();compareStock=false;openBuild(p.gun)
}
function openBuild(i){
 equip(i)
 let entry=benchDrafts.get(i)
 if(!entry){entry={mods:p.mods[i].slice(),slot:'Ammo',undo:[]};benchDrafts.set(i,entry)}
 draft=entry.mods;slotName=entry.slot;showBench()
}
function undoBuild(){
 let entry=benchDrafts.get(p.gun),last=entry.undo.pop()
 if(!last)return
 draft=last.mods;slotName=last.slot;showBench()
}
function resetBuild(){
 benchDrafts.get(p.gun).undo.push({mods:draft,slot:slotName})
 draft=p.mods[p.gun].slice();showBench()
}


function slotOfPart(id){return partById.get(id)[3]}
function draftCost(){return draft.reduce((n,id)=>n+(p.built[p.gun].includes(id)?0:partById.get(id)[2]),0)}
function previewPart(id){
 if(mode!=='bench'||fixedFitting(p.gun)?.slot===slotName||id&&(!compatible(partById.get(id),p.gun)||slotOfPart(id)!==slotName||!benchStock(id)))return
 if((draft.find(k=>slotOfPart(k)===slotName)||'')===id)return;benchDrafts.get(p.gun).undo.push({slot:slotName,mods:draft})
 draft=draft.filter(k=>slotOfPart(k)!==slotName)
 if(id)draft.push(id)
 playFX('snap',.24);showBench()
}
function commitBuild(){
 let i=p.gun,cost=draftCost()
 if(mode!=='bench'||cost>p.scrap||new Set(draft.map(slotOfPart)).size!==draft.length||!draft.every(id=>compatible(partById.get(id),i)))return
 p.scrap-=cost
 for(let id of draft)if(!p.built[i].includes(id))p.built[i].push(id)
 p.mods[i]=draft.slice()
 let overflow=Math.max(0,p.ammo[i]-cap(i))
 p.ammo[i]-=overflow;let surplus=Math.max(0,p.reserve[i]+overflow-reserveMax(i));addReserve(i,overflow);if(surplus)spill(p,"ammo",surplus,sidearm(i)?0:1);p.re=0
 benchDrafts.get(i).undo=[]; playFX('rack',.52);showBench()
}
function ratings(i,mods){
 let old=p.mods[i];p.mods[i]=mods
 try{return [power(i),60/delay(i),cap(i),reloadTime(i),100*kickScale(i),spread(i,45,0)*180/pi,spread(i,300,0)*180/pi,targetZoom()*100,reserveMax(i),100*tune(i,7),100*tune(i,11),power(i)*guns[i][5]*cap(i)/(delay(i)*cap(i)+reloadTime(i))]}
 finally{p.mods[i]=old}
}
const benchSymbols={
 '0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e',
 '.':'00000000000606','-':'0000001f000000','+':'0004041f040400','/':'01010204081010','%':'19190204081313','[':'0e08080808080e',']':'0e02020202020e','·':'00000004000000','°':'06090600000000','&':'0c12140815120d','→':'0004021f020400','⚙':'04150e1b0e1504'}
// Pixel lettering from the bitmap table is off so the workbench and the vending machines use
// the same pixel font as every other screen. Set to true to bring the bitmap letters back.
const PIXEL_TEXT=false
// Serial stamp on the gun art, spelled with the same 5x7 bitmap letters so it stays pixel art.
function stampPath(t,x0,y0,col){let d='',x=x0
 for(let ch of t.toUpperCase()){let code=glyphs[ch]||benchSymbols[ch];if(!code){x+=4;continue}
  for(let y=0;y<7;y++){let bits=parseInt(code.slice(y*2,y*2+2),16);for(let j=0;j<5;j++)if(bits&(16>>j))d+='M'+(x+j)+' '+(y0+y)+'h1v1h-1Z'}
  x+=6}
 return '<path fill="'+col+'" d="'+d+'"/>'}
function pixelWords(t){
 if(!PIXEL_TEXT){let span=document.createElement('span');span.className='pxWord plain';span.textContent=t;return span}
 let str=t.toUpperCase().replace(/−/g,'-').replace(/×/g,'X').replace(/\s+/g,' ').trim(),d='',x=0
 for(let ch of str){
 let code=glyphs[ch]||benchSymbols[ch]
 if(!code){x+=4;continue}
 for(let y=0;y<7;y++){
 let bits=parseInt(code.slice(y*2,y*2+2),16)
 for(let j=0;j<5;j++)if(bits&(16>>j))d+='M'+(x+j)+' '+y+'h1v1h-1Z'
 }
 x+=6
 }
 let span=document.createElement('span')
 span.className='pxWord'
 span.innerHTML='<svg viewBox="0 0 '+x+' 7" style="width:'+x/7+'em" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="'+d+'"/></svg>'
 let alt=document.createElement('span');alt.textContent=t;alt.className='pxAlt';span.append(alt)
 return span
}
const benchIcons={
 Ammo:[0x2220,0x7770,0x7770,0x5550,0x7770,0x7770,0x7770,0x5550,0x7770],
 Trigger:[0x7ffc,0x4404,0x4404,0x4204,0x4304,0x4184,0x4004,0x3ff8],
 Magazine:[0x0ff8,0x0948,0x0948,0x0948,0x1290,0x1290,0x2520,0x3fe0,0x03e0],
 Grip:[0x3ffc,0x1ff8,0x0810,0x1ff0,0x1020,0x1fe0,0x2040,0x3fc0],
 Muzzle:[0,0x7fe0,0x54a0,0x54be,0x54be,0x54a0,0x7fe0],
 Light:[0x6000,0x5800,0x47fc,0x44ac,0x44ac,0x47fc,0x5800,0x6000],
 Sight:[0x0f00,0x0980,0x08c0,0x0860,0x0838,0x0ff8,0x3ffe,0x3ffe],
 Offset:[0x03f0,0x0618,0x0c0c,0x180c,0x3018,0x2030,0x3fe0],
 Stock:[0x003e,0x007e,0x7fc6,0x4046,0x7fe6,0x0036,0x001e,0x000e],
 Utility:[0,0x7ffe,0x5552,0x5552,0x5552,0x5552,0x7ffe],
 Wedge:[0,0x7ffe,0x7ffe,0x200c,0x1018,0x0830,0x0460,0x03c0],Stop:[0,0x7ffe,0x7ffe,0x21c0,0x11c0,0x1fc0,0x0fc0],
 Rail:[0,0x1ff8,0x1888,0x788e,0x188e,0x1888,0x1ff8],
 Storage:[0x1110,0x7ffe,0x5112,0x5112,0x7ffe,0x5112,0x5112,0x7ffe]}
function slotIcon(s){
 let d=''
 benchIcons[s].forEach((bits,y)=>{for(let x=0;x<16;x++)if(bits&(1<<(15-x)))d+='M'+x+' '+y+'h1v1h-1Z'})
 return '<svg class="pxIcon" viewBox="0 0 16 9" shape-rendering="crispEdges"><path fill="currentColor" d="'+d+'"/></svg>'
}
function pixelWorkshop(){
 let root=layer.querySelector('.assembly'),walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[]
 while(walker.nextNode())if(walker.currentNode.nodeValue.trim()&&!walker.currentNode.parentNode.closest('svg'))nodes.push(walker.currentNode)
 for(let el of nodes)el.replaceWith(pixelWords(el.nodeValue))
 pixelGunPreview(root.querySelector('.hero'))
}
function pixelGunPreview(src){
 let dst=document.createElement('canvas'),im=new Image()
 dst.width=320;dst.height=180;dst.className='pixelGun'
 src.setAttribute('xmlns','http://www.w3.org/2000/svg');src.setAttribute('width','640');src.setAttribute('height','360')
 src.querySelector('use')?.remove()
 src.querySelector('filter')?.remove()
 src.replaceWith(dst)
 im.onload=()=>{
 let ctx=dst.getContext('2d');ctx.drawImage(im,0,0,320,180)
 let img=ctx.getImageData(0,0,320,180),a=img.data
 for(let y=0;y<180;y++)for(let x=0;x<320;x++){
 let k=(y*320+x)*4
 if(a[k+3]<21){a[k+3]=0;continue}
 let bias=((x^y)&1)?2:-2
 if(a[k+3]<200)a[k+3]=a[k+3]<85?125:255
 for(let j=0;j<3;j++)a[k+j]=Math.round((a[k+j]+bias)/14)*14
 }
 ctx.putImageData(img,0,0)
 }
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src.outerHTML)
}

function showBench(){
 let i=p.gun,small=sidearm(i),own=p.built[i],current=p.mods[i],cost=draftCost(),changed=draft.length!==current.length||draft.some(k=>!current.includes(k))
 let list=parts.filter(a=>compatible(a,i)),slots='',lines=''
 const fixed=fixedFitting(i)
 let entry=benchDrafts.get(i);entry.mods=draft;entry.slot=slotName
 let anchors=small?{Storage:[690,388],Muzzle:[202,250],Rail:[300,250],Sight:[580,190],Offset:[620,201],Trigger:[483,295],Light:[255,310],Ammo:[350,300],Grip:[607,350],Magazine:[621,438]}:
 {Muzzle:[136,260],Rail:[244,255],Sight:[521,206],Offset:[615,218],Trigger:[545,301],Stock:[820,248],Light:[192,289],Utility:[265,298],Grip:[309,310],Magazine:[450,344],Ammo:[501,288],Storage:[868,272]}
 let front=profileFront(i),bull=[6,9,10,12].includes(i),short=bull||[1,23,27].includes(i),revolver=[17,20,22].includes(i)
 if(small){
  let ml=revolver?front:front-(i===14||i===16?36:14),my=i===22?260:242
  let gx=revolver?606:i===15?565:i===19?610:555
  anchors.Muzzle=[ml*1.48-276,my*1.48-139]
  anchors.Rail=[(front+35)*1.48-276,(i===15?256:i===22?278:286)*1.48-139]
  anchors.Sight=[554*1.48-276,(i===15?192:208)*1.48-139]
  anchors.Ammo=[(revolver?526:490)*1.48-276,248*1.48-139]
  anchors.Trigger=[(revolver?534:gx-42)*1.48-276,294*1.48-139]
  anchors.Grip=[gx*1.48-276,335*1.48-139]
  anchors.Magazine=[i===15?446*1.48-276:(revolver?624:gx)*1.48-276,(i===15?325:revolver?365:388)*1.48-139]
  anchors.Storage=[618*1.48-276,365*1.48-139]
 }else{
  anchors.Muzzle=[front-(i===11?38:i===8?32:i===4?0:24),259]
  anchors.Rail=[front+(i===12?56:48),i===11?214:254]
  anchors.Sight=[i===12?380:535,(i===10||i===12)?178:210]
  anchors.Offset=[i===12?455:605,(i===10||i===12)?176:210]
  anchors.Trigger=[i===23?465:bull?490:548,301]
  anchors.Stock=[i===12?725:short?755:805,255]
  anchors.Storage=[i===12?775:short?805:865,275]
  anchors.Grip=[i===23?380:i===9?270:303,draft.includes('tube')?321:298]
  anchors.Ammo=[i===23?450:515,245]
  anchors.Magazine=i===12?[430,224]:bull?[670,345]:i===23?[505,368]:i===27?[448,348]:i===7?[445,336]:[453,draft.includes('quick')||i===8?321:350]
 }
 for(let row of [0,1]){
 let names=(row?['Grip','Magazine','Ammo','Storage']:['Muzzle','Rail','Sight','Trigger','Offset','Stock']).filter(s=>fixed?.slot===s||list.some(a=>a[3]===s))
 if(small&&row)names=['Ammo','Grip','Magazine','Storage'].filter(s=>fixed?.slot===s||list.some(a=>a[3]===s))
 names.forEach((s,j)=>{
 let x=500+(j-(names.length-1)/2)*157,y=row?507:54,[u,v]=anchors[s],sel=s===slotName,id=draft.find(k=>slotOfPart(k)===s)
 let col=fixed?.slot===s?fixed.color:sel?'#ffab56':id?'#9fc9bd':'#b3c3ca88'
 lines+='<path d="M'+x+' '+y+'V'+(row?440:125)+'L'+u+' '+v+'" fill="none" stroke="'+col+'" stroke-width="1.5"/><circle cx="'+u+'" cy="'+v+'" r="4" fill="'+col+'"/>'
 slots+='<button class="node '+(sel?'sel ':'')+(id?'fit':'')+'" style="left:'+x/10+'%;top:'+y/5.6+'%" onclick="slotName=\''+s+'\';showBench()" title="'+(id?partById.get(id)[1]:s)+'">'+slotIcon(id==='tube'?'Utility':id==='lamp'?'Light':id==='angle'?'Wedge':id==='vector'?'Stop':s)+'<span>'+(s===fixed?.slot?'Locked':s==='Grip'&&!small?'Mount':s)+'</span></button>'
 })
 }
 let live=ratings(i,compareStock?[]:current),sim=ratings(i,draft)
 let stats=['Damage','RPM','Capacity','Reload','Recoil','Near spread','Far spread','View','Reserve','Recovery','Buildup','Sustained DPS'].map((name,j)=>{

 let f=n=>n.toFixed([1,0,0,2,0,1,2,0,0,0,0,1][j])+['','','','s','%','°','°','%','','%','%',''][j]
 let d=f(sim[j])===f(live[j])?0:sim[j]-live[j],color=!d?'#dae3e5':d*([3,4,5,6,10].includes(j)?-1:1)>0?'#88e8b5':'#ff927d'
 return '<div title="'+(['Damage per hit','Rounds per minute','Magazine size','Reload duration','Lower recoil is better','Spread at close range','Spread at long range','View distance','Maximum reserve','Higher means spread settles sooner','Lower means slower spread growth','Estimated direct damage per second with reloads. Assumes every shot hits one target.'][j])+'" class=metric style="--tone:'+color+';--fill:'+Math.min(100,100*sim[j]/[140,750,100,3,140,35,10,180,430,140,140,300][j])+'%"><span>'+name+'</span><strong style="color:'+color+'">'+(d?'<small>'+f(live[j])+' → </small>':'')+f(sim[j])+(j===0&&guns[i][5]>1?' ×'+guns[i][5]:'')+'</strong></div>'
 }).join('')
 let choices=[['','Standard',0,slotName,slotName==='Ammo'?'Standard rounds':slotName==='Trigger'?'Factory trigger':'No attachment'],...list.filter(a=>a[3]===slotName)]
 if(fixed?.slot===slotName)choices=[['',fixed.name,0,slotName,'Permanent · '+fixed.effect]]
 let cards=choices.map(([id,name,n,s,note])=>{
 if(id==='heavyRound'&&rarity(i)===rarities[0])note='+5% damage · +16% recoil'
 let fitted=id?current.includes(id):!current.some(k=>slotOfPart(k)===s),selected=id?draft.includes(id):!draft.some(k=>slotOfPart(k)===s)
 let stock=fixed?.slot!==slotName&&benchStock(id)
 return '<button class="choice '+(selected?'sel':'')+(stock?'':' gone')+'" data-id="'+id+'" '+(stock?'':'disabled ')+'onclick="previewPart(\''+id+'\')"><div>'+name+'<span>'+(fitted?'FITTED':!id?'FREE':!stock?'NOT IN STOCK':own.includes(id)?'OWNED':amount('scrap',n))+'</span></div><small>'+note+'</small></button>'
 }).join('')
 screen('bench',`<section class="assembly">
 <header><strong><i>///</i> WORKBENCH</strong>${[p.main,p.side].map((id,k)=>'<button class="'+(id===i?'sel':'')+'" '+(id==null?'disabled':'onclick="openBuild('+id+')"')+'>'+['Primary','Secondary'][k]+' &nbsp; / &nbsp; '+(id==null?'Empty':guns[id][0])+'</button>').join('')}<b>${amount('scrap',p.scrap)}</b><button onclick="play()">Exit &nbsp; [E]</button></header>
 <div class="studio"><div class="model"><div><strong>${guns[i][0]}</strong> ${badge(i)}${fixed?" · "+fixed.name+" ("+fixed.slot+" locked)":""}  / ${gunFamilies[i]}${gunDesc(i)?' · '+gunDesc(i):''}</div><span>${draft.length} / ${Object.keys(anchors).filter(s=>fixed?.slot===s||list.some(a=>a[3]===s)).length} SLOTS</span><button class="${compareStock?'sel':''}" onclick="compareStock=!compareStock;showBench()">${compareStock?'VS STOCK':'VS FITTED'}</button></div>
 <div class="schematic"><svg viewBox="0 0 1000 560" class="hero">${assemblyArt(i,draft)}${lines}</svg>${slots}</div></div>
 <aside><label>ATTACHMENTS &nbsp; / &nbsp; ${String(choices.length-1).padStart(2,'0')}</label><strong>${slotName==='Grip'&&!small?'Lower mount':slotName==='Rail'?'Side rail':slotName}</strong><div class="choices">${cards}</div><div class="owned">Free refits · Diminishing returns</div></aside>
 <div class="metrics">${stats}</div>
 <div class="actions"><span>Move speed &nbsp; ${Math.round(mobilityFactor(i,compareStock?[]:current)*100)}% ${Math.round(mobilityFactor(i,compareStock?[]:current)*100)!==Math.round(mobilityFactor(i,draft)*100)?" → "+Math.round(mobilityFactor(i,draft)*100)+"%":""}</span><button style="margin-left:auto" onclick="undoBuild()" ${entry.undo.length?"":"disabled"}>Undo</button><button onclick="resetBuild()" ${changed?"":"disabled"}>Reset</button><span>${cost?'Cost &nbsp; '+cost+' scrap':changed?'Free refit':'No changes'}</span><button class="confirm" onclick="commitBuild()" ${!changed||cost>p.scrap?'disabled':''}>${cost>p.scrap?'Need '+(cost-p.scrap)+' more scrap':cost?'Craft & equip':'Apply build'}</button></div></section>`)
 pixelWorkshop()
}














































// Normal view is 90 % of the old distance. Scopes, long guns and helmet optics add only
// 40 % of their bonus, at most +25 % on top.
function targetZoom(){let raw=(p.gun===5?1.2:p.gun===8?1.5:1)*tune(p.gun,5)*(1+(p.kit.helmet?.sight||0)/100);return .9*(raw>1?Math.min(1.25,1+(raw-1)*.4):raw)}
function workTable(){
 box(-26,-35,52,70,'#101a22');box(-24,-32,48,64,'#435464')
 for(let i=-21;i<24;i+=6)box(i,-30,5,56,'#6d5646')
 box(-22,-31,44,10,'#102433');box(-18,-30,36,3,cyan)
 box(-21,-16,42,29,'#243c47');for(let i=-18;i<18;i+=5)box(i,-15,1,27,'#58717d')
 rot(0,0,-.46,()=>{box(-16,-2,30,5,'#0f141e');box(-12,-2,18,2,'#7a939c');box(3,2,4,6,'#bb8e49')})
 box(-18,17,18,8,'#7b3231');box(5,18,15,2,'#a1abb1');box(10,22,10,2,'#bd9445')
 glow(0,-28,40,'#64eaff45');label('BENCH',0,-21,8,cyan,'center')
}

// A fourth field is only needed for a finite progression.
const vaultPerk=['Vault','Clear furniture and barricades. Landing staggers nearby infected. +12 px radius per extra rank.',()=>p.vault=Math.max(2,+p.vault||0),null,20]
const perks=[vaultPerk,
 ['Last Chamber','The final round deals +100% damage per rank and pierces two extra infected.',()=>{}],
 ['Blood Trail','Wounded infected leave trails for 6 s. Others move 25% slower on them. +2 s per extra rank.',()=>{}],
 ['Controlled Demolition','Broken barricades scatter shrapnel, knocking down infected and dealing 60 damage per rank.',()=>{}],
 ['Chain Reaction','Frozen kills spread frost within 100 units. +20 range per extra rank.',()=>{}],
 ["Dead Man’s Switch",'Once per raid, survive a lethal hit for 6 s. Kill 10 infected in time to return with 30 HP.',()=>{},1],
 ['Second wind','Full stamina every wave. Each extra rank grants one free stamina action per wave.',()=>{}],
 ['Steady pulse','Regenerate 1 stamina every second per rank, even during cooldown.',()=>{}],
 ['Scrap medic','Recover 10 HP per rank each wave unless infected.',()=>{}],
 ['Deep pockets','Gain 40 primary rounds each wave. +20 per extra rank.',()=>{}],
 ['Cold steel','50% base knockdown. Melee finishers deal +50% damage per rank to fallen infected.',()=>{}],
 ['Utility pouch','Carry one more utility item.',()=>p.pouch++],
 ['Magnet','Extend pickup radius by 16 px.',()=>p.magnet++],
 ['Ammo finder','+0.75 percentage points to drop chance per ammo type.',()=>p.luck++],
 ['Ammo yield','+1.5 rounds per drop on average. Fractional rounds roll individually.',()=>p.yieldBonus++],
 ['Heavy hitter','+7% of base weapon damage.',()=>p.power+=.07],
 ['Quick draw','+6% of base firing speed.',()=>p.rate+=.06],
 ['Recovery','After 10 seconds out of combat, heal 1 HP per rank every 10 seconds.',()=>{p.heal++;p.peace=0}],
 ['Fortify','+20% base HP for all barricades. Retains current damage percentage.',()=>setStrength(p.fort+20)],
 ['Reclaim','Convert 20% of sidearm pickups to primary ammo. Each extra rank adds 1 bonus round per 5 converted.',()=>p.convert=1],
 ['Reserve swap','Convert 20% of primary pickups to sidearm ammo. Each extra rank adds 1 bonus round per 5 converted.',()=>p.convert=-1],
 ['Kickback','Sidearm kills have a 2% chance per rank to return one primary round.',()=>p.kickback=(p.kickback||0)+2],
 ['Relay','Gun kills on Wreckers or Screamers load 25% of the other magazine per rank from reserve.',()=>{}],
 ['Salvage','+1.2 percentage points to scrap drop chance before wave scaling.',()=>p.salvage+=2],
 ['Ice rounds','Hits slow by 22% for 2 seconds per rank. Stronger frost takes priority.',()=>{}],
 ['Overload','Every 10th kill shocks infected within 90 px for 15.6 damage. +15 per extra rank.',()=>{}],
 ['Razor wire','Deal 2.5 damage per rank each time an infected hits a barricade.',()=>p.spikes+=5],
 ['Phase shift','Add 0.2 s of immunity after a hit.',()=>p.guard+=.2],
 ['Echo shot','Fire a free extra volley every 10th, 9th or 8th shot.',()=>{},3],
 ['Last stand','+25% direct damage per rank below 35% HP.',()=>{}],
 ['Field crew','Repair 40% of each standing barricade’s max HP per rank after every wave.',()=>p.crew+=40],
 ['Knockout','+10 percentage points to melee knockdown chance.',()=>{}],
 ['Catch breath','Stamina recovery starts 2 seconds sooner per rank. Minimum delay 2 seconds.',()=>{},3],
 ['Courier','+4% of base movement speed.',()=>p.speed+=188*.04],
 ['Bounty','+4 percentage points to cash drop chance.',()=>p.bounty+=4],
 ['Fast hands','+9% of base reload speed.',()=>p.quick+=.09],
 ['Dead reckoning','Headshot kills return a round to the magazine and boost your next headshot by 25% per rank for 4 s.',()=>{}],
 ['Ground zero','At the end of a slide, knock down nearby infected and deal 15 damage per rank.',()=>{}]]
const deals=[
 ['Salvager','+6 percentage points to scrap drops','Cash drops lose 5 percentage points'],
 ['Redline','Recover 5 extra stamina per second','Take 10% more damage'],
 ['Hot barrel','+15% base weapon damage','Reloads take 15% longer'],
 ['Glass cannon','+20% of base weapon damage','Take 16% more damage'],
 ['Overclock','+22% of base fire rate','Reloads take 20% longer'],
 ['Blood money','+10 percentage points to cash drop chance.','Take 12% more damage'],
 ['Siege tax','+30% of base barricade HP','Building, reinforcing and repairs cost 25% more'],
 ['Iron hide','Take 16% less damage','Move 7% slower'],
 ['Parasite','Heal 2 extra HP every 10 seconds outside combat','Deal 10% less weapon damage']]
