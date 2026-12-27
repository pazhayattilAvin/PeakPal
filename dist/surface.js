// Orthographic 3D scene. X points right, Y away from the viewer, Z up.
// Meshes are built once. Only the joint transforms change during a set.
export const top=4.36,span=4.6,pi=Math.PI;
export const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const times=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
export const mix=(a,b,t)=>plus(a,times(minus(b,a),t));
export const length=a=>Math.hypot(...a);
export const unit=a=>times(a,1/(length(a)||1));
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const {cos,sin,sqrt,abs,min,max}=Math;
export const xyz=[[1,0,0],[0,1,0],[0,0,1]];
export const frame=(o=[0,0,0],x=xyz[0],y=xyz[1],z=xyz[2])=>[x,y,z,o];
export const spin=(yaw=0,pitch=0,bank=0,pos=[0,0,0])=>{
 const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(bank),f=sin(bank);
 return frame(pos,[a*e+b*d*f,b*e-a*d*f,c*f],[-b*c,a*c,d],[-a*f+b*d*e,-b*f-a*d*e,c*e])
};
export const resized=(m,x,y=x,z=x)=>[times(m[0],x),times(m[1],y),times(m[2],z),m[3]];
export function link(a,b,ref=[0,-1,0]){
 const z=minus(b,a),u=unit(z);
 let x=cross(u,ref);
 if(length(x)<.01)x=cross(u,[0,0,1]);
 x=unit(x);
 return frame(a,x,cross(u,x),z)
}
export const vector=(m,p)=>plus(plus(times(m[0],p[0]),times(m[1],p[1])),times(m[2],p[2]));
export const point=(m,p)=>plus(vector(m,p),m[3]);
export const join=(m,n)=>[vector(m,n[0]),vector(m,n[1]),vector(m,n[2]),point(m,n[3])];
const power=(x,k)=>k===1?x:Math.sign(x)*Math.pow(abs(x),k);
export class Shape {
 constructor(){this.v=[];this.f=[]}
 grid(col,n,h,fn,loop=true){
  const first=this.v.length/7,p=[];
  for(let j=0;j<h;j++)for(let i=0;i<n;i++)p.push(fn(2*pi*i/(loop?n:n-1),j/(h-1),j,i));
  for(let j=0;j<h;j++)for(let i=0;i<n;i++){
   const k=i+j*n,dx=minus(p[i===n-1?(loop?j*n:k):k+1],p[i===0?(loop?k+n-1:k):k-1]);
   const dy=minus(p[j===h-1?k:k+n],p[j===0?k:k-n]);
   let normal=unit(cross(dx,dy));
   this.v.push(...p[k],...normal,col);
   if(j===h-1||(!loop&&i===n-1))continue;
   const a=k+first,b=(i+1)%n+j*n+first;
   this.f.push(a,b,b+n,a,b+n,a+n);
  }
  return this
 }
 ball(col,c,r,n=16,k=1,m=frame()){
  this.grid(col,n,(n>>1)+1,(a,t)=>{
   const b=(t-.5)*(pi-.0002),u=power(cos(b),k);
   return point(m,plus(c,[r[0]*u*power(sin(a),k),-r[1]*u*power(cos(a),k),r[2]*power(sin(b),k)]))
  })
 }
 // Cross sections at [height,x radius,y radius,x offset,y offset].
 rings(col,rows,n=18,m=frame(),k=1){
  this.grid(col,n,rows.length,(a,t,j)=>{
   const [z,rx,ry=rx,x=0,y=0]=rows[j];
   return point(m,[x+rx*power(sin(a),k),y-ry*power(cos(a),k),z])
  })
 }
 tube(col,a,b,r,profile=[[0,.01],[.02,.985],[.05,1],[.95,1],[.98,.985],[1,.01]],n=14){
  this.rings(col,profile.map(([t,v,w=v])=>[t,r*v,r*w]),n,link(a,b))
 }
 bake(){this.v=new Float32Array(this.v);this.f=new Uint16Array(this.f);this.stage=new Float32Array(this.v.length);return this}
}
// Albedo, gloss, rim intensity. Indices are shared by the wolf and the bar.
export const palette=[
 [22,31,46,18,36],[37,49,66,24,50],[63,82,105,25,58],[93,114,136,21,60],
 [147,168,184,21,61],[210,222,226,16,36],[246,242,224,15,25],[10,14,22,12,13],
 [247,59,27,24,30],[151,24,12,20,26],[187,201,219,70,32],[52,63,82,47,38],
 [255,182,24,60,28],[255,240,128,100,59],[38,6,12,3,4],[186,57,64,19,18],
 [255,255,250,27,15],[9,12,20,68,24],[20,28,47,7,23],[232,124,34,14,33],
 [104,35,37,7,14],[242,78,34,17,38],[72,91,113,14,22],[111,138,162,28,54]
];
// A normal-indexed lighting palette keeps the CPU fallback fast on phones.
const maps=[];
function lighting(index){
 const p=palette[index],map=new Uint32Array(128*128);
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  let x=i/63.5-1,z=j/63.5-1,y=sqrt(max(0,1-x*x-z*z));
  const main=max(0,-.463*x+.564*y+.68*z),sky=max(0,.84*x+.425*y+.33*z);
  const spec=p[3]*(Math.pow(max(0,-.315*x+.845*y+.427*z),18)+.55*Math.pow(max(0,.738*x+.526*y+.425*z),22));
  const edge=p[4]*(Math.pow(max(0,z*.957-y*.14),5)+Math.pow(1-y,2)*(.75+.4*z)+.38*Math.pow(abs(x),8));
  let diffuse=.68+.37*main+.088*sky+.121*z;
  if(index===12||index===13)diffuse=1.02;
  const cool=(1-main)*.06;
  let r=p[0]*(diffuse-cool)+spec+.58*edge,g=p[1]*diffuse+spec+.86*edge,b=p[2]*(diffuse+cool)+spec+1.14*edge;
  if(index===10){
   r=100+53*z+110*Math.exp(-(((z-.51)/.19)**2))+72*Math.exp(-(((z+.61)/.18)**2))+63*Math.pow(abs(z),10);
   g=r+9;b=r+21;
  }
  map[j*128+i]=0xff000000|(min(255,b)<<16)|(min(255,g)<<8)|min(255,r)
 }
 return maps[index]=map
}
function normals(m){return m.slice(0,3).map(v=>times(v,1/(v[0]**2+v[1]**2+v[2]**2||1)))}
export class Raster{
 constructor(w){
  this.w=w;this.scale=w/(span*2);
  this.depth=new Float32Array(w*w/2);
  this.px=new Uint32Array(w*w/2);
  this.bytes=new Uint8ClampedArray(this.px.buffer)
 }
 start(){this.px.fill(0);this.depth.fill(-1000)}
 mesh(shape,m){
  const {stage:v,f,v:src}=shape,{scale:s,w,depth,px}=this;
  const [a,b,c,t]=m,[l,n,h]=normals(m);
  for(let i=0;i<src.length;i+=7){
   let x=src[i],y=src[i+1],z=src[i+2];
   v[i]=w*.5+s*(a[0]*x+b[0]*y+c[0]*z+t[0]);
   v[i+1]=s*(top-a[2]*x-b[2]*y-c[2]*z-t[2]);
   v[i+2]=-(a[1]*x+b[1]*y+c[1]*z+t[1]);
   x=src[i+3];y=src[i+4];z=src[i+5];
   const nx=l[0]*x+n[0]*y+h[0]*z,ny=l[1]*x+n[1]*y+h[1]*z,nz=l[2]*x+n[2]*y+h[2]*z;
   const k=(ny>0?-63.45:63.45)/(sqrt(nx*nx+ny*ny+nz*nz)||1);
   v[i+3]=64+k*nx;v[i+4]=64+k*nz;
  }
  for(let i=0;i<f.length;i+=3){
   const A=f[i]*7,B=f[i+1]*7,C=f[i+2]*7;
   const x=v[A],y=v[A+1],x1=v[B],y1=v[B+1],x2=v[C],y2=v[C+1];
   const dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,area=dx*ey-dy*ex;
   if(abs(area)<.0001)continue;
   const left=max(0,Math.ceil(min(x,x1,x2))),right=min(w-1,Math.floor(max(x,x1,x2)));
   if(right<left)continue;
   const first=max(0,Math.ceil(min(y,y1,y2))),last=min((w>>1)-1,Math.floor(max(y,y1,y2)));
   const du=ey/area,dv=-dy/area,mat=src[A+6],light=maps[mat]||lighting(mat);
   for(let row=first;row<=last;row++){
    let u=(left-x)*du-(row-y)*ex/area,j=(left-x)*dv+(row-y)*dx/area;
    let id=row*w+left;
    for(let col=left;col<=right;col++,id++,u+=du,j+=dv){
     const q=1-u-j;
     if(u<-.00002||j<-.00002||q<-.00002)continue;
     const d=q*v[A+2]+u*v[B+2]+j*v[C+2];
     if(d<=depth[id])continue;
     depth[id]=d;
     const mx=(q*v[A+3]+u*v[B+3]+j*v[C+3])|0,mz=(q*v[A+4]+u*v[B+4]+j*v[C+4])|0;
     px[id]=light[mz*128+mx]
    }
   }
  }
 }
}
export function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});
 let r,img;
 return {
  start(){
   if(!r||r.w!==canvas.width){
    r=new Raster(canvas.width);img=new ImageData(r.bytes,r.w,r.w/2)
   }
   r.start()
  },
  mesh:(shape,m)=>r.mesh(shape,m),
  end:()=>ctx.putImageData(img,0,0)
 }
}


