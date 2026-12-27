import {Shape,pi,frame,spin,join,resized,link,point,mix,plus,minus,times,unit,cross,length,Raster,span,top} from './surface.js';
import {POSES,stance} from './motion.js';
export {POSES,stance};
const sides=[-1,1],{sin,cos,abs,max,min}=Math;
const wedge=[[0,.01],[.24,.43],[.57,.86],[.75,1],[.95,.64],[1,.03]];
const fang=[[0,.95],[.24,1],[.63,.63],[.91,.31],[1,.018]];
const curl=[[0,.01],[.07,.6],[.2,.91],[.39,1],[.65,.918],[.84,.73],[.96,.4],[1,.01]];
function blaze(m,col,rows){
 // Sectioned markings along the muzzle and cheek line.
 m.rings(col,rows.map(([x,y,z,w,h])=>[z,w,h,x,y]),14)
}
function head(){
 const m=new Shape(),jaw=new Shape(),throat=new Shape(),tongue=new Shape();
 m.rings(2,[[-.585,.09,.09],[-.532,.32,.32],[-.38,.537,.464],[-.15,.638,.537],[.12,.646,.524],[.32,.583,.487],[.44,.51,.413],[.545,.36,.314],[.61,.216,.2],[.641,.002,.002]],32);
 for(const s of sides){
  const a=(x,y,z)=>[x*s,y,z];
  const rows=(col,r,n=16)=>m.rings(col,r.map(([z,x,y,u,v])=>[z,x,y,u*s,v]),n);
  // Tapered triangular ears and a second, recessed ear plane.
  rows(1,[[.225,.229,.12,.392,.04],[.428,.255,.148,.428,.039],[.679,.172,.119,.523,.04],[.94,.056,.044,.631,.081],[1.005,.009,.012,.636,.092]]);
  rows(3,[[.41,.193,.052,.457,-.068],[.58,.171,.063,.49,-.071],[.85,.066,.032,.59,-.003],[.96,.009,.01,.632,.052]]);
  rows(0,[[.44,.134,.024,.469,-.117],[.565,.138,.027,.495,-.12],[.759,.067,.029,.567,-.065],[.913,.007,.015,.619,.007]]);
  rows(22,[[.454,.133,.024,.496,-.144],[.545,.098,.023,.522,-.141],[.797,.009,.011,.599,-.039]]);
  for(let i=0;i<3;i++)m.tube(i===1?5:4,a(.406+.066*i,-.137,.43),a(.424+.067*i,-.143,.605-.046*i),.064,fang,10);
  // A mane of overlapping locks with swept-back tips.
  for(const [col,base,tip,r] of [
   [1,[.397,.10,.04],[.895,.22,.157],.211],
   [1,[.462,.054,-.169],[.99,.199,-.258],.246],
   [1,[.437,.06,-.25],[.837,.126,-.607],.208],
   [2,[.39,-.15,.037],[.833,-.062,.088],.196],
   [3,[.416,-.17,-.103],[.891,-.025,-.137],.224],
   [2,[.349,-.17,-.231],[.74,-.09,-.568],.214],
   [4,[.299,-.36,-.181],[.847,-.307,-.296],.155],
   [5,[.268,-.39,-.221],[.745,-.279,-.478],.162],
   [5,[.227,-.334,-.315],[.515,-.187,-.638],.158],
   [6,[.22,-.40,-.201],[.634,-.412,-.236],.124]
  ])m.tube(col,a(...tip),a(...base),r,wedge,14);
  const slant=(col,x,y,z,w,h,d,tilt)=>{
   m.ball(col,[0,0,0],[w,d,h],20,.85,spin(.29*s,0,s*tilt,a(x,y,z)))
  };
  slant(3,.311,-.417,.055,.347,.242,.116,.296);
  slant(5,.315,-.473,-.112,.289,.152,.106,.22);
  slant(7,.302,-.522,.008,.256,.127,.10,.383);
  slant(12,.293,-.566,.002,.195,.085,.075,.365);
  slant(13,.29,-.606,.002,.141,.062,.041,.34);
  slant(7,.278,-.629,.002,.038,.075,.034,.046);
  m.ball(16,a(.246,-.662,.034),[.019,.013,.016],10);
  slant(0,.305,-.543,.161,.313,.087,.105,.366);
  slant(1,.311,-.522,.209,.32,.082,.079,.335);
  m.tube(1,a(.598,-.374,.266),a(.163,-.62,.114),.063,wedge,12);
  slant(4,.38,-.509,-.128,.155,.037,.043,.39);
 }
 // Nose bridge, open jaw and fangs.
 blaze(m,3,[[0,-.541,-.227,.193,.179],[0,-.533,-.157,.19,.184],[0,-.496,.021,.119,.132],[0,-.493,.143,.082,.079],[0,-.474,.312,.021,.011]]);
 jaw.ball(4,[0,-.53,-.493],[.319,.247,.144],22,.76);
 throat.ball(7,[0,-.632,-.399],[.348,.274,.168],24,.775);
 throat.ball(14,[0,-.701,-.404],[.309,.221,.124],24,.75);
 tongue.ball(15,[0,-.789,-.487],[.15,.129,.036],16);
 jaw.ball(5,[0,-.59,-.554],[.238,.201,.068],16,.76);
 for(const s of sides){
  const a=(x,y,z)=>[x*s,y,z];
  m.ball(7,a(.159,-.704,-.277),[.222,.217,.122],22);
  m.ball(6,a(.158,-.706,-.225),[.214,.205,.136],24);
  m.tube(16,a(.227,-.867,-.32),a(.199,-.942,-.491),.052,fang,14);
  jaw.tube(6,a(.293,-.82,-.463),a(.275,-.886,-.355),.031,fang,10);
  for(let i=0;i<2;i++)m.tube(6,a(.035+.063*i,-.914,-.346),a(.036+.066*i,-.928,-.401+i*.011),.031,fang,10);
  for(const [x,z] of [[.255,-.205],[.278,-.255],[.205,-.249]])m.ball(3,a(x,-.895+.55*(x-.205),z),[.012,.014,.012],8);
 }
 m.rings(17,[[-.283,.026,.061,0,-.904],[-.229,.144,.109,0,-.904],[-.146,.219,.126,0,-.897],[-.081,.197,.122,0,-.88],[-.055,.114,.072,0,-.871]],24,frame(),.75);
 for(const s of sides)m.ball(7,[s*.107,-1.014,-.166],[.048,.023,.032],12);
 // Red training band with a silver mountain emblem and flying knot.
 const band=(a,h,r)=>[(.636+r)*sin(a),-(.531+r)*cos(a),h+.077*cos(a)];
 const edge=[[.196,.005],[.201,.024],[.221,.037],[.367,.011],[.388,-.011],[.39,-.085]];
 m.grid(8,48,edge.length,(a,t,j)=>band(a,...edge[j]));
 m.grid(9,48,2,(a,t)=>band(a,.207+t*.013,.033));
 const badge=p=>band(Math.asin(p[0]/.661),p[1],.035);
 for(const v of [[[-.111,.249],[-.048,.33],[.014,.249]],[[.005,.301],[.038,.33],[.102,.249]]]){
  for(let i=0;i<v.length-1;i++)m.tube(16,badge(v[i]),badge(v[i+1]),.016,undefined,10)
 }
 m.ball(9,[.652,.095,.26],[.129,.138,.125],16);
 for(const sign of sides){
  m.grid(8,10,14,(a,t)=>[.684+t*.53,.109+t*.331+.033*sin(a),.266+sign*t*.145+.064*sin(t*4.6+sign*.48)+.085*cos(a)*(1-.28*t)])
 }
 return {skull:m.bake(),jaw:jaw.bake(),throat:throat.bake(),tongue:tongue.bake()}
}

