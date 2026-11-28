
'use strict';

(() => {
  const GOALS_KEY = 'modus-goals-v2';
  let foodDraft = [];
  let foodMeal = autoMeal();

  const readJSON = (key, fallback={}) => {
    try { return {...fallback, ...(JSON.parse(localStorage.getItem(key)) || {})}; }
    catch { return fallback; }
  };

  const FOODS = [
    ['гречка готовая',['гречка готовая','гречка вареная','гречка отварная','гречневая каша'],110,4,1,21],
    ['гречка сухая',['гречка сухая','гречневая крупа'],343,13,3.4,71.5],
    ['рис готовый',['рис готовый','рис вареный','рис отварной'],130,2.7,.3,28],
    ['рис сухой',['рис сухой','рисовая крупа'],360,7,.7,80],
    ['овсянка готовая',['овсянка','овсяная каша'],71,2.5,1.5,12],
    ['овсяные хлопья сухие',['овсяные хлопья','геркулес сухой'],366,12.3,6.1,59.5],
    ['пшенная каша',['пшенная каша','пшено готовое'],119,3.5,3.9,18.5],
    ['макароны готовые',['макароны готовые','паста готовая','спагетти готовые'],157,5.8,.9,31],
    ['макароны сухие',['макароны сухие','паста сухая','спагетти сухие'],350,12,2,72],
    ['картофель отварной',['картофель','картошка вареная','картофель отварной'],87,1.9,.1,20],
    ['батат',['батат'],86,1.6,.1,20],
    ['чечевица готовая',['чечевица','чечевица готовая'],116,9,.4,20],
    ['нут готовый',['нут','нут готовый'],164,8.9,2.6,27.4],
    ['хлеб белый',['хлеб белый','белый хлеб','батон'],265,9,3.2,49],
    ['хлеб цельнозерновой',['хлеб цельнозерновой','цельнозерновой хлеб'],247,13,4.2,41],
    ['лаваш',['лаваш'],275,9.1,1.2,55.7],
    ['банан',['банан'],89,1.1,.3,23],
    ['яблоко',['яблоко'],52,.3,.2,14],
    ['киви',['киви'],61,1.1,.5,15],
    ['груша',['груша'],57,.4,.1,15],
    ['апельсин',['апельсин'],47,.9,.1,12],
    ['мандарин',['мандарин'],53,.8,.3,13],
    ['виноград',['виноград'],69,.7,.2,18],
    ['малина',['малина'],52,1.2,.7,12],
    ['клубника',['клубника'],32,.7,.3,8],
    ['авокадо',['авокадо'],160,2,15,9],
    ['огурец',['огурец','огурцы'],15,.7,.1,3.6],
    ['помидор',['помидор','помидоры','томат'],18,.9,.2,3.9],
    ['морковь',['морковь'],41,.9,.2,10],
    ['брокколи',['брокколи'],34,2.8,.4,7],
    ['яйцо',['яйцо','яйца'],143,12.6,9.5,.7],
    ['куриная грудка готовая',['куриная грудка','куриное филе','курица готовая'],165,31,3.6,0],
    ['индейка готовая',['индейка','филе индейки'],135,29,2,0],
    ['ветчина из индейки',['ветчина индейки','ветчина из индейки'],110,17,4,2],
    ['говядина готовая',['говядина'],217,26,12,0],
    ['лосось',['лосось','семга','форель'],208,20,13,0],
    ['тунец в собственном соку',['тунец','тунец в собственном соку'],116,26,1,0],
    ['креветки',['креветки'],99,24,.3,0],
    ['творог 9%',['творог 9','творог'],159,16,9,3],
    ['творог 5%',['творог 5'],145,17,5,3],
    ['йогурт натуральный',['йогурт натуральный','натуральный йогурт'],75,5,3,7],
    ['греческий йогурт',['греческий йогурт','теос'],93,8.5,3,6],
    ['сыр',['сыр'],350,25,27,2],
    ['моцарелла',['моцарелла'],280,28,17,3.1],
    ['фета',['фета','сиртаки'],264,14,21,4],
    ['молоко 2,5%',['молоко','молоко 2.5'],52,3,2.5,4.7],
    ['масло сливочное',['масло сливочное','сливочное масло'],748,.5,82,.8],
    ['масло растительное',['масло растительное','оливковое масло','подсолнечное масло'],884,0,100,0],
    ['сырники',['сырники'],220,12,10,20],
    ['пельмени',['пельмени'],250,11,12,25],
    ['шоколад',['шоколад','аленка','милка'],540,6,32,57],
    ['конфеты шоколадные',['конфеты','конфета'],500,5,30,60],
    ['капучино',['капучино'],50,2.5,2.5,4],
    ['латте',['латте'],55,2.8,2.8,4.5],
    ['американо',['американо'],2,0,0,0],
    ['кефир',['кефир'],53,3,2.5,4],
    ['протеиновый пудинг',['протеиновый пудинг','пудинг протеиновый'],75,10,1.5,5]
  ];

  function injectStage4Styles(){
    if(document.getElementById('modus-stage4-style')) return;
    const style=document.createElement('style');
    style.id='modus-stage4-style';
    style.textContent=`
      body.food-v2 main > .muted{display:none}
      .food-v2-wrap{padding-top:4px}
      .food-hero{margin:8px 2px 17px}
      .food-hero h2{margin:0;font-size:31px;letter-spacing:-1.3px}
      .food-hero p{margin:6px 0 0;color:var(--muted);font-size:14px}

      .food-summary{padding:20px}
      .food-summary-top{display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
      .food-summary-main strong{display:block;color:var(--primary);font-size:34px;line-height:1;font-weight:780;letter-spacing:-1.4px}
      .food-summary-main span{font-size:12px;color:var(--muted)}
      .food-summary-remain{text-align:right;font-size:13px;color:var(--muted)}
      .food-summary-remain b{display:block;color:var(--text);font-size:15px}
      .food-macros{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px}
      .food-macro{padding:12px;border-radius:18px;background:var(--soft)}
      .food-macro small{display:block;margin-bottom:3px;font-size:10px}
      .food-macro strong{font-size:16px;color:var(--primary)}

      .food-input-card h3{margin-bottom:5px}
      .food-input-card .hint{margin:0 0 12px;color:var(--muted);font-size:12px}
      .meal-pills{display:flex;gap:6px;overflow:auto;padding:2px 0 10px;scrollbar-width:none}
      .meal-pills::-webkit-scrollbar{display:none}
      .meal-pill{
        flex:0 0 auto;min-height:38px;padding:8px 12px;border-radius:999px;
        color:var(--primary);background:var(--soft);font-size:12px
      }
      .meal-pill.active{color:#fff;background:var(--primary)}
      #foodSmartV2{min-height:104px;font-size:16px;background:#FAF9F7}
      .food-input-actions{display:flex;gap:8px;flex-wrap:wrap}
      .food-input-actions button{flex:1}
      .food-examples{margin-top:12px;color:var(--muted);font-size:11px;line-height:1.5}

      .frequent-row{display:flex;gap:7px;overflow:auto;padding:2px 0 4px;scrollbar-width:none}
      .frequent-row::-webkit-scrollbar{display:none}
      .frequent-chip{
        flex:0 0 auto;min-height:38px;padding:8px 12px;border-radius:999px;
        color:var(--primary);background:#fff;border:1px solid var(--hairline);font-size:12px
      }

      .draft-card{margin-top:14px;padding:14px;border-radius:20px;background:var(--soft)}
      .draft-title{font-size:13px;font-weight:720;color:var(--primary);margin-bottom:8px}
      .draft-line{
        display:grid;grid-template-columns:1fr auto;gap:10px;align-items:start;
        padding:9px 0;border-bottom:1px solid rgba(48,58,89,.08)
      }
      .draft-line:last-child{border-bottom:0}
      .draft-line strong{display:block;font-size:14px}
      .draft-line small{font-size:11px}
      .draft-kcal{font-size:14px;font-weight:720;color:var(--primary)}
      .draft-total{display:flex;justify-content:space-between;gap:10px;margin-top:11px;font-weight:720}
      .draft-actions{display:flex;gap:8px;margin-top:12px}
      .draft-actions button{flex:1}

      .meal-section{margin-top:18px}
      .meal-header{
        display:flex;align-items:center;justify-content:space-between;gap:12px;
        margin:0 2px 8px
      }
      .meal-header h3{margin:0;font-size:18px}
      .meal-header span{color:var(--muted);font-size:12px}
      .food-entry-card{
        position:relative;display:grid;grid-template-columns:1fr auto;gap:10px;
        padding:15px 15px;margin:7px 0;border-radius:21px;background:#fff;
        border:1px solid var(--hairline);box-shadow:0 7px 20px rgba(37,38,42,.03)
      }
      .food-entry-main strong{display:block;font-size:15px;line-height:1.25}
      .food-entry-meta{margin-top:5px;color:var(--muted);font-size:11px}
      .food-entry-kcal{text-align:right;color:var(--primary);font-size:15px;font-weight:760;white-space:nowrap}
      .food-entry-kcal small{display:block;font-size:9px;font-weight:500}
      .food-menu-btn{
        position:absolute;right:8px;bottom:6px;width:30px;height:30px;min-height:30px;padding:0;
        border-radius:50%;color:var(--muted);background:transparent;font-size:18px
      }
      .empty-meal{
        padding:15px;border:1px dashed rgba(48,58,89,.14);border-radius:20px;
        color:var(--muted);font-size:12px;text-align:center
      }

      .food-sheet{
        position:fixed;inset:0;z-index:9300;display:flex;align-items:flex-end;justify-content:center;
        background:rgba(37,38,42,.34);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)
      }
      .food-sheet-card{
        width:min(100%,680px);max-height:88dvh;overflow:auto;
        padding:20px 18px calc(22px + env(safe-area-inset-bottom));
        border-radius:30px 30px 0 0;background:var(--bg)
      }
      .food-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
      .food-sheet-head h3{margin:0}
      .food-sheet-close{
        width:40px;height:40px;min-height:40px;padding:0;border-radius:50%;
        color:var(--primary);background:var(--soft);font-size:21px
      }
      .food-menu-list{display:grid;gap:8px;margin-top:15px}
      .food-menu-list button{text-align:left;background:#fff;color:var(--primary);border:1px solid var(--hairline)}
      .food-menu-list .danger{color:var(--danger);background:#FAEEEE}

      .ai-estimate-note{
        margin-top:10px;padding:11px 12px;border-radius:16px;
        background:#F3F0F6;color:var(--muted);font-size:11px
      }
      .food-status{min-height:20px;margin-top:8px;color:var(--warning);font-size:12px}
    `;
    document.head.appendChild(style);
  }

  function norm(s){
    return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[–—]/g,'-').trim();
  }

  function autoMeal(){
    const h=new Date().getHours();
    if(h<11) return 'Завтрак';
    if(h<16) return 'Обед';
    if(h<21) return 'Ужин';
    return 'Перекус';
  }

  function inferMeal(x){
    if(x.meal) return x.meal;
    const ts=Number(x.id);
    if(Number.isFinite(ts) && ts>1e12 && ts<2e13){
      const h=new Date(ts).getHours();
      if(h<11) return 'Завтрак';
      if(h<16) return 'Обед';
      if(h<21) return 'Ужин';
    }
    return 'Перекус';
  }

  function goals(){
    return readJSON(GOALS_KEY,{
      calories:(typeof db!=='undefined'&&db.goal)||1700,
      protein:110,fat:60,carbs:180
    });
  }

  function stats(){
    const rows=foodRows();
    const val=k=>rnd(rows.reduce((a,x)=>a+(Number(x[k])||0),0));
    return {rows,kcal:val('k'),p:val('p'),f:val('f'),c:val('c')};
  }

  function formatTime(x){
    if(x.time) return x.time;
    const ts=Number(x.id);
    if(Number.isFinite(ts)&&ts>1e12&&ts<2e13){
      return new Date(ts).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
    }
    return '';
  }

  function cleanDisplayName(s){
    return String(s||'Продукт').replace(/\s+\d+(?:[.,]\d+)?\s*г\s*$/i,'').trim();
  }

  function splitInput(text){
    let t=String(text||'').trim();
    if(!t) return [];
    t=t.replace(/(\d),(\d)/g,'$1.$2');
    // Запятая делит продукты только если после неё начинается слово, а не число из маркировки "426 ккал на 100 г".
    let parts=t.split(/;|\n|,\s*(?=[A-Za-zА-Яа-яЁё])|\s+и\s+(?=[A-Za-zА-Яа-яЁё])/u)
      .map(x=>x.trim()).filter(Boolean);
    return parts;
  }

  function favoriteMatch(t){
    if(!Array.isArray(db.fav)) return null;
    return db.fav
      .slice().sort((a,b)=>String(b.name).length-String(a.name).length)
      .find(x=>norm(t).includes(norm(x.name)));
  }

  function findFood(t){
    const nt=norm(t);
    // Сначала специфичные совпадения.
    let candidates=FOODS.map(x=>[x,Math.max(...x[1].map(a=>nt.includes(norm(a))?norm(a).length:0))])
      .filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
    return candidates.length?candidates[0][0]:null;
  }

  function parseLocal(piece){
    const original=piece.trim();
    const t=norm(original).replace(/(\d),(\d)/g,'$1.$2');

    // Прямое число калорий: "120 к", "конфеты 150 ккал".
    const kcal=t.match(/(?:^|\s)(\d+(?:\.\d+)?)\s*(?:ккал|калорий|к)(?![а-яa-z])/u);
    const per100=t.match(/(\d+(?:\.\d+)?)\s*(?:ккал|калорий|к)\s*(?:на|\/)\s*100\s*г/u);
    const grams=t.match(/(\d+(?:\.\d+)?)\s*(?:грамм[а-я]*|г)(?![а-яa-z])/u);

    if(per100){
      if(!grams) return {needs:'weight',source:original,message:'Укажи вес порции в граммах.'};
      const weight=Number(grams[1]), per=Number(per100[1]);
      // Если найденное число граммов относится к "100 г" из per100, ищем другое число граммов до этой фразы.
      const all=[...t.matchAll(/(\d+(?:\.\d+)?)\s*(?:грамм[а-я]*|г)(?![а-яa-z])/gu)].map(m=>Number(m[1]));
      const actual=all.find(v=>v!==100) ?? weight;
      return {
        name: cleanDisplayName(original.replace(per100[0],'').trim()),
        amount:actual, unit:'г', k:rnd(per*actual/100),
        p:null,f:null,c:null,estimate:false,source:'label'
      };
    }

    if(kcal){
      return {
        name: cleanDisplayName(original.replace(kcal[0],'').trim()) || 'Запись',
        amount:null,unit:'',k:Number(kcal[1]),p:null,f:null,c:null,estimate:false,source:'user'
      };
    }

    // Количество яиц без граммов.
    const eggCount=t.match(/(\d+)\s*(?:шт\.?\s*)?(?:яйц[ао]?|яиц)/u);
    if(eggCount && !grams){
      const n=Number(eggCount[1]), perEgg=143*50/100;
      return {name:`Яйца · ${n} шт`,amount:n,unit:'шт',k:rnd(perEgg*n),p:rnd(12.6*.5*n),f:rnd(9.5*.5*n),c:rnd(.7*.5*n),estimate:true,source:'base'};
    }

    let amount=grams?Number(grams[1]):null;

    // Кофе: 0.3 = 300 мл; 300 мл также поддерживается.
    if(/капучино|латте|американо/.test(t)){
      const short=t.match(/(?:капучино|латте|американо)\s*(0\.\d+)/);
      const ml=t.match(/(\d+(?:\.\d+)?)\s*мл/u);
      if(short) amount=Number(short[1])*1000;
      if(ml) amount=Number(ml[1]);
    }

    const fav=favoriteMatch(t);
    if(fav && amount){
      return {name:`${fav.name} · ${amount} г`,amount,unit:'г',k:rnd(Number(fav.k)*amount/100),p:scale(fav.p,amount),f:scale(fav.f,amount),c:scale(fav.c,amount),estimate:false,source:'favorite'};
    }

    // Не угадываем сухой/готовый вес крупы.
    if(/гречк|рис|макарон|паст[аы]/u.test(t) && !/сух|готов|варен|отвар|каша/.test(t)){
      return {needs:'state',source:original,message:'Уточни: сухой или готовый вес?'};
    }

    const food=findFood(t);
    if(!food) return {unknown:true,source:original};

    if(!amount){
      // Кофе без объёма и обычная еда без веса — уточняем, кроме некоторых напитков.
      return {needs:'weight',source:original,message:/капучино|латте|американо/.test(t)?'Укажи объём напитка, например 0,3 л.':'Укажи вес порции в граммах.'};
    }

    return {
      name:`${food[0]} · ${amount} ${/капучино|латте|американо/.test(t)?'мл':'г'}`,
      amount,unit:/капучино|латте|американо/.test(t)?'мл':'г',
      k:rnd(food[2]*amount/100),
      p:scale(food[3],amount),f:scale(food[4],amount),c:scale(food[5],amount),
      estimate:true,source:'base'
    };
  }

  function scale(v,a){ return v==null?null:rnd(Number(v)*Number(a)/100); }

  async function parsePiece(piece){
    const local=parseLocal(piece);
    if(!local.unknown) return local;

    // Если ACCESS_CODE сохранён, неизвестное блюдо пробуем оценить через уже подключённый MODUS AI.
    const access=localStorage.getItem('modus-access')||'';
    const endpoint=localStorage.getItem('modus-endpoint')||'https://modus-coach.onrender.com/';
    if(!access) return {...local,message:'Не нашла в локальной базе. Можно ввести калории вручную или сохранить продукт в «Часто ем».'};

    try{
      const prompt=`Оцени еду для дневника питания: "${piece}". Верни ТОЛЬКО JSON без markdown в формате {"name":"название","k":число,"p":число|null,"f":число|null,"c":число|null,"note":"краткое уточнение"}. k — калории на указанную пользователем порцию, не на 100 г. Если порция не указана и без неё оценка ненадёжна, верни {"need":"weight","message":"что уточнить"}. Не делай медицинских выводов.`;
      const r=await fetch(endpoint,{
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+access},
        body:JSON.stringify({question:prompt,summary:null})
      });
      if(!r.ok) throw Error();
      const data=await r.json();
      const raw=String(data.answer||'');
      const objMatch=raw.match(/\{[\s\S]*\}/);
      if(!objMatch) throw Error();
      const obj=JSON.parse(objMatch[0]);
      if(obj.need) return {needs:obj.need,source:piece,message:obj.message||'Уточни размер порции.'};
      if(!Number.isFinite(Number(obj.k))) throw Error();
      return {
        name:obj.name||piece,k:rnd(Number(obj.k)),
        p:nullableNum(obj.p),f:nullableNum(obj.f),c:nullableNum(obj.c),
        estimate:true,source:'ai',note:obj.note||'AI-оценка. Значение приблизительное.'
      };
    }catch{
      return {unknown:true,source:piece,message:'Не удалось оценить автоматически. Введи калории вручную.'};
    }
  }

  function nullableNum(v){
    if(v===null || v===undefined || v==='') return null;
    const n=Number(v); return Number.isFinite(n)?rnd(n):null;
  }

  function mealTabs(){
    return ['Завтрак','Обед','Ужин','Перекус'].map(m=>
      `<button class="meal-pill ${foodMeal===m?'active':''}" onclick="setFoodMeal('${m}')">${m}</button>`
    ).join('');
  }

  function frequentFoods(){
    const map=new Map();
    [...db.food].reverse().forEach(x=>{
      const key=cleanDisplayName(x.name);
      if(!key || map.has(key)) return;
      map.set(key,x);
    });
    return [...map.values()].slice(0,6);
  }

  function foodSummaryMarkup(){
    const s=stats(),g=goals();
    const rem=g.calories?Math.round(g.calories-s.kcal):null;
    return `<section class="food-summary">
      <div class="food-summary-top">
        <div class="food-summary-main"><strong>${s.kcal}</strong><span>из ${g.calories||'—'} ккал</span></div>
        <div class="food-summary-remain"><b>${rem==null?'—':rem>=0?`≈ ${rem} осталось`:`+${Math.abs(rem)} выше`}</b>сегодня</div>
      </div>
      <div class="bar"><i style="width:${g.calories?Math.min(100,s.kcal/g.calories*100):0}%"></i></div>
      <div class="food-macros">
        <div class="food-macro"><small>Белки</small><strong>${s.p} / ${g.protein||'—'} г</strong></div>
        <div class="food-macro"><small>Жиры</small><strong>${s.f} / ${g.fat||'—'} г</strong></div>
        <div class="food-macro"><small>Углеводы</small><strong>${s.c} / ${g.carbs||'—'} г</strong></div>
      </div>
    </section>`;
  }

  function draftMarkup(){
    if(!foodDraft.length) return '';
    const totalK=rnd(foodDraft.reduce((a,x)=>a+(Number(x.k)||0),0));
    return `<div class="draft-card">
      <div class="draft-title">MODUS распознал</div>
      ${foodDraft.map((x,i)=>`<div class="draft-line">
        <div><strong>${esc(x.name||x.source)}</strong><small>${x.source==='ai'?'AI-оценка · ':x.estimate?'≈ ':''}${macroText(x)}</small></div>
        <div class="draft-kcal">${x.estimate?'≈ ':''}${x.k} ккал</div>
      </div>`).join('')}
      <div class="draft-total"><span>Итого</span><span>${totalK} ккал</span></div>
      ${foodDraft.some(x=>x.source==='ai')?'<div class="ai-estimate-note">AI-оценка приблизительная. Перед записью проверь порцию и при необходимости измени данные.</div>':''}
      <div class="draft-actions"><button class="secondary" onclick="clearFoodDraft()">Отмена</button><button onclick="saveFoodDraft()">Записать всё</button></div>
    </div>`;
  }

  function macroText(x){
    const vals=[];
    if(x.p!=null) vals.push(`Б ${x.p}`);
    if(x.f!=null) vals.push(`Ж ${x.f}`);
    if(x.c!=null) vals.push(`У ${x.c}`);
    return vals.length?vals.join(' · '):'КБЖУ неполные';
  }

  function mealSection(meal){
    const rows=foodRows().filter(x=>inferMeal(x)===meal);
    const kcal=rnd(rows.reduce((a,x)=>a+(Number(x.k)||0),0));
    return `<div class="meal-section">
      <div class="meal-header"><h3>${meal}</h3><span>${rows.length?`${kcal} ккал`:'пока пусто'}</span></div>
      ${rows.length?rows.map(foodEntry).join(''):`<div class="empty-meal">Здесь появятся записи ${meal.toLowerCase()}а.</div>`}
    </div>`;
  }

  function foodEntry(x){
    return `<div class="food-entry-card">
      <div class="food-entry-main">
        <strong>${esc(x.name)}</strong>
        <div class="food-entry-meta">${formatTime(x)?esc(formatTime(x))+' · ':''}${macroText(x)}${x.estimate?' · приблизительно':''}</div>
      </div>
      <div class="food-entry-kcal">${x.estimate?'≈ ':''}${x.k}<small>ккал</small></div>
      <button class="food-menu-btn" onclick="openFoodMenu(${JSON.stringify(x.id)})" aria-label="Меню записи">•••</button>
    </div>`;
  }

  function foodMarkup(){
    const frequent=frequentFoods();
    return `<div class="food-v2-wrap">
      <div class="food-hero"><h2>Питание</h2><p>Просто напиши MODUS, что ты съела.</p></div>

      ${foodSummaryMarkup()}

      <section class="food-input-card">
        <h3>Что ты съела?</h3>
        <p class="hint">Можно написать несколько продуктов одной строкой.</p>
        <div class="meal-pills">${mealTabs()}</div>
        <textarea id="foodSmartV2" placeholder="Например: банан 120 г, творог 150 г и капучино 0,3"></textarea>
        <div class="food-input-actions">
          <button onclick="parseFoodV2()">Рассчитать</button>
          <button class="secondary" onclick="openManualFoodV2()">Вручную</button>
        </div>
        <div id="foodStatusV2" class="food-status"></div>
        <div class="food-examples">Понимает: <b>120 к</b> · <b>25 г шоколада, 426 ккал на 100 г</b> · <b>2 яйца</b> · <b>100 г гречки готовой</b></div>
        ${draftMarkup()}
      </section>

      ${frequent.length?`<div class="quick-title">Часто ем</div><div class="frequent-row">${frequent.map(x=>`<button class="frequent-chip" onclick="quickRepeatFood(${JSON.stringify(x.id)})">${esc(cleanDisplayName(x.name))}</button>`).join('')}</div>`:''}

      ${['Завтрак','Обед','Ужин','Перекус'].map(mealSection).join('')}
    </div>`;
  }

  function updateFoodIfNeeded(){
    document.body.classList.toggle('food-v2',tab===1);
    if(tab===1){
      const view=document.getElementById('view');
      if(view) view.innerHTML=foodMarkup();
    }
  }

  const prevRender=window.render||render;
  const stage4Render=function(){
    prevRender();
    updateFoodIfNeeded();
  };
  window.render=stage4Render;
  try{render=stage4Render;}catch{}

  window.setFoodMeal=function(meal){foodMeal=meal;render();};

  window.parseFoodV2=async function(){
    const field=document.getElementById('foodSmartV2');
    const status=document.getElementById('foodStatusV2');
    if(!field || !field.value.trim()) return;
    const pieces=splitInput(field.value);
    if(!pieces.length) return;
    if(status) status.textContent='MODUS разбирает запись…';

    const parsed=[];
    for(const piece of pieces){
      const item=await parsePiece(piece);
      if(item.needs || item.unknown){
        if(status) status.textContent=item.message||`Нужно уточнить: ${piece}`;
        foodDraft=[];
        render();
        const st=document.getElementById('foodStatusV2');
        if(st) st.textContent=item.message||`Не удалось распознать: ${piece}`;
        return;
      }
      parsed.push(item);
    }
    foodDraft=parsed;
    render();
  };

  window.clearFoodDraft=function(){foodDraft=[];render();};

  window.saveFoodDraft=function(){
    const now=new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
    foodDraft.forEach((x,i)=>{
      db.food.push({
        name:x.name||x.source,
        k:Number(x.k)||0,p:x.p??null,f:x.f??null,c:x.c??null,
        estimate:!!x.estimate,meal:foodMeal,time:now,
        date:day(),id:Date.now()+i+Math.random()
      });
    });
    foodDraft=[];
    save();render();
  };

  window.quickRepeatFood=function(id){
    const x=db.food.find(v=>String(v.id)===String(id));
    if(!x) return;
    db.food.push({...x,id:Date.now()+Math.random(),date:day(),time:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}),meal:foodMeal});
    save();render();
  };

  window.openManualFoodV2=function(existingId=null){
    const x=existingId!=null?db.food.find(v=>String(v.id)===String(existingId)):null;
    document.getElementById('foodSheet')?.remove();
    document.body.insertAdjacentHTML('beforeend',`<div class="food-sheet" id="foodSheet"><div class="food-sheet-card">
      <div class="food-sheet-head"><h3>${x?'Изменить запись':'Добавить вручную'}</h3><button class="food-sheet-close" onclick="closeFoodSheet()">×</button></div>
      <label>Название<input id="mfName" value="${esc(x?.name||'')}" placeholder="Например, сырники"></label>
      <div class="grid"><label>Ккал<input id="mfK" type="number" step="0.1" value="${x?.k??''}"></label><label>Приём пищи<select id="mfMeal">${['Завтрак','Обед','Ужин','Перекус'].map(m=>`<option ${inferMeal(x||{})===m?'selected':''}>${m}</option>`).join('')}</select></label></div>
      <div class="grid"><label>Белки<input id="mfP" type="number" step="0.1" value="${x?.p??''}"></label><label>Жиры<input id="mfF" type="number" step="0.1" value="${x?.f??''}"></label></div>
      <label>Углеводы<input id="mfC" type="number" step="0.1" value="${x?.c??''}"></label>
      <button style="width:100%;margin-top:8px" onclick="saveManualFoodV2(${existingId==null?'null':JSON.stringify(existingId)})">Сохранить</button>
    </div></div>`);
  };

  window.saveManualFoodV2=function(existingId){
    const n=document.getElementById('mfName')?.value.trim();
    const k=Number(document.getElementById('mfK')?.value);
    if(!n || !Number.isFinite(k)) return;
    const val=id=>{const raw=document.getElementById(id)?.value;return raw===''?null:Number(raw)};
    const data={name:n,k,p:val('mfP'),f:val('mfF'),c:val('mfC'),meal:document.getElementById('mfMeal')?.value||foodMeal,estimate:false,time:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})};
    if(existingId!=null){
      const x=db.food.find(v=>String(v.id)===String(existingId)); if(x) Object.assign(x,data);
    }else db.food.push({...data,date:day(),id:Date.now()+Math.random()});
    save();closeFoodSheet();render();
  };

  window.closeFoodSheet=function(){document.getElementById('foodSheet')?.remove();};

  window.openFoodMenu=function(id){
    const x=db.food.find(v=>String(v.id)===String(id)); if(!x) return;
    document.getElementById('foodSheet')?.remove();
    document.body.insertAdjacentHTML('beforeend',`<div class="food-sheet" id="foodSheet"><div class="food-sheet-card">
      <div class="food-sheet-head"><h3>${esc(cleanDisplayName(x.name))}</h3><button class="food-sheet-close" onclick="closeFoodSheet()">×</button></div>
      <div class="food-menu-list">
        <button onclick="closeFoodSheet();openManualFoodV2(${JSON.stringify(x.id)})">Изменить</button>
        <button onclick="duplicateFoodV2(${JSON.stringify(x.id)})">Дублировать</button>
        <button onclick="favoriteFoodV2(${JSON.stringify(x.id)})">Добавить в «Часто ем»</button>
        <button onclick="moveFoodV2(${JSON.stringify(x.id)})">Перенести в другой приём пищи</button>
        <button class="danger" onclick="deleteFoodV2(${JSON.stringify(x.id)})">Удалить</button>
      </div>
    </div></div>`);
  };

  window.duplicateFoodV2=function(id){
    const x=db.food.find(v=>String(v.id)===String(id)); if(!x) return;
    db.food.push({...x,id:Date.now()+Math.random(),time:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})});
    save();closeFoodSheet();render();
  };

  window.favoriteFoodV2=function(id){
    const x=db.food.find(v=>String(v.id)===String(id)); if(!x) return;
    const exists=db.fav.some(v=>norm(v.name)===norm(cleanDisplayName(x.name)));
    if(!exists) db.fav.push({name:cleanDisplayName(x.name),k:x.k,p:x.p??null,f:x.f??null,c:x.c??null,id:Date.now()});
    save();closeFoodSheet();render();
  };

  window.moveFoodV2=function(id){
    const x=db.food.find(v=>String(v.id)===String(id)); if(!x) return;
    const order=['Завтрак','Обед','Ужин','Перекус'];
    const cur=inferMeal(x), next=order[(order.indexOf(cur)+1)%order.length];
    x.meal=next; save();closeFoodSheet();render();
  };

  window.deleteFoodV2=function(id){
    if(!confirm('Удалить эту запись?')) return;
    db.food=db.food.filter(v=>String(v.id)!==String(id));
    save();closeFoodSheet();render();
  };

  injectStage4Styles();
  stage4Render();
})();
