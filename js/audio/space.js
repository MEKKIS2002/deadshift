// Build once at audio startup. A shared stereo return per room type keeps bursts
// from creating a separate reverberator for every bullet.
const roomReturns=[]
function buildRooms(){
 for(const [length,early,level] of [[.34,[.009,.015,.023,.032],.105],[2.05,[.033,.057,.082,.113],.51]]){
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
 if(!room)return -1
 if(room.residential||!(room.w*room.h>185000)||Math.min(room.w,room.h)<300)return 0
 // Check actual space around the listener so partitions inside a terminal
 // or station damp the tail. Cache the probes across automatic bursts.
 if(q.acousticRoom===room&&time<q.acousticUntil&&Math.hypot(q.x-q.ax,q.y-q.ay)<50)return q.acousticKind
 let open=0
 for(let k=0;k<8;k++){
  const a=k*pi/4
  if(line(q,{x:q.x+Math.cos(a)*190,y:q.y+Math.sin(a)*190},0,eyeLevel))open++
 }
 q.acousticRoom=room;q.acousticUntil=time+.4;q.ax=q.x;q.ay=q.y
 return q.acousticKind=open>=5?1:0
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
 movementSamples(sample)
 weatherBeds()
 sample('crack',1.37,L=>{
  L(0,.14,.91,9400,1560);L(.009,.42,.88,2800,310)
  for(let t of [.052,.089,.19,.35])L(t,.83,.52/(1+7*t),3900,259,'noise',.004,6)
 })
 sample('settle',2.9,L=>{
  for(const t of [0,.071,.24,.93,1.48,1.53]){
   L(t,.22,.33,1340,182)
   for(const f of [139,256,477])L(t,.48,.062,f*1.018,f,'tone',.003,7)
  }
  L(.36,1.75,.19,560,170,'noise',.42,3)
 })
}
function bootSurface(q){
 if(inBase())return q===p&&insideVan()?'metal':q.x>BX+1315?'tile':'boards'
 if(mapName==='westbridge'){
  const u=q.x-westX,v=q.y-westY
  for(const {x,y,end,len,tx,ty} of westWalks){
   const d=(u-x)*tx+(v-y)*ty,h=Math.abs((v-y)*tx-(u-x)*ty)
   if(d>=end&&d<=len-end&&h>=4&&h<=46)return 'metal'
  }
  for(const a of westCatwalks)if(u>=a.x&&u<=a.x+a.w&&v>=a.y&&v<=a.y+a.h)return 'metal'
 }else if(mapName==='city'){
  if(flooded(q))return 'water'
  const x=q.x-park.x,y=q.y-park.y
  if(x>0&&y>0&&x<park.w&&y<park.h)
   return Math.hypot(x-900,y-660)<192||park.pathDistance(x,y)<26?'street':'grass'
 }
 const room=shelter(q)
 return room?(room.residential?'boards':'tile'):'street'
}
const playerStepGain=.037
function bootStep(q,volume,pitch=1){
 if(!master||muted)return
 const floor=bootSurface(q)
 q.lastBoot=((q.lastBoot??0)+1+Math.floor(rnd(2)))%3
 playFX(floor+q.lastBoot,volume*(q===p?1:.46),q,pitch)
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
  // Occasional off-axis impacts. Use real occlusion and leave long quiet gaps.
  if(!inBase()&&rnd(1)<.42){
   const place=inside(p.x,p.y)?.name||''
   const industrial=/cargo|power|garage|staff|baggage|pier|depot|armory/i.test(place)
   const clip=industrial?'metal_scrape1':room<0?'glass_break2':room? 'metal_thud1':'wood_destroy2'
   playFX(clip,.105,{x:p.x+side*185,y:p.y+rnd(180)-90},.76+rnd(.24),0,true)
  }
  if(room<0)playFX('gust',.24,null,.89+rnd(.2))
  else if(inBase()||gridDown(p.x))playFX('settle',.16,q,.72+rnd(.38))
  else playFX('ventilation',mapName==='westbridge'?.21:.13,null,.94+rnd(.1))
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

// Generate diffuse stereo beds once. The low frequencies are shared across
// channels, with independent air noise and late arrivals at each ear.
function weatherBeds(){
 const rate=32000
 function bed(key,seconds,render){
  const b=ac.createBuffer(2,seconds*rate,rate)
  for(let ear=0;ear<2;ear++){
   const out=b.getChannelData(ear),common=seeded(37+seconds),side=seeded(551+ear*993+seconds)
   let bass=0,deep=0,air=0,mid=0,low=0
   for(let j=0;j<out.length;j++){
    const t=j/rate,n=common()*2-1,s=side()*2-1
    bass+=.023*(n-bass);deep+=.007*(bass-deep)
    low+=.031*(s-low);mid+=.106*(s-mid);air+=.44*(s-air)
    out[j]=render(t,(bass-deep)*10,(mid-low)*6,(air-mid)*2.6,s-air,ear)
   }
  }
  library[key]=b
 }
 function swell(t,at,rise,fall){
  const u=t-at
  if(u<=0||u>=rise+fall)return 0
  const k=u<rise?u/rise:1-(u-rise)/fall
  return k*k*(3-2*k)
 }
 bed('gust',8,(t,b,m,a,s,e)=>{
  const wind=swell(t,0,2.1,5.85)+.68*swell(t,.8+e*.27,.63,1.6)+.79*swell(t,3.42-e*.24,1.4,2.43)
  return wind*(.081*b+.066*m+.031*a)+.049*a*swell(t,3.8+e*.31,.53,1.21)
 })
 bed('ventilation',9,(t,b,m,a,s,e)=>{
  const fan=Math.sin(2*pi*58*t+.34*Math.sin(t*3)+e*.35)
  return swell(t,0,1.68,7.31)*(.065*b+.046*m+.013*a+.023*fan)
 })
 bed('rain',8,(t,b,m,a,s)=>.039*b+.09*m+.113*a+.083*s)
 // Drops land at unrelated times and pitches rather than in a rhythmic loop.
 for(let e=0;e<2;e++){
  const a=library.rain.getChannelData(e),R=seeded(921+e)
  for(let k=0;k<680;k++){
   const start=Math.floor(R()*a.length),len=120+Math.floor(780*R()),amp=.04+.26*R()**4
   let v=0
   for(let j=0;j<len;j++){
    v+=(R()*2-1-v)*.49
    a[(start+j)%a.length]+=amp*v*(1-j/len)**3
   }
  }
 }
 for(let i=0;i<2;i++){
  const R=seeded(926+i*141),roll=new Float32Array(8*rate)
  // Sum the arrivals from different lengths of the lightning channel.
  for(let k=0;k<27;k++){
   const at=k?R()**2*5.5:0,rise=k?.04+R()*.36:.025,fall=.4+R()*1.67
   const level=(k?.12+R()*.29:.93)*Math.exp(-at*.31)
   for(let j=Math.floor(at*rate);j<Math.min(roll.length,(at+rise+fall)*rate);j++)
    roll[j]+=level*swell(j/rate,at,rise,fall)
  }
  bed('roll'+i,8,(t,b,m,a,s,e)=>{
   const env=roll[Math.round(t*rate)],late=roll[Math.max(0,Math.round((t-.089-e*.047)*rate))]
   return Math.tanh(.26*env*b+.104*late*m+.048*a*env*Math.exp(-1.7*t))*Math.min(1,(8-t)*4)
  })
 }
}
function thunderStrike(metres,exposed,side,wait=0){
 if(!master||muted)return
 const near=clamp(1-metres/1100,0,1),start=ac.currentTime+wait
 const pan=ac.createStereoPanner(),filter=ac.createBiquadFilter()
 filter.frequency.value=(exposed?1:.25)*(630+7450*near**3)
 filter.Q.value=.45
 filter.connect(pan).connect(master)
 pan.pan.setValueAtTime(side*.56,start)
 pan.pan.linearRampToValueAtTime(side*.09,start+2.6)
 function layer(key,level,offset){
  const src=ac.createBufferSource(),gain=ac.createGain()
  src.buffer=library[key];src.playbackRate.value=.93+rnd(.13)
  gain.gain.value=level*(exposed?1:.54)
  src.connect(gain).connect(filter);src.start(start+offset)
 }
 layer('crack',.67*near**2,0)
 layer('roll'+Math.floor(rnd(2)),.24+.41*near,.035+.17*(1-near))
}

// Excite a few short material resonances with the noise buffer's transients.
// The resonators decay independently instead of playing pitched note sweeps.
function resonate(a,rate,modes){
 for(const [freq,decay,level] of modes){
  const r=Math.exp(-1/(rate*decay)),b=2*r*Math.cos(2*pi*freq/rate)
  const gain=level*Math.sqrt(1-r)*Math.sin(2*pi*freq/rate)
  let y=0,last=0
  for(let j=0;j<a.length;j++){
   const value=a[j]*gain+b*y-r*r*last
   last=y;y=value;a[j]+=value
  }
 }
}
function movementSamples(sample){
 // Predecode once, including in offline builds. No synthesis per stride.
 for(const [key,data] of Object.entries(footstepPCM))library[key]=decodePCM(data)
 function texture(L,start,duration,volume,brightness,count){
  L(start,duration,volume,brightness,brightness*.3,'noise',duration*.16,3.5)
  for(let j=0;j<count;j++){
   const u=rnd(1),f=brightness*(.48+rnd(.91))
   L(start+u*duration*.83,.009+rnd(.029),volume*(.12+rnd(.45))*Math.sin(pi*u),f,f*.33,'noise',.002)
  }
 }
 function metal(L,t,power){
  L(t,.053,.48*power,7300,1750,'noise',.0006,7)
  L(t+.004,.114,.59*power,1220,273,'noise',.002)
  L(t+.011+rnd(.007),.038,.25*power,4200,1140)
 }
 function mechanism(key,duration,build){
  sample(key,duration,(L,a,r)=>{
   build(L)
   resonate(a,r,[[465,.012,.51],[1187,.009,.39],[2773,.016,.44],[4807,.008,.25]])
  })
 }
 mechanism('snap',.19,L=>metal(L,0,.81))
 mechanism('latch',.42,L=>{metal(L,0,.8);texture(L,.03,.13,.26,1800,16);metal(L,.111,1);L(.124,.19,.38,440,150)})
 mechanism('rack',.48,L=>{metal(L,.003,.54);texture(L,.016,.2,.39,4200,28);metal(L,.103,.86);metal(L,.196,1.25);L(.202,.16,.56,840,165)})
 sample('slideCloth',.59,L=>{texture(L,0,.49,.56,1880,61);texture(L,.038,.34,.28,5300,28);L(.21,.18,.41,480,90)})
 sample('cloth',.61,L=>{texture(L,0,.37,.38,3100,25);texture(L,.21,.33,.34,1850,19)})
 sample('wrap',.92,L=>{texture(L,0,.48,.41,5300,85);texture(L,.32,.32,.27,2950,28);L(.61,.2,.32,860,190)})
 sample('zip',.69,L=>{
  texture(L,0,.51,.35,1940,36)
  let t=.042
  for(let i=0;i<37;i++){
   t+=(.016-.008*Math.sin(i*pi/37))*(.78+rnd(.45))
   L(t,.019,.16+rnd(.22),3800+rnd(1800),1060)
  }
  metal(L,t+.026,.66)
 })
 mechanism('canOpen',.8,L=>{metal(L,.008,.63);metal(L,.105,1);texture(L,.121,.61,.39,8600,43)})
}

// Short recordings of the hardware settling under fabric, without a full
// reload or a chambering sound when changing weapons.
function swapAudio(from,to,duration){
 const side=sidearm(to)
 playFX('cloth',.14,null,sidearm(from)?1.36:1.08)
 playFX(sidearm(from)?'hpistol_magout':'ltrifle_magout',.075,null,.84)
 playFX(side?'hpistol_magin':'ltrifle_magin',side?.095:.12,null,side?1.12:.89,duration*.64)
}
function searchAudio(f){
 const metal=cars.includes(f)||/locker|toolbox|washer|cooler|trunk|safe|cabinet|fridge/i.test(f.name)
 const bag=/bag|case|luggage|pack/i.test(f.name)
 playFX(metal?'latch':bag?'zip':'drag',metal?.135:bag?.14:.09,f,.79+rnd(.13))
 playFX('cloth',.11,f,.88+rnd(.2),.11)
 if(metal)playFX('metal_thud1',.092,f,.93+rnd(.23),.32)
 else if(/desk|drawer|filing/i.test(f.name)){
  playFX('metal_scrape1',.055,f,1.36,.06)
  playFX('metal_thud1',.064,f,.74,.29)
 }
 else if(!bag)playFX('snap',.073,f,.69,.22)
 else playFX('cloth',.078,f,1.18,.19)
}

// Keep equipment foley below weapon actions. Material families (metal, fabric,
// glass, ammunition, medical) layer distinct transients over the handling bed.
function itemMaterial(q){
 if(!q)return 'fabric'
 const matIdx=q.type==='component'?q.index:q.category==='Materials'&&/^m(\d+)/.test(q.key||'')?+q.key.match(/^m(\d+)/)[1]:-1
 const supIdx=q.type==='packed'||q.kind==='utility'?q.slot:q.category==='Supplies'?q.j:-1
 const fieldIdx=q.type==='fieldGear'||q.type==='backpack'?q.index:q.field??-1
 if(q.type==='reserve'||q.kind==='ammo')return 'ammo'
 if(q.kind==='hp'||supIdx>=firstMedicine||[2,7,8,9].includes(matIdx))return 'med'
 if(supIdx===2||matIdx===5||fieldIdx===3||q.slot==='mask'||q.type==='treasure'&&/watch|chronograph|diamond|sapphire|ruby|emerald|brooch|egg|camera|amber|lens|vial|glass/i.test(q.name||''))return 'glass'
 if(q.type==='backpack'||q.slot==='pack'||q.slot==='rig'||q.slot==='liner'||q.slot==='gloves'||matIdx===3||fieldIdx>=0||q.type==='fieldGear')return 'fabric'
 if(q.type==='treasure'||q.kind==='cash')return 'coin'
 return 'metal'
}
function handleItem(q,lift=false){
 const kind=itemMaterial(q)
 playFX('cloth',lift?.09:.065,null,lift?1.14:.88)
 if(lift){
  if(kind==='fabric')playFX('zip',.065,null,1.25,.025)
  else if(kind==='glass')playFX('glassClink',.06,null,1.22,.02)
  else if(kind==='med')playFX('medFoley',.07,null,1.15,.02)
  else if(kind==='ammo')playFX('ammoFoley',.075,null,1.18,.02)
  else if(kind==='metal'||kind==='coin')playFX('snap',.06,null,1.1,.02)
  return
 }
 if(kind==='ammo')playFX('ammoFoley',.135,null,1.02,.025)
 else if(kind==='med')playFX('medFoley',.14,null,1.0,.025)
 else if(kind==='glass')playFX('glassClink',.135,null,1.04,.025)
 else if(kind==='fabric')playFX('zip',.105,null,.96,.035)
 else if(kind==='coin')playFX('coin',.10,null,1.07,.035)
 else{
  const weapon=q?.type==='dropped'||q?.type==='melee'||q?.category==='Weapons'||q?.blade
  playFX(weapon?'revolver_magin':'metal_thud1',weapon?.13:.095,null,weapon?1.12:1.28,.032)
 }
}
function saleFoley(count=1){
 playFX('terminalKey',.15,null,.85)
 playFX('revolver_magout',.13,null,1.18,.075)
 playFX('coin',.2,null,.93,.15)
 if(count>1)playFX('coin',.11,null,1.12,.235)
}
