
'use strict';
(() => {
  let period=30, chartType='Вес, кг';

  function css(){
    if(document.getElementById('s6css'))return;
    const s=document.createElement('style');s.id='s6css';s.textContent=`
      body.progress-v2 main>.muted{display:none}.progwrap{padding-top:4px}.proghead{margin:8px 2px 15px}.proghead h2{margin:0;font-size:31px}
      .periods,.charttabs{display:flex;gap:6px;overflow:auto;scrollbar-width:none}.periods button,.charttabs button{flex:0 0 auto;min-height:38px;padding:8px 12px;border-radius:999px;background:var(--soft);color:var(--primary);font-size:12px}
      .periods button.on,.charttabs button.on{background:var(--primary);color:#fff}.statsgrid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.statcard{background:#fff;border:1px solid var(--hairline);border-radius:22px;padding:15px}
      .statcard small{display:block}.statcard b{display:block;color:var(--primary);font-size:23px;margin:4px 0}.chartcard svg{width:100%;height:190px}.reportnote{padding:14px;border-radius:18px;background:var(--soft);font-size:13px}
      .metricquick{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.metricquick button{background:var(--soft);color:var(--primary);padding:10px 5px;font-size:11px}
    `;document.head.appendChild(s)
  }
  const iso=d=>new Date(d).toISOString().slice(0,10);
  function range(){
    const end=new Date(day()+'T12:00:00');if(period===0)return {from:'0000-01-01',to:day(),days:null};
    const start=new Date(end);start.setDate(start.getDate()-period+1);return {from:iso(start),to:day(),days:period}
  }
  function foods(){const r=range();return db.food.filter(x=>x.date>=r.from&&x.date<=r.to)}
  function works(){const r=range();return db.work.filter(x=>x.date>=r.from&&x.date<=r.to)}
  function metrics(type=null){const r=range();return db.metrics.filter(x=>x.date>=r.from&&x.date<=r.to&&(!type||x.type===type)).sort((a,b)=>a.date.localeCompare(b.date))}
  const avg=a=>a.length?rnd(a.reduce((x,y)=>x+Number(y||0),0)/a.length):null;
  function dailyFood(){
    const m={};foods().forEach(x=>{m[x.date]??={k:0,p:0,f:0,c:0};['k','p','f','c'].forEach(k=>m[x.date][k]+=Number(x[k]||0))});return m
  }
  function weightStats(){
    const all=metrics('Вес, кг');if(!all.length)return {latest:null,avg7:null,delta:null};
    const latest=all.at(-1).v;
    const end=new Date(day()+'T12:00:00'),a=new Date(end),b=new Date(end);a.setDate(a.getDate()-6);b.setDate(b.getDate()-13);
    const cur=db.metrics.filter(x=>x.type==='Вес, кг'&&x.date>=iso(a)&&x.date<=day()).map(x=>Number(x.v));
    const prev=db.metrics.filter(x=>x.type==='Вес, кг'&&x.date>=iso(b)&&x.date<iso(a)).map(x=>Number(x.v));
    const ca=avg(cur),pa=avg(prev);return {latest,avg7:ca,delta:ca!=null&&pa!=null?rnd(ca-pa):null}
  }
  function chart(){
    let pts=[];
    if(chartType==='Калории'){const d=dailyFood();pts=Object.entries(d).map(([date,v])=>({date,v:v.k}))}
    else if(chartType==='Шаги')pts=metrics('Шаги').map(x=>({date:x.date,v:Number(x.v)}));
    else pts=metrics(chartType).map(x=>({date:x.date,v:Number(x.v)}));
    if(!pts.length)return `<div class="emptyfood">Пока недостаточно данных для графика.</div>`;
    const vals=pts.map(x=>x.v),lo=Math.min(...vals),hi=Math.max(...vals),span=hi-lo||1,w=320,h=170;
    const xy=pts.map((x,i)=>[24+i*(w-48)/Math.max(1,pts.length-1),135-(x.v-lo)/span*100]);
    return `<svg viewBox="0 0 320 170" aria-label="График"><line x1="24" x2="296" y1="135" y2="135" stroke="rgba(48,58,89,.12)"/><polyline points="${xy.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#303A59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${xy.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#8E91B8"/>`).join('')}<text x="4" y="25" font-size="10" fill="#74757A">${hi}</text><text x="4" y="140" font-size="10" fill="#74757A">${lo}</text><text x="24" y="160" font-size="9" fill="#74757A">${pts[0].date.slice(5)}</text><text x="258" y="160" font-size="9" fill="#74757A">${pts.at(-1).date.slice(5)}</text></svg>`
  }
  function view(){
    const d=dailyFood(),days=Object.keys(d).length, vals=Object.values(d),ws=weightStats(),st=metrics('Шаги').map(x=>Number(x.v)),sleep=metrics('Сон, ч').map(x=>Number(x.v)),w=works();
    const r=range(),expected=r.days||Math.max(1,Math.round((new Date(day())-new Date(Math.min(...db.food.map(x=>new Date(x.date).getTime()).filter(Number.isFinite))))/86400000)+1||1);
    const completeness=r.days?`${days}/${r.days}`:`${days} дней`;
    return `<div class="progwrap"><div class="proghead"><h2>Прогресс</h2><p class="muted">Смотри на тенденции, а не на одну цифру.</p></div>
      <div class="periods">${[[7,'7 дней'],[30,'30 дней'],[90,'3 месяца'],[0,'Всё время']].map(([v,n])=>`<button class="${period===v?'on':''}" onclick="setPeriod6(${v})">${n}</button>`).join('')}</div>
      <section><div class="statsgrid">
        <div class="statcard"><small>Средний вес 7 дней</small><b>${ws.avg7??'—'}</b><span>${ws.delta==null?'нет сравнения':(ws.delta>0?'+':'')+ws.delta+' кг к прошлой неделе'}</span></div>
        <div class="statcard"><small>Средние калории</small><b>${days?Math.round(avg(vals.map(x=>x.k))):'—'}</b><span>по ${completeness}</span></div>
        <div class="statcard"><small>Шаги</small><b>${st.length?Math.round(avg(st)):'—'}</b><span>среднее по записям</span></div>
        <div class="statcard"><small>Тренировки</small><b>${w.length}</b><span>${w.reduce((a,x)=>a+Number(x.min||0),0)} мин</span></div>
      </div></section>
      <section class="chartcard"><h3>График</h3><div class="charttabs">${['Вес, кг','Талия, см','Калории','Шаги'].map(t=>`<button class="${chartType===t?'on':''}" onclick="setChart6(${JSON.stringify(t)})">${t.replace(', кг','').replace(', см','')}</button>`).join('')}</div>${chart()}</section>
      <section><h3>Качество данных</h3><div class="reportnote">${r.days&&days<Math.ceil(r.days*.5)?`Заполнено только ${days} из ${r.days} дней. Данных пока недостаточно, чтобы уверенно оценивать весь период.`:`Заполнено ${completeness}. Средние считаются только по дням, где есть записи.`}</div></section>
      <section><h3>Быстро добавить</h3><div class="metricquick"><button onclick="openQuickMetric('Вес, кг','Вес','кг','0.1')">Вес</button><button onclick="openQuickMetric('Талия, см','Талия','см','0.1')">Талия</button><button onclick="openQuickMetric('Сон, ч','Сон','ч','0.1')">Сон</button></div></section>
      <section class="coach-home"><div class="coach-badge">✦ MODUS COACH</div><h3>Разобрать прогресс</h3><p>AI может сопоставить питание, тренировки и тренд веса за период.</p><button onclick="prefillAI('Проанализируй мой прогресс за последние ${period||90} дней. Учитывай полноту дневника и не делай выводы по одному взвешиванию.')">Спросить AI</button></section>
    </div>`
  }
  const prev=window.render||render,r6=()=>{prev();document.body.classList.toggle('progress-v2',tab===3);if(tab===3)document.getElementById('view').innerHTML=view()};
  window.render=r6;try{render=r6}catch{}
  window.setPeriod6=v=>{period=v;render()};window.setChart6=t=>{chartType=t;render()};
  css();r6()
})();
