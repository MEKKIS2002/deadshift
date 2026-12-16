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
 const fur='#a96439',honey='#da9252',sand='#ffd28d',brown='#50332a'
 shape(ink,12,47,23,37,34,24,44,20,67,20,78,13,80,2,85,9,91,3,92,12,97,14,100,18,111,20,109,27,103,30,94,29,88,34,83,41,82,52,88,54,88,58,75,58,72,44,65,56,54,56,65,39,53,38,42,43,37,52,42,54,42,58,28,58,28,51,33,41,31,36,22,46,14,50)
 shape(brown,37,28,48,30,54,40,49,50,53,55,43,55,42,49,45,43,34,37)
 shape('#81432a',66,35,79,35,64,55,57,55)
 shape(fur,15,46,32,30,38,24,50,23,71,24,82,16,88,29,80,44,80,53,86,56,77,56,73,42,68,37,54,35,44,37,36,48,34,53,40,56,30,56,31,51,37,41,32,33,23,44)
 shape(honey,31,29,38,23,67,22,76,19,64,33,46,32,39,40,34,38,38,32)
 shape('#262127',32,29,39,22,67,22,81,14,71,28,64,31,55,30,49,35,45,30,41,26)
 shape(metal,38,23,68,21,61,25,52,24)
 shape(honey,67,35,79,15,82,8,85,15,90,8,90,14,96,16,98,20,106,22,103,27,91,26,87,31,81,38,79,47,76,46,75,39)
 shape(sand,76,30,87,24,96,24,87,33,81,39,78,37,81,31)
 shape(brown,79,16,81,6,85,15,82,20)
 shape('#302128',92,19,98,21,109,21,107,26,99,28,91,24)
 r(105,21,5,3,ink);r(104,21,3,1,light);r(91,17,4,2,ink);r(93,17,1,1,white)
 shape(ink,70,18,74,16,88,29,86,33)
 shape('#419c92',72,18,74,17,87,29,85,30)
 r(81,27,4,4,amber);r(82,27,2,1,white)
 shape(shade,55,21,61,21,67,36,62,36);r(54,26,12,6,ink);r(55,26,10,3,metal);r(59,28,3,2,amber)
 r(77,54,7,2,sand);r(31,54,7,2,sand)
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
