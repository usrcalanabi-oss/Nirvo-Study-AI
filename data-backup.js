/* NIRVO local-data backup: browser-only export and merge restore. */
(() => {
  'use strict';
  const exportButton=document.querySelector('#nirvoExportBackup');
  const importButton=document.querySelector('#nirvoImportBackup');
  const fileInput=document.querySelector('#nirvoBackupFile');
  const status=document.querySelector('#nirvoBackupStatus');
  if(!exportButton||!importButton||!fileInput||!status)return;
  const say=(message,kind='info')=>{status.textContent=message;status.dataset.kind=kind;};
  const getSnapshot=()=>{
    const data={};
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(key!==null)data[key]=localStorage.getItem(key);
    }
    return {format:'nirvo-study-backup',version:1,createdAt:new Date().toISOString(),origin:location.origin,entries:data};
  };
  exportButton.addEventListener('click',()=>{
    try{
      const snapshot=getSnapshot();
      const blob=new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob);
      const link=document.createElement('a');
      link.href=url;
      link.download='nirvo-study-backup-'+new Date().toISOString().slice(0,10)+'.json';
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      say('Backup downloaded. Keep the JSON file somewhere safe.','success');
    }catch(error){say('Could not create backup. Browser storage may be unavailable.','error');}
  });
  importButton.addEventListener('click',()=>fileInput.click());
  fileInput.addEventListener('change',async()=>{
    const file=fileInput.files?.[0];if(!file)return;
    try{
      if(file.size>5*1024*1024)throw new Error('This backup is larger than 5 MB.');
      const backup=JSON.parse(await file.text());
      if(!backup||backup.format!=='nirvo-study-backup'||backup.version!==1||!backup.entries||typeof backup.entries!=='object'||Array.isArray(backup.entries))throw new Error('This is not a supported NIRVO backup file.');
      const entries=Object.entries(backup.entries);
      if(!entries.length)throw new Error('This backup contains no saved browser data.');
      if(entries.some(([key,value])=>typeof key!=='string'||typeof value!=='string'))throw new Error('The backup file contains invalid data.');
      if(!confirm('Restore '+entries.length+' saved items from this backup? Matching NIRVO browser keys will be replaced; other browser data will be left untouched. This cannot be automatically undone.'))return;
      let restored=0;
      for(const [key,value] of entries){localStorage.setItem(key,value);restored++;}
      say('Restored '+restored+' saved items. Reload NIRVO to refresh all sections. PDF files are not included in this backup.','success');
    }catch(error){say(error?.message||'Could not read this backup file.','error');}
    finally{fileInput.value='';}
  });
})();
