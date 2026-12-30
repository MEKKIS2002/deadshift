// Store option indices in the profile. Palette order is part of the save format.
const mirrorOptions={
 gender:['Gender',['Male','Female']],
 cut:['Hair style',['Classic','Bald','Crop','Waves','Bob','Bun']],
 beard:['Beard',['Stubble','Shaved','Moustache','Full']],
 coat:['Jacket cut',['Field','Bomber','Hoodie']],
 legs:['Trouser cut',['Cargo','Jeans','Tactical']],
 skin:['Skin tone',['Warm','Ivory','Sand','Honey','Bronze','Umber','Ebony'],['#c48d68','#efc6ac','#dca784','#bc7951','#965b3b','#74432e','#513126']],
 hair:['Hair',['Chestnut','Black','Ash brown','Copper','Blond','Silver','White'],['#3c2b20','#211f23','#675446','#994627','#cfa658','#888783','#dedad1']],
 jacket:['Jacket',['Slate','Olive','Sand','Rust','Wine','Navy','Charcoal','Snow','Rescue orange'],['#46545e','#636a46','#ae906b','#ac5534','#783641','#344972','#34363a','#b3bfba','#ed7029']],
 pants:['Trousers',['Graphite','Ranger','Khaki','Denim','Brown','Black','Stone','Moss'],['#383f47','#494e33','#927a56','#405b77','#57453d','#27282b','#878580','#485f52']]
}
function outfitPalette(options={}){
 const color=k=>mirrorOptions[k][2][options[k]]||mirrorOptions[k][2][0]
 const skin=color('skin'),hair=color('hair'),jacket=color('jacket'),pants=color('pants')
 return {skin,hair,jacket,pants,cut:options.cut||0,beard:options.gender===1?1:options.beard||0,coat:options.coat||0,legs:options.legs||0,female:options.gender===1,
  light:shadeHex(skin,.24),shadow:shadeHex(skin,-.3),shine:shadeHex(hair,.17),roots:shadeHex(hair,-.32),
  sleeve:shadeHex(jacket,-.2),seam:shadeHex(jacket,.16),crease:shadeHex(pants,.13)}
}
const standardOutfit=outfitPalette()
let outfitSource,activeOutfit
function playerOutfit(){
 if(!profile.appearance)return standardOutfit
 if(outfitSource!==profile.appearance){
  outfitSource=profile.appearance
  activeOutfit=outfitPalette(outfitSource)
 }
 return activeOutfit
}
function bathroomMirror(){
 if(!inBase())return
 const draft={}
 for(const [k,[,names]] of Object.entries(mirrorOptions)){
  const value=profile.appearance?.[k]
  draft[k]=Number.isInteger(value)&&names[value]?value:0
 }
 hubFrame('Appearance','Safehouse · Bathroom',`<div class="mirrorRoom">
  <div class="mirrorGlass"><canvas width="64" height="116"></canvas></div>
  <div class="mirrorControls">
   ${Object.entries(mirrorOptions).map(([k,[label,names,colors]])=>`<div data-option="${k}">
    <div class="mirrorLabel">${label}<span></span></div>
    <div class="mirrorChoices">${names.slice(0,k==="jacket"&&!profile.waveAwards?.[30]?8:names.length).map((name,i)=>`<button data-choice="${i}" title="${name}" aria-label="${label} · ${name}">${colors?`<i style="background:${colors[i]}"></i>`:name}</button>`).join('')}</div>
   </div>`).join('')}
   <div class="mirrorActions"><button data-reset>Defaults</button><button data-cancel>Cancel</button><button data-save>Save look</button></div>
  </div></div>`)
 const root=layer.querySelector('.mirrorRoom')
 function refresh(){
  for(const row of root.querySelectorAll('[data-option]')){
   const k=row.dataset.option,i=draft[k]
   row.style.display=k==='beard'&&draft.gender||k==='hair'&&draft.cut===1&&(draft.gender||draft.beard===1)?'none':''
   row.querySelector('span').textContent=k==='gender'?'':mirrorOptions[k][1][i]
   for(const b of row.querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.choice===i)
  }
  drawOperator(root.querySelector('canvas'),{},outfitPalette(draft),true)
 }
 root.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  playFX('snap',.22)
  if(b.hasAttribute('data-cancel'))return play()
  if(b.hasAttribute('data-save')){
   profile.appearance={...draft};saveProfile();play();return
  }
  if(b.hasAttribute('data-reset'))for(const k in draft)draft[k]=0
  else draft[b.closest('[data-option]').dataset.option]=+b.dataset.choice
  refresh()
 }
 refresh()
}
