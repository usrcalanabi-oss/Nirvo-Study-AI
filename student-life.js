(() => {
const $=id=>document.getElementById(id), store='nirvo-student-life-v1';
const quotes={
en:['Small steps every day become big changes.','Your future is built by what you practise today.','Progress is better than perfection.','Start where you are. Use what you have. Do what you can.'],
ml:['ഓരോ ദിവസവും ചെയ്യുന്ന ചെറിയ ശ്രമങ്ങളാണ് വലിയ മാറ്റങ്ങൾ സൃഷ്ടിക്കുന്നത്.','ഇന്നത്തെ പരിശ്രമമാണ് നാളെയുടെ ആത്മവിശ്വാസം.','പൂർണ്ണതയല്ല, സ്ഥിരമായ പുരോഗതിയാണ് പ്രധാനം.'],
hi:['हर दिन के छोटे कदम बड़े बदलाव लाते हैं।','आज की मेहनत कल का आत्मविश्वास बनती है।','पूर्णता नहीं, लगातार प्रगति मायने रखती है।'],
ta:['ஒவ்வொரு நாளின் சிறிய முயற்சியும் பெரிய மாற்றத்தை உருவாக்கும்.','இன்றைய முயற்சி நாளைய நம்பிக்கை.','முழுமையை விட தொடர்ச்சியான முன்னேற்றம் முக்கியம்.'],
kn:['ಪ್ರತಿದಿನದ ಸಣ್ಣ ಪ್ರಯತ್ನಗಳು ದೊಡ್ಡ ಬದಲಾವಣೆಯನ್ನು ತರುತ್ತವೆ.','ಇಂದಿನ ಪರಿಶ್ರಮ ನಾಳೆಯ ಆತ್ಮವಿಶ್ವಾಸ.','ಪೂರ್ಣತೆಯಿಗಿಂತ ನಿರಂತರ ಪ್ರಗತಿ ಮುಖ್ಯ.']
};
const ideas=['Learn one useful skill for 15 minutes today.','Teach a family member one thing you learned.','Make a tiny budget: needs, savings and wants.','Try a 10-minute walk without scrolling.','Write one question you want to investigate this week.','Organise tomorrow’s books and set one clear goal.','Watch one science explanation, then explain it in your own words.'];
let seconds=0,phone=0;
try{const d=JSON.parse(localStorage.getItem(store)||'{}');seconds=d.seconds||0;phone=d.phone||0;}catch{}
const now=new Date(),today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
try{const d=JSON.parse(localStorage.getItem(store)||'{}');if(d.day!==today){seconds=0;phone=0;}}catch{}
function persist(){try{localStorage.setItem(store,JSON.stringify({day:today,seconds,phone}))}catch{}}
function tick(){if(!document.hidden&&document.hasFocus()){seconds++;persist()}const h=String(Math.floor(seconds/3600)).padStart(2,'0'),m=String(Math.floor(seconds%3600/60)).padStart(2,'0'),s=String(seconds%60).padStart(2,'0');$('nirvoScreenTime').textContent=h+':'+m+':'+s;$('screenStatus').textContent=(document.hidden||!document.hasFocus())?'Paused while NIRVO is hidden or not focused.':'Counting while this NIRVO tab is visible and focused.'}
setInterval(tick,1000);document.addEventListener('visibilitychange',tick);tick();
$('phoneScreenTime').value=phone||'';$('phoneScreenSummary').textContent=phone?'Manual Android screen-time entry: '+phone+' minutes today.':'Enter the total shown in Android Settings → Digital Wellbeing.';
$('savePhoneTime').addEventListener('click',()=>{const n=Number($('phoneScreenTime').value);if(!Number.isFinite(n)||n<0||n>1440)return alert('Enter minutes from 0 to 1440.');phone=n;persist();$('phoneScreenSummary').textContent='Saved manually: '+phone+' minutes today. This number comes from your Android report.'});
function quote(){const l=$('lifeQuoteLanguage').value,list=quotes[l]||quotes.en;const index=Math.floor(Date.now()/86400000)%list.length;$('dailyQuote').textContent=list[index];$('quoteAuthor').textContent='— NIRVO daily reminder';}
$('lifeQuoteLanguage').addEventListener('change',quote);quote();
function idea(){const index=Math.floor(Math.random()*ideas.length);$('dailyIdea').textContent=ideas[index]}
$('newDailyIdea').addEventListener('click',idea);idea();
/* After-school reset checklist, saved locally for the current day */
const resetStore='nirvo-after-school-reset-v1';
const resetToday=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let resetData={day:resetToday(),items:{}};
try{const saved=JSON.parse(localStorage.getItem(resetStore)||'{}');if(saved.day===resetToday())resetData={...resetData,...saved}}catch{}
function renderReset(){
 const checks=[...document.querySelectorAll('[data-reset]')];
 checks.forEach(c=>c.checked=!!resetData.items[c.dataset.reset]);
 const done=checks.filter(c=>c.checked).length;
 $('lifeResetBar').style.width=(done/checks.length*100)+'%';
 $('lifeResetProgressText').textContent=done+' of '+checks.length+' steps complete';
 $('resetDateLabel').textContent='TODAY · '+done+'/'+checks.length;
}
document.querySelectorAll('[data-reset]').forEach(c=>c.addEventListener('change',()=>{
 resetData.items[c.dataset.reset]=c.checked;
 try{localStorage.setItem(resetStore,JSON.stringify(resetData))}catch{}
 renderReset();
}));
renderReset();
const plans={
balanced:['5 min brisk walk in place','3 min gentle squats or sit-to-stands','3 min wall push-ups','4 min easy stretching'],
walk:['2 min gentle warm-up','10 min comfortable walk or jog','3 min cool-down walk and stretches'],
bodyweight:['3 min warm-up','2 rounds: 8 chair squats, 6 wall push-ups, 10 calf raises','Finish with 3 min gentle stretching'],
stretch:['Neck and shoulder mobility','Gentle side reaches and hip circles','Calf, hamstring and back stretches without forcing'],
sports:['5 min warm-up','10 min easy skill practice or ball control','5 min cool-down and hydration'],
rest:['Recovery day: relaxed walk if comfortable','Gentle mobility only if it feels good','Prioritise sleep, water and recovery']
};
function buildWorkout(){
const type=$('workoutType').value,duration=Number($('workoutDuration').value),days=Number($('workoutDays').value),when=$('workoutWhen').value;
const labels={morning:'After waking, before getting ready',after:'After school, once you have rested',evening:'Early evening, before it gets too late',flexible:'Choose a free time that does not reduce sleep'};
if(type==='rest'){$('workoutPlan').innerHTML='<b>Recovery plan</b><p>Take a rest day. A comfortable gentle walk is optional. No need to make up missed sessions.</p>';return}
const routine=plans[type];$('workoutPlan').innerHTML='<b>'+days+' days each week · '+duration+' minutes · '+labels[when]+'</b><ul>'+routine.map(x=>'<li>'+x+'</li>').join('')+'</ul><p><b>Weekly rhythm:</b> '+Array.from({length:7},(_,i)=>i<days?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:'').filter(Boolean).join(' · ')+'; other days are rest or gentle movement.</p><small>Scale the routine to your comfort. Do not train through pain or exhaustion.</small>';
}
$('buildWellnessPlan').addEventListener('click',buildWorkout);buildWorkout();
const lifeVideoSearchUrl=()=>{
 const cls=$('lifeVideoClass')?.value||'Class 10',board=$('lifeVideoBoard')?.value||'Kerala State SCERT',subject=$('videoCategory')?.value||'Mathematics',topic=$('lifeVideoTopic')?.value.trim()||'';
 return 'https://www.youtube.com/results?search_query='+encodeURIComponent([cls,board,subject,'lesson explanation',topic].filter(Boolean).join(' '));
};
function setVideoCategory(openOnYouTube=false){
 const url=lifeVideoSearchUrl(),cls=$('lifeVideoClass')?.value||'Class 10',subject=$('videoCategory')?.value||'Mathematics';
 $('lifeVideoFrame').removeAttribute('src');$('videoPreview').hidden=false;
 $('videoCaption').textContent='Ready to find '+cls+' '+subject+' videos. YouTube search results open directly; no pasted link is needed.';
 $('openVideoOnYouTube').href=url;$('openVideoOnYouTube').textContent='Open matching YouTube videos ↗';
 if(openOnYouTube)window.open(url,'_blank','noopener,noreferrer');
}
$('loadVideo').addEventListener('click',()=>setVideoCategory(true));
['lifeVideoClass','lifeVideoBoard','videoCategory','lifeVideoTopic'].forEach(id=>$(id)?.addEventListener('change',()=>setVideoCategory(false)));
$('lifeVideoTopic')?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();setVideoCategory(true)}});
setVideoCategory(false);
function setSpotifyPlaylist(button){
 const id=button.dataset.playlist;
 document.querySelectorAll('.life-music-choice').forEach(x=>{const active=x===button;x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active))});
 $('spotifyFrame').src='https://open.spotify.com/embed/playlist/'+id+'?utm_source=generator&theme=0';
 $('openSpotifyPlaylist').href='https://open.spotify.com/playlist/'+id;
 $('spotifyPreview').hidden=true;
 $('spotifyStatus').textContent='Playlist loaded. Press Play in the Spotify player. If it does not load, open Spotify directly.';
}
document.querySelectorAll('.life-music-choice').forEach(b=>b.addEventListener('click',()=>setSpotifyPlaylist(b)));
const defaultMusic=document.querySelector('.life-music-choice.active')||document.querySelector('.life-music-choice');
if(defaultMusic)setSpotifyPlaylist(defaultMusic);

