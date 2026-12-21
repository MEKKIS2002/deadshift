// Build once at audio startup. A shared stereo return per room type keeps bursts
// from creating a separate reverberator for every bullet.
const roomReturns=[]
function buildRooms(){
 for(const [length,early,level] of [[.64,[.012,.019,.034,.047],.28],[1.85,[.033,.057,.082,.113],.38]]){
  const ir=ac.createBuffer(2,Math.ceil(length*ac.sampleRate),ac.sampleRate)
  for(let ch=0;ch<2;ch++){
   const a=ir.getChannelData(ch),R=seeded(170+ch+ir.length)
   let low=0,body=0
   for(let j=0;j<a.length;j++){
    const t=j/ir.sampleRate
    if(t<early[0])continue
    low+=(R()*2-1-low)*(.38-.28*t/length)
    body+=(low-body)*.027
    a[j]=(low-body)*Math.min(1,(t-early[0])*35)*Math.exp(-6*t/length)
   }
   early.forEach((t,j)=>{
    const start=Math.floor((t+R()*.006)*ir.sampleRate)
    for(let k=0;k<55;k++)a[start+k]+=(R()-.5)*2.8*Math.exp(-k/14)/(1+j*.38)
   })
  }
  const con=ac.createConvolver(),wet=ac.createGain()
  con.buffer=ir;wet.gain.value=level;con.connect(wet).connect(master)
  roomReturns.push(con)
 }
}
function roomIndex(q){
 if(inBase())return 0
 if(inDrain(q))return 1
 const room=shelter(q)
 return !room?-1:room.w*room.h>240000?1:0
}
function sourcePan(dx,d){return clamp(dx/Math.max(65,d)*.91,-.91,.91)}

