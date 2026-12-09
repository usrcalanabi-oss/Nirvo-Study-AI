(() => {
  'use strict';
  const root=document.getElementById('pdfLibrary');
  if(!root)return;
  const $=id=>root.querySelector('#'+id);
  const home=$('libraryClassHome'),page=$('libraryClassPage'),gradeTitle=$('libraryGradeTitle');
  const mediumSelect=$('libraryMedium'),subjectSelect=$('librarySubject'),searchInput=$('librarySearch');
  const results=$('libraryResults'),count=$('libraryCount'),viewer=$('libraryEmbeddedResources');
  if(!home||!page||!mediumSelect||!subjectSelect||!searchInput||!results||!viewer)return;

  const DB_NAME='nirvo-study-library-v1',STORE='resources',MAX_FILE=40*1024*1024;
  const subjects={
    '6':['Malayalam I','Malayalam II','English','Hindi','Mathematics','Basic Science','Social Science','ICT','Tamil Reader','Kannada Reader'],
    '7':['Malayalam I','Malayalam II','English','Hindi','Mathematics','Basic Science','Social Science','ICT','Tamil Reader','Kannada Reader'],
    '8':['Malayalam I','Malayalam II','English','Hindi','Mathematics','Physics','Chemistry','Biology','Social Science','ICT','Tamil Reader','Kannada Reader'],
    '9':['Malayalam I','Malayalam II','English','Hindi','Mathematics','Physics','Chemistry','Biology','Social Science I','Social Science II','ICT','Tamil Reader','Kannada Reader'],
    '10':['Malayalam I','Malayalam II','English','Hindi','Mathematics','Physics','Chemistry','Biology','Social Science I','Social Science II','ICT','Tamil Reader','Kannada Reader']
  };
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let activeGrade='10',activeSubject='',activeKind='notes',activeObjectUrl=null,dbPromise=null;
  viewer.innerHTML='<div class="library-embed-head"><div><span class="eyebrow">NIRVO STUDY SPACE</span><h4 id="libraryEmbedTitle">Study resources</h4><p>Upload, organise and open your own PDFs without leaving NIRVO.</p></div><button type="button" id="libraryCloseEmbed" class="library-back">Close ✕</button></div><div class="library-embed-tabs" role="tablist" aria-label="Study resource category"><button type="button" data-kind="notes" class="active" role="tab" aria-selected="true">NIRVO Notes</button><button type="button" data-kind="textbook" role="tab" aria-selected="false">Textbook PDFs</button><button type="button" data-kind="practice" role="tab" aria-selected="false">Practice</button></div><div id="nirvoLocalResourceContent" class="nirvo-local-resource-content" aria-live="polite"></div>';
  const note=root.querySelector('.pdf-library-note');
  if(note)note.textContent='Add your own permitted study PDFs by class, subject and medium. Files are saved privately in this browser and can be opened again offline on this device. They are not uploaded to a NIRVO server or synced across devices.';

  function db(){
    if(dbPromise)return dbPromise;
    dbPromise=new Promise((resolve,reject)=>{
      if(!('indexedDB'in window)){reject(new Error('This browser does not support local file storage.'));return;}
      const request=indexedDB.open(DB_NAME,1);
      request.onupgradeneeded=()=>{const d=request.result;if(!d.objectStoreNames.contains(STORE)){const store=d.createObjectStore(STORE,{keyPath:'id',autoIncrement:true});store.createIndex('classSubject','classSubject',{unique:false});}};
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error||new Error('Could not open local study storage.'));
    });
    return dbPromise;
  }
  async function allFiles(){
    const d=await db();
    return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readonly'),req=tx.objectStore(STORE).getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});
  }
  async function saveFile(record){
    const d=await db();
    return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readwrite'),req=tx.objectStore(STORE).add(record);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
  }
  async function getFile(id){
    const d=await db();
    return new Promise((resolve,reject)=>{const req=d.transaction(STORE,'readonly').objectStore(STORE).get(Number(id));req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
  }
  async function deleteFile(id){
    const d=await db();
    return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(Number(id));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
  }
  function bytes(n){if(n<1024*1024)return Math.round(n/1024)+' KB';return (n/1024/1024).toFixed(1)+' MB';}
  function revokeUrl(){if(activeObjectUrl){URL.revokeObjectURL(activeObjectUrl);activeObjectUrl=null;}}
  function showViewer(){
    viewer.hidden=false;
    viewer.querySelector('#libraryEmbedTitle').textContent=activeSubject+' · Class '+activeGrade;
    viewer.querySelectorAll('[data-kind]').forEach(b=>{const on=b.dataset.kind===activeKind;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on));});
  }
  async function renderFiles(){
    const content=$('nirvoLocalResourceContent');
    content.innerHTML='<p class="library-loading">Loading your saved study files…</p>';
    let files=[];
    try{files=await allFiles();}catch(error){content.innerHTML='<p class="library-error">'+esc(error.message)+'</p>';return;}
    const matching=files.filter(f=>f.grade===activeGrade&&f.medium===mediumSelect.value&&f.subject===activeSubject&&f.kind===activeKind).sort((a,b)=>b.createdAt-a.createdAt);
    const total=matching.length;
    const fileCards=matching.map(f=>'<article class="nirvo-saved-file" data-file-id="'+f.id+'"><div class="nirvo-file-symbol">PDF</div><div class="nirvo-file-info"><b>'+esc(f.name)+'</b><small>'+bytes(f.size)+' · '+new Date(f.createdAt).toLocaleDateString()+'</small></div><div class="nirvo-file-actions"><button type="button" data-open="'+f.id+'">Open</button><button type="button" data-download="'+f.id+'">↓</button><button type="button" class="danger" data-delete="'+f.id+'" aria-label="Remove '+esc(f.name)+'">×</button></div></article>').join('');
    content.innerHTML='<div class="nirvo-upload-panel"><div><span class="library-kicker">YOUR PRIVATE FILE SHELF</span><h5>Add '+esc(activeSubject)+' PDFs</h5><p>Class '+activeGrade+' · '+esc(mediumSelect.value)+' medium · '+esc(activeKind)+'</p></div><label class="nirvo-upload-button">＋ Add PDF files<input id="libraryUploadInput" type="file" accept="application/pdf,.pdf" multiple></label><small class="nirvo-upload-hint">PDF only · up to 40 MB per file · stored on this device</small><p id="libraryUploadStatus" class="nirvo-upload-status" role="status" aria-live="polite">Files you add here stay in this browser and are available offline after saving.</p></div><div class="nirvo-file-list-head"><b>Saved files</b><span>'+total+' file'+(total===1?'':'s')+'</span></div>'+(total?'<div class="nirvo-saved-file-list">'+fileCards+'</div>':'<div class="nirvo-no-files"><span>▤</span><b>No PDFs added yet</b><p>Choose “Add PDF files” to add your notes, textbook extracts or question papers to this subject.</p></div>')+'<div id="nirvoPdfOpenArea" class="nirvo-pdf-open-area" hidden></div>';
  }
  async function openPdf(id){
    const f=await getFile(id);if(!f)return;
    revokeUrl();activeObjectUrl=URL.createObjectURL(f.blob);
    const area=$('nirvoPdfOpenArea');
    area.hidden=false;
    area.innerHTML='<div class="nirvo-open-pdf-head"><b>'+esc(f.name)+'</b><button type="button" id="nirvoClosePdf">Close viewer ✕</button></div><iframe title="'+esc(f.name)+'" src="'+activeObjectUrl+'"></iframe><a class="nirvo-local-download" href="'+activeObjectUrl+'" download="'+esc(f.name)+'">Download PDF ↓</a>';
    $('nirvoClosePdf').addEventListener('click',()=>{revokeUrl();area.hidden=true;area.innerHTML='';});
    area.scrollIntoView({behavior:'smooth',block:'start'});
  }
  async function downloadPdf(id){
    const f=await getFile(id);if(!f)return;
    const url=URL.createObjectURL(f.blob),a=document.createElement('a');
    a.href=url;a.download=f.name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  async function handleUpload(input){
    const status=$('libraryUploadStatus'),files=[...(input.files||[])];
    if(!files.length)return;
    const valid=files.filter(f=>f.type==='application/pdf'||f.name.toLowerCase().endsWith('.pdf'));
    const invalid=files.length-valid.length;
    let saved=0,failed=[];
    try{
      if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();
      for(const file of valid){
        if(file.size>MAX_FILE){failed.push(file.name+' (over 40 MB)');continue;}
        try{
          if(navigator.storage&&navigator.storage.estimate){
            const estimate=await navigator.storage.estimate();
            if(estimate.quota&&estimate.usage+file.size>estimate.quota*.92){failed.push(file.name+' (device storage is nearly full)');continue;}
          }
          await saveFile({grade:activeGrade,medium:mediumSelect.value,subject:activeSubject,kind:activeKind,name:file.name,size:file.size,type:'application/pdf',createdAt:Date.now(),blob:file});
          saved++;
        }catch(error){failed.push(file.name+' ('+(error.name==='QuotaExceededError'?'not enough browser storage':'save failed')+')');}
      }
      let message=saved+' PDF'+(saved===1?'':'s')+' saved to this device.';
      if(invalid)message+=' '+invalid+' non-PDF file(s) skipped.';
      if(failed.length)message+=' Could not add: '+failed.join(', ')+'.';
      status.textContent=message;
      await renderFiles();
      const updated=$('libraryUploadStatus');if(updated)updated.textContent=message;
    }catch(error){status.textContent='Storage error: '+error.message;}
    input.value='';
  }
  const weightage=root.querySelector('#sc-weightage');
  function syncWeightage(){if(weightage)weightage.hidden=activeGrade!=='10';}
  function openClass(grade){
    activeGrade=grade;home.hidden=true;page.hidden=false;gradeTitle.textContent='Class '+grade;syncWeightage();
    count.textContent=subjects[grade].length+' SUBJECTS';
    subjectSelect.innerHTML='<option value="all">All subjects</option>'+subjects[grade].map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join('');
    searchInput.value='';viewer.hidden=true;render();
    page.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function showResource(subject,kind='notes'){
    activeSubject=subject;activeKind=kind;revokeUrl();showViewer();renderFiles();
    viewer.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function render(){
    const chosen=subjectSelect.value,q=searchInput.value.trim().toLowerCase();
    const matches=subjects[activeGrade].filter(s=>(chosen==='all'||s===chosen)&&(!q||(s+' '+activeGrade+' '+mediumSelect.value).toLowerCase().includes(q)));
    count.textContent=matches.length+' SUBJECTS';
    results.innerHTML=matches.length?matches.map(subject=>'<article class="pdf-library-card"><span class="library-kicker">CLASS '+activeGrade+' · '+esc(mediumSelect.value.toUpperCase())+' MEDIUM</span><h3>'+esc(subject)+'</h3><p>Add and organise your own PDFs for this subject. Your files stay on this device.</p><div class="pdf-library-actions"><button type="button" data-subject="'+esc(subject)+'" data-kind="notes">NIRVO Notes</button><button type="button" data-subject="'+esc(subject)+'" data-kind="textbook">Textbook PDFs</button><button type="button" data-subject="'+esc(subject)+'" data-kind="practice">Practice</button></div></article>').join(''):'<div class="pdf-library-empty">No matching subject. Try another search.</div>';
  }

  home.addEventListener('click',e=>{const tile=e.target.closest('[data-grade]');if(tile)openClass(tile.dataset.grade);});
  $('libraryBack').addEventListener('click',()=>{revokeUrl();page.hidden=true;home.hidden=false;viewer.hidden=true;if(weightage)weightage.hidden=true;count.textContent='5 CLASSES';home.scrollIntoView({behavior:'smooth',block:'start'});});
  $('libraryCloseEmbed').addEventListener('click',()=>{revokeUrl();viewer.hidden=true;});
  results.addEventListener('click',e=>{const b=e.target.closest('[data-subject][data-kind]');if(b)showResource(b.dataset.subject,b.dataset.kind);});
  viewer.addEventListener('click',async e=>{
    const open=e.target.closest('[data-open]'),download=e.target.closest('[data-download]'),remove=e.target.closest('[data-delete]');
    if(open){await openPdf(open.dataset.open);return;}
    if(download){await downloadPdf(download.dataset.download);return;}
    if(remove){
      const f=await getFile(remove.dataset.delete);
      if(f&&confirm('Remove "'+f.name+'" from this device?')){
        await deleteFile(remove.dataset.delete);revokeUrl();await renderFiles();
      }
    }
  });
  viewer.addEventListener('change',e=>{if(e.target.id==='libraryUploadInput')handleUpload(e.target);});
  viewer.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>showResource(activeSubject,b.dataset.kind)));
  mediumSelect.addEventListener('change',()=>{render();if(!viewer.hidden&&activeSubject)showResource(activeSubject,activeKind);});
  subjectSelect.addEventListener('change',render);searchInput.addEventListener('input',render);
})();
