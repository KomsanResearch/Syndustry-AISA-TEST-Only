'use strict';
// Optional, non-blocking examination encouragement. No RPC, score or timer changes.
const bunnyPrefs=new Map(),bunnyMilestones=new WeakMap(),bunnyCelebrated=new WeakSet();
const bunnyPending=new Set();
let bunnyHideTimer=null,bunnyVisible=false;
const bunnyAssetCache=new Map();
function bunnyPreload(){if(!bunnyEnabled()||typeof Image!=='function')return;const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;for(const src of reduced?['cheer-bunny-still.png','celebration-bunny-still.png']:['cheer-bunny.gif','celebration-bunny.gif']){if(!bunnyAssetCache.has(src)){const im=new Image();im.src=src;bunnyAssetCache.set(src,im)}}}
function bunnyKey(){return 'syndustry-aisa-test-bunny-v35:'+String(account?.email||'unknown').toLowerCase()}
function bunnyEnabled(){const k=bunnyKey();if(bunnyPrefs.has(k))return bunnyPrefs.get(k);let v=true;try{v=localStorage.getItem(k)!=='off'}catch{}bunnyPrefs.set(k,v);return v}
function bunnyControlHTML(){return '<label class="bunny-preference"><input type="checkbox" data-bunny-pref '+(bunnyEnabled()?'checked':'')+'><span>แสดงกระต่ายให้กำลังใจ</span></label>'}
function bunnySyncControls(){document.querySelectorAll('[data-bunny-pref]').forEach(e=>{e.checked=bunnyEnabled();e.onchange=()=>bunnySetEnabled(e.checked)})}
function bunnySetEnabled(v){const k=bunnyKey();bunnyPrefs.set(k,!!v);try{localStorage.setItem(k,v?'on':'off')}catch{}if(!v)bunnyReset();else bunnyPreload();bunnySyncControls()}
function bunnyHide(){if(bunnyHideTimer!==null){clearTimeout(bunnyHideTimer);bunnyHideTimer=null}const host=document.getElementById('bunnyHost');if(host){const focusInside=host.contains(document.activeElement);host.hidden=true;host.innerHTML='';if(focusInside)document.querySelector('[data-bunny-pref]')?.focus({preventScroll:true})}bunnyVisible=false}
function bunnyReset(){for(const id of bunnyPending)clearTimeout(id);bunnyPending.clear();bunnyHide()}
function bunnyShow(s,final){
 if(session!==s||!bunnyEnabled()||document.hidden||(!final&&(screen!=='exam'||s.expired||s.submitting))||(final&&screen!=='result'))return;
 const host=document.getElementById('bunnyHost');if(!host)return;
 bunnyHide();
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const image=final?(reduced?'celebration-bunny-still.png':'celebration-bunny.gif'):(reduced?'cheer-bunny-still.png':'cheer-bunny.gif');
 const phrase=final?'เย้ ๆ ทำเสร็จแล้ว เก่งมากค่ะ':'สู้ ๆ นะ';
 host.innerHTML='<div class="bunny-card '+(final?'bunny-final':'')+'"><div class="bunny-visual">'+(final?'<p class="bunny-speech" role="status">'+phrase+'</p>':'<span class="bunny-sr-only" role="status">'+phrase+'</span>')+'<img class="bunny-art" src="'+image+'" alt="" width="352" height="352"></div><div class="bunny-actions"><button type="button" class="bunny-action" id="bunnyClose">ปิด</button><button type="button" class="bunny-action" id="bunnyDisable">ไม่แสดงกระต่ายอีก</button></div></div>';
 host.hidden=false;bunnyVisible=true;
 document.getElementById('bunnyClose').onclick=bunnyHide;
 document.getElementById('bunnyDisable').onclick=()=>bunnySetEnabled(false);
 bunnyHideTimer=setTimeout(bunnyHide,final?10000:5000);
}
function bunnyObserve(s){
 if(!s||screen!=='exam')return;
 if(s.expired||s.submitting){bunnyReset();return}
 const count=s.answers.filter(a=>a!==null).length;
 const last=bunnyMilestones.get(s)||0;
 const reached=Math.floor(count/10);
 if(reached>last)bunnyMilestones.set(s,reached);
 // The final question is celebrated only on successful result, never twice.
 if(count===s.questions.length){bunnyReset();return}
 if(reached<=last||!bunnyEnabled())return;
 // A distinct-answer milestone is consumed once. Re-rendering or changing an
 // already answered choice cannot re-trigger it.
 const id=setTimeout(()=>{bunnyPending.delete(id);if(session===s&&s.answers.filter(a=>a!==null).length<s.questions.length)bunnyShow(s,false)},s.mode==='practice'?5000:2000);
 bunnyPending.add(id);
}
function bunnyFinish(s){
 bunnyReset();if(!s||bunnyCelebrated.has(s))return;bunnyCelebrated.add(s);
 if(s.answers.length===s.questions.length&&s.answers.length>0&&s.answers.every(a=>a!==null))bunnyShow(s,true);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)bunnyReset()});