// An unstable glottal pulse train, irregular fold vibration, and three moving
// vocal-tract resonances. The final exhale loses voicing before it fades.
function distressVoice(L,a,r,whimper=false){
 const filters=[[0,0],[0,0],[0,0]],R=seeded(413+a.length)
 let phase=0,flutter=0,breath=0,pulse=0,cycle=0,prev=0
 const onset=whimper?.32:.21
 L(0,onset+.08,.38,3500,910,'noise',.065,1.9)
 L(.04,onset,.22,700,280,'noise',.07,1.4)
 for(let j=Math.floor(onset*r);j<a.length;j++){
  const t=j/r-onset,u=t/(a.length/r-onset),noise=R()*2-1
  flutter+=.004*(noise-flutter);breath+=.29*(noise-breath)
  const open=Math.min(1,t*6)*Math.max(0,1-u*u),strain=Math.sin(t*31+2*Math.sin(t*7))
  const pitch=whimper?152+64*open-46*u:174+295*open+62*Math.sin(u*5.9)-107*u
  phase+=pitch*(1+.044*strain+.32*flutter+.026*Math.sin(t*103))/r
  if(phase>=1){phase--;cycle++;pulse=(cycle%2?.56:1)*(.66+R()*.54)}
  const throat=phase<.59?Math.sin(phase*5.325)**2*pulse:0
  const crack=1-.68*Math.exp(-(((u-.45)*32)**2))-.54*Math.exp(-(((u-.72)*47)**2))
  const voiced=(throat-prev)*12*crack*Math.min(1,(1-u)*4)
  prev=throat
  const drive=voiced+breath*(.54+.62*u)+.09*noise
  let sum=0
  for(let k=0;k<3;k++){
   const f=k===0?405+490*open:k===1?1190+330*open+96*strain:2520+360*Math.sin(t*5)
   const q=k===0?.986:k===1?.977:.96,s=filters[k]
   const y=drive*(1-q)+2*q*Math.cos(2*pi*f/r)*s[0]-q*q*s[1]
   s[1]=s[0];s[0]=y;sum+=y*(k===0?.57:k===1?.59:.42)
  }
  const env=Math.min(1,t*19)*(1-u**2)*(.85+.12*strain)*(whimper?.44+.4*Math.sin(t*9):1)
  a[j]+=env*(.84*Math.tanh(sum*1.74)+.15*breath)
 }
}
function fieldSamples(sample){
 sample('scream',2.28,distressVoice)
 for(let i=0;i<2;i++)sample('sob'+i,1.26+i*.31,(L,a,r)=>distressVoice(L,a,r,true))
 for(const floor of ['tile','street','boards','water'])for(let n=0;n<3;n++){
  sample(floor+n,.48,L=>{
   const hard=floor==='tile',wet=floor==='water',wood=floor==='boards'
   L(0,.18,.62,hard?1450:620,145+n*13)
   L(.006,.19,.34,wood?153:106,62+n*3,'tone',.005)
   L(.063+n*.009,.16,.39,hard?3200:1450,330)
   if(wood)for(let f of [117,232,371])L(.008,.32,.106,f+n*5,f-4,'tone',.005)
   for(let j=0;j<(wet?18:7);j++)L(.024+rnd(wet?.22:.12),.045,.13,wet?5100:2700,wet?980:460)
   if(wet)L(.048,.36,.39,3200,640,'noise',.045,3)
  })
 }
 sample('slideCloth',.57,L=>{
  L(0,.39,.6,1380,390,'noise',.05,3);L(.04,.32,.29,4700,950,'noise',.045,3)
  for(let j=0;j<12;j++)L(rnd(.23),.06,.2,3400,400)
  L(.2,.2,.46,350,87)
 })
 sample('cloth',.52,L=>{L(0,.34,.42,4100,980,'noise',.042,3);L(.17,.29,.38,2600,440,'noise',.054,4)})
 sample('wrap',.82,L=>{
  L(.018,.62,.43,5600,1650,'noise',.08,3)
  for(let j=0;j<27;j++)L(.045+j*.012+rnd(.007),.032,.24,6800,1300)
  L(.47,.29,.38,720,180)
 })
 sample('zip',.63,L=>{
  L(0,.57,.33,1000,310,'noise',.025,3)
  for(let j=0;j<25;j++)L(.04+.36*(j/25)**.76,.025,.32,2600+j*119,630)
  L(.4,.09,.41,5200,420)
 })
 sample('magOut',.42,L=>{L(0,.05,.65,5900,1150);L(.025,.2,.33,1200,310);L(.075,.26,.46,3400,820,'noise',.047,3);L(.21,.08,.27,4900,1700)})
 sample('magIn',.32,L=>{L(0,.17,.44,2700,860,'noise',.03);L(.088,.15,.76,610,160);L(.095,.12,.68,6300,1230);L(.11,.13,.2,820,715,'tone')})
 sample('latch',.31,L=>{L(0,.085,.67,5100,980);L(.056,.14,.48,1100,230);L(.086,.12,.34,4900,970);L(.06,.19,.1,1270,1220,'tone')})
 sample('canOpen',.74,L=>{L(0,.07,.55,6200,1710);L(.085,.13,.66,3400,690);L(.096,.6,.45,9300,2800,'noise',.014,4)})
 sample('ventilation',5.6,L=>{
  L(0,5.5,.66,370,97,'noise',1.1,1.7);L(.12,5.3,.26,2100,590,'noise',1.3,2)
  for(let j=0;j<8;j++)L(.83+j*.43,.43,.13,440,123,'noise',.11)
 })
 sample('thunder',5.4,L=>{
  L(0,.37,.68,5200,540);L(.016,1.4,.83,540,82)
  for(let j=0;j<12;j++)L(.04+j*.23+rnd(.17),2.5,.49/(1+.19*j),230+rnd(290),44+rnd(36),'noise',.03+j*.023,4)
 })
 sample('gust',5,L=>{L(0,4.9,.55,780,140,'noise',.89,2.1);L(.8,3.9,.25,2400,660,'noise',.85,2.8)})
 sample('settle',2.1,L=>{
  for(let j=0;j<14;j++)L(.07+j*.036+rnd(.032),.17,.27,430+j*50,142)
  L(.48,.65,.34,210,68);L(.78,.42,.18,540,143)
 })
}
function bootSurface(q){
 if(inBase())return q.x>BX+1315?'tile':'boards'
 if(shelter(q))return 'tile'
 return mapName==='city'&&flooded(q)?'water':'street'
}
function bootStep(q,volume,pitch=1){
 if(!master||muted)return
 playFX(bootSurface(q)+Math.floor(rnd(3)),volume,q,pitch)
}
function audibleInfected(m){
 return m.h>0&&!m.dummy&&!m.sleeping&&!m.rise&&!(m.stalker&&(m.hidden||m.scatter||m.hidePlan))
}
let nextListen=0,nextFarCall=0,nextAir=0
function fieldAudio(){
 if(time>=nextAir){
  nextAir=time+7+rnd(7)
  const room=roomIndex(p),side=rnd(1)<.5?-1:1
  const q={x:p.x+side*115,y:p.y+48}
  if(room<0)playFX('gust',.23,q,.87+rnd(.25))
  else if(inBase()||gridDown(p.x))playFX('settle',.16,q,.72+rnd(.38))
  else playFX('ventilation',mapName==='westbridge'?.25:.14,q,.87+rnd(.2))
 }
 if(inBase()||time<nextListen)return
 nextListen=time+.1
 // Sample real displacement, with one moving source per side per pass.
 let leftBoot,rightBoot,ld=330,rd=330,far,farCount=0
 for(const m of z){
  if(!audibleInfected(m))continue
  const dx=m.x-p.x,dy=m.y-p.y,d2=dx*dx+dy*dy
  if(d2>1250**2)continue
  if(d2>480**2&&time>=nextFarCall&&!m.screamer&&rnd(++farCount)<1)far=m
  if(d2>330**2||m.climb||m.trip||m.k===2)continue
  const d=Math.sqrt(d2),travel=Math.hypot(m.x-(m.heardX??m.x),m.y-(m.heardY??m.y))
  m.heardX=m.x;m.heardY=m.y
  if(travel<.7||travel>42)continue
  m.bootTravel=(m.bootTravel||0)+travel
  if(m.bootTravel<(m.heavy?50:32))continue
  m.bootTravel=0
  if(dx<0&&d<ld){ld=d;leftBoot=m}
  else if(dx>=0&&d<rd){rd=d;rightBoot=m}
 }
 for(const m of [leftBoot,rightBoot])if(m)bootStep(m,m.heavy?.32:.17,m.heavy?.67:m.k===1?1.12:.86)
 if(time>=nextFarCall){
  nextFarCall=time+(far?5+rnd(7):1.5)
  if(far)playFX('voice'+(far.k%5)+Math.floor(rnd(3)),.68,far,.76+rnd(.16))
 }
}
