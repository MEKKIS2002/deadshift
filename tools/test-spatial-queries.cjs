// Compare optimized queries with exhaustive searches on seeded synthetic scenes.
const fs=require('fs'),assert=require('assert/strict'),vm=require('vm')
let seed=930483
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const z=Array.from({length:240},()=>({x:random()*900-450,y:random()*500-250,lift:random()*30,heavy:random()<.15,h:1}))
const ctx=vm.createContext({z,Math})
vm.runInContext(fs.readFileSync('js/game/tick.js','utf8').split('function tick(')[0],ctx)
let before=0,after=0
for(let i=0;i<2000;i++){
 const b={x:random()*600-300,y:random()*350-175,v:random()*7800-3900,u:random()*7800-3900}
 const dt=random()*.012,near=ctx.sweptTargets(b,dt)
 for(let j=1;j<=16;j++){
  const hit=m=>Math.abs(m.x-b.x-b.v*dt*j/16)<(m.heavy?40:32)&&Math.abs(m.y-m.lift-b.y-b.u*dt*j/16)<(m.heavy?40:32)
  assert.deepEqual([...near].filter(hit),z.filter(hit))
  before+=z.length;after+=near.length
 }
 after+=z.length
}
console.log({before,after})
const blocks=Array.from({length:200},()=>({x:random()*20000-600,y:random()*5000-3000,w:random()*1300,h:random()*800,notch:random()*50}))
const rooms=vm.createContext({blocks,onPlan:()=>true})
vm.runInContext(fs.readFileSync('js/world/queries.js','utf8'),rooms)
for(let i=0;i<50000;i++){
 let x=random()*21000-600,y=random()*6000-3000
 if(i%500===0)blocks[199]={x:x-1,y:y-1,w:50,h:50}
 assert.equal(rooms.inside(x,y),blocks.find(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h&&!(b.notch&&x>b.x+b.w-b.notch&&y<b.y+60)))
}
console.log('room checks passed')
