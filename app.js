// إعدادات عامة
moment.locale('ar-sa');

const DAYS = [
  {name:'الأحد', offset:0},
  {name:'الإثنين', offset:1},
  {name:'الثلاثاء', offset:2},
  {name:'الأربعاء', offset:3},
  {name:'الخميس', offset:4},
];

const termEl = document.getElementById('term');
const termStartEl = document.getElementById('termStart');
const weeksCountEl = document.getElementById('weeksCount');
const saveConfigBtn = document.getElementById('saveConfig');
const weekSelect = document.getElementById('weekSelect');
const prevWeekBtn = document.getElementById('prevWeek');
const nextWeekBtn = document.getElementById('nextWeek');
const weekRange = document.getElementById('weekRange');
const weekBody = document.getElementById('weekBody');
const printBtn = document.getElementById('printBtn');
const exportBtn = document.getElementById('exportBtn');
const importInput = document.getElementById('importInput');
const clearBtn = document.getElementById('clearBtn');

const STORAGE_KEY = 'weekly_calendar_1447';

function loadAll(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}'); }catch{return {}} }
function saveAll(o){ localStorage.setItem(STORAGE_KEY, JSON.stringify(o)); }
function loadTerm(){ const a=loadAll(); const id=termEl.value; if(!a[id]) a[id]={start:'',weeks:16,notes:{}}; return a[id]; }
function saveTerm(t){ const a=loadAll(); a[termEl.value]=t; saveAll(a); }

function ensureSunday(dateStr){
  if(!dateStr) return '';
  let m = moment(dateStr,'YYYY-MM-DD'); if(!m.isValid()) return '';
  const dow = m.day(); if(dow!==0){ m = m.day(0).startOf('day'); }
  return m.format('YYYY-MM-DD');
}

function renderWeekOptions(){
  const t = loadTerm();
  weekSelect.innerHTML='';
  for(let i=1;i<=Number(t.weeks||16);i++){
    const op=document.createElement('option'); op.value='w'+i; op.textContent='الأسبوع '+i;
    weekSelect.appendChild(op);
  }
  if(!weekSelect.value) weekSelect.value='w1';
}

function getWeekStart(t,w){ const start=ensureSunday(t.start); if(!start) return null; return moment(start,'YYYY-MM-DD').add((w-1)*7,'days').startOf('day'); }
function fmtH(m){ return m.clone().format('iD / iM / iYYYY'); }
function fmtG(m){ return m.clone().format('YYYY/MM/DD'); }

function render(){
  const t=loadTerm();
  termStartEl.value = t.start||'';
  weeksCountEl.value = t.weeks||16;
  renderWeekOptions();

  const w = Number((weekSelect.value||'w1').replace('w',''))||1;
  const start = getWeekStart(t,w);
  if(!start){ weekRange.textContent='— حدِّد بداية الفصل بالأعلى (سيُضبط لأقرب أحد).'; weekBody.innerHTML=''; return; }

  const sun=start.clone(), thu=start.clone().add(4,'days');
  weekRange.textContent=`(${fmtH(sun)} → ${fmtH(thu)})`;

  weekBody.innerHTML='';
  const notes=t.notes||{}; const arr=notes['w'+w]||Array(5).fill('');

  DAYS.forEach((d,idx)=>{
    const dayDate = sun.clone().add(d.offset,'days');
    const tr=document.createElement('tr');

    const tdN=document.createElement('td'); tdN.className='dayname'; tdN.textContent=d.name;
    const tdH=document.createElement('td'); tdH.className='dateCell'; tdH.textContent=fmtH(dayDate);
    const tdG=document.createElement('td'); tdG.className='dateCell'; tdG.textContent=fmtG(dayDate);

    const tdNote=document.createElement('td');
    const div=document.createElement('div'); div.className='note'; div.contentEditable='true'; div.textContent=arr[idx]||'';
    div.addEventListener('input', ()=>{
      const t2=loadTerm(); if(!t2.notes) t2.notes={};
      const key='w'+w; const a=t2.notes[key]||Array(5).fill(''); a[idx]=div.textContent; t2.notes[key]=a; saveTerm(t2);
    });
    tdNote.appendChild(div);

    tr.appendChild(tdN); tr.appendChild(tdH); tr.appendChild(tdG); tr.appendChild(tdNote);
    weekBody.appendChild(tr);
  });
}

saveConfigBtn.addEventListener('click', ()=>{
  const t=loadTerm(); t.start=ensureSunday(termStartEl.value); t.weeks=Number(weeksCountEl.value||16); saveTerm(t); render();
});
termEl.addEventListener('change', render);
weekSelect.addEventListener('change', render);
prevWeekBtn.addEventListener('click', ()=>{ const i=Number((weekSelect.value||'w1').replace('w','')); if(i>1){weekSelect.value='w'+(i-1); render();}});
nextWeekBtn.addEventListener('click', ()=>{ const i=Number((weekSelect.value||'w1').replace('w','')); const m=Number(weeksCountEl.value||16); if(i<m){weekSelect.value='w'+(i+1); render();}});

printBtn.addEventListener('click', ()=>window.print());
exportBtn.addEventListener('click', ()=>{
  const data=loadAll(); const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='weekly_calendar_backup.json'; a.click(); URL.revokeObjectURL(url);
});
document.querySelector('.importLabel').addEventListener('click', ()=> importInput.click());
importInput.addEventListener('change', async (e)=>{ const f=e.target.files?.[0]; if(!f) return; try{ const txt=await f.text(); const obj=JSON.parse(txt); localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); alert('تم الاستعادة بنجاح ✅'); render(); }catch{ alert('ملف غير صالح'); }});
clearBtn.addEventListener('click', ()=>{ if(!confirm('سيتم حذف كل بيانات هذا الفصل. متابعة؟')) return; const all=loadAll(); delete all[termEl.value]; saveAll(all); render(); });

(function bootstrap(){ const all=loadAll(); if(!all.t1) all.t1={start:'',weeks:16,notes:{}}; if(!all.t2) all.t2={start:'',weeks:16,notes:{}}; saveAll(all); render();})();
