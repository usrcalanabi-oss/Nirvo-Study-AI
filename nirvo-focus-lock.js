(() => {
  const $ = id => document.getElementById(id);
  const start = $('focusStart'), reset = $('focusReset'), overlay = $('nirvoFocusOverlay');
  if (!start || !overlay) return;
  const actions = start.parentElement;
  const consent = document.createElement('label');
  consent.className = 'nirvo-lock-consent';
  consent.innerHTML = '<input type="checkbox" id="nirvoLockConsent"><span><b>Enable Focus Lock</b><small>Allow fullscreen and a focus-room screen while this timer runs. You can exit at any time.</small></span>';
  actions.insertAdjacentElement('afterend', consent);
  const style = document.createElement('style');
  style.textContent = '.nirvo-lock-consent{display:flex;align-items:flex-start;gap:10px;margin:14px 0;padding:12px 14px;border:1px solid #dce5f3;border-radius:14px;background:#f7f9fd;color:#263957;font-size:13px}.nirvo-lock-consent input{margin-top:3px;accent-color:#3169cb}.nirvo-lock-consent span{display:grid;gap:3px}.nirvo-lock-consent small{color:#748198;line-height:1.45}.nirvo-focus-overlay{position:fixed;inset:0;z-index:99999;background:radial-gradient(circle at 50% 35%,#1b3762,#0b1428 72%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px}.nirvo-focus-overlay[hidden]{display:none}.nirvo-focus-overlay h2{font-size:clamp(28px,5vw,48px);margin:18px 0}.nirvo-focus-clock{font-size:clamp(64px,13vw,120px);font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.06em}.nirvo-focus-overlay p{max-width:520px;color:#c2cce0;line-height:1.6}.nirvo-focus-overlay button{margin-top:18px;border:1px solid #ffffff55;border-radius:999px;background:#ffffff12;color:#fff;padding:12px 22px;font:inherit;cursor:pointer}.nirvo-focus-overlay .nirvo-lock-note{font-size:12px;color:#91a4c7}';
  document.head.append(style);
  let active = false, sync = null, breakWarned = false;
  const clock = overlay.querySelector('.nirvo-focus-clock');
  const exit = $('nirvoFocusExit');
  const note = document.createElement('p'); note.className='nirvo-lock-note'; note.textContent='Focus Lock is a voluntary browser focus aid, not a device or app lock.'; overlay.append(note);
  const paint = () => { const c=$('focusClock'); if(c && clock) clock.textContent=c.textContent; };
  const close = async (resetTimer) => {
    active=false; clearInterval(sync); overlay.hidden=true;
    if(resetTimer && reset) reset.click();
    if(document.fullscreenElement && document.exitFullscreen) { try { await document.exitFullscreen(); } catch(_){} }
  };
  start.addEventListener('click', () => {
    if (!$('nirvoLockConsent')?.checked || !document.querySelector('[data-focus-mode="study"].active')) return;
    if (active) return;
    active=true; breakWarned=false; overlay.hidden=false; paint();
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {
        const s=$('focusStatus'); if(s) s.textContent='Fullscreen was not granted. Focus Room is still active inside this page.';
      });
    }
    sync=setInterval(() => {
      paint();
      if ($('focusClock')?.textContent === '00:00') close(false);
    },250);
  }, true);
  if (exit) exit.addEventListener('click', () => {
    if (window.confirm('End Focus Lock and stop this session?')) close(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (active && document.hidden && !breakWarned) {
      breakWarned=true;
      const s=$('focusStatus'); if(s) s.textContent='You left NIRVO during this session. Your timer is still running — return when ready.';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    if (active && !document.fullscreenElement && !breakWarned) {
      breakWarned=true;
      const s=$('focusStatus'); if(s) s.textContent='Fullscreen ended. Focus Lock remains on this page; you can continue or end the session.';
    }
  });
  document.querySelectorAll('[data-focus-mode]').forEach(btn=>btn.addEventListener('click',()=>{if(active)close(false);}));
})();