// Exercise real death rolls with deterministic randomness and an empty test floor.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
let seed=43711
const env={pi:Math.PI,time:0,poseCursor:0,BODY_LIMIT:100,falling:[],
 rnd:n=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*n,
 clamp:(x,l,h)=>Math.max(l,Math.min(x,h)),blocked:()=>false,clearRoute:()=>true,line:()=>true,
 piece:()=>{},frameGun:i=>i,sidearm:i=>i===0,shotguns:[2,6,19,24]}
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/zombies/bodies.js'),'utf8')+'\nthis.popBody=()=>bodies.pop()',env)
for(const [name,i,distance,force,expected] of [
 ['P1911',0,60,29,0],['M416',5,60,27,0],['Mk14',3,60,59,0],
 ['AWM',8,60,154,.06],['S1897 near',2,50,30,.18],['S1897 far',2,210,10,0],
 ['M79',4,60,140,140/260]]){
 const m={x:distance,y:0,k:0,a:Math.PI},shot={i,ox:0,oy:0,zone:'torso',force}
 let full=0,any=0
 for(let j=0;j<5000;j++){
  env.dropBody(m,0,shot,{size:1,lead:1},env.goreClass(shot,m))
  const mask=env.popBody().lost&15
  env.falling.pop()
  if(mask===15)full++
  if(mask)any++
 }
 console.log(name,{any,full})
 if(expected===0)assert.equal(full,0)
 else assert(Math.abs(full/5000-expected)<.025,name)
}