// The moving scene uses one WebGL context. A canvas renderer uses the same
// meshes and camera on devices where GPU acceleration is unavailable.
export function accelerated(gl){
 const vs=`
  attribute vec3 position,normal;
  attribute float code;
  uniform mat3 basis, nmat;
  uniform vec3 origin;
  varying mediump vec3 n;
  varying mediump float material;
  void main(){
   vec3 p=basis*position+origin;
   gl_Position=vec4(p.x/4.6,(p.z-2.06)/2.3,p.y/8.0,1.0);
   n=nmat*normal;
   material=code;
  }`;
 const fs=`
  precision mediump float;
  varying mediump vec3 n;
  varying mediump float material;
  uniform sampler2D studio;
  void main(){
   vec3 norm=normalize(n);
   vec2 v=norm.xz*(norm.y>0.0?-1.0:1.0);
   float mat=floor(material+.5);
   vec2 coord=vec2(mod(mat,4.0),floor(mat/4.0));
   gl_FragColor=texture2D(studio,(coord+(v*63.5+64.)/128.)/vec2(4.,6.));
  }`;
 const pr=gl.createProgram();
 function compile(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(pr,sh);gl.deleteShader(sh)
 }
 compile(gl.VERTEX_SHADER,vs);compile(gl.FRAGMENT_SHADER,fs);gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
 gl.useProgram(pr);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,768,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 palette.forEach((p,i)=>{
  const map=maps[i]||lighting(i);
  gl.texSubImage2D(gl.TEXTURE_2D,0,i%4*128,Math.floor(i/4)*128,128,128,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(map.buffer))
 });
 const attr=['position','normal','code'].map(name=>gl.getAttribLocation(pr,name));
 attr.forEach(i=>gl.enableVertexAttribArray(i));
 const [basis,origin,normal]=['basis','origin','nmat'].map(v=>gl.getUniformLocation(pr,v));
 const cache=new WeakMap();
 function buffer(target,array){
  const b=gl.createBuffer();
  gl.bindBuffer(target,b);gl.bufferData(target,array,gl.STATIC_DRAW);return b
 }
 return {
  start(){gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},
  mesh(shape,m){
   let obj=cache.get(shape);
   if(!obj){
    obj=[buffer(gl.ARRAY_BUFFER,shape.v),buffer(gl.ELEMENT_ARRAY_BUFFER,shape.f)];cache.set(shape,obj)
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,obj[0]);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,obj[1]);
   gl.vertexAttribPointer(attr[0],3,gl.FLOAT,false,28,0);
   gl.vertexAttribPointer(attr[1],3,gl.FLOAT,false,28,12);
   gl.vertexAttribPointer(attr[2],1,gl.FLOAT,false,28,24);
   gl.uniformMatrix3fv(basis,false,[...m[0],...m[1],...m[2]]);
   gl.uniform3fv(origin,m[3]);gl.uniformMatrix3fv(normal,false,normals(m).flat());
   gl.drawElements(gl.TRIANGLES,shape.f.length,gl.UNSIGNED_SHORT,0)
  }
 }
}