/* NIRVO Focus Studio: local-first timer, check-ins and reflection */
const plusKey='nirvo-focus-studio-v1';let plus={day:'',habits:{},sessions:0,streak:0,lastDay:'',win:'',improve:''};
try{plus={...plus,...JSON.parse(localStorage.getItem(plusKey)||'{}')}}catch{}
const dateKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const todayKey=dateKey();if(plus.day!==todayKey){plus.day=todayKey;plus.habits={};plus.sessions=0;}
const savePlus=()=>{try{localStorage.setItem(plusKey,JSON.stringify(plus))}catch{}};
const modes={study:25*60,break:5*60,long:15*60};let mode='study',remaining=modes.study,running=false,interval=null;
const clock=$('focusClock'),status=$('focusStatus'),startBtn=$('focusStart');
function paintClock(){clock.textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');startBtn.textContent=running?'Pause':'Start '+(mode==='study'?'focus':'break');}
function setMode(next){mode=next;running=false;clearInterval(interval);remaining=modes[mode];document.querySelectorAll('.focus-mode').forEach(b=>b.classList.toggle('active',b.dataset.focusMode===mode));status.textContent=mode==='study'?'Ready for one focused session?':'Take a comfortable break away from your screen.';paintClock();}
document.querySelectorAll('.focus-mode').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.focusMode)));
startBtn.addEventListener('click',()=>{if(running){running=false;clearInterval(interval);status.textContent='Paused. Resume whenever you are ready.';paintClock();return;}running=true;status.textContent=mode==='study'?'You are in a focus session. One task at a time.':'Break time. Stretch, rest your eyes and move around.';paintClock();interval=setInterval(()=>{remaining=Math.max(0,remaining-1);paintClock();if(remaining===0){running=false;clearInterval(interval);if(mode==='study'){plus.sessions++;savePlus();$('focusSessions').textContent=plus.sessions;status.textContent='Focus session complete. Take a break and celebrate the effort.';}else status.textContent='Break complete. Return only when you feel ready.';paintClock();}},1000);});
$('focusReset').addEventListener('click',()=>{running=false;clearInterval(interval);remaining=modes[mode];status.textContent='Timer reset. Ready when you are.';paintClock();});
function renderHabits(){const checks=[...document.querySelectorAll('[data-habit]')];checks.forEach(c=>c.checked=!!plus.habits[c.dataset.habit]);const n=checks.filter(c=>c.checked).length;$('habitProgressBar').style.width=(n/checks.length*100)+'%';$('habitProgressText').textContent=n+' of '+checks.length+' completed';$('habitStreak').textContent=plus.streak>0?'Consistency streak: '+plus.streak+' day'+(plus.streak===1?'':'s')+'.':'Your consistency streak starts today.';$('focusSessions').textContent=plus.sessions;$('habitDate').textContent=todayKey;}
document.querySelectorAll('[data-habit]').forEach(c=>c.addEventListener('change',()=>{plus.habits[c.dataset.habit]=c.checked;const count=Object.values(plus.habits).filter(Boolean).length;if(count>=4&&plus.lastDay!==todayKey){const y=new Date();y.setDate(y.getDate()-1);const prev=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');plus.streak=plus.lastDay===prev?plus.streak+1:1;plus.lastDay=todayKey;}savePlus();renderHabits();}));
$('weeklyWin').value=plus.win||'';$('weeklyImprove').value=plus.improve||'';$('saveReflection').addEventListener('click',()=>{plus.win=$('weeklyWin').value.trim();plus.improve=$('weeklyImprove').value.trim();savePlus();$('reflectionStatus').textContent='Saved on this device.';});
renderHabits();paintClock();


/* Daily Pulse: local progress, optional reminders, bilingual knowledge and headlines */
const pulseKey='nirvo-daily-pulse-v1';let pulse={day:'',nickname:'',goal:120,done:0,water:45,studyReminder:60,breakReminder:45,history:{},enabled:false};
try{pulse={...pulse,...JSON.parse(localStorage.getItem(pulseKey)||'{}')}}catch{}
const pulseDate=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const pToday=pulseDate();if(pulse.day!==pToday){if(pulse.day&&Number.isFinite(Number(pulse.done)))pulse.history[pulse.day]=Number(pulse.done);pulse.day=pToday;pulse.done=0;}
const pSave=()=>{try{localStorage.setItem(pulseKey,JSON.stringify(pulse))}catch{}};
const p$=id=>document.getElementById(id);
const pLang=()=>document.documentElement.lang==='ml'?'ml':'en';
const pulseText={
en:{title:'Your day,',em:'your progress.',intro:'Set a goal, build healthy reminders and celebrate steady progress.',nick:'Your NIRVO nickname',goal:'Daily study goal',done:'Study minutes completed today',save:'Save today’s progress',chart:'Your last 7 days',chartHint:'Study minutes per day',remEyebrow:'GENTLE REMINDERS',remTitle:'A little care goes a long way.',remCopy:'Notifications work while NIRVO is open. Allow notifications when prompted.',water:'Water reminder',study:'Study goal check-in',brk:'Screen break',enable:'Enable reminders',off:'Off',on:'Reminders are enabled while this page stays open.',permission:'Allow notifications in your browser to enable reminders.',waterTip:'💧 Keep water nearby. Drink when thirsty and take comfortable breaks.',knowledge:'A little knowledge,',knowledgeEm:'every day.',knowledgeIntro:'Explore a small fact and a student-friendly news snapshot without leaving NIRVO.',factEyebrow:'TODAY’S QUICK KNOWLEDGE',factHeading:'Did you know?',another:'Another fact ↻',newsEyebrow:'STUDENT NEWS DESK',newsTitle:'Headlines for curious minds',refresh:'Refresh',loading:'Loading recent headlines…',newsFail:'Headlines are temporarily unavailable. Try refreshing later.',newsFoot:'Headlines are fetched from a public news feed. Read critically and verify important information with trusted sources.',mins:'min',goalReached:'Daily study goal reached. Well done!',studyPing:'Time for a gentle study check-in. Choose one small task.',waterPing:'Water break: pause and have a drink if you are thirsty.',breakPing:'Rest your eyes and move gently for a moment.',factList:[['Octopuses have three hearts.','ഒക്ടോപസിന് മൂന്ന് ഹൃദയങ്ങളുണ്ട്.'],['A day on Venus is longer than its year.','ശുക്രനിലെ ഒരു ദിവസം അവിടുത്തെ ഒരു വർഷത്തേക്കാൾ ദൈർഘ്യമേറിയതാണ്.'],['Honey can remain edible for a very long time when stored properly.','ശരിയായി സൂക്ഷിച്ചാൽ തേൻ വളരെക്കാലം കേടാകാതെ നിലനിൽക്കും.'],['Your brain uses electrical signals to send messages between nerve cells.','നാഡീകോശങ്ങൾ തമ്മിൽ സന്ദേശങ്ങൾ കൈമാറാൻ മസ്തിഷ്കം വൈദ്യുത സിഗ്നലുകൾ ഉപയോഗിക്കുന്നു.'],['Plants use sunlight to make food through photosynthesis.','പ്രകാശസംശ്ലേഷണത്തിലൂടെ സസ്യങ്ങൾ സൂര്യപ്രകാശം ഉപയോഗിച്ച് ആഹാരം നിർമ്മിക്കുന്നു.'],['The Pacific Ocean is the largest ocean on Earth.','ഭൂമിയിലെ ഏറ്റവും വലിയ സമുദ്രം പസഫിക് സമുദ്രമാണ്.'],['Some metals can return to their original shape after bending when heated; these are shape-memory alloys.','ചില ലോഹസങ്കരങ്ങൾ ചൂടാക്കുമ്പോൾ വളഞ്ഞ രൂപത്തിൽ നിന്ന് പഴയ രൂപത്തിലേക്ക് മടങ്ങും; ഇവയെ ഷേപ്പ്-മെമ്മറി അലോയികൾ എന്ന് വിളിക്കുന്നു.']]},
ml:{title:'നിങ്ങളുടെ ദിവസം,',em:'നിങ്ങളുടെ പുരോഗതി.',intro:'ലക്ഷ്യം നിശ്ചയിക്കൂ, ആരോഗ്യകരമായ ഓർമ്മപ്പെടുത്തലുകൾ ക്രമീകരിക്കൂ, ചെറിയ പുരോഗതിയും ആഘോഷിക്കൂ.',nick:'നിങ്ങളുടെ NIRVO വിളിപ്പേര്',goal:'ദിവസേന പഠനലക്ഷ്യം',done:'ഇന്ന് പൂർത്തിയാക്കിയ പഠന മിനിറ്റുകൾ',save:'ഇന്നത്തെ പുരോഗതി സേവ് ചെയ്യുക',chart:'കഴിഞ്ഞ 7 ദിവസങ്ങൾ',chartHint:'ഓരോ ദിവസത്തെയും പഠന മിനിറ്റുകൾ',remEyebrow:'സൗമ്യമായ ഓർമ്മപ്പെടുത്തലുകൾ',remTitle:'ചെറിയ കരുതൽ വലിയ മാറ്റം സൃഷ്ടിക്കും.',remCopy:'NIRVO തുറന്നിരിക്കുമ്പോഴാണ് അറിയിപ്പുകൾ പ്രവർത്തിക്കുക. അനുമതി നൽകുക.',water:'വെള്ളം കുടിക്കാൻ ഓർമ്മപ്പെടുത്തൽ',study:'പഠനലക്ഷ്യ പരിശോധന',brk:'സ്ക്രീൻ ഇടവേള',enable:'ഓർമ്മപ്പെടുത്തലുകൾ ഓൺ ചെയ്യുക',off:'ഓഫ്',on:'ഈ പേജ് തുറന്നിരിക്കുമ്പോൾ ഓർമ്മപ്പെടുത്തലുകൾ പ്രവർത്തിക്കും.',permission:'അറിയിപ്പുകൾ പ്രവർത്തിക്കാൻ ബ്രൗസറിൽ അനുമതി നൽകുക.',waterTip:'💧 വെള്ളം അടുത്ത് വയ്ക്കൂ. ദാഹിക്കുമ്പോൾ കുടിക്കൂ; ഇടവേളകളും എടുക്കൂ.',knowledge:'എല്ലാ ദിവസവും,',knowledgeEm:'പുതിയ അറിവ്.',knowledgeIntro:'NIRVO വിട്ടുപോകാതെ ഒരു അറിവും വിദ്യാർത്ഥികൾക്കായുള്ള വാർത്തകളും അറിയാം.',factEyebrow:'ഇന്നത്തെ ചെറിയ അറിവ്',factHeading:'നിങ്ങൾക്കറിയാമോ?',another:'മറ്റൊരു അറിവ് ↻',newsEyebrow:'വിദ്യാർത്ഥി വാർത്തകൾ',newsTitle:'അറിയാൻ ആഗ്രഹിക്കുന്നവർക്കുള്ള തലക്കെട്ടുകൾ',refresh:'പുതുക്കുക',loading:'പുതിയ വാർത്തകൾ ലോഡ് ചെയ്യുന്നു…',newsFail:'ഇപ്പോൾ വാർത്തകൾ ലഭ്യമല്ല. കുറച്ച് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കൂ.',newsFoot:'പൊതു വാർത്താ ഫീഡിൽ നിന്നാണ് തലക്കെട്ടുകൾ. പ്രധാന വിവരങ്ങൾ വിശ്വസനീയമായ ഉറവിടങ്ങളിൽ പരിശോധിക്കുക.',mins:'മിനിറ്റ്',goalReached:'ഇന്നത്തെ പഠനലക്ഷ്യം പൂർത്തിയായി. അഭിനന്ദനങ്ങൾ!',studyPing:'ചെറിയൊരു പഠന പരിശോധനയ്ക്ക് സമയമായി. ഒരു ചെറിയ ജോലി തിരഞ്ഞെടുക്കൂ.',waterPing:'വെള്ളം കുടിക്കാൻ ചെറിയ ഇടവേള എടുക്കൂ; ദാഹമുണ്ടെങ്കിൽ വെള്ളം കുടിക്കൂ.',breakPing:'കണ്ണുകൾക്ക് വിശ്രമം നൽകൂ; കുറച്ച് നേരം എഴുന്നേറ്റ് നടക്കൂ.',factList:[['Octopuses have three hearts.','ഒക്ടോപസിന് മൂന്ന് ഹൃദയങ്ങളുണ്ട്.'],['A day on Venus is longer than its year.','ശുക്രനിലെ ഒരു ദിവസം അവിടുത്തെ ഒരു വർഷത്തേക്കാൾ ദൈർഘ്യമേറിയതാണ്.'],['Honey can remain edible for a very long time when stored properly.','ശരിയായി സൂക്ഷിച്ചാൽ തേൻ വളരെക്കാലം കേടാകാതെ നിലനിൽക്കും.'],['Your brain uses electrical signals to send messages between nerve cells.','നാഡീകോശങ്ങൾ തമ്മിൽ സന്ദേശങ്ങൾ കൈമാറാൻ മസ്തിഷ്കം വൈദ്യുത സിഗ്നലുകൾ ഉപയോഗിക്കുന്നു.'],['Plants use sunlight to make food through photosynthesis.','പ്രകാശസംശ്ലേഷണത്തിലൂടെ സസ്യങ്ങൾ സൂര്യപ്രകാശം ഉപയോഗിച്ച് ആഹാരം നിർമ്മിക്കുന്നു.'],['The Pacific Ocean is the largest ocean on Earth.','ഭൂമിയിലെ ഏറ്റവും വലിയ സമുദ്രം പസഫിക് സമുദ്രമാണ്.'],['Some metals can return to their original shape after bending when heated; these are shape-memory alloys.','ചില ലോഹസങ്കരങ്ങൾ ചൂടാക്കുമ്പോൾ വളഞ്ഞ രൂപത്തിൽ നിന്ന് പഴയ രൂപത്തിലേക്ക് മടങ്ങും; ഇവയെ ഷേപ്പ്-മെമ്മറി അലോയികൾ എന്ന് വിളിക്കുന്നു.']]}}
;
let factIndex=Math.floor(Date.now()/86400000)%7;
function pApplyLanguage(){const t=pulseText[pLang()];const pairs={pulseTitle:t.title,pulseIntro:t.intro,pulseNickLabel:t.nick,pulseGoalLabel:t.goal,pulseDoneLabel:t.done,pulseChartTitle:t.chart,pulseChartHint:t.chartHint,pulseReminderEyebrow:t.remEyebrow,pulseReminderTitle:t.remTitle,pulseReminderCopy:t.remCopy,pulseWaterLabel:t.water,pulseStudyLabel:t.study,pulseBreakLabel:t.brk,pulseEnable:t.enable,pulseWellnessTip:t.waterTip,knowledgeTitle:t.knowledge,knowledgeIntro:t.knowledgeIntro,factEyebrow:t.factEyebrow,factHeading:t.factHeading,newsEyebrow:t.newsEyebrow,newsTitle:t.newsTitle};Object.entries(pairs).forEach(([id,v])=>{if(p$(id))p$(id).textContent=v});p$('pulseTitle').innerHTML=t.title+' <em>'+t.em+'</em>';p$('knowledgeTitle').innerHTML=t.knowledge+' <em>'+t.knowledgeEm+'</em>';p$('pulseSave').textContent=t.save;p$('nextFact').textContent=t.another;p$('refreshNews').textContent=t.refresh;p$('newsFootnote').textContent=t.newsFoot;p$('pulseReminderStatus').textContent=pulse.enabled?t.on:(('Notification' in window && Notification.permission==='denied')?t.permission:t.off);renderFact();renderPulse();}
function renderFact(){const lang=pLang(),list=pulseText[lang].factList;p$('dailyFact').textContent=list[factIndex%list.length][lang==='ml'?1:0];}
function renderPulse(){p$('pulseNickname').value=pulse.nickname||'';p$('pulseGoal').value=String(pulse.goal||120);p$('pulseDone').value=String(pulse.done||0);const pct=Math.min(100,Math.round((pulse.done/Math.max(1,pulse.goal))*100));p$('pulseProgressBar').style.width=pct+'%';p$('pulseProgressText').textContent=pulse.done+' / '+pulse.goal+' '+pulseText[pLang()].mins+' · '+pct+'%';const chart=p$('pulseChart');chart.innerHTML='';const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');days.push({key,label:d.toLocaleDateString(pLang()==='ml'?'ml-IN':'en-IN',{weekday:'short'}),value:key===pToday?pulse.done:Number(pulse.history[key]||0)});}const max=Math.max(60,pulse.goal,...days.map(x=>x.value));days.forEach(d=>{const item=document.createElement('div');item.className='pulse-chart-item';const val=document.createElement('b');val.textContent=d.value;const bar=document.createElement('span');bar.className='pulse-chart-bar';bar.style.height=Math.max(3,Math.round(d.value/max*75))+'px';bar.title=d.value+' '+pulseText[pLang()].mins;const label=document.createElement('small');label.textContent=d.label;item.append(val,bar,label);chart.append(item);});}
function savePulse(){pulse.nickname=p$('pulseNickname').value.trim().slice(0,24);pulse.goal=Number(p$('pulseGoal').value)||120;pulse.done=Math.min(1440,Math.max(0,Number(p$('pulseDone').value)||0));pulse.water=Number(p$('pulseWater').value);pulse.studyReminder=Number(p$('pulseStudyReminder').value);pulse.breakReminder=Number(p$('pulseBreak').value);pulse.history[pToday]=pulse.done;pSave();renderPulse();if(pulse.done>=pulse.goal&&!pulse.goalNotified){pulse.goalNotified=true;pSave();pNotify(pulseText[pLang()].goalReached);} }
p$('pulseSave').addEventListener('click',savePulse);['pulseNickname','pulseGoal','pulseWater','pulseStudyReminder','pulseBreak'].forEach(id=>p$(id).addEventListener('change',()=>{pulse.nickname=p$('pulseNickname').value.trim();pulse.goal=Number(p$('pulseGoal').value)||120;pulse.water=Number(p$('pulseWater').value);pulse.studyReminder=Number(p$('pulseStudyReminder').value);pulse.breakReminder=Number(p$('pulseBreak').value);pSave();}));
function pNotify(message){if(pulse.enabled&&'Notification'in window&&Notification.permission==='granted'&&!document.hidden){try{new Notification('NIRVO',{body:message,tag:'nirvo-reminder'})}catch{}}p$('pulseReminderStatus').textContent=message;}
let lastWater=Date.now(),lastStudy=Date.now(),lastBreak=Date.now();
p$('pulseEnable').addEventListener('click',async()=>{if(!('Notification'in window)){p$('pulseReminderStatus').textContent='Notifications are not supported in this browser. Keep NIRVO open to see reminders here.';pulse.enabled=false;return;}let permission=Notification.permission;if(permission==='default'){try{permission=await Notification.requestPermission()}catch{permission='denied'}}if(permission!=='granted'){pulse.enabled=false;pSave();p$('pulseReminderStatus').textContent=pulseText[pLang()].permission;return;}pulse.enabled=true;lastWater=lastStudy=lastBreak=Date.now();pSave();p$('pulseReminderStatus').textContent=pulseText[pLang()].on;pNotify(pulseText[pLang()].on);});
setInterval(()=>{if(!pulse.enabled||document.hidden)return;const now=Date.now();const due=(mins,last)=>mins>0&&now-last>=mins*60000;if(due(pulse.water,lastWater)){lastWater=now;pNotify(pulseText[pLang()].waterPing)}if(due(pulse.studyReminder,lastStudy)){lastStudy=now;pNotify(pulseText[pLang()].studyPing)}if(due(pulse.breakReminder,lastBreak)){lastBreak=now;pNotify(pulseText[pLang()].breakPing)}},30000);
p$('nextFact').addEventListener('click',()=>{factIndex=(factIndex+1)%7;renderFact();});
async function loadNews(){const lang=pLang(),q=lang==='ml'?'Kerala education science technology':'science technology education India';p$('newsNotice').textContent=pulseText[lang].loading;p$('newsList').innerHTML='';try{const feed='https://news.google.com/rss/search?q='+encodeURIComponent(q+' when:2d')+'&hl='+(lang==='ml'?'ml':'en-IN')+'&gl=IN&ceid=IN:'+(lang==='ml'?'ml':'en');const url='https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed);const res=await fetch(url,{signal:AbortSignal.timeout(10000)});if(!res.ok)throw new Error('feed');const data=await res.json();if(!Array.isArray(data.items)||!data.items.length)throw new Error('empty');data.items.slice(0,5).forEach(item=>{const li=document.createElement('li');li.textContent=item.title||'';p$('newsList').append(li)});p$('newsNotice').textContent=lang==='ml'?'പുതിയ വാർത്താ തലക്കെട്ടുകൾ':'Recent headlines';}catch(e){p$('newsNotice').textContent=pulseText[lang].newsFail;}}
p$('refreshNews').addEventListener('click',loadNews);
p$('pulseWater').value=String(pulse.water);p$('pulseStudyReminder').value=String(pulse.studyReminder);p$('pulseBreak').value=String(pulse.breakReminder);
pApplyLanguage();loadNews();window.addEventListener('storage',e=>{if(e.key==='nirvo-language')pApplyLanguage()});window.addEventListener('nirvo-language-change',pApplyLanguage);

})();