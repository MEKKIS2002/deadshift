function crewPortrait(i){
 if(teamImages[i])return teamImages[i]
 const art=document.createElement('canvas');art.width=128;art.height=64
 const g=art.getContext('2d'),ink='#080f16',shade='#18242b',metal='#455561',light='#92adb2',white='#dae3cf',amber='#f4b458',teal='#79efdd'
 function r(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function shape(col,...pts){
 // Scanline fill for crisp, unfiltered sprites.
 for(let y=0;y<64;y++){
 let xs=[]
 for(let a=0,b=pts.length-2;a<pts.length;b=a,a+=2){
 let v=pts[a+1],u=pts[b+1]
 if((y>=v)!==(y>=u))xs.push(Math.round(pts[a]+(y-v)*(pts[b]-pts[a])/(u-v)))
 }
 xs.sort((a,b)=>a-b)
 for(let n=0;n<xs.length;n+=2)r(xs[n],y,xs[n+1]-xs[n],1,col)
 }
 }
 for(let a=0;a<3;a++)r(23+a*7,56+a,81-a*14,4,'#070e1760')
 if(i===0){
 const tan='#cf905a',gold='#e6b579',rust='#995a38',warm='#b77447',snow='#fff5df',cream='#e8dbc2',grey='#b8afa2',low='#827773'
 // Far legs, hocks and white socks.
 for(const x of [42,67]){
  shape(ink,x-6,32,x+6,32,x+2,50,x+7,54,x+6,56,x-3,56,x-5,46)
  shape(low,x-4,34,x+4,34,x,50,x+5,54,x-2,54)
  shape(grey,x-3,44,x+1,42,x,51,x+4,53,x-2,53)
 }
 // Russet back, tucked waist, deep cream ruff.
 shape(ink,28,32,31,24,39,19,61,19,77,11,93,24,88,38,83,43,81,53,86,55,86,59,75,59,73,45,65,42,53,39,45,41,38,50,38,53,43,55,43,59,31,59,29,51,32,44)
 shape(rust,30,32,33,25,40,21,62,21,76,14,91,24,85,39,74,43,54,36,41,39,34,46)
 shape(tan,31,31,35,24,41,20,63,20,73,15,68,33,58,32,46,36,37,43,33,39)
 shape(gold,34,26,41,20,62,20,68,18,59,23,48,22,50,24,41,23)
 shape(cream,31,32,35,36,38,32,38,36,46,31,43,37,51,34,49,36,59,34,66,31,72,38,66,41,55,38,44,40,36,50,36,54,41,56,41,57,32,57,31,51,34,44)
 shape(grey,36,44,46,37,57,36,67,39,54,38,44,40,36,51)
 shape(snow,32,49,36,45,34,53,39,55,34,55,33,57)
 shape(warm,63,22,74,15,84,29,78,39,74,42,68,35)
 shape(cream,68,28,90,23,86,37,82,39,83,38,79,44,79,53,84,56,84,57,76,57,74,42,70,37,70,40)
 shape(snow,74,32,87,30,83,37,82,35,79,41,77,38,78,53,82,55,76,55,76,42)
 for(const x of [37,80]){r(x,56,1,2,grey);r(x+3,56,1,2,low)}
 // Fluffy plume curling back over the hip.
 shape(ink,34,31,26,27,21,21,20,14,23,9,28,6,36,5,44,9,48,17,46,22,41,18,36,16,32,19,33,23,39,25)
 shape(warm,34,29,26,24,22,18,25,11,34,8,43,11,46,19,37,14,32,16,30,22,36,25)
 shape(cream,26,24,22,18,23,14,21,15,25,10,23,10,31,7,37,7,43,10,46,16,46,20,41,16,34,14,30,16)
 shape(snow,23,18,24,13,30,9,28,9,36,7,42,10,36,10,38,12,32,11,26,16,28,15)
 shape(gold,27,23,30,15,37,13,42,16,36,15,31,18)
 shape(tan,32,24,38,23,41,26,35,32,32,30,30,27)
 shape(warm,28,25,31,22,38,26,34,26,36,29,31,27)
 // Thick neck tapering into a small side-profile head.
 shape(ink,64,18,76,13,84,11,92,19,89,32,82,37)
 shape(warm,62,20,76,14,85,13,88,25,83,35,74,33)
 shape(gold,63,20,77,14,75,17,69,19,71,20,66,19)
 shape(cream,76,27,89,23,87,33,81,38,82,35,78,36)
 // Scarf tucked under the ruff.
 const scarf=scarves[profile.crew.scarf||0]
 shape(scarf[0],70,16,74,14,88,29,84,34,76,27,67,30,71,24,68,22,73,21)
 shape(scarf[1],71,16,74,15,87,29,84,32,76,25,69,28,73,23)
 shape(scarf[2],72,16,75,16,85,29,79,25)
 r(71,22,4,3,scarf[0]);r(71,22,3,1,scarf[2])
 r(81,36,2,1,cream)
 // Offset ears and gently sloping forehead.
 shape(ink,78,14,77,5,79,5,86,13)
 shape(rust,79,12,78,6,84,12)
 shape(ink,74,15,79,11,84,11,87,6,89,7,91,12,96,15,98,19,106,19,106,23,102,27,94,28,89,31,84,30,78,25)
 shape(tan,75,16,80,12,89,12,95,16,97,21,92,26,84,29,78,24)
 shape(gold,76,16,80,12,90,13,95,16,96,20,91,18,86,21,82,15)
 shape(rust,76,17,81,15,83,21,86,20,84,25,79,23)
 shape(cream,83,13,87,7,89,9,90,15,87,18)
 shape(low,85,13,87,9,89,14,87,16)
 shape('#513b34',85,13,89,14,87,16)
 // Pale cheeks, dark eye and a long white muzzle.
 shape(cream,81,23,86,21,89,17,94,17,98,20,105,20,103,24,100,26,92,27,88,30,83,27,85,27)
 shape(snow,85,24,90,21,95,19,98,20,104,20,103,23,95,24,88,28)
 shape(grey,89,26,97,24,101,26,94,27,89,30)
 shape(ink,92,23,97,24,105,22,102,26,96,26)
 r(99,25,3,2,'#b94c57');r(99,25,2,1,'#ec8782')
 shape(ink,102,20,106,20,106,23,104,24,102,23)
 r(103,20,2,1,'#51515a')
 r(92,19,4,2,ink);r(93,18,2,1,rust);r(94,19,1,1,snow)
 }else{
 // Three-quarter equipment portraits, rasterized at the same scale as Scout.
 const black='#10161d',rubber='#252c34',grey='#5e6d75',silver='#bbc5c3',edge='#eef0db',gold='#cd8833',rust='#794224'
 function disk(x,y,w,h,col){
 for(let j=-h;j<=h;j++){let l=Math.round(w*Math.sqrt(1-(j/(h+.25))**2));r(x-l,y+j,2*l+1,1,col)}
 }
 function strut(x,y,u,v,w,col){
 let n=Math.max(Math.abs(x-u),Math.abs(y-v))
 for(let j=0;j<=n;j++)r(Math.round(x+(u-x)*j/n)-Math.floor(w/2),Math.round(y+(v-y)*j/n)-Math.floor(w/2),w,w,col)
 }
 function joint(x,y){
 disk(x,y,5,5,ink);disk(x,y-1,4,4,grey);disk(x,y-1,3,3,rubber);disk(x,y-1,1,1,silver)
 }
 function lens(x,y,size){
 disk(x,y,size+2,size+2,ink);disk(x,y,size+1,size+1,grey);disk(x,y,size,size,black)
 disk(x,y,size-1,size-1,'#174865');disk(x+1,y,1,2,ink);r(x-2,y-2,2,1,teal);r(x-1,y-3,1,1,edge)
 }
 if(i===1){
 function nacelle(x,y,u,v,s){
 strut(x,y+3,u,v,5,black);strut(x,y+2,u,v-1,3,grey);strut(x,y+1,u,v-2,1,silver)
 r(x-4,y-2,9,7,ink);r(x-3,y-2,7,4,metal);r(x-2,y-2,2,4,silver)
 r(x-2,y+3,5,1,s>0?teal:'#ff6847')
 disk(x,y-2,4,1,rubber);r(x-1,y-6,3,4,black)
 }
 function rotor(x,y,k){
 y-=6
 shape('#303c45',x-20,y-k,x-8,y-k-1,x+1,y,x+20,y+k-1,x+18,y+k+1,x+9,y+k+2,x,y+1,x-17,y-k+2)
 strut(x-19,y-k,x-6,y-1,1,light);strut(x+3,y,x+19,y+k,1,grey)
 r(x-19,y-k,2,1,edge);r(x+17,y+k,2,1,amber)
 disk(x,y,2,1,ink);r(x-1,y-1,3,1,silver)
 }
 nacelle(54,15,64,26,-1);nacelle(105,24,81,29,1)
 rotor(54,15,2);rotor(105,24,-3)
 for(let x of [43,77]){
 strut(x,31,x-6,47,3,ink);strut(x-1,33,x-6,45,1,silver)
 strut(x-10,46,x+3,49,2,rubber)
 }
 shape(ink,31,21,53,15,78,19,93,29,90,40,72,46,43,37,32,30)
 shape(grey,32,22,68,28,73,42,40,34)
 shape(silver,32,21,52,16,77,20,92,29,70,35)
 shape(edge,34,21,53,16,75,20,69,22,53,18)
 shape('#758389',41,22,54,18,73,22,63,27)
 shape(rubber,47,22,54,19,69,22,62,25)
 for(let j=0;j<5;j++)strut(49+3*j,22+Math.floor(j/2),53+3*j,20+Math.floor(j/2),1,grey)
 shape('#89989c',70,35,92,29,89,36,72,40)
 shape(ink,37,26,67,33,70,41,40,32)
 for(let j=0;j<6;j++)r(43+j*4,29+j,2,3,grey)
 r(75,34,4,2,black);r(85,31,4,2,black);r(76,34,2,1,teal);r(86,31,2,1,teal)
 strut(74,42,74,49,3,grey);strut(90,38,90,47,3,grey)
 disk(82,47,8,6,black);lens(85,47,4)
 nacelle(21,26,48,29,-1);nacelle(55,40,69,34,1)
 rotor(21,26,-2);rotor(55,40,3)
 r(56,37,4,2,ink);r(56,37,3,1,teal)
 }else{
 function tire(x,y){
 for(let k=7;k>=0;k--)disk(x+k,y-~~(k/3),8,9,k%3?rubber:black)
 for(let j=-6;j<7;j+=3)strut(x+j,y-8+Math.floor(j*j/15),x+j+6,y-10+Math.floor(j*j/15),1,grey)
 disk(x,y,8,9,ink);disk(x,y,7,8,rubber);disk(x,y,5,6,black)
 disk(x,y,4,5,grey);disk(x,y+1,3,4,metal);disk(x,y,2,2,ink);r(x-1,y-1,2,2,silver)
 for(let j=0;j<6;j++)r(Math.round(x+4*Math.cos(j*pi/3)),Math.round(y+5*Math.sin(j*pi/3)),1,1,light)
 }
 tire(87,42)
 strut(32,12,32,30,2,ink);r(32,12,1,16,light);r(31,11,3,3,black)
 shape(black,19,27,51,18,103,27,102,43,73,56,19,44)
 shape(rust,20,28,73,37,73,50,21,41)
 shape(gold,20,27,50,18,103,27,72,38)
 shape(amber,21,27,48,18,97,26,71,35)
 shape('#805129',73,37,102,27,101,40,73,51)
 shape(grey,26,26,45,20,70,24,52,31)
 shape(rubber,30,26,45,21,64,24,51,29)
 for(let j=0;j<5;j++)strut(33+j*4,26+Math.floor(j*.7),44+j*4,22+Math.floor(j*.7),1,grey)
 strut(22,29,70,38,2,gold);strut(22,28,70,37,1,edge)
 strut(76,40,101,31,5,ink);strut(75,46,104,35,3,metal);strut(75,45,104,34,1,light)
 for(let j=0;j<5;j++)strut(78+j*5,45-j*2,80+j*5,47-j*2,2,amber)
 for(let x of [77,96]){let y=x===77?38:31;r(x,y,6,3,grey);r(x+1,y,4,2,edge)}
 for(let j=0;j<3;j++)tire(27+18*j,42+4*j)
 r(42,15,12,7,ink);r(43,15,10,3,silver);r(44,18,8,3,metal);r(46,19,3,1,teal)
 disk(72,27,12,4,black);disk(72,25,11,3,grey)
 strut(71,24,57,10,9,ink);strut(71,24,57,10,6,gold);strut(71,21,60,10,2,amber)
 strut(59,10,96,17,8,black);strut(59,10,96,17,5,gold);strut(60,8,95,15,1,edge)
 strut(62,5,93,11,1,grey);strut(93,11,100,17,1,grey)
 strut(66,15,92,20,2,metal);strut(78,17,93,20,1,silver)
 joint(71,24);joint(58,10);joint(97,17)
 strut(99,18,110,24,4,metal);strut(100,16,111,22,1,silver)
 for(let s of [-1,1]){strut(110,24,114+s*4,27-s*4,2,black);strut(114+s*4,27-s*4,117+s*2,31-s*3,2,light)}
 }
 }



































 return teamImages[i]=art.toDataURL()
}

const orders=[
 [['auto','Scout nearby','Fetch one pickup per trip and dig if trained.'],['search','Search for loot','Sweep farther for loose supplies. Prioritize healing when hurt.']],
 [['auto','Cover me','Orbit and fire at nearby threats. Stay silent while I sneak.'],['guard','Close guard','Only engage threats within 125 px of me. Stay silent while I sneak.']],
 [['auto','Mobile repairs','Repair nearby defenses and move on with me.'],['fortify','Stay & fortify','Stay here, patrol the building and maintain its defenses until recalled.']]
]
