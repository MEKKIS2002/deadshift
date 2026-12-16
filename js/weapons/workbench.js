function compatible(a,i){
 if(!a||a[0]==='race'&&rarity(i)===rarities[0])return false
 if(gunBans[i]?.includes(a[0]))return false
 // Silencers are for sidearms only.
 if(a[0]==='silencer'&&!sidearm(i))return false
 // Light vision fits every sidearm; it takes the rail, so it replaces a laser or lamp.
 if(a[0]==='nv'&&sidearm(i))return true
 if(shotguns.includes(i))return Array.isArray(a[5])&&a[5].includes(i)
 if(sidearm(i))return a[0]==="stockpile"||shortKits[i].split(' ').includes(a[0])||Array.isArray(a[5])&&a[5].includes(i)&&['slim','pad','fork','iron'].includes(a[0])
 return !a[5]||a[5]==='long'||Array.isArray(a[5])&&a[5].includes(i)
}
function has(id,i=p.gun){return p.mods[i].includes(id)}
function reserveMax(i){return Math.round(packs[i]*(sidearm(i)?Math.max(3,420/packs[i]):1)*tune(i,10)*(1+(sidearm(i)?0:p.kit.vest?.extra||0)/100)*(p.reserveSkill||1))}
function addReserve(i,n){p.reserve[i]=Math.min(reserveMax(i),p.reserve[i]+n)}
function cap(i){return Math.round(guns[i][2]*tune(i,1))}
function delay(i){return guns[i][4]*tune(i,2)/(p.rate+(active('Overclock')?.22:0))}
function power(i){return guns[i][3]*tune(i,3)*(sidearm(i)?.7:.65)*(p.power+(active('Glass cannon')?.2:0))*(active('Parasite')?.9:1)}
// Keep one part's full effect, then smoothly reduce overlapping bonuses.
function softLimit(k,start,floor){
 if(k>=start)return k
 let span=start-floor
 return floor+span*span/(span+start-k)
}
function kickScale(i){return softLimit(tune(i,4),.72,.51)*(p.recoilSkill||1)}
// Original side elevations for the workshop, drawn in local design coordinates.
function profileFront(i){
 return sidearm(i)?([13,15].includes(i)?383:[14,17,20,22].includes(i)?292:330):([1,12,6].includes(i)?237:i===8?116:165+i%4*12)
}
// Built-in parts so every model has its own silhouette in the workbench and inventory.
// Built-in shapes only (no attachments): each model's own furniture, barrel and action.
const gunLooks={1:['wire'],2:['nomag','woodfurn','pump'],3:['longbar','carry'],4:['nomag','fatbore','woodfurn'],5:['carry'],6:['tri','nomag','bull'],7:['beltbox','longbar'],8:['longbar','bolt'],9:['bull'],10:['carry','bull'],11:['fatbore','nomag'],12:['wire','bull'],
 13:[],14:['longslide'],15:['wire'],16:['woodgrip'],17:['cyl','woodgrip'],18:[],19:['tri','woodfurn'],20:['cyl','longslide'],21:[],22:['cyl'],
 23:['wire'],24:['tri','nomag','woodfurn'],25:['woodfurn','longbar'],26:['woodfurn'],27:['wire','bull']}
