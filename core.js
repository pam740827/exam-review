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
  const SUBJECT_NAMES={
    'zh-Hant':{chinese:'國語',english:'英語',math:'數學',science:'自然',social:'社會'},
    'en':{chinese:'Chinese',english:'English',math:'Math',science:'Science',social:'Social Studies'},
  };
  const SUBJECT_COLORS={chinese:'#d9534f',english:'#3b7dd8',math:'#e08a1e',science:'#3a9d5d',social:'#8e5bc4'};
  function defaultSubjects(lang){
    const names=SUBJECT_NAMES[lang]||SUBJECT_NAMES['zh-Hant'];
    return Object.keys(SUBJECT_COLORS).map(id=>({id,name:names[id],color:SUBJECT_COLORS[id]}));
  }
  // 舊版用簡體存了預設科目名稱，開啟時改成繁體；沒有要改的就回傳 null
  const OLD_NAMES={'国语':'國語','英语':'英語','数学':'數學','社会':'社會'};
  function fixOldSubjectNames(subjects){
    if(!Array.isArray(subjects)||!subjects.some(s=>s&&OLD_NAMES[s.name]))return null;
    return subjects.map(s=>s&&OLD_NAMES[s.name]?{...s,name:OLD_NAMES[s.name]}:s);
  }
  function subjectOf(plan,id){
    if(!id||!plan||!plan.subjects)return null;
    return plan.subjects.find(s=>s.id===id)||null;
  }
  function subjectMark(subject){return subject&&subject.name?Array.from(subject.name)[0]:'';}

  // ---- 拍照识别：整理 AI 回传的结果 ----
  const T2S={'數':'数','學':'学','國':'国','語':'语','會':'会','體':'体','樂':'乐','術':'术','歷':'历','史':'史','理':'理','華':'华'};
  const ALIAS={'英文':'英语','国文':'国语','语文':'国语','华语':'国语','中文':'国语',
    'maths':'math','mathematics':'math','social':'social studies','chinese language':'chinese'};
  function normSubject(s){
    const t=Array.from(String(s||'').trim().toLowerCase()).map(ch=>T2S[ch]||ch).join('');
    return ALIAS[t]||t;
  }
  function matchSubject(name,subjects){
    const n=normSubject(name);if(!n)return null;
    const list=(subjects||[]).map(s=>({id:s.id,n:normSubject(s.name)})).filter(s=>s.n);
    const hit=list.find(s=>s.n===n)||list.find(s=>n.includes(s.n)||s.n.includes(n));
    return hit?hit.id:null;
  }
  function normalizeScan(raw,subjects){
    let o=raw;
    if(typeof o==='string'){try{o=JSON.parse(o);}catch(e){o=null;}}
    if(!o||typeof o!=='object')o={};
    const seen=new Set(),items=[],exams=[];
    for(const it of Array.isArray(o.items)?o.items:[]){
      const title=String((it&&it.title)||'').trim().slice(0,80);
      if(!title||seen.has(title))continue;
      seen.add(title);items.push({title,subjectId:matchSubject(it.subject,subjects)});
    }
    for(const ex of Array.isArray(o.exams)?o.exams:[]){
      const date=String((ex&&ex.date)||'').trim();
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;
      exams.push({date,subjectId:matchSubject(ex.subject,subjects),kind:ex.kind==='minor'?'minor':'major',title:String(ex.title||'').trim().slice(0,60)});
    }
    return {items,exams};
  }
  function scanPrompt(subjectNames,today){
    return [
      'This photo is about studying for school exams. It may be an exam-scope notice, a textbook table of contents, or handwritten notes in a school contact book. Find every item that needs to be reviewed.',
      'Rules:',
      '1. Split ranges into separate items. For example "第3-4章" becomes "第3章" and "第4章"; "L1~L3" becomes L1, L2, L3; "Ch. 3-4" becomes "Ch. 3" and "Ch. 4".',
      '2. Keep each item title short and start it with the subject, e.g. "數學 第3章" or "Math Ch. 3". Write titles in the same language and script as the photo (Traditional Chinese stays Traditional, English stays English).',
      `3. For subject, pick the closest one from this list: ${subjectNames.join(', ')}. If none fits, use an empty string.`,
      `4. If the photo shows exam dates, put them in exams: date as YYYY-MM-DD (today is ${today}; if no year is written, use the nearest date on or after today); kind is "major" for big exams (段考, midterm, final) or "minor" for quizzes (小考); title is the exam name or scope. If there are no exam dates, leave exams empty.`,
      '5. Do not guess text you cannot read clearly.',
    ].join('\n');
  }
  function fitSize(w,h,max){
    const k=Math.min(1,max/Math.max(w,h));
    return {w:Math.round(w*k),h:Math.round(h*k)};
  }

  window.Core={normalizeEmail,roleFor,canEdit,addShare,removeShare,
    ymd,parseYmd,todayYmd,addDays,daysBetween,weekDays,monthGrid,
    isOverdue,progress,groupByDate,parseBulk,splitExams,nextExam,
    defaultSubjects,fixOldSubjectNames,subjectOf,subjectMark,
    matchSubject,normalizeScan,scanPrompt,fitSize};
})();
