// All timings use simulation time, shared with the sampled reload cues.
function feedType(i){
 const id=frameGun(i)
 if([17,20,22].includes(id))return 'cylinder'
 if([4,19,24].includes(id))return 'hinge'
 if(id===2||id===6)return 'tube'
 return 'mag'
}
function raiseTime(i){
 const id=frameGun(i)
 const base=sidearm(i)?.22:[7,8,11,4].includes(id)?.40:[1,12,23,27].includes(id)?.27:.31
 return base+(1-mobilityFactor(i))*.35
}
function swapProgress(){
 return clamp((time-(p.switched??-9))/(p.swapDuration||.2),0,1)
}
function reloadProgress(){
 return clamp(1-p.re/(p.reloadAudio?.duration||reloadTime(p.gun)),0,1)
}
function cancelReload(){
 p.re=0;p.reloadAudio=null
}
function magazineStyle(i){
 return has('drum',i)?'drum':frameGun(i)===7||has('box',i)?'box':sidearm(i)?'short':frameGun(i)===26?'curved':'long'
}
function looseMagazine(style,loaded){
 const h=style==='short'?8:style==='box'?10:12,w=style==='box'?9:style==='short'?4:6
 if(style==='drum'){
  dot(0,3,6,'#0c1114');dot(0,3,5,'#454e54');dot(0,3,3,'#232a2e');dot(0,3,1,'#738084')
 }else{
  box(-w/2,-3,w,h,'#0a1015');box(1-w/2,-2,w-2,h-2,style==='box'?'#535943':style==='curved'?'#82472e':'#404b54')
  box(1-w/2,-2,1,h-2,'#869095')
  for(let j=0;j<h-4;j+=3)box(w/2-2,j,1,1,'#14191e')
  box(-w/2-1,h-4,w+2,2,'#151b21')
 }
 if(loaded)box(-1,-4,3,2,'#d7b271')
}
function dropMagazine(i){
 const a=aimAngle(),dir=a-1.45
 piece(p.x+7*Math.cos(a),p.y+7*Math.sin(a),dir,70,'shell','#43484b',36,{mag:magazineStyle(i)},5)
}
function handlingStep(a){
 if(a.feed!=='mag'||!a.empty||a.dropped||reloadProgress()<.2)return
 a.dropped=true
 // Cancelling and resuming the same empty reload cannot eject another magazine.
 p.magOut??={}
 if(!p.magOut[a.i])dropMagazine(a.i)
 p.magOut[a.i]=true
}
function easeHandling(t){
 t=clamp(t,0,1);return t*t*(3-2*t)
}
function reloadPose(i,onGun,support){
 const a=p.reloadAudio
 if(!p.re||!a||a.i!==i)return null
 const t=reloadProgress(),id=frameGun(i),side=sidearm(i)
 const at=(from,to)=>easeHandling((t-from)/(to-from))
 const mix=(u,v,k)=>[u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k]
 const belt=[-6,-13],feed=onGun(side?3:6,-3),hand={t,feed:a.feed}
 let pos=feed
 if(a.feed==='mag'){
  const insert=id===8?.49:a.empty?.4:.57
  const out=id===8?.2:.1,fetch=(out+insert)*.5
  hand.open=(a.resuming||t>=out)&&t<insert
  pos=t<out?mix(support,feed,at(0,out)):t<fetch?mix(feed,belt,at(out,fetch)):mix(belt,feed,at(fetch,insert))
  hand.loaded=t>=fetch
  hand.mag=hand.open&&t>=out&&(hand.loaded||!a.empty||t<.2&&!a.resuming)
  if(a.empty){
   hand.rack=Math.sin(pi*at(.69,.92))
   const slide=onGun((side?6:10)-hand.rack*(side?4:7),-3)
   pos=mix(pos,slide,at(insert,.72))
  }
  pos=mix(pos,support,at(a.empty?.9:.76,1))
 }else if(a.feed==='tube'){
  const end=a.empty?.72:.93,cycles=Math.min(7,a.count)
  const u=Math.min(1,t/end)*cycles
  const phase=u%1
  pos=mix(feed,belt,Math.sin(pi*phase))
  hand.round=t<end&&phase>.47
  hand.rack=a.empty?Math.sin(pi*at(.72,.97)):0
  pos=mix(pos,onGun(19-7*hand.rack,-2),at(end,end+.06))
 }else{
  hand.open=at(.01,.19)*(1-at(.76,.94))
  const port=onGun(a.feed==='cylinder'?6:side?4:11,-5*hand.open)
  const load=a.feed==='cylinder'?.45:.33
  pos=mix(port,belt,Math.sin(pi*at(.08,load)))
  hand.round=t>load*.61&&t<load
  hand.loaded=t>=load
  if(a.feed==='hinge'&&a.count>1&&t>=load&&t<.52){
   pos=mix(port,belt,Math.sin(pi*at(load,.52)));hand.round=t>.425
  }
  pos=mix(pos,support,at(.77,1))
 }
 hand.pos=mix(support,pos,at(0,.07))
 return hand
}
function actionArt(i,pose){
 if(!pose)return
 const id=frameGun(i),side=sidearm(i)
 if(pose.feed==='cylinder'){
  const y=-6*pose.open
  box(5,y,2,-y,'#596167');dot(6,y,4,'#101519');dot(6,y,3.5,'#697077')
  for(let j=0;j<6;j++){
   const a=j*pi/3+pose.t*1.6
   dot(6+2*Math.cos(a),y+2*Math.sin(a),.86,pose.loaded?'#d1a660':'#15191d')
  }
 }else if(pose.feed==='hinge'){
  const x=side?4:id===4?8:12
  box(x-1,-3,3,6,'#101319')
  for(const j of [-1,1])dot(x+1,j*1.5,1.25,pose.loaded?'#d1a65b':'#4c5256')
 }else if(pose.open){
  box(side?1:3,-3,side?4:7,4,'#080c11');box(side?1:3,-3,side?4:7,1,'#848e93')
 }
 if(pose.rack){
  const x=(side?6:pose.feed==='tube'?19:10)-pose.rack*(side?4:7)
  box(x,-3,side?6:8,5,'#151b1f');box(x,-2,side?5:7,2,'#78828a')
  box(x+1,-4,2,2,'#9a9da1')
 }
}
