function attachFogAudio(){
 if(!master||!ambGain||ambGain.outdoor||typeof fogRainPCM==='undefined'||typeof fogInsidePCM==='undefined')return
 ambGain.outdoor=fogBed(fogRainPCM,false)
 ambGain.indoor=fogBed(fogInsidePCM,true)
}
function audioInit(){
 if(!ac||master)return
 master=ac.createGain();let limit=ac.createDynamicsCompressor()
 limit.threshold.value=-14;limit.knee.value=12;limit.ratio.value=5;limit.attack.value=.002;limit.release.value=.14
 master.connect(limit).connect(ac.destination);master.gain.value=muted?0:prefs.volume/100
 scoutAudio()
 let rate=32000
 sample('inhale',1.05,L=>{
 L(0,.81,.31,370,1650,'noise',.33,1.9)
 L(.14,.65,.14,1750,3480,'noise',.24,2)
 L(.15,.72,.1,85,129,'tone',.3,2)
 L(.72,.16,.14,390,80)
 })
 sample('claws',.47,L=>{
 for(let i=0;i<3;i++){
 L(i*.086,.15,.33,2850-i*310,510,'noise',.006,4)
 L(i*.086,.13,.14,820-i*110,260,'tone',.003,5)
 }
 })
 for(let j=0;j<2;j++)sample('stomp'+j,.94,L=>{
 L(0,.24,.69,630,94,'noise',.003,6)
 L(.006,.53,.86,139+j*12,49+j*4,'tone',.007,5)
 L(.017,.34,.39,215,94+j*7,'tone',.01,5)
 L(.024,.52,.54,242,75,'noise',.023,4)
 L(.046,.13,.27,2500,370,'noise',.003,6)
 L(.11,.8,.33,154,44,'noise',.032,4)
 L(.157,.62,.17,89,50,'tone',.055,5)
 })
 // Dispatch terminal: key bottom-out, case resonance and spring return.
 sample('terminalKey',.15,L=>{
  L(0,.014,.9,6900,2100,'noise',.0002,5)
  L(.002,.042,.44,1800,320,'noise',.0004,6)
  L(.003,.048,.22,465,305,'tone',.0006,7)
  L(.048,.024,.46,4600,1800,'noise',.0003,5)
  L(.05,.041,.12,870,690,'tone',.0005,8)
 })
 sample('staticBurst',.96,L=>{
 L(.01,.92,.23,3600,1500,'noise',.017,2)
 for(let j=0;j<7;j++)L(j*.115,.088,.22,330+rnd(180),160,'tone',.01,3)
 L(.35,.32,.15,2600,780,'noise',.016)
 })
 for(const [name,data] of Object.entries(immersionPCM))library[name]=decodePCM(data)
 fieldSamples(sample);reloadSamples();buildRooms()
 for(const [name,data] of Object.entries(meleePCM))library[name]=decodePCM(data)
 sample('knock',.65,L=>{
 L(0,.29,.48,246,82,'noise',.002,6)
 L(0,.21,.44,168,99,'tone',.004,6)
 L(.027,.53,.21,468,100,'noise',.008)
 })
 function sample(key,duration,make){
 let buf=ac.createBuffer(1,Math.ceil(rate*duration),rate),a=buf.getChannelData(0)
 function layer(start,seconds,amp,hz,end,shape='noise',rise=.001,decay=5){
 let phase=0,low=0,band=0
 for(let j=0,o=Math.floor(start*rate);j<seconds*rate&&j+o<a.length;j++){
 let t=j/rate,u=t/seconds,f=end+(hz-end)*Math.exp(-u*8)
 let value
 if(shape==='tone'){phase+=2*pi*f/rate;value=Math.sin(phase)}
 else{
 let k=1-Math.exp(-2*pi*f/rate);low+=k*(Math.random()*2-1-low);band+=k*.28*(low-band);value=(low-band)*Math.min(8,2/Math.sqrt(k))
 }
 a[o+j]+=value*amp*Math.min(1,t/rise)*Math.exp(-u*decay)*Math.min(1,(seconds-t)*100)
 }}
 make(layer,a,rate)
 for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i])
 library[key]=buf
 }
 // The city has its own distant sounds. Breathing and foot drags only come from living infected.
