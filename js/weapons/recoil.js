function burstLevel(i){
 let b=p.bursts?.[i]
 if(!b)return 0
 let since=Math.max(0,time-b.at-delay(i)*.85)
 return Math.max(0,b.level-since*2.45*(fireProfile(i)[1]/15)*tune(i,7))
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
 p.volleyDrift=fireProfile(i)[2]*h*kickScale(i)*(.68+.49*Math.sin(chain*1.7)+.19*Math.sin(chain*.64))
}
function mobilityFactor(i,mods=p.mods[i]){
 if(sidearm(i))return 1
 let weight=0
 for(let id of mods)weight+=({bank:1.5,fold:.45,rest:1.45,range:1.45,tube:2,drum:1.8,scope:1.25,steady:1.3,hollow:.35,stockpile:1.3})[id]??1
 return 1-Math.min(1,Math.max(0,weight-2)/8)*(i===7?.12:i===5?.07:.045)
}
// Held weapon, seen from above: slim silhouettes per family, with every fitted
// part drawn where it really sits. Units are world pixels; x runs to the muzzle.

// Frame order follows the catalog. Signatures inherit their receiver's action.
// Kick multiplier, recovery/sec, sustained sideways drift, flash size, case type.
const firingProfiles=[
 [1,17,.026,.83,'pistol'], [.87,19,.032,.77,'pistol'], [1.08,11,.03,1.48,'hull'],
 [1.04,14,.029,1.17,'rifle'], [1,10,.02,1.4,'tube'], [.89,17,.028,1,'rifle'],
 [.98,13,.04,1.32,'hull'], [1,13,-.048,1.14,'rifle'], [1.1,10,.018,1.6,'rifle'],
 [.91,18,-.024,1,'rifle'], [.92,18,.037,1.06,'rifle'], [1,11,.033,1.32,'tube'],
 [.73,22,-.02,.72,'pistol'], [.86,20,.02,.72,'pistol'], [1.18,13,.041,1.18,'pistol'],
 [.8,19,.044,.7,'pistol'], [.9,20,-.034,.8,'pistol'], [1.1,12,.03,1.21,'pistol'],
 [.92,18,.032,.88,'pistol'], [1.14,11,.05,1.52,'hull'], [1.12,12,.028,1.26,'pistol'],
 [.83,20,.016,.79,'pistol'], [1,14,-.023,1.19,'pistol'], [.75,21,.042,.7,'pistol'],
 [1.08,12,.043,1.48,'hull'], [.96,16,.021,1.09,'rifle'], [1.12,14,.049,1.24,'rifle'],
 [.68,24,-.018,.66,'pistol']
]
function fireProfile(i){return firingProfiles[frameGun(i)]}