function assemblyArt(i,real){
 let mods=[...new Set([...real,...(gunLooks[i]||[])])]
 const pistol=sidearm(i),has=k=>mods.includes(k),heavy=[2,7,10,11,14,17,22].includes(i),tech=[3,4,6,9,10,11,12,18,19,20,21,22].includes(i)
 let tone=['#92795d','#668078','#ad7041','#6c8aa9','#c28141','#718062','#795f86','#897760','#655b4a','#578797','#857054','#875978','#418784','#808d92','#906141','#586962','#8c725b','#526e8c','#548e9a','#ae946d','#787084','#ab7345','#796787','#6f7b84','#7a5233','#6b6a58','#8a5a32','#5b6670'][i]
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
 defs+='<linearGradient id="'+name+'" x2="0" y2="1">'+colors.map((c,j)=>'<stop offset="'+j/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 }
 let front=profileFront(i),rear=pistol?646:665
 let barrel=pistol?front-14:front-63
 let optic=pistol?554:535,grip=pistol?555:590,mag=pistol?grip:453
 function texture(x,y,w,h,n=8){rep(n,j=>line(x+j*w/n,y,x+j*w/n+1,y+h,'#0b0f1399',2))}
 function rails(x,y,n){rep(n,j=>r(x+j*10,y,9,6,'steel',.6))}
 function muzzle(){
 r(barrel,246,front-barrel+16,18,'alloy');r(barrel,244,12,22,'black')
 let len=has('silencer')?96:has('veil')?55:has('comp')?49:has('helix')?39:has('iris')?52:11
 let size=len>12?34:23
 r(barrel-len,255-size/2,len+4,size,'black',3)
 r(barrel-len,255-size/2,5,size,'steel')
 if(has('tri')){for(let j of [-1,1])r(barrel-34,250+j*20,40,12,'black',4);r(barrel-38,236,10,38,'steel')}
 if(has('silencer')){r(barrel-93,241,87,29,'steel');r(barrel-88,240,5,31,'black');r(barrel-25,240,15,31,'black');texture(barrel-23,242,12,26,4)}else if(len>12){r(barrel-12,239,13,32,'steel');texture(barrel-10,241,10,28,4)
 rep(has('veil')?6:3,j=>r(barrel-len+8+j*(has('veil')?5:8),245,has('veil')?2:5,18,'#10151a',1,'#484c50'))}
 }
 function handle(){
 group('translate('+grip+' 0) skewX(13)',()=>{
 let x=-68
 shape('M-72 271h61l-4 31 8 67-13 6h-49l4-17-5-39 6-14Z','black')
 r(x+3,297,51,69,pistol||has('wrap')?'coat':'black',7)
 rep(15,j=>{line(x+9,303+j*4,x+48,303+j*4,'#10161999',1.8);line(x+10,304+j*4,x+47,304+j*4,'#ffffff23')})
 if(has('brace'))r(x+47,293,11,78,'steel',4)
 screw(x+29,306,3);screw(x+29,356,3)
 let h=pistol?(has('ext')?28:has('quick')?4:has('box')?37:9):4
 r(x+3,369,54,h,'steel');r(x,368+h,61,6,has('quick')?'coat':'black')
 if(has('drum')&&pistol)r(x-10,362,80,47,'black',14)
 })
 shape('M'+(grip-78)+' 280q0 39 14 40h65l8-13h-62q-12 0-12-27Z','black')
 shape('M'+(grip-42)+' 280q-15 14 3 24q-7-12 8-23Z','alloy')
 }
 function stock(){
 if(has('wire')){
  r(645,238,40,24,'black');r(683,236,150,9,'steel',3);r(683,262,150,9,'steel',3);r(826,232,16,46,'black',4);screw(834,255,5)
  return
 }
 let end=[1,12,6].includes(i)?854:944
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
 if(has('nomag')){r(410,282,70,14,'black',4);return}
 // Belt-fed: the magazine slot changes the ammo box instead of adding a mag.
 if(has('beltbox')){
  let olive='#4a5232',hi='#6b7445',dk='#2f3420'
  if(has('drum')){r(380,290,126,96,olive,8);r(386,296,114,10,hi);r(392,330,102,3,dk);rep(3,j=>r(398+j*34,346,24,30,dk,3));shape('M506 300q28-18 30 -40','none','#8a7a4a',5)}
  else if(has('box')){r(372,292,66,82,olive,4);r(442,292,66,82,olive,4);r(376,297,58,8,hi);r(446,297,58,8,hi);screw(405,350,5);screw(475,350,5)}
  else if(has('ext')){r(395,292,96,104,olive,4);r(400,297,86,9,hi);r(402,340,82,2,dk);screw(443,372,5)}
  else if(has('quick')){r(405,292,76,56,olive,4);r(410,297,66,8,hi);r(430,276,26,10,'black',3);screw(443,326,4)}
  else{r(395,292,96,74,olive,4);r(400,297,86,9,hi);r(402,330,82,2,dk);screw(443,350,5)}
  return
 }
 let end=has('ext')?424:has('quick')?363:has('box')?414:i===8?342:393
 group('translate('+mag+' 0)',()=>{
 if(has('drum')){r(-36,286,72,50,'steel');add('<circle cx="0" cy="367" r="59" fill="url(#black)" stroke="#080d11" stroke-width="5"/>')
 rep(16,j=>group('rotate('+j*22.5+' 0 367)',()=>r(-5,314,10,25,'steel')));screw(0,367,17);return}
 let bend=i%3===0?0:22
 shape('M-32 284H33Q33 '+(end-28)+' '+(33-bend)+' '+end+'l-68 -6Q-29 330-32 284Z',has('ext')?'coat':'steel')
 rep(4,j=>{let x=-22+j*14;shape('M'+x+' 304Q'+x+' '+(end-30)+' '+(x-bend+3)+' '+(end-10),'none','#13191da8',6)})
 r(-36-bend,end-7,75,10,has('quick')?'coat':'black')
 })
 }
 function opticArt(){
 if(!(has('scope')||has('range'))&&!has('dot')&&!has('halo')&&!has('scout'))return
 let big=(has('scope')||has('range'))||has('scout')
 group('translate('+optic+' 0)',()=>{
 r(-39,205,76,13,'black');r(-30,199,55,9,'steel')
 if(big){r(-70,171,138,29,'black',7);r(-80,164,43,43,'steel',4);r(39,167,39,36,'steel')
 texture(44,169,30,32);r(-10,160,25,13,'steel');screw(0,185,10);r(-81,167,5,37,'glass')}
 else{shape('M-22 202V178l7-6h12l17 19h12l7 12Z',has('halo')?'coat':'black');r(-20,177,7,22,'glass');screw(12,197)}
 })
 }
 group(pistol?'translate(-276 -139) scale(1.48)':'translate(0 4)',()=>{
 if(!pistol){stock();magazine()}
 handle();muzzle()
 if(!pistol){
 r(front,225,449-front,60,i%2?'black':'coat',6);rails(front+5,218,Math.floor((425-front)/10))
 rep(Math.floor((410-front)/26),j=>{r(front+10+j*26,234,20,8,'#11161a',4,'#787e7e');r(front+10+j*26,252,20,12,'#11161a',4,'#747878')})
 if(i===2||i===8){r(front-48,272,198,20,'steel');r(front+13,252,151,35,'coat',8);texture(front+26,255,128,27,20)}
 if(tech){r(front+10,213,112,19,'black',5);rep(7,j=>r(front+18+14*j,219,10,5,tone));r(front-17,225,30,59,'steel');texture(front-12,228,20,52,5)}
 r(front+4,269,416-front,12,'black');rails(front+21,283,Math.floor((390-front)/10))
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
 let x=pistol?front:417
 shape('M'+x+' 228l12-10H'+(rear-18)+'l18 14v42l-13 10h-128l-21 13H'+x+'Z',heavy||tech?'coat':'steel')
 r(x+4,224,rear-x-8,42,pistol?(i===13||i===20?'alloy':i===15||i===18?'coat':'steel'):'black',4)
 line(x+7,227,rear-9,227,'#ffffff77',1.6)
 r(x+9,267,rear-x-22,7,'steel')
 r(pistol?449:461,229,pistol?89:112,21,'#101416',4,'#919692')
 r(pistol?451:463,230,pistol?70:87,16,'alloy')
 texture(rear-62,228,47,33,heavy?7:12)
 if(pistol){r(front+8,213,14,7,'black');r(rear-35,211,31,9,'black');r(front+3,279,121,10,'black');texture(front+5,230,38,26);if(i===14||i===17||i===20){r(642,214,14,30,'black');screw(650,221);r(307,264,117,16,'steel');texture(320,268,77,8)}}
 else{rails(x,212,21);r(412,277,82,24,'black');r(415,292,77,8,'steel')}
 for(let u of [x+15,rear-23,560])screw(u,279,4)
 r(512,271,32,10,'black');screw(537,275,3)
 add(stampPath('DS-'+(110+i*7)+' / '+guns[i][0].toUpperCase(),pistol?412:479,254,'#d4dada'))
 if(pistol&&tech){
 r(front+2,218,94,13,'black');rep(6,j=>r(front+10+j*13,221,9,6,tone))
 r(front+5,257,76,9,'black');line(front+9,260,front+74,260,tone,3)
 }
 if(pistol&&[15,16,19].includes(i))rails(front+4,211,10)
 if(has('wrap')){rep(5,j=>line(576+j*2,320+j*8,615+j*2,314+j*8,'#34383b',6))}
 let ammo=real.find(id=>slotOfPart(id)==='Ammo')
 if(ammo)rep(3,j=>r(x+66+j*10,279,7,8,({heavyRound:'#ea9456',pierceRound:'#b7c8d6',matchRound:'#ffda71',tightRound:'#94b889'})[ammo]))
 if(real.some(id=>slotOfPart(id)==='Trigger'))r(grip-49,285,8,17,'#d6ad71')
 opticArt()
 if(has('offset')){r(600,196,23,23,'steel');r(603,199,17,13,'glass')}
 // Profile overlays for specialist parts.
 if(has('fold')){r(648,227,29,52,'alloy');screw(662,239,7);screw(662,268,7);r(683,230,134,8,'black')}
 if(has('buffer')){r(259,284,85,16,'alloy');r(273,300,57,38,'black',8);rep(4,j=>r(278,304+j*8,46,4,'coat'))}
 if(has('split')||has('iron')){
 let u=pistol?574:508
 r(u-12,204,72,14,'steel')
 for(let j of [0,1]){r(u+29*j,has('iron')?193:179,14,29,'black');r(u+3+29*j,has('iron')?194:181,7,5,has('iron')?'#e3c691':'#9efbec')}
 }
 if(has('loop')){r(724,232,95,47,'black');rep(5,j=>{r(729+17*j,236,14,39,'#884136');r(729+17*j,234,14,10,'#c6a577');r(730+17*j,249,12,13,'black')})}
 if(has('ridge')||has('focus')){
 shape('M745 221l17-25h134l20 25Z',has('ridge')?'coat':'black')
 rep(8,j=>line(768+j*16,202,761+j*16,217,'#101722',4))
 }
 if(has('link')){shape('M694 267Q795 365 911 293','none','#161a1d',13);shape('M694 267Q795 365 911 293','none','#9e865b',6);screw(694,267);screw(911,293)}
 if(has('rest')){r(235,282,102,18,'steel');for(let s of [-1,1]){line(286,297,286+54*s,365,'#101518',16);line(286,297,286+54*s,365,'#888e8a',6);r(270+54*s,362,32,11,'black')}screw(286,295,8)}
 if(has('range')){r(404,151,80,58,'black');r(401,152,10,57,'glass');texture(420,153,50,53,10);r(601,163,33,44,'coat')}
 if(has('vent')){r(barrel-42,236,65,40,'black');rep(7,j=>r(barrel-39+j*9,232,5,48,'alloy'))}
 if(has('bank')){let end=i===12?854:944;r(end-136,237,91,64,'black');rep(3,j=>{r(end-130+j*27,241,24,54,'steel');r(end-126+j*27,249,15,8,'#64cacc')})}
 if(has('slim'))rep(5,j=>line(573+j*3,317+j*8,612+j*3,311+j*8,'#a68156',4))
 if(has('pad'))r(561,377,78,15,'coat',6)
 if(has('fork'))shape('M550 298l23 63 49-3 4 11-62 6-29-75Z','alloy')

 // Built-in shape features.
 if(has('longbar')){r(barrel-62,249,66,12,'black');r(barrel-60,252,62,4,'steel');r(barrel-58,236,6,14,'steel')}
 if(has('fatbore')){r(front-46,230,front>200?250:220,50,'coat',12);r(front-52,226,16,58,'black',4);r(front-40,236,8,38,'#0b0f12',2)}
 if(has('pump')){r(front+18,278,150,24,'coat',6);rep(10,j=>line(front+28+j*13,281,front+28+j*13,299,'#2a1d14',2))}
 if(has('carry')){r(470,188,130,16,'black',4);r(478,193,114,7,'steel');r(472,202,10,24,'black');r(588,202,10,24,'black')}
 if(has('bolt')){r(590,270,26,7,'steel',2);add('<circle cx="618" cy="274" r="9" fill="url(#black)" stroke="#0b0f12" stroke-width="2"/>')}
 if(has('bull')&&!pistol){r(640,284,54,74,'black',5);rep(4,j=>r(646,292+j*15,42,4,'steel',1))}
 if(has('cyl')&&pistol){add('<circle cx="560" cy="250" r="30" fill="url(#steel)" stroke="#0b0f12" stroke-width="3"/>');rep(6,j=>{let a=j*pi/3;add('<circle cx="'+(560+Math.cos(a)*17)+'" cy="'+(250+Math.sin(a)*17)+'" r="6" fill="#151a1d"/>')})}
 if(has('longslide')&&pistol){r(front-66,224,72,42,'steel',4);texture(front-58,228,40,34,6)}
 // Rail gear goes on last so built-in shrouds never hide it; on a fat bore it clamps on top.
 group(has('fatbore')?'translate(0 -44)':'',()=>{
 if(has('lamp')||has('laser')||has('blink')||has('nv')){
 let lamp=has('lamp')||has('nv'),color=has('nv')?'#7dff8a':lamp?'#ffe8a1':has('blink')?'#44b4ff':'#ff4537'
 let mount=front+8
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




 })
 return '<defs>'+defs+'<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".54" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs><g id="profile">'+html+'</g><use href="#profile" filter="url(#grain)" opacity=".21" style="mix-blend-mode:overlay"/>'
}

function tune(i,k){
 let n=1
 for(let id of p.mods[i])n*=id==='heavyRound'&&k===3&&rarity(i)===rarities[0]?1.05:(partById.get(id)?.[6]?.[k]??1)
 return n
}
const partById=new Map(parts.map(a=>[a[0],a]))
function reloadTime(i){return guns[i][6]*(active('Overclock')?1.2:1)/p.quick*softLimit(tune(i,6),.84,.75)}
let draft,slotName,benchDrafts,compareStock=false
const gunFamilies=['Pistol','SMG','Shotgun','Arc rifle','Heavy energy','Assault rifle','Scatter','Heavy AR','Marksman','SMG','Heavy volley','Heavy energy','Arc SMG','Compact','Heavy pistol','Auto pistol','Volley pistol','Heavy pistol','Auto pistol','Volley pistol','Marksman','Arc pistol','Heavy pistol','SMG','Shotgun','Marksman','Assault rifle','SMG']
// Each workbench stocks most parts; every part has a 20% chance to be missing at a given
// bench (rolled once per bench per raid). Parts you already built for a gun stay available.
let benchStation=null
function benchStock(id){
 if(!id||!benchStation)return true
 benchStation.missing??=new Set(parts.filter(()=>rnd(1)<.2).map(a=>a[0]))
 return !benchStation.missing.has(id)||p.built[p.gun]?.includes(id)
}
function bench(q){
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
 if(mode!=='bench'||id&&(!compatible(partById.get(id),p.gun)||slotOfPart(id)!==slotName||!benchStock(id)))return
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
 let src=root.querySelector('.hero'),dst=document.createElement('canvas'),im=new Image()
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
 let entry=benchDrafts.get(i);entry.mods=draft;entry.slot=slotName
 let anchors=small?{Storage:[690,388],Muzzle:[202,250],Rail:[300,250],Sight:[580,190],Offset:[620,201],Trigger:[483,295],Light:[255,310],Ammo:[350,300],Grip:[607,350],Magazine:[621,438]}:
 {Muzzle:[136,260],Rail:[244,255],Sight:[521,206],Offset:[615,218],Trigger:[545,301],Stock:[820,248],Light:[192,289],Utility:[265,298],Grip:[309,310],Magazine:[450,344],Ammo:[501,288],Storage:[868,272]}
 let front=profileFront(i),short=[1,12,6].includes(i)
 if(small){
 anchors.Muzzle=[(front-14)*1.48-276,238];anchors.Sight=[546,180];anchors.Rail=[(front+30)*1.48-276,240];anchors.Ammo=[(front+83)*1.48-276,280]
 }else{
 anchors.Muzzle=[front-64,259];anchors.Rail=[front+48,254]
 anchors.Stock=[short?715:797,230];anchors.Storage=[short?799:870,262]
 anchors.Grip=[303,draft.includes('tube')?321:298]
 anchors.Magazine=[441,draft.includes('quick')||i===8?321:350]
 }
 for(let row of [0,1]){
 let names=(row?['Grip','Magazine','Ammo','Storage']:['Muzzle','Rail','Sight','Trigger','Offset','Stock']).filter(s=>list.some(a=>a[3]===s))
 if(small&&row)names=['Ammo','Grip','Magazine','Storage'].filter(s=>list.some(a=>a[3]===s))
 names.forEach((s,j)=>{
 let x=500+(j-(names.length-1)/2)*157,y=row?507:54,[u,v]=anchors[s],sel=s===slotName,id=draft.find(k=>slotOfPart(k)===s)
 let col=sel?'#ffab56':id?'#9fc9bd':'#b3c3ca88'
 lines+='<path d="M'+x+' '+y+'V'+(row?440:125)+'L'+u+' '+v+'" fill="none" stroke="'+col+'" stroke-width="1.5"/><circle cx="'+u+'" cy="'+v+'" r="4" fill="'+col+'"/>'
 slots+='<button class="node '+(sel?'sel ':'')+(id?'fit':'')+'" style="left:'+x/10+'%;top:'+y/5.6+'%" onclick="slotName=\''+s+'\';showBench()" title="'+(id?partById.get(id)[1]:s)+'">'+slotIcon(id==='tube'?'Utility':id==='lamp'?'Light':id==='angle'?'Wedge':id==='vector'?'Stop':s)+'<span>'+(s==='Grip'&&!small?'Mount':s)+'</span></button>'
 })
 }
 let live=ratings(i,compareStock?[]:current),sim=ratings(i,draft)
 let stats=['Damage','RPM','Capacity','Reload','Recoil','Near spread','Far spread','View','Reserve','Recovery','Buildup','Sustained DPS'].map((name,j)=>{

 let f=n=>n.toFixed([1,0,0,2,0,1,2,0,0,0,0,1][j])+['','','','s','%','°','°','%','','%','%',''][j]
 let d=f(sim[j])===f(live[j])?0:sim[j]-live[j],color=!d?'#dae3e5':d*([3,4,5,6,10].includes(j)?-1:1)>0?'#88e8b5':'#ff927d'
 return '<div title="'+(['Damage per hit','Rounds per minute','Magazine size','Reload duration','Lower recoil is better','Spread at close range','Spread at long range','View distance','Maximum reserve','Higher means spread settles sooner','Lower means slower spread growth','Estimated direct damage per second with reloads. Assumes every shot hits one target.'][j])+'" class=metric style="--tone:'+color+';--fill:'+Math.min(100,100*sim[j]/[140,750,100,3,140,35,10,180,430,140,140,300][j])+'%"><span>'+name+'</span><strong style="color:'+color+'">'+(d?'<small>'+f(live[j])+' → </small>':'')+f(sim[j])+(j===0&&guns[i][5]>1?' ×'+guns[i][5]:'')+'</strong></div>'
 }).join('')
 let choices=[['','Standard',0,slotName,slotName==='Ammo'?'Standard rounds':slotName==='Trigger'?'Factory trigger':'No attachment'],...list.filter(a=>a[3]===slotName)]
 let cards=choices.map(([id,name,n,s,note])=>{
 if(id==='heavyRound'&&rarity(i)===rarities[0])note='+5% damage · +16% recoil'
 let fitted=id?current.includes(id):!current.some(k=>slotOfPart(k)===s),selected=id?draft.includes(id):!draft.some(k=>slotOfPart(k)===s)
 let stock=benchStock(id)
 return '<button class="choice '+(selected?'sel':'')+(stock?'':' gone')+'" data-id="'+id+'" '+(stock?'':'disabled ')+'onclick="previewPart(\''+id+'\')"><div>'+name+'<span>'+(fitted?'FITTED':!id?'FREE':!stock?'NOT IN STOCK':own.includes(id)?'OWNED':amount('scrap',n))+'</span></div><small>'+note+'</small></button>'
 }).join('')
 screen('bench',`<section class="assembly">
 <header><strong><i>///</i> WORKBENCH</strong>${[p.main,p.side].map((id,k)=>'<button class="'+(id===i?'sel':'')+'" '+(id==null?'disabled':'onclick="openBuild('+id+')"')+'>'+['Primary','Secondary'][k]+' &nbsp; / &nbsp; '+(id==null?'Empty':guns[id][0])+'</button>').join('')}<b>${amount('scrap',p.scrap)}</b><button onclick="play()">Exit &nbsp; [E]</button></header>
 <div class="studio"><div class="model"><div><strong>${guns[i][0]}</strong> ${badge(i)}  / ${gunFamilies[i]}</div><span>${draft.length} / ${Object.keys(anchors).filter(s=>list.some(a=>a[3]===s)).length} SLOTS</span><button class="${compareStock?'sel':''}" onclick="compareStock=!compareStock;showBench()">${compareStock?'VS STOCK':'VS FITTED'}</button></div>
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

const vaultPerk=['Vault','Press Space to vault over furniture, low cover and barricaded doorways. Zombies still have to break barricades.',()=>p.vault=Math.max(2,+p.vault||0),1,20]
const perks=[vaultPerk,['Utility pouch','Carry one more utility item.',()=>p.pouch++,3],
 ['Magnet','Extend pickup radius by 16 px.',()=>p.magnet++,4],
 ['Loot drop','Choose one free ammo drop upgrade.',()=>lootMenu(true),8],
 ['Heavy hitter','+7% of base weapon damage.',()=>p.power+=.07,3],
 ['Quick draw','+6% of base firing speed.',()=>p.rate+=.06,3],
['Recovery','After 10 seconds out of combat, heal 1 HP per rank every 10 seconds.',()=>{p.heal++;p.peace=0},3],
 ['Fortify','+12% of base barricade HP. Keeps the same damage percentage.',()=>setStrength(p.fort+12),2],
['Reclaim','Trade 2 sidearm rounds for 1 primary in Tab. Locks out Reserve swap.',()=>p.convert=1,1],
 ['Reserve swap','Trade 2 primary rounds for 1 sidearm in Tab. Locks out Reclaim.',()=>p.convert=-1,1],
 ['Kickback','Sidearm kills have a 1% chance per rank to return one primary round.',()=>p.kickback=(p.kickback||0)+1,3],
 ['Relay','Special kills refill the other magazine from its reserves.',()=>p.relay=true,1],
 ['Salvage','+2 percentage points to scrap drop chance.',()=>p.salvage+=2,2],
 ['Ice rounds','Hits slow by 22% for 0.65 s. Stronger frost takes priority.',()=>p.frost=true,1],
 ['Overload','Every 10th kill shocks nearby infected for 30% of a walker’s max HP within 90 px.',()=>p.nova=true,1],
 ['Razor wire','Barricades deal 5 damage per second to each attacker.',()=>p.spikes+=5,2],
 ['Phase shift','Add 0.1 s of immunity after a hit.',()=>p.guard+=.1,2],
 ['Echo shot','Every 10th shot fires a second full volley for free.',()=>p.echo=true,1],
 ['Last stand','+25% direct damage below 35% HP.',()=>p.fury=true,1],
 ['Field crew','Repair 9% of each standing barricade’s max HP after every wave.',()=>p.crew+=9,2],
 ['Knockout','+10 percentage points to melee knockdown chance.',()=>{},3],
 ['Courier','+4% of base movement speed.',()=>p.speed+=188*.04,3],
 ['Bounty','+4 percentage points to cash drop chance.',()=>p.bounty+=4,3],
 ['Fast hands','+9% of base reload speed.',()=>p.quick+=.09,3]]
const deals=[
 ['Glass cannon','+20% of base weapon damage','Take 16% more damage'],
 ['Overclock','+22% of base fire rate','Reloads take 20% longer'],
 ['Blood money','+10 percentage points to cash drop chance.','Take 12% more damage'],
 ['Siege tax','+30% of base barricade HP','Building, reinforcing and repairs cost 25% more'],
 ['Iron hide','Take 16% less damage','Move 7% slower'],
 ['Parasite','Heal 1 extra HP every 10 seconds outside combat','Deal 10% less weapon damage']]
