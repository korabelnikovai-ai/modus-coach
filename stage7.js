
'use strict';
(()=>{
  let wcat='Силовая', timerId=null, timerLeft=0;
  function css(){
    if(document.getElementById('s7css'))return;const s=document.createElement('style');s.id='s7css';s.textContent=`
      body.work-v2 main>.muted{display:none}.wwrap{padding-top:4px}.whead{margin:8px 2px 15px}.whead h2{margin:0;font-size:31px}
      .cats{display:flex;gap:6px;overflow:auto;scrollbar-width:none}.cats button{flex:0 0 auto;min-height:38px;padding:8px 12px;border-radius:999px;background:var(--soft);color:var(--primary);font-size:12px}.cats button.on{background:var(--primary);color:#fff}
      .wcard{background:#fff;border:1px solid var(--hairline);border-radius:22px;padding:15px;margin:8px 0}.wcardhead{display:flex;justify-content:space-between;gap:10px}.wcard b{color:var(--primary)}.wmeta{font-size:11px;color:var(--muted);margin-top:5px}
      .timerrow{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.timerrow button{background:var(--soft);color:var(--primary);padding:9px 4px;font-size:12px}.timercircle{font-size:44px;font-weight:780;color:var(--primary);text-align:center;padding:25px 0}
      .wquick{display:grid;grid-template-columns:1fr 1fr;gap:8px}.wquick button.secondary{min-height:58px}
    `;document.head.appendChild(s)
  }
  const cats=['Силовая','Функциональная','Барре','Кардио','Растяжка','Йога','Другое'];
  function recent(){
    return db.work.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||Number(b.id)-Number(a.id)).slice(0,20)
  }
  function workCard(x){
    const detail=[x.sets&&x.reps?`${x.sets} × ${x.reps}`:'',x.kg?`${x.kg} кг`:'',x.rpe?`RPE ${x.rpe}`:'',x.min?`${x.min} мин`:''].filter(Boolean).join(' · ');
    return `<div class="wcard"><div class="wcardhead"><div><b>${esc(x.name||x.category||'Тренировка')}</b><div class="wmeta">${esc(x.category||'')} ${detail?'· '+esc(detail):''}</div></div><small>${esc(x.date||'')}</small></div>${x.comment?`<p><small>${esc(x.comment)}</small></p>`:''}</div>`
  }
  function strengthProgress(){
    const groups={};db.work.filter(x=>x.name&&x.kg).forEach(x=>{const k=x.name.toLowerCase();(groups[k]??=[]).push(x)});
    const items=Object.values(groups).filter(a=>a.length>1).map(a=>a.sort((x,y)=>(x.date||'').localeCompare(y.date||''))).slice(0,4);
    if(!items.length)return '<div class="emptyfood">Добавь несколько силовых записей с рабочим весом — здесь появится динамика.</div>';
    return items.map(a=>`<div class="entry"><span><b>${esc(a[0].name)}</b><br><small>${a[0].kg} → ${a.at(-1).kg} кг</small></span><span>${a.length} записей</span></div>`).join('')
  }
  function view(){
    const today=db.work.filter(x=>x.date===day());
    return `<div class="wwrap"><div class="whead"><h2>Тренировки</h2><p class="muted">Записывай нагрузку и смотри на прогресс.</p></div>
      <section><h3>Добавить тренировку</h3><div class="cats">${cats.map(c=>`<button class="${wcat===c?'on':''}" onclick="setWCat(${JSON.stringify(c)})">${c}</button>`).join('')}</div>
        <label>Название / упражнение<input id="w7name" placeholder="Например, жим ногами"></label>
        <div class="grid"><label>Минуты<input id="w7min" type="number"></label><label>RPE 1–10<input id="w7rpe" type="number" min="1" max="10"></label></div>
        <div class="grid"><label>Подходы<input id="w7sets" type="number"></label><label>Повторения<input id="w7reps" type="number"></label></div>
        <div class="grid"><label>Вес, кг<input id="w7kg" type="number" step="0.5"></label><label>Отдых, сек<input id="w7rest" type="number"></label></div>
        <label>Комментарий<input id="w7comment" placeholder="Самочувствие, техника, заметки"></label>
        <button style="width:100%" onclick="saveWorkout7()">Записать</button>
      </section>
      <section><h3>AI-тренировка</h3><div class="wquick"><button class="secondary" onclick="prefillAI('Составь мне силовую тренировку на 45 минут с учётом восстановления и последних тренировок.')">45 минут</button><button class="secondary" onclick="prefillAI('Составь лёгкую тренировку на сегодня с учётом восстановления.')">Лёгкая</button></div></section>
      <section><h3>Таймер отдыха</h3><div class="timerrow">${[30,60,90,120].map(x=>`<button onclick="startTimer7(${x})">${x} сек</button>`).join('')}</div></section>
      <section><h3>Сегодня</h3>${today.length?today.map(workCard).join(''):'<div class="emptyfood">Сегодня тренировок пока нет.</div>'}</section>
      <section><h3>Прогресс рабочих весов</h3>${strengthProgress()}</section>
      <section><h3>История</h3>${recent().length?recent().map(workCard).join(''):'<div class="emptyfood">История появится после первых тренировок.</div>'}</section>
    </div>`
  }
  const prev=window.render||render,r7=()=>{prev();document.body.classList.toggle('work-v2',tab===2);if(tab===2)document.getElementById('view').innerHTML=view()};
  window.render=r7;try{render=r7}catch{}
  window.setWCat=c=>{wcat=c;render()};
  window.saveWorkout7=()=>{
    const name=document.getElementById('w7name')?.value.trim()||wcat,min=Number(document.getElementById('w7min')?.value||0);
    const val=id=>document.getElementById(id)?.value||'';
    db.work.push({name,category:wcat,min,sets:val('w7sets'),reps:val('w7reps'),kg:val('w7kg'),rpe:val('w7rpe'),rest:val('w7rest'),comment:val('w7comment'),date:day(),id:Date.now()+Math.random()});save();render()
  };
  window.startTimer7=s=>{
    timerLeft=s;document.getElementById('timer7')?.remove();document.body.insertAdjacentHTML('beforeend',`<div class="food-sheet" id="timer7"><div class="food-sheet-card"><div class="food-sheet-head"><h3>Отдых</h3><button class="food-sheet-close" onclick="stopTimer7()">×</button></div><div class="timercircle" id="timerleft7">${timerLeft}</div><button style="width:100%" onclick="stopTimer7()">Завершить</button></div></div>`);
    clearInterval(timerId);timerId=setInterval(()=>{timerLeft--;const e=document.getElementById('timerleft7');if(e)e.textContent=timerLeft;if(timerLeft<=0){clearInterval(timerId);if(navigator.vibrate)navigator.vibrate([150,80,150]);setTimeout(()=>stopTimer7(),600)}},1000)
  };
  window.stopTimer7=()=>{clearInterval(timerId);document.getElementById('timer7')?.remove()};
  css();r7()
})();
