function heldGunArt(i,l,trim){
 let has=id=>!!p?.mods?.[i]?.includes(id)
 let fam=gunFamilies[i]||'',side=sidearm(i)
 let ink='#07090b',dark='#1f2326',metal='#33383c',hi='#70777c',poly2='#2b2927',wood='#4e3828',woodHi='#6e5038'
 let shot=/Shot|Scatter/.test(fam),energy=/energy|Arc/.test(fam),heavy=/Heavy|volley/i.test(fam)&&!side,marks=/Marksman/.test(fam)&&!side
 let w=side?3:heavy||energy?5:shot?4:4
 // Stock behind the hands (long guns only).
 if(!side){
  if(has('steady')){box(-16,-3,15,6,ink);box(-15,-2,13,4,'#2c2a28');box(-15,-2,13,1,'#575350')}
  else if(has('hollow')){box(-15,-3,13,6,ink);box(-14,-2,11,4,metal);box(-12,-1,7,2,ink)}
  else if(has('fold')){box(-3,2,14,2,ink);box(-2,2,12,1,hi)}
  else if(has('ridge')||has('focus')){box(-14,-2.5,13,5,ink);box(-13,-1.5,11,3,'#3a3530');box(-14,-2,3,4,'#55504a')}
  else if(!shot||i===6){box(-13,-1.5,12,3,ink);box(-12,-1,10,2,shot?wood:poly2)}
  else{box(-14,-2,13,4,ink);box(-13,-1.5,11,3,wood);box(-13,-1.5,11,1,woodHi)}
  if(has('bank')||has('loop'))for(let j=0;j<4;j++)box(-12+j*3,2,2,2,has('bank')?'#4f8a99':'#a6683e')
  if(has('link')){ctx.strokeStyle='#5a4a36';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-10,2.5);ctx.quadraticCurveTo(2,7,12,2.5);ctx.stroke()}
 }
 // Side-mounted feed: magazines stick out to the side, drums bulge, tubes run underneath.
 if(has('drum')){dot(7,3.5,4,ink);dot(7,3.5,3.2,'#2d3236');dot(6.4,2.8,1.2,'#5a6166')}
 else if(has('ext')||has('box')){box(4,1,5,has('box')?6:5,ink);box(5,1,3,has('box')?5:4,'#2a2f33')}
 if(has('tube')){box(10,1.5,l-16,3,ink);box(11,2,l-18,2,'#3e3a30')}
 if(has('pad'))box(4,1,4,2,'#3a3a36')
 // Receiver, handguard and barrel.
 if(side){
  box(0,-1.5,l-2,3,ink);box(1,-1,l-4,2,metal);box(1,-1,l-4,1,hi)
  box(l-3,-.8,3,1.6,'#121416');box(2,-1,2,2,'#141618')
 }else if(shot){
  box(0,-2,13,4,ink);box(1,-1.5,11,3,metal);box(1,-1.5,11,1,hi)
  box(12,-1.6,l-12,1.6,ink);box(12,-1.3,l-13,1,'#4a5055')
  box(12,.2,l-16,1.6,ink);box(12,.4,l-17,1,'#2c3034')
  box(l*.52,-2.4,l*.2,4.8,ink);box(l*.52+1,-1.9,l*.2-2,3.8,i===6?poly2:wood);for(let j=1;j<l*.2-2;j+=2)box(l*.52+1+j,-1.9,1,3.8,'#00000040')
 }else{
  let rec=energy||heavy?16:marks?13:12
  box(0,-w/2,rec,w,ink);box(1,-w/2+.5,rec-2,w-1,energy?'#2f3640':metal);box(1,-w/2+.5,rec-2,1,hi)
  box(4,-.5,4,1,'#0f1113')
  let hg=heavy?l-10:marks?l-14:l-9
  box(rec,-1.8,hg-rec,3.6,ink);box(rec+1,-1.3,hg-rec-2,2.6,energy?'#283039':'#2a2e31')
  if(!energy)for(let j=rec+3;j<hg-2;j+=3)box(j,-.5,1,1,'#0c0e10')
  if(energy){box(rec+1,-.4,hg-rec-2,.8,i===12||i===3?'#4fd3ff':'#ffb35a');glow(rec+(hg-rec)/2,0,4,i===12||i===3?'#4fd3ff33':'#ffb35a33')}
  if(heavy&&!energy){box(rec,-3,hg-rec,1.2,ink);box(rec,1.8,hg-rec,1.2,ink)}
  box(hg,-.9,l-hg,1.8,ink);box(hg,-.5,l-hg-1,1,'#4b5257')
  box(l-4,-1.6,1,3.2,'#15181a')
 }
 // Muzzle devices sit on the end of the barrel.
 if(has('silencer')){box(l-1,-1.8,side?8:11,3.6,ink);box(l,-1.3,side?6:9,2.6,'#2a2e31');box(l,-1.3,side?6:9,1,'#5c6368')}
 else if(has('comp')||has('helix')||has('iris')||has('veil')){box(l-1,-1.4,5,2.8,ink);box(l,-1,3,2,'#3a3f43');for(let j=0;j<2;j++)box(l+j*2,-1.4,1,.8,has('helix')?'#7aa':trim)}
 else if(has('tight')){box(l-1,-1.2,3,2.4,ink);box(l,-.8,2,1.6,'#5a6166')}
 else if(has('fan'))poly([[l-1,-1],[l+4,-2.6],[l+4,2.6],[l-1,1]],'#3a3f43',ink,.6)
 if(has('vent'))for(let j=0;j<3;j++)box(l-9+j*2,-2.2,1,4.4,'#5c6a6e')
 // Sights ride on top of the receiver.
 if(has('scope')||has('range')||has('scout')){
  let len=has('range')?16:has('scope')?13:10,x0=side?1:2
  box(x0,-1.6,len,3.2,ink);box(x0+1,-1.1,len-2,2.2,'#2a2f33');box(x0+1,-1.1,len-2,.8,'#6a7378')
  box(x0+len-3,-2.1,3,4.2,ink);box(x0+len-2.5,-1.6,2,3.2,'#1b1f22');box(x0+len-1,-1.2,1,2.4,'#7fc4d0')
  box(x0-1,-1.4,2,2.8,ink);box(x0+len*.45,-2.3,2,1,'#4a5157')
 }else if(has('dot')||has('halo')){box(side?3:4,-1.6,4,3.2,ink);box(side?4:5,-1.1,2,2.2,has('halo')?'#ffe07055':'#ff705055');box(side?5:6,-.4,1,.8,has('halo')?'#ffe070':'#ff5a40')}
 else if(has('split')||has('iron')){box(2,-.6,1,1.2,'#c9c2a8');box(l-6,-.6,1,1.2,has('split')?'#7ff0e6':'#c9c2a8')}
 if(has('offset')){box(6,-3.6,3,2,ink);box(7,-3.3,1,1.4,'#ff5a40')}
 // Rail gear clamps to the side of the handguard.
 if(has('lamp')||has('laser')||has('blink')||has('nv')){
  let x0=l-12,col=has('nv')?'#7dff8a':has('lamp')?'#fff0b0':has('blink')?'#45baff':'#ff4430'
  box(x0,-3.6,has('lamp')?7:5,2.2,ink);box(x0+.5,-3.2,has('lamp')?6:4,1.4,'#2a2f33')
  box(x0+(has('lamp')?6:4),-3.3,1,1.6,col)
 }
 if(has('grip')||has('vector')||has('angle')||has('fork')||has('slim')||has('brace')||has('wrap')){
  let x0=side?4:Math.round(l*.5)
  if(has('angle'))poly([[x0,1.5],[x0+5,1.5],[x0+2,4]],'#2f3438',ink,.6)
  else{box(x0,1.6,3,has('vector')?3:2.4,ink);box(x0+.5,1.9,2,has('vector')?2.4:1.8,has('wrap')?'#4a4232':'#2f3438')}
 }
 if(has('rest')){box(l*.6,-2.6,8,.8,'#4a5156');box(l*.6,1.8,8,.8,'#4a5156')}
 if(has('buffer'))box(-2,-1.2,3,2.4,'#5a4a36')
 if(has('rapid')||has('race')||has('control'))box(5,1.4,2,1,'#8a8070')
}

