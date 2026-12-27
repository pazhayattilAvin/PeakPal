import assert from 'node:assert/strict';
import { EXERCISES, SETS, MAX, cvt, dateKey, defaults, total, loadPlan, inKg, ordered, best, milestones, cleanDB } from './dist/model.js';
for(const unit of ['kg','lb']){
 for(const bar of [0,10,15,20,45,55.5]){
  for(let t=bar*100;t<=MAX[unit]*100;t+=13){
   const plan=loadPlan(t/100,bar,unit);
   assert.equal(total(bar,plan),t/100);
   assert.ok(plan.every(n=>n>0));
  }
 }
}
assert.deepEqual(loadPlan(140,20,'kg'),[25,20,15]);assert.equal(cvt(100,'kg','lb'),220.46);
const db=defaults();
const r=(id,weight,unit,day,lift='Deadlift')=>({id:String(id),weight,unit,day:'2026-02-'+day,created:id,reps:5,lift});
db.records=[r(3,238,'lb',18),r(1,120,'kg',14),r(2,110,'kg',16),r(4,300,'lb',19),r(5,155,'kg',13,'Back squat')];
assert.equal(best(db.records,'Deadlift').id,'4');
assert.deepEqual([...milestones(db.records)],['5','1','4']);
assert.deepEqual(cleanDB(JSON.parse(JSON.stringify(db))),db);
assert.throws(()=>cleanDB({...db,records:[...db.records,db.records[0]]}));
assert.throws(()=>cleanDB({...db,records:[r(7,9999,'kg',17)]}));
assert.throws(()=>cleanDB({...db,records:[r(7,120,'kg',31)]}));
db.records.splice(3,1);
assert.equal(best(db.records,'Deadlift').id,'1');
console.log('Passed load calculations, unit conversion, record ordering, deletion, and backup validation.');

import {recordBook,poseFor,poseNames,beats} from './dist/model.js';
import {POSES,growth,build,stance} from './dist/wolf.js';
const records=[r(1,100,'kg',10),r(2,100,'kg',11),r(3,95,'kg',12),r(4,105,'kg',13),r(5,106,'kg',13),r(6,90,'kg',14,'Front squat'),r(7,95,'kg',15,'Front squat')];
records[1].reps=8;
assert.equal(recordBook([]).level,1);
assert.equal(recordBook(records.slice(0,3)).level,1);
const book=recordBook([...records].reverse());
assert.deepEqual([...book.gains],[['4',2],['5',3],['7',4]]);
assert.equal(book.level,4);
assert.equal(book.byLift.get('Deadlift'),2);
assert.equal(recordBook(records.slice(0,-1)).level,3);
assert.equal(recordBook(records.map(x=>x.id==='5'?{...x,weight:99}:x)).level,3);
for(const kilo of [20,60,90,120,140,167.5,227.5]){
 const same=cvt(kilo,'kg','lb');
 assert.ok(!beats(r(2,same,'lb',12),r(1,kilo,'kg',11)));
 assert.ok(!beats(r(2,kilo,'kg',12),r(1,same,'lb',11)));
 assert.ok(beats(r(2,same+1,'lb',12),r(1,kilo,'kg',11)));
}
const old={...defaults(),records,custom:['Incline bench','Concentration curl']};
delete old.poses;delete old.roar;
assert.equal(cleanDB(old).roar,true);
assert.equal(cleanDB({...old,roar:false}).roar,false);
const restored=cleanDB(JSON.parse(JSON.stringify(old)));
assert.equal(poseFor(restored,'Incline bench'),'Bench press');
assert.equal(poseFor(restored,'Concentration curl'),'Biceps curl');
restored.poses['Incline bench']='Front squat';
assert.equal(poseFor(cleanDB(restored),'Incline bench'),'Front squat');
assert.equal(poseFor(cleanDB(restored),'Back squat'),'Back squat');
assert.equal(recordBook(restored.records).level,4);
for(let n=0;n<500;n++)assert(growth(n+1)>growth(n));
assert.deepEqual(Object.keys(POSES),poseNames);
console.log('Passed evolution, backdating, undo, mixed units, old backup, and custom pose checks.');
if(process.argv.includes('--images')){
 const silhouettes=new Set();
 for(const name of poseNames){
  const rig=POSES[name];
  const counts=[];
  for(const g of [0,growth(1),growth(50)]){
   const w=344,px=build(rig,g,w);
   let filled=0,clipped=0;
   for(let k=3;k<px.length;k+=4)if(px[k]){
    filled++;
    const x=((k-3)/4)%w;
    if(x===0||x===w-1||k<w*4||k>=px.length-w*4)clipped++
   }
   assert(filled>3000&&clipped===0,name+' has clipped or empty geometry');
   counts.push(filled);
   if(g===growth(1)){
    const roaring=build(rig,g,w,0,1);
    let changed=0;
    for(let i=0;i<px.length;i+=4){
     if(px[i]!==roaring[i])changed++;
     if(!roaring[i+3])continue;
     assert((i/4)%w>0&&(i/4)%w<w-1&&i>=w*4&&i<px.length-w*4,name+' roar clipped')
    }
    assert(changed>100,name+' roar should move the head')
   }
  }
  assert(counts[0]<counts[1]&&counts[1]<counts[2],name+' muscle size must grow');
  silhouettes.add(counts[0]);
  console.log(name,counts)
 }
 assert.equal(silhouettes.size,poseNames.length);
}

