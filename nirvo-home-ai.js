(() => {
'use strict';
const $=id=>document.getElementById(id);
const profileKey='nirvo-profile';
const welcome=$('nirvoWelcome');
const safe=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function readProfile(){try{return JSON.parse(localStorage.getItem(profileKey)||'null')}catch{return null}}
function selectedProfile(){
 const p=readProfile()||{},form=$('examForm');
 return {
  name:form?.elements.name?.value||p.name||'',
  cls:form?.elements.class?.value||p.cls||'Class 10',
  board:form?.elements.board?.value||p.board||'Kerala State'
 };
}
function renderWelcome(){
 if(!welcome)return;
 const p=selectedProfile(),name=p.name.trim();
 $('nirvoWelcomeTitle').textContent='Hi, '+(name||'Learner')+'! What would you like to do today?';
 $('nirvoWelcomeMeta').textContent=p.cls+' · '+p.board+' · Your study space is ready.';
 $('nirvoWelcomeMemory').textContent='Student profile and study progress are saved in this browser on this device. Cloud AI memory is not enabled.';
}
function syncSelectors(source){
 const form=$('examForm'),smart=$('smartClass'),smartBoard=$('smartBoard'),chat=$('chatClass'),chatBoard=$('chatBoard');
 const cls=source?.cls||form?.elements.class?.value||smart?.value||chat?.value||'Class 10';
 const board=source?.board||form?.elements.board?.value||smartBoard?.value||chatBoard?.value||'Kerala State';
 if(form){if([...form.elements.class.options].some(o=>o.value===cls))form.elements.class.value=cls;if([...form.elements.board.options].some(o=>o.value===board))form.elements.board.value=board;}
 if(smart){const changed=smart.value!==cls;if([...smart.options].some(o=>o.value===cls))smart.value=cls;if(smartBoard&&[...smartBoard.options].some(o=>o.value===board))smartBoard.value=board;if(changed)smart.dispatchEvent(new Event('change'));}
 if(chat){const changed=chat.value!==cls;if([...chat.options].some(o=>o.value===cls))chat.value=cls;if(chatBoard&&[...chatBoard.options].some(o=>o.value===board))chatBoard.value=board;if(changed)chat.dispatchEvent(new Event('change'));}
 renderWelcome();
}
document.addEventListener('DOMContentLoaded',()=>{
 const p=readProfile();if(p?.cls)syncSelectors(p);
 renderWelcome();
 $('examForm')?.addEventListener('change',()=>{const f=$('examForm');syncSelectors({cls:f.elements.class.value,board:f.elements.board.value})});
 $('smartClass')?.addEventListener('change',()=>syncSelectors({cls:$('smartClass').value,board:$('smartBoard')?.value}));
 $('smartBoard')?.addEventListener('change',()=>syncSelectors({cls:$('smartClass')?.value,board:$('smartBoard').value}));
 $('chatClass')?.addEventListener('change',()=>syncSelectors({cls:$('chatClass').value,board:$('chatBoard')?.value}));
 $('chatBoard')?.addEventListener('change',()=>syncSelectors({cls:$('chatClass')?.value,board:$('chatBoard').value}));
 document.addEventListener('nirvo:profile',e=>{if(e.detail?.profile)syncSelectors(e.detail.profile);else renderWelcome()});
 document.addEventListener('nirvo:auth',renderWelcome);
 document.querySelectorAll('[data-nirvo-prompt]').forEach(b=>b.addEventListener('click',()=>{
  const input=$('chatInput');if(!input)return;
  input.value=b.dataset.nirvoPrompt;input.focus();$('tutor')?.scrollIntoView({behavior:'smooth',block:'start'});
 }));
 // Full-screen focus room: the timer keeps running, but this cannot lock Android or other tabs.
 const start=$('focusStart'),overlay=$('nirvoFocusOverlay'),exit=$('nirvoFocusExit');
 function openFocus(){
  if(!overlay)return;
  overlay.hidden=false;document.body.classList.add('nirvo-focus-active');
  const box=overlay.querySelector('.nirvo-focus-clock');
  const sync=()=>{const clock=$('focusClock');if(box&&clock)box.textContent=clock.textContent};
  sync();window.nirvoFocusSync=sync;
  const shell=overlay;
  if(shell.requestFullscreen){shell.requestFullscreen().catch(()=>{});}
 }
 function closeFocus(){
  if(!overlay)return;overlay.hidden=true;document.body.classList.remove('nirvo-focus-active');
  if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
 }
 start?.addEventListener('click',()=>{
  const state=$('focusStatus')?.textContent||'';
  if(state.includes('You are in a focus session'))openFocus();
  else if(state.toLowerCase().includes('paused'))closeFocus();
 });
 exit?.addEventListener('click',closeFocus);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay&&!overlay.hidden){/* Keep the focus room visible if browser fullscreen is exited. */}});
 document.addEventListener('fullscreenchange',()=>{if(overlay&&!overlay.hidden&&window.nirvoFocusSync)window.nirvoFocusSync()});
 setInterval(()=>{if(overlay&&!overlay.hidden)window.nirvoFocusSync?.()},500);
});
})();
