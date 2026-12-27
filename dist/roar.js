// Unlock audio inside the Log lift tap, then reuse that context at the last rep.
// Fetch only the bundled effect. No workout or account information leaves the page.
const effect=new URL('./assets/roar.mp3',import.meta.url);
let context,decoded,active,alternative,waking,serial=0;
export function stopRoar(){
 serial++;
 if(active){
  try{active.stop()}catch{}
  active=null
 }
 if(alternative)alternative.pause()
}
export function prepareRoar(){
 try{
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine){
   if(!alternative&&window.Audio)alternative=new window.Audio(effect.href);
   return
  }
  if(!context||context.state==='closed'){
   context=new AudioEngine();decoded=null
  }
  waking=context.state==='running'?null:context.resume().catch(()=>{});
  if(!decoded)decoded=fetch(effect)
   .then(response=>{
    if(!response.ok)throw Error('Missing wolf sound');
    return response.arrayBuffer()
   }).then(data=>context.decodeAudioData(data))
   .catch(()=>{decoded=null;return null})
 }catch{ /* Logging still works if sound is unavailable. */ }
}
export async function playRoar(){
 stopRoar();
 const token=serial;
 try{
  if(alternative){
   alternative.currentTime=0;await alternative.play();return true
  }
  const [buffer]=await Promise.all([decoded,waking]);
  if(!buffer||token!==serial||context.state!=='running')return false;
  const source=context.createBufferSource();
  source.buffer=buffer;source.connect(context.destination);
  source.onended=()=>{source.disconnect();if(active===source)active=null};
  source.start();active=source;return true
 }catch{return false}
}
