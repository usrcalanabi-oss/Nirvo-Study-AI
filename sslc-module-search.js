(()=>{'use strict';
const $=id=>document.getElementById(id),input=$('sslcModuleSearch'),results=$('sslcModuleSearchResults'),count=$('sslcModuleSearchCount');
if(!input||!results)return;
const subjects=[
['Mathematics','Arithmetic Sequences, Circles and Angles, Second Degree Equations, Trigonometry, Coordinates, Probability','https://www.biovisions.in/p/sslc-mathematics.html'],
['Physics','Sound Waves, Lenses, The World of Colours and Vision, Magnetic Effect of Electric Current, Electric Energy','https://www.biovisions.in/p/sslc-physics.html'],
['Chemistry','Chemical Reactions, Periodic Table, Acids Bases and Salts, Organic Chemistry','https://www.biovisions.in/p/sslc-chemistry.html'],
['Biology','Nervous System, Sensory Organs, Immunity, Ecology, Genetics','https://www.biovisions.in/p/sslc-biology.html'],
['Social Science I','History, Revolutions, World History, Indian History, Civics','https://www.biovisions.in/2026/02/sslc-social-science-i-examination-2026.html'],
['Social Science II','Geography, Resources, Climate, Economics, Map work','https://www.biovisions.in/2026/02/sslc-social-science-ii-examination-2026.html'],
['English','Prose, Poetry, Grammar, Writing, Appreciation','https://www.biovisions.in/p/sslc-english.html'],
['Malayalam I','Kerala Padavali, prose, poetry, grammar, writing','https://www.biovisions.in/p/sslc-malayalam.html'],
['Malayalam II','Adisthana Padavali, prose, poetry, grammar, writing','https://www.biovisions.in/p/sslc-malayalam-ii.html'],
['Hindi','Prose, Poetry, Grammar, Writing','https://www.biovisions.in/p/sslc-hindi.html'],
['ICT','ICT theory, practical, digital literacy','https://www.biovisions.in/p/standard-10.html']
];
const modules=[
['Lesson-wise notes','Chapter explanations, lesson notes, key concepts, summaries'],
['Question & answers','Important questions, short answers, long answers, question bank'],
['Sure A+ module','Exam-focused detailed revision, higher-mark answers'],
['D+ revision module','Simple explanations, key points, quick revision'],
['Mind maps & summaries','Visual revision, concept maps, chapter summaries'],
['Chapter practice tests','Chapter quizzes, self-assessment, mock tests']
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let localFiles=[];
async function loadFiles(){try{const req=indexedDB.open('nirvo-personal-sslc-bank-v1',1);const db=await new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)});if(!db.objectStoreNames.contains('pdfs'))return;const tx=db.transaction('pdfs','readonly'),r=tx.objectStore('pdfs').getAll();localFiles=await new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result||[]);r.onerror=()=>no(r.error)});db.close()}catch{localFiles=[]}}
function render(){const q=input.value.trim().toLowerCase();if(!q){count.textContent='Search the Class 10 module index';results.innerHTML='<p class="module-search-empty">Search by subject, chapter, topic, module type or an imported PDF title. This search runs locally without AI.</p>';return}
const found=[];
subjects.forEach(([name,topics,url])=>{const match=(name+' '+topics).toLowerCase().includes(q);if(match)found.push({kind:'SUBJECT',title:name,detail:topics,url,terms:name+' '+topics})});
modules.forEach(([name,desc])=>{if((name+' '+desc).toLowerCase().includes(q))found.push({kind:'MODULE TYPE',title:name,detail:desc,url:'#sslcArena',terms:name+' '+desc})});
localFiles.forEach(f=>{if((f.title+' '+f.subject+' '+f.category).toLowerCase().includes(q))found.push({kind:'YOUR PDF',title:f.title,detail:f.subject+' · '+f.category,url:'',fileId:f.id})});
count.textContent=found.length+' result'+(found.length===1?'':'s')+' · local search · no AI';
results.innerHTML=found.map((x,i)=>'<article class="module-search-result"><span>'+esc(x.kind)+'</span><div><b>'+esc(x.title)+'</b><small>'+esc(x.detail)+'</small></div>'+(x.fileId?'<button type="button" data-pdf="'+esc(x.fileId)+'">Open PDF ↗</button>':'<a href="'+esc(x.url)+'" '+(x.url.startsWith('http')?'target="_blank" rel="noopener noreferrer"':'')+'>Open ↗</a>')+'</article>').join('')||'<p class="module-search-empty">No exact matches. Try a subject name, chapter keyword or module type.</p>';
}
input.addEventListener('input',render);
results.addEventListener('click',async e=>{const b=e.target.closest('[data-pdf]');if(!b)return;try{const req=indexedDB.open('nirvo-personal-sslc-bank-v1',1);const db=await new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)});const tx=db.transaction('pdfs','readonly'),r=tx.objectStore('pdfs').get(b.dataset.pdf);const f=await new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});db.close();if(f?.blob){const url=URL.createObjectURL(f.blob);window.open(url,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(url),60000)}}catch{count.textContent='Could not open this local PDF. Open it from My SSLC Study Bank.'}});
loadFiles().then(render);window.addEventListener('focus',()=>loadFiles().then(render));
})();