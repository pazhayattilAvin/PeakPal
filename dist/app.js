import {EXERCISES, SETS, MAX, format, cvt, dateKey, defaults, total, loadPlan, beats, ordered, best, recordBook, poseNames, suggestedPose, poseFor, cleanDB} from './model.js';
import {prepareRoar,playRoar,stopRoar} from './roar.js';
import {drawModel,positionRig,baseImage,plateShadow,victory,cancelVictory} from './character.js';
import {POSES} from './motion.js';
import {SetClock,playSet} from './playback.js';
import {icon} from './icons.js';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const el=id=>document.getElementById(id);
const listen=(id,fn)=>el(id).addEventListener('click',fn);
const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='peakpal.v1';
const names=()=>EXERCISES.concat(db.custom);
const panel=el('panel');
let db=defaults(), page='lift', plates=[],undoStack=[],toastTimer,filter='',limit=30,range='all',failedRead=false;
try{const stored=localStorage.getItem(key);if(stored)db=cleanDB(JSON.parse(stored))}
catch{failedRead=true;warn('Saved data is unavailable. Changes will stay in this tab until you export a backup.')}
function warn(s){el('error').hidden=false;el('error').textContent=s}
function save(){
 if(failedRead)return;
 try{localStorage.setItem(key,JSON.stringify(db));el('error').hidden=true}
 catch{warn('Unable to save on this device. Export a backup in Settings before leaving.')}
}
const bar=()=>db.bars[db.unit];
const amount=()=>total(bar(),plates);
const pr=()=>best(db.records,db.lift);
const weightInUnit=r=>cvt(r.weight,r.unit,db.unit);
const step=()=>SETS[db.unit].at(-1)*2;
function setReps(n){const count=Math.min(999,Math.max(1,parseInt(n,10)||1));el('reps').value=count;el('less-reps').disabled=count===1;el('more-reps').disabled=count===999}
function planFor(record,weight){
 return record?.layout&&record.unit===db.unit&&record.layout.bar===bar()&&weight===record.weight?[...record.layout.pairs]:loadPlan(weight,bar(),db.unit)
}
function setInitial(){
 const record=pr();
 const start=record?Math.max(bar(),weightInUnit(record)):(db.records.length===0?(db.unit==='kg'?140:305):bar());
 plates=planFor(record,start);
 undoStack=[];setReps(1)
}
const measure=n=>format(n)+' '+db.unit;
function say(msg,action,fn,win=false){
 clearTimeout(toastTimer);const t=el('toast');
 t.hidden=false;t.innerHTML='<i class="'+(win?'gold':'')+'">'+icon(win?'trophy':'check')+'</i><span>'+escapeHTML(msg)+'</span>';
 if(action){const b=document.createElement('button');b.textContent=action;b.onclick=()=>{t.hidden=true;fn()};t.appendChild(b)}
 toastTimer=setTimeout(()=>t.hidden=true,action?5800:3200)
}
function modal(title,body){
 el('toast').hidden=true;
 el('inner').innerHTML='<div class="panel-head"><h2 id="title">'+escapeHTML(title)+'</h2><button class="compact" data-close aria-label="Close">'+icon('close')+'</button></div>'+body;
 if(!panel.open)panel.showModal();panel.scrollTop=0;
 $$('[data-close]').forEach(b=>b.onclick=()=>panel.close());
}
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
function tableOfLifts(selected,all=false){
 return (all?'<option value="">All exercises</option>':'')+names().map(name=>'<option '+(selected===name?'selected':'')+' value="'+escapeHTML(name)+'">'+escapeHTML(name)+'</option>').join('')
}
function poseField(name){
 const active=poseFor(db,name);
 return '<label>Wolf movement'+select('pose-name','Wolf movement',poseNames.map(label=>'<option '+(label===active?'selected':'')+' value="'+escapeHTML(label)+'">'+escapeHTML(label)+'</option>').join(''))+'</label><div class="pose-example"><img id="sample" alt="Selected wolf movement" src="'+baseImage(active)+'"></div>';
}
function configurePose(name){
 const adding=name===null;
 modal(adding?'Add exercise':'Change movement','<form id="custom-form">'+(adding?'<label>Exercise name<input id="custom-name" autocomplete="off" maxlength="32" placeholder="e.g. Sumo deadlift" required></label>':'<p class="subtle">'+escapeHTML(name)+'</p>')+poseField(name||'')+'<p class="warning" role="alert"></p><button class="primary wide">'+(adding?'Add exercise':'Save movement')+'</button></form>');
 const pose=el('pose-name');let chosen=false;
 const preview=()=>{el('sample').src=baseImage(pose.value)};
 pose.onchange=()=>{chosen=true;preview()};
 if(adding){
  el('custom-name').focus();
  el('custom-name').oninput=e=>{if(!chosen){pose.value=suggestedPose(e.target.value);preview()}};
 }
 el('custom-form').onsubmit=e=>{
  e.preventDefault();
  if(adding){
   name=el('custom-name').value.trim().replace(/\s+/g,' ');
   if(!name||names().some(x=>x.toLowerCase()===name.toLowerCase())){$('.warning').textContent=!name?'Enter a name.':'This exercise already exists.';return}
   db.custom.push(name);
  }
  db.poses={...db.poses,[name]:pose.value};panel.close();save();
  if(adding)activate(name);else render()
 };
}
function exercisePicker(){
 const tops=recordBook(db.records).tops;
 modal('Choose exercise','<div class="choices">'+names().map((name,i)=>{
  const r=tops.get(name);
  return '<div class="choice-row"><button data-pick="'+i+'" class="'+(name===db.lift?'chosen':'')+'"><span class="pose-icon"><img alt="" src="'+baseImage(poseFor(db,name))+'"></span><span>'+escapeHTML(name)+'</span><span class="spacer"></span>'+(r?'<small>'+measure(weightInUnit(r))+'</small>':'')+(name===db.lift?icon('check'):'')+'</button>'+(i>=EXERCISES.length?'<button class="compact" title="Change movement" aria-label="Change movement for '+escapeHTML(name)+'" data-configure="'+i+'">'+icon('edit')+'</button>':'')+'</div>'
 }).join('')+'</div><button class="secondary wide" id="add-exercise">'+icon('plus')+'Add exercise</button>');
 $$('[data-pick]').forEach(b=>b.onclick=()=>{panel.close();activate(names()[+b.dataset.pick])});
 $$('[data-configure]').forEach(b=>b.onclick=()=>configurePose(names()[+b.dataset.configure]));
 listen('add-exercise',()=>configurePose(null));
}
function activate(name){if(name!==db.lift){db.lift=name;setInitial();save()}render()}
function update(weight){
 if(!Number.isFinite(weight)||weight<bar()||weight>MAX[db.unit]){say('Enter a weight from '+bar()+' to '+measure(MAX[db.unit])+'.');return}
 change(loadPlan(weight,bar(),db.unit))
}
function change(list,index=-1){
 if(total(bar(),list)>MAX[db.unit]){say('Maximum load is '+measure(MAX[db.unit])+'.');return}
 if(JSON.stringify(list)===JSON.stringify(plates))return;
 undoStack.push(plates);if(undoStack.length>80)undoStack.shift();
 plates=list;showBar(index)
}
function weightInput(){
 modal('Set weight','<form id="weight-form"><label>Total weight ('+db.unit+')<input inputmode="decimal" type="number" required id="new-weight" step="0.01" min="'+bar()+'" max="'+MAX[db.unit]+'" value="'+amount()+'"></label><p class="subtle">Includes the '+measure(bar())+' bar. PeakPal loads both sides equally.</p><button class="primary wide">Set weight</button></form>');
 el('new-weight').focus();el('new-weight').select();
 el('weight-form').onsubmit=e=>{e.preventDefault();const n=el('new-weight').valueAsNumber;panel.close();update(n)}
}
function plateImg(i,styles=''){return '<span aria-hidden="true" class="plate-img" style="--sprite:'+i*100/7+'%;'+styles+'"></span>'}
function rack(){
 let size=[1,.96,.91,.86,.78,.71,.65];
 el('rack-plates').innerHTML=SETS[db.unit].map((v,i)=>'<button class="slot" data-add="'+v+'" aria-label="Add '+measure(v)+' on each side" title="Add '+measure(v)+' on each side"><span class="plate-wrap">'+plateImg(i,'--d:calc(var(--disc) * '+size[i]+')')+'</span><span class="plate-caption">'+format(v)+'</span></button>').join('');
 $$('[data-add]').forEach(b=>b.onclick=()=>{const v=Number(b.dataset.add),next=[...plates,v].sort((a,b)=>b-a);change(next,next.lastIndexOf(v))})
}
const indexOfPlate=p=>{let i=SETS[db.unit].indexOf(p);return i===-1?7:i};
function drawPlates(addIndex=-1,pos){
 const levels=[1.097,1.035,.974,.89,.77,.663,.552,.5];
 const radii=plates.map(p=>levels[indexOfPlate(p)]*pos.disc/pos.scale);
 const width=radii.reduce((a,b)=>a+.372*b,0);
 const scaling=Math.min(1,1.65/width);
 let x=2.375;
 const html=plates.map((p,i)=>{
  const radius=radii[i],depth=.372*radius*scaling;
  x+=depth/2;
  let image='<button class="plate-on'+(i===addIndex?' in':'')+'" data-remove="'+i+'" style="--x:'+(50+x/9.2*100)+'%;--height:'+(radius*2/.906/4.6*100)+'%;--scale:'+scaling+';--hit:'+(depth*100/9.2)+'%;z-index:'+(plates.length-i)+'" aria-label="Remove '+p+' '+db.unit+' from both sides" title="Remove '+p+' '+db.unit+' per side">'+plateImg(indexOfPlate(p))+'</button>';
  x+=depth/2;return image
 }).join('');
 $$('.stack').forEach((stack,i)=>{
  stack.innerHTML=html;
  if(i===0)stack.querySelectorAll('button').forEach(b=>b.tabIndex=-1);
 });
 $$('.ground').forEach(g=>g.remove());
 if(plates.length){
  for(const sign of [-1,1]){
   let sh=document.createElement('div');sh.className='ground';sh.style.left=(50+(pos.x+sign*(x+2.37)*.5*pos.scale*Math.cos(pos.angle))/9.2*100)+'%';sh.style.width=(11+(x-2.37)*13)+'%';sh.dataset.sign=sign;sh.dataset.radius=radii[0];sh.dataset.end=(x+2.37)*.5;sh.style.opacity=plateShadow(radii[0],pos.z);
   el('figure').insertBefore(sh,el('pal'))
  }
 }
}
function showBar(addIndex=-1,book=recordBook(db.records)){
 cancelVictory();
 const value=amount(),s=format(value);
 el('number').textContent=s;el('weight-unit').textContent=db.unit;el('weight').setAttribute('aria-label',measure(value)+' total. Edit weight');
 el('weight').style.setProperty('--chars',Math.max(0,s.length-3));
 el('subtract').disabled=value<=bar();el('add').disabled=value>=MAX[db.unit];
 el('subtract').title='Subtract '+measure(step());el('add').title='Add '+measure(step());
 el('undo').disabled=!undoStack.length;el('reset').disabled=!plates.length;el('log').disabled=value<=0;
 const r=book.tops.get(db.lift);
 el('personal-best').innerHTML=r?'Personal best &nbsp; <strong>'+measure(weightInUnit(r))+'</strong>':'No personal best yet';
 el('best').title=r?'Load your personal best':'How personal records work';
 el('current-exercise').textContent=db.lift;
 const pose=poseFor(db),canvas=$('#pal canvas');
 const pos=positionRig(el('pal'),pose);
 el('level-text').textContent='Level '+book.level;
 el('level').setAttribute('aria-label','Level '+book.level+' · Wolf evolution');
 drawModel(canvas,pose,book.level-1);
 drawPlates(addIndex,pos)
}
function evolution(){
 const book=recordBook(db.records),level=book.level,pose=poseFor(db);
 const r=book.tops.get(db.lift),count=book.byLift.get(db.lift)||0;
 const next=r?'Beat '+measure(weightInUnit(r))+' on '+escapeHTML(db.lift)+' to gain a level.':'Log your first '+escapeHTML(db.lift.toLowerCase())+' to set a starting weight.';
 modal('Wolf evolution','<div class="evo-art"><span class="evo-caption" id="preview-label"></span><img alt="" src="'+baseImage(pose)+'"><canvas role="img" hidden></canvas></div>'+
 '<div class="preview-levels" role="group" aria-label="Preview growth">'+[['Start',1],['Now',level],['+1 PR',level+1],['+10 PRs',level+10]].filter((x,i)=>level>1||i!==0).map(([label,n])=>'<button data-lvl="'+n+'">'+label+'</button>').join('')+'</div>'+
 '<div class="evo-count"><span>Records beaten</span><strong>'+book.gains.size+'</strong></div><div class="evo-count subcount"><span>'+escapeHTML(db.lift)+'</span><strong>'+count+'</strong></div>'+
 '<p class="subtle">'+next+'</p><p class="note">Each new weight record makes your wolf stronger across all exercises. Matching a record or adding reps keeps the same level. Previews don’t change your history.</p>');
 function preview(target){
  el('preview-label').textContent=(target===level?'Current':'Preview')+' · Level '+target;
  $$('[data-lvl]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.lvl)===target));
  drawModel($('.evo-art canvas'),pose,target-1,true);
 }
 $$('[data-lvl]').forEach(b=>b.onclick=()=>preview(Number(b.dataset.lvl)));
 preview(level)
}
function showBreakdown(){
 const counts=new Map;for(const plate of plates)counts.set(plate,(counts.get(plate)||0)+1);
 modal('Barbell breakdown','<p class="subtle">'+escapeHTML(db.lift)+' · '+measure(amount())+' total</p><div class="load-list"><div>'+icon('bar')+'Bar <b>'+measure(bar())+'</b></div>'+[...counts].map(([p,n])=>'<div>'+plateImg(indexOfPlate(p))+'<span>'+n+' × '+p+' '+db.unit+' per side</span><button class="compact" data-off="'+p+'" title="Remove a pair" aria-label="Remove a '+p+' '+db.unit+' pair">'+icon('minus')+'</button></div>').join('')+'</div><p class="subtle">'+(plates.some(p=>indexOfPlate(p)===7)?'Purple plates show the exact remainder when standard plates don’t fit. ':'')+'Tap a plate on the bar to remove a pair.</p><button class="secondary wide" id="set-total">Enter total weight</button>');
 $$('[data-off]').forEach(b=>b.onclick=()=>{const list=[...plates];list.splice(list.indexOf(+b.dataset.off),1);change(list);showBreakdown()});
 listen('set-total',weightInput)
}
function showPR(){
 const r=pr();
 if(!r){modal('Your first personal best','<p class="subtle">Choose your weight and reps, then select <b>Log lift</b>. Your heaviest logged weight for each exercise is its personal record, regardless of reps.</p><p class="subtle">The weight on the bar is a preview until you log it.</p><button class="primary wide" data-close>Got it</button>');return}
 modal('Personal best','<p class="subtle">'+escapeHTML(db.lift)+' · '+dateLabel(r.day,true)+'</p><h3 class="big">'+measure(weightInUnit(r))+' × '+r.reps+'</h3><p class="subtle">This is your heaviest logged '+escapeHTML(db.lift.toLowerCase())+' at any rep count.</p><button class="primary wide" id="load-best">Load personal best</button>');
 listen('load-best',()=>{panel.close();loadRecord(r)})
}
function loadRecord(r){
 db.lift=r.lift;save();showPage('lift');
 const n=weightInUnit(r);
 if(n<bar()||n>MAX[db.unit]){setInitial();showBar();say('Adjust your bar weight or units in Settings to load this lift.');return}
 undoStack=[];plates=planFor(r,n);setReps(r.reps);showBar()
}
let playback=null;
const playLock='.header, #exercise, .readout, #level, .stage, .rack, .reps';
function playerControls(r){
 const playing=!!r;
 document.body.classList.toggle('training',playing);
 $$(playLock).forEach(item=>item.inert=playing);
 el('rep-status').hidden=el('play-controls').hidden=!playing;
 el('best').hidden=el('log').hidden=playing;
 if(!playing){
  el('rep-text').textContent='';return
 }
 el('toast').hidden=true;
 el('rep-text').textContent='Rep 1 of '+r.reps;
 el('rep-fill').style.transform='scaleX(0)';
 updatePause(false);
 el('play-toggle').focus({preventScroll:true})
}
function updatePause(paused){
 const btn=el('play-toggle');
 btn.setAttribute('aria-label',paused?'Resume set':'Pause set');
 btn.innerHTML=icon(paused?'play':'pause')+(paused?'Resume':'Pause');
 document.body.classList.toggle('paused',paused)
}
function logLift(){
 if(playback)return;
 const reps=Number(el('reps').value);
 if(!(Number.isInteger(reps)&&reps>=1&&reps<=999)){el('reps').focus();say('Enter between 1 and 999 reps.');return}
 const r={id:crypto.randomUUID(),lift:db.lift,unit:db.unit,weight:amount(),day:dateKey(),reps,created:Date.now(),layout:{bar:bar(),pairs:[...plates]}};
 const pose=poseFor(db),prior=recordBook(db.records).level-1;
 // A whole set is a single durable history row, even if the user skips playback.
 db.records.push(r);save();
 const book=recordBook(db.records),win=book.ids.has(r.id),up=book.gains.has(r.id);
 cancelVictory();stopRoar();
 if(up&&db.roar)prepareRoar();
 const clock=new SetClock(r.reps,POSES[pose].seconds);
 let last=1;
 playerControls(r);
 playback=playSet(clock,(rep,phase,fraction)=>{
  if(last!==rep){
   el('rep-text').textContent='Rep '+rep+' of '+r.reps;
   last=rep;
  }
  el('rep-fill').style.transform='scaleX('+fraction+')';
  try{
   drawModel($('#pal canvas'),pose,prior,false,phase);
   if(phase===1)positionRig(el('pal'),pose)
  }catch(err){
   console.error('Could not animate set',err);
   playback.skip()
  }
 },reason=>{
  playback=null;
  playerControls(null);document.body.classList.remove('paused');
  if(reason==='cancelled')return;
  showBar(-1,book);
  if(win&&reason==='finished')celebrate();
  if(up){
   if(db.roar)playRoar();
   if(db.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    victory($('#pal canvas'),pose,book.level-1);
    el('level').classList.remove('promoted');void el('level').offsetWidth;el('level').classList.add('promoted')
   }
  }
  const done=up?'New PR! Level '+book.level:win?'Starting record':reason==='finished'?'Set complete':'Lift logged';
  say(done+' · '+measure(r.weight)+' × '+r.reps+(r.reps===1?' rep':' reps'),'Undo',()=>{
   stopRoar();db.records=db.records.filter(x=>x.id!==r.id);save();render();say('Lift removed.')
  },win)
 })
}
listen('play-toggle',()=>{if(playback)updatePause(playback.toggle())});
listen('skip-set',()=>playback?.skip());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&playback)playback.skip()});
function celebrate(){
 if(!db.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const origin=el('figure').getBoundingClientRect();
 for(let i=0;i<62;i++){
  let part=document.createElement('b');const direction=i%2?1:-1;
  part.style.background=['#ff5a22','#28a8f5','#ffc32f','#0ba289','#7255e9','#fb4875'][i%6];
  part.style.left=(innerWidth/2+direction*origin.width*.22)+'px';part.style.top=(origin.top+origin.height*.43)+'px';
  el('party').append(part);
  const a=(Math.random()-.35)*direction*innerWidth*.52,h=85+Math.random()*185;
  part.animate([{transform:'translate(0, 0) rotate(0)',opacity:1},{offset:.36,transform:'translate('+a*.58+'px, -'+h+'px) rotate(290deg)',opacity:1},{transform:'translate('+a+'px, '+(h*.68)+'px) rotate(740deg)',opacity:0}],{duration:1100+Math.random()*650,easing:'cubic-bezier(.16,.64,.49,.89)'}).onfinish=()=>part.remove()
 }
}
const dateLabel=(key,full=false)=>new Date(key+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',...(full?{year:'numeric'}:{})});
const select=(id,label,contents)=>'<div class="select-wrap"><select id="'+id+'" aria-label="'+label+'">'+contents+'</select>'+icon('down')+'</div>';
function emptyState(title,msg){
 return '<div class="empty"><img src="assets/wolf-mark.svg" width="78" alt=""><h2>'+escapeHTML(title)+'</h2><p>'+escapeHTML(msg)+'</p><button class="primary" id="start">Go to lift</button></div>'
}
function history(){
 const rows=ordered(db.records.filter(r=>!filter||r.lift===filter)).reverse(), {ids:wins,gains}=recordBook(db.records);
 let content='',last='';
 rows.slice(0,limit).forEach(r=>{
  if(last!==r.day){last=r.day;content+='<h3 class="date">'+dateLabel(last,true)+'</h3>'}
  content+='<div class="row"><div class="row-icon">'+icon('bar')+'</div><div class="row-name"><h3>'+escapeHTML(r.lift)+'</h3><span>'+measure(weightInUnit(r))+' × '+r.reps+(r.reps===1?' rep':' reps')+'</span></div>'+(wins.has(r.id)?'<span class="tag gold">'+icon('trophy')+'PR'+(gains.has(r.id)?'<span class="history-level">Lv. '+gains.get(r.id)+'</span>':'')+'</span>':'')+'<div class="spacer"></div><button class="compact" data-copy="'+r.id+'" aria-label="Load this set" title="Load this set">'+icon('copy')+'</button><button class="compact" data-edit="'+r.id+'" aria-label="Edit lift" title="Edit lift">'+icon('edit')+'</button></div>'
 });
 el('other-page').innerHTML='<div class="view-head"><h1>History</h1>'+select('history-select','Filter by exercise',tableOfLifts(filter,true))+'</div>'+(rows.length?content:emptyState('No lifts yet',filter?'Log a set for '+filter+' to see it here.':'Your logged sets and personal records will appear here.'))+(rows.length>limit?'<button class="secondary wide" id="see-more">Show more</button>':'');
 el('history-select').onchange=e=>{filter=e.target.value;limit=30;history()};
 if(el('see-more'))listen('see-more',()=>{limit+=30;history()});
 if(el('start'))listen('start',()=>{if(filter)activate(filter);showPage('lift')});
 $$('[data-copy]').forEach(b=>b.onclick=()=>loadRecord(db.records.find(r=>r.id===b.dataset.copy)));
 $$('[data-edit]').forEach(b=>b.onclick=()=>edit(db.records.find(r=>r.id===b.dataset.edit)));
}
function edit(r){
 modal('Edit lift','<form id="edit-form"><label>Exercise'+select('edit-name','Exercise',tableOfLifts(r.lift))+'</label><div class="two"><label>Weight ('+r.unit+')<input id="edit-weight" type="number" inputmode="decimal" min=".01" max="'+MAX[r.unit]+'" step="0.01" value="'+r.weight+'" required></label><label>Reps<input id="edit-reps" type="number" inputmode="numeric" min="1" max="999" value="'+r.reps+'" required></label></div><label>Date<input id="date" type="date" min="1900-01-01" max="'+dateKey()+'" value="'+r.day+'" required></label><button class="primary wide" type="submit">Save changes</button><button class="text-danger" type="button" id="delete">'+icon('trash')+'Delete lift</button></form>');
 el('edit-form').onsubmit=e=>{
  e.preventDefault();r.lift=el('edit-name').value;r.day=el('date').value;r.reps=+el('edit-reps').value;if(r.weight!==+el('edit-weight').value)delete r.layout;r.weight=+el('edit-weight').value;
  panel.close();save();setInitial();render();say('Lift updated.')
 };
 listen('delete',()=>{
  modal('Delete this lift?','<p class="subtle">'+escapeHTML(r.lift)+' · '+r.weight+' '+r.unit+' × '+r.reps+' · '+dateLabel(r.day,true)+'</p><div class="two"><button class="secondary" data-close>Cancel</button><button class="danger" id="confirm">Delete lift</button></div>');
  listen('confirm',()=>{
   panel.close();db.records=db.records.filter(v=>v.id!==r.id);save();setInitial();render();
   say('Lift removed.','Undo',()=>{db.records.push(r);save();setInitial();render()})
  })
 });
}
function chart(days){
 const values=days.map(weightInUnit), hi=Math.max(...values), low=Math.min(...values);
 const spread=Math.max(5,(hi-low)*.19);
 const bottom=Math.max(0,Math.floor(low-spread)),top=Math.ceil(hi+spread);
 const x=i=>values.length===1?50:2+96*i/(values.length-1), y=v=>100-((v-bottom)/(top-bottom))*100;
 const points=values.map((v,i)=>x(i)+','+y(v)).join(' ');
 const grid=[0,1,2,3,4].map(i=>'<span class="axis" style="top:'+i*25+'%"><span>'+format(Math.round((top-i*(top-bottom)/4)*10)/10)+'</span></span>').join('');
 const dots=values.map((v,i)=>'<button class="point" data-pt="'+i+'" style="left:'+x(i)+'%;top:'+y(v)+'%" aria-label="'+dateLabel(days[i].day,true)+' '+measure(v)+'" title="'+dateLabel(days[i].day,true)+' · '+measure(v)+'"></button>').join('');
 const labels=[...new Set([0,Math.floor((values.length-1)/2),values.length-1])].map(i=>'<span style="left:'+x(i)+'%">'+dateLabel(days[i].day)+'</span>').join('');
 return '<div class="chart">'+grid+'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff7845" stop-opacity=".25"/><stop offset="1" stop-color="#ff7845" stop-opacity="0"/></linearGradient></defs><polygon points="'+x(0)+',100 '+points+' '+x(days.length-1)+',100" fill="url(#fill)"/><polyline points="'+points+'" stroke="#fa5628" fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>'+dots+'<div class="xlabels">'+labels+'</div></div>'
}
function progress(){
 const start=new Date();start.setDate(start.getDate()-(Number(range)||1)+1);
 const records=ordered(db.records).filter(r=>r.lift===db.lift&&(range==='all'||r.day>=dateKey(start)));
 const map=new Map;
 records.forEach(r=>{if(beats(r,map.get(r.day)))map.set(r.day,r)});
 const days=[...map.values()],highest=pr(),diff=days.length>1?weightInUnit(days.at(-1))-weightInUnit(days[0]):null;
 const metric=(name,value)=>'<div class="metric"><span>'+name+'</span><b>'+value+'</b></div>';
 let content='<div class="view-head"><h1>Progress</h1>'+select('progress-lift','Exercise',tableOfLifts(db.lift))+'</div>';
 const book=recordBook(db.records);
 content+='<button id="progress-level" class="evo-link">'+icon('muscle')+'Level '+book.level+'<span>'+book.gains.size+(book.gains.size===1?' record beaten':' records beaten')+'</span>'+icon('down')+'</button>';
 if(!highest){
  content+=emptyState('No '+db.lift.toLowerCase()+' data yet','Log your first lift to start tracking your personal best.')
 }else{
  content+='<div class="summary">'+metric('All-time PR',measure(weightInUnit(highest)))+metric('Sets logged',records.length)+metric('Change',diff==null?'—':(diff>0?'+':'')+measure(diff))+'</div><div class="graph-head"><h2>Daily best</h2>'+select('period','Time period',['all','30','90'].map(s=>'<option value="'+s+'" '+(range===s?'selected':'')+'>'+(s==='all'?'All time':s+' days')+'</option>').join(''))+'</div>';
  content+=!days.length?'<p class="subtle">No lifts in this period. Choose All time to see every set.</p>':'<p id="point-label" class="subtle" aria-live="polite"></p>'+chart(days)+'<p class="note">'+(days.length===1?'Log a lift on another day to see your trend.':'Change compares the first and last training days shown.')+'</p>';
  content+='<button class="secondary wide" id="pr-check">'+icon('trophy')+'View personal best</button>'
 }
 el('other-page').innerHTML=content;
 listen('progress-level',evolution);
 el('progress-lift').onchange=e=>activate(e.target.value);
 if(el('start'))listen('start',()=>showPage('lift'));
 if(el('pr-check'))listen('pr-check',showPR);
 if(el('period'))el('period').onchange=e=>{range=e.target.value;progress()};
 if(el('point-label')){
  const updatePoint=i=>{const d=days[i];el('point-label').textContent=dateLabel(d.day,true)+' · '+measure(weightInUnit(d))+' × '+d.reps;$$('.point').forEach((b,j)=>b.classList.toggle('selected',j===i))};
  $$('.point').forEach((b,i)=>{b.onfocus=b.onmouseenter=b.onclick=()=>updatePoint(i)});updatePoint(days.length-1)
 }
}
function settings(){
 modal('Settings','<form id="prefs-form"><label>Bar weight ('+db.unit+')<input type="number" id="bar-weight" min="0" max="100" step=".01" value="'+bar()+'" inputmode="decimal" required></label><p class="subtle">This is included in the total. Use zero for a load without a bar.</p><label class="toggle">Snow and celebrations<input type="checkbox" id="motion" '+(db.motion?'checked':'')+'></label><label class="toggle">Roar on new PRs<input type="checkbox" id="roar" '+(db.roar?'checked':'')+'></label><p class="subtle" id="roar-help" role="status">Beat your best weight for an exercise to hear the wolf after your last rep.</p><div class="two"><button type="button" id="test-roar" class="secondary">Test roar</button><button class="primary" type="submit">Save settings</button></div></form><div class="backup-area"><h3>Your data</h3><p class="subtle">Your lifts stay in this browser. Export a backup before clearing site data or switching devices.</p><div class="two"><button class="secondary" id="export">Export backup</button><button class="secondary" id="import">Restore backup</button></div></div>');
 listen('test-roar',async()=>{
  const help=el('roar-help');
  prepareRoar();
  const ok=await playRoar();
  help.textContent=ok?'Playing the wolf’s roar.':'Sound unavailable. Check browser audio permissions and try again.'
 });
 el('prefs-form').onsubmit=e=>{
  e.preventDefault();const value=el('bar-weight').valueAsNumber,current=amount();db.motion=el('motion').checked;
  db.roar=el('roar').checked;if(!db.roar)stopRoar();
  if(value!==bar()){
   db.bars[db.unit]=value;
   if(total(value,plates)>MAX[db.unit])plates=loadPlan(current,value,db.unit);
   undoStack=[]
  }
  panel.close();save();render();say('Settings saved.')
 };
 listen('export',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='PeakPal-'+dateKey()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)});
 listen('import',()=>el('backup').click());
}
el('backup').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>20000000)throw Error();
  const data=cleanDB(JSON.parse(await f.text()));
  modal('Restore backup?','<p class="subtle">This replaces the '+db.records.length+' saved sets in this browser with '+data.records.length+' sets and settings from your backup.</p><div class="two"><button class="secondary" data-close>Cancel</button><button class="primary" id="replace">Restore</button></div>');
  listen('replace',()=>{db=data;failedRead=false;filter='';range='all';save();panel.close();setInitial();render();say('Backup restored.')})
 }catch{modal('Cannot restore file','<p class="subtle">Choose an unmodified PeakPal JSON backup under 20 MB.</p><button class="secondary wide" id="again">Try again</button>');listen('again',settings)}
};
function render(){
 document.body.classList.toggle('still',!db.motion);
 $$('[data-unit]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.unit===db.unit)));
 if(page==='lift'){rack();showBar()}else if(page==='history')history();else progress();
}
function showPage(next){
 cancelVictory();page=next;document.body.dataset.page=page;
 el('lift-page').hidden=page!=='lift';el('other-page').hidden=page==='lift';
 $$('.tabs button').forEach(b=>{if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 el('toast').hidden=true;render();scrollTo(0,0)
}
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
$$('[data-page]').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$$('[data-unit]').forEach(b=>b.onclick=()=>{
 const to=b.dataset.unit;if(to===db.unit)return;
 const converted=cvt(amount(),db.unit,to);db.unit=to;save();
 const next=Math.min(MAX[to],Math.max(bar(),converted));plates=loadPlan(next,bar(),to);undoStack=[];render();
 if(next!==converted)say('Load set to '+measure(next)+' to fit this bar.')
});
listen('exercise',exercisePicker);listen('weight',weightInput);listen('best',showPR);listen('level',evolution);
listen('pal-touch',showBreakdown);listen('log',logLift);listen('settings',settings);
listen('add',()=>update(Math.min(MAX[db.unit],amount()+step())));
listen('subtract',()=>update(Math.max(bar(),amount()-step())));
listen('reset',()=>change([]));
listen('undo',()=>{if(undoStack.length){plates=undoStack.pop();showBar()}});
listen('less-reps',()=>setReps(+el('reps').value-1));listen('more-reps',()=>setReps(+el('reps').value+1));
el('reps').onfocus=e=>e.target.select();
el('reps').oninput=e=>{const v=e.target.value.replace(/\D/g,'');e.target.value=v;el('less-reps').disabled=+v<=1;el('more-reps').disabled=+v>=999};
el('reps').onchange=e=>setReps(e.target.value);
el('figure').addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(!b)return;const list=[...plates];list.splice(+b.dataset.remove,1);change(list)});
window.addEventListener('storage',e=>{if(e.key!==key||!e.newValue)return;try{const incoming=cleanDB(JSON.parse(e.newValue));playback?.cancel();stopRoar();db=incoming;filter='';panel.close();setInitial();render();say('Records updated from another tab.')}catch{}});
for(let i=0;i<40;i++){
 const dot=document.createElement('b'),size=1.5+3*(i*17%41)/41;
 dot.style.cssText='height:'+size+'px;width:'+size+'px;top:'+(i*7.17%66-5)+'%;left:'+(i*13.719%100)+'%;animation-delay:-'+(i*1.3%12)+'s;animation-duration:'+(10+i%9)+'s';
 el('snow').appendChild(dot)
}
setInitial();showPage(page);
const fitStage=()=>{
 const stage=$('.stage'),height=stage.getBoundingClientRect().height;
 if(height>0)el('figure').style.setProperty('--fit',height*(innerWidth<=700?2.16:2.07)+'px')
};
fitStage();
new ResizeObserver(fitStage).observe($('.stage'));
