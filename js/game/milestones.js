// Awards fire only at the transition into intermission. Drafts pause raid time.
const waveAwards={
 5:['Field promotion','Bonus trait',1],
 10:['Supply line','Rare cache',2],
 15:['Vanguard','Epic trait',3],
 20:['Reinforcements','Military cache',3],
 25:['Against the odds','Legendary trait',4],
 30:['Night patrol','Rescue jacket · Bathroom',4],
 40:['Armorer','AWM blueprint · Workshop',4],
 50:['Last sentinel','Sentinel trophy · Living quarters',4]
}
function completeWave(){
 saveService()
 if(!lab.used)homeCollection().cleared=Math.max(homeCollection().cleared||0,wave)
 const award=waveAwards[wave]
 let reward=award?.[1]||''
 if(wave===5||wave===15||wave===25)queue.push({grade:award[2]})
 if(wave===10||wave===20){
  caches.push({...dropSpot(),type:'ammo',phase:0,fall:0,milestone:wave})
 }
 if(wave===30||wave===40||wave===50){
  const earned=profile.waveAwards??={}
  if(!earned[wave]){
   earned[wave]=true
   if(wave===50)(outpost().decor??=[]).push({id:10})
   saveProfile()
  }else{
   caches.push({...dropSpot(),type:'ammo',phase:0,fall:0,milestone:20})
   reward='Military cache'
  }
 }
 p.waveClear={at:time,n:wave,reward}
 if(award){
  playFX('metal_thud1',.26,null,.83)
  playFX('ltrifle_magin',.24,null,1.12,.15)
  playFX('brass',.19,null,1.18,.32)
 }else playFX('cloth',.11,null,1.15)
}
function openWaveCache(q){
 const army=q.milestone===20
 const pool=tradeGoods.filter(g=>g.tier===(army?3:2))
 putOnFloor({...dropSpot(),...treasure(pool[Math.floor(rnd(pool.length))].id)})
 putOnFloor({...dropSpot(),type:'packed',slot:army?1:0,angle:.1})
 if(army){
  const i=8
  putOnFloor({...dropSpot(),type:'dropped',i,loaded:cap(i),reserve:packs[i],angle:-.3})
 }
}
// Enamel shields, pinned ribbons and inset insignia. Rasterize once per milestone.
const waveMedals=new Map()
function waveMedal(n){
 if(waveMedals.has(n))return waveMedals.get(n)
 const k=document.createElement('canvas');k.width=40;k.height=40
 const g=k.getContext('2d'),ink='#090f17',gold='#dc9941',hi='#ffedaf',tone=rarities[waveAwards[n][2]].color
 const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 for(let j=0;j<11;j++){
  for(const x of [10,21]){
   r(x,28+j,9,1,ink);r(x+1,28+j,7,1,j<4?'#6e3025':'#b94b32')
   r(x+3,28+j,2,1,gold)
  }
 }
 for(let j=0;j<8;j++){
  for(const x of [j,34-j]){
   r(x,12+j*2,6,3,ink);r(x+1,12+j*2,4,1,j%2?gold:hi)
  }
 }
 for(let y=0;y<29;y++){
  const w=13-Math.max(0,Math.ceil((5-y)*1.5),Math.floor((y-19)*1.25))
  for(const [d,col] of [[0,ink],[1,y<9?hi:gold],[3,'#603c26'],[4,'#17232e']])
   if(w>d)r(20-w+d,2+y,2*(w-d),1,col)
 }
 const sigil=({5:'chevron',10:'crate',15:'bolt',20:'crate',25:'star',30:'cross',40:'scope',50:'crown'})[n]
 const rows={
 chevron:['...#...','..###..','.##.##.','##...##','...#...','..###..','.##.##.'],
 crate:['#######','#.#.#.#','#.#.#.#','#######','#.#.#.#','#.#.#.#','#######'],
 bolt:['....##.','...##..','..##...','.#####.','...##..','..##...','.##....'],
 star:['...#...','..###..','#######','.#####.','..###..','.##.##.','.#...#.'],
 cross:['..###..','..###..','#######','#######','#######','..###..','..###..'],
 scope:['..###..','.#.#.#.','#.....#','##.#.##','#.....#','.#.#.#.','..###..'],
 crown:['...#...','#..#..#','#######','.#####.','.#####.','.......','.#####.']
 }[sigil]
 rows.forEach((row,y)=>[...row].forEach((v,x)=>{
  if(v==='#'){r(13+x*2,9+y*2,2,2,tone);r(13+x*2,9+y*2,1,1,hi)}
 }))
 for(const x of [10,28])r(x,7,2,2,hi)
 waveMedals.set(n,k)
 return k
}
function waveBanner(){
 const q=p.waveClear
 if(!q||q.n!==wave||!rest)return
 const age=time-q.at,life=q.reward?4:1.6
 if(age>=life)return
 const tone=q.reward?rarities[waveAwards[wave][2]].color:'#a5dec9'
 c.save();c.globalAlpha=Math.min(1,(life-age)*3)
 c.translate(480,74-Math.round(14*Math.max(0,1-age*5)**2))
 const w=Math.round((q.reward?135:79)*Math.min(1,age*5))
 for(const side of [-1,1]){
  box(side<0?-w:0,-1,w,2,'#10171f')
  box(side*w-3,-1,6,2,tone)
 }
 if(age>.12){
  box(-65,-10,130,20,'#081219eb')
  label('WAVE '+String(wave).padStart(2,'0')+' CLEARED',0,5,17,tone,'center')
  if(q.reward){
   c.imageSmoothingEnabled=false
   c.drawImage(waveMedal(wave),-20,12)
   box(-126,54,252,20,'#081219df')
   label(q.reward.toUpperCase(),0,69,15,'#fff1cd','center')
  }
 }
 c.restore()
}
