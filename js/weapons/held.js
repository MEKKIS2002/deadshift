function heldGunArt(i,l,trim,fixed=fixedFitting(i),action=null){
 const weapon=i,unique=signature(i)
 let has=id=>id==='silencer'&&unique?.base===27||!!p?.mods?.[weapon]?.includes(id)
 i=frameGun(i)
 let fam=gunFamilies[i]||'',side=sidearm(i)
 let ink='#07090b',dark='#1f2326',metal='#33383c',hi='#70777c',poly2='#2b2927',wood='#4e3828',woodHi='#6e5038'
 let shot=/Shot|Scatter/.test(fam),energy=/energy|Arc/.test(fam),heavy=/Heavy|volley/i.test(fam)&&!side,marks=/Marksman/.test(fam)&&!side
 let revolver=[17,20,22].includes(i),bull=[6,9,10,12].includes(i),woodGun=[2,4,24,25,26].includes(i)
 let w=side?3:heavy||energy?5:4
 // Stock behind the hands (long guns only).
 if(!side){
  if(has('steady')){box(-16,-3,15,6,ink);box(-15,-2,13,4,'#2c2a28');box(-15,-2,13,1,'#575350')}
  else if(has('hollow')||i===1||i===23||i===27){box(-14,-2.5,12,5,ink);box(-13,-1.5,10,3,metal);box(-11,-.8,6,1.6,ink)}
  else if(has('fold')){box(-3,2,14,2,ink);box(-2,2,12,1,hi)}
  else if(has('ridge')||has('focus')){box(-14,-2.5,13,5,ink);box(-13,-1.5,11,3,'#3a3530');box(-14,-2,3,4,'#55504a')}
  else if(bull){box(-11,-2.2,12,4.4,ink);box(-10,-1.6,10,3.2,i===9?'#556857':'#2a2e32');box(-11,-2,2,4,'#14171a')}
  else if(i===8){box(-14,-2.2,13,4.4,ink);box(-13,-1.6,11,3.2,'#5a6642');box(-10,-.8,4,1.6,'#14171a')}
  else if(woodGun){box(-14,-2,13,4,ink);box(-13,-1.5,11,3,wood);box(-13,-1.5,11,1,woodHi)}
  else{box(-13,-1.8,12,3.6,ink);box(-12,-1.2,10,2.4,poly2)}
  if(has('bank')||has('loop'))for(let j=0;j<4;j++)box(-12+j*3,2,2,2,has('bank')?'#4f8a99':'#a6683e')
  if(has('link')){ctx.strokeStyle='#5a4a36';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-10,2.5);ctx.quadraticCurveTo(2,7,12,2.5);ctx.stroke()}
 }
 // Side-mounted feed: magazines, drums, SAW boxes, tubes.
 if(!action?.open&&feedType(i)==='mag'){
  if(i===7){box(4,1.8,7,5,ink);box(5,2.2,5,4,'#4a5232');box(6,1,3,1.5,'#d9ad4e')}
  else if(i===26){box(6,1.2,5,2.6,ink);box(6.5,1.5,4,1.8,'#8c4a2b')}
  else if(has('drum')){dot(7,3.5,4,ink);dot(7,3.5,3.2,'#2d3236');dot(6.4,2.8,1.2,'#5a6166')}
  else if(has('ext')||has('box')){box(4,1,5,has('box')?6:5,ink);box(5,1,3,has('box')?5:4,'#2a2f33')}
  else{box(side?1:4,1,side?3:5,3,ink);box(side?2:5,1,side?1:3,2,metal)}
 }
 if(has('tube')){box(10,1.5,l-16,3,ink);box(11,2,l-18,2,'#3e3a30')}
 if(has('pad'))box(4,1,4,2,'#3a3a36')
 // Pivot the forward assembly at the breech while the chambers are exposed.
 const hinge=action?.feed==='hinge'&&action.open
 if(hinge){
  const pivot=side?4:i===4?8:12
  box(side?-4:0,-2,pivot+(side?4:0),5,ink)
  box(side?-3:0,-1,pivot+(side?3:0),3,side?wood:metal)
  ctx.save();ctx.translate(pivot,0);ctx.rotate(.42*hinge)
  ctx.beginPath();ctx.rect(0,-14,70,28);ctx.clip();ctx.translate(-pivot,0)
 }
 // Receiver, handguard and barrel.
 if(side){
  if(i===19){
   // Sawed-off double-barrel shotgun in hand
   box(-4,-1.8,8,3.6,ink);box(-3,-1.2,6,2.4,wood)
   box(3,-2.4,l-4,4.8,ink);box(4,-1.9,l-6,1.6,metal);box(4,.3,l-6,1.6,hi)
   box(4,-1.4,6,2.8,wood)
  }else if(revolver){
   // Revolver: wood grip rear, wide cylinder drum, slim barrel (+ Mateba carriage / Python rib)
   box(-2,-1.5,5,3,ink);box(-1,-1,3,2,wood)
   box(3,-2.5,6,5,ink);box(4,-2,4,4,metal);box(5,-1.5,2,3,hi)
   box(9,-1.3,l-10,2.6,ink);box(9,-.8,l-11,1.6,i===20?'#aeb6ba':metal)
   if(i===20)box(10,-.3,l-13,.6,'#d8dee0')
   if(i===22)box(9,-1.8,l-12,1,'#252a2e')
  }else if(i===15){
   // Skorpion: compact boxy receiver + folded wire stock rails + short barrel
   box(-2,-2,12,4,ink);box(-1,-1.5,10,3,metal);box(0,-2,9,.8,hi);box(0,1.2,9,.8,hi)
   box(10,-1,l-10,2,ink);box(10,-.5,l-11,1,'#4b5257')
  }else{
   let sw=i===14?4.2:3,slideCol=i===14?'#aeb6bc':i===13?'#7a8288':i===21?'#2a323b':metal
   box(0,-sw/2,l-2,sw,ink);box(1,-sw/2+.5,l-4,sw-1,slideCol);box(1,-sw/2+.5,l-4,1,i===21?'#4f5a64':i===14?'#dce2e6':hi)
   if(i===14){box(0,-1.4,4,2.8,'#1b1f22');box(8,-1,l-10,2,'#7c848a')}
   if(i===0)box(-1,-1.2,3,2.4,wood)
   if(i===13||i===16)box(4,-.7,l-9,1.4,'#aeb6ba')
   if(i===21)box(l-5,-.5,2,1,'#4fd3ff')
   box(l-3,-.8,3,1.6,'#121416');box(2,-1,2,2,'#141618')
  }
 }else if(i===6||i===24){
  // Double-barrel shotguns (DBS bullpup / S686 over-under)
  let rec=i===6?10:12
  box(0,-2.3,rec,4.6,ink);box(1,-1.8,rec-2,3.6,i===24?'#7c848a':'#2b2f33')
  box(rec,-2.2,l-rec,4.4,ink);box(rec,-1.6,l-rec-1,1.4,'#4c5358');box(rec,.2,l-rec-1,1.4,'#383e42')
  if(i===24)box(rec+1,-2.2,8,4.4,wood)
  else box(rec,-2.4,8,4.8,'#262a2e')
 }else if(shot){
  box(0,-2,13,4,ink);box(1,-1.5,11,3,metal);box(1,-1.5,11,1,hi)
  box(12,-1.6,l-12,1.6,ink);box(12,-1.3,l-13,1,'#4a5055')
  box(12,.2,l-16,1.6,ink);box(12,.4,l-17,1,'#2c3034')
  box(l*.52,-2.4,l*.2,4.8,ink);box(l*.52+1,-1.9,l*.2-2,3.8,wood);for(let j=1;j<l*.2-2;j+=2)box(l*.52+1+j,-1.9,1,3.8,'#00000040')
 }else{
  let rec=energy||heavy||i===11?16:marks?13:i===23?11:12
  box(0,-w/2,rec,w,ink);box(1,-w/2+.5,rec-2,w-1,energy?'#2f3640':i===9?'#4b5c4d':metal);box(1,-w/2+.5,rec-2,1,hi)
  box(4,-.5,4,1,'#0f1113')
  let hg=heavy?l-10:marks?l-14:i===23?l-5:l-9
  box(rec,-1.8,hg-rec,3.6,ink);box(rec+1,-1.3,hg-rec-2,2.6,energy?'#283039':i===25||i===26?wood:i===4?wood:'#2a2e31')
  if(!energy&&i!==11&&i!==25&&i!==26&&i!==4)for(let j=rec+3;j<hg-2;j+=3)box(j,-.5,1,1,'#0c0e10')
  if(energy){box(rec+1,-.4,hg-rec-2,.8,i===12||i===3?'#4fd3ff':'#ffb35a');glow(rec+(hg-rec)/2,0,4,i===12||i===3?'#4fd3ff33':'#ffb35a33')}
  else if(i===11){box(rec+1,-.5,hg-rec-2,1,'#ff7a38');glow(rec+(hg-rec)/2,0,4,'#ff7a3833')}
  if(i===12){box(2,-.9,13,1.8,'#2c3b46');box(4,-.4,9,.8,'#c99c4a')}
  if(i===10){box(2,-.6,14,1.2,'#191d20')}
  if(heavy&&!energy&&i!==11&&i!==4){box(rec,-3,hg-rec,1.2,ink);box(rec,1.8,hg-rec,1.2,ink)}
  box(hg,-.9,l-hg,1.8,ink);box(hg,-.5,l-hg-1,1,i===4?'#3a3f44':'#4b5257')
  if(i===8||i===11){box(l-3,-2,4,4,ink);box(l-2,-1.4,2,2.8,i===11?'#ea7a38':'#5a6166')}
  else box(l-4,-1.6,1,3.2,'#15181a')
 }
 // Muzzle devices sit on the end of the barrel.
 if(has('silencer')){box(l-1,-1.8,side?8:11,3.6,ink);box(l,-1.3,side?6:9,2.6,'#2a2e31');box(l,-1.3,side?6:9,1,'#5c6368')}
 else if(has('comp')||has('helix')||has('iris')||has('veil')){box(l-1,-1.4,5,2.8,ink);box(l,-1,3,2,'#3a3f43');for(let j=0;j<2;j++)box(l+j*2,-1.4,1,.8,has('helix')?'#7aa':trim)}
 else if(has('tight')){box(l-1,-1.2,3,2.4,ink);box(l,-.8,2,1.6,'#5a6166')}
 else if(has('fan'))poly([[l-1,-1],[l+4,-2.6],[l+4,2.6],[l-1,1]],'#3a3f43',ink,.6)
 if(has('vent'))for(let j=0;j<3;j++)box(l-9+j*2,-2.2,1,4.4,'#5c6a6e')
 if(hinge)ctx.restore()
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
 if(fixed){
  const u=fixed.id==='frost'?l-5:fixed.id==='leech'?Math.floor(l*.6):fixed.id==='return'?1:5
  box(u-1,-3,7,6,ink);box(u,-2,5,4,metal)
  for(let j=0;j<3;j++)box(u+j*2,-2,1,4,fixed.color)
 }
 const finish=profile.mastery?.[weapon]?.finish
 if(finish){
  const [,edge,body]=serviceFinishes[finish]
  box(1,-2,side?5:9,3,body);box(1,-2,side?5:9,1,edge)
  for(let j=0;j<finish;j++)box(1+j*2,0,1,2,edge)
 }
 if(unique){
  box(3,-2,side?9:13,1,unique.color)
  for(let j=0;j<3;j++)box(l-7+j*2,-2,1,4,unique.color)
  if(i===14){box(l-2,-1,2,2,'#adffe2');glow(l-1,0,6,'#75fbad66')}
 }
 if(has('buffer'))box(-2,-1.2,3,2.4,'#5a4a36')
 if(has('rapid')||has('race')||has('control'))box(5,1.4,2,1,'#8a8070')
}