function chest(g){
 const m=new Shape(),p=.105*g,d=.077*g;
 m.rings(2,[[-.07,.341,.256],[.07,.44,.312],[.241,.453,.34],[.426,.479,.343],[.626,.558+p,.36+d],[.773,.659+p,.38+d],[.958,.745+p,.346+d],[1.071,.695+p,.303+d],[1.181,.407,.27],[1.263,.208,.15]],24);
 m.rings(4,[[.14,.12,.048,0,-.261],[.259,.31,.093,0,-.264],[.499,.379,.107,0,-.267],[.788,.532+p,.178,0,-.226-d],[.934,.53+p,.15,0,-.211-d],[1.15,.152,.114,0,-.204]],20);
 m.ball(2,[0,.014,1.22],[.39,.341,.412],20);
 for(const s of sides){
  const a=(x,y,z)=>[x*s,y,z];
  m.ball(2,[0,0,0],[.379+p,.289,.188+d],16,.88,spin(0,0,-.32*s,a(.382,0,1.048)));
  // The chest, lats and abdomen change profile as new records are earned.
  m.ball(4,[0,0,0],[.337+.069*g,.147+.112*g,.194+.055*g],22,.845,spin(.2*s,0,.146*s,a(.303+.043*g,-.315-d,.838)));
  for(let i=0;i<3;i++){
   const row=.306+.125*i;
   m.ball(i===2?5:4,[0,0,0],[.119+.024*i+.038*g,.053+.043*g,.076+.034*g],16,.76,
    spin(.145*s,0,.05*s,a(.123+.019*i+.03*g,-.325-.008*i-.025*g,row)));
   m.tube(3,a(.365+.032*i,-.196,.347+.141*i),a(.257+.027*i,-.293,.201+.14*i),.065+.013*g,curl,10)
  }
  for(let i=0;i<3;i++)m.tube(i===0?3:5,a(.23+i*.149,-.406+.055*i,.881+.047*i),a(.154,-.155,1.301),.159,wedge,12);
 }
 m.tube(5,[0,-.49,.854],[0,-.18,1.298],.219,wedge,16);
 return m.bake()
}
function trunks(g){
 const m=new Shape();
 m.ball(18,[0,0,-.024],[.521+.048*g,.374,.248],20,.844);
 m.rings(0,[[.052,.517,.354],[.073,.506,.354],[.181,.476,.352],[.208,.453,.34]],22);
 m.rings(8,[[.119,.497,.36],[.157,.491,.363]],22);
 m.ball(11,[0,-.36,.144],[.133,.039,.077],12,.3);
 m.ball(8,[0,-.395,.145],[.082,.021,.031],12,.48);
 return m.bake()
}
function upper(g){
 const m=new Shape(),r=.232+.115*g;
 m.ball(2,[0,0,.042],[r*1.15,r*1.1,r*1.55],20);
 m.ball(3,[0,-r*.21,.079],[r*1.09,r*.94,r*1.23],18);
 m.rings(2,[[-.07,r*.8],[.153,r*1.03],[.412,r],[.732,r*.9],[.9,r*.694],[1.077,r*.59]],16);
 m.ball(3,[0,-r*.36,.528],[r*.925,r*(.833+.151*g),.416+.043*g],18);
 m.ball(1,[0,r*.375,.452],[r*.871,r*.718,.456],16);
 m.ball(2,[0,0,.989],[r*.737,r*.752,r*1.039],14);
 return m.bake()
}
function lower(g){
 const m=new Shape(),r=.214+.089*g;
 m.rings(2,[[-.09,r*.41],[.036,r*.854],[.176,r],[.32,r*.993],[.56,r*.791],[.82,r*.633],[1,r*.586]],18);
 m.ball(3,[0,-r*.418,.266],[r*.826,r*.734,.383],16);
 m.rings(0,[[.535,r*.916],[.557,r*.954],[.797,r*.869],[.831,r*.791]],16);
 for(let i=0;i<3;i++)m.rings(8,[[.575+.068*i,r*(.97-.027*i)],[.636+.068*i,r*(.96-.027*i)]],16);
 return m.bake()
}
function paw(g,s,reverse){
 const m=new Shape(),r=1+.196*g;
 m.ball(1,[0,.027,0],[.194*r,.178*r,.168*r],16,.74);
 for(let j=0;j<4;j++){
  const v=(j-1.5)*.083*r;
  m.ball(2,[v*s,-.096*r,(reverse?-.047:.053)*r],[.05*r,.076*r,.117*r*(1-j*.049)],12,.748);
  m.ball(1,[v*s,-.116*r,(reverse?.043:-.04)*r],[.047*r,.049*r,.069*r],12,.74);
 }
 m.ball(3,[-.142*s*r,-.058*r,(reverse?.071:-.06)*r],[.075*r,.091*r,.097*r],12);
 return m.bake()
}
function thigh(g){
 const m=new Shape(),r=.286+.115*g;
 m.rings(3,[[.1,r],[.428,r*1.038],[.738,r*.888],[.92,r*.69],[1.044,r*.571]],18);
 m.ball(2,[0,0,.972],[r*.732,r*.743,r*.788],18);
 m.rings(18,[[-.16,r*.628],[-.052,r*.97],[.147,r*1.19],[.351,r*1.185],[.58,r*1.066],[.622,r*1.096],[.663,r*.918]],18);
 m.rings(8,[[.563,r*1.096],[.588,r*1.092]],18);
 for(const sign of sides)m.ball(8,[sign*r*.97,-r*.505,.277],[.047,.069,.305],12,.7);
 return m.bake()
}
function shin(g){
 const m=new Shape(),r=.179+.066*g;
 m.rings(1,[[-.062,r*.507],[.133,r*1.087],[.374,r*1.094],[.745,r*.746],[1.082,r*.736]],16);
 m.ball(2,[0,r*.312,.376],[r*.986,r*.961,.364],14);
 m.rings(3,[[.608,r*.908],[.86,r*.837],[.989,r*.81]],14);
 return m.bake()
}
function foot(){
 const m=new Shape();
 m.ball(2,[0,-.057,-.032],[.216,.308,.149],16,.765);
 for(const i of [-1,0,1]){
  m.ball(4,[i*.135,-.241+.025*abs(i),-.071],[.111,.189-.022*abs(i),.1],14,.758);
  m.tube(7,[i*.139,-.36+.035*abs(i),-.059],[i*.153,-.465+.042*abs(i),-.113],.039,fang,10)
 }
 return m.bake()
}
function tail(){
 const m=new Shape();
 function sweep(col,u,v,rows){
  m.grid(col,16,rows,(a,f)=>{
   const t=u+(v-u)*f,k=1.822*t-.35*t**3,rad=.106+.154*sin(pi*t)**1.06;
   const r=rad*(t>.79?1-(t-.79)/.21*.996:1);
   const slope=Math.atan2(-1.59*cos(3.46*t)+1.35*t*t,1.822-1.05*t*t);
   return [k-sin(a)*r*sin(slope),.28+.461*sin(t*2.56)+cos(a)*r,-.46*sin(t*3.46)+.45*t**3+sin(a)*r*cos(slope)]
  })
 }
 sweep(2,0,.708,18);sweep(5,.707,1,10);
 return m.bake()
}
function platform(wide){
 const m=new Shape(),half=wide?1.34:.542,depth=wide?.451:1.489,h=wide?.793:.588;
 m.ball(0,[0,0,h-.124],[half-.027,depth,.081],20,.16);
 m.ball(11,[0,0,h],[half,depth+.01,.086],24,.14);
 const u=wide?.881:0,f=wide?0:1.166;
 for(const s of sides){
  m.ball(0,[u*s,f*s,h*.44],[.116,.117,h*.425],14,.152);
  m.ball(11,[u*s,f*s,.096],wide?[.133,.58,.074]:[.698,.121,.087],16,.182)
 }
 return m.bake()
}
function barbell(k){
 const m=new Shape();
 const part=(x1,x2,r,col)=>m.tube(col,[x1,0,0],[x2,0,0],r*k,[[0,.001],[.0001,.94],[.003,1],[.997,1],[.9999,.94],[1,.001]],24);
 part(-2.293,2.293,.082,10);
 for(const s of sides){
  for(const t of [0,.037])part((1.603+t)*s,(1.62+t)*s,.083,11);
  part(2.31*s,4.435*s,.144,10);
  part(2.185*s,2.325*s,.206,11);part(2.29*s,2.394*s,.224,10);part(2.39*s,2.43*s,.229,11);
  for(let j=0;j<3;j++)part((4.214+j*.064)*s,(4.224+j*.064)*s,.145,11);
  part(4.433*s,4.449*s,.134,11);
 }
 return m.bake()
}

