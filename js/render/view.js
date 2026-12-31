function spectating(){return !!lab?.f6&&worldRunning()}
function view(){return spectating()?spectate.zoom:p.zoom||1}
// Distant rooftops continue behind the solid perimeter at full zoom.
const skyline=(()=>{
 let tile=document.createElement('canvas');tile.width=640;tile.height=448
 let g=tile.getContext('2d')
 g.fillStyle='#0e151f';g.fillRect(0,0,640,448)
 for(let i=0;i<6;i++){
 let x=i%3*212+4,y=Math.floor(i/3)*222+4
 g.fillStyle=['#1c2530','#1e2732','#222a35'][i%3];g.fillRect(x,y,206,215)
 for(let j=0;j<204;j+=22){g.fillStyle='#0b121c58';g.fillRect(x+j,y,2,215)}
 for(let j=0;j<6;j++){g.fillStyle=(j+i*3)%5?'#101926':'#7b5638';g.fillRect(x+j*32+11,y+209,16,4)}
 for(let j=0;j<=i%3;j++){
 let u=x+21+44*j,v=y+30+i*16
 g.fillStyle='#101824';g.fillRect(u,v,39,40);g.fillStyle='#2f3a44';g.fillRect(u+2,v+2,34,34)
 g.fillStyle='#17202b';g.beginPath();g.arc(u+19,v+19,13,0,pi*2);g.fill()
 for(let k=0;k<23;k+=4){g.fillStyle='#34404d';g.fillRect(u+8+k,v+8,1,22)}
 }
 }
 return c.createPattern(tile,'repeat')
})()
function riverCurrent(t,reach){
 const channels=[
  [2034,2306,[[-2560,-1471],[-1279,-548],[-356,314],[506,1084],[1276,1674],[1866,2020]],bridges],
  [8211,8397,[[-2560,-2098],[-1974,-1188],[-1052,-531],[-373,-101],[36,858],[1042,1855],[2025,2347],[2473,2494]],[-2036,-1120,-452,-32,950,1940,2410]]
 ]
 let yMin=p.y-reach*.62,yMax=p.y+reach*.62
 for(let [x0,x1,segs,spans] of channels){
  if(p.x+reach<x0||p.x-reach>x1)continue
  let vis=segs.filter(([a,b])=>b>=yMin&&a<=yMax)
  if(!vis.length)continue
  let w=x1-x0,mid=(x0+x1)/2
  c.save();c.lineCap='round';c.lineJoin='round'
  c.beginPath();for(let [a,b] of vis)c.rect(x0,a,w,b-a);c.clip()
  // Channel depth gradient: dark shadowed stone embankments framing a deeper teal-slate main current.
  let dg=c.createLinearGradient(x0,0,x1,0)
  dg.addColorStop(0,'#030b138c');dg.addColorStop(.14,'#0a212e2e');dg.addColorStop(.5,'#153f4b28');dg.addColorStop(.86,'#0a212e2e');dg.addColorStop(1,'#030b138c')
  box(x0,Math.max(-2560,yMin-10),w,yMax-yMin+20,dg)
  // Flowing undulating current ribbons (laminar center fastest, slower near banks).
  let lanes=Math.max(5,Math.floor(w/22))
  for(let lane=0;lane<lanes;lane++){
   let norm=(lane+.5)/lanes,lx=x0+8+norm*(w-16)
   let center=1-Math.abs(lx-mid)/(w*.5)
   let speed=13+center*18+Math.sin(lane*4.1)*2.5
   let cellH=52,start=Math.floor((yMin-cellH)/cellH)*cellH,end=yMax+cellH
   for(let cell=start;cell<=end;cell+=cellH){
    let phase=Math.sin(lane*19.7+cell*.063)
    let flow=((t*speed+lane*17+phase*24)%cellH+cellH)%cellH
    let vy=cell+flow,len=16+center*14+4*Math.cos(phase*3+t*.7)
    let xA=lx+Math.sin(vy*.028+t*1.1+lane)*3.2,xB=lx+Math.sin((vy+len*.5)*.028+t*1.1+lane)*3.2,xC=lx+Math.sin((vy+len)*.028+t*1.1+lane)*3.2
    c.beginPath();c.moveTo(xA+1.2,vy+1);c.lineTo(xB+1.2,vy+len*.5+1);c.lineTo(xC+1.2,vy+len+1)
    c.lineWidth=2.6;c.strokeStyle='#03111c55';c.stroke()
    c.beginPath();c.moveTo(xA,vy);c.lineTo(xB,vy+len*.5);c.lineTo(xC,vy+len)
    c.lineWidth=1.8;c.strokeStyle=center>.45?'#64b8be2e':'#4b939b22';c.stroke()
    // Bright thin crest glint inside stronger mid-stream filaments
    if(center>.35&&phase>-.2){
     c.beginPath();c.moveTo(xA,vy+len*.22);c.lineTo(xB,vy+len*.62)
     c.lineWidth=1;c.strokeStyle='#b4e9eb2b';c.stroke()
    }
   }
  }
  // Organic shimmering wavelets & drifting surface foam flecks curving across the current.
  let fScroll=((t*21)%46+46)%46
  let b0=Math.floor((yMin-46)/46)*46,b1=yMax+46
  for(let ky=b0;ky<=b1;ky+=46){
   for(let sub=0;sub<2;sub++){
    let seed=Math.sin(ky*.31+sub*11.7+x0*.17),seed2=Math.cos(ky*.19+sub*7.3)
    let ry=ky+((fScroll*(sub?1.18:.86)+sub*23)%46)
    let rx=x0+14+((seed*.5+.5)*(w-28)),sw=7+Math.abs(seed2)*10
    let driftX=Math.sin(t*1.1+ky*.12+sub)*3.5
    box(rx+driftX,ry,sw,1,'#96dde026');box(rx+driftX+1.5,ry+1.5,sw*.85,1,'#04132050')
   }
  }
  // Gentle shoreline lapping foam & slow counter-eddies hugging the stone walls.
  for(let edge of [x0+3,x1-5]){
   let e0=Math.floor((yMin-28)/28)*28,e1=yMax+28
   for(let ey=e0;ey<=e1;ey+=28){
    let s=Math.sin(ey*.23+t*1.4+(edge>mid?2:0))
    let yy=ey+((t*9)%28)
    box(edge+(edge>mid?-s:s)*.8,yy,2,6+s*2,'#7fc2c620')
   }
  }
  // Bridge shadow wakes & downstream turbulent chevrons where water exits beneath bridges.
  for(let by of spans){
   let wy=by+96
   if(wy<yMin-90||wy>yMax+20)continue
   for(let k=0;k<5;k++){
    let phase=((t*.55+k*.2)%1),dy=wy+phase*68,spread=phase*22,alpha=(1-phase)*.22
    let col=`rgba(148,214,218,${alpha.toFixed(3)})`
    c.strokeStyle=col;c.lineWidth=1.3
    c.beginPath();c.moveTo(x0+24,dy);c.lineTo(mid-spread,dy+8);c.moveTo(x1-24,dy);c.lineTo(mid+spread,dy+8);c.stroke()
   }
  }
  c.restore()
 }
}
function tide(t){
 let reach=Math.ceil(view()*500)
 riverCurrent(t,reach)
 if(p.y<1810)return
 if(p.y+reach>3250)box(p.x-reach,3250,2*reach,720,'#081c2c')
 c.save()
 c.beginPath()
 for(let path of [[[-3000,2640],...shore,[14600,2550],[14600,4800],[-3000,4800]],...decks]){
 path.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
 }
 c.clip('evenodd')
 // Expanding river-mouth outflow plumes where West River (x~2170) & East Canal (x~8304) enter the harbor bay.
 for(let [mx,mw] of [[2170,130],[8304,92]]){
  if(Math.abs(mx-p.x)>reach+140||p.y<2100)continue
  for(let k=0;k<6;k++){
   let f=((t*.42+k/6)%1),py=2410+f*210,fan=mw*.6+f*55
   c.strokeStyle=`rgba(126,204,210,${((1-f)*.2).toFixed(3)})`;c.lineWidth=1.6
   c.beginPath();c.moveTo(mx-fan*.7,py-6);c.quadraticCurveTo(mx,py+10,mx+fan*.7,py-6);c.stroke()
  }
 }
 for(let x=Math.floor((p.x-reach)/42)*42;x<p.x+reach;x+=42){
 for(let j=0;j<44;j++){
 let k=Math.sin(j*39+x*7),u=x+18*k+7*Math.sin(t*.85+j+x*.01),v=2410+21*j+11*k+3.5*Math.sin(t*1.4+x*.045)
 if(x>8140&&x<8470&&v<2740)v+=((t*14+j*9)%26)
 if(v>p.y+reach*.61||v<p.y-reach*.61)continue
 let w=12+8*Math.cos(x*.4+t*1.1+j)
 box(u,v,w,1.6,'#62b2b83a');box(u+2,v+2.5,w+2,1.6,'#04142068')
 }
 }
 for(let [x,y,col] of beacons){
 if(Math.abs(x-p.x)>reach)continue
 for(let j=0;j<32;j++){
 let w=4+9*(1+Math.sin(j*87+t*2)),u=9*Math.cos(j*13+t*2)+Math.sin(j*1.21+t)*j*.4
 c.globalAlpha=.42*(1-j/32)
 box(x+u-w*.5,y+8+4*j,w,2,col)
 }
 }
 c.restore()
}

function canSearch(t){return !t.broken&&t.kind!=='works'&&t.kind!=='seating'&&t.kind!=='drum'&&!t.playing&&!t.launch&&!t.looted}
// Detailed prop art. Each street prop is painted once into a small cached sprite
// (per kind, size, colour and state) and blitted every frame.
