function spectating(){return !!lab?.f6&&worldRunning()}
function view(){return spectating()?spectate.zoom:p.zoom||1}
// Distant rooftops continue behind the solid perimeter at full zoom.
const skyline=(()=>{
 let tile=document.createElement('canvas');tile.width=640;tile.height=448
 let g=tile.getContext('2d')
 g.fillStyle='#111825';g.fillRect(0,0,640,448)
 for(let i=0;i<6;i++){
 let x=i%3*212+4,y=Math.floor(i/3)*222+4
 g.fillStyle=['#202a37','#1e2834','#252e3a'][i%3];g.fillRect(x,y,206,215)
 for(let j=0;j<204;j+=17){g.fillStyle='#10182565';g.fillRect(x+j,y,2,215)}
 for(let j=0;j<6;j++){g.fillStyle=(j+i*3)%5?'#111a28':'#926744';g.fillRect(x+j*32+11,y+209,18,4)}
 for(let j=0;j<=i%3;j++){
 let u=x+21+44*j,v=y+30+i*16
 g.fillStyle='#111a25';g.fillRect(u,v,39,40);g.fillStyle='#333e48';g.fillRect(u+2,v+2,34,34)
 g.fillStyle='#18222d';g.beginPath();g.arc(u+19,v+19,13,0,pi*2);g.fill()
 for(let k=0;k<23;k+=4){g.fillStyle='#384252';g.fillRect(u+8+k,v+8,1,22)}
 }
 }
 return c.createPattern(tile,'repeat')
})()
function tide(t){
 if(p.y<1810)return
 let reach=Math.ceil(view()*500)
 if(p.y+reach>3250)box(p.x-reach,3250,2*reach,720,'#081c2c')
 c.save()
 c.beginPath()
 for(let path of [sea,...decks]){
 path.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
 }
 c.clip('evenodd')
 for(let x=Math.floor((p.x-reach)/42)*42;x<p.x+reach;x+=42){
 for(let j=0;j<44;j++){
 let k=Math.sin(j*39+x*7),u=x+18*k+6*Math.sin(t*.7+j),v=2410+21*j+11*k+3*Math.sin(t*1.5+x*.06)
 if(v>p.y+reach*.61||v<p.y-reach*.61)continue
 let w=10+7*Math.cos(x+t+j)
 box(u,v,w,2,'#539ca33d');box(u+2,v+3,w+3,2,'#04152170')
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

function canSearch(t){return t.kind!=='works'&&t.kind!=='drum'&&!t.playing&&!t.launch&&!t.looted}
// Detailed prop art. Each street prop is painted once into a small cached sprite
// (per kind, size, colour and state) and blitted every frame.
