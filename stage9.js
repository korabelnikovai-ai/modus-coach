
'use strict';
(()=>{
  const BUILD='modus-complete-2.0.0';
  localStorage.setItem('modus-build',BUILD);
  if('serviceWorker'in navigator){
    navigator.serviceWorker.register('./sw.js').then(reg=>{
      reg.update().catch(()=>{});
      reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller){console.log('MODUS update ready')}})})
    }).catch(()=>{})
  }
  window.addEventListener('error',e=>console.warn('MODUS UI error',e.message));
  window.addEventListener('unhandledrejection',e=>console.warn('MODUS async error',e.reason));
})();