function heldLength(){return gunLength(p.gun)}
function gunLength(i){return sidearm(i)?21:i===8?39:i===7?36:[1,6,12].includes(i)?27:32}
const gunTrim=i=>['#ada794','#a4afa5','#ccaf85','#9db6c6'][i%4]

const patterns=[[.012,.31],[.035,.44],[.09,.4],[.009,.215],[.027,.32],[.018,.285],[.089,.51],[.043,.47],[.004,.15],[.023,.36],[.054,.39],[.031,.26],[.015,.335]]
function spread(i,d=Math.hypot(mouse.x-480,mouse.y-270),heat=burstLevel(i)){
 let [min,max]=patterns[i]
 let close=1-Math.min(d/290,1)
 let raw=(min+(max-min)*Math.pow(close,1.7))*1.5*(.64+1.18*heat)
 let factor=tune(i,0)*(close*tune(i,8)+(1-close)*tune(i,9))
 return Math.max(.002,raw*softLimit(factor,.78,.56))

}
function shotAngle(i,j,count){
 let s=spread(i,undefined,p.volleyHeat||0),aim=Math.atan2(mouse.y-270,mouse.x-480)+(p.volleyDrift||0)
 if(count===1)return aim+(rnd(2)-1)*s
 return aim+((2*j+1)/count-1+(rnd(2)-1)*(has("fan",i)?.25:.92)/count)*s
}
let drops=[],caches=[],supplyTime
const packs=[180,320,84,180,90,270,162,490,72,240,288,72,320]
