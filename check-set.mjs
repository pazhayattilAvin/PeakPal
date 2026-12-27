// Exercise the production event handlers using small DOM, storage, canvas
// and time stubs. No browser or account is used. Run with node check-set.mjs.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {defaults} from './dist/model.js';
const html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8');
const elements=new Map(), frames=new Map(),ground=[];
let serial=0,painted=0,saved={...defaults(),motion:false},now=0;
const labels=new Set();
class Element extends EventTarget {
 constructor(id){super();this.id=id;this.dataset={};this.style={setProperty(k,v){this[k]=v}};this.classList={add(){},remove(){},toggle(){}};this.attrs={}}
 getBoundingClientRect(){return {height:240,width:480}}
 setAttribute(k,v){this.attrs[k]=String(v)}
 removeAttribute(k){delete this.attrs[k]}
 append(){ }
 appendChild(e){this.lastChild=e}
 insertBefore(e){ground.push(e)}
 remove(){ground.splice(ground.indexOf(this),1)}
 focus(){}
 querySelectorAll(s){return s==='.ground'?ground.slice():[]}
 querySelector(s){return pick(s)}
 getContext(type){return type==='2d'?{putImageData(img){assert(img.bytes.length>200000);painted++}}:null}
}
const id=key=>{assert(elements.has(key),key);return elements.get(key)};
for(const [,key] of html.matchAll(/id="([^"]+)"/g))elements.set(key,new Element(key));
for(const key of ['.feet','.stage','.bar-frame','#pal canvas','img','.left','.right','.header','.reps','.rack','.readout'])elements.set(key,new Element(key));
const pick=s=>elements.get(s)||id(s.slice(1));
const all=s=>s==='.ground'?ground.slice():s==='.stack'?[id('.left'),id('.right')]:s.includes(',')?s.split(', ').map(pick):[];
id('pal').parentElement=id('figure');id('#pal canvas').parentElement=id('pal');
globalThis.document=Object.assign(new EventTarget(),{
 getElementById:id,querySelector:pick,querySelectorAll:all,createElement:x=>new Element(x),body:new Element('body')
});
globalThis.window=Object.assign(new EventTarget(),{innerWidth:390});
globalThis.innerWidth=390;
let sounds=0,loads=0,unlocked=0;
const settle=()=>new Promise(resolve=>setImmediate(resolve));
window.AudioContext=class{
 state='suspended';
 async resume(){unlocked++;this.state='running'}
 async decodeAudioData(bytes){assert(bytes.byteLength>8000);return bytes}
 createBufferSource(){return {connect(){},start(){sounds++},stop(){},disconnect(){}}}
};
globalThis.fetch=async url=>{
 assert.equal(url.href,new URL('./dist/assets/roar.mp3',import.meta.url).href);
 loads++;return {ok:true,arrayBuffer:()=>readFileSync(url)}
};
globalThis.localStorage={getItem:()=>JSON.stringify(saved),setItem:(key,text)=>{assert.equal(key,'peakpal.v1');saved=JSON.parse(text)}};
globalThis.requestAnimationFrame=fn=>{frames.set(++serial,fn);return serial};
globalThis.cancelAnimationFrame=i=>frames.delete(i);
globalThis.ImageData=class{constructor(bytes){this.bytes=bytes}};
globalThis.ResizeObserver=class{observe(){}};
globalThis.scrollTo=()=>{};
globalThis.setTimeout=()=>0;
const press=key=>id(key).dispatchEvent(new Event('click'));
function step(){
 const [k,fn]=frames.entries().next().value;
 frames.delete(k);now+=88;
 if(id('rep-text').textContent)labels.add(id('rep-text').textContent);
 fn(now)
}
await import('./dist/app.js');
assert.equal(id('current-exercise').textContent,'Deadlift');
assert.equal(id('number').textContent,'140');
id('reps').value='3';press('log');press('log');
assert.equal(saved.records.length,1);assert.equal(saved.records[0].reps,3);
assert(id('log').hidden&&!id('play-controls').hidden);
const bar=id('.bar-frame').style,initial=bar.transform;
for(let n=0;n<9;n++)step();
assert.notEqual(initial,bar.transform);
assert(painted>5);assert(!id('#pal canvas').hidden);
press('play-toggle');assert.equal(frames.size,0);
assert.equal(id('play-toggle').attrs['aria-label'],'Resume set');
press('play-toggle');
while(frames.size&&serial<200)step();
assert.deepEqual([...labels],['Rep 1 of 3','Rep 2 of 3','Rep 3 of 3']);
assert.equal(bar.transform,initial);
assert.equal(saved.records.length,1);
assert(!id('log').hidden&&id('play-controls').hidden);
assert.match(id('toast').innerHTML,/140 kg × 3 reps/);
assert.equal(loads,0);assert.equal(sounds,0);
press('add');id('reps').value='8';press('log');await settle();
assert.equal(sounds,0);assert.equal(unlocked,1);
step();step();press('skip-set');press('skip-set');
await settle();assert.equal(sounds,1);
assert.equal(saved.records.length,2);assert.equal(saved.records[1].reps,8);
assert.equal(saved.records[1].weight,142.5);
assert.equal(id('level-text').textContent,'Level 2');
assert.match(id('#pal canvas').attrs['aria-label'],/wolf performing deadlift at level 2/);
assert.equal(frames.size,0);
id('toast').lastChild.onclick();
assert.equal(saved.records.length,1);
assert.equal(id('level-text').textContent,'Level 1');
console.log('Passed full Log lift flow with test doubles, 3 visible rep labels, live model frames, pause/resume, duplicate guard, skip, PR and undo.');
// A second attempt after undo should roar exactly once, after both reps.
id('reps').value='2';press('log');press('log');await settle();
while(frames.size&&serial<400){step();assert.equal(sounds,1)}
assert.equal(frames.size,0);
await settle();assert.equal(sounds,2);assert.equal(saved.records.length,2);
press('log');press('skip-set');await settle();assert.equal(sounds,2); // tie
press('subtract');press('log');press('skip-set');await settle();assert.equal(sounds,2);
press('add');press('add');press('log');press('skip-set');await settle();
assert.equal(sounds,3);assert.equal(loads,1);
assert.equal(id('level-text').textContent,'Level 3');
const restore=data=>window.dispatchEvent(Object.assign(new Event('storage'),{key:'peakpal.v1',newValue:JSON.stringify(data)}));
restore({...saved,roar:false});
press('add');press('log');press('skip-set');await settle();
assert.equal(sounds,3);assert.equal(saved.roar,false);assert.equal(id('level-text').textContent,'Level 4');
restore({...saved,roar:true,motion:true});
globalThis.matchMedia=()=>({matches:false});
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});
press('add');press('log');press('skip-set');await settle();
assert.equal(sounds,4);assert.equal(frames.size,1);
const priorFrames=painted;
for(let i=0;i<30&&frames.size;i++)step();
assert(painted>=priorFrames+12);assert.equal(frames.size,0);
assert.equal(id('#pal canvas').dataset.ready,'Deadlift:4');assert.equal(sounds,4);
console.log('Passed roar timing, skip, ties, lighter lifts, repeated PRs, cached audio, mute, storage updates and jaw recovery.');
