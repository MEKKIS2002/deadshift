function wearStage(g){
 return clamp(Math.floor(20*(1-(g.wood?g.leaf:g.h)/gateMax(g))+.00001),0,20)
}
function gateState(g){if(!g.h)return 0
 if(g.wood||g.cell||g.steel||g.auto)return 1+wearStage(g)
 return 32+wearStage(g)+32*siegeBoards(g).mask+1024*siegeTier(g)}
function timber(g){
 if(!g.wood&&!g.cell&&!g.steel&&!g.auto&&g.h)return siegeTimber(g,wearStage(g))
 let stage=wearStage(g),key=stage+(g.wood?0:g.reinforced?24:48)
 if(g.timber?.key===key)return g.timber
 let d=stage/20,flip=Math.sin(g.x*13+g.y*7)>0?1:-1,j=1.6*Math.sin(g.x+g.y*5)
 let cuts=[],solid=[],edges=[]
 function cut(x,r){
 if(r>.3)cuts.push([x*flip,r])
 }
 if(g.wood){
 if(stage>=3)cut(-16+j,1.8+(d-.15)*8)
 if(stage>=7)cut(26+j,2+(d-.35)*9)
 if(stage>=11)cut(6,1.8+(d-.55)*8)
 if(stage>=15)cut(-34,2+(d-.75)*10)
 }else{
 let w=g.reinforced?2.4:3.9
 cut(-26+j,w+d*4.4);cut(-3,w+d*5.4);cut(24-j,w+d*4)
 if(stage>=8)cut(11,1.5+(d-.4)*4)
 if(stage>=13)cut(-37,1.5+(d-.65)*5)
 }
 cuts.sort((a,b)=>a[0]-b[0])
 let start=-48
 for(let [x,r] of cuts){
 if(x-r>start+3)solid.push([start,x-r])
 start=Math.max(start,x+r)
 }
 solid.push([start,48])
 for(let [a,b] of solid){if(a>-48)edges.push([a,1]);if(b<48)edges.push([b,-1])}
 return g.timber={key,solid,edges,d}
}
function slits(g){return (g.steel||g.cell)?[[-48,48]]:timber(g).solid}
function opening(g,u){
 let prev=-48
 for(let [a,b] of slits(g)){
 if(u>=a&&u<=b)return 0
 if(u<a)return Math.min(a-u,u-prev)
 prev=b
 }
 return Math.max(0,Math.min(u-prev,48-u))
}
function openSlit(g,u){return opening(g,u)>0}
// Work in local leaf space so fractures stay attached as the door swings.
function wornWood(g,leaf,paint,len=47){
 let {solid,edges,d}=timber(g)
 let local=x=>leaf?47-x*leaf:x
 // The upper rails and straps still carry the remaining boards.
 let left=leaf?0:-46,right=leaf?len:46
 if(edges.length){
 let top=leaf?-4.5:-6
 poly([[left,top],[right,top+.8],[right,top+2.2],[left,top+1.7]],'#241d1c')
 stroke(left,top+.4,right,top+1.2,.85,g.reinforced?'#829397':'#946f50')
 if(!leaf){
 stroke(-44,5,44,3,1.6,'#31241c')
 stroke(-44,4.5,44,2.5,.7,g.reinforced?'#a4aba9':'#ad8762')
 }
 }
 c.save();c.beginPath()
 for(let [a,b] of solid){
 let l=local(a),r=local(b)
 c.rect(Math.min(l,r),-12,Math.abs(l-r),24)
 }
 c.clip();paint()
 let isMetal=!g.cell&&(g.metal||mapName==='westbridge')
 for(let [x,dir] of edges){
 if(leaf&&len<60&&leaf*x<0)continue
 c.save();c.translate(local(x),0);c.scale(leaf?-leaf*dir:dir,1)
 let h=leaf?4:6
 for(let i=-h;i<h;i+=2){
 let w=.55+(1+Math.sin(x*8+i*23))*(.45+d*1.35)
 poly([[0,i],[w+1,i+.38],[0,i+2]],isMetal?'#1b2329':'#281b17')
 poly([[0,i],[w,i+.4],[0,i+1]],isMetal?(i%4?'#8d9aa4':'#56646e'):(i%4?'#c19362':'#916341'))
 }
 c.restore()
 }
 for(let i=0;i<Math.ceil(d*10);i++){
 let x=local(-40+((i*31+Math.abs(g.x+g.y))%80)),s=i%2?1:-1
 if(leaf&&(x<0||x>len))continue
 let w=3+d*(5+i%4),y=s*4
 poly([[x,y],[x+2,y*.32],[x+w,y*.12],[x+3,y*.53],[x+1,y]],isMetal?'#192128':'#231817')
 stroke(x+2,y*.57,x+w,y*.18,.56,isMetal?'#98a6b0':'#cd9763')
 }
 c.restore()
 // Torn fibres stay shallow near the sight line.
 for(let [x,dir] of edges){
 if(leaf&&len<60&&leaf*x<0)continue
 let u=local(x),s=leaf?leaf*dir:-dir
 for(let j of [-1,1]){
 let v=j*(leaf?3:4),reach=(.7+d*2.4)*(1+.6*Math.sin(x*27+j*4))
 poly([[u-s,v-j*1.6],[u+s*reach,v+j*.35],[u-s,v+j]],isMetal?(j<0?'#7c8a94':'#3e4b54'):(j<0?'#ad7850':'#593820'))
 }
 }
}
const splinters=[]
function woodHit(g,m,previous){
 let broken=!g.h,stage=wearStage(g),chunk=previous!==stage
 if(dist(g,p)>620*view()||(!broken&&!chunk&&g.thud>0))return
 let span=g.span||48,[ma,mb]=gateLocal(g,m.x,m.y),hit=clamp(mb,-span+5,span-5)
 let [tx,ty,nx,ny]=gateAxis(g),side=Math.sign(-ma)||1
 let count=broken?32:chunk?9:2
 for(let i=0;i<count;i++){
 let u=broken?rnd(span*2)-span:hit+rnd(8)-4
 let along=rnd(128)-64,across=side*(rnd(1)<.7?1:-1)*(38+rnd(136))
 let large=broken||chunk&&i<3,pt=gateStep(g,0,u)
 splinters.push({x:pt.x,y:pt.y,vx:tx*along+nx*across,vy:ty*along+ny*across,
 a:rnd(pi),spin:rnd(28)-14,z:32+rnd(86),len:large?4+rnd(broken?12:6):1+rnd(3),w:large?1+rnd(1.5):.7,
 tint:g.reinforced?['#8a999d','#5d666b','#acb8b8','#414c52'][i%4]:['#815033','#bb895b','#966641','#d1a46c'][i%4],start:time,life:1.1+rnd(1.4)})
 }
 if(splinters.length>180)splinters.splice(0,splinters.length-180)
}
function drawSplinters(){
 for(let q of splinters){
 let t=time-q.start,k=(1-Math.exp(-t*5))*.2,x=q.x+q.vx*k,y=q.y+q.vy*k
 let air=q.z/240,b=t-air,h=t<air?t*(q.z-240*t):Math.max(0,b*(q.z*.32-240*b))
 c.globalAlpha=clamp((q.life-t)*2,0,1)
 if(h>1)oval(x,y,q.len*.55,1.5,'#07090880',q.a)
 rot(x,y-h,q.a+q.spin*Math.min(t,air*1.32),()=>{
 let l=q.len,w=q.w
 poly([[-l,0],[l*.6,-w],[l,w*.33],[-l*.4,w]],q.tint,'#20191a',.55)
 stroke(-l,0,l*.6,-w,.65,q.glass?'#e0fcff':'#d5ac7a')
 })
 }
 c.globalAlpha=1
}

