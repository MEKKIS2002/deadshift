// Primary PCM key, playback rate, optional secondary report and its gain.
// Keep these in catalog order, including the six signature weapons.
const shotMix=[
 ['ss_pistol',.91],['rifle_smg_heavy',1.08],['ss_shotgun',.96],
 ['ss_batrifle',.94],['ss_grenade_launcher',.91],['ss_ltrifle',1.04],
 ['shotgun_shot',1.06],['l6_shot',.94],['ss_sniper',.89],
 ['rifle_shot',1.08],['ss_m41',1.07],['ss_flaregun',.92,'ss_grenade_launcher',.68],
 ['ss_c-20r',1.14],['ss_mk58',1.08],['revolver_shot_alt',.86],
 ['ss_smg',1.1],['pistol_shot_alt',1.04],['ss_revolver',1.09],
 ['pistol_shot',1.12],['shotgun_shot_alt',.91],['revolver_shot',.93],
 ['ss_rifle2',1.24,'ss_pistol',.31],['ss_mateba',.96],['smg_shot',1.17],
 ['ss_mosin',1.06,'shotgun_shot_alt',.76],['ss_estocshot',1.09],
 ['rifle_shot_heavy',1.02],['smg_shot_alt',1.1],
 ['sniper_shot',1.19,'ss_mateba',.61],['ss_atreides',1.02,'ss_ltrifle',.35],
 ['smg_shot_suppressed',.95],['pistol_shot_suppressed',.93,'revolver_shot_alt',.79],
 ['ss_gun_sentry',.78,'ss_shotgun',.83],['hmg_hmg',1.06]
]
function gunshotSamples(){
 const layers=new Map()
 function pcm(key){
  if(!layers.has(key))layers.set(key,decodePCM(gunshotPCM[key]))
  return layers.get(key).getChannelData(0)
 }
 shotMix.forEach(([key,rate,layer,amount],i)=>{
  const a=pcm(key),b=layer&&pcm(layer)
  const buf=ac.createBuffer(1,Math.max(a.length,b?.length||0),32000)
  const out=buf.getChannelData(0)
  let peak=0,energy=0
  for(let j=0;j<out.length;j++){
   const v=(a[j]||0)+(b?(b[j]||0)*amount:0)
   out[j]=v;peak=Math.max(peak,Math.abs(v))
   if(j<4800)energy+=v*v
  }
  const gain=Math.min(.97/peak,.28/Math.sqrt(energy/4800))
  for(let j=0;j<out.length;j++)out[j]*=gain
  library['fire'+i]=buf
 })
}
function fireAudio(i,quiet,wait=0){
 const rate=shotMix[i][1],heavy=fireProfile(i)[3]>=1.2
 playFX('fire'+i,quiet?.31:heavy?1.04:.88,null,rate*(.986+rnd(.028)),wait,quiet&&i!==30)
}
