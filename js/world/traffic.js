function traffic(t){
 for(let car of cars)if(dist(car,p)<1020){
 let flash=car.timer>0&&Math.sin(t*14)>0
 c.save()
 if(car.on||flash){
 let path=lightShape(car,210,nose(car,53).x,nose(car,53).y)
 let litCar=new Path2D(path);let f=frameOf(car);litCar.rect(car.x-f.w-5,car.y-f.h-6,2*f.w+12,2*f.h+15)
 c.clip(litCar)
 }
 rot(car.x,car.y,heading(car),()=>{
 motorArt(car);if(car.police&&!car.wreck)policeTrim(car,t);if(car.armed&&Math.sin(t*5)>0){glow(8,0,14,'#ff1414c7');dot(8,0,2.4,'#ff5340')}
 c.globalCompositeOperation='lighter'
 for(let side of [-1,1]){
 if(car.on||flash){
 c.save();c.translate(51,side*14);let reach=188
 for(let i=0;i<6;i++){
 c.save();c.beginPath();c.moveTo(0,-4);c.lineTo(reach,-32-6*i);c.lineTo(reach,32+6*i);c.lineTo(0,4);c.clip();glow(0,0,reach,flash?'#ff822223':'#fce7ad1a');c.restore()}
 glow(0,0,37,'#ffe697ab');box(-4,-4,5,9,'#fff1aa');c.restore()}
 if(flash)glow(-49,side*15,60,'#ff2019df')
 }
 });c.restore()
 }
}

