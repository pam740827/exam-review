// 拍照辨識複習項目（Firebase AI Logic + Gemini）。在 index.html 主程式之後載入，使用主程式的全域變數（fb、plan、store、tr…）。
(function(){
  // 依序尝试的模型：第一个不能用时换下一个
  const AI_MODELS=['gemini-3.8-flash','gemini-3.5-flash-lite'];
    // reCAPTCHA Enterprise（Fraud Defense）網站金鑰，公開值，已在 Firebase App Check 註冊；空白則不啟用 App Check。
  const RECAPTCHA_SITE_KEY='6LeZLEMuAAAAAGdUUcYJxHyzkJe1yLyouCXtkAjy';
  const MAX_SIDE=1600;

  // ---- 样式 ----
  const css=`
#btn-scan{width:100%;}
#scan .modal{max-width:560px;}
#scan .sec{font-weight:700;margin-top:4px;}
.scan-row{display:flex;gap:6px;align-items:center;margin-bottom:6px;}
.scan-row input[type=checkbox]{width:20px;height:20px;flex:none;}
.scan-row .ti{flex:1;min-width:0;}
.scan-row select{max-width:110px;}
.scan-row input[type=date]{max-width:150px;}
#scan-status{padding:18px 4px;text-align:center;color:var(--muted);}
#scan-status.err{color:var(--danger);}
@media (max-width:700px){.scan-row{flex-wrap:wrap;}.scan-row .ti{flex-basis:70%;}}
`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  // ---- 按钮与视窗 ----
  const btn=el('button','edit-only');btn.id='btn-scan';btn.dataset.i18n='scanBtn';btn.textContent=tr('scanBtn');
  const file=el('input');file.type='file';file.accept='image/*';file.style.display='none';
  document.querySelector('#pool .add-box').append(btn,file);
  const ov=el('div','overlay');ov.id='scan';
  ov.innerHTML=`<div class="modal">
    <h3 data-i18n="scanTitle"></h3>
    <div id="scan-status"></div>
    <div id="scan-body"></div>
    <div class="btns"><button id="scan-cancel" data-i18n="cancel"></button><button id="scan-add" class="primary" data-i18n="add"></button></div>
  </div>`;
  document.body.appendChild(ov);I18N.apply(ov);
  ov.addEventListener('click',e=>{if(e.target===ov)closeOv('scan');});
  $('scan-cancel').addEventListener('click',()=>closeOv('scan'));
  btn.addEventListener('click',()=>{if(editable()){file.value='';file.click();}});
  file.addEventListener('change',()=>{if(file.files[0])runScan(file.files[0]);});

  function status(msg,isErr){const s=$('scan-status');s.textContent=msg;s.className=isErr?'err':'';s.style.display=msg?'':'none';}

  // ---- 照片缩小成 JPEG（base64） ----
  async function shrink(f){
    const url=URL.createObjectURL(f);
    try{
      const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('bad-image'));i.src=url;});
      const {w,h}=C.fitSize(img.naturalWidth,img.naturalHeight,MAX_SIDE);
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      return cv.toDataURL('image/jpeg',0.85).split(',')[1];
    }finally{URL.revokeObjectURL(url);}
  }

  // ---- 呼叫 Gemini ----
  let aiMod=null,ai=null,appChecked=false;
  async function callAI(base64){
    if(DEMO){
      await new Promise(r=>setTimeout(r,800));
      return JSON.stringify({items:[{title:'數學 第5章',subject:'數學'},{title:'數學 第6章',subject:'數學'},{title:'英語 U3 單字',subject:'英文'},{title:'自然 第2單元 實驗',subject:'自然'}],
        exams:[{date:C.addDays(today(),12),subject:'數學',kind:'major',title:'第二次段考'}]});
    }
    if(!aiMod){
      aiMod=await import(FB+'firebase-ai.js');
      if(RECAPTCHA_SITE_KEY&&!appChecked){
        const ac=await import(FB+'firebase-app-check.js');
        ac.initializeAppCheck(fb.app,{provider:new ac.ReCaptchaEnterpriseProvider(RECAPTCHA_SITE_KEY),isTokenAutoRefreshEnabled:true});
        appChecked=true;
      }
      ai=aiMod.getAI(fb.app,{backend:new aiMod.GoogleAIBackend()});
    }
    const S=aiMod.Schema;
    const schema=S.object({properties:{
      items:S.array({items:S.object({properties:{title:S.string(),subject:S.string()}})}),
      exams:S.array({items:S.object({properties:{date:S.string(),subject:S.string(),kind:S.string(),title:S.string()}})}),
    }});
    const prompt=C.scanPrompt((plan.subjects||[]).map(s=>s.name),today());
    let lastErr=null;
    for(const name of AI_MODELS){
      try{
        const model=aiMod.getGenerativeModel(ai,{model:name,generationConfig:{responseMimeType:'application/json',responseSchema:schema}});
        const res=await model.generateContent([prompt,{inlineData:{data:base64,mimeType:'image/jpeg'}}]);
        return res.response.text();
      }catch(e){
        lastErr=e;console.error(name,e);
        const m=String(e&&(e.message||e.code)||'');
        if(!/not found|404|not supported|unavailable for/i.test(m))break; // 只有“模型不存在”才换下一个
      }
    }
    throw lastErr||new Error('ai-failed');
  }
  function friendly(e){
    const m=String(e&&(e.message||e.code)||e);
    if(/quota|429|RESOURCE_EXHAUSTED|rate/i.test(m))return tr('errQuota');
    if(/app-check|appcheck|App Check/i.test(m))return tr('errAppCheck');
    if(/api-not-enabled|not been used|disabled|SERVICE_DISABLED|PERMISSION_DENIED|403/i.test(m))return tr('errNotEnabled');
    if(/bad-image/.test(m))return tr('errImage');
    if(/network|fetch|Failed to fetch/i.test(m))return tr('errNet');
    return tr('errScan');
  }

  // ---- 识别结果检查画面 ----
  let result={items:[],exams:[]};
  function subjSelect(value){const s=el('select');subjectOptions(s,value);return s;}
  function renderResult(){
    const body=$('scan-body');body.replaceChildren();
    if(!result.items.length&&!result.exams.length){status(tr('scanNone'),true);$('scan-add').style.display='none';return;}
    status('');$('scan-add').style.display='';
    body.appendChild(el('div','hint',tr('scanHint')));
    if(result.items.length){
      body.appendChild(el('div','sec',tr('scanItems',{n:result.items.length})));
      result.items.forEach(it=>{
        const r=el('div','scan-row');
        const ck=el('input');ck.type='checkbox';ck.checked=it.on!==false;ck.addEventListener('change',()=>{it.on=ck.checked;});
        const ti=el('input','ti');ti.type='text';ti.maxLength=80;ti.value=it.title;ti.addEventListener('input',()=>{it.title=ti.value;});
        const sb=subjSelect(it.subjectId);sb.addEventListener('change',()=>{it.subjectId=sb.value||null;});
        r.append(ck,ti,sb);body.appendChild(r);
      });
    }
    if(result.exams.length){
      body.appendChild(el('div','sec',tr('scanExams',{n:result.exams.length})));
      result.exams.forEach(ex=>{
        const r=el('div','scan-row');
        const ck=el('input');ck.type='checkbox';ck.checked=ex.on!==false;ck.addEventListener('change',()=>{ex.on=ck.checked;});
        const d=el('input');d.type='date';d.value=ex.date;d.addEventListener('input',()=>{ex.date=d.value;});
        const sb=subjSelect(ex.subjectId);sb.addEventListener('change',()=>{ex.subjectId=sb.value||null;});
        const k=el('select');['major','minor'].forEach(v=>{const o=el('option',null,tr(v));o.value=v;o.selected=v===ex.kind;k.appendChild(o);});
        k.addEventListener('change',()=>{ex.kind=k.value;});
        const ti=el('input','ti');ti.type='text';ti.maxLength=60;ti.value=ex.title;ti.placeholder=tr('examTitle');ti.addEventListener('input',()=>{ex.title=ti.value;});
        r.append(ck,d,sb,k,ti);body.appendChild(r);
      });
    }
  }
  async function runScan(f){
    result={items:[],exams:[]};$('scan-body').replaceChildren();$('scan-add').style.display='none';
    status(tr('scanning'));openOv('scan');
    try{
      const b64=await shrink(f);
      const raw=await callAI(b64);
      result=C.normalizeScan(raw,plan.subjects||[]);
      renderResult();
    }catch(e){console.error(e);status(friendly(e),true);}
  }
  $('scan-add').addEventListener('click',()=>{
    if(!editable())return;
    const its=result.items.filter(i=>i.on!==false&&i.title.trim());
    const exs=result.exams.filter(x=>x.on!==false&&/^\d{4}-\d{2}-\d{2}$/.test(x.date));
    const base=Date.now();
    its.forEach((it,i)=>store.addItem({title:it.title.trim().slice(0,80),subjectId:it.subjectId||null,date:null,done:false,doneAt:null,order:base+i,createdAt:base+i}));
    exs.forEach(ex=>store.addExam({date:ex.date,subjectId:ex.subjectId||null,kind:ex.kind,title:ex.title.trim().slice(0,60),createdAt:base}));
    closeOv('scan');
    toast(tr('scanAdded',{n:its.length})+(exs.length?tr('scanAddedEx',{n:exs.length}):''));
  });
})();
