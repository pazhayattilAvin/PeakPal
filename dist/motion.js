// Rest pose, effort and controlled return for each exercise.
// World units are shared by the wolf, bench and bar. Angles are in radians.
import {spin,resized,frame,join,plus,times,point,vector,mix,minus,unit,length,cross,top,span} from './surface.js';
const {min,max,cos,sin,PI}=Math;
const clamp=x=>max(0,min(1,x));
const smooth=t=>.5-.5*cos(PI*clamp(t));
const travel=(t,peak=.44,hold=.065)=>t<peak?smooth(t/peak):1-smooth((t-peak-hold)/(1-peak-hold));
const bl=(a,b,t)=>a+(b-a)*t;
function cam(yaw,pitch,s,dx=0,dz=0){
 return join(resized(spin(0,pitch,0,[dx,0,dz]),s),spin(yaw))
}
function pose(name,seconds,view,disk,grip,feet){
 return {name,seconds,view,disk,grip,feet}
}
export const POSES=Object.fromEntries([
 pose('Deadlift',1.64,cam(-.093,.044,.997,.036,.006),.787,1.013,.634),
 pose('Back squat',1.78,cam(.253,.057,.99,.035,.04),.92,1.466,.751),
 pose('Bench press',1.61,cam(-.779,.215,1.064,.028,.55),.61,1.285,.797),
 pose('Overhead press',1.57,cam(-.049,.022,.873,0,.032),.569,1.179,.513),
 pose('Barbell row',1.5,cam(.512,.105,1.031,.013,.126),.65,.995,.606),
 pose('Hip thrust',1.57,cam(-.859,.242,1.151,.127,.741),.769,.946,.689),
 pose('Front squat',1.8,cam(-.176,.076,.99,-.046,.043),.903,.988,.725),
 pose('Romanian deadlift',1.77,cam(-.44,.063,.981,-.087,.096),.675,.953,.55),
 pose('Clean & jerk',2.65,cam(-.147,.043,.866,-.011,.06),.581,1.188,.602),
 pose('Snatch',2.15,cam(.14,.04,.871,0,.043),.581,1.586,.849),
 pose('Biceps curl',1.48,cam(.175,.057,.985,.018,.031),.81,.883,.518)
].map(x=>[x.name,x]));
function keys(rows,t){
 let j=1;
 while(j<rows.length-1&&t>rows[j][0])j++;
 const a=rows[j-1],b=rows[j],k=smooth((t-a[0])/(b[0]-a[0]));
 return a.slice(1).map((x,i)=>bl(x,b[i+1],k))
}
// Time, hip depth, hip height, trunk angle, bar depth, bar height, split, elbow drive.
const clean=[
 [0,.398,.958,.726,-.52,.73,0,0],
 [.176,.085,1.426,.213,-.617,1.427,0,.38],
 [.284,-.046,1.484,-.062,-.502,2.057,0,.84],
 [.391,.165,1.118,.073,-.543,2.174,0,1],
 [.493,0,1.495,-.043,-.508,2.596,0,1],
 [.568,.121,1.291,.012,-.545,2.387,0,1],
 [.705,-.023,1.266,.031,-.137,4.017,1,.65],
 [.797,0,1.491,0,-.055,4.218,0,.41],
 [.915,.06,1.42,.111,-.649,1.876,0,.618],
 [1,.398,.958,.726,-.52,.73,0,0]
];
const snatch=[
 [0,.384,.846,.715,-.532,.755,0,0],
 [.198,.071,1.412,.154,-.664,1.548,0,.32],
 [.314,-.106,1.406,-.01,-.611,2.29,0,.598],
 [.47,.404,.777,.303,-.076,3.339,.92,1],
 [.713,0,1.44,.005,-.032,4.138,0,.8],
 [.782,0,1.44,.005,-.032,4.138,0,.8],
 [.9,.112,1.29,.266,-.715,1.659,0,.24],
 [1,.384,.846,.715,-.532,.755,0,0]
];
// Two-link inverse kinematics. The bend direction is projected into the
// plane perpendicular to the grip axis, keeping each paw on its target.
export function ik(a,b,pole,l1,l2){
 const line=minus(b,a),d=length(line)||.0001,u=unit(line);
 const v=unit(cross(cross(u,pole),u));
 const x=min(d,max(0,(l1*l1-l2*l2+d*d)/(2*d)));
 const y=Math.sqrt(max(0,l1*l1-x*x));
 return plus(plus(a,times(u,x)),times(v,y))
}
export function stance(rig,t=0){
 const {view,name,feet,grip,disk}=rig;
 let q=travel(t),y=0,z=1.493,pitch=.024,by=-.53,bz=1.292,stanceWidth=feet,split=0,headAngle=.026,look=0;
 let pole=[.73,.89,-.199],footY=0,shoulderWidth=.692,bench=null,headY=-.113,headZ=.657,tail=true;
 switch(name){
  case 'Deadlift':
   y=.408*(1-q);z=1.019+.478*q;pitch=.719-.774*q;
   by=-.582-.051*q-.086*sin(PI*q);bz=.916+.475*q;headAngle=.181-.218*q;
   pole=[.43,.516,-.18];break;
  case 'Back squat':
   q=travel(t,.505,.046);
   y=.024+.492*q;z=1.447-.732*q;pitch=.126+.315*q;
   pole=[.64,.16,-1];headAngle=.081+.058*q;
   break;
  case 'Front squat':
   q=travel(t,.505,.047);
   y=.021+.391*q;z=1.465-.683*q;pitch=.026+.207*q;
   pole=[.387,-1,.228];headAngle=-.004+.115*q;
   break;
  case 'Bench press':
   q=travel(t,.51,.04);
   y=-.426;z=.929+.041*q;pitch=-1.534;headY=.673;headZ=.209;
   footY=-1.438;by=.584-.33*q;bz=2.253-.853*q;pole=[1,-.46,-.482];
   bench=[false,.21];headAngle=-.735;look=.529;tail=false;break;
  case 'Overhead press':
   q=travel(t,.481,.048);
   y=-.081*q;z=1.455;pitch=-.117*q;
   by=-.028-.847*q-.498*sin(PI*q);bz=4.227-1.632*q;pole=[.722,-.493,-1];headAngle=-.048-.116*q;break;
  case 'Barbell row':
   y=.488;z=1.27+.035*q;pitch=1.037-.168*q;headAngle=.436-.094*q;look=-.17;
   by=-.622-.145*q;bz=.908+.772*q;pole=[.561,.977,.872];break;
  case 'Hip thrust':{
   const beta=-.715+q*.68;
   y=.361-cos(beta);z=1.166+sin(beta);pitch=-PI*.5-beta;
   headY=.449;headZ=.473;headAngle=-.688+.263*(1-q);look=.637;
   by=y-.198;bz=z+.357;bench=[true,.623];footY=-1.492;tail=false;
   pole=[.728,.569,.06];break
  }
  case 'Romanian deadlift':
   q=travel(t,.526,.037);y=.081+.512*q;z=1.481-.311*q;pitch=.112+.899*q;
   by=-.646+.131*q;bz=1.394-.607*q;pole=[.372,.728,-.26];headAngle=.059+.441*q;look=.236;break;
  case 'Clean & jerk':
  case 'Snatch':{
   const isClean=name==='Clean & jerk';let drive;
   [y,z,pitch,by,bz,split,drive]=keys(isClean?clean:snatch,t);
   if(!isClean){stanceWidth+=split*.251;split=0}
   headAngle=.209*pitch-.063*drive;pole=[.75,.41-1.05*drive,-.736*drive];
   break
  }
  case 'Biceps curl':{
   const angle=bl(-1.346,1.117,q);
   by=-.42-.67*cos(angle);bz=1.862+.689*sin(angle);
   pitch=.039-.116*q;pole=[.12,.988,-1];headAngle=.118-.114*q;break
  }
 }
 const hip=[0,y,z],trunk=spin(0,pitch,0,hip);
 const shoulder=point(trunk,[0,0,.986]);
 if(name==='Back squat'){by=shoulder[1]+.339;bz=shoulder[2]+.158}
 if(name==='Front squat'){by=shoulder[1]-.582;bz=shoulder[2]+.106}
 if((name==='Clean & jerk'||name==='Snatch')&&bz>2.38){
  const clearance=clamp((bz-2.38)/.44)*clamp((4.158-bz)/.6);
  by-=max(0,1.062+by)*clearance;
 }
 const head=plus(shoulder,[0,headY-.093*max(0,sin(pitch)),headZ]);
 const limbs=[-1,1].map(s=>{
  const shrug=smooth((bz-2.64)/1.39);
  const S=plus(shoulder,[s*(shoulderWidth+.176*shrug),-.097*shrug,-.009+.374*shrug]);
  const hand=[grip*s,by,bz];
  const foot=[s*stanceWidth,footY+(s===1?.667:-.814)*split,.174+(s===1?.169:0)*split];
  const leg=[s*.299,y,z];
  const knee=ik(leg,foot,[.42*s,-1,.049],.721,.703);
  const elbow=ik(S,hand,[pole[0]*s,pole[1],pole[2]],.676+.049*shrug,.699+.05*shrug);
  return {s,leg,knee,foot,S,hand,elbow}
 });
 const bar=[0,by,bz];
 const center=point(view,bar),D=view[0];
 const scale=Math.hypot(D[0],D[2]);
 const pos={x:center[0],z:center[2],angle:Math.atan2(-D[2],D[0]),scale,disc:disk*scale};
 return {rig,view,hip,trunk,head:spin(look,headAngle,0,head),bar,pos,bench,limbs,tail,q,t}
}
export const barPosition=rig=>stance(rig).pos;
export const barPercent=rig=>(top-barPosition(rig).z)/span*100;
