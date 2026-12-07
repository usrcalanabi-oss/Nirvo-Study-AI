(() => {
'use strict';
const section=document.getElementById('sc-weightage');
const form=document.getElementById('examForm');
if(!section||!form)return;
function sync(){
 const cls=form.elements.class?.value||'';
 const board=form.elements.board?.value||'';
 let profile=null;try{profile=JSON.parse(localStorage.getItem('nirvo-profile')||'null')}catch{}
 const hasStudentProfile=Boolean(profile?.name&&profile?.cls&&profile?.board);
 const show=hasStudentProfile&&cls==='Class 10'&&board==='Kerala State';
 section.hidden=!show;
 section.setAttribute('aria-hidden',String(!show));
}
form.elements.class?.addEventListener('change',sync);
form.elements.board?.addEventListener('change',sync);
document.addEventListener('nirvo:profile',sync);
document.addEventListener('nirvo:auth',sync);
window.addEventListener('storage',sync);
try{
 const p=JSON.parse(localStorage.getItem('nirvo-profile')||'null');
 if(p?.cls&&p?.board){form.elements.class.value=p.cls;form.elements.board.value=p.board;}
}catch{}
sync();
})();