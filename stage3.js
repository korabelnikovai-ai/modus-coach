
'use strict';

(() => {
  const PROFILE_KEY = 'modus-profile-v2';
  const GOALS_KEY = 'modus-goals-v2';

  const readJSON = (key, fallback={}) => {
    try { return {...fallback, ...(JSON.parse(localStorage.getItem(key)) || {})}; }
    catch { return fallback; }
  };

  function injectStage3Styles(){
    if (document.getElementById('modus-stage3-style')) return;
    const style = document.createElement('style');
    style.id = 'modus-stage3-style';
    style.textContent = `
      body.home-v2 main > .muted,
      body.home-v2 main > label:first-of-type{display:none}

      .home-v2-wrap{padding-top:4px}
      .home-greeting{margin:8px 2px 20px}
      .home-eyebrow{
        margin-bottom:5px;color:var(--accent);font-size:12px;font-weight:760;
        letter-spacing:.09em;text-transform:uppercase
      }
      .home-title{
        margin:0;color:var(--text);font-size:31px;line-height:1.04;
        letter-spacing:-1.35px;font-weight:760
      }
      .home-date{margin-top:7px;color:var(--muted);font-size:14px}

      .today-card{
        position:relative;overflow:hidden;padding:22px;
        background:linear-gradient(145deg,#fff 0%,#FCFBFA 100%)
      }
      .today-card::after{
        content:"";position:absolute;width:170px;height:170px;border-radius:50%;
        right:-92px;top:-92px;background:rgba(216,217,232,.42);pointer-events:none
      }
      .card-head{
        display:flex;align-items:flex-start;justify-content:space-between;gap:12px;
        margin-bottom:18px;position:relative;z-index:1
      }
      .card-kicker{color:var(--muted);font-size:12px;font-weight:650}
      .card-head h3{margin:3px 0 0;font-size:21px}
      .calories-row{
        display:grid;grid-template-columns:112px 1fr;gap:18px;align-items:center
      }
      .cal-ring{
        --progress:0deg;
        width:108px;height:108px;border-radius:50%;
        display:grid;place-items:center;
        background:conic-gradient(var(--primary) var(--progress),var(--soft) 0);
        position:relative
      }
      .cal-ring::after{
        content:"";position:absolute;inset:9px;border-radius:50%;background:#fff
      }
      .cal-ring-inner{position:relative;z-index:1;text-align:center}
      .cal-ring strong{
        display:block;color:var(--primary);font-size:25px;line-height:1;font-weight:780;letter-spacing:-1px
      }
      .cal-ring small{font-size:11px}
      .cal-copy strong{
        display:block;font-size:17px;color:var(--text);margin-bottom:3px
      }
      .cal-copy p{margin:0;color:var(--muted);font-size:13px}
      .macro-list{display:grid;gap:12px;margin-top:20px}
      .macro-line{display:grid;grid-template-columns:68px 1fr auto;gap:10px;align-items:center}
      .macro-line span{font-size:13px;color:var(--muted)}
      .macro-line strong{font-size:12px;color:var(--text);font-weight:650}
      .macro-bar{height:7px;border-radius:20px;background:var(--soft);overflow:hidden}
      .macro-bar i{display:block;height:100%;border-radius:20px;background:var(--accent)}
      .macro-line:nth-child(2) .macro-bar i{background:var(--warning)}
      .macro-line:nth-child(3) .macro-bar i{background:var(--success)}

      .quick-title{margin:24px 2px 10px;font-size:17px;font-weight:720}
      .quick-grid{
        display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:4px
      }
      .quick-action{
        min-width:0;min-height:74px;padding:10px 4px;border-radius:20px;
        display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;
        color:var(--primary);background:#fff;border:1px solid var(--hairline);
        box-shadow:0 7px 20px rgba(37,38,42,.035);font-size:10px;font-weight:680
      }
      .quick-action b{font-size:20px;line-height:1}
      .quick-action.ai{color:#F5F3EF;background:var(--primary)}
      .quick-action:active{transform:scale(.97)}

      .activity-card h3,.coach-home h3{font-size:20px}
      .activity-grid{
        display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin-top:14px
      }
      .activity-item{
        padding:15px;border-radius:20px;background:var(--soft);min-height:94px
      }
      .activity-item small{display:block;font-size:11px;margin-bottom:6px}
      .activity-item strong{
        display:block;color:var(--primary);font-size:22px;line-height:1.1;font-weight:760
      }
      .activity-item span{font-size:12px;color:var(--muted)}

      .coach-home{
        color:#F5F3EF;background:linear-gradient(145deg,var(--primary),#404B70);
        border:0;box-shadow:0 16px 36px rgba(48,58,89,.16)
      }
      .coach-home h3,.coach-home p{color:#F5F3EF}
      .coach-home small{color:rgba(245,243,239,.64)}
      .coach-home .coach-badge{
        display:inline-block;padding:6px 9px;margin-bottom:12px;border-radius:999px;
        color:#F5F3EF;background:rgba(255,255,255,.12);font-size:10px;font-weight:720;letter-spacing:.05em
      }
      .coach-home button{
        margin-top:10px;background:#F5F3EF;color:var(--primary)
      }

      .week-mini{display:flex;align-items:center;justify-content:space-between;gap:12px}
      .week-mini strong{font-size:24px;color:var(--primary);letter-spacing:-.7px}
      .week-mini small{display:block}

      .quick-modal{
        position:fixed;inset:0;z-index:9200;display:flex;align-items:flex-end;justify-content:center;
        background:rgba(37,38,42,.34);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)
      }
      .quick-modal-card{
        width:min(100%,680px);padding:20px 18px calc(22px + env(safe-area-inset-bottom));
        border-radius:30px 30px 0 0;background:var(--bg)
      }
      .quick-modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
      .quick-modal-head h3{margin:0}
      .quick-modal-head button{
        width:40px;height:40px;min-height:40px;padding:0;border-radius:50%;
        background:var(--soft);color:var(--primary);font-size:21px
      }

      @media(max-width:420px){
        .quick-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
        .quick-action{min-height:70px;border-radius:17px;font-size:9px;padding:8px 2px}
        .calories-row{grid-template-columns:100px 1fr;gap:14px}
        .cal-ring{width:98px;height:98px}
      }
    `;
    document.head.appendChild(style);
  }

  function metricForToday(type){
    if (typeof db === 'undefined') return null;
    const items = db.metrics.filter(x => x.date === day() && x.type === type);
    return items.length ? items[items.length-1].v : null;
  }

  function weekWorkouts(){
    if (typeof db === 'undefined') return 0;
    const end = new Date(day()+'T12:00:00');
    const start = new Date(end); start.setDate(start.getDate()-6);
    const from = start.toISOString().slice(0,10);
    return db.work.filter(x => x.date >= from && x.date <= day()).length;
  }

  function foodStats(){
    const rows = typeof foodRows === 'function' ? foodRows() : [];
    const calc = key => rnd(rows.reduce((a,x)=>a+(Number(x[key])||0),0));
    return {
      kcal: rnd(rows.reduce((a,x)=>a+(Number(x.k)||0),0)),
      protein: calc('p'),
      fat: calc('f'),
      carbs: calc('c'),
      incomplete: rows.some(x=>x.p==null||x.f==null||x.c==null),
      count: rows.length
    };
  }

  function greeting(){
    const h = new Date().getHours();
    if(h < 6) return 'Доброй ночи';
    if(h < 12) return 'Доброе утро';
    if(h < 18) return 'Добрый день';
    return 'Добрый вечер';
  }

  function displayDate(){
    try{
      const d = new Date(day()+'T12:00:00');
      return new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long'}).format(d);
    }catch{return day()}
  }

  function progress(value, goal){
    if(!goal || goal<=0) return 0;
    return Math.max(0,Math.min(100,(value/goal)*100));
  }

  function homeAdvice(stats, goals){
    if(!stats.count) return 'Начни с простого: запиши первый приём пищи. Чем полнее дневник, тем полезнее будут мои рекомендации.';
    if(stats.incomplete) return 'Часть записей пока без полного КБЖУ. Для точной аналитики можно постепенно уточнять данные — без необходимости доводить каждую запись до идеала.';
    if(goals.protein && stats.protein < goals.protein*.6) return 'Белка пока заметно меньше дневного ориентира. Следующий приём пищи можно построить вокруг источника белка.';
    if(goals.fat && stats.fat > goals.fat) return 'Жиры уже выше сегодняшнего ориентира. Дальше можно выбрать более лёгкий источник белка и овощи.';
    if(goals.calories && stats.kcal > goals.calories) return 'Сегодня калорийность выше ориентира. Не нужно компенсировать это голодом или лишней тренировкой — важнее общий тренд за неделю.';
    if(goals.calories && stats.kcal > goals.calories*.75) return 'Ты близко к сегодняшнему ориентиру. На оставшуюся часть дня смотри прежде всего на голод, белок и насыщение.';
    return 'День идёт спокойно. Продолжай записывать питание и активность — MODUS будет смотреть на тенденции, а не на одну цифру.';
  }

  function homeMarkup(){
    const profile = readJSON(PROFILE_KEY,{});
    const goals = readJSON(GOALS_KEY,{
      calories:(typeof db!=='undefined'&&db.goal)||1700,protein:110,fat:60,carbs:180,steps:7000,workouts:3
    });
    const s = foodStats();
    const steps = metricForToday('Шаги');
    const sleep = metricForToday('Сон, ч');
    const feel = metricForToday('Самочувствие, 1–10');
    const workouts = weekWorkouts();
    const calP = progress(s.kcal,goals.calories);
    const remaining = goals.calories ? Math.round(goals.calories-s.kcal) : null;
    const name = (profile.name||'').trim();

    return `
      <div class="home-v2-wrap">
        <div class="home-greeting">
          <div class="home-eyebrow">MODUS · сегодня</div>
          <h2 class="home-title">${greeting()}${name?', '+esc(name):''}</h2>
          <div class="home-date">${displayDate()}</div>
        </div>

        <section class="today-card">
          <div class="card-head">
            <div><div class="card-kicker">Питание</div><h3>Сегодня</h3></div>
            <button class="secondary" style="min-height:38px;padding:7px 11px" onclick="setTab(1)">Открыть</button>
          </div>

          <div class="calories-row">
            <div class="cal-ring" style="--progress:${calP*3.6}deg">
              <div class="cal-ring-inner"><strong>${s.kcal}</strong><small>из ${goals.calories||'—'} ккал</small></div>
            </div>
            <div class="cal-copy">
              <strong>${remaining==null?'Дневной ориентир не задан':remaining>=0?`Осталось ≈ ${remaining} ккал`:`Выше ориентира на ≈ ${Math.abs(remaining)} ккал`}</strong>
              <p>${s.count ? `${s.count} ${s.count===1?'запись':'записей'} сегодня` : 'Пока нет записей за сегодня'}</p>
            </div>
          </div>

          <div class="macro-list">
            ${macroLine('Белки',s.protein,goals.protein)}
            ${macroLine('Жиры',s.fat,goals.fat)}
            ${macroLine('Углеводы',s.carbs,goals.carbs)}
          </div>
          ${s.incomplete?'<p><small>Некоторые записи без полного КБЖУ.</small></p>':''}
        </section>

        <div class="quick-title">Быстрые действия</div>
        <div class="quick-grid">
          <button class="quick-action" onclick="setTab(1)"><b>＋</b>Еда</button>
          <button class="quick-action" onclick="openQuickMetric('Вес, кг','Вес','кг','0.1')"><b>◌</b>Вес</button>
          <button class="quick-action ai" onclick="setTab(5)"><b>✦</b>AI</button>
          <button class="quick-action" onclick="setTab(2)"><b>◇</b>Тренировка</button>
          <button class="quick-action" onclick="openQuickMetric('Шаги','Шаги','','1')"><b>↗</b>Шаги</button>
        </div>

        <section class="activity-card">
          <div class="card-head">
            <div><div class="card-kicker">Движение и восстановление</div><h3>Активность</h3></div>
            <button class="secondary" style="min-height:38px;padding:7px 11px" onclick="setTab(3)">Подробнее</button>
          </div>
          <div class="activity-grid">
            ${activityItem('Шаги', steps==null?'—':Math.round(steps), goals.steps?`из ${goals.steps}`:'сегодня')}
            ${activityItem('Тренировки', workouts, goals.workouts?`из ${goals.workouts} за 7 дней`:'за 7 дней')}
            ${activityItem('Сон', sleep==null?'—':`${sleep} ч`, sleep==null?'добавь сон':'сегодня')}
            ${activityItem('Самочувствие', feel==null?'—':`${feel}/10`, feel==null?'добавь оценку':'сегодня')}
          </div>
        </section>

        <section class="coach-home">
          <div class="coach-badge">✦ MODUS COACH</div>
          <h3>Фокус на сегодня</h3>
          <p>${esc(homeAdvice(s,goals))}</p>
          <small>Совет сформирован по данным текущего дневника. Для глубокого анализа открой AI Coach.</small>
          <br><button onclick="setTab(5)">Спросить тренера</button>
        </section>

        <section>
          <div class="week-mini">
            <div><small>Заполненность недели</small><strong>${weekFilledDays()}/7 дней</strong></div>
            <button class="secondary" onclick="setTab(3)">Прогресс</button>
          </div>
        </section>
      </div>`;
  }

  function macroLine(label,value,goal){
    const p=progress(value,goal);
    return `<div class="macro-line">
      <span>${label}</span>
      <div class="macro-bar"><i style="width:${p}%"></i></div>
      <strong>${value} / ${goal||'—'} г</strong>
    </div>`;
  }

  function activityItem(label,value,sub){
    return `<div class="activity-item"><small>${label}</small><strong>${value}</strong><span>${sub}</span></div>`;
  }

  function weekFilledDays(){
    if(typeof db==='undefined') return 0;
    const end=new Date(day()+'T12:00:00'), start=new Date(end); start.setDate(start.getDate()-6);
    const from=start.toISOString().slice(0,10);
    return new Set(db.food.filter(x=>x.date>=from&&x.date<=day()).map(x=>x.date)).size;
  }

  function setHomeBodyClass(){
    document.body.classList.toggle('home-v2', tab===0);
  }

  function updateHomeIfNeeded(){
    setHomeBodyClass();
    if(tab===0){
      const view=document.getElementById('view');
      if(view) view.innerHTML=homeMarkup();
    }
  }

  // Stage 2 уже оборачивает render. Оборачиваем ещё раз, сохраняя все предыдущие улучшения.
  const previousRender = window.render || render;
  const stage3Render = function(){
    previousRender();
    updateHomeIfNeeded();
  };
  window.render = stage3Render;
  try{ render = stage3Render; }catch{}

  window.openQuickMetric = function(type,title,unit,step){
    document.getElementById('quickMetricModal')?.remove();
    document.body.insertAdjacentHTML('beforeend',`
      <div class="quick-modal" id="quickMetricModal">
        <div class="quick-modal-card">
          <div class="quick-modal-head"><h3>${esc(title)}</h3><button onclick="closeQuickMetric()">×</button></div>
          <label>${esc(title)}${unit?', '+esc(unit):''}
            <input id="quickMetricValue" type="number" inputmode="decimal" min="0" step="${esc(step)}" placeholder="Введите значение">
          </label>
          <button style="width:100%;margin-top:8px" onclick="saveQuickMetric('${esc(type)}')">Сохранить</button>
        </div>
      </div>`);
    setTimeout(()=>document.getElementById('quickMetricValue')?.focus(),80);
  };

  window.closeQuickMetric = function(){
    document.getElementById('quickMetricModal')?.remove();
  };

  window.saveQuickMetric = function(type){
    const input=document.getElementById('quickMetricValue');
    if(!input || input.value==='') return;
    const v=Number(String(input.value).replace(',','.'));
    if(!Number.isFinite(v) || v<0) return;
    db.metrics=db.metrics.filter(x=>!(x.date===day()&&x.type===type));
    db.metrics.push({type,v,date:day(),id:Date.now()+Math.random()});
    save();
    closeQuickMetric();
    render();
  };

  injectStage3Styles();
  stage3Render();
})();
