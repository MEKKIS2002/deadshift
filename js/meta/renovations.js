// Renovations change the finish of the compound, independently of functional upgrades.
const homeStages=[
 {name:'Derelict',note:'Split boards, torn upholstery and failing lamps.'},
 {name:'Patched',cost:12,note:'Patch damaged boards, stitch cushions and replace burnt bulbs.'},
 {name:'Restored',cost:30,note:'Refinish floors, rebuild furniture and restore full indoor light.'},
 {name:'Refitted',cost:60,note:'Install brass trim, quilted upholstery and warm task lighting.'}
]
const furnishings=[
 {name:'Velvet club chair',w:40,h:42},
 {name:'Walnut record console',w:64,h:32},
 {name:'Tiffany lamp table',w:36,h:36,light:'#ffbc525e'},
 {name:'Mosswood planter',w:40,h:40},
 // Append only. Extracted furniture is saved by catalogue index.
 {name:'Reef aquarium',w:68,h:34,light:'#50cfe566'},
 {name:'Billiards table',w:88,h:50},
 {name:'After Hours pinball',w:42,h:60,light:'#fa536847'},
 {name:'Inlaid chess table',w:44,h:44},
 {name:'Upright piano',w:80,h:38},
 {name:'Field surgeon’s trunk',w:54,h:34},
 {name:'Sentinel trophy',w:44,h:52,light:'#ffbb4640'},
 ...homeBuilds.map(([name,w,h,,,light])=>({name,w,h,light}))
]
function rollFurniture(roll=rnd(1)){
 if(inBase()||roll>=.0005*qualityFactor())return
 const index=Math.floor(rnd(10))
 putOnFloor({...dropSpot(),type:'decor',index,w:30,h:30,angle:0})
}
function takeDecor(q){
 if(packFull())return say('Backpack full')
 const i=floorGuns.indexOf(q)
 if(i<0||!furnishings[q.index])return
 floorGuns.splice(i,1);(p.decorLoot??=[]).push(q.index)
 playFX('rack',.35);say(furnishings[q.index].name+' · Extract to keep')
}
const decorArt=[]
function decorSprite(id){
 if(decorArt[id])return decorArt[id]
 const {w,h}=furnishings[id],k=document.createElement('canvas')
 k.width=w;k.height=h
 const g=k.getContext('2d'),ink='#0d141a',gold='#daaa62',oak='#67432b'
 function r(x,y,a,b,col){g.fillStyle=col;g.fillRect(x,y,a,b)}
 function bevel(x,y,a,b,col){
  r(x,y,a,b,ink);r(x+1,y+1,a-2,b-2,col);r(x+2,y+1,a-4,1,'#ffffff4a');r(x+1,y+2,1,b-4,'#ffffff20');r(x+1,y+b-4,a-2,3,'#12081566')
 }
 function disc(x,y,d,col){
  for(let i=-d;i<=d;i++){const a=Math.floor(Math.sqrt(d*d-i*i));r(x-a,y+i,2*a+1,1,col)}
 }
 bevel(1,1,w-2,h-2,oak)
 for(let y=4;y<h-3;y+=4)r(3,y,w-6,1,'#d6975138')
 if(id===0){
  bevel(4,3,32,35,'#622434');bevel(7,13,26,24,'#a3474a')
  for(const x of [1,31])bevel(x,7,8,30,'#833343')
  bevel(4,1,32,13,'#963a43')
  for(const y of [6,19,28])for(const x of [13,20,27]){r(x-1,y-1,3,3,'#511c2c');r(x,y+1,2,1,'#dd8363')}
  for(let x=5;x<37;x+=4)r(x,37,1,1,gold)
 }else if(id===1||id===19){
  bevel(4,3,32,24,'#343233');disc(18,14,11,ink);disc(18,14,8,'#313137');disc(18,14,7,'#11171c');disc(18,14,3,'#be5436');r(18,14,1,1,gold)
  r(30,6,2,13,'#bcc0b1');r(27,18,5,2,gold);bevel(38,4,22,22,'#241b19')
  for(let x=40;x<59;x+=3)r(x,6,1,17,'#a87741')
  for(let x=42;x<57;x+=5)r(x,27,3,2,gold)
 }else if(id===2){
  disc(18,19,15,ink);disc(18,18,14,gold)
  for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){
   const d=Math.hypot(x,y),a=Math.atan2(y,x)*6
   if(d<=13)r(x+18,y+18,1,1,Math.abs(Math.sin(a))<.17||Math.abs(d-9)<.6?'#46321e':d<9?'#ffdf91':Math.cos(a)>0?'#b95232':'#418d7e')
  }
  disc(18,18,4,'#734826');disc(18,18,2,'#ffeeb3')
 }else if(id===3){
  bevel(4,4,32,32,'#a56845');bevel(7,7,26,26,'#392920')
  for(let i=0;i<23;i++){
   const a=i*2.4
   for(let n=0;n<16-i%8;n++){
    const x=19+Math.round(n*Math.cos(a)),y=19+Math.round(n*Math.sin(a))
    r(x-2,y-2,5,5,'#19352e');r(x-1,y-2,3,3,['#497955','#699450','#9da654'][i%3])
   }
  }
 }else if(id===4){
  // Aquarium with slate gravel, eelgrass and two schools of fish.
  bevel(2,2,64,30,'#407780');bevel(4,4,60,26,'#124052')
  for(let y=6;y<27;y++)r(6,y,56,1,['#276378','#226077','#20566a','#164f62'][Math.floor((y-6)/6)])
  for(let n=0;n<44;n++)r(6+n*17%54,23+n*7%5,2,1,['#647f77','#416268','#9e9278'][n%3])
  for(const x of [10,14,18,49,55,57])for(let j=0;j<9+x%7;j++)r(x+Math.round(2*Math.sin(j*.5)),25-j,2,1,j%3?'#499a79':'#7ab885')
  for(const [x,y,col] of [[21,12,'#ffab4c'],[37,19,'#ff7747'],[42,10,'#dfdf96']]){
   r(x-2,y-1,6,3,col);r(x-4,y-1,2,3,col);r(x+2,y,1,1,ink);r(x,y-1,1,3,'#ffedc0')
  }
  for(let n=0;n<6;n++)r(29+n%3,8+n*2,1,1,'#9cdee4')
  r(6,5,55,1,'#9de7ec');r(12,2,44,1,'#64c6d5')
 }else if(id===5){
  // Green baize and six recessed pockets.
  bevel(2,2,84,46,'#80482b');bevel(5,5,78,40,'#194c39');r(8,8,72,33,'#276249')
  for(const x of [6,44,81])for(const y of [6,43])disc(x,y,3,ink)
  for(let x=14;x<80;x+=10)r(x,3,1,1,gold)
  r(24,8,1,33,'#aed5aa55')
  for(const [x,y,col] of [[28,25,'#eee6ce'],[54,24,'#e6af36'],[59,21,'#972c32'],[59,27,ink],[64,18,'#dca171'],[64,24,'#485698'],[64,30,'#cb4235']]){
   disc(x,y+1,2,'#112b29');disc(x,y,2,col);r(x-1,y-1,1,1,'#ffffffbb')
  }
  for(let n=0;n<53;n++)r(12+n,37-Math.floor(n/7),1,1,n<16?'#744125':'#e0bd89')
 }else if(id===6){
  bevel(1,1,40,58,'#692838');bevel(4,3,34,12,'#161b29');bevel(5,16,32,37,'#293245')
  for(let n=0;n<6;n++){const x=10+4*n;r(x,6,3,5,'#f97442');r(x+1,7,1,3,ink)}
  for(const [x,y] of [[14,24],[26,24],[20,33]]){
   disc(x,y,5,ink);disc(x,y,4,'#e7ad59');disc(x,y,3,'#b33249');r(x-1,y-2,2,1,'#ffd9b0')
  }
  for(let n=0;n<9;n++)for(const sign of [-1,1])r(20+sign*(n+2),48-(n>>1),2,2,'#ffeca1')
  for(let n=0;n<8;n++)r(7,19+4*n,2,2,n%2?'#d6517e':'#63e7df')
  r(33,18,1,32,'#c6d7dd');disc(31,41,2,'#d2e2e2');r(10,54,21,2,gold)
 }else if(id===7){
  bevel(2,2,40,40,'#854c2c');bevel(4,4,36,36,gold)
  for(let x=0;x<8;x++)for(let y=0;y<8;y++){
   const u=6+4*x,v=6+4*y
   r(u,v,4,4,(x+y)%2?'#82583b':'#dfbd8b')
   if(y===0||y===7||y===1&&x%2||y===6&&x%2===0||x===3&&y===3||x===5&&y===4){
    r(u,v+2,3,2,'#24171388');r(u+1,v,2,3,y<4?ink:'#fff2cf');r(u,v+2,3,1,y<4?'#373035':'#e5dbb6')
   }
  }
 }else if(id===8){
  bevel(1,1,78,35,'#352422');bevel(4,3,72,14,'#59342a')
  for(let y=6;y<15;y+=3)r(8,y,64,1,'#865533')
  r(5,17,70,1,gold);r(6,20,68,13,ink)
  for(let n=0;n<22;n++){
   const x=7+n*3
   r(x,21,2,10,'#e5dab9');r(x,31,2,1,'#978469')
   if(![2,6].includes(n%7))r(x+1,20,2,7,ink)
  }
  for(const x of [30,40]){r(x,5,9,10,'#e1ce99');for(let y=7;y<14;y+=2)r(x+1,y,6,1,'#866d56')}
 }else if(id===9){
  bevel(1,1,52,32,'#394638')
  for(let y=5;y<29;y+=5)r(4,y,46,2,'#263329')
  for(const x of [6,42]){bevel(x,1,6,32,'#81512f');r(x+1,21,4,6,gold);r(x+2,22,2,3,ink)}
  bevel(18,8,18,12,'#17241e');r(25,9,4,9,'#c9c8a6');r(22,12,10,3,'#c9c8a6')
  bevel(20,26,14,5,'#95876a');r(23,28,8,2,ink)
 }else if(id===10){
  bevel(1,38,42,13,'#69422c');bevel(5,35,34,6,'#92663a')
  r(10,42,24,6,gold);r(12,44,20,2,ink)
  g.drawImage(waveMedal(50),2,0)
 }else if(id===11||id===12||id===13){
  bevel(2,2,w-4,h-4,id===12?'#434951':'#895337')
  r(4,4,w-8,h-11,gold);bevel(5,5,w-10,h-13,id===11?'#193b40':id===12?'#161e24':'#331f25')
  for(let i=7;i<w-6;i+=4)for(let j=7;j<h-9;j+=4)r(i,j,1,1,'#b5bac835')
  if(id===11){
   for(let x=3;x<94;x+=15){r(x,7,1,24,'#a6edff4d');r(x+3,6,9,1,'#8ce4e4');r(x+5,29,6,2,gold)}
  }else if(id===12){
   for(const x of [26,67]){r(x,10,3,17,'#65432a');r(x,24,5,3,gold)}
   r(39,32,22,4,gold);r(43,33,14,2,oak)
  }else{
   bevel(63,7,24,23,'#cfb693');r(74,8,1,19,oak)
   for(let j=12;j<26;j+=3)r(66,j,6,1,'#79533b')
  }
  for(const x of [4,w-7])for(const y of [4,h-7])r(x,y,3,3,gold)
 }else if(id===14){
  bevel(4,3,22,29,'#6c7778');bevel(6,9,18,19,ink)
  disc(15,18,7,'#b1c5be');disc(15,18,6,'#502d21');r(9,10,12,3,'#647575')
  r(7,5,3,2,'#8aea84');r(13,5,8,1,ink)
  for(const y of [10,24]){r(38,y-2,5,4,'#e3d8bc');disc(35,y,6,ink);disc(35,y,5,'#eee6cf');disc(35,y,4,'#422518');r(33,y-3,3,1,gold)}
 }else if(id===15){
  bevel(5,4,50,31,'#3c5149')
  for(let i=8;i<53;i+=5)r(i,6,1,24,'#8abea82d')
  for(let i=0;i<3;i++){r(11,10+i*8,37,2,'#a1a6a3');bevel(8,8+i*8,12,6,'#7d4a35')}
  bevel(58,4,13,20,'#967744');r(60,11,9,6,'#fff2cd')
  for(let x=59;x<70;x+=4)r(x,27,3,7,gold)
 }else if(id===16||id===18){
  g.clearRect(0,0,w,h)
  if(id===16){for(const [d,col] of [[12,ink],[11,'#976235'],[10,gold],[8,'#f9d992'],[6,'#f7ebc3'],[2,oak]])disc(13,13,d,col)}
  else{
   bevel(2,2,50,32,'#904437');bevel(7,7,40,21,'#552c28')
   for(let x=5;x<50;x+=4)r(x,30,2,1,gold)
   r(21,16,13,3,'#d8cab0');for(const x of [21,33])for(const y of [15,19])disc(x,y,2,'#e8dbbd')
  }
 }else if(id===17){
  bevel(3,2,62,33,'#434949');bevel(5,4,46,27,ink)
  ;['#adc5bc','#c7af63','#489897','#509359','#944d72','#983d34','#404479'].forEach((col,i)=>r(7+i*6,7,6,20,col))
  for(let j=8;j<28;j+=2)r(7,j,42,1,'#0a151954')
  for(const y of [10,20]){disc(57,y,4,ink);disc(57,y,3,'#93928d');r(56,y-2,1,3,ink)}
  for(let x=53;x<63;x+=2)r(x,25,1,5,ink)
 }
 return decorArt[id]=k
}
function footprint(q){
 const f=furnishings[q.id],w=q.turn%2?f.h:f.w,h=q.turn%2?f.w:f.h
 return {x:q.x-w/2,y:q.y-h/2,w,h,low:true}
}
function paintPiece(g,q){
 g.save();g.translate(q.x,q.y);g.rotate((q.turn||0)*Math.PI/2)
 const k=decorSprite(q.id)
 g.fillStyle='#06090985';g.fillRect(3-k.width/2,4-k.height/2,k.width,k.height)
 g.drawImage(k,-k.width/2,-k.height/2)
 exhibitContents(g,q)
 const light=q.id===16&&q.tint?(q.tint===1?"#beeaff80":null):furnishings[q.id].light
 if(light){
  g.globalCompositeOperation='lighter'
  g.drawImage(roomPool(light),-84,-84)
 }
 g.restore()
}
function drawDecor(g,x,y,skip=-1,cx=0,cy=0,zoom=0){
 g.save();g.translate(x,y)
 ;(outpost().decor||[]).forEach((q,j)=>{
  if(j===skip||q.x==null)return
  if(zoom&&(Math.abs(q.x+x-cx)>480/zoom+90||Math.abs(q.y+y-cy)>270/zoom+90))return
  paintPiece(g,q)
 })
 g.restore()
}
let homeArtLevel=-1
function ensureHomeArt(){
 homeCollection()
 const level=(outpost().renovation||0)*4+(profile.introRaids??3)
 if(baseArt&&level===homeArtLevel)return
 baseWindows.length=baseRects.length=0
 baseArt=paintBase();homeArtLevel=level;displayDirty=true
}
function rebuildHomeGrid(){
 const furniture=(outpost().decor||[]).filter(q=>q.x!=null).map(footprint)
 const grid=rasterMap(SW,SH,[...furniture,...baseRects].sort((a,b)=>!!b.low-!!a.low))
 maps.safehouse={OX:-BX,OY:-BY,X:SW,Y:SH,...grid}
 if(inBase()){solids=grid.solids;pads=grid.pads}
}
function paintRestoration(g){
 const level=outpost().renovation||0,rand=seeded(712)
 const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
 // Deterministic damage ensures a repair actually removes the same marks.
 for(const f of baseRects){
  if(!f.low||f.w<26||f.h<20||f.x>1430||f.x<550&&f.y>580&&f.y<696)continue
  const {x,y,w,h}=f
  if(level<2){
   for(let i=0;i<12;i++){
    const u=x+4+rand()*(w-13),v=y+4+rand()*(h-10)
    r(u,v,6,2,'#130e0caf');r(u,v+2,4,1,'#d89c645e')
   }
   if(level===0){
    const u=x+5+rand()*(w-19),v=y+5+rand()*(h-14)
    for(let i=0;i<11;i++){
     const dy=Math.round(rand()*2+i*.32)
     r(u+i,v+dy,2,2,'#100e10cc');r(u+i,v+dy+2,1,1,'#e8b6797a')
    }
   }
   else{r(x+4,y+4,15,5,'#837962');r(x+5,y+5,12,1,'#bdb29a')}
  }else if(level===3){
   for(const u of [x+2,x+w-7]){r(u,y+2,5,3,'#7d522b');r(u,y+2,5,1,'#e5ba76')}
  }
 }
 if(level<2){
  for(let i=0;i<88;i++){
   const x=781+rand()*193,y=818+rand()*170
   r(x,y,2+Math.floor(rand()*6),1,'#e4b89135')
  }
  for(const [x,y] of [[810,928],[900,816],[868,970],[962,894]]){
   for(let n=0;n<22;n++){
    const depth=Math.round(Math.sin(n/7)*6+rand()*3)
    r(x+n,y-depth,1,depth+2,'#32231bdd')
    r(x+n,y-depth,1,2,'#be95756b')
    if(level&&n%3===0)r(x+n,y-depth-2,1,depth+6,'#cfb693')
   }
  }
 }
 for(const [i,y] of [826,859,892].entries()){
  if(level<2){
   const start=[3,12,7][i]
   for(let k=0;k<17;k++){
    const u=691+start+k*.64,v=y-4+k
    const width=2+Math.floor(rand()*5)
    r(u,v,width,2,'#211414');r(u+1,v,width-1,1,rand()<.55?'#af8857':'#5d4737')
    if(level&&k%3===0)r(u-2,v,width+4,1,'#d2c4a2')
   }
   if(!level&&i===1){r(686,854,21,10,'#3f2824');for(let n=0;n<4;n++){r(687+n*5,855,2,8,'#ac8b63');r(688+n*5,855,1,7,'#e4cba0')}}
  }else{
   r(689,y-6,25,29,'#1b191a');r(690,y-5,23,26,level===3?'#884338':'#446462')
   r(691,y-4,21,2,'#fff1cb42');r(711,y,2,18,'#16141b66')
   for(const v of [y+2,y+13])for(const u of [696,705])r(u,v,2,2,'#23151a88')
  }
 }
 if(level===3)for(const [x,y,w] of [[708,576,88],[904,708,74],[1036,910,88],[1044,402,76],[1198,526,80],[480,438,92]]){
  r(x,y,w,6,'#172224');r(x+3,y+1,w-6,2,'#ffefbd')
  const l=g.createRadialGradient(x+w/2,y,0,x+w/2,y,95);l.addColorStop(0,'#ffca6a48');l.addColorStop(1,'#ffca6a00');r(x-55,y-95,w+110,190,l)
 }
}
function paintHomeFloors(g){
 const level=outpost().renovation||0,R=seeded(9731)
 for(const [x,y,w,h] of [[280,440,370,460],[670,200,500,480],[670,710,340,366],[1030,710,280,330],[1190,290,380,215],[1190,530,575,155],[1330,700,430,314]]){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
  if(level<2){
   g.fillStyle=level?'#342f2824':'#1516194a';g.fillRect(x,y,w,h)
   for(let i=0;i<55;i++){
    let u=x+Math.floor(R()*w),v=y+Math.floor(R()*h)
    g.fillStyle='#1e171438';g.beginPath();g.ellipse(u,v,6+R()*19,4+R()*8,R()*3,0,Math.PI*2);g.fill()
    if(i%4)continue
    for(let k=0;k<26;k++){v+=Math.floor(R()*5)-2;g.fillStyle='#130f118f';g.fillRect(u+k,v,2,2);g.fillStyle='#cfaf7944';g.fillRect(u+k,v+2,1,1)}
    if(level){g.fillStyle='#776451';g.fillRect(u-2,v-7,32,14);g.fillStyle='#362d24';g.fillRect(u,v,28,1)}
   }
  }else{
   g.fillStyle=level===3?'#ebbc7021':'#dfd8ac10';g.fillRect(x,y,w,h)
   if(level===3){g.strokeStyle='#d2a46394';g.lineWidth=2;g.strokeRect(x+5,y+5,w-10,h-10)}
  }
  g.restore()
 }
}

