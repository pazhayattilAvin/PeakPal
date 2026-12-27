// Pre-render the base poses from the same geometry as the live model.
// This keeps first load instant, even on a phone without GPU acceleration.
import {POSES,build} from './dist/wolf.js';
import {poseNames} from './dist/model.js';
import {spawnSync} from 'node:child_process';
const w=1752;
for(const [num,name] of poseNames.entries()){
 if(process.argv[2]&&!process.argv.slice(2).includes(String(num)))continue;
 const data=build(POSES[name],0,w);
 const target=new URL('./dist/assets/'+(num?'wolf-'+num:'wolf')+'.webp',import.meta.url);
 const r=spawnSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+w/2,'-i','pipe:0','-vf','scale=1314:657:flags=lanczos','-c:v','libwebp','-quality','94',target.pathname],{input:data,stdio:['pipe','inherit','inherit']});
 if(r.status)throw Error(name+' render failed');console.log(name);
}
