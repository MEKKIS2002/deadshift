function burstLevel(i){
 let b=p.bursts?.[i]
 if(!b)return 0
 let since=Math.max(0,time-b.at-delay(i)*.85)
 return Math.max(0,b.level-since*2.45*tune(i,7))
}
// Separate displacement from walking so recoil doesn't play footstep audio.
const heavyFire={7:15,10:11,4:9,11:12}
function recoilStep(dt){
 let b=p.bursts?.[p.gun]
 if(!b?.push||!fire||keys.tab||p.re||p.aimItem||p.vaulting)return
 let t=(time-b.at)/delay(p.gun)
 if(t>=1.08)return
 let step=dt*b.push*(1.4-.8*t)
 move(-Math.cos(p.barrel)*step,-Math.sin(p.barrel)*step,true)
}

function recordVolley(i){
 let h=p.volleyHeat=burstLevel(i)
 p.bursts??=[]
 let prev=p.bursts[i],chain=prev&&time-prev.at<delay(i)+.10?prev.chain+1:1
 let push=(heavyFire[i]||0)*clamp((chain-2)/4,0,1)*kickScale(i)
 p.bursts[i]={at:time,chain,push,level:Math.min(1,h+.31*tune(i,11))}
 p.volleyDrift=(rnd(2)-1)*.054*h*kickScale(i)
}
function mobilityFactor(i,mods=p.mods[i]){
 if(sidearm(i))return 1
 let weight=0
 for(let id of mods)weight+=({bank:1.5,fold:.45,rest:1.45,range:1.45,tube:2,drum:1.8,scope:1.25,steady:1.3,hollow:.35,stockpile:1.3})[id]??1
 return 1-Math.min(1,Math.max(0,weight-2)/8)*(i===7?.12:i===5?.07:.045)
}
// Held weapon, seen from above: slim silhouettes per family, with every fitted
// part drawn where it really sits. Units are world pixels; x runs to the muzzle.
