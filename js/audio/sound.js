function audioInit(){
 if(!ac||master)return
 master=ac.createGain();let limit=ac.createDynamicsCompressor()
 limit.threshold.value=-14;limit.knee.value=12;limit.ratio.value=5;limit.attack.value=.002;limit.release.value=.14
 master.connect(limit).connect(ac.destination);master.gain.value=muted?0:prefs.volume/100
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
 sample('staticBurst',.96,L=>{
 L(.01,.92,.23,3600,1500,'noise',.017,2)
 for(let j=0;j<7;j++)L(j*.115,.088,.22,330+rnd(180),160,'tone',.01,3)
 L(.35,.32,.15,2600,780,'noise',.016)
 })
 sample('scream',2.5,(L,a,r)=>{
 let ph=0,n1=0,n2=0
 for(let j=0;j<a.length;j++){
 let t=j/r,u=t/2.5,env=Math.min(1,t/.06)*Math.pow(1-u,.55)*(1+.25*Math.sin(t*9))
 n1+=.35*((rnd(2)-1)-n1);n2+=.05*((rnd(2)-1)-n2)
 let f=(430+640*Math.min(1,u*3.2)-260*u*u)*(1+.07*Math.sin(t*41+3*n2)+.03*Math.sin(t*97))
 ph+=f/r
 let v=Math.sin(2*pi*ph)+.62*Math.sin(4*pi*ph+1)+.5*Math.sin(6*pi*ph+2)+.34*Math.sin(10*pi*ph)+.2*Math.sin(14*pi*ph)
 a[j]=(v*.32*(1+.45*Math.sin(t*163+n2*9))+n1*.55)*env
 }
 L(0,2.4,.28,4200,2400,'noise',.04,1.4);L(1.6,.8,.2,900,300,'noise',.05,3)
 })
 for(let i=0;i<2;i++)sample('sob'+i,1.9,(L,a,r)=>{
 for(let h=0;h<3;h++)L(.04+h*.16+i*.03,.11,.3,1500+i*200,650,'noise',.015,3)
 let ph=0,start=Math.floor(.58*r)
 for(let j=start;j<a.length;j++){
 let t=(j-start)/r,u=Math.min(1,t/1.25),f=(345+i*40-110*u)*(1+.06*Math.sin(t*29)+.04*Math.sin(t*6.5))
 ph+=f/r
 let w=Math.sin(pi*u)*(.65+.35*Math.sin(t*15))
 a[j]+=(.26*Math.sin(2*pi*ph)+.12*Math.sin(4*pi*ph)+.05*Math.sin(6*pi*ph)+(rnd(2)-1)*.14)*w
 }
 })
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
 for(let t of [0,.074,.118])for(let f of [3190,4830])L(t,.097,.31/(1+22*t),f*1.04,f,'tone')
 })
 sample('crunch',.3,L=>{
 L(0,.06,.84,6200,860);L(.002,.17,.72,285,66,'tone')
 for(let j=0;j<9;j++)L(rnd(.075),.047,.37,2300+rnd(1800),390)
 })
 sample('finish',.32,L=>{
 L(0,.21,.63,175,54,'tone');L(0,.052,.47,3000,500)
 L(.019,.11,.19,1200,777,'tone');L(.031,.14,.13,1940,1380,'tone')
 })
 for(let i=0;i<guns.length;i++){
 let mass=signature(i)?.mass??(i>=firstExtra?extras[i-firstExtra][12]:null)??pistols[i-firstSide]?.[12]??[.7,.54,1.34,.92,1.25,.8,.95,1.14,1.35,.74,.66,1.44,.72][i]
 // Each gun type has its own voice; each model gets its own pitch and echo on top.
 let fam=gunFamilies[i]||'Pistol',R=seeded(i*977+13),pv=.9+R()*.22,tv=.85+R()*.3
 let kind=/Heavy pistol/.test(fam)?'boom':/Shotgun|Scatter/.test(fam)?'shot':/Marksman|Arc rifle/.test(fam)?'sniper':/Heavy energy/.test(fam)?'launch':/Heavy AR/.test(fam)?'lmg':/Assault|volley/i.test(fam)?'rifle':/SMG|Auto/.test(fam)?'smg':'pistol'
 kind={'Sawed-off':'shot','Colt Python':'boom','Beretta 93R':'smg','Mk14 EBR':'sniper'}[guns[i][0]]||kind
 sample('fire'+i,1.4,L=>{
 const tail=(n,start,gap,len,amp,hi=1700,lo=280)=>{for(let j=0;j<n;j++)L(start+j*gap*(.85+R()*.3),len,amp/(1+j*.55),hi*pv,lo,'noise',.009)}
 if(kind==='pistol'){L(0,.03,.85,9000*pv,3000);L(.001,.12,.8,2600*pv,700);L(.003,.16,.5,520*pv,150);L(.002,.1,.5,190*pv,70,'tone');tail(3,.05,.05,.22*tv,.11)}
 else if(kind==='boom'){L(0,.04,.9,7000*pv,1800);L(.001,.3,.95,1800*pv,380);L(.004,.45,.72,320*pv,90);L(.002,.32,.85,118*pv,42,'tone');tail(5,.07,.08,.42*tv,.15,1400,220)}
 else if(kind==='smg'){L(0,.025,.7,10500*pv,4200);L(.001,.08,.72,3400*pv,1100);L(.002,.09,.42,700*pv,240);L(.002,.06,.35,260*pv,110,'tone');tail(2,.04,.04,.12*tv,.09,2200,500)}
 else if(kind==='rifle'){L(0,.035,.9,9800*pv,2900);L(.001,.18,.9,3600*pv,600);L(.004,.28,.62,600*pv,140);L(.002,.18,.72,200*pv,58,'tone');tail(4,.06,.07,.3*tv,.14)}
 else if(kind==='lmg'){L(0,.04,.92,8800*pv,2400);L(.001,.22,.95,2900*pv,500);L(.004,.34,.75,450*pv,110);L(.002,.24,.85,150*pv,45,'tone');tail(4,.06,.07,.35*tv,.16,1500,240)}
 else if(kind==='sniper'){L(0,.05,1,11000*pv,3500);L(.001,.3,.95,2800*pv,420);L(.006,.5,.7,380*pv,80);L(.003,.42,.82,140*pv,40,'tone');tail(7,.1,.09,.55*tv,.17,1300,200)}
 else if(kind==='shot'){L(0,.05,.9,7000*pv,1500);L(.001,.35,1,1500*pv,260);L(.005,.5,.82,260*pv,70);L(.002,.42,.9,95*pv,38,'tone');tail(5,.08,.09,.45*tv,.18,1200,200)
  if(i===2){L(.46,.05,.32,3000,1500);L(.55,.06,.34,2200,900);L(.56,.04,.2,900,500,'tone')}}
 else{L(0,.02,.3,5000*pv,2000);L(0,.06,.62,1800*pv,300);L(.002,.25,.82,110*pv,50,'tone');L(.01,.5,.32,900,3200,'noise',.08,2);tail(3,.12,.1,.4*tv,.1,900,180)}
 // The odd metallic ring for the electric-era models.
 if(/Arc/.test(fam))L(.006,.25,.16,1500*pv+R()*600,1300,'tone')
 })
 }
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
 for(let j=0;j<4;j++)sample('foot'+j,.38,L=>{
 L(0,.2,.45,305+j*22,117,'noise',.017,4)
 L(.018,.16,.15,1280,390,'noise',.024,4.3)
 L(.082,.18,.105,740,245,'noise',.027,4.2)
 })
 sample('splash',.32,L=>{L(.006,.23,.23,1940,730,'noise',.024,4);L(.055,.19,.14,3160,840,'noise',.021,5)})
