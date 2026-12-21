// A walker with a finite shield. Keep bullet tests in the same local space as the body.
function makeRiot(m){
 Object.assign(m,{officer:true,helmeted:true,riot:true,shield:135,h:105,s:speedFor(0)*.78,damage:18,flank:false})
 Object.assign(design(m),{job:12,shirt:'#324b65',pants:'#202e41',hat:13,accent:'#dcc581',build:1.12,size:1.14,gait:0})
 return m
}
function riotFront(m,b){
 return b.v*Math.cos(m.a)+b.u*Math.sin(m.a)<-.5*Math.hypot(b.v,b.u)
}
function shieldHit(m,b,dmg){
 if(b.v!=null&&clearSight(m)){
  markStrike('shield')
  strikePixels(b.x,b.y,Math.atan2(-b.u,-b.v),3,1.5)
 }
 m.shield=Math.max(0,m.shield-dmg)
 burst(b.x,b.y,'#fbd479',m.shield?4:14)
 if(!m.shield||time>=(m.clangAt||0))playFX('clang',m.shield?.32:.7,m,m.shield?1.25:.7)
 m.clangAt=time+.12;m.shieldFlash=time+.09
 b.dead=true
 if(!m.shield){m.s=speedFor(0);m.slow=.85;m.chill=.35;say('RIOT SHIELD BROKEN')}
}
function riotArt(m){
 // Segmented pauldrons, reflective unit markings, helmet rail and smoked faceplate.
 for(const s of [-1,1]){
  const y=s*11
  box(-7,y-3,12,6,'#0a1119');box(-6,y-2,10,4,'#495a6a')
  box(-6,y-2,9,1,'#81929c');box(-3,y-2,2,4,'#dab865')
  box(-9,s*6-2,3,4,'#151f2e')
 }
 box(-6,-5,3,10,'#1f2c3a');box(-5,-4,1,8,'#becbd0')
 box(5,-6,3,12,'#24394a');box(7,-5,1,8,'#9ad9e1')
 if(!m.shield||m.trip)return
 const hit=m.shieldFlash>time
 for(let i=-16;i<=16;i++){
  let x=14-Math.floor(i*i/64)
  box(x-2,i,9,1,'#080f18');box(x-1,i,7,1,hit?'#e6cda3':'#48596a')
  box(x,i,4,1,'#213242');box(x+5,i,1,1,'#80929c')
  if(Math.abs(i)<8){box(x+1,i,3,1,'#466f82');box(x+3,i,1,1,'#95c6cd')}
  if(Math.abs(i)===11||Math.abs(i)===12)box(x,i,5,1,'#dbbb6e')
  if(Math.abs(i)%7===1)box(x-1,i,1,1,'#c5cbd2')
 }
 if(m.shield<80)for(let i=0;i<7;i++)box(15+i%3,i-5,2,1,'#0f1c29')
 if(m.shield<40)for(let i=0;i<4;i++)box(15+i,3+i,1,2,'#cfdee1')
}
function riotLoot(m){
 if(rnd(1)>.35)return
 const helmet=rnd(1)<.5,g=wearable(helmet?'helmet':'vest',2,false,'Patrol')
 g.name=g.model=helmet?'Riot helmet':'Plate carrier'
 putOnFloor({...g,x:m.x,y:m.y,angle:m.a})
}
