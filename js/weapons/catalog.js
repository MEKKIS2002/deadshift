function sidearm(i){i=frameGun(i);return i===0||i>=firstSide&&i<firstExtra}
// Balance pass: pistols hit a little softer, and every reload takes a little longer.
for(let i=0;i<guns.length;i++){if(sidearm(i))guns[i][3]=Math.round(guns[i][3]*.92*10)/10;guns[i][6]=Math.round(guns[i][6]*1.12*100)/100}
function slotOf(i){return sidearm(i)?'side':'main'}
function swapText(i){
 let old=p[slotOf(i)]
 return (sidearm(i)?'Sidearm':'Main')+(old==null?' · Empty slot':' · Replaces '+guns[old][0])
}
const specialRarity={name:'Special',color:'#ff5058',ids:[],odds:0}
function rarity(i){if(signature(i))return specialRarity;return rarities.find(r=>r.ids.includes(i))||rarities[0]}
function badge(i){let r=rarity(i);return '<span style="color:'+r.color+'">'+r.name+'</span>'}
function caseOdds(){
 // The miss counter caps at 10, so the ramp completes at 10 misses.
 let t=Math.pow(Math.min(1,(p.dry||0)/10),.85)
 let o=[18+8*t,5.5+19.5*t,2.5+18.5*t,1+4*t].map(n=>+n.toFixed(2))
 return [+(100-o.reduce((a,b)=>a+b,0)).toFixed(2),...o]
}
function crateWeapon(){
 let roll=rnd(100)
 for(let [tier,odds] of caseOdds().entries()){let r=rarities[tier]
 roll-=odds
 if(roll<0||tier===rarities.length-1){
 // Every roll builds the streak; it only resets when you actually take a rare or better.
 p.dry=Math.min(10,(p.dry||0)+1); let pool=r.ids.filter(i=>i!==p[slotOf(i)])
 return pool[Math.floor(rnd(pool.length))]
 }
 }
}
let p,z,shots,fx,blood,mode,wave,left,spawn,rest,kills,time,keys={},mouse={x:600,y:270},fire=false,notice,ttl,muted=false,ac,best=0,choices,shake=0
try{best=+localStorage.deadshift||0}catch{}
let master,library={},ambient,ambGain,lastCall=0,lastClank=0
