// 介面文字：繁體中文（zh-Hant）與 English（en）。每個人選的語言存在自己的瀏覽器裡。
(function(){
  const S={
  'zh-Hant':{
    appTitle:'考前複習日曆',print:'🖨 列印',printTitle:'列印或存成 PDF',subjectsBtn:'⚙ 名稱與科目',share:'🔗 分享',signout:'登出',
    tabCal:'日曆',tabPool:'待安排',tabExams:'考試',pool:'待安排',
    newItemsPh:'輸入複習項目，一行一項\n例如：數學 第3章',add:'＋ 加入',poolHint:'點一個項目，再點日曆上的某一天，就排進那天。',
    today:'今天',backMonth:'↩ 返回月曆',addExam:'＋ 新增考試',past:'已結束',pastN:'已結束（{n}）',pickPool:'放回待安排',cancel:'取消',
    gateTitle:'📚 考前複習日曆',signin:'用 Google 帳號登入',ok:'確定',gotIt:'知道了',
    imMove:'📅 改到其他日期',imSchedule:'📅 排到某一天',imPool:'↩ 放回待安排',imEdit:'✏️ 編輯',imDel:'🗑 刪除',close:'關閉',
    editItem:'編輯複習項目',name:'名稱',subject:'科目',dateBlank:'日期（空白 = 放在待安排）',done:'已完成',save:'儲存',
    overdueTitle:'過期還沒做完的項目',overdueHint:'點「改日期」，再點日曆上的某一天。',
    addExamTitle:'新增考試',editExamTitle:'編輯考試',date:'日期',kind:'類型',major:'大考',minor:'小考',examTitle:'名稱或範圍',examTitlePh:'例如：期末考、第3-4章',delete:'刪除',
    settings:'日曆設定',calName:'日曆名稱',subjectsHint:'科目（顏色會用在日曆上）',newSubjectPh:'新科目名稱',addSubject:'＋ 新增',
    shareTitle:'分享這份複習日曆',shareHint:'輸入對方的 Gmail。孩子請選「可編輯」，才能打勾和排進度。',canEdit:'可編輯',viewOnly:'只能看',shareBtn:'分享',
    newPlan:'建立複習日曆',newPlanPh:'例如：小明的複習',create:'建立',
    nextExam:'下一場：',isToday:' 就是今天！',daysLeft:' 還有 {n} 天',noExam:'還沒有即將到來的考試',doneOf:'已完成 ',overdueN:'⚠ {n} 項過期沒做完',
    newPlanOpt:'＋ 新增複習日曆',roleEdit:'（可編輯）',roleView:'（只能看）',noSubject:'（不分科目）',
    poolAllDone:'全部都排好了 👍',poolEmpty:'還沒有複習項目，先在上面輸入吧。',moreTitle:'編輯或刪除',zoomWeek:'放大這一週',moreN:'還有 {n} 項…',
    todayTitle:'今天 {d}',nothingToday:'今天沒有安排複習項目',nothingDay:'這天沒有複習項目',leftToday:'今天',leftN:'還有 {n} 天',
    pickMsg:'點一天，放入「{t}」',noOverdue:'沒有過期的項目了 👍',reschedule:'{d} → 改日期',placed:'已排到 {d}',unscheduled:'已放回待安排',
    delConfirm:'刪除「{t}」？',nameEmpty:'名稱不能空白',addedN:'已加入 {n} 項',pickExamDate:'請選擇考試日期',delExam:'刪除這場考試？',untitled:'未命名',
    shareNone:'還沒有分享給任何人',remove:'移除',unshare:'不再分享給 {e}？',shared:'✓ 已分享',selfShare:'這是你自己的帳號喔',badEmail:'請輸入正確的 Email',
    monthTitle:'{y}年{m}月',printMonth:'{y}年{m}月 複習計畫',printWeek:'{a} – {b} 複習計畫',examsPrefix:'考試：',noExamsRange:'這段期間沒有考試',
    demoNoNew:'示範模式不能新增',noPerm:'你沒有修改這份日曆的權限',saveFail:'儲存失敗，請檢查網路',lostPerm:'你已經沒有這份日曆的權限',connErr:'連線錯誤',
    noFirebase:'尚未設定 Firebase。',fileProto:'請透過網址開啟這個頁面；直接開啟檔案不能登入（可以在網址後加 ?demo 看示範）。',loadFbFail:'無法載入 Firebase，請檢查網路後重新整理。',
    signinFail:'登入失敗：',lineMsg:'LINE 裡不能用 Google 登入。請點右上角「⋯」，選「用預設瀏覽器開啟」。',
    gateMsg:'用 Google 帳號登入。家長和孩子各用自己的帳號，看的是同一份複習日曆。',loading:'載入中⋯',loadFail:'載入失敗：',demoUser:'示範模式',
    scanBtn:'📷 拍照加入',scanTitle:'📷 拍照辨識',scanning:'正在辨識照片，大約需要 10 秒⋯',scanNone:'照片裡沒有找到複習項目。可以換一張更清楚的照片再試。',
    scanHint:'請檢查辨識結果：可以修改名稱和科目，取消勾選就不會加入。',scanItems:'複習項目（{n}）→ 放進待安排',scanExams:'考試（{n}）→ 放進考試分頁',
    scanAdded:'已加入 {n} 個複習項目',scanAddedEx:'、{n} 場考試',
    errQuota:'今天的免費額度用完了，請明天再試。',errAppCheck:'AI 功能的安全驗證（App Check）還沒設定好。',errNotEnabled:'Firebase 還沒開啟 AI 功能（AI Logic）。',
    errImage:'這張照片打不開，請換一張試試。',errNet:'網路連線有問題，請稍後再試。',errScan:'辨識失敗，請再試一次。',
  },
  'en':{
    appTitle:'Exam Review Calendar',print:'🖨 Print',printTitle:'Print or save as PDF',subjectsBtn:'⚙ Name & subjects',share:'🔗 Share',signout:'Sign out',
    tabCal:'Calendar',tabPool:'To schedule',tabExams:'Exams',pool:'To schedule',
    newItemsPh:'Enter review items, one per line\ne.g. Math Ch. 3',add:'＋ Add',poolHint:'Tap an item, then tap a day on the calendar to schedule it.',
    today:'Today',backMonth:'↩ Back to month',addExam:'＋ Add exam',past:'Past',pastN:'Past ({n})',pickPool:'Unschedule',cancel:'Cancel',
    gateTitle:'📚 Exam Review Calendar',signin:'Sign in with Google',ok:'OK',gotIt:'Got it',
    imMove:'📅 Move to another day',imSchedule:'📅 Schedule on a day',imPool:'↩ Unschedule',imEdit:'✏️ Edit',imDel:'🗑 Delete',close:'Close',
    editItem:'Edit review item',name:'Name',subject:'Subject',dateBlank:'Date (blank = to schedule)',done:'Done',save:'Save',
    overdueTitle:'Overdue items',overdueHint:'Tap "Reschedule", then tap a day on the calendar.',
    addExamTitle:'Add exam',editExamTitle:'Edit exam',date:'Date',kind:'Type',major:'Exam',minor:'Quiz',examTitle:'Name or scope',examTitlePh:'e.g. Final, Ch. 3–4',delete:'Delete',
    settings:'Calendar settings',calName:'Calendar name',subjectsHint:'Subjects (colors are used on the calendar)',newSubjectPh:'New subject',addSubject:'＋ Add',
    shareTitle:'Share this calendar',shareHint:'Enter their Gmail. Choose "Can edit" for your child so they can tick items and plan.',canEdit:'Can edit',viewOnly:'View only',shareBtn:'Share',
    newPlan:'Create a review calendar',newPlanPh:"e.g. Alex's review",create:'Create',
    nextExam:'Next: ',isToday:' is today!',daysLeft:' in {n} days',noExam:'No upcoming exams',doneOf:'Done ',overdueN:'⚠ {n} overdue',
    newPlanOpt:'＋ New calendar',roleEdit:' (can edit)',roleView:' (view only)',noSubject:'(No subject)',
    poolAllDone:'All scheduled 👍',poolEmpty:'No review items yet — add some above.',moreTitle:'Edit or delete',zoomWeek:'Zoom into this week',moreN:'{n} more…',
    todayTitle:'Today, {d}',nothingToday:'Nothing scheduled today',nothingDay:'Nothing on this day',leftToday:'Today',leftN:'in {n} days',
    pickMsg:'Tap a day to place "{t}"',noOverdue:'No overdue items 👍',reschedule:'{d} → Reschedule',placed:'Scheduled on {d}',unscheduled:'Moved back to "To schedule"',
    delConfirm:'Delete "{t}"?',nameEmpty:"Name can't be empty",addedN:'Added {n} items',pickExamDate:'Please choose the exam date',delExam:'Delete this exam?',untitled:'Untitled',
    shareNone:'Not shared with anyone yet',remove:'Remove',unshare:'Stop sharing with {e}?',shared:'✓ Shared',selfShare:"That's your own account",badEmail:'Please enter a valid email',
    monthTitle:'{M} {y}',printMonth:'Review plan — {M} {y}',printWeek:'Review plan {a} – {b}',examsPrefix:'Exams: ',noExamsRange:'No exams in this period',
    demoNoNew:'Not available in demo mode',noPerm:"You don't have permission to edit this calendar",saveFail:"Couldn't save — check your connection",lostPerm:'You no longer have access to this calendar',connErr:'Connection error',
    noFirebase:"Firebase isn't configured.",fileProto:'Please open this page from its web address; signing in does not work from a local file (add ?demo to the address to see a demo).',loadFbFail:"Couldn't load Firebase — check your connection and reload.",
    signinFail:'Sign-in failed: ',lineMsg:'Google sign-in does not work inside LINE. Tap "⋯" at the top right and choose "Open in default browser".',
    gateMsg:'Sign in with Google. Parent and child each use their own account and see the same calendar.',loading:'Loading…',loadFail:"Couldn't load: ",demoUser:'Demo mode',
    scanBtn:'📷 Add from photo',scanTitle:'📷 Scan a photo',scanning:'Reading the photo — about 10 seconds…',scanNone:'No review items found in the photo. Try a clearer one.',
    scanHint:"Check the results: edit names and subjects; unchecked rows won't be added.",scanItems:'Review items ({n}) → To schedule',scanExams:'Exams ({n}) → Exams tab',
    scanAdded:'Added {n} review items',scanAddedEx:', {n} exams',
    errQuota:"Today's free quota is used up — please try again tomorrow.",errAppCheck:"The AI security check (App Check) isn't set up yet.",errNotEnabled:"AI Logic isn't enabled in Firebase yet.",
    errImage:"Couldn't open this photo — try another one.",errNet:'Network problem — please try again later.',errScan:"Couldn't read the photo — please try again.",
  }};
  const DOW={'zh-Hant':['一','二','三','四','五','六','日'],'en':['Mon','Tue','Wed','Thu','Fri','Sat','Sun']};
  const DOW_FULL={'zh-Hant':['星期一','星期二','星期三','星期四','星期五','星期六','星期日'],'en':['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']};
  const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const LANGS=[['zh-Hant','繁體中文'],['en','English']];

  function pick(){
    let v=null;try{v=localStorage.getItem('er_lang');}catch(e){}
    if(v&&S[v])return v;
    return /^zh/i.test(navigator.language||'')?'zh-Hant':'en';
  }
  let lang=pick();
  function t(key,vars){
    let s=(S[lang]&&S[lang][key]);if(s==null)s=S['zh-Hant'][key];if(s==null)s=key;
    if(vars)s=s.replace(/\{(\w+)\}/g,(m,k)=>vars[k]!=null?vars[k]:m);
    return s;
  }
  // 把畫面上 data-i18n / data-i18n-ph / data-i18n-title 的元素換成目前語言
  function apply(root){
    document.documentElement.lang=lang==='en'?'en':'zh-Hant';
    document.title=t('appTitle');
    (root||document).querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=t(e.dataset.i18n);});
    (root||document).querySelectorAll('[data-i18n-ph]').forEach(e=>{e.placeholder=t(e.dataset.i18nPh);});
    (root||document).querySelectorAll('[data-i18n-title]').forEach(e=>{e.title=t(e.dataset.i18nTitle);});
  }
  function setLang(v){if(!S[v])return;lang=v;try{localStorage.setItem('er_lang',v);}catch(e){}apply();}
  window.I18N={t,apply,setLang,LANGS,
    get lang(){return lang;},
    dow(i){return DOW[lang][i];},dowFull(i){return DOW_FULL[lang][i];},
    monthName(m0){return MONTHS[m0];}};
})();