sample('snap',.22,L=>{L(0,.04,.56,7800,2250);L(.015,.11,.36,1800,580);L(.028,.06,.18,2300,1700,'tone')})
 sample('rack',.45,L=>{L(0,.23,.31,1600,3400,'noise',.042);L(.114,.08,.67,4400,600);L(.127,.16,.125,900,780,'tone');L(.14,.05,.37,6400,1400)})
 sample('coin',.5,L=>{for(let i=0;i<3;i++){L(.046*i,.23,.12,1830+i*400,1810+i*400,'tone');L(.046*i,.056,.32,5400,2200)}})
 sample('alarm',.43,L=>{for(let f of [555,725,1110])L(.002,.41,.32,f*.72,f,'tone',.03,.86)})
 sample('siren',2.35,L=>{for(let f of [135,138,270,401])L(0,2.2,.14,f*.65,f,'tone',.26,2.6);L(0,2,.16,240,100,'noise',.12,3)})
 sample('rain',4,(L,a,r)=>{let slow=0,mid=0;for(let j=0;j<a.length;j++){let n=rnd(2)-1;slow+=.016*(n-slow);mid+=.38*(n-mid);a[j]=slow*1.35+mid*.29+n*.078}for(let j=0;j<160;j++)L(rnd(4),.04,.1,5200,1500)})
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
 ambGain=ac.createGain();ambGain.gain.value=.08;ambient.connect(ambGain).connect(master);ambient.start()
}
function playFX(key,volume=1,q=null,pitch=1,wait=0){
 if(!master||muted||!library[key])return
 let dx=q?q.x-p.x:0,d=q?dist(q,p):0
 let stomp=key==='stomp0'||key==='stomp1';if(d>(stomp?1550:740))return
 let src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner()
 src.buffer=library[key];src.playbackRate.value=pitch*(.95+rnd(.1))
 pan.pan.value=clamp(dx/(stomp?Math.max(355,d):340),-.93,.93)
 gain.gain.value=stomp?volume*clamp((1550-d)/375,0,1)/(1+(d/620)**1.55):volume/(1+(d/223)**2)
 src.connect(gain)
 if(stomp&&d>470||q&&d>50&&!line(p,q,0,eyeLevel)){
 let filter=ac.createBiquadFilter();filter.frequency.value=stomp?Math.max(155,530-d*.25):720;gain.connect(filter).connect(pan)
 }else gain.connect(pan)
 pan.connect(master);src.start(ac.currentTime+wait)
}
function sound(f){
 if(f===340)playFX('siren',.43)
 else if(f===96){playFX('flesh',.72);playFX('voice02',.37,null,1.24)}
 else if(f===210){playFX('wood0',.73);playFX('iron',.43,null,1,.13)}
 else if(f===590){playFX('snap',.53);playFX('rack',.32,null,.9,.14)}
 else if(f===720||f===530)playFX('rack',.45,null,1.25)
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
 playFX('subway',shelter(p)||inDrain(p)?.24:.54,null,.76,delay)
 }
 if(time>=nextAmbience){
 nextAmbience=time+9+rnd(16)
 let room=shelter(p)||inDrain(p),a=rnd(2*pi)
 let source={x:p.x+170*Math.cos(a),y:p.y+170*Math.sin(a)}
 let l=lights.filter(l=>l.post&&dist(l,p)<325&&clearSight(l)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(room&&rnd(1)<.52){
 let gate=doors.filter(g=>g.wood&&g.h&&dist(g,p)<240).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(gate){
 for(let j of [0,.26,1.02])playFX('knock',.44,gate,.83+rnd(.12),j)
 }else playFX('inhale',.31,source,.69)
 }else if(!room&&l&&rnd(1)<.6){
 brownout={lamp:l,start:time,duration:2.3+rnd(2.7)}
 playFX('grid',.44,l)
 }else playFX(room||rnd(1)<.32?'hinge':'subway',.44,source,.76+rnd(.34))
 }
 if(time>=nextDrag){
 nextDrag=time+.45
 let m=null,d=216
 for(let n of z)if(!n.rise&&n.h>0&&dist(p,n)<d){d=dist(p,n);m=n}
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

function acoustics(dt){
 if(!master)return
 let rainLevel=worldRunning()?(shelter(p)||inDrain(p)?.023:.103)*rainPower(time):.012
 rainLevel*=prefs.rain/100;if(rainLevel!==ambGain.targetLevel){ambGain.targetLevel=rainLevel;ambGain.gain.setTargetAtTime(rainLevel,ac.currentTime,.22)}
 if(!worldRunning())return
 unease(dt)
 lastCall-=dt;lastClank-=dt
 if(lastCall<=0){
 let m=z.filter(m=>dist(m,p)<540&&(!m.spoke||time-m.spoke>2.2)&&!(m.stalker&&(m.hidden||m.scatter||m.hidePlan))).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(m){playFX('voice'+m.k+Math.floor(rnd(3)),.46,m,m.pitch||1);m.spoke=time;lastCall=.72+rnd(1.04)}
 else lastCall=.25
 }
}
let playedOnce=false