function renovateHome(level){
 const s=outpost(),stage=homeStages[level+1]
 if(!inBase()||!stage||(s.renovation||0)!==level||s.parts<stage.cost)return
 s.parts-=stage.cost;s.renovation=level+1
 ensureHomeArt();rebuildHomeGrid();saveProfile();playFX('rack',.5);homeEditor()
}
// Flood the player-clear floor on an 8-unit grid only when committing a placement.
// Compare against the same layout without the moving item, ignoring its footprint.
function homeReach(rects){
 const w=Math.ceil(SW/8),h=Math.ceil(SH/8),cells=new Uint8Array(w*h)
 for(const r of rects){
  const x0=Math.ceil((r.x-10)/8),x1=Math.ceil((r.x+r.w+10)/8)
  for(let y=Math.ceil((r.y-10)/8);y<(r.y+r.h+10)/8;y++)cells.fill(1,y*w+x0,y*w+x1)
 }
 const queue=[109*w+106]
 cells[queue[0]]=2
 for(let n=0;n<queue.length;n++){
  const i=queue[n]
  for(const k of [i-1,i+1,i-w,i+w])if(cells[k]===0){cells[k]=2;queue.push(k)}
 }
 return cells
}
function placementIssue(q,index,commit=false){
 const a=footprint(q),other=(outpost().decor||[]).filter((v,i)=>i!==index&&v.x!=null).map(footprint)
 const touches=(r,d)=>a.x<r.x+r.w+d&&a.x+a.w>r.x-d&&a.y<r.y+r.h+d&&a.y+a.h>r.y-d
 if(q.x<270||q.y<190||q.x>1780||q.y>1090||!maps.safehouse)return 'Outside safehouse'
 if(touches(vanBay,20)||q.x>1420&&q.y>520)return 'Keep the van and firing lanes clear'
 if([...baseRects,...other].some(r=>touches(r,4)))return 'Overlaps a wall or furniture'
 if([[660,645],[1180,470],[1180,645],[760,590],[580,544],[985,385],[1085,590],[760,700],[1100,700],[1020,805],[1098,905],[1248,905],[1320,612],[796,1090]].some(([x,y])=>touches({x,y,w:0,h:0},38)))return 'Keep doorways clear'
 if(baseSpots.some(v=>touches({x:v.x-BX-(v.span||0),y:v.y-BY,w:2*(v.span||0),h:0},26)))return 'Keep station access clear'
 if([[845,875],[p.x-BX,p.y-BY]].some(([x,y])=>touches({x,y,w:0,h:0},20)))return 'Keep player space clear'
 if(commit){
  const rects=[...baseRects,...other],before=homeReach(rects),after=homeReach([...rects,a])
  for(let i=0;i<before.length;i++)if(before[i]===2&&after[i]===0)return 'Blocks a walking route'
 }
 return ''
}
function homeEditor(index=-1,turn=null){
 if(!inBase())return
 if(displayDirty)refreshFacilityDisplays()
 const s=outpost(),level=s.renovation||0,next=homeStages[level+1],list=s.decor||[],piece=list[index]
 const angle=turn??piece?.turn??0
 const rows=list.map((q,i)=>`<button class="${index===i?'on':''}" onclick="homeEditor(${i})"><img src="${staticIcon(decorSprite(q.id))}"><span>${furnishings[q.id].name}<small>${q.x==null?'Stored':'Placed · Move'}</small></span></button>`).join('')
 hubFrame('Safehouse','Restoration',`<div class="homePlan"><aside><small>CONDITION 0${level+1} / 04</small><b>${homeStages[level].name}</b>
 <p>${next?.note||homeStages[level].note}</p>${next?`<button class="restore" ${s.parts<next.cost?'disabled':''} onclick="renovateHome(${level})">Upgrade · ${s.parts} / ${next.cost} salvage</button>`:''}
 <small>FURNITURE &nbsp; / &nbsp; ${list.length}</small>${rows||'<p>Search containers in Blackwater or Westbridge. Extract with rare furnishings to place them here.</p>'}</aside>
 <div class="floorPlan"><canvas width="1560" height="944"></canvas><div><span>${piece?'Click clear floor to place':'Choose a piece to arrange it'}</span>${piece?`<button onclick="homeEditor(${index},${(angle+1)%4})">Rotate ↻</button><button id="storeDecor" ${piece.x==null?'disabled':''}>Store</button>`:''}</div></div></div>`,tabBtn(false,'Collection','livingDesk()')+tabBtn(false,'Build','livingDesk(1)')+tabBtn(false,'Upgrades','facilityPage(4)')+tabBtn(false,'Storage','stashPage()'))
 const canvas=layer.querySelector('.floorPlan canvas'),g=canvas.getContext('2d'),msg=layer.querySelector('.floorPlan span')
 g.translate(-244,-168);g.imageSmoothingEnabled=false
 const inside=new Path2D()
 SH_OUTER.forEach(([x,y],i)=>i?inside.lineTo(x,y):inside.moveTo(x,y));inside.closePath()
 function render(q){
  g.drawImage(baseArt,0,0)
  if(displayLayer)g.drawImage(displayLayer,250,190)
  g.drawImage(vanRoof,vanBay.x,vanBay.y)
  drawDecor(g,0,0,q?index:-1)
  g.fillStyle='#ffe29a';g.fillRect(p.x-BX-6,p.y-BY-6,12,12)
  if(!q)return
  const a=footprint(q),issue=insideCheck(q)
  paintPiece(g,q);g.strokeStyle=issue?'#ff695d':'#70ffd1';g.lineWidth=4;g.strokeRect(a.x-2,a.y-2,a.w+4,a.h+4)
  msg.textContent=issue||'Click to place'
 }
 function insideCheck(q,commit=false){
  return g.isPointInPath(inside,q.x-244,q.y-168)?placementIssue(q,index,commit):'Outside safehouse'
 }
 render()
 if(!piece)return
 function target(e){
  const rect=canvas.getBoundingClientRect()
  return {...piece,turn:angle,x:4*Math.round((244+(e.clientX-rect.left)*canvas.width/rect.width)/4),y:4*Math.round((168+(e.clientY-rect.top)*canvas.height/rect.height)/4)}
 }
 function update(q){
  list[index]=q;if(!installed(1)&&!installed(19))roomSounds.afterhours?.pause();rebuildHomeGrid();saveProfile();playFX('rack',.36);homeEditor(index)
 }
 canvas.onpointermove=e=>render(target(e))
 canvas.onpointerleave=()=>{render();msg.textContent='Click clear floor to place'}
 canvas.onclick=e=>{
  const q=target(e),issue=insideCheck(q,true)
  if(issue){msg.textContent=issue;return}
  update(q)
 }
 layer.querySelector('#storeDecor').onclick=()=>update({id:piece.id,tint:piece.tint})
}