function heldLength(){return gunLength(p.gun)}
function gunLength(i){
 i=frameGun(i)
 if(sidearm(i))return ({0:19,13:19,14:24,15:18,16:23,17:23,18:18,19:24,20:26,21:20,22:25})[i]||21
 return ({1:26,2:34,3:36,4:26,5:32,6:26,7:37,8:40,9:27,10:28,11:34,12:25,23:20,24:35,25:33,26:33,27:25})[i]||32
}
function muzzleExtra(i){
 let side=sidearm(i)
 if(has('silencer',i))return side?7:10
 if(has('comp',i)||has('helix',i)||has('iris',i)||has('veil',i)||has('fan',i))return 4
 if(has('tight',i)||i===8||i===11)return 2
 return 0
}
function muzzleTipDist(i){
 return (sidearm(i)?12:5)+1.5*(p.crouch||0)-p.kick+gunLength(i)+muzzleExtra(i)
}
function muzzleOrigin(i,a){
 let pkX=p.peekX||0,pkY=p.peekY||0,pkD=Math.hypot(pkX,pkY)
 let lean=p.lean||0,wallA=p.wallA??a
 // When peeking around cover, fire from the clear peeked sightline so bullets go around the corner instead of hitting the wall.
 let peekShot=pkD>.5&&!highBlocked(p.x+pkX,p.y+pkY)
 let ox=peekShot?p.x+pkX:p.x-Math.cos(wallA)*2.5*lean
 let oy=peekShot?p.y+pkY:p.y-Math.sin(wallA)*2.5*lean
 let d=muzzleTipDist(i),cx=Math.cos(a),sy=Math.sin(a),last={x:ox,y:oy}
 for(let s=3;s<=d;s+=3){
  let nx=ox+cx*s,ny=oy+sy*s
  if(highBlocked(nx,ny))return last
  for(let g of doors){
   if(!(g.h||g.glass)||Math.abs(nx-g.x)>(g.span||48)+12||Math.abs(ny-g.y)>(g.span||48)+12)continue
   let [pa]=gateLocal(g,last.x,last.y),[na]=gateLocal(g,nx,ny)
   if(pa*na>0||pa===na)continue
   let tt=Math.abs(pa)/(Math.abs(pa)+Math.abs(na)||1),mx=last.x+(nx-last.x)*tt,my=last.y+(ny-last.y)*tt
   let off=gateLocal(g,mx,my)[1]*48/(g.span||48)
   if(Math.abs(off)<=48&&(!g.h||!openSlit(g,off)))return last
  }
  if(movers.some(q=>q.breakable&&!q.broken&&containsBody(frameOf(q),nx,ny,1)))return last
  if(z.some(m=>m.h>0&&!m.hidden&&Math.hypot(nx-m.x,ny-m.y)<(m.heavy?22:11)))return last
  last={x:nx,y:ny}
 }
 return {x:ox+cx*d,y:oy+sy*d}
}
function drawMuzzleFlash(ox,oy,atTip=false){
 if(!(p.flare>0))return
 let dur=p.flareDur||.064,f=clamp(p.flare/dur,0,1),sc=p.flareScale||1
 let R=seeded(Math.floor((p.flareSeed||1)*9973))
 let l=muzzleTipDist(p.gun)
 rot(ox,oy,atTip?0:p.barrel,()=>{
  // Pivot around the receiver so the flash follows the barrel through recoil.
  const pivot=l-gunLength(p.gun)-muzzleExtra(p.gun)
  if(!atTip){c.translate(pivot,0);c.rotate(p.kick*(p.twist||0));c.translate(l-pivot,0)}
  const size=sc*Math.sqrt(f),wide=fireProfile(p.gun)[4]==='hull'
  const len=Math.round((wide?17:23)*size*(.85+.3*R()))
  c.globalCompositeOperation='lighter'
  glow(4,0,43*size,'#ff86225c')
  glow(3,0,16*size,'#ffbf6385')
  c.globalCompositeOperation='source-over'
  // Stepped amber fringe, pale core and asymmetric side jets.
  for(let side of [-1,1]){
   let reach=Math.round((wide?10:5)*size*(.7+R()*.6))
   for(let y=1;y<=reach;y+=2){
    box(1+y,side*y-1,Math.max(2,reach-y+2),2,'#ef712b')
    if(y<reach*.7)box(2+y,side*y-1,3,2,'#ffe18b')
   }
  }
  for(let x=0;x<len;x+=2){
   const u=x/len,h=Math.round((wide?6:4)*size*(1-u)*(.62+R()*.6))
   box(x,-h,2,2*h+1,'#ff902f')
   if(h)box(x,1-h,2,2*h-1,u<.6?'#fffbd5':'#ffda69')
  }
  for(let k=0;k<4;k++)box(5+R()*len,(R()-.5)*16*size,2,1,'#ffcf68')
 })
}
const gunTrim=i=>['#ada794','#a4afa5','#ccaf85','#9db6c6'][i%4]

const patterns=[[.012,.31],[.035,.44],[.09,.4],[.009,.215],[.027,.32],[.018,.285],[.089,.51],[.043,.47],[.004,.15],[.023,.36],[.054,.39],[.024,.29],[.015,.335]]
function spread(i,d=Math.hypot(...aimVector()),heat=burstLevel(i)){
 let [min,max]=patterns[i]
 let close=1-Math.min(d/290,1)
 let raw=(min+(max-min)*Math.pow(close,1.7))*1.5*(.64+1.18*heat)
 let factor=tune(i,0)*(close*tune(i,8)+(1-close)*tune(i,9))
 return Math.max(.002,raw*softLimit(factor,.78,.56))

}
function shotAngle(i,j,count){
 let s=spread(i,undefined,p.volleyHeat||0),aim=aimAngle()+(p.volleyDrift||0)
 if(count===1)return aim+(rnd(2)-1)*s
 return aim+((2*j+1)/count-1+(rnd(2)-1)*(has("fan",i)?.25:.92)/count)*s
}
let drops=[],caches=[],supplyTime
const packs=[180,320,84,180,28,270,162,490,72,240,288,144,320]