sample('subway',4.3,L=>{
 L(0,4,.56,160,46,'noise',.45,2.5)
 L(.2,3,.34,68,47,'tone',.46,2.4)
 for(let i=0;i<6;i++)L(.15+rnd(2),1.5,.21,480,85,'noise',.24)
})
sample('hinge',2.7,(L,a,rate)=>{
 let phase=0
 for(let i=0;i<a.length;i++){
 let t=i/rate,k=i/a.length
 phase+=2*pi*(203-48*k+16*Math.sin(t*6)+2*Math.sin(t*75))/rate
 a[i]=(.35*Math.sin(phase)+.11*Math.sin(phase*2.01)+.07*Math.sin(phase*4.99))*Math.sin(pi*k)**2*(.65+.35*Math.sin(t*31))
 }
 L(.17,2,.23,600,125,'noise',.22)
 L(2.11,.4,.65,450,80)
})
sample('drag',.85,L=>{
 L(0,.37,.52,570,103,'noise',.061)
 L(.08,.68,.48,2600,620,'noise',.11,3)
 for(let j=0;j<8;j++)L(.09+rnd(.32),.11,.18,1800,300)
})
sample('rasp',1.55,L=>{
 L(0,.7,.36,720,190,'noise',.24,2)
 L(.19,.46,.31,2350,1200,'noise',.09)
 L(.63,.89,.46,1130,320,'noise',.16,2)
 for(let j=0;j<15;j++)L(.67+j*.032+rnd(.015),.08,.14,330,90,'noise',.008)
})
sample('pulse',.48,L=>{
 L(0,.16,.75,99,49,'tone',.02)
 L(.17,.24,.49,84,43,'tone',.025)
})
sample('grid',.46,L=>{
 L(0,.17,.53,5400,500)
 L(.02,.4,.25,125,99,'tone',.02)
 L(.08,.033,.37,6300,1100)
})

