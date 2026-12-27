export const EXERCISES = ['Deadlift','Back squat','Bench press','Overhead press','Barbell row','Hip thrust','Front squat','Romanian deadlift','Clean & jerk','Snatch'];
export const SETS = {kg:[25,20,15,10,5,2.5,1.25], lb:[55,45,35,25,10,5,2.5]};
export const MAX = {kg:700,lb:1550};
export const format = n => String(Math.round((n + Number.EPSILON)*100)/100);
export const cvt = (n,from,to)=>from===to?n:Number(format(from==='kg'? n/.45359237:n*.45359237));
export function dateKey(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function defaults(){
 return {version:1,unit:'kg',lift:EXERCISES[0],records:[],bars:{kg:20,lb:45},custom:[],poses:{},motion:true,roar:true};
}
export function total(bar,plates){return Number((bar+2*plates.reduce((a,b)=>a+b,0)).toFixed(2))}
// Use the fewest discs. In a tie, favour a mix of sizes over duplicate pairs.
const plans={kg:[[]],lb:[[]]};
function score(list) {
 return list.length*1000+list.reduce((a,w,i)=>a+Number(list.indexOf(w)!==i),0);
}
export function loadPlan(weight,bar,unit){
 const steps=SETS[unit],single=steps.at(-1),perPair=single*200;
 const rest=Math.max(0,Math.round((weight-bar)*100));
 const count=Math.floor(rest/perPair),options=plans[unit];
 while(options.length<=count){
  const n=options.length;
  let picked=null;
  for(const w of steps){
   if(w/single>n)continue;
   const candidate=[w,...options[n-w/single]];
   if(!picked||score(candidate)<score(picked))picked=candidate;
  }
  options.push(picked.sort((a,b)=>b-a));
 }
 const plates=[...options[count]];
 if(rest%perPair)plates.push((rest%perPair)/200);
 return plates;
}
export function inKg(rec){return rec.unit==='kg'?rec.weight:rec.weight*.45359237}
export function ordered(records){
 return [...records].sort((a,b)=>a.day.localeCompare(b.day)||a.created-b.created)
}
// A rounded display conversion must never award a record on its own.
export function beats(next,prev){
 if(!prev)return true;
 if(next.unit===prev.unit)return next.weight>prev.weight;
 return next.weight>cvt(prev.weight,prev.unit,next.unit)&&cvt(next.weight,next.unit,prev.unit)>prev.weight
}
export function recordBook(records){
 const tops=new Map(),ids=new Set(),gains=new Map(),byLift=new Map();
 for(const r of ordered(records)){
  const previous=tops.get(r.lift);
  if(!beats(r,previous))continue;
  tops.set(r.lift,r);ids.add(r.id);
  if(previous){
   gains.set(r.id,gains.size+2);
   byLift.set(r.lift,(byLift.get(r.lift)||0)+1);
  }
 }
 return {tops,ids,gains,byLift,level:1+gains.size};
}
export const milestones=records=>recordBook(records).ids;
export const best=(records,lift)=>recordBook(records).tops.get(lift);
export const poseNames=[...EXERCISES,'Biceps curl'];
export function suggestedPose(name){
 const patterns=[[/romanian|stiff.leg|\brdl\b/i,7],[/front.*squat/i,6],[/thrust|glute bridge/i,5],[/jerk|clean/i,8],[/snatch/i,9],[/bench|chest press/i,2],[/overhead|military|shoulder|push press|\bohp\b/i,3],[/row/i,4],[/squat|lunge/i,1],[/curl/i,10],[/deadlift|pull|shrug/i,0]];
 const match=patterns.find(([p])=>p.test(name));return poseNames[match?match[1]:10];
}
export function poseFor(s,lift=s.lift){
 if(EXERCISES.includes(lift))return lift;
 return (Object.hasOwn(s.poses||{},lift)&&poseNames.includes(s.poses[lift]))?s.poses[lift]:suggestedPose(lift);
}
export function cleanDB(s){
 const invalid=()=>{throw new Error('Please select a valid PeakPal backup.')};
 const realUnit=u=>u==='kg'||u==='lb', name=x=>typeof x==='string'&&x.trim().length>0&&x.length<=32;
 if(!s||s.version!==1||!Array.isArray(s.records)||!Array.isArray(s.custom)||s.custom.some(x=>!name(x))||!realUnit(s.unit)||!s.bars)invalid();
 const lists=new Set([...EXERCISES,...s.custom]);
 if(lists.size!==EXERCISES.length+s.custom.length||!lists.has(s.lift))invalid();
 for(const u of ['kg','lb']) if(!(Number.isFinite(s.bars[u])&&s.bars[u]>=0&&s.bars[u]<=100))invalid();
 const ids=new Set();
 const records=s.records.map(({id,lift,unit,day,weight,reps,created,layout})=>{
  if(!/^[a-zA-Z0-9-]{1,80}$/.test(id)||typeof id!=='string'||ids.has(id)||!lists.has(lift)||!realUnit(unit)||!Number.isFinite(weight)||weight<=0||weight>MAX[unit]||!Number.isInteger(reps)||reps<1||reps>999||!Number.isSafeInteger(created)||typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||dateKey(new Date(day+'T12:00:00'))!==day)invalid();
  ids.add(id);
  const row={id,lift,unit,day,weight,reps,created};
  if(layout&&Number.isFinite(layout.bar)&&layout.bar>=0&&layout.bar<=100&&Array.isArray(layout.pairs)&&layout.pairs.length<=320&&layout.pairs.every(p=>typeof p==='number'&&p>0&&p<=SETS[unit][0])&&total(layout.bar,layout.pairs)===weight){
   row.layout={bar:layout.bar,pairs:layout.pairs}
  }
  return row
 });
 const poses=Object.fromEntries(s.custom.map(name=>[name,poseFor(s,name)]));
 return {version:1,unit:s.unit,lift:s.lift,poses,bars:{kg:s.bars.kg,lb:s.bars.lb},custom:s.custom,records,motion:s.motion!==false,roar:s.roar!==false}
}
