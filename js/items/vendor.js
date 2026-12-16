function vendSlots(q){return stockRows[q.type]}
function resetSupply(){
 for(let q of stations)if(vendSlots(q)){
 q.stock=[];q.vacancies=[]
 for(let i of vendSlots(q))q.stock[i]=1+Math.floor(rnd(i===3||i===7||i===8?1:i>=6?2:3))
 }
}
function refillSupply(){
 for(let q of stations)if(q.vacancies){
 q.vacancies=q.vacancies.filter(v=>{
 if(--v.wait>0)return true
 q.stock[v.i]++;return false
 })
 }
}
const wearSlots=['vest','boots','gloves','helmet']