import {gape} from './dist/character.js';
assert.equal(gape(0),0);
assert(gape(.21)>.84);
assert.equal(gape(1.5),0);
for(let i=0;i<=150;i++){
 const jaw=gape(i/100);
 assert(jaw>=0&&jaw<=1)
}
import {SetClock,playSet} from './dist/playback.js';
import {point,top,span,length,minus} from './dist/surface.js';
for(const reps of [1,2,3,6,10,17,100,999]){
 const c=new SetClock(reps,1.64),seen=new Set(),wraps=[];
 let now=0;
 for(let i=0;!c.done&&i<100000;i++){
  const before=c.fraction,active=c.rep;
  seen.add(active);
  const step=c.step(now);
  if(i===12||i===32){
   const saved=c.fraction;
   c.pause(true);now+=80000;c.step(now);
   assert.equal(c.fraction,saved);
   c.pause(false)
  }
  assert(c.fraction>=before&&c.fraction<=1);
  if(step===1)wraps.push(active);
  now+=i%56===0?3000:37
 }
 assert(c.done);assert.equal(c.fraction,1);
 assert.equal(seen.size,reps);
 assert.deepEqual(wraps,Array.from({length:reps},(_,i)=>i+1));
}
assert.throws(()=>new SetClock(0,1));assert.throws(()=>new SetClock(1000,1));
for(const rig of Object.values(POSES)){
 const start=stance(rig,0),end=stance(rig,1);
 assert(length(minus(start.bar,end.bar))<1e-6);
 assert(length(minus(start.head[3],end.head[3]))<1e-6);
 let low=Infinity,high=-Infinity;
 for(let n=0;n<=100;n++){
  const pose=stance(rig,n/100),{view,pos,limbs,bar}=pose;
  low=Math.min(low,pos.z);high=Math.max(high,pos.z);
  const range=4.05*pos.scale*Math.abs(Math.sin(pos.angle))+1.1*pos.disc;
  assert(pos.z-range>top-span&&pos.z+range<top,rig.name+' full plate height');
  for(const {s,hand,knee,elbow} of limbs){
   assert([...knee,...elbow,...hand].every(Number.isFinite));
   assert.equal(hand[1],bar[1]);assert.equal(hand[2],bar[2]);
   const sleeve=point(view,[s*4.449,bar[1],bar[2]]);
   assert(Math.abs(sleeve[0])<span,rig.name+' bar ends');
   assert(Math.abs(sleeve[0]-(pos.x+s*4.449*pos.scale*Math.cos(pos.angle)))<1e-6);
   assert(Math.abs(sleeve[2]-(pos.z-s*4.449*pos.scale*Math.sin(pos.angle)))<1e-6)
  }
 }
 assert(high-low>.39,rig.name+' bar does not move enough')
}
console.log('Verified joint paths and plate bounds through every exercise, and exact rep counts from 1 to 999.');
// Test the actual scheduler with a deterministic frame source, including
// pause/resume, tab suspension, skip, and duplicate finish events.
const queue=new Map();let seq=0;
globalThis.requestAnimationFrame=fn=>{queue.set(++seq,fn);return seq};
globalThis.cancelAnimationFrame=id=>queue.delete(id);
globalThis.document=new EventTarget();
function runFrame(n){
 const [id,fn]=queue.entries().next().value;queue.delete(id);fn(n)
}
for(const rig of Object.values(POSES)){
 let finished=[],hits=[],topCounts=0,last=0;
 const controller=playSet(new SetClock(5,rig.seconds),(rep,phase)=>{
  if(phase===1){hits.push(rep);last=0}
  else{if(last<.5&&phase>=.5)topCounts++;last=phase}
 },state=>finished.push(state));
 for(let i=0;queue.size&&i<5000;i++){
  if(i===21){
   controller.toggle();assert.equal(queue.size,0);controller.toggle()
  }
  if(i===38){
   document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));
   assert.equal(queue.size,0);
   document.hidden=false;document.dispatchEvent(new Event('visibilitychange'))
  }
  runFrame(i*16.67);
 }
 assert.equal(topCounts,5);assert.deepEqual(hits,[1,2,3,4,5]);
 controller.skip();assert.deepEqual(finished,['finished']);
 const skip=playSet(new SetClock(8,rig.seconds),()=>{},v=>finished.push(v));
 runFrame(1);runFrame(200);skip.skip();skip.skip();
 assert.equal(queue.size,0);assert.deepEqual(finished,['finished','skipped'])
}
console.log('Passed 5 complete reps on all movements, pause, tab switching and skip tests.');
