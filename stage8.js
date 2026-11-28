
'use strict';
(()=>{
  const PROFILE='modus-profile-v2',GOALS='modus-goals-v2';
  const read=(k,f={})=>{try{return {...f,...(JSON.parse(localStorage.getItem(k))||{})}}catch{return f}};
  const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  function css(){
    if(document.getElementById('s8css'))return;const s=document.createElement('style');s.id='s8css';s.textContent=`
      .profile-tabs{display:flex;gap:6px;overflow:auto;margin-bottom:12px}.profile-tabs button{flex:0 0 auto;min-height:36px;padding:7px 11px;border-radius:999px;background:var(--soft);color:var(--primary);font-size:11px}
      .settingline{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--hairline)}.settingline:last-child{border-bottom:0}.version{font-size:11px;color:var(--muted);text-align:center;margin-top:20px}
      .offlinebar{position:fixed;top:calc(6px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9800;background:var(--text);color:#fff;padding:8px 12px;border-radius:999px;font-size:11px;box-shadow:var(--shadow)}
    `;document.head.appendChild(s)
  }
  function pview(){
    const p=read(PROFILE,{}),g=read(GOALS,{calories:db.goal||1700,protein:110,fat:60,carbs:180,steps:7000,workouts:3});
    return `<div class="modus-overlay" id="profileOverlay"><div class="modus-sheet">
      <div class="sheet-head"><h2>Профиль</h2><button class="icon-btn" onclick="closeProfile()">×</button></div>
      <div class="profile-summary"><strong>${esc(p.name||'MODUS')}</strong><small>${esc(p.goal||'Персональный wellness-профиль')}</small></div>
      <details class="profile-block" open><summary>Профиль и цели</summary><div class="profile-content">
        <label>Имя<input id="s8name" value="${esc(p.name||'')}"></label><div class="form-row"><label>Возраст<input id="s8age" type="number" value="${esc(p.age||'')}"></label><label>Рост, см<input id="s8height" type="number" value="${esc(p.height||'')}"></label></div>
        <label>Главная цель<input id="s8goal" value="${esc(p.goal||'')}"></label>
        <div class="form-row"><label>Калории<input id="s8cal" type="number" value="${g.calories}"></label><label>Белок, г<input id="s8prot" type="number" value="${g.protein}"></label></div>
        <div class="form-row"><label>Жиры, г<input id="s8fat" type="number" value="${g.fat}"></label><label>Углеводы, г<input id="s8carb" type="number" value="${g.carbs}"></label></div>
        <div class="form-row"><label>Шаги<input id="s8steps" type="number" value="${g.steps}"></label><label>Тренировки/нед.<input id="s8works" type="number" value="${g.workouts}"></label></div>
        <button onclick="saveProfile8()">Сохранить</button>
      </div></details>
      <details class="profile-block"><summary>Wellness</summary><div class="profile-content">
        <div class="settingline"><span>Сон</span><button class="secondary" onclick="closeProfile();openQuickMetric('Сон, ч','Сон','ч','0.1')">Добавить</button></div>
        <div class="settingline"><span>Самочувствие 1–10</span><button class="secondary" onclick="closeProfile();openQuickMetric('Самочувствие, 1–10','Самочувствие','','1')">Добавить</button></div>
        <div class="settingline"><span>День цикла</span><button class="secondary" onclick="closeProfile();openQuickMetric('Цикл, день','День цикла','','1')">Добавить</button></div>
      </div></details>
      <details class="profile-block"><summary>Данные</summary><div class="profile-content">
        <button onclick="backup()">Экспорт JSON</button> <button class="secondary" onclick="document.getElementById('s8import').click()">Импорт JSON</button>
        <input id="s8import" type="file" accept="application/json" style="display:none" onchange="restore(event)">
        <p><small>Данные дневника по умолчанию хранятся локально на устройстве.</small></p>
        <button class="danger-btn" onclick="deleteAllData8()">Удалить все мои данные</button>
      </div></details>
      <details class="profile-block"><summary>AI и разработчик</summary><div class="profile-content">
        <label>AI endpoint<input id="s8endpoint" value="${esc(localStorage.getItem('modus-endpoint')||'https://modus-coach.onrender.com/')}"></label>
        <label>ACCESS_CODE<input id="s8access" type="password" value="${esc(localStorage.getItem('modus-access')||'')}"></label>
        <button onclick="saveDev8()">Сохранить подключение</button>
        <button class="secondary" onclick="localStorage.removeItem('modus-access');alert('Код доступа удалён')">Забыть код AI</button>
        <button class="secondary" onclick="clearCache8()">Очистить кэш приложения</button>
      </div></details>
      <div class="version">MODUS Coach 2.0 · Build Complete</div>
    </div></div>`
  }
  window.openProfile=()=>{document.getElementById('profileOverlay')?.remove();document.body.insertAdjacentHTML('beforeend',pview())};
  window.saveProfile8=()=>{
    const p=read(PROFILE,{}),g=read(GOALS,{});
    Object.assign(p,{name:document.getElementById('s8name').value.trim(),age:document.getElementById('s8age').value,height:document.getElementById('s8height').value,goal:document.getElementById('s8goal').value.trim()});
    Object.assign(g,{calories:Number(document.getElementById('s8cal').value||0),protein:Number(document.getElementById('s8prot').value||0),fat:Number(document.getElementById('s8fat').value||0),carbs:Number(document.getElementById('s8carb').value||0),steps:Number(document.getElementById('s8steps').value||0),workouts:Number(document.getElementById('s8works').value||0)});
    write(PROFILE,p);write(GOALS,g);if(g.calories>0){db.goal=g.calories;save()}closeProfile();render()
  };
  window.saveDev8=()=>{const e=document.getElementById('s8endpoint').value.trim(),a=document.getElementById('s8access').value.trim();if(e)localStorage.setItem('modus-endpoint',e);if(a)localStorage.setItem('modus-access',a);alert('Подключение сохранено')};
  window.deleteAllData8=()=>{if(!confirm('Удалить весь дневник, профиль и историю AI?'))return;if(!confirm('Это действие нельзя отменить. Продолжить?'))return;['modus-v1','modus-profile-v2','modus-goals-v2','modus-ai-history-v2','modus-onboarding-v2'].forEach(k=>localStorage.removeItem(k));location.reload()};
  window.clearCache8=async()=>{if('caches'in window){for(const k of await caches.keys())await caches.delete(k)}alert('Кэш очищен. Перезапусти приложение.')};
  function offline(){document.getElementById('offline8')?.remove();if(!navigator.onLine)document.body.insertAdjacentHTML('beforeend','<div class="offlinebar" id="offline8">Нет интернета · дневник работает офлайн</div>')}
  addEventListener('online',offline);addEventListener('offline',offline);offline();css()
})();
