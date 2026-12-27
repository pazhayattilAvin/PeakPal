import {POSES,stance,growth,drawWolf} from './wolf.js';
import {poseNames} from './model.js';
import {top,span,point,software,accelerated} from './surface.js';
export const baseImage=pose=>{const n=poseNames.indexOf(pose);return 'assets/wolf'+(n>0?'-'+n:'')+'.webp'};
const contexts=new WeakMap();
function context(canvas,preview){
 let record=contexts.get(canvas);if(record)return record;
 const gl=!preview&&canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
 let output;
 if(gl){
  try{output=accelerated(gl)}catch{output=null}
 }
 if(!output&&gl){
  const next=canvas.cloneNode(false);
  canvas.replaceWith(next);canvas=next;
 }
 if(output){
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();
   const fallback=canvas.cloneNode(false);
   canvas.replaceWith(fallback);
   const rec={canvas:fallback,output:software(fallback),gpu:false};
   contexts.set(fallback,rec);contexts.set(canvas,rec);
   drawModel(fallback,fallback.dataset.pose,+fallback.dataset.wins,false,0,true)
  },{once:true})
 }
 record={canvas,output:output||software(canvas),gpu:!!output};
 contexts.set(canvas,record);return record
}
function annotate(canvas,pose,wins){
 const label='PeakPal wolf performing '+pose.toLowerCase()+' at level '+(wins+1);
 canvas.setAttribute('aria-label',label);canvas.dataset.pose=pose;canvas.dataset.wins=wins;
 const still=canvas.parentElement.querySelector('img');
 still.src=baseImage(pose);still.alt=label;
 return still
}
export function drawModel(canvas,pose,wins,preview=false,t=0,force=false,roar=0){
 const moving=(t>0&&t<1)||roar>0;
 const tag=pose+':'+wins;
 if(!moving&&!force&&canvas.dataset.ready===tag)return;
 const still=canvas.dataset.pose!==pose||canvas.dataset.wins!==String(wins)?annotate(canvas,pose,wins):canvas.parentElement.querySelector('img');
 if(!wins&&!moving){
  canvas.hidden=true;still.hidden=false;canvas.dataset.ready=tag;return
 }
 const obj=context(canvas,preview);
 canvas=obj.canvas;
 const small=window.innerWidth<=700;
 const size=preview?802:obj.gpu?(small?956:1388):moving?(small?638:884):(small?930:1330);
 if(canvas.width!==size){canvas.width=size;canvas.height=size/2}
 const joints=stance(POSES[pose],t);
 joints.roar=roar;
 drawWolf(obj.output,joints,growth(wins));
 canvas.hidden=false;still.hidden=true;
 if(moving){
  if(canvas.dataset.ready)delete canvas.dataset.ready;
  positionRig(canvas.parentElement,pose,joints);
 }else canvas.dataset.ready=tag;
}
export function positionRig(pal,pose,joints=stance(POSES[pose])){
 const pos=joints.pos,anchor=pal.querySelector('.bar-frame');
 const x=pos.x/(2*span)*100,y=(top-pos.z)/span*100;
 anchor.style.transform='translate('+x+'%,'+y+'%) rotate('+pos.angle+'rad) scale('+pos.scale+')';
 anchor.style.setProperty('--disc-scale',pos.disc/pos.scale);
 const scene=pal.parentElement,shadow=scene.querySelector('.feet');
 const foot=joints.limbs.map(p=>point(joints.view,[p.foot[0],p.foot[1],p.foot[2]-.17]));
 for(const [i,side] of ['l','r'].entries()){
  shadow.style.setProperty('--'+side,(50+100*foot[i][0]/(2*span))+'%');
  shadow.style.setProperty('--'+side+'y',((top-foot[i][2])/span*100)+'%')
 }
 shadow.style.opacity=joints.bench?'.65':'1';
 if(joints.t>0)scene.querySelectorAll('.ground').forEach(g=>{
  const {end,radius,sign}=g.dataset;
  g.style.left=(50+(pos.x+Number(sign)*Number(end)*pos.scale*Math.cos(pos.angle))/9.2*100)+'%';
  g.style.opacity=plateShadow(Number(radius),pos.z)
 });
 return pos
}
export const plateShadow=(radius,height)=>Math.min(1,Math.pow(radius,2)/Math.max(1,height*height*.75));
// One short jaw opening and head lift, independent of the rep clock.
let celebration;
export function cancelVictory(){
 if(celebration!=null)cancelAnimationFrame(celebration);
 celebration=null
}
export function gape(seconds){
 const smooth=t=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x)};
 const open=smooth((seconds-.025)/.157);
 const close=smooth((seconds-.76)/.66);
 return open*(1-close)*(.945+.035*Math.sin(seconds*23)+.02*Math.sin(seconds*36))
}
export function victory(canvas,pose,wins){
 cancelVictory();
 const start=performance.now();
 function frame(now){
  celebration=null;
  const seconds=(now-start)/1000;
  drawModel(canvas,pose,wins,false,0,true,gape(seconds));
  if(seconds<1.42)celebration=requestAnimationFrame(frame)
 }
 celebration=requestAnimationFrame(frame)
}
