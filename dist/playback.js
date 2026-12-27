// One clock advances the bones, the weight plates and the visible counter.
// Never fast-forward over a rep after a delayed frame or a background tab.
export class SetClock{
 constructor(reps,seconds){
  if(!Number.isInteger(reps)||reps<1||reps>999||!(seconds>0))throw RangeError('Invalid set');
  this.duration=seconds*1000;this.reps=reps;
  this.completed=0;this.elapsed=0;this.last=null;this.paused=false;
 }
 get done(){return this.completed===this.reps}
 get rep(){return Math.min(this.reps,1+this.completed)}
 get fraction(){return (this.completed+this.elapsed/this.duration)/this.reps}
 pause(value){this.paused=value;this.last=null}
 step(now){
  if(this.done)return 1;
  if(this.paused)return this.elapsed/this.duration;
  if(this.last!==null)this.elapsed+=Math.max(0,Math.min(90,now-this.last));
  this.last=now;
  if(this.elapsed>=this.duration){
   this.completed++;this.elapsed=0;return 1
  }
  return this.elapsed/this.duration
 }
}
export function playSet(clock,draw,finish){
 let id=null,closed=false;
 function request(){
  if(!closed&&!clock.paused&&!document.hidden&&id===null)id=requestAnimationFrame(frame)
 }
 function frame(now){
  id=null;
  if(closed||clock.paused||document.hidden)return;
  const rep=clock.rep,phase=clock.step(now);
  draw(rep,phase,clock.fraction);
  if(clock.done)stop('finished');else request()
 }
 function suspend(){
  if(id!==null)cancelAnimationFrame(id);
  id=null;clock.last=null;
 }
 function visibility(){
  suspend();request()
 }
 function stop(why){
  if(closed)return;
  closed=true;suspend();
  document.removeEventListener('visibilitychange',visibility);
  finish(why)
 }
 document.addEventListener('visibilitychange',visibility);request();
 return {
  toggle(){
   suspend();clock.pause(!clock.paused);request();return clock.paused
  },
  skip:()=>stop('skipped'),
  cancel:()=>stop('cancelled')
 }
}
