function scatterHit(m,dead,a,shot){
 let look=design(m),lift=m.lift||0
 let x=shot?.x??m.x,y=(shot?.y??m.y)+lift
 let offset=shot?.zone?9:0,ex=x+Math.cos(a)*offset,ey=y+Math.sin(a)*offset
 if(blocked(ex,ey,0)||!line(m,{x:ex,y:ey},0)){ex=m.x;ey=m.y}
 let style=Math.floor(rnd(6)),fan=[.14,.24,.42,.29,.5,.19][style]
 let head=shot?.zone==='head',force=clamp(Math.sqrt((shot?.force||28)/36),.72,1.75)
 if(lit(m)&&clearSight(m)){
 for(let j=0;j<(head?12:dead?9:5);j++)mote(ex,ey-lift,a+(rnd(2)-1)*(.2+fan),force*(75+rnd(235)),1+rnd(1.65),.12+rnd(.125),5)
 for(let k=0;k<(dead?5:3);k++)mote(ex,ey-lift,a+rnd(1.2)-.6,65+rnd(156),force*(head?22:14),.16+rnd(.18),2)
 }
 for(let j=0;j<(dead?(shot?.blast?22:14):7)+style+(head?5:0);j++){
 let angle=a+(rnd(2)-1)*(dead&&j%4===0?2.7:fan),speed=(42+rnd(dead?202:142))*force
 if(style===3||style===5)angle+=j%2?-.19:.19
 piece(ex,ey,angle,speed,'blood',['#84111f','#ce3039','#580b16'][j%3],1.3,look,lift)
 }
 if(!dead)return
 dropBody(m,a,shot,look)
}
let bodies=[]
function dropBody(m,angle,shot,look){
 const blast=shot?.blast||shot?.i===4||shot?.i===11
 const force=shot?.force||0,zone=shot?.zone
 let lost=m.lost||0
 // Bits 1/2 are the left and right arms, 4/8 legs, 16 head.
 function separate(bit){
 if(lost&bit)return
 lost|=bit
 let dir=angle+(bit===16?0:bit===1||bit===4?-1:1)*(bit<4?1.2:2.3)+rnd(1)-.5
 piece(m.x,m.y,dir,38+Math.min(force,180)*.38+rnd(39),bit===16?'head':bit<4?'arm':'leg',look.shirt,24,look,m.lift)
 }
 function randomLimb(){
 let available=[1,2,4,8].filter(bit=>!(lost&bit))
 if(available.length)separate(available[Math.floor(rnd(available.length))])
 }
 if(blast){
 if(rnd(1)<clamp(.88+force*.0006,.88,.995)){
 randomLimb()
 for(let bit of [1,2,4,8,16])if(rnd(1)<clamp(.22+force*.0024,.22,.91))separate(bit)
 }
 }else{
 if(zone==='head'){
 if(rnd(1)<clamp(.58+force*.0025,.6,.97))separate(16)
 else if(rnd(1)<.46)randomLimb()
 }else if(zone!==1&&zone!==2&&rnd(1)<clamp(.74+force*.002,.74,.975))randomLimb()
 if(lost&&rnd(1)<clamp(.18+force*.0033,.18,.8)){
 randomLimb()
 if(rnd(1)<clamp(force*.002,.025,.45))randomLimb()
 }
 }
 let running=m.k===1,air=(m.lift||0)>2
 let momentum=blast?.08:running?.72:m.k===2?.12:.24
 let facing=m.a??angle
 let a=Math.atan2(Math.sin(angle)+momentum*Math.sin(facing),Math.cos(angle)+momentum*Math.cos(facing))+rnd(.72)-.36
 let reach=(m.k===2?5:10)+rnd(9)+Math.min(force*.072,13)+(running?10:0)+(air?9:0)
 let dx=Math.cos(a),dy=Math.sin(a),wallHit=false
 for(let d=2;d<reach+18;d+=2){
 let q={x:m.x+dx*d,y:m.y+dy*d}
 if(blocked(q.x,q.y,0)||!clearRoute(m,q)){reach=Math.max(0,d-18);wallHit=true;break}
 }
 let pool=wallHit?[6,10,10,13]:air?[8,14,14,2]:blast?[8,5,14,15]:
 m.k===2?[11,11,7,16]:running?[4,9,9,15,3]:zone==='head'?[0,1,12,13,8]:
 zone===1||zone===2?[2,5,7,15,16]:[0,1,2,3,4,5,6,7,9,12,13,15,16]
 let motion=pool[Math.floor(rnd(pool.length))]
 
if(motion===4)a+=pi
 if(bodies.length>=BODY_LIMIT){
 let old=bodies.shift();old.removed=true;unindexBody(old);removeGround(old,'bodies')
 }
 bodies.push({slot:poseCursor++%BODY_LIMIT,motion,x:m.x,y:m.y,dx:dx*reach,dy:dy*reach,a,lost,look,lift:m.lift||0,start:time,wallHit,span:[.32,.59,.43,.4,.36,.52,.44,.48,.46,.52,.46,.33,.58,.63,.54,.57,.52][motion]+rnd(.13),scale:(m.heavy?1.28:look.size)*[1,.94,.89,1.12][m.k],twist:(zone===1?-1:zone===2?1:look.lead||1)*(.09+rnd(.42)),limbs:Array.from({length:6},()=>rnd(1)),face:motion!==4&&rnd(1)<.52,head:zone==='head'})
 falling.push(bodies.at(-1))
}
// Paint articulated sprites at triple resolution once per look.
// Bound procedural sprite creation. Share clothing and anatomy across similar looks.
const outfitSheets=new Map()
