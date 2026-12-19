// Rebuild both exterior surveys in disposable game sessions with Playwright and Chrome.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const airport of process.argv.includes('--city')?[false]:[false,true]){
   const page=await browser.newPage()
   page.on('pageerror',e=>console.error(e.message))
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined'&&typeof deploy==='function')
   const data=await page.evaluate(airport=>{
    if(airport)buildWestbridge()
    else useMap('city')
    const canvas=document.createElement('canvas')
    canvas.width=X/10;canvas.height=Y/10
    const g=canvas.getContext('2d')
    g.imageSmoothingQuality='high'
    g.drawImage(floor,0,0,canvas.width,canvas.height)
    const random=seeded(1307),W=canvas.width,H=canvas.height
    const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
    const line=(x,y,u,v,col,width=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=col;g.lineWidth=width;g.stroke()}
    function pathOf(pts){
     const path=new Path2D()
     pts.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y))
     path.closePath();return path
    }
    function fill(path,col){g.fillStyle=col;g.fill(path)}
    function rim(path,col,w){g.strokeStyle=col;g.lineWidth=w;g.stroke(path)}
    function disk(x,y,r,col){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
    function car(x,y){
     rect(x+1,y+2,6,11,'#091114aa');rect(x,y,5,10,random()<.5?'#777e7d':'#454d54')
     rect(x,y+2,5,6,'#16212c');rect(x+1,y+4,3,3,'#848884')
    }
    if(airport){
     // Extend the approach road west into the long-stay lots.
     rect(0,0,444,154,'#28322e')
     for(let i=0;i<3200;i++)rect(random()*442,random()*153,3,2,'#111e2150')
     for(let x=12;x<435;x+=106){
      rect(x,7,98,129,'#333b40')
      for(let y of [10,76,117])for(let j=0;j<11;j++){
       rect(x+4+j*8,y,1,14,'#747974')
       if(random()<.58)car(x+6+j*8,y+2)
      }
      for(let y of [29,96])for(let j=0;j<6;j++)disk(x+7+j*16,y,4+random()*3,'#142521')
     }
     rect(0,37,445,34,'#19232b')
     for(let y of [38,69])rect(0,y,445,1,'#808580')
     for(let x=0;x<444;x+=15)rect(x,54,8,1,'#a6a289')
     for(let x of [44,231,405])for(let y=41;y<69;y+=4)rect(x,y,10,2,'#818789')
     // Airfield centre lines and stand lead-ins. Empty bays remain empty.
     for(let x of westStands.map(x=>x/10)){
      line(x,544,x,390,'#ac904c',2)
      for(let y=390;y<415;y+=8)rect(x-10,y,20,1,'#bfa85d')
      for(let u of [-54,54]){
       rect(x+u,374,1,30,'#998349')
       for(let v=0;v<23;v+=5)line(x+u,375+v,x+u+8,383+v,'#978552')
      }
      for(let s of [-1,1]){
       g.beginPath();g.moveTo(x,500);g.quadraticCurveTo(x,544,x+s*47,544)
       g.strokeStyle='#9b8547';g.stroke()
      }
     }
     for(let x=20;x<W;x+=24)for(let y of [531,557])rect(x,y,3,2,'#aacbd0')
     for(let x=385;x<1050;x+=84){
      rect(x,358,16,7,'#111821');rect(x+1,358,11,5,'#848b88');rect(x+13,358,3,5,'#adb4ac')
      for(let j=0;j<3;j++)rect(x-8-j*6,359,5,4,'#737e83')
     }
    }
    function plant(x,y){
     rect(x+2,y+3,15,9,'#10172399');rect(x,y,15,9,'#bec1b8')
     rect(x+1,y+1,13,7,'#787f81')
     for(let u of [4,11]){disk(x+u,y+4,3,'#242f34');disk(x+u,y+4,1,'#939b98')}
    }
    function skylight(x,y,w,h){
     rect(x-2,y-2,w+4,h+5,'#23313a');rect(x,y,w,h,'#395a67')
     rect(x,y,w,2,'#96b5bb');rect(x,y+h/2,w,1,'#9eb2b4')
     for(let u=1;u<w;u+=7)rect(x+u,y,1,h,'#91a4a4')
    }
    function terminalRoof(b,path,x,y,w,h){
     // Low service roofs sit below the two long-span passenger halls.
     g.save();g.clip(path)
     rect(x,y,w+1,h+1,'#424b50')
     for(let j=0;j<h;j+=12)rect(x,y+j,w,1,'#19272d66')
     for(let i=0;i<w;i+=26)rect(x+i,y,1,h,'#24333866')
     for(let i=0;i<w*h/12;i++)rect(x+random()*w,y+random()*h,random()*3,1,random()<.5?'#10192335':'#cbd4cb18')
     if(b.name==='Rotunda'||b.name==='ATC'){
      const r=b.name==='ATC'?17:68,cx=x+w/2,cy=y+h/2
      for(let i=0;i<12;i++){
       let a=i*Math.PI/6
       const pt=t=>[cx+Math.cos(t)*r*1.7,cy+Math.sin(t)*r*1.7]
       fill(pathOf([[cx,cy],pt(a),pt(a+Math.PI/6)]),['#475159','#414950','#38444b','#434e56','#53606a','#5e6a72','#65717a','#66737b','#727e84','#626e76','#56646c','#50585e'][i])
       line(cx,cy,...pt(a),'#24323a',1.5)
      }
      disk(cx+2,cy+4,r*.63,'#1a252e')
      disk(cx,cy,r*.62,'#859199')
      disk(cx,cy,r*.56,'#30444d')
      for(let i=-3;i<=3;i++){
       const u=i*r*.14,v=Math.sqrt((r*.54)**2-u*u)
       line(cx+u,cy-v,cx+u,cy+v,'#73858b',1.4)
       line(cx-v,cy+u,cx+v,cy+u,'#536674')
      }
      disk(cx,cy,r*.23,'#78868b')
     }else if(b.name==='Satellite link'){
      for(let i=0;i<90;i+=7)line(x+i,y+110-i*1.24,x+i+21,y+127-i*1.24,'#89999d',2)
     }else if(/Bridge|Vacant|Dock/.test(b.name)){
      for(let i=0;i<Math.max(w,h);i+=4)rect(x+(w>h?i:0),y+(h>w?i:0),w>h?1:w,h>w?1:h,'#909da088')
     }
     g.restore();rim(path,'#798489',1.4)
    }
    function longSpan(x,y,w,h){
     // Arched standing-seam canopy. The sunward shoulder catches more light.
     rect(x+4,y+6,w,h,'#0b1119a0')
     for(let i=0;i<h;i++){
      const v=i/h,k=Math.round(60+56*Math.sin(Math.PI*(v+.12))-23*v)
      rect(x,y+i,w,1,'rgb('+k+','+(k+9)+','+(k+13)+')')
     }
     for(let i=3;i<w;i+=5)rect(x+i,y,1,h,'#17283544')
     for(let i=0;i<w;i+=48){
      rect(x+i,y,2,h,'#222d33aa');rect(x+i+2,y,1,h,'#d8e0da66')
     }
     rect(x,y,w,2,'#a3afb1');rect(x,y+h-3,w,3,'#1d282f')
     for(let i=12;i<w-40;i+=96)skylight(x+i,y+h*.38,Math.min(w-i-8,70),h>70?14:8)
    }
    function serviceDeck(x,y,w,h){
     rect(x+4,y+5,w,h,'#111b2399');rect(x,y,w,h,'#28343b')
     rect(x+2,y+2,w-4,h-4,'#505b60')
     for(let i=0;i<w;i+=17)rect(x+i,y,1,h,'#26353c66')
     rect(x+8,y+20,w-16,5,'#263237');rect(x+8,y+20,w-16,2,'#929b99')
     for(let i=7;i<w-16;i+=21){
      rect(x+i+5,y+12,4,10,'#78817e');plant(x+i,y+5)
     }
     if(h>38)for(let i=6;i<w-21;i+=25){
      rect(x+i+2,y+30,20,11,'#192329');rect(x+i,y+28,20,10,'#858f8e')
      for(let u=2;u<19;u+=3)rect(x+i+u,y+29,1,8,'#445158')
     }
    }
    function roof(b){
     if(/^(777|C-17)/.test(b.name))return
     const x=(b.x+OX)/10,y=(b.y+OY)/10,w=b.w/10,h=b.h/10
     let pts=b.shape?.length?b.shape.map(([a,d])=>[x+a/10,y+d/10]):[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
     if(b.name==='Rotunda')pts=[[95,420],[126,389],[234,389],[265,420],[265,498],[234,529],[126,529],[95,498]]
     const path=pathOf(pts)
     g.save();g.translate(4,6);fill(path,'#040b12a0');g.restore()
     rim(path,'#101b22',3)
     if(airport)return terminalRoof(b,path,x,y,w,h)
     const pitched=(b.residential||w<31)
     const tone=['#656e74','#7b746c','#555f66']
     fill(path,tone[Math.floor(random()*3)])
     g.save();g.clip(path)
     if(pitched){
      fill(pathOf([[x,y],[x+w/2,y+7],[x+w,y],[x+w,y+h],[x+w/2,y+h-7],[x,y+h]]),'#00000020')
      rect(x+w/2,y,w/2,h,'#07101b54');rect(x+w/2,y,1,h,'#c0b5a5')
      rect(x+4,y+5,4,5,'#3a3d40')
     }
     for(let u=0;u<w;u+=4){
      rect(x+u,y,1,h,'#17222e44');rect(x+u+1,y,1,h,'#fffcee24')
     }
     for(let v=0;v<h;v+=15)rect(x,y+v,w,1,'#19283240')
     for(let i=0;i<w*h/48;i++)rect(x+random()*w,y+random()*h,2,1,'#20232a33')
     if(!pitched&&w>33&&h>25){
      for(let u=7;u<w-20;u+=62){
       plant(x+u,y+6)
       if(h>55)plant(x+u,y+h-17)
       if(h>42)skylight(x+u,y+h/2-5,Math.min(43,w-u-4),10)
      }
     }
     g.restore()
     fill(path,'#101721bd')
     rim(path,'#0c1118',2)
     rim(path,'#41484e',.8)
    }
    for(const b of blocks)roof(b)
    if(airport){
     // Roof spans cross interior partitions. Keep the cargo wing flat.
     longSpan(481,81,261,79)
     longSpan(481,161,328,72)
     longSpan(356,273,678,73)
     longSpan(356,230,76,43)
     serviceDeck(501,237,93,30);serviceDeck(718,237,79,30)
     serviceDeck(834,121,86,46);serviceDeck(944,192,30,55)
     for(let i=0;i<4;i++)longSpan(835,177+i*20,86,17)
     for(let x of [625,642,659,676])rect(x,234,10,37,'#26373e')
    }
    if(airport)for(const {x,y,d,gate} of westPlanes){
     g.save();g.translate(x/10,y/10);g.scale(d,d)
     const body=pathOf(westOutline.map(([u,v])=>[u/10,v/10]))
     const military=gate==='A4'
     rim(body,'#19232b',2);fill(body,military?'#59644d':'#abb5b7')
     g.save();g.clip(body)
     for(let i=-20;i<20;i++){
      rect(i,-1,1,113,'rgba(15,25,33,'+Math.pow(Math.abs(i+4)/26,2)*.72+')')
      if(i%5===0)for(let v=21;v<93;v+=12)rect(i,v,5,1,'#212f391c')
     }
     for(let s of [-1,1]){
      for(let i=19;i<94;i+=4)rect(s*17,i,2,2,'#1a2b35')
      line(0,7,s*11,11,'#172631',4)
     }
     // Taper the rear fairing into the tail and pick out the dorsal fin.
     for(let s of [-1,1]){
      fill(pathOf([[s*20,81],[s*20,111],[s*6,111]]),'#313e48')
      line(s*12,89,s*5,109,military?'#47503c':'#798997',2)
      rect(s*14,15,2,6,'#536068')
     }
     fill(pathOf([[-3,91],[3,91],[2,111],[-2,111]]),military?'#373f31':'#41586c')
     rect(-1,95,1,15,'#c3cac2')
     g.restore();g.restore()
    }
    for(const e of airport?westExits:cityExits){
     const x=Math.round((e.x+OX)/10),y=Math.round((e.y+OY)/10)
     const label='W'+e.wave+'  '+e.name.split(' ·')[0].toUpperCase()
     g.font='25px "Jersey 10"';g.textAlign='center'
     const width=Math.ceil(g.measureText(label).width)+12
     const tx=Math.max(width/2+2,Math.min(x-(e.id==='truck'?19:0),W-width/2-2)),ty=y<40?y+34:y-17
     rect(tx-width/2,ty-20,width,26,'#030b10ed');g.fillStyle='#fff';g.fillText(label,tx,ty)
     rect(x-9,y-9,18,18,'#030910');rect(x-6,y-6,12,12,'#fff');rect(x-3,y-3,6,6,'#24323b')
    }
    return canvas.toDataURL()
   },airport)
   fs.writeFileSync(path.resolve(__dirname,airport?'../westbridge/preview.png':'../img/blackwater.png'),Buffer.from(data.split(',')[1],'base64'))
   await page.close()
  }
 }finally{await browser.close()}
})()
