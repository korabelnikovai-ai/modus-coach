
'use strict';
(() => {
  const HISTORY='modus-ai-history-v2';
  const PROFILE='modus-profile-v2';
  const GOALS='modus-goals-v2';
  let aiBusy=false;

  const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}};
  const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  const history=()=>read(HISTORY,[]);
  const saveHistory=h=>write(HISTORY,h.slice(-40));

  function styles(){
    if(document.getElementById('s5css')) return;
    const s=document.createElement('style'); s.id='s5css';
    s.textContent=`
      body.ai-v2 main>.muted,body.ai-v2 main>label:first-of-type{display:none}
      .aiwrap{padding-top:4px}.aihead{display:flex;justify-content:space-between;align-items:center;margin:8px 2px 15px}
      .aihead h2{margin:0;font-size:31px}.aistatus{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:12px}
      .aistatus i{width:8px;height:8px;border-radius:50%;background:var(--warning)}.aistatus.ok i{background:var(--success)}
      .aistatus.off i{background:var(--danger)}
      .quickprompts{display:flex;gap:7px;overflow:auto;padding:2px 0 12px;scrollbar-width:none}
      .quickprompts button{flex:0 0 auto;min-height:38px;padding:8px 12px;border-radius:999px;background:var(--soft);color:var(--primary);font-size:12px}
      .chatbox{display:flex;flex-direction:column;gap:10px;margin:6px 0 16px}
      .msg{max-width:88%;padding:12px 14px;border-radius:20px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}
      .msg.user{align-self:flex-end;background:var(--primary);color:#fff;border-bottom-right-radius:7px}
      .msg.ai{align-self:flex-start;background:#fff;border:1px solid var(--hairline);border-bottom-left-radius:7px;box-shadow:0 6px 18px rgba(37,38,42,.03)}
      .msg small{display:block;margin-top:6px;font-size:9px;opacity:.6;color:inherit}
      .aiempty{padding:26px 18px;text-align:center;color:var(--muted);background:#fff;border:1px solid var(--hairline);border-radius:25px}
      .aicomposer{position:sticky;bottom:calc(74px + env(safe-area-inset-bottom));padding:10px;background:rgba(245,243,239,.94);border-radius:23px;backdrop-filter:blur(18px);box-shadow:0 12px 30px rgba(37,38,42,.08)}
      .aicomposer textarea{min-height:72px;margin:0 0 8px;background:#fff}.aiactions{display:flex;gap:8px}.aiactions button:first-child{flex:1}
      .typing{display:inline-flex;gap:4px;align-items:center}.typing i{width:6px;height:6px;border-radius:50%;background:var(--accent);animation:ait 1s infinite alternate}
      .typing i:nth-child(2){animation-delay:.2s}.typing i:nth-child(3){animation-delay:.4s}@keyframes ait{to{opacity:.25;transform:translateY(-3px)}}
      .aisetup{padding:18px;border-radius:24px;background:#fff;border:1px solid var(--hairline)}
      .aierror{margin:8px 0;color:var(--danger);font-size:12px}
    `; document.head.appendChild(s);
  }

  function summary7(){
    const end=new Date(day()+'T12:00:00'), start=new Date(end); start.setDate(start.getDate()-6);
    const from=start.toISOString().slice(0,10), foods=db.food.filter(x=>x.date>=from&&x.date<=day());
    const dates=[...new Set(foods.map(x=>x.date))], d=dates.length;
    const sum=k=>foods.reduce((a,x)=>a+(Number(x[k])||0),0);
    const metrics=db.metrics.filter(x=>x.date>=from&&x.date<=day());
    const latest=t=>metrics.filter(x=>x.type===t).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)?.v ?? null;
    return {
      period:'7 дней',
      filled_days:d,
      avg_calories:d?Math.round(sum('k')/d):null,
      avg_protein:d?Math.round(sum('p')/d):null,
      avg_fat:d?Math.round(sum('f')/d):null,
      avg_carbs:d?Math.round(sum('c')/d):null,
      workouts:db.work.filter(x=>x.date>=from&&x.date<=day()).length,
      latest_weight:latest('Вес, кг'),
      latest_steps:latest('Шаги'),
      latest_sleep:latest('Сон, ч'),
      latest_wellbeing:latest('Самочувствие, 1–10'),
      goals:read(GOALS,{}),
      profile:{goal:read(PROFILE,{}).goal||''}
    };
  }

  function time(ts){try{return new Date(ts).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}catch{return ''}}
  function prompts(){return ['Проанализируй неделю','Что съесть на ужин?','Почему вес стоит?','Составь тренировку','Как восстановиться сегодня?'];}
  function chatHtml(){
    const h=history();
    if(!h.length) return `<div class="aiempty"><b>MODUS Coach</b><p>Спроси меня о питании, тренировках, восстановлении или прогрессе.</p></div>`;
    return h.map(m=>`<div class="msg ${m.role==='user'?'user':'ai'}">${esc(m.content)}<small>${time(m.ts)}</small></div>`).join('');
  }
  function statusHtml(){
    const access=localStorage.getItem('modus-access');
    if(!navigator.onLine) return `<span class="aistatus off"><i></i>офлайн</span>`;
    if(!access) return `<span class="aistatus"><i></i>нужна настройка</span>`;
    return `<span class="aistatus ok"><i></i>online</span>`;
  }
  function view(){
    const access=localStorage.getItem('modus-access')||'';
    return `<div class="aiwrap">
      <div class="aihead"><h2>MODUS Coach</h2>${statusHtml()}</div>
      <div class="quickprompts">${prompts().map(p=>`<button onclick="askQuickAI(${JSON.stringify(p)})">${p}</button>`).join('')}</div>
      ${!access?`<div class="aisetup"><h3>Подключи AI один раз</h3><p class="muted">Код доступа будет храниться только на этом устройстве.</p><button onclick="openAISetup()">Настроить AI</button></div>`:''}
      <div class="chatbox" id="chatbox">${chatHtml()}${aiBusy?`<div class="msg ai"><span class="typing"><i></i><i></i><i></i></span><small>MODUS анализирует данные…</small></div>`:''}</div>
      <div id="aierr" class="aierror"></div>
      <div class="aicomposer">
        <textarea id="aiq" placeholder="Что хочешь обсудить?"></textarea>
        <div class="aiactions"><button onclick="sendAI()">Отправить</button><button class="secondary" onclick="clearAIHistory()">Очистить</button></div>
      </div>
    </div>`;
  }

  function friendly(status){
    if(status===401) return 'Не удалось подключиться к MODUS AI. Проверь код доступа в профиле.';
    if(status===429) return 'Слишком много запросов. Попробуй немного позже.';
    if(status===502) return 'AI-тренер временно недоступен. Попробуй ещё раз.';
    return 'MODUS AI временно недоступен. Дневник продолжает работать.';
  }

  const prev=window.render||render;
  const r5=()=>{prev();document.body.classList.toggle('ai-v2',tab===5);if(tab===5){document.getElementById('view').innerHTML=view();setTimeout(()=>document.getElementById('chatbox')?.lastElementChild?.scrollIntoView({behavior:'smooth'}),40)}};
  window.render=r5;try{render=r5}catch{}

  window.askQuickAI=p=>{const q=document.getElementById('aiq');if(q){q.value=p;sendAI()}else{localStorage.setItem('modus-ai-prefill',p);setTab(5)}};
  window.prefillAI=p=>{localStorage.setItem('modus-ai-prefill',p);setTab(5);setTimeout(()=>{const q=document.getElementById('aiq');if(q)q.value=p},80)};
  window.clearAIHistory=()=>{if(confirm('Очистить историю чата MODUS?')){localStorage.removeItem(HISTORY);render()}};

  window.openAISetup=()=>{
    document.getElementById('aisetupmodal')?.remove();
    document.body.insertAdjacentHTML('beforeend',`<div class="food-sheet" id="aisetupmodal"><div class="food-sheet-card">
      <div class="food-sheet-head"><h3>Подключение MODUS AI</h3><button class="food-sheet-close" onclick="document.getElementById('aisetupmodal').remove()">×</button></div>
      <label>Код доступа<input id="newaccess" type="password" autocomplete="off" placeholder="ACCESS_CODE"></label>
      <button style="width:100%" onclick="saveAISetup()">Сохранить на этом устройстве</button>
      <p><small>Это не GigaChat API-ключ. API-ключ остаётся только на сервере Render.</small></p>
    </div></div>`);
  };
  window.saveAISetup=()=>{const v=document.getElementById('newaccess')?.value.trim();if(!v)return;localStorage.setItem('modus-access',v);localStorage.setItem('modus-endpoint',localStorage.getItem('modus-endpoint')||'https://modus-coach.onrender.com/');document.getElementById('aisetupmodal')?.remove();render()};

  window.sendAI=async()=>{
    if(aiBusy) return;
    const qel=document.getElementById('aiq'), q=(qel?.value||localStorage.getItem('modus-ai-prefill')||'').trim();
    localStorage.removeItem('modus-ai-prefill');
    if(!q) return;
    if(!navigator.onLine){document.getElementById('aierr').textContent='Нет подключения к интернету. Дневник работает офлайн.';return}
    const access=localStorage.getItem('modus-access')||'', endpoint=localStorage.getItem('modus-endpoint')||'https://modus-coach.onrender.com/';
    if(!access){openAISetup();return}
    const h=history(); h.push({role:'user',content:q,ts:Date.now()}); saveHistory(h); aiBusy=true; render();
    try{
      const recent=h.slice(-7,-1).map(m=>(m.role==='user'?'Пользователь: ':'MODUS: ')+m.content).join('\n');
      const packed=(recent?`Контекст предыдущего диалога:\n${recent.slice(-1800)}\n\n`:'')+`Текущий вопрос: ${q}`;
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+access},body:JSON.stringify({question:packed.slice(0,3900),summary:summary7()})});
      if(!res.ok) throw {status:res.status};
      const data=await res.json(); const ans=data.answer||'Ответ отсутствует';
      const hh=history(); hh.push({role:'ai',content:ans,ts:Date.now()}); saveHistory(hh);
    }catch(e){
      const hh=history();hh.push({role:'ai',content:friendly(e?.status),ts:Date.now()});saveHistory(hh);
    }finally{aiBusy=false;render()}
  };

  styles();r5();
})();
