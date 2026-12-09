// 纯逻辑：不碰 DOM 与 Firebase，方便测试。以一般 <script> 载入，挂在 window.Core。
(function(){
  // ---- 分享与角色（沿用周行程） ----
  function normalizeEmail(s){return String(s||'').trim().toLowerCase();}
  function lower(list){return (list||[]).map(normalizeEmail);}
  function roleFor(plan,uid,email){
    if(!plan)return null;
    if(uid&&plan.ownerUid===uid)return 'owner';
    const e=normalizeEmail(email);
    if(!e)return null;
    if(lower(plan.editors).includes(e))return 'editor';
    if(lower(plan.viewers).includes(e))return 'viewer';
    return null;
  }
  function canEdit(role){return role==='owner'||role==='editor';}
  function removeShare(plan,email){
    const e=normalizeEmail(email);
    return {editors:lower(plan.editors).filter(x=>x!==e),viewers:lower(plan.viewers).filter(x=>x!==e)};
  }
  function addShare(plan,email,level){
    const e=normalizeEmail(email);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))throw new Error('invalid');
    if(e===normalizeEmail(plan.ownerEmail))throw new Error('self');
    const {editors,viewers}=removeShare(plan,e);
    if(level==='edit')editors.push(e);else viewers.push(e);
    return {editors,viewers};
  }

  // ---- 日期：一律用本地时区的 "YYYY-MM-DD" ----
  const pad=n=>String(n).padStart(2,'0');
  function ymd(d){return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
  function parseYmd(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d);}
  function todayYmd(){return ymd(new Date());}
  function addDays(s,n){const d=parseYmd(s);d.setDate(d.getDate()+n);return ymd(d);}
  function daysBetween(a,b){return Math.round((parseYmd(b)-parseYmd(a))/86400000);}
  function mondayOf(s){const d=parseYmd(s);return addDays(s,-((d.getDay()+6)%7));}
  function weekDays(s){const m=mondayOf(s);return [0,1,2,3,4,5,6].map(i=>addDays(m,i));}
  function monthGrid(year,month0){
    const first=ymd(new Date(year,month0,1));
    const last=ymd(new Date(year,month0+1,0));
    const rows=[];
    for(let start=mondayOf(first);start<=last;start=addDays(start,7))rows.push(weekDays(start));
    return rows;
  }

  // ---- 复习项目 ----
  function isOverdue(item,today){return !!(item.date&&!item.done&&item.date<today);}
  function progress(items){return {done:items.filter(i=>i.done).length,total:items.length};}
  function byOrder(a,b){return (a.order||0)-(b.order||0)||(a.createdAt||0)-(b.createdAt||0);}
  function groupByDate(items){
    const g={};
    for(const it of items){const k=it.date||'';(g[k]=g[k]||[]).push(it);}
    for(const k in g)g[k].sort(byOrder);
    return g;
  }
  function parseBulk(text){return String(text||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);}

  // ---- 考试 ----
  function splitExams(exams,today){
    const upcoming=exams.filter(e=>e.date>=today).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
    const past=exams.filter(e=>e.date<today).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
    return {upcoming,past};
  }
  function nextExam(exams,today){return splitExams(exams,today).upcoming[0]||null;}

  // ---- 科目 ----
  const DEFAULT_SUBJECTS=[
    {id:'chinese',name:'国语',color:'#d9534f'},
    {id:'english',name:'英语',color:'#3b7dd8'},
    {id:'math',name:'数学',color:'#e08a1e'},
    {id:'science',name:'自然',color:'#3a9d5d'},
    {id:'social',name:'社会',color:'#8e5bc4'},
  ];
  function subjectOf(plan,id){
    if(!id||!plan||!plan.subjects)return null;
    return plan.subjects.find(s=>s.id===id)||null;
  }
  function subjectMark(subject){return subject&&subject.name?Array.from(subject.name)[0]:'';}

  window.Core={normalizeEmail,roleFor,canEdit,addShare,removeShare,
    ymd,parseYmd,todayYmd,addDays,daysBetween,weekDays,monthGrid,
    isOverdue,progress,groupByDate,parseBulk,splitExams,nextExam,
    DEFAULT_SUBJECTS,subjectOf,subjectMark};
})();
