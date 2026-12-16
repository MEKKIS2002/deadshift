// Persistent progression: everything that survives between runs.
// Coins buy starting gear, consumables and companions in the safehouse;
// exp buys skills in the four skill trees.
const PROFILE_KEY='deadshiftProfile'
function freshProfile(){
 return {coins:0,exp:0,skills:{},crew:{owned:[],perks:{},equipped:null},
 kit:{main:null,side:null,helmet:0,vest:0,bag:[0,0,0,0]},runs:0,extractions:0,bestScore:0,bestGrade:null,history:[]}
}
let profile=(()=>{
 try{let saved=JSON.parse(localStorage[PROFILE_KEY]||'null');if(saved)return Object.assign(freshProfile(),saved)}catch{}
 return freshProfile()
})()
function saveProfile(){try{localStorage[PROFILE_KEY]=JSON.stringify(profile)}catch{}}

// ---------------------------------------------------------------- skill trees
// Each skill: id, name, description per level, max level, exp cost per level,
// prerequisite [id, level]. Permanent unlocks have perm:true.
const skillTrees=[
 {id:'combat',name:'Combat',col:'#ff7a59',icon:'✕',skills:[
  {id:'c_power',name:'Firepower',text:'+4% weapon damage',max:5,cost:[20,35,55,80,110]},
  {id:'c_reload',name:'Fast hands',text:'+5% reload speed',max:5,cost:[20,35,55,80,110],req:['c_power',1]},
  {id:'c_recoil',name:'Steady arms',text:'−5% recoil',max:5,cost:[20,35,55,80,110],req:['c_power',1]},
  {id:'c_melee',name:'Brawler',text:'+10% melee damage',max:3,cost:[25,45,70],req:['c_recoil',1]},
  {id:'c_rate',name:'Trigger discipline',text:'+3% fire rate',max:5,cost:[30,50,75,105,140],req:['c_reload',2]},
  {id:'c_belt',name:'Ammo belt',text:'Permanent: +20% reserve ammo for every gun',max:1,cost:[220],req:['c_rate',2],perm:true},
  {id:'c_exec',name:'Executioner',text:'Permanent: infected below 12% health die to any hit',max:1,cost:[320],req:['c_belt',1],perm:true}]},
 {id:'healing',name:'Healing',col:'#7cf29a',icon:'✚',skills:[
  {id:'h_vital',name:'Vitality',text:'+5 max health',max:5,cost:[20,35,55,80,110]},
  {id:'h_regen',name:'Recovery',text:'+15% calm regeneration',max:5,cost:[20,35,55,80,110],req:['h_vital',1]},
  {id:'h_medic',name:'Field medic',text:'+10% healing from pickups',max:5,cost:[20,35,55,80,110],req:['h_vital',1]},
  {id:'h_skin',name:'Thick skin',text:'−4% damage taken',max:5,cost:[30,50,75,105,140],req:['h_regen',2]},
  {id:'h_adren',name:'Adrenaline',text:'Permanent: calm regeneration heals up to 50 HP instead of 25',max:1,cost:[200],req:['h_medic',2],perm:true},
  {id:'h_wind',name:'Second wind',text:'Permanent: once per run, a lethal hit leaves you at 30 HP',max:1,cost:[340],req:['h_skin',3],perm:true}]},
 {id:'movement',name:'Movement',col:'#6fd6ff',icon:'➤',skills:[
  {id:'m_speed',name:'Fleet foot',text:'+3% move speed',max:5,cost:[20,35,55,80,110]},
  {id:'m_sneak',name:'Soft soles',text:'+7% sneaking speed',max:5,cost:[20,35,55,80,110],req:['m_speed',1]},
  {id:'m_vault',name:'Vault',text:['Permanent: vault over barricades','Permanent: vault over furniture and objects','Permanent: window vaults cost half the health'],max:3,cost:[90,170,260],req:['m_speed',2],perm:true},
  {id:'m_load',name:'Light load',text:'−8% weapon weight slowdown',max:3,cost:[30,55,85],req:['m_sneak',2]},
  {id:'m_ghost',name:'Ghost',text:'Permanent: infected spot you 15% later',max:1,cost:[300],req:['m_vault',2],perm:true}]},
 {id:'looting',name:'Looting',col:'#ffd166',icon:'◈',skills:[
  {id:'l_search',name:'Scavenger',text:'+8% ammo picked up',max:5,cost:[20,35,55,80,110]},
  {id:'l_cash',name:'Treasure hunter',text:'+10% cash picked up',max:5,cost:[20,35,55,80,110],req:['l_search',1]},
  {id:'l_scrap',name:'Salvager',text:'+10% scrap picked up',max:5,cost:[20,35,55,80,110],req:['l_search',1]},
  {id:'l_haggle',name:'Haggler',text:'+10% coins when selling',max:5,cost:[30,50,75,105,140],req:['l_cash',2]},
  {id:'l_pouch',name:'Deep pouch',text:'Permanent: carry one more utility item',max:1,cost:[180],req:['l_scrap',2],perm:true},
  {id:'l_appraise',name:'Appraiser',text:'Permanent: valuables keep 75% of their value at extraction',max:1,cost:[280],req:['l_haggle',2],perm:true}]}
]
const skillById=new Map(skillTrees.flatMap(t=>t.skills.map(s=>[s.id,{...s,tree:t}])))
function skillLevel(id){return profile.skills[id]||0}
function skillText(s,level){return Array.isArray(s.text)?s.text[Math.min(level,s.max-1)]:s.text}
function canBuySkill(id){
 let s=skillById.get(id),lv=skillLevel(id)
 if(!s||lv>=s.max)return false
 if(s.req&&skillLevel(s.req[0])<s.req[1])return false
 return profile.exp>=s.cost[lv]
}
function buySkill(id){
 if(!canBuySkill(id))return false
 let s=skillById.get(id);profile.exp-=s.cost[skillLevel(id)];profile.skills[id]=skillLevel(id)+1;saveProfile();return true
}
// Multiplier helpers used by the game systems.
const skill={
 power:()=>1+.04*skillLevel('c_power'),
 reload:()=>1+.05*skillLevel('c_reload'),
 recoil:()=>1-.05*skillLevel('c_recoil'),
 melee:()=>1+.1*skillLevel('c_melee'),
 rate:()=>1+.03*skillLevel('c_rate'),
 reserve:()=>skillLevel('c_belt')?1.2:1,
 execute:()=>skillLevel('c_exec')?.12:0,
 maxHp:()=>5*skillLevel('h_vital'),
 regen:()=>1+.15*skillLevel('h_regen'),
 medic:()=>1+.1*skillLevel('h_medic'),
 armor:()=>1-.04*skillLevel('h_skin'),
 regenCap:()=>skillLevel('h_adren')?50:25,
 speed:()=>1+.03*skillLevel('m_speed'),
 sneak:()=>1+.07*skillLevel('m_sneak'),
 vault:()=>skillLevel('m_vault'),
 load:()=>1-.08*skillLevel('m_load'),
 ghost:()=>skillLevel('m_ghost')?.85:1,
 ammo:()=>1+.08*skillLevel('l_search'),
 cash:()=>1+.1*skillLevel('l_cash'),
 scrap:()=>1+.1*skillLevel('l_scrap'),
 haggle:()=>1+.1*skillLevel('l_haggle'),
 appraise:()=>skillLevel('l_appraise')?.75:.5
}
// Skills only shape real runs, not the admin test tools.
function inRun(){return typeof mapName==='undefined'||mapName==='city'}
