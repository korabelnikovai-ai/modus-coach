
'use strict';

(() => {
  const PROFILE_KEY = 'modus-profile-v2';
  const GOALS_KEY = 'modus-goals-v2';
  const ONBOARDING_KEY = 'modus-onboarding-v2';

  const readJSON = (key, fallback={}) => {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch { return fallback; }
  };
  const writeJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value));

  const currentProfile = () => ({
    name: '',
    age: '',
    height: '',
    weight: '',
    targetMin: '',
    targetMax: '',
    goal: '',
    stepsAvg: '',
    workoutsWeek: '',
    workoutTypes: '',
    sleep: '',
    activity: '',
    ...readJSON(PROFILE_KEY, {})
  });

  const currentGoals = () => ({
    calories: (typeof db !== 'undefined' && db.goal) ? db.goal : 1700,
    protein: 110,
    fat: 60,
    carbs: 180,
    steps: 7000,
    workouts: 3,
    ...readJSON(GOALS_KEY, {})
  });

  function injectStage2Styles(){
    if (document.getElementById('modus-stage2-style')) return;
    const style = document.createElement('style');
    style.id = 'modus-stage2-style';
    style.textContent = `
      .top-actions{display:flex;align-items:center;gap:8px}
      #profileBtn{
        width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;
        display:grid;place-items:center;background:var(--soft);color:var(--primary);
        font-size:18px;font-weight:760;border:1px solid var(--hairline)
      }
      #profileBtn .avatar-dot{
        width:30px;height:30px;border-radius:50%;display:grid;place-items:center;
        background:var(--primary);color:#F5F3EF;font-size:13px;letter-spacing:0
      }

      nav.modus-v2-nav button{max-width:125px}
      nav.modus-v2-nav .ai-tab{
        position:relative;color:var(--primary);font-weight:720;
      }
      nav.modus-v2-nav .ai-tab b{
        width:34px;height:34px;margin:-9px auto 5px;border-radius:50%;
        display:grid;place-items:center;background:var(--primary);color:#F5F3EF;
        box-shadow:0 8px 20px rgba(48,58,89,.18);
      }
      nav.modus-v2-nav .ai-tab.active{background:transparent}
      nav.modus-v2-nav .ai-tab.active b{background:var(--accent)}

      .modus-overlay{
        position:fixed;inset:0;z-index:9000;background:rgba(37,38,42,.34);
        -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
        display:flex;align-items:flex-end;justify-content:center;
      }
      .modus-sheet{
        width:min(100%,680px);max-height:92dvh;overflow:auto;
        border-radius:30px 30px 0 0;background:var(--bg);
        padding:18px 18px calc(24px + env(safe-area-inset-bottom));
        box-shadow:0 -30px 70px rgba(37,38,42,.18);
      }
      .sheet-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}
      .sheet-head h2{margin:4px 0 8px}
      .icon-btn{
        width:42px;height:42px;min-height:42px;padding:0;border-radius:50%;
        background:var(--soft);color:var(--primary);font-size:22px
      }
      .profile-summary{
        padding:18px;border-radius:24px;background:var(--primary);color:#F5F3EF;margin:10px 0 16px
      }
      .profile-summary small{color:rgba(245,243,239,.68)}
      .profile-summary strong{display:block;font-size:24px;letter-spacing:-.6px;margin-bottom:3px}
      details.profile-block{
        margin:10px 0;border:1px solid var(--hairline);border-radius:22px;background:#fff;overflow:hidden
      }
      details.profile-block summary{
        list-style:none;padding:17px 18px;font-weight:680;cursor:pointer;color:var(--text)
      }
      details.profile-block summary::-webkit-details-marker{display:none}
      details.profile-block[open] summary{border-bottom:1px solid var(--hairline)}
      .profile-content{padding:14px 18px 18px}
      .profile-actions{display:flex;gap:8px;flex-wrap:wrap}
      .danger-btn{background:#FAEEEE!important;color:var(--danger)!important}

      #onboarding{
        position:fixed;inset:0;z-index:9100;background:var(--bg);
        padding:calc(22px + env(safe-area-inset-top)) 18px calc(22px + env(safe-area-inset-bottom));
        overflow:auto;
      }
      .onboarding-wrap{width:min(100%,560px);margin:0 auto;min-height:100%;display:flex;flex-direction:column}
      .onboarding-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
      .onboarding-brand{font-size:24px;font-weight:760;letter-spacing:-1.6px;color:var(--primary)}
      .onboarding-skip{background:transparent;color:var(--muted);padding:8px;min-height:auto}
      .onboarding-progress{display:flex;gap:6px;margin:2px 0 28px}
      .onboarding-progress i{height:5px;flex:1;border-radius:20px;background:var(--accent-soft)}
      .onboarding-progress i.active{background:var(--primary)}
      .onboarding-card{
        background:#fff;border:1px solid var(--hairline);border-radius:30px;padding:24px;
        box-shadow:var(--shadow);margin:auto 0;
      }
      .onboarding-card h1{font-size:34px;line-height:1.03;letter-spacing:-1.8px;margin:0 0 14px;color:var(--primary)}
      .onboarding-card h2{margin:0 0 10px}
      .onboarding-card p.lead{color:var(--muted);font-size:17px;margin-bottom:22px}
      .onboarding-actions{display:flex;gap:10px;margin-top:22px}
      .onboarding-actions button{flex:1}
      .choice-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:14px}
      .choice{
        min-height:58px;background:var(--soft);color:var(--primary);text-align:left;
        border:1px solid transparent
      }
      .choice.selected{background:var(--primary);color:#fff}
      .form-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .onboarding-note{margin-top:14px;font-size:12px;color:var(--muted)}
      @media(max-width:390px){
        .choice-grid,.form-row{grid-template-columns:1fr}
        .onboarding-card{padding:20px}
      }
    `;
    document.head.appendChild(style);
  }

  function enhanceHeader(){
    const header = document.querySelector('main > header');
    if (!header) return;
    let actions = header.querySelector('.top-actions');
    if (!actions){
      const badge = header.querySelector('small');
      if (badge) badge.remove();
      actions = document.createElement('div');
      actions.className = 'top-actions';
      actions.innerHTML = `<button id="profileBtn" aria-label="Открыть профиль"><span class="avatar-dot">M</span></button>`;
      header.appendChild(actions);
      actions.querySelector('#profileBtn').addEventListener('click', openProfile);
    }
    const p = currentProfile();
    const initial = (p.name || 'M').trim().charAt(0).toUpperCase() || 'M';
    const dot = actions.querySelector('.avatar-dot');
    if (dot) dot.textContent = initial;
  }

  function enhanceNav(){
    const nav = document.getElementById('nav');
    if (!nav) return;
    nav.classList.add('modus-v2-nav');
    const items = [
      [0,'⌂','Главная',''],
      [1,'◉','Питание',''],
      [5,'✦','AI Coach','ai-tab'],
      [2,'◇','Тренировки',''],
      [3,'↗','Прогресс','']
    ];
    nav.innerHTML = items.map(([target,icon,label,extra]) =>
      `<button class="${tab===target?'active ':''}${extra}" onclick="setTab(${target})"><b>${icon}</b>${label}</button>`
    ).join('');
  }

  const originalRender = window.render || render;
  const enhancedRender = function(){
    originalRender();
    enhanceNav();
    enhanceHeader();
  };
  window.render = enhancedRender;
  try { render = enhancedRender; } catch {}

  function profileMarkup(){
    const p = currentProfile(), g = currentGoals();
    const displayName = p.name || 'Профиль MODUS';
    const meta = [p.age ? `${p.age} лет` : '', p.height ? `${p.height} см` : '', p.weight ? `${p.weight} кг` : ''].filter(Boolean).join(' · ');
    return `
      <div class="modus-overlay" id="profileOverlay" role="dialog" aria-modal="true">
        <div class="modus-sheet">
          <div class="sheet-head">
            <h2>Профиль</h2>
            <button class="icon-btn" onclick="closeProfile()" aria-label="Закрыть">×</button>
          </div>

          <div class="profile-summary">
            <strong>${esc(displayName)}</strong>
            <small>${esc(meta || 'Персональные настройки MODUS')}</small>
          </div>

          <details class="profile-block" open>
            <summary>Профиль</summary>
            <div class="profile-content">
              <label>Имя<input id="pfName" value="${esc(p.name)}" placeholder="Имя"></label>
              <div class="form-row">
                <label>Возраст<input id="pfAge" type="number" min="0" value="${esc(p.age)}"></label>
                <label>Рост, см<input id="pfHeight" type="number" min="0" value="${esc(p.height)}"></label>
              </div>
              <div class="form-row">
                <label>Текущий вес, кг<input id="pfWeight" type="number" step="0.1" min="0" value="${esc(p.weight)}"></label>
                <label>Главная цель<input id="pfGoal" value="${esc(p.goal)}" placeholder="Например, снижение веса"></label>
              </div>
              <button onclick="saveProfileFromSheet()">Сохранить профиль</button>
            </div>
          </details>

          <details class="profile-block">
            <summary>Цели</summary>
            <div class="profile-content">
              <div class="form-row">
                <label>Калории<input id="gCalories" type="number" min="0" value="${esc(g.calories)}"></label>
                <label>Белок, г<input id="gProtein" type="number" min="0" value="${esc(g.protein)}"></label>
              </div>
              <div class="form-row">
                <label>Жиры, г<input id="gFat" type="number" min="0" value="${esc(g.fat)}"></label>
                <label>Углеводы, г<input id="gCarbs" type="number" min="0" value="${esc(g.carbs)}"></label>
              </div>
              <div class="form-row">
                <label>Шаги<input id="gSteps" type="number" min="0" value="${esc(g.steps)}"></label>
                <label>Тренировки/нед.<input id="gWorkouts" type="number" min="0" value="${esc(g.workouts)}"></label>
              </div>
              <button onclick="saveGoalsFromSheet()">Сохранить цели</button>
            </div>
          </details>

          <details class="profile-block">
            <summary>Настройки</summary>
            <div class="profile-content">
              <p class="muted">Здесь постепенно появятся уведомления, оформление и персонализация.</p>
            </div>
          </details>

          <details class="profile-block">
            <summary>Данные и резервная копия</summary>
            <div class="profile-content">
              <p>Дневник хранится локально на этом устройстве.</p>
              <div class="profile-actions">
                <button onclick="backup()">Экспорт JSON</button>
                <button class="secondary" onclick="document.getElementById('profileImport').click()">Импорт JSON</button>
              </div>
              <input id="profileImport" type="file" accept="application/json" style="display:none" onchange="restore(event)">
            </div>
          </details>

          <details class="profile-block">
            <summary>AI</summary>
            <div class="profile-content">
              <p>Перейти в чат с MODUS Coach.</p>
              <button onclick="closeProfile();setTab(5)">Открыть AI Coach</button>
            </div>
          </details>

          <details class="profile-block">
            <summary>Для разработчика</summary>
            <div class="profile-content">
              <p><small>Технический раздел. Обычному пользователю он не нужен.</small></p>
              <label>AI endpoint<input value="${esc(localStorage.getItem('modus-endpoint')||'https://modus-coach.onrender.com/')}" readonly></label>
              <p><small>Версия: MODUS Coach 2.0 · Stage 2</small></p>
              <div class="profile-actions">
                <button class="secondary" onclick="localStorage.removeItem('modus-access');alert('Сохранённый ACCESS_CODE удалён')">Забыть код AI</button>
                <button class="secondary" onclick="resetOnboarding()">Показать onboarding снова</button>
              </div>
            </div>
          </details>
        </div>
      </div>`;
  }

  window.openProfile = function(){
    if (document.getElementById('profileOverlay')) return;
    document.body.insertAdjacentHTML('beforeend', profileMarkup());
  };
  window.closeProfile = function(){
    document.getElementById('profileOverlay')?.remove();
  };

  window.saveProfileFromSheet = function(){
    const p = currentProfile();
    Object.assign(p,{
      name: document.getElementById('pfName')?.value.trim() || '',
      age: document.getElementById('pfAge')?.value || '',
      height: document.getElementById('pfHeight')?.value || '',
      weight: document.getElementById('pfWeight')?.value || '',
      goal: document.getElementById('pfGoal')?.value.trim() || ''
    });
    writeJSON(PROFILE_KEY,p);
    closeProfile(); enhanceHeader(); openProfile();
  };

  window.saveGoalsFromSheet = function(){
    const g = currentGoals();
    const val = id => Number(document.getElementById(id)?.value || 0);
    Object.assign(g,{
      calories: val('gCalories'),
      protein: val('gProtein'),
      fat: val('gFat'),
      carbs: val('gCarbs'),
      steps: val('gSteps'),
      workouts: val('gWorkouts')
    });
    writeJSON(GOALS_KEY,g);
    if (g.calories > 0 && typeof db !== 'undefined'){
      db.goal = g.calories;
      if (typeof save === 'function') save();
    }
    closeProfile(); openProfile();
  };

  function onboardingScreen(step, data){
    const total = 5;
    const progress = Array.from({length:total},(_,i)=>`<i class="${i < step ? 'active':''}"></i>`).join('');
    const top = `
      <div class="onboarding-top">
        <div class="onboarding-brand">modus.</div>
        <button class="onboarding-skip" onclick="finishOnboarding(true)">Пропустить</button>
      </div>
      <div class="onboarding-progress">${progress}</div>`;

    if(step===1) return `${top}<div class="onboarding-card">
      <h1>Добро пожаловать в MODUS</h1>
      <p class="lead">Твой персональный AI wellness‑тренер. Дневник, тренировки и прогресс — в одном спокойном пространстве.</p>
      <div class="onboarding-actions"><button onclick="nextOnboarding()">Начать</button></div>
    </div>`;

    if(step===2){
      const goals=['Снижение веса','Поддержание веса','Набор мышц','Улучшение формы','Больше активности','Улучшение питания','Восстановление','Другое'];
      return `${top}<div class="onboarding-card">
        <h2>Какая у тебя цель?</h2>
        <p class="lead">Можно выбрать одну главную. Позже её можно изменить в профиле.</p>
        <div class="choice-grid">${goals.map(x=>`<button class="choice ${data.goal===x?'selected':''}" onclick="chooseGoal('${x.replace(/'/g,"\\'")}')">${x}</button>`).join('')}</div>
        <div class="onboarding-actions"><button class="secondary" onclick="prevOnboarding()">Назад</button><button onclick="nextOnboarding()">Дальше</button></div>
      </div>`;
    }

    if(step===3) return `${top}<div class="onboarding-card">
      <h2>Немного о тебе</h2>
      <p class="lead">Все поля необязательные.</p>
      <label>Имя<input id="obName" value="${esc(data.name||'')}" placeholder="Как к тебе обращаться"></label>
      <div class="form-row"><label>Возраст<input id="obAge" type="number" min="0" value="${esc(data.age||'')}"></label><label>Рост, см<input id="obHeight" type="number" min="0" value="${esc(data.height||'')}"></label></div>
      <label>Текущий вес, кг<input id="obWeight" type="number" step="0.1" min="0" value="${esc(data.weight||'')}"></label>
      <div class="form-row"><label>Желаемый вес от<input id="obTargetMin" type="number" step="0.1" value="${esc(data.targetMin||'')}"></label><label>до<input id="obTargetMax" type="number" step="0.1" value="${esc(data.targetMax||'')}"></label></div>
      <div class="onboarding-actions"><button class="secondary" onclick="prevOnboarding()">Назад</button><button onclick="nextOnboarding()">Дальше</button></div>
    </div>`;

    if(step===4) return `${top}<div class="onboarding-card">
      <h2>Твой образ жизни</h2>
      <p class="lead">Это поможет MODUS лучше понимать контекст.</p>
      <div class="form-row"><label>Шагов в среднем<input id="obStepsAvg" type="number" min="0" value="${esc(data.stepsAvg||'')}"></label><label>Тренировок в неделю<input id="obWorkoutsWeek" type="number" min="0" value="${esc(data.workoutsWeek||'')}"></label></div>
      <label>Тип тренировок<input id="obWorkoutTypes" value="${esc(data.workoutTypes||'')}" placeholder="Например: силовые, барре"></label>
      <div class="form-row"><label>Сон, часов<input id="obSleep" type="number" step="0.5" min="0" value="${esc(data.sleep||'')}"></label><label>Активность<select id="obActivity"><option value="">Не выбрано</option>${['Низкая','Средняя','Высокая'].map(x=>`<option ${data.activity===x?'selected':''}>${x}</option>`).join('')}</select></label></div>
      <div class="onboarding-actions"><button class="secondary" onclick="prevOnboarding()">Назад</button><button onclick="nextOnboarding()">Дальше</button></div>
    </div>`;

    const g = {...currentGoals(), ...(data.goals||{})};
    return `${top}<div class="onboarding-card">
      <h2>Твои ориентиры</h2>
      <p class="lead">MODUS не будет менять их без твоего подтверждения.</p>
      <div class="form-row"><label>Калории<input id="obCalories" type="number" value="${esc(g.calories)}"></label><label>Белок, г<input id="obProtein" type="number" value="${esc(g.protein)}"></label></div>
      <div class="form-row"><label>Жиры, г<input id="obFat" type="number" value="${esc(g.fat)}"></label><label>Углеводы, г<input id="obCarbs" type="number" value="${esc(g.carbs)}"></label></div>
      <div class="form-row"><label>Шаги<input id="obSteps" type="number" value="${esc(g.steps)}"></label><label>Тренировки/нед.<input id="obWorkouts" type="number" value="${esc(g.workouts)}"></label></div>
      <p class="onboarding-note">Все значения можно изменить позже в Профиль → Цели.</p>
      <div class="onboarding-actions"><button class="secondary" onclick="prevOnboarding()">Назад</button><button onclick="finishOnboarding(false)">Готово</button></div>
    </div>`;
  }

  let onboardingStep = 1;
  let onboardingData = currentProfile();

  function captureStep(){
    const val = id => document.getElementById(id)?.value ?? '';
    if(onboardingStep===3){
      Object.assign(onboardingData,{name:val('obName').trim(),age:val('obAge'),height:val('obHeight'),weight:val('obWeight'),targetMin:val('obTargetMin'),targetMax:val('obTargetMax')});
    }
    if(onboardingStep===4){
      Object.assign(onboardingData,{stepsAvg:val('obStepsAvg'),workoutsWeek:val('obWorkoutsWeek'),workoutTypes:val('obWorkoutTypes').trim(),sleep:val('obSleep'),activity:val('obActivity')});
    }
    if(onboardingStep===5){
      const n=id=>Number(val(id)||0);
      onboardingData.goals={calories:n('obCalories'),protein:n('obProtein'),fat:n('obFat'),carbs:n('obCarbs'),steps:n('obSteps'),workouts:n('obWorkouts')};
    }
  }

  function drawOnboarding(){
    let root = document.getElementById('onboarding');
    if(!root){
      root=document.createElement('div');root.id='onboarding';document.body.appendChild(root);
    }
    root.innerHTML=`<div class="onboarding-wrap">${onboardingScreen(onboardingStep,onboardingData)}</div>`;
    root.scrollTop=0;
  }

  window.chooseGoal = function(goal){ onboardingData.goal=goal; drawOnboarding(); };
  window.nextOnboarding = function(){ captureStep(); onboardingStep=Math.min(5,onboardingStep+1); drawOnboarding(); };
  window.prevOnboarding = function(){ captureStep(); onboardingStep=Math.max(1,onboardingStep-1); drawOnboarding(); };
  window.finishOnboarding = function(skip){
    if(!skip) captureStep();
    const {goals,...profile}=onboardingData;
    writeJSON(PROFILE_KEY,profile);
    if(goals){
      writeJSON(GOALS_KEY,goals);
      if(goals.calories>0 && typeof db!=='undefined'){ db.goal=goals.calories; if(typeof save==='function') save(); }
    }
    localStorage.setItem(ONBOARDING_KEY,'done');
    document.getElementById('onboarding')?.remove();
    enhanceHeader();
    if(typeof render==='function') render();
  };
  window.resetOnboarding = function(){
    localStorage.removeItem(ONBOARDING_KEY);
    closeProfile();
    onboardingStep=1; onboardingData=currentProfile(); drawOnboarding();
  };

  injectStage2Styles();
  enhancedRender();

  if(!localStorage.getItem(ONBOARDING_KEY)){
    // Splash остаётся поверх; onboarding появится сразу после заставки.
    drawOnboarding();
  }
})();
