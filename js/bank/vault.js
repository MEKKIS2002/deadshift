function stockBank(){
 const B=bank
 B.code=String(Math.floor(rnd(10000))).padStart(4,'0');B.codeOk=false;B.vaultOpen=false;B.official=null;B.thumbDropped=false;B.noteDropped=false
 B.nextSpawn=0;B.entered=false;B.cash=1500+Math.floor(rnd(1001));B.entry='';B.noteShown=-99;B.power=true
 for(let r of B.dark){let i=unlit.indexOf(r);if(i>=0)unlit.splice(i,1)}
 for(let g of [...B.gates,B.vault]){g.wood=false;g.leaf=0;g.h=1;g.changed=-1;g.cell=g.steel=true}
 let gen=B.gens[Math.floor(rnd(B.gens.length))]
 for(let f of B.gens){f.kind=f===gen?'generator':'dead';f.looted=f!==gen}
 B.gen=gen
 let note=B.cabs[Math.floor(rnd(B.cabs.length))]
 for(let f of B.cabs)f.hasNote=f===note
 p.bankNote=false;p.thumb=false
 // Plenty of trunks are already empty, most of all in the bank car park.
 for(let q of cars){let lot=q.x>10868&&q.x<11600&&q.y>-1480&&q.y<-400;q.empty=rnd(1)<(lot?.6:.25)}
}
function setBankPower(on){
 const B=bank;if(B.power===on)return
 B.power=on
 for(let r of B.dark){let i=unlit.indexOf(r);if(on&&i>=0)unlit.splice(i,1);if(!on&&i<0)unlit.push(r)}
 // With the mains down the security doors fail open, and stay open.
 if(!on)for(let g of B.gates)if(g.h){g.h=0;g.changed=time}
 lastShadow='';guide=streetGrid=null;lampRevision++
 playFX(on?'grid':'staticBurst',.75,B.gen,on?1:.66);playFX('iron',.45,B.gen,.55,.08)
 say(on?'Generator running':'Generator off')
}
function nearBank(pad=300){const B=bank;return p.x>B.x-pad&&p.x<B.x+B.w+pad&&p.y>B.y-pad&&p.y<B.y+B.h+pad}
function bankSites(){
 const B=bank
 return B.sites.map(([u,v])=>({x:B.x+u,y:B.y+v,street:true})).filter(q=>!blocked(q.x,q.y,10)&&dist(p,q)>225&&(!clearSight(q)||dist(p,q)>590*view())&&!z.some(m=>dist(m,q)<36))
}
function bankZombie(kind,site){
 let m=spawnOne(false,false,0,site);m.rise=0;m.precinctSpawn=m.bankSpawn=true;m.infoAt=time
 if(kind==='official'){
  Object.assign(m,{official:true,bankHome:true,h:480,damage:22,s:58,flank:false,stray:false})
  Object.assign(design(m),{artKey:1003,job:-1,shirt:'#1e2a3e',pants:'#151b28',skin:'#b3ab92',hair:'#8d8a82',hat:0,build:1.22,size:1.2,pace:.72,gait:0})
 }else if(kind==='guard'){
  Object.assign(m,{bankGuard:true,h:150,damage:20,s:84})
  Object.assign(design(m),{artKey:1004,job:-1,shirt:'#3d4350',pants:'#22262e',skin:'#a39a7f',hat:8,build:1.12,size:1.06})
 }else{
  Object.assign(m,{bankClerk:true,h:24,damage:8,s:68})
  Object.assign(design(m),{artKey:1005+(rnd(1)<.5?0:1),job:-1,shirt:rnd(1)<.5?'#c7c9cc':'#8fa2b6',pants:'#2b2f3a',hat:0,build:.9})
 }
 // Not aggressive on arrival: most stand still, about a third shuffle around the rooms.
 if(kind!=='official')Object.assign(m,{bankIdle:true,bankHome:true,wander:rnd(1)<.3,h0:m.h})
 return m
}
// Idle bank infected wake up only on real news of you: a sighting, a shot or a scream
// nearby, or being hurt. Until then they leave the stealth route open.
function bankIdleTick(m,d,dt){
 let a=m.party,woke=m.h<m.h0||m.alertUntil>time||m.mustReach||m.heardCry||a?.sighting||time-(a?.heardPlayer??-99)<4&&d<900
 if(woke){m.bankIdle=false;m.goal=null;m.rethink=0;return false}
 if(m.wander)return officialIdle(m,d,dt)
 m.searching=false;m.a+=Math.sin(time*.4+(m.lodSeed||m.x))*dt*.25
 return true
}
// The bank keeps its own, silent reinforcement cycle: weak clerks and the odd guard.
function bankTick(dt){
 const B=bank
 if(!wavePlan)return
 if(!B.official&&dist(p,{x:B.x+B.w/2,y:B.y+B.h/2})<2400){
  let sites=bankSites();if(!sites.length)sites=B.sites.map(([u,v])=>({x:B.x+u,y:B.y+v,street:true}))
  B.official=bankZombie('official',sites[Math.floor(rnd(sites.length))])
  for(let j=0;j<4;j++){let s=bankSites();if(s.length)bankZombie(rnd(1)<.2?'guard':'clerk',s[Math.floor(rnd(s.length))])}
 }
 if(lab.f5||!wave||!nearBank(300)||time<B.nextSpawn)return
 let alive=z.filter(m=>m.bankSpawn&&m.h>0&&!m.official).length,cap=B.vaultOpen?16:11
 let first=!B.entered;B.entered=true
 let n=Math.min(cap-alive,first?5:2+Math.floor(rnd(2)))
 let sites=bankSites().sort(()=>rnd(1)-.5)
 for(let j=0;j<n&&j<sites.length;j++)bankZombie(rnd(1)<(B.vaultOpen?.4:.2)?'guard':'clerk',sites[j])
 B.nextSpawn=time+(B.vaultOpen?5:8)+rnd(5)
}
// The official keeps to the bank unless he has actually seen you.
function officialIdle(m,d,dt){
 const B=bank
 if(!m.home||dist(m,m.home)<40||time>m.homeUntil){
  let s=B.sites[Math.floor(rnd(B.sites.length))],q={x:B.x+s[0]+rnd(50)-25,y:B.y+s[1]+rnd(50)-25}
  if(blocked(q.x,q.y,10))q={x:B.x+s[0],y:B.y+s[1]}
  m.home=q;m.homeUntil=time+12+rnd(12)
 }
 let to=routeTo(m,m.home)||m.home
 m.searching=true;m.a=Math.atan2(to.y-m.y,to.x-m.x);steer(m,to,dt,d)
 return true
}
function bankThumb(m){
 if(bank.thumbDropped)return
 bank.thumbDropped=true
 floorGuns.push({type:'thumb',x:m.x,y:m.y,angle:rnd(pi),w:20,h:14})
}
function bankGatePrompt(g){
 if(g.vault){
  if(bank.vaultOpen)return 'Vault open'
  if(!bank.codeOk)return 'Vault · Enter code'
  return p.thumb?'Vault · Press thumb to scanner':'Vault · Fingerprint required'
 }
 return 'Security door · Electric lock'
}
function bankGateUse(g){
 if(!g.vault){playFX('iron',.3,g,.7);say('Electrically locked');return}
 if(bank.vaultOpen)return
 if(!bank.codeOk)return keypad()
 if(!p.thumb){playFX('alarm',.35,g);say('Fingerprint required');return}
 bank.vaultOpen=true;g.h=0;g.changed=time;lastShadow='';guide=streetGrid=null;lampRevision++
 playFX('hinge',.95,g,.5);playFX('iron',.8,g,.45,.3);shake=Math.max(shake,4)
 bank.nextSpawn=time+2
 say('Vault open')
}
function keypad(){
 bank.entry=''
 let keysHtml=[1,2,3,4,5,6,7,8,9,'C',0,'OK'].map(k=>`<button style="font:bold 2.2cqw Consolas,monospace;padding:1cqw 0;background:#1b2529;color:#e9e4cf;border:1px solid #4d5d5c" onclick="keyIn('${k}')">${k}</button>`).join('')
 screen('keypad',`<section style="background:#0c1417;border:2px solid #3e4c4b;padding:2cqw 3cqw;box-shadow:0 0 4cqw #000"><div class=k>BLACKWATER SAVINGS · VAULT CONTROL</div><h2 style="margin:.6cqw 0 1.2cqw">Enter code</h2>
 <div id=kpd style="font:bold 4cqw Consolas,monospace;letter-spacing:1.4cqw;background:#071012;color:#7dffb0;padding:.8cqw 1.4cqw;margin-bottom:1.2cqw;border:1px solid #2b4a40">____</div>
 <div style="display:grid;grid-template-columns:repeat(3,7cqw);gap:.6cqw;justify-content:center">${keysHtml}</div>
 <button class=go style="margin-top:1.4cqw" onclick="play()">Leave &nbsp; [Esc]</button></section>`)
}
function keyIn(k){
 if(mode!=='keypad')return
 const B=bank,e=document.getElementById('kpd')
 if(k==='C')B.entry=''
 else if(k==='OK'){
  if(B.entry===B.code){B.codeOk=true;playFX('coin',.5);play();say(p.thumb?'Code accepted · Use the thumb':'Code accepted · Fingerprint required');return}
  B.entry='';playFX('alarm',.4);if(e){e.style.color='#ff6a55';e.textContent='DENY'};return
 }else if(k==='<')B.entry=B.entry.slice(0,-1)
 else if(B.entry.length<4){B.entry+=k;playFX('snap',.28)}
 if(e){e.style.color='#7dffb0';e.textContent=(B.entry+'____').slice(0,4)}
}
document.addEventListener('keydown',e=>{
 if(mode!=='keypad')return
 if(/^[0-9]$/.test(e.key))keyIn(e.key);else if(e.key==='Enter')keyIn('OK');else if(e.key==='Backspace')keyIn('<');else if(e.key==='Escape')play();else return
 e.preventDefault();e.stopImmediatePropagation()
},true)
function takeNote(q){let i=floorGuns.indexOf(q);if(i<0)return;floorGuns.splice(i,1);p.bankNote=true;bank.noteShown=time;playFX('snap',.32)}
function takeThumb(q){let i=floorGuns.indexOf(q);if(i<0)return;floorGuns.splice(i,1);p.thumb=true;playFX('flesh',.45);say("Bank official's thumb")}
function vaultLoot(q){
 p.vaultCrates=(p.vaultCrates||0)+1
 let f=q.target,keep=()=>{let d=drops.at(-1);if(d){d.life=1e9;d.since=1e9}}
 let gem=i=>floorGuns.push({...dropSpot(),...treasure(i)})
 // The whole vault holds $1500-2500 in cash, shared out between its containers.
 bank.cash??=1500+Math.floor(rnd(1001))
 let share={'Cash pallet':.3,'Gold bars':.15,'Coin sacks':.15,'Deposit boxes':.1}[f.name]||0
 let left=Math.round(bank.cash*share);while(left>0){let n=Math.min(left,90+Math.floor(rnd(60)));spill(q,'cash',n);keep();left-=n}
 if(f.name==='Gold bars'){gem(3);gem(3+Math.floor(rnd(2)))}
 else if(f.name==='Coin sacks')gem(Math.floor(rnd(3)))
 else if(f.name==='Deposit boxes')for(let j=0;j<3;j++)gem(Math.floor(Math.pow(rnd(1),1.4)*6))
 playFX('coin',.6,null,.8);playFX('coin',.5,null,1.1,.1)
}
// Handwritten digits, slightly different slant each, the same every time you look.
function handCode(x,y,size,code,alpha=1){
 c.save();c.globalAlpha*=alpha;c.fillStyle='#1d2a6a';c.textAlign='center'
 c.font=size+"px 'Segoe Print','Bradley Hand','Ink Free','Comic Sans MS',cursive"
 for(let i=0;i<code.length;i++){let k=Math.sin(i*12.9+code.charCodeAt(i))
  c.save();c.translate(x+(i-1.5)*size*.62,y+k*size*.08);c.rotate(k*.16);c.fillText(code[i],0,0);c.restore()}
 c.restore()
}
function stickyNote(x,y,s,a,alpha=1){
 c.save();c.globalAlpha=alpha;c.translate(x,y);c.rotate(a)
 box(-s/2+3,-s/2+4,s,s,'#00000055');box(-s/2,-s/2,s,s,'#f2dd63');box(-s/2,-s/2,s,s*.18,'#e4cc4f');box(-s/2,s/2-3,s,3,'#d8bf45')
 handCode(0,s*.18,s*.34,bank.code)
 c.restore()
}
function bankHUD(){
 if(!p.bankNote||bank.vaultOpen)return
 // Shown in the corner for 10 s after pickup; afterwards it lives in the inventory.
 let k=time-bank.noteShown
 if(k<10)stickyNote(60,112,72,-.06,Math.min(1,k*4,(10-k)*1.5))
}
function noteArt(q){rot(q.x,q.y,q.angle,()=>{box(-7,-6,15,15,'#00000066');box(-8,-8,16,16,'#f0da5e');box(-8,-8,16,3,'#dcc34a');for(let j=0;j<3;j++)box(-5,-2+j*4,9-j*2,1,'#28356f')})}
function thumbArt(q){rot(q.x,q.y,q.angle,()=>{oval(1,2,10,6,'#05080e88');oval(0,0,8,4.6,'#cdb4a0');oval(4,0,3.4,3.4,'#e1d0c2');box(5,-1.6,3,3.2,'#f2e7da');oval(-7,0,2.8,4,'#7d1420');dot(-8,0,1.8,'#c03a3a')})}
// Dynamic parts: the live generator, the loot still on the vault floor, the keypad and
// status lights, and red emergency lighting in the vault wing when the mains are off.
function bankDraw(t){
 const B=bank
 if(Math.abs(B.x+B.w/2-p.x)>B.w/2+1000||Math.abs(B.y+B.h/2-p.y)>B.h/2+600)return
 let g=B.gen
 if(g)faded(g,seenAlpha(g,24),()=>rot(g.x,g.y,0,()=>{
  if(B.power)c.translate(Math.sin(t*63)*.5,Math.cos(t*71)*.4)
  box(-29,-22,60,48,'#04080d99');box(-27,-20,54,40,'#1d2220');box(-25,-18,50,36,'#5f6c35');box(-25,-18,50,4,'#8d9a55')
  for(let k=0;k<6;k++)box(-21+k*7,-10,4,18,'#2b3219')
  box(14,-15,9,11,'#151a1c');dot(18,-10,2.4,B.power?(Math.sin(t*6)>0?'#7dff6a':'#2d6b28'):'#ff3b2f')
  box(-30,-6,6,10,'#2a2e30');dot(-27,-1,3,'#3a3f42');if(B.power)for(let j=0;j<3;j++)dot(-36-j*5-((t*20)%5),-2+Math.sin(t*3+j)*2,2+j,'#c9c9c522')
  label('GEN',-6,16,7,'#d8d4a6','center')
 }))
 for(let f of B.loot)if(!f.looted)faded(f,seenAlpha(f,20),()=>{
  let x=f.x-f.w/2,y=f.y-f.h/2
  if(f.name==='Cash pallet')for(let i=0;i<4;i++)for(let j=0;j<3;j++){box(x+4+i*14,y+4+j*12,12,9,'#3d6b3a');box(x+5+i*14,y+5+j*12,10,2,'#8cc07a');box(x+9+i*14,y+4+j*12,2,9,'#d7d2b0')}
  else if(f.name==='Gold bars')for(let i=0;i<4;i++)for(let j=0;j<3;j++){poly([[x+5+i*13,y+6+j*11],[x+15+i*13,y+6+j*11],[x+17+i*13,y+13+j*11],[x+3+i*13,y+13+j*11]],'#d9a83a','#6e4f15',1);box(x+7+i*13,y+7+j*11,6,1,'#fff1a8')}
  else if(f.name==='Coin sacks')for(let i=0;i<3;i++){dot(x+12+i*18,y+20,9,'#6b5236');dot(x+12+i*18,y+18,7,'#8d6c45');label('$',x+12+i*18,y+23,9,'#e6c766','center');for(let k=0;k<4;k++)dot(x+6+k*14,y+36,2.4,'#e0b84a')}
  else for(let i=0;i<4;i++)for(let j=0;j<4;j++){box(x+3+i*13,y+3+j*14,11,12,'#9a9c93');box(x+7+i*13,y+8+j*14,4,2,'#3a3d3e')}
 })
 // Keypad LED and the shutter status lamps.
 let kx=B.x+1207,ky=B.y+801
 dot(kx,ky-2,1.8,B.vaultOpen?'#6dff8a':B.codeOk?'#ffc84a':'#ff3b2f')
 for(let s of B.gates)rot(s.x,s.y,s.a,()=>{for(let e of [-1,1])dot(e*(s.span+4),-10,2,s.h?'#ff3b2f':'#6dff8a')})
 if(!B.power){
  c.save();c.globalCompositeOperation='lighter'
  let k=.5+.5*Math.sin(t*2.2)
  for(let [x,y,r] of [[1120,870,150],[1310,870,150]])glow(B.x+x,B.y+y,r,'#ff1e1430')
  glow(B.x+1120,B.y+760,24,'#ff2a1a'+Math.round(60+90*k).toString(16).padStart(2,'0'))
  glow(B.x+1310,B.y+760,24,'#ff2a1a'+Math.round(60+90*k).toString(16).padStart(2,'0'))
  c.restore()
 }
}
// Steel shutter and the round vault door, drawn in the doorway's frame.
function steelArt(g){
 if(g.vault){
  let f=clamp((time-g.changed)/1.6,0,1),open=g.h?0:f*f*(3-2*f)
  rot(44,0,open*pi/2,()=>{
   c.translate(-44,0)
   dot(0,2,47,'#05090d88');dot(0,0,46,'#1a1f23');dot(0,0,43,'#7b8186');dot(0,0,38,'#9aa0a3');dot(0,0,30,'#6c7277')
   for(let i=0;i<12;i++){let a=i*pi/6;dot(Math.cos(a)*40,Math.sin(a)*40,2.4,'#3a3f43')}
   for(let i=0;i<3;i++)rot(0,0,i*pi/3+(g.h?0:open*2),()=>{box(-24,-2,48,4,'#2b3035');box(-24,-1,48,1,'#c8ccc9')})
   dot(0,0,8,'#2b3035');dot(0,0,5,'#cfd3d0')
  })
  return
 }
 if(!g.h){for(let s of [-1,1])box(s*44-4,-9,8,18,'#2a3035');return}
 c.save()
 box(-48,-8,96,16,'#1b2024');box(-47,-6,94,12,'#5b646b')
 for(let k=-46;k<46;k+=6){box(k,-6,3,12,'#7c858c');box(k+3,-6,1,12,'#2c3237')}
 for(let k=-48;k<48;k+=12){box(k,-8,6,2,'#d2a73a');box(k+6,6,6,2,'#d2a73a')}
 c.restore()
}

