let wallOfferStation=null
function take(i,cost,material='cash',rolled=false){
 if((!rolled&&rarity(i)===rarities[4])||p[material]<cost||p[slotOf(i)]===i||material==='scrap')return
 if(rolled&&rarities.indexOf(rarity(i))>=2)p.dry=0
 if(!rolled&&wallOfferStation){wallOfferStation.used=true;wallOfferStation=null}
 p[material]-=cost
 leaveWeapon(slotOf(i))
 installWeapon(i,cap(i),packs[i]);play();say(guns[i][0]+' equipped')
}
const head=title=>`<section><div class=k>${mapName==='sunburn'?'SUNBURN':mapName==='westbridge'?'WESTBRIDGE':'BLACKWATER'} &nbsp; / &nbsp; $ ${p.cash} &nbsp; / &nbsp; ⚙ ${p.scrap}</div><h2>${title}</h2>`
const closeStation='<button class=go onclick="play()">Leave &nbsp; [E]</button></section>'
function offer(i,rolled,price){
 let [name,cost,,,d,n]=guns[i],desc=gunDesc(i);if(price!=null)cost=price
 screen('offer',head(name)+`<div class=k>${badge(i)} &nbsp; / &nbsp; ${rolled?'NIGHT CRATE / PAID':'WALL WEAPON / $ '+cost}</div><p>${desc}<br>${power(i).toFixed(1)}${n>1?' × '+n:''} DMG · ${cap(i)} MAG · ${(1/delay(i)).toFixed(1)} shots/sec</p><p>${swapText(i)}<br>${rolled?'Leaving forfeits this roll.':'Upgrades stay with the weapon for this raid.'}</p><div class=row><button ${!rolled&&(p[slotOf(i)]===i||p.cash<cost)?'disabled':''} onclick="take(${i},${rolled?0:cost},'cash',${!!rolled})">${rolled?'Take weapon':p[slotOf(i)]===i?'Already owned':'Buy · $ '+cost}</button><button onclick="play()">Leave</button></div></section>`)
}
let currentCase
function moveCase(q,initial=false){
 if(mapName==='westbridge')return westCrate(q,initial)
 let pool=supplySites.filter(a=>!shelter(a)&&a.y<1970&&clearBoxSpot(a)&&!loot.some(b=>dist(b,a)<135)&&!caches.some(b=>dist(b,a)<150)&&stations.every(b=>b.type!=='crate'||dist(a,b)>620)&&(initial||dist(a,p)>760))
 if(!pool.length)pool=supplySites.filter(a=>clearBoxSpot(a)&&dist(p,a)>650&&loot.every(b=>dist(b,a)>130)&&caches.every(b=>dist(b,a)>125))
 if(!pool.length)return false
 // Prefer one case per stretch of the city. Retain the relocation rules when a district is crowded.
 flow()
 let reachable=pool.filter(site=>nodes.some(n=>Number.isFinite(n.cost)&&Math.abs(n.x-site.x)<300&&Math.abs(n.y-site.y)<300&&line(site,n)&&clearRoute(site,n)))
 if(!reachable.length)return false
 let local=reachable.filter(site=>clamp(Math.floor(site.x/1850),0,5)===q.i)
 pool=local.length?local:reachable
 let spot=pool[Math.floor(rnd(pool.length))]
 q.x=spot.x;q.y=spot.y
 return true
}
// Paint at menu resolution once. In the world, scale the same lid down onto a shallow base.
const caseTiles=new Map()
function fieldTile(night,variant=0){
 let key=Number(night)*10+variant
 if(caseTiles.has(key))return caseTiles.get(key)
 let tile=document.createElement('canvas');tile.width=288;tile.height=156
 let g=tile.getContext('2d'),seed=3241+key*369
 function rand(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
 function r(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function panel(x,y,w,h,bevel,col){
 g.fillStyle=col;g.beginPath()
 for(let [u,v] of [[bevel,0],[w-bevel,0],[w,bevel],[w,h-bevel],[w-bevel,h],[bevel,h],[0,h-bevel],[0,bevel]])g.lineTo(x+u,y+v)
 g.closePath();g.fill()
 }
 function finish(y,h,...list){let a=g.createLinearGradient(0,y,0,y+h);list.forEach((tone,i)=>a.addColorStop(i/(list.length-1),tone));return a}
 function bolt(x,y){
 for(let [radius,col] of [[4,'#10141b'],[3,'#93968c'],[1.8,'#384044']]){
 g.fillStyle=col;g.beginPath();g.arc(x,y,radius,0,2*pi);g.fill()
 }
 r(x-2,y-3,3,1,'#e2dcc9')
 }
 function textAt(str,x,y,size,col){pixText(g,str,x,y,size,col)}
 let edge=night?'#7d8594':'#acaf84',base=night?'#242936':'#454c36'
 let nickel=finish(119,32,'#ccd0c8','#737c81','#333d45','#8d9291','#37393b')
 panel(0,3,288,153,13,'#0b0e12')
 panel(3,0,282,144,10,edge)
 panel(5,4,278,139,9,finish(4,140,...(night?['#4d5364','#363947','#252835']:['#7b8259','#636b48','#4e583e'])))
 panel(13,13,262,116,7,'#12181f')
 panel(16,16,256,111,6,base)
 panel(18,19,252,106,5,finish(18,106,...(night?['#303645','#515566','#333844']:['#4b5538','#797e55','#515b3f'])))
 for(let x of [23,238]){
 r(x,2,27,14,'#101219');r(x+2,2,23,9,'#5c6363');r(x+2,2,23,2,'#acae9e')
 for(let i=4;i<25;i+=6)r(x+i,3,2,8,'#333939')
 }
 for(let x of [8,256])for(let y of [18,89]){
 panel(x,y,24,36,3,'#111921');r(x+2,y+2,20,31,base);r(x+2,y+2,20,2,edge)
 bolt(x+12,y+11);bolt(x+12,y+24)
 }
 if(night){
 for(let x of [39,66,202,229]){
 panel(x,10,21,122,5,'#171c25')
 panel(x+2,9,16,118,4,finish(9,118,'#969ba3','#454b59','#434857','#2a2f3e','#5d6370'))
 r(x+3,15,2,106,'#969cab66');r(x+15,16,2,103,'#121822ad')
 }
 panel(93,24,102,88,5,'#222531');panel(96,27,96,82,4,'#50515e')
 r(98,29,92,78,'#333342');r(98,29,92,9,'#827398')
 g.fillStyle='#d3ceb9';g.beginPath();g.arc(122,63,16,0,pi*2);g.fill()
 g.fillStyle='#333342';g.beginPath();g.arc(129,57,15,0,pi*2);g.fill()
 textAt('N°',147,55,11,'#c2bfb3');textAt('07',144,78,26,'#cac8bb')
 textAt('NIGHT',108,100,15,'#e3e0ca')
 for(let j=0;j<15;j++)r(160+j*1.65,88,rand()+.45,10,'#b9b9a9')
 }else{
 for(let y of [27,101]){panel(42,y,204,12,5,'#42492e');r(48,y+10,188,2,'#949a70')}
 for(let x of [49,216]){
 r(x-2,0,26,144,'#161b1d9a');r(x,0,20,144,'#4a4936');r(x+2,0,16,142,'#898064')
 for(let j=3;j<142;j+=3)r(x+2,j,16,1,'#393c2e70')
 for(let j=0;j<2;j++)r(x+3+j*13,1,1,140,'#ead4a180')
 }
 r(94,46,100,35,'#353d2b');r(95,79,99,2,'#a2a77e')
 for(let x of [91,179]){r(x,51,18,23,'#202922');r(x+2,53,14,18,'#767c61');bolt(x+9,62)}
 panel(104,54,80,20,3,'#191f1b');r(106,54,76,13,'#6e7754');r(107,54,74,3,'#afb18a')
 textAt('AMMUNITION',82,99,17,'#e0cd84')
 textAt('LOT 04 / B',96,125,11,'#d2be7d')
 r(183,110,22,15,'#c1b997');r(186,114,15,2,'#494c40');r(186,119,10,2,'#66634e')
 }
 r(12,134,264,5,'#13181e');r(14,133,260,1,edge)
 for(let x of [42,212]){
 panel(x,116,34,37,4,'#11161b')
 panel(x+3,117,28,32,3,nickel)
 r(x+6,123,22,10,'#262927');r(x+8,125,18,4,'#a4a69b');r(x+6,138,22,3,'#1d2228')
 }
 if(night){
 r(106,126,77,25,'#171c24');r(113,130,62,15,'#080f17')
 r(116,131,56,4,'#575b65');r(123,139,42,3,'#292e3a')
 r(193,124,12,9,'#0e1420');r(195,126,8,4,'#c69ff1')
 }
 g.globalCompositeOperation='source-atop'
 for(let i=0;i<2700;i++){
 let x=rand()*288,y=rand()*156
 r(x,y,1+rand()*2,1+rand()*1.3,rand()<.5?'#0e121e31':'#dfdab71f')
 }
 for(let i=0;i<125;i++){
 let x=rand()*288,y=i%3?rand()*156:(rand()<.5?3:132)+rand()*5
 r(x,y,1+rand()*7,rand()*2,rand()<.45?'#bcb49e94':'#1f20226e')
 }
 caseTiles.set(key,tile);return tile
}
function fieldCase(night,open=0,variant=0){
 let w=night?50:42,h=night?28:25
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.translate(-w/2,-h/2)
 box(2,4,w,h,'#06091177');box(0,2,w,h,'#10131a')
 box(1,3,w-2,h-2,night?'#3c404c':'#52583f')
 if(open){
 box(2,3,w-4,h-4,'#131813');box(3,4,w-6,h-6,'#25292a')
 for(let j=7;j<w-4;j+=8)box(j,5,2,h-8,'#141719')
 box(4,h-4,w-8,1,'#666451')
 }
 c.drawImage(fieldTile(night,variant),0,-open*h*.42,w,h*(1-open*.63))
 c.restore()
}
function caseArt(){return fieldTile(true).toDataURL()}





























// Menu and loot pictures use the same drawing as the gun in your hands, enlarged.
// Menus show the same pixelated side profile as the workbench and inventory.
function gunImg(i,fit=fixedFitting(i)){let r=benchIcon(i,p?.mods?.[i]||[],fit);return 'src="'+r.src+'" data-gun="'+r.key+'" style="image-rendering:pixelated;object-fit:contain"'}
setTimeout(()=>{for(let i=0;i<guns.length;i++)try{benchIcon(i,[])}catch(e){}},50)
function prizeArt(i,asTile=false){
 let a=document.createElement('canvas');a.width=256;a.height=120
 let g=a.getContext('2d'),old=ctx,l=gunLength(i),s=Math.min(5.6,232/(l+18))
 ctx=g;g.translate(128,60);g.scale(s,s);g.translate(-(l-16)/2,0)
 try{heldGunArt(i,l,gunTrim(i))}finally{ctx=old}
 return asTile?a:a.toDataURL()
}
function prizeArtOld(i,asTile=false){
 let a=document.createElement('canvas');a.width=64;a.height=30
 let g=a.getContext('2d'),col=rarity(i).color,low='#323345',mid='#686980',dark='#121623',light='#f7edc8'
 const r=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)}
 if(sidearm(i)){
 let j=i-firstSide,x=14-(j%3),w=29+(j%4)*3
 r(x,7,w,10,dark);r(x+1,8,w-2,6,mid);r(x+1,8,w-2,2,col)
 r(x+3,6,4,2,light);r(x+w-4,6,2,2,col);r(x+w-3,10,5,5,low)
 r(x+10,16,12,6,dark);r(x+12,16,8,4,mid);r(x+14,16,3,3,low)
 for(let k=0;k<4;k++){r(x+4-k,15+k*3,10,3,dark);r(x+5-k,15+k*3,7,2,j%2?'#9c6845':mid)}
 r(x,26,11,2,col)
 for(let k=0;k<3;k++)r(x+3+k*3,10,1,4,dark)
 if(j%2){r(x+10,10,12,7,low);r(x+12,11,9,3,col)}
 if(j>=4){r(x+9,4,13,4,dark);r(x+10,4,11,2,col);r(x+w-10,14,9,4,col)}
 if(j>=6)for(let k=0;k<3;k++)r(x+w-12+k*3,10,2,3,light)
 return asTile?a:a.toDataURL()
 }
 const long=[2,7,8].includes(i),tech=[3,4,6,9,10,11,12].includes(i)
 let start=i===1?11:4,end=long?61:i===1?51:58
 r(start,12,17,6,dark);r(start,13,15,3,mid);r(start,12,3,9,low)
 r(18,10,24,9,dark);r(18,11,24,5,col);r(20,12,9,3,low);r(30,12,6,2,light)
 r(39,12,end-39,4,dark);r(40,12,end-40,1,mid);r(end-4,11,4,6,low)
 r(20,18,5,4,mid);r(18,21,6,4,low)
 if(i!==2&&i!==8){r(30,18,6,7,low);r(31,18,2,6,col)}
 if([3,5,8,9,12].includes(i)){r(23,8,11,3,dark);r(19,5,19,4,mid);r(19,5,16,1,col);r(35,4,4,6,col)}
 if(i===7||i===10){r(26,16,13,10,dark);r(28,17,9,8,mid);r(30,18,5,5,col)}
 if(i===2){r(37,15,21,3,mid);r(36,16,12,4,'#966843');r(7,12,11,5,'#a57750')}
 if(tech){
 r(38,9,13,10,low);r(39,10,11,7,col)
 for(let j=0;j<3;j++)r(40+j*4,11,2,5,dark)
 if(i===4||i===11){r(33,7,18,14,mid);r(35,9,14,10,dark);r(37,10,10,8,col);r(40,11,4,6,light)}
 if(i===6||i===10)for(let j=0;j<3;j++)r(50,9+j*4,10,2,col)
 if(i===12){r(15,11,35,2,light);r(53,9,3,11,col)}
 }
 return asTile?a:a.toDataURL()
}
const prizes={}
function ticket(i){
 let r=rarity(i)
 return '<div class="ticket" style="--tone:'+r.color+'"><small>'+r.name+'</small><img '+gunImg(i)+'><span>'+guns[i][0]+'</span></div>'
}
function nightPanel(content){
 return '<section class="night"><div class="nr">' + (mapName==='sunburn'?'SUNBURN':mapName==='westbridge'?'WESTBRIDGE':'BLACKWATER') + ' &nbsp; // &nbsp; AFTER HOURS <span>$ '+p.cash+'</span></div><h2>Night Crate</h2>'+content+'</section>'
}
function crate(q){
 if(!q||q.type!=='crate'||!stations.includes(q))return
 currentCase=q
 let odds=rarities.map((r,i)=>'<div style="--tone:'+r.color+'"><strong>'+caseOdds()[i]+'%</strong>'+r.name+'</div>').join('')
 screen('crate',nightPanel('<div class="caseStage"><img src="'+caseArt()+'"></div><div class="odds">'+odds+'</div><p>Odds improve with each roll. Taking a rare or better resets the odds. Each roll moves the crate.</p><button class=spin '+(p.cash<175?'disabled':'')+' onclick="roll()">Open · $175</button> <button onclick="play()">Leave [E]</button>'))
}
function roll(){
 let before={...currentCase}
 if(mode!=='crate'||!currentCase||p.cash<175||!moveCase(currentCase))return
 unseal(before,'night');currentCase=null;p.cash-=175
 let winner=crateWeapon(),pick=30,deck=[],last=-1
 for(let j=0;j<35;j++){
 let i=winner
 if(j!==pick){
 do{i=1+Math.floor(rnd(signatureStart-1))}while(i===last||Math.abs(j-pick)<3&&i===winner)
 }
 deck.push(ticket(i));last=i
 }
 screen('rolling',nightPanel('<div class="reel"><div class="crateLift"><img src="'+caseArt()+'"></div><div class="belt">'+deck.join('')+'</div></div><div class="receipt"><button>Skip [Space]</button></div>'))
 let belt=layer.querySelector('.belt'),slip=layer.querySelector('.receipt'),start=performance.now(),finish=pick+.5,prev=-1
 const reel=layer.querySelector('.reel')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 playFX('iron',.22,null,.88)
 if(!reduced){playFX('latch',.28,null,.91,.13);playFX('tumble',.34,null,.84,.31)}
 slip.querySelector("button").onclick=()=>spin(start+4500)
 function spin(now){
 if(mode!=='rolling'||!belt.isConnected)return
 let t=reduced?1:clamp((now-start-440)/3420,0,1),x=2.5+(finish-2.5)*(1-Math.pow(1-t,3.25))
 belt.style.transform='translateX('+(-x*100/deck.length)+'%)'
 if(Math.floor(x)!==prev){
  if(prev>=0&&t<1)playFX('snap',.09+.12*t,null,1.25-.45*t)
  prev=Math.floor(x)
 }
 if(t<1){requestAnimationFrame(spin);return}
 const w=guns[winner],tier=rarities.indexOf(rarity(winner))
 reel.classList.add('stopped')
 reel.style.setProperty('--reward',rarity(winner).color)
 // Reuse the winning card's decoded weapon art. No second draw on skip.
 const art=belt.children[pick].querySelector('img')
 reel.innerHTML='<div class="prize"><strong>'+rarity(winner).name+'</strong><b>'+w[0]+'</b></div>'
 const prize=reel.firstChild
 prize.insertBefore(art,prize.lastChild)
 if(!reduced){
  for(let k=0;k<12+tier*6;k++){
   const spark=document.createElement('i'),a=k*2.4
   spark.style.cssText='--x:'+Math.cos(a)*(13+k%19)+'cqw;--y:'+Math.sin(a)*(4+k%9)+'cqw;animation-delay:'+k%5*22+'ms'
   prize.append(spark)
  }
  vibration(.25+.1*tier,70)
 }
 playFX('tumble',.36,null,.82)
 playFX('iron',.25,null,.84,.04)
 playFX('ltrifle_magin',.18,null,.96,.14)
 if(tier>=2)playFX('brass',.18,null,1.16,.29)
 slip.innerHTML='<p><strong>'+power(winner).toFixed(1)+(w[5]>1?' × '+w[5]:'')+' DMG &nbsp; · &nbsp; '+cap(winner)+' MAG &nbsp; · &nbsp; '+(1/delay(winner)).toFixed(1)+' shots/sec</strong><br>'+gunDesc(winner)+' · '+swapText(winner)+'</p><button class=spin onclick="take('+winner+',0, &quot;cash&quot;,true)">Take weapon</button> <button onclick="play()">Leave [E]</button>'
 mode='offer'
 }
 spin(start)
}

const items=[
 ['Grenade',145,'Burst damage in a small area.','#cfce87'],
 ['Smoke grenade',95,'Confuses nearby infected for 7 seconds.','#adccda'],
 ['Energy drink',80,'Move 30% faster for 10 seconds.','#f0c24a'],
 ['Pipe bomb',950,'Lures infected for 5 seconds, then blasts the crowd.','#ff8765']]
let deployed=[],blasts=[]