sample('boom',2.2,L=>{
 L(0,.2,1,6800,410);L(.009,1.6,.94,480,64);L(.008,.62,.92,163,42,'tone')
 L(.06,1.8,.58,310,54,'noise',.03);for(let j=0;j<11;j++)L(.09+rnd(.47),.36,.25,1650,110)
 })
 sample('masonry',.42,L=>{
 L(0,.08,.83,4500,550);L(0,.16,.66,785,175)
 for(let j=0;j<10;j++)L(.018+rnd(.19),.045+rnd(.09),.08+rnd(.2),1900+rnd(6100),500)
 })
 sample('clang',.52,L=>{
 L(0,.095,.78,7100,850);L(0,.19,.62,840,160)
 for(let f of [493,1251,2117,3460])L(.002,.27+rnd(.18),.19,f*1.2,f,'tone')
 })
 sample('brass',.31,L=>{
 for(let t of [0,.078,.121,.147]){
  L(t,.042,.58/(1+19*t),8100,1700)
  for(let f of [2257,3690,5750])L(t,.113,.17/(1+22*t),f,f,'tone',.001,7)
 }
 })
 sample('glassClink',.28,L=>{
  L(0,.018,.38,7200,2600,'noise',.0005,8)
  for(let f of [3180,4670,5890])L(.002,.21,.18,f*1.01,f,'tone',.001,11)
  for(let f of [3420,5120])L(.032,.17,.11,f,f*.99,'tone',.001,12)
 })
 sample('medFoley',.24,L=>{
  L(0,.085,.42,3800,1450,'noise',.006,6)
  L(.025,.055,.32,5400,2400,'noise',.003,8)
  L(.05,.04,.24,1850,920,'tone',.001,9)
  L(.09,.09,.36,4400,1750,'noise',.008,7)
 })
 sample('ammoFoley',.22,L=>{
  L(0,.03,.46,6400,1800,'noise',.0005,8)
  for(let f of [1980,3120,4680])L(.002,.09,.13,f,f*.98,'tone',.001,9)
  L(.055,.045,.44,4800,1300,'noise',.0005,7)
  L(.06,.08,.22,740,510,'tone',.001,10)
 })
 sample('crunch',.3,L=>{
 L(0,.06,.84,6200,860);L(.002,.17,.72,285,66,'tone')
 for(let j=0;j<9;j++)L(rnd(.075),.047,.37,2300+rnd(1800),390)
 })
 sample('finish',.32,L=>{
 L(0,.21,.63,175,54,'tone');L(0,.052,.47,3000,500)
 L(.019,.11,.24,1200,271);L(.051,.18,.21,840,112)
 })
 gunshotSamples()
 for(let k=0;k<3;k++)sample('wood'+k,.85,L=>{
 L(0,.27,.63,900,140);L(.001,.23,.52,186+k*20,87,'tone')
 L(.005,.19,.23,295+k*30,210+k*12,'tone')
 for(let j=0;j<6;j++)L(.015+rnd(.13),.055,.26,4700,1200)
 L(.05,.52,.11,620,280,'noise',.02)
 })
 sample('iron',.65,L=>{L(0,.13,.4,6000,1100);for(let f of [324,572,888,1720,2730])L(.003,.55,.085,f*1.02,f,'tone')})
 sample('scuttle',.79,L=>{for(let j=0;j<14;j++)L(j*.047,.06,.26,3300,840);L(.095,.13,.09,3500,2350,'tone')})
 sample('drip',.46,L=>{L(0,.06,.2,4100,900);L(.008,.24,.48,473,1560,'tone',.005,9);L(.06,.34,.13,610,1150,'tone')})
 sample('pipeknock',2,L=>{L(0,.12,.54,1800,93);for(let f of [74,121,339,449])L(0,1.91,.2,f*1.06,f,'tone',.003,6);L(.31,.5,.19,540,94)})
 sample('pane',1.1,L=>{L(0,.18,.65,6200,900,'noise');for(let i=0;i<30;i++){let f=1700+rnd(5800);L(rnd(.53),.04+rnd(.24),.13,f,f*.93,'tone')}})
 sample('break',1.1,L=>{L(0,.35,.62,2500,220);for(let j=0;j<25;j++)L(rnd(.68),.09+rnd(.24),.2,1600+rnd(5000),200+rnd(500))})
 sample('flesh',.5,L=>{L(0,.14,.65,720,150);L(.004,.1,.35,280,69,'tone');for(let j=0;j<11;j++)L(rnd(.111),.08,.24,2000+rnd(4700),470)})
 sample('step',.43,L=>{L(0,.167,.62,520,132);L(.016,.13,.2,2800,730);L(.084,.18,.16,3900,1130,'noise',.021)})
 sample('tumble',.58,L=>{L(0,.24,.82,126,43,'tone',.005);L(.008,.28,.64,720,124);L(.07,.46,.32,2800,440,'noise',.04,4);L(.14,.17,.34,370,90)})
 for(let j=0;j<4;j++) sample('remnant'+j,.37,L=>{
 L(0,.14,.45,246+j*24,74,'noise',.009)
 L(.009,.15,.22,104+j*5,43,'tone',.01)
 L(.04,.23,.26,1050,218,'noise',.021)
 for(let k=0;k<8;k++){
 let at=.012+rnd(.109)
 L(at,.025+rnd(.034),.09+rnd(.15),1240+rnd(820),310+rnd(240))
 L(at+.007,.043,.035,235+rnd(150),536+rnd(180),'tone')
 }
 L(.15,.13,.11,580,198,'noise',.025)
 })
 sample('splash',.32,L=>{L(.006,.23,.23,1940,730,'noise',.024,4);L(.055,.19,.14,3160,840,'noise',.021,5)})
 sample('coin',.44,L=>{
  for(let t of [0,.031,.092,.174]){
   L(t,.08,.29,6200,1200)
   for(let f of [1783,3119,4874])L(t,.13,.058,f,f,'tone',.002,7)
  }
 })
 sample('alarm',.43,L=>{for(let f of [555,725,1110])L(.002,.41,.32,f*.72,f,'tone',.03,.86)})
 sample('siren',2.35,L=>{for(let f of [135,138,270,401])L(0,2.2,.14,f*.65,f,'tone',.26,2.6);L(0,2,.16,240,100,'noise',.12,3)})
 for(let k=0;k<5;k++)for(let v=0;v<3;v++){
 let duration=[1.65,.83,1.15,.67,1.05][k]*(.83+v*.14)
 sample('voice'+k+v,duration,(L,a,r)=>{
 let ph=0,sub=0,jitter=0,rough=0,flutter=0,base=[71,142,52,119,178][k]*(.85+v*.14)
 let resonators=[0,1,2].map(()=>[0,0])
 for(let j=0;j<a.length;j++){
 let t=j/r,u=t/duration,w=Math.sin(pi*u),n=rnd(2)-1
 jitter+=.026*(n-jitter)
 rough+=.008*(n-rough);flutter+=.001*(n-flutter)
 let melody=[.73+.43*Math.sin(u*pi*1.21),1.48-.79*u+.22*Math.sin(t*22),.83+.2*Math.cos(t*13),.65+.95*Math.pow(w,3),.74+1.12*(1-Math.exp(-17*u))-1.24*u*u+.11*Math.sin(39*t)][k]
 let pitch=base*(melody+.073*Math.sin(t*(23+v*6))+.5*jitter+flutter*2)
 ph+=pitch/r
 if(ph>=1){ph--;sub=1-sub}
 let rasp=.6+.28*Math.sin(t*(57+7*v))+.1*Math.sin(t*86)
 let src=(Math.exp(-ph*10)-.1)*(.26+sub*.56)*rasp+n*(.14+.21*u+.11*Math.sin(42*t))+rough*.32
 let value=0
 for(let h=0;h<3;h++){
 let f=h===0?290+170*w+k*34+v*39+120*rough:h===1?860+300*Math.sin(u*4+v)+k*45:2050+300*w
 let pair=resonators[h],q=[.985,.978,.96][h],out=src*(1-q)+2*q*Math.cos(2*pi*f/r)*pair[0]-q*q*pair[1]
 pair[1]=pair[0];pair[0]=out;value+=out*[.6,.42,.29][h]
 }
 let pulse=[.87+.13*Math.sin(t*13),.6+.4*Math.sin(t*26),.55+.45*Math.cos(t*15),.79+.21*Math.sin(t*47),1+.14*Math.sin(t*63)][k]
 a[j]=Math.tanh(value*4.6)*Math.pow(w,.61)*pulse*(.76+.16*Math.sin(t*19)+.07*Math.sin(t*72))
 }
 L(.02,duration*.94,.24,1500,460,'noise',.13,2);L(duration*.68,duration*.31,.19,2200,700,'noise',.045,3);for(let j=0;j<7;j++)L(rnd(duration*.76),.048,.12,1700,640)
 })
 }
 ambient=ac.createBufferSource();ambient.buffer=library.rain;ambient.loop=true
 ambGain=ac.createGain();ambGain.gain.value=0;ambient.connect(ambGain).connect(master);ambient.start()
 attachFogAudio()
}
function playFX(key,volume=1,q=null,pitch=1,wait=0,suppressed=false){
 if(pendingMenuClick){clearTimeout(pendingMenuClick);pendingMenuClick=0}
 if(!master||muted||!library[key])return
 let dx=q?q.x-p.x:0,d=q?dist(q,p):0
 const stomp=key==='stomp0'||key==='stomp1',voice=key.startsWith('voice'),cry=key==='scream'
 if(d>(stomp?1550:voice?1250:740))return
 const src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner()
 src.buffer=library[key];src.playbackRate.value=pitch*(.95+rnd(.1))
 pan.pan.value=sourcePan(dx,d)
 const range=cry?410:voice?290:223
 gain.gain.value=stomp?volume*clamp((1550-d)/375,0,1)/(1+(d/620)**1.55):volume/(1+(d/range)**2)
 if(key==="sunjuke"){src.level=gain.gain;src.position=q;src.stereo=pan.pan}
 src.connect(gain)
 const blockedSound=q&&d>50&&!line(p,q,0,eyeLevel)
 if(suppressed||stomp&&d>470||blockedSound||voice&&d>480){
  const filter=ac.createBiquadFilter()
  filter.frequency.value=suppressed?1350:stomp?Math.max(155,530-d*.25):blockedSound?720:Math.max(850,3300-d*2)
  filter.Q.value=.45;gain.connect(filter).connect(pan)
 }else gain.connect(pan)
 pan.connect(master)
 if(key.startsWith('fire')||cry||key==='boom'||key==='latch'||voice){
  const room=roomIndex(p)
  if(room>=0)pan.connect(roomReturns[room])
 }
 src.start(ac.currentTime+wait)
 return src
}
function sound(f){
 if(f===340)playFX('siren',.43)
 else if(f===96){playFX('flesh',.72);playFX('voice02',.37,null,1.24)}
 else if(f===210){playFX('wood0',.73);playFX('iron',.43,null,1,.13)}
 else if(f===720)playFX('rack',.32)
 else if(f===530){playFX('cloth',.4);playFX('latch',.29,null,.87,.085)}
 else{playFX('snap',.4);playFX('coin',.42,null,f/800,.054)}
}
let stormTime=-100,nextStorm=0,nextAmbience=0,nextDrag=0,nextPulse=0,brownout=null
let nextPipe=0,nextDrip=0
function drainAudio(){
 if(!inDrain(p))return
 if(time>nextPipe){
 nextPipe=time+6+rnd(9)
 let source={x:p.x+(rnd(1)>.5?-1:1)*(112+rnd(140)),y:p.y}
 let pitch=.71+rnd(.38)
 for(let j=0;j<3;j++)playFX('pipeknock',.33/(1+j*2),source,pitch,j*.26)
 }
 if(time>nextDrip){
 nextDrip=time+.8+rnd(2)
 let source=drainFalls.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b)
 let pitch=.83+rnd(.41)
 playFX('drip',.28,source,pitch);playFX('drip',.071,source,pitch,.17)
 }
}
function eastPowered(q){return q.x>=EAST_GRID_X&&!q.bank&&!q.generator&&q.name!=='Blackwater Savings'}
function current(l){
 if(gridDown(l.x))return 0
 if(typeof eastGridOut!=='undefined'&&eastGridOut&&eastPowered(l)){
  let dt=time-(eastGridBlackoutAt||0)
  return dt>=0&&dt<.35?(Math.sin(dt*60)>0?.42:0):0
 }
 if(l.bank&&!bank.power)return 0
 if(l.precinctSide&&!precinct.power[l.precinctSide])return 0
 if(l.flicker){
  let seed=l.x*.037+l.y*.051,cycle=(time*.55+seed)%6.4
  if(cycle>3.4&&cycle<4.8)return Math.sin(time*31+seed)+Math.sin(time*49+seed*2)>.55?.18:0
  if(cycle>=4.8&&Math.sin(time*23+seed)>.15)return .12
  if(Math.sin(time*1.7+seed)>.84&&Math.sin(time*37+seed)>.1)return .15
  return .86+.1*Math.sin(time*13+seed)
 }
 if((l.x===3441||l.x===1556||l.x===465)&&inDrain(l)&&Math.sin(time*2.41+l.x)>.31&&Math.sin(time*38+l.y)>.03)return .07
 if(brownout?.lamp!==l)return l.post&&Math.sin(l.x*3+l.y)>.72?.89+.08*Math.sin(time*5+l.x)+.03*Math.sin(time*31):1
 let u=(time-brownout.start)/brownout.duration
 if(u>=1)return 1
 let dim=Math.min(1,u*12,(1-u)*5)
 return 1-dim*(.87+.06*Math.sin(9*u))
}
function unease(dt){
 drainAudio()
 if(!p?.weather&&time>nextStorm&&rainPower(time)>.72){
 stormTime=time;nextStorm=time+23+rnd(29)
 let delay=1.2+rnd(1.8)
 thunderStrike(delay*343,!shelter(p)&&!inDrain(p),rnd(2)-1,delay)
 }
 if(time>=nextAmbience){
 nextAmbience=time+9+rnd(16)
 let room=shelter(p)||inDrain(p),a=rnd(2*pi)
 let source={x:p.x+170*Math.cos(a),y:p.y+170*Math.sin(a)}
 let l=lights.filter(l=>l.post&&dist(l,p)<325&&clearSight(l)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(room&&rnd(1)<.52){
 playFX('settle',.14,source,.91)
 }else if(!room&&l&&rnd(1)<.6){
 brownout={lamp:l,start:time,duration:2.3+rnd(2.7)}
 playFX('grid',.44,l)
 }else if(room)playFX('settle',.19,source,.91)
 }
 if(time>=nextDrag){
 nextDrag=time+.45
 let m=null,d=216
 for(let n of z)if(audibleInfected(n)&&dist(p,n)<d){d=dist(p,n);m=n}
 if(m&&d>32){
 let hidden=!lit(m)||!clearSight(m)
 playFX(hidden||d<89?'rasp':'drag',hidden?.52:.31,m,.76+rnd(.35))
 nextDrag=time+1.6+rnd(2.4)
 }
 }
 if(p.h<=p.max*.3&&time>=nextPulse){
 playFX('pulse',.28);nextPulse=time+.65+.85*p.h/p.max
 }
}

// Two stereo mixes of field audio, with high frequencies
// attenuated through the walls. Decode once per mixer, outside the frame loop.
function fogBed(encoded,inside){
 const raw=atob(encoded),buffer=ac.createBuffer(2,raw.length/4,24000)
 for(let ch=0;ch<2;ch++){
  const samples=buffer.getChannelData(ch)
  for(let i=0,j=ch*2;i<samples.length;i++,j+=4)
   samples[i]=((raw.charCodeAt(j)|raw.charCodeAt(j+1)<<8)<<16>>16)/32768
 }
 const src=ac.createBufferSource(),gain=ac.createGain()
 src.buffer=buffer;src.loop=true;gain.gain.value=0
 if(inside){
  const wall=ac.createBiquadFilter()
  wall.type='lowpass';wall.frequency.value=1450;wall.Q.value=-4
  src.connect(wall).connect(gain)
 }else src.connect(gain)
 gain.connect(master);src.start()
 return gain
}
function rainTarget(node,value){
 if(node.targetLevel===value)return
 node.targetLevel=value
 node.gain.setTargetAtTime(value,ac.currentTime,.22)
}
function mixRain(running,inside,fog,power){
 const volume=inBase()||mapName==='sunburn'?0:prefs.rain/100
 rainTarget(ambGain,!running?.012*volume:fog?0:(inside?.043:.175)*power*volume)
 if(ambGain.outdoor)rainTarget(ambGain.outdoor,fog&&!inside?.155*power*volume:0)
 if(ambGain.indoor)rainTarget(ambGain.indoor,fog&&inside?.32*power*volume:0)
}
function acoustics(dt){
 if(master&&typeof desertSound==='function')desertSound(mapName==="sunburn"&&worldRunning())
 if(!master)return
 const running=worldRunning()
 if(baseMotor||inBase())baseAmbience(running&&inBase())
 mixRain(running,running&&(inBase()||shelter(p)||inDrain(p)),running&&!inBase()&&p.weather?.type===2,running?rainPower(time):0)
 if(!worldRunning())return
 if(!muted)fieldAudio()
 if(!inBase())unease(dt)
 lastCall-=dt;lastClank-=dt
 if(lastCall<=0){
 let m,best=480**2
 for(const n of z){
  if(!audibleInfected(n)||n.screamer||time-(n.spoke??-5)<2.2)continue
  const d=(n.x-p.x)**2+(n.y-p.y)**2
  if(d<best){m=n;best=d}
 }
 if(m){playFX('voice'+(m.k%5)+Math.floor(rnd(3)),.46,m,m.pitch||1);m.spoke=time;lastCall=.72+rnd(1.04)}
 else lastCall=.25
 }
}
let playedOnce=false

// Use a quiet mechanical click only when a control has no action sound of its own.
let pendingMenuClick=0
layer.addEventListener('click',e=>{
 const b=e.target.closest('button,[role=button],.slot[data-id]')
 if(!b||b.disabled||b.closest('[inert],.dispatch,.vend,.night'))return
 const pitch=b.matches('.go,.mxSell,[data-save]')?.89:b.matches('.esc')?.74:1.2
 clearTimeout(pendingMenuClick)
 pendingMenuClick=setTimeout(()=>{pendingMenuClick=0;playFX('snap',.105,null,pitch)},0)
},true)

// One positional engine, disconnected when leaving the garage or opening a menu.
let baseMotor=null
function baseAmbience(on){
 const dx=on?BX+556-p.x:0,d=on?Math.hypot(dx,BY+851-p.y):Infinity
 if(d>=365||muted){
  if(baseMotor){
   const {source,gain}=baseMotor
   gain.gain.setTargetAtTime(0,ac.currentTime,.035)
   source.stop(ac.currentTime+.18);baseMotor=null
  }
  return
 }
 if(!baseMotor){
  if(!library.baseMotor){
   const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),out=buf.getChannelData(0)
   // Whole cycles at both ends. The engine beats against the alternator.
   for(let i=0;i<out.length;i++){
    const a=2*pi*i/ac.sampleRate,r=25*a+.12*Math.sin(2*a)+.04*Math.sin(4.5*a)
    out[i]=.31*Math.sin(2*r)+.23*Math.sin(4*r)+.12*Math.sin(6*r)+.07*Math.sin(8*r)+.04*Math.sin(199*a)+.04*Math.sin(301*a)
   }
   library.baseMotor=buf
  }
  const source=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner()
  source.buffer=library.baseMotor;source.loop=true;gain.gain.value=0
  source.connect(gain).connect(pan).connect(master);source.start()
  baseMotor={source,gain,pan}
 }
 const {gain,pan}=baseMotor
 const volume=.094*(1-d/365)**2*(d<75||line(p,{x:BX+556,y:BY+812},0,eyeLevel)?1:.34)
 if(Math.abs((baseMotor.level??-1)-volume)>.0005){
  baseMotor.level=volume;gain.gain.setTargetAtTime(volume,ac.currentTime,.07)
 }
 const side=Math.round(clamp(dx/180,-.8,.8)*40)/40
 if(baseMotor.side!==side){baseMotor.side=side;pan.pan.setTargetAtTime(side,ac.currentTime,.06)}
}
