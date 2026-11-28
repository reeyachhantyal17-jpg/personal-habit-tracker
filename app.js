'use strict';
const KEY = 'personalHabitTracker.v1';
const $ = id => document.getElementById(id);
let state = load();
let editing = null;
function blank(){ return {habits:[],completions:[]}; }
function validDate(s){ if(typeof s !== 'string'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(s))return false; const d=new Date(s+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s; }
function validate(data){
 if(!data||!Array.isArray(data.habits)||!Array.isArray(data.completions)||data.habits.length>10000||data.completions.length>200000)throw Error('Invalid backup structure or file too large.');
 const ids=new Set();
 for(const h of data.habits){if(!h||typeof h.id!=='string'||!h.id||ids.has(h.id)||typeof h.name!=='string'||!h.name.trim()||h.name.length>80||!['daily','weekly'].includes(h.frequency)||typeof h.createdAt!=='string'||!validDate(h.createdAt.slice(0,10)))throw Error('Invalid habit record.');ids.add(h.id);}
 const records=new Set();
 for(const c of data.completions){if(!c||typeof c.habitId!=='string'||!ids.has(c.habitId)||!validDate(c.date))throw Error('Invalid completion record.');const k=c.habitId+'|'+c.date;if(records.has(k))throw Error('Duplicate completion record.');records.add(k);}
 return {habits:data.habits.map(h=>({id:h.id,name:h.name.trim(),frequency:h.frequency,createdAt:h.createdAt})),completions:data.completions.map(c=>({habitId:c.habitId,date:c.date}))};
}
function load(){try{const raw=localStorage.getItem(KEY);return raw?validate(JSON.parse(raw)):blank();}catch(e){console.warn('Unable to load saved data',e);return blank();}}
function save(next){try{localStorage.setItem(KEY,JSON.stringify(next));state=next;render();return true;}catch(e){notice('Could not save. Check browser storage settings or space.','error');return false;}}
function notice(msg,type=''){const el=$('notice');el.textContent=msg;el.className=type;}
function localDay(date=new Date()){const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0');return `${y}-${m}-${d}`;}
function shiftDay(day,n){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function weekStart(day){const d=new Date(day+'T12:00:00Z');const offset=(d.getUTCDay()+6)%7;return shiftDay(day,-offset);}
function period(day,freq){return freq==='weekly'?weekStart(day):day;}
function completed(h,day=localDay()){return state.completions.some(c=>c.habitId===h.id&&period(c.date,h.frequency)===period(day,h.frequency));}
function streak(h){const dates=new Set(state.completions.filter(c=>c.habitId===h.id).map(c=>period(c.date,h.frequency)));let cursor=period(localDay(),h.frequency),step=h.frequency==='weekly'?7:1;if(!dates.has(cursor))cursor=shiftDay(cursor,-step);let count=0;while(dates.has(cursor)){count++;cursor=shiftDay(cursor,-step);}return count;}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function button(text,fn,cls=''){const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;}
function empty(text){return el('p','empty',text);}
function render(){
 const due=state.habits.length,done=state.habits.filter(h=>completed(h)).length;
 $('due').textContent=due;$('completed').textContent=done;$('percent').textContent=due?Math.round(done/due*100)+'%':'0%';$('fill').style.width=(due?done/due*100:0)+'%';
 const list=$('habits');list.replaceChildren();if(!due)list.append(empty('No habits yet. Click “Add Habit” to get started.'));
 for(const h of state.habits){const card=el('article','habit');const info=el('div');info.append(el('h3','',h.name),el('p','muted',h.frequency==='daily'?'Daily habit':'Weekly habit'));const actions=el('div','actions');const isDone=completed(h);actions.append(button(isDone?'✓ Completed':'Mark Done',()=>toggle(h),isDone?'done':''),button('Edit',()=>openEditor(h)),button('Delete',()=>removeHabit(h)));card.append(info,actions);list.append(card);}
 const history=$('history-content');history.replaceChildren();const ordered=[...state.completions].sort((a,b)=>b.date.localeCompare(a.date));if(!ordered.length)history.append(empty('No completions recorded yet.'));for(const c of ordered){const h=state.habits.find(h=>h.id===c.habitId);const card=el('article','record');card.append(el('h3','',h?h.name:'Unknown habit'),el('span','muted',c.date));history.append(card);}
 const progress=$('progress-content');progress.replaceChildren();if(!due)progress.append(empty('Add a habit to see your streaks.'));for(const h of state.habits){const count=state.completions.filter(c=>c.habitId===h.id).length;const card=el('article','record');const left=el('div');left.append(el('h3','',h.name),el('p','muted',`${count} total completions · ${h.frequency}`));card.append(left,el('strong','',`${streak(h)} ${h.frequency==='weekly'?'week':'day'} streak`));progress.append(card);}
}
function toggle(h){const today=localDay();if(completed(h,today)){notice('This habit is already completed for the current '+(h.frequency==='weekly'?'week.':'day.'));return;}const next={...state,completions:[...state.completions,{habitId:h.id,date:today}]};if(save(next))notice(`Completed: ${h.name}`);}
function removeHabit(h){if(!confirm(`Delete “${h.name}” and its completion history?`))return;const next={habits:state.habits.filter(x=>x.id!==h.id),completions:state.completions.filter(c=>c.habitId!==h.id)};if(save(next))notice('Habit deleted.');}
function openEditor(h=null){editing=h?.id??null;$('form-title').textContent=h?'Edit Habit':'Add Habit';$('name').value=h?.name??'';$('frequency').value=h?.frequency??'daily';$('editor').showModal();$('name').focus();}
$('add').addEventListener('click',()=>openEditor());$('cancel').addEventListener('click',()=>$('editor').close());
$('form').addEventListener('submit',e=>{e.preventDefault();const name=$('name').value.trim(),frequency=$('frequency').value;if(!name||name.length>80||!['daily','weekly'].includes(frequency)){notice('Enter a valid habit name and frequency.','error');return;}let next;if(editing){next={...state,habits:state.habits.map(h=>h.id===editing?{...h,name,frequency}:h)};}else{const h={id:crypto.randomUUID(),name,frequency,createdAt:new Date().toISOString()};next={...state,habits:[...state.habits,h]};}if(save(next)){$('editor').close();notice(editing?'Habit updated.':'Habit added.');}});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(t=>{t.removeAttribute('aria-current');});b.setAttribute('aria-current','page');for(const id of ['dashboard','history','progress'])$(id).hidden=id!==b.dataset.tab;}));
$('export').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`habit-tracker-backup-${localDay()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notice('Backup downloaded.');});
$('import').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5*1024*1024)throw Error('File exceeds the 5 MiB import limit.');const data=validate(JSON.parse(await file.text()));if(!confirm('Importing will replace your current habits and history. Continue?'))return;if(save(data))notice('Backup imported successfully.');}catch(err){notice('Import failed: '+err.message,'error');}finally{e.target.value='';}});
render();
