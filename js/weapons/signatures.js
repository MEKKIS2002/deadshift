// Append stable IDs after the regular roster. Deliberately absent from rarity.ids
// so these guns cannot roll in ordinary vending, crates or wall purchases.
const signatureStart=guns.length
const signatures=[
 {name:'The Collector',base:20,color:'#edbf59',family:'Heavy pistol',mass:1.28,stats:[6,102,.32,1,1.24],effect:'Every sixth shot hits 30% harder.',source:'Blackwater Savings vault'},
 {name:'Flight Risk',base:5,color:'#bcc879',family:'Assault rifle',mass:.87,stats:[32,40,.105,1,1.34],effect:'30% less recoil while stationary.',source:'Westbridge · A4 military hold'},
 {name:'Undertow',base:27,color:'#57b4be',family:'SMG',mass:.48,stats:[34,26,.073,1,1.06],effect:'Integral suppressor. Rapid fire still carries.',source:'Union Terminal · bonded freight'},
 {name:'Last Light',base:14,color:'#90fbc0',family:'Heavy pistol',mass:.93,stats:[12,68,.21,1,.78],effect:'Luminous sights and a fast reload.',source:'St. Alder or Westbridge arrivals'},
 {name:'Breach Protocol',base:2,color:'#e5894a',family:'Shotgun',mass:1.38,stats:[8,22,.55,7,1.52],effect:'Shreds barricades. Cannot bypass locks.',source:'Police armory or Westbridge A3'},
 {name:'Ground Zero',base:7,color:'#e6b63e',family:'Heavy AR',mass:1.33,stats:[60,39,.115,1,2.35],effect:'Heavy impacts push ordinary infected back.',source:'Military airdrops'}
]
const signature=i=>signatures[i-signatureStart]
const frameGun=i=>signature(i)?.base??i
for(const s of signatures){
 guns.push([s.name,0,...s.stats,s.effect])
 packs.push(packs[s.base]);patterns.push(patterns[s.base].slice())
}
// Receiver work sits below the removable fittings in the shared SVG renderer.
function signatureFinish(s,{r,line,shape,screw,rep,add}){
 const gold=s.color,black='#161b20',light='#e4e5dc'
 function bands(x,y,n,color){rep(n,j=>line(x+j*14,y,x+j*14-9,y+17,color,6))}
 function tag(x,y,text){r(x,y,80,21,black,2);add(stampPath(text,x+6,y+5,gold));screw(x+74,y+10,3)}
 if(s.base===20){
  r(254,226,228,19,'#ac762c');r(258,228,219,5,'#ffe19a')
  r(254,249,227,15,'#543329');line(257,251,474,251,gold,3)
  rep(6,j=>{let x=275+32*j;shape('M'+x+' 236l7 -4 7 4 -7 5Z',black);line(x+5,236,x+9,236,gold,2)})
  r(485,220,84,53,'#99682a',7);rep(3,j=>{r(492,225+j*15,68,11,'#42281c',4);line(495,227+j*15,555,227+j*15,gold,3)})
  screw(578,256,8);line(580,273,618,349,gold,6);line(591,274,629,345,'#62361e',8)
 }else if(s.base===5){
  r(245,224,168,45,'#545d3e',4)
  rep(8,j=>{r(253+j*19,231,12,10,black);r(253+j*19,250,12,8,'#30372a')})
  rep(5,j=>line(276+j*25,224,289+j*25,268,j%2?'#9a9c72':'#777e54',5))
  r(424,265,218,12,'#717c52');tag(507,242,'A4  17')
  shape('M592 235l13 7 26 -9 -24 18Z',gold);bands(456,323,2,'#ce8d45')
 }else if(s.base===27){
  r(116,225,151,40,'#142b34',7);r(125,230,133,6,'#62909a')
  rep(9,j=>r(130+13*j,240,6,22,'#102027'));r(231,223,11,44,gold)
  r(411,252,183,13,'#185466');rep(3,j=>line(418,257+j*5,490,254+j*5,gold,2))
  tag(513,230,'DIVE');bands(446,304,3,gold)
 }else if(s.base===14){
  r(260,222,205,39,'#c1c9c1',3);r(266,228,193,7,light)
  r(275,239,181,14,'#273338');bands(414,238,4,'#53666b')
  r(273,206,18,12,gold);r(581,203,24,14,black);r(585,206,16,6,gold)
  tag(486,229,'LUX');line(299,246,373,246,gold,4)
 }else if(s.base===2){
  r(150,227,50,38,black);rep(4,j=>r(154+j*11,230,6,24,'#797b77'))
  r(218,273,167,33,'#884628',6);rep(11,j=>r(227+j*14,276,6,24,gold))
  r(430,224,154,44,black);rep(6,j=>{r(437+j*24,228,17,34,'#8d3525',3);r(437+j*24,251,17,11,'#dbae62')})
  bands(607,240,3,gold)
 }else{
  r(424,190,166,28,'#54534a');bands(441,194,10,gold)
  r(426,238,114,25,'#87631e');tag(435,240,'G  00')
  rep(7,j=>{r(391+j*13,276,10,38,'#ba893c');r(392+j*13,281,8,8,'#4f493a')})
  r(395,321,112,29,'#272924');bands(411,326,6,gold)
 }
}
