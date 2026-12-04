/* NIRVO School Feature — short cinematic text-led presentation */
(() => {
  const launch = document.getElementById('nirvoEventLaunch');
  const dialog = document.getElementById('nirvoEventDialog');
  if (!launch || !dialog) return;
  const scenes = [
    {overline:'LMHS PALLIKUNNU  ·  SCHOOL FEATURE',title:'A DAY TO <em>REMEMBER</em>',subtitle:'Some days become part of a school’s story. Today, our school community marks a special occasion.',tag:'A MOMENT IN OUR SCHOOL JOURNEY'},
    {overline:'TODAY  ·  A SPECIAL VISIT',title:'A VISIT THAT <em>MATTERS</em>',subtitle:'A special visit by our Parish Priest to LMHS Pallikkunnu — an occasion for reflection, connection and shared memories.',tag:'PARISH PRIEST · SCHOOL COMMUNITY'},
    {overline:'LMHS PALLIKKUNNU',title:'TOGETHER, WE <em>GROW</em>',subtitle:'A school is shaped by the people, values and moments that bring its community together. May today leave a positive memory with every learner.',tag:'CREATE · LEARN · INSPIRE'},
    {overline:'NIRVO  ·  SCHOOL FEATURE',title:'THE STORY <em>CONTINUES</em>',subtitle:'LMHS Pallikkunnu. A community of learners, experiences and new beginnings.',tag:'END OF FEATURE'}
  ];
  const overline = document.getElementById('nirvoEventOverline');
  const title = document.getElementById('nirvoEventTitle');
  const subtitle = document.getElementById('nirvoEventSubtitle');
  const tag = document.getElementById('nirvoEventTag');
  const progress = document.getElementById('nirvoEventProgress');
  const counter = document.getElementById('nirvoEventCounter');
  const pause = document.getElementById('nirvoEventPause');
  const replay = document.getElementById('nirvoEventReplay');
  const close = document.getElementById('nirvoEventClose');
  let index = 0, timer = null, paused = false, startedAt = 0, remaining = 6500;
  const duration = 6500;
  function render(i) {
    index = Math.max(0, Math.min(scenes.length - 1, i));
    const s = scenes[index];
    overline.textContent = s.overline;
    title.innerHTML = s.title;
    subtitle.textContent = s.subtitle;
    tag.textContent = s.tag;
    counter.textContent = String(index + 1).padStart(2,'0') + ' / ' + String(scenes.length).padStart(2,'0');
    progress.style.width = (index / scenes.length * 100) + '%';
    const content = dialog.querySelector('.nirvo-event-content');
    content.style.animation = 'none';
    void content.offsetWidth;
    content.style.animation = '';
  }
  function stop(){ if(timer) clearTimeout(timer); timer=null; }
  function schedule(ms=duration){
    stop(); remaining=ms; startedAt=Date.now();
    timer=setTimeout(()=>{ if(index < scenes.length-1){render(index+1);schedule();} else {progress.style.width='100%';pause.textContent='Replay';}},ms);
  }
  function start(){paused=false;pause.textContent='Pause';render(0);schedule();}
  function open(){if(!dialog.open)dialog.showModal();document.body.style.overflow='hidden';start();}
  function shut(){stop();dialog.close();document.body.style.overflow='';}
  launch.addEventListener('click',open);
  close.addEventListener('click',shut);
  dialog.addEventListener('click',e=>{if(e.target===dialog)shut();});
  pause.addEventListener('click',()=>{
    if(index===scenes.length-1){start();return;}
    if(!paused){remaining=Math.max(0,remaining-(Date.now()-startedAt));stop();paused=true;pause.textContent='Resume';}
    else{paused=false;pause.textContent='Pause';schedule(remaining);}
  });
  replay.addEventListener('click',start);
  dialog.addEventListener('cancel',()=>{stop();document.body.style.overflow='';});
})();