export function growth(wins){return .46*wins/(wins+1.8)+.54*wins/(wins+16)}
let fixed=null;
const bodies=new Map();
function parts(g){
 if(!fixed)fixed={head:head(),tail:tail(),bench:[platform(false),platform(true)],foot:foot(),bars:new Map()};
 if(!bodies.has(g)){
  const mesh={chest:chest(g),trunks:trunks(g),upper:upper(g),lower:lower(g),thigh:thigh(g),shin:shin(g),
   paws:[paw(g,-1,false),paw(g,1,false),paw(g,-1,true),paw(g,1,true)]};
  bodies.set(g,mesh);if(bodies.size>4)bodies.delete(bodies.keys().next().value)
 }
 return bodies.get(g)
}
export function drawWolf(out,pose,g){
 const {rig,view,hip,trunk,head,bar,bench,limbs,tail,q,t}=pose,body=parts(g);
 const add=(shape,m)=>out.mesh(shape,join(view,m));
 out.start();
 if(bench)add(fixed.bench[+bench[0]],frame([0,bench[1],0]));
 if(tail)add(fixed.tail,spin(.128*sin(t*2*pi),.073*q,.138*q,plus(hip,[.17,.047,-.032])));
 add(body.chest,trunk);add(body.trunks,spin(0,0,0,hip));
 // Keep the training band on the skull. Only the lower teeth, tongue
 // and chin pivot around the jaw joint during the PR celebration.
 const roar=pose.roar||0;
 const skull=roar?join(head,spin(-.057*roar,-.227*roar,.032*roar,[0,0,.043*roar])):head;
 const pivot=(motion,y,z)=>roar?join(skull,join(frame([0,y,z]),join(motion,frame([0,-y,-z])))):head;
 add(fixed.head.skull,skull);
 add(fixed.head.throat,pivot(resized(spin(0,.08*roar,0,[0,.068*roar,0]),1,1,1+.55*roar),-.45,-.276));
 const chin=pivot(spin(0,.41*roar,0,[0,-.112*roar,0]),-.255,-.328);
 add(fixed.head.jaw,chin);
 add(fixed.head.tongue,roar?join(chin,resized(frame([0,-.071*roar,.086*roar]),1+.12*roar,1,1)):chin);
 if(!fixed.bars.has(rig.disk))fixed.bars.set(rig.disk,barbell(rig.disk));
 add(fixed.bars.get(rig.disk),frame(bar));
 for(let i=0;i<2;i++){
  const {s,leg,knee,foot,S,hand,elbow}=limbs[i];
  add(body.thigh,link(leg,knee));add(body.shin,link(knee,foot));
  add(fixed.foot,spin(.177*s,foot[2]>.21?.489:0,0,foot));
  add(body.upper,link(S,elbow));
  add(body.lower,link(elbow,hand));
  const under=rig.name==='Biceps curl';
  add(body.paws[i+(under?2:0)],spin(0,under?.151:-.051,0,hand))
 }
 if(out.end)out.end()
}
export function build(rig,g,w=1040,t=0,roar=0){
 const out=new Raster(w);drawWolf(out,{...stance(rig,t),roar},g);return out.bytes
}
