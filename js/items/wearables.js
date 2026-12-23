function wearable(slot,tier=0,basic=false,variant=null){
 const j=wearSlots.indexOf(slot),max=2*([72,304,340,56][j]+(basic?0:[22,70,80,20][j]*(1+tier)))
 let gear={type:'wear',slot,tier,max,life:max,art:[6,7,8,13][j],guard:[6,1,1,4][j]+(basic?0:[2,.5,.5,1][j]*(1+tier)),basic}
 let perk='',badge=basic?'Basic':'Patrol'
 if(!basic){
 if(j===0&&(variant?variant==='Carrier':rnd(1)<.6)){gear.extra=4+tier*2;badge='Carrier';perk='+'+gear.extra+'% reserve'}
 if(j===1){
 if((variant?variant==='Marsh':tier>=2&&rnd(1)<.43)){gear.tread=true;badge='Marsh';perk='Ignore bodies'}
 else if((variant?variant==='Scout':rnd(1)<.72)){gear.speed=1+tier*.5;badge='Scout';perk='+'+gear.speed+'% speed'}
 else{gear.grip=true;badge='Trail';perk='Half corpse drag'}
 }
 if(j===2){gear.save=10+tier*4;badge='Work';perk=gear.save+'% save melee wear'}
 if(j===3&&(variant?variant==='Recon':rnd(1)<.7)){gear.sight=2+tier;badge='Recon';perk='+'+gear.sight+'% vision'}
 }
 gear.model=pickModel(slot,basic?0:tier);gear.name=gear.model+(badge!=='Basic'&&badge!=='Patrol'?' · '+badge:'');gear.perk=perk
 return gear
}
function wearLabel(q){
 return rarities[q.tier].name+' '+q.name+' · '+Math.ceil(q.life)+'/'+q.max+' · '+q.guard+'% guard · '+armorInfo(q)+(q.perk?' · '+q.perk:'')+(q.repairs?' · repaired '+q.repairs+'×':'')
}
// Scrap repairs restore full durability, but each repair costs 15 % of the item's maximum.
function repairCost(g){return Math.max(1,Math.ceil((1-g.life/g.max)*(6+g.tier*3)))}
function repairWear(g){
 let cost=repairCost(g)
 if(p.scrap<cost)return say('Need '+cost+' scrap')
 delete g.plates;p.scrap-=cost;g.repairs=(g.repairs||0)+1;g.max=Math.max(1,Math.round(g.max*.85));g.life=g.max
 playFX('snap',.4);sound(420,.12);say(g.name+' repaired · max '+g.max)
}
// Epic night-vision helmet: thin protection and short life, but you see in the dark.
// Only found in the police station and in patrol car trunks.
function nightVisionHelmet(){
 let gear=wearable('helmet',3)
 Object.assign(gear,{model:'Night vision helmet',name:'Night vision helmet',nv:true,sight:0,max:110,life:110,guard:3,perk:'Night vision · [T] toggle',basic:false})
 return gear
}
function wearDrop(police){
 let n=qualityRoll(),tier=police?(n<.35?0:n<.72?1:n<.925?2:n<.99?3:4):(n<.56?0:n<.85?1:n<.97?2:n<.997?3:4)
 putOnFloor({...dropSpot(),...wearable(wearSlots[Math.floor(rnd(4))],tier),angle:rnd(.8)-.4})
}
function takeWear(q){
 let i=floorGuns.indexOf(q)
 if(i===-1)return
 let old=p.kit[q.slot]
 floorGuns.splice(i,1)
 if(old)putOnFloor({...old,x:q.x,y:q.y,angle:q.angle},false)
 p.kit[q.slot]=q;if(q.nv)p.nvOff=false;checkReserve();playFX('cloth',.42);playFX('latch',.26,null,1.17,.18)
 say(wearLabel(q))
}
function checkReserve(){
 let i=p.main
 if(i==null)return
 let excess=p.reserve[i]-reserveMax(i)
 if(excess>0){p.reserve[i]-=excess;spill(p,'ammo',excess,1)}
}
function absorbHit(n){
 if(n>0)stopTreatment()
p.peace=0
 // A single insert catches part of each hit until it cracks. Damage carries
 // through to the wearer, never to the next plate in the same hit.
 const vest=p.kit.vest
 if(vest&&n>0){
  const plates=plateSet(vest),j=plates.findIndex(h=>h>0)
  if(j>=0){
   const stop=Math.min(n*.35,plates[j])
   plates[j]-=stop;n-=stop
   if(!plates[j]){playFX('clang',.4);say('PLATE CRACKED · '+(plates.length-j-1)+' LEFT')}
  }
 }
 let reduction=0,broken=[]
 for(let q of Object.values(p.kit)){
 reduction+=q.guard*Math.min(1,q.life/Math.max(.01,n))
 q.life-=n*(fieldActive(4)?.8:1)
 if(q.life<=0){delete p.kit[q.slot];broken.push(q.slot)}
 }
 if(broken.length){
 say('Broken · '+broken.join(' / '));playFX('clang',.4,null,.66)
 if(broken.includes('vest'))checkReserve()
 }
 return n*(1-Math.min(30,reduction)/100)
}
function wearHUD(){
 if(p.stamina<100){
  const wait=Math.ceil(p.lastExertion+staminaDelay()-time)
  if(!inBase()){
   label('STA '+Math.floor(p.stamina),22,446,11,'#deebe5')
   label(wait>0?'REST '+wait+'s':'REGEN',140,446,11,wait>0?'#edbf81':'#8acbb7','right')
  }else if(wait>0)label(wait+'s',116,460,10,'#edbf81')
  const span=inBase()?90:118
  box(22,455,span,3,'#0b1219');box(22,455,span*p.stamina/100,3,p.stamina<25?'#ed955f':'#8acbb7')
 }
 let x=22
 for(let q of Object.values(p.kit)){
 if(q.slot==='vest')plateSet(q).forEach((hp,j)=>{
  box(x+2+8*j,459,7,3,'#452d2b');box(x+2+8*j,459,7*hp/(24+6*q.tier),3,'#91cff2')
 })
 c.drawImage(gearIcon(q),x,463,28,22)
 box(x+2,487,23,2,'#141920')
 box(x+2,487,23*q.life/q.max,2,q.life<q.max*.2?'#ec7654':rarities[q.tier].color)
 x+=31
 }
}





