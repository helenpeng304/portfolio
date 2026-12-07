(() => {
  'use strict';
  const DB_NAME = 'shike_meals_v1';
  const STORE = 'entries';
  const english = {
    brand:'Shike', heroLead:'Before and after meals,', heroAccent:'check in with yourself.',
    introCopy:'Tap a few times or leave a short voice note. Each entry is timestamped so you can look back at food and feelings.',
    navRecord:'New entry', navHistory:'My entries', navTransfer:'Share data', pageNav:'Pages',
    stepOne:'01 / CHOOSE A MOMENT', stageQuestion:'Where are you in the meal?', stageGroup:'Meal stage',
    stageBefore:'Before eating', stageBeforeHint:'How you feel now', stageAfter:'Just finished', stageAfterHint:'Your immediate experience',
    stageLater:'About 1 hour later', stageLaterHint:'Check in with your body', whichMeal:'Which meal is this?',
    mealNameLabel:'Ate / plan to eat', optional:'Optional', mealNamePlaceholder:'e.g. spicy beef rice',
    scaleHeading:'Choose what feels closest', scaleHint:'Go with your first impression. No need to be exact.',
    voiceHeading:'Anything else?', removeAudio:'Remove voice note', chooseAudio:'Or choose an audio file from your phone',
    voiceHelp:'The original audio stays on this device until you choose to sync or export it.',
    noteLabel:'Add a note', notePlaceholder:'If you cannot speak, write a few words here',
    saveHint:'Voice is optional. Your entry is saved offline and can be synced later.',
    myData:'MY DATA', historyHeading:'How each meal felt over time',
    historyHelp:'Grouped by meal. These scores describe your experience; they do not label food as “good” or “bad”.',
    dataTransfer:'SHARE DATA', transferHeading:'Share entries with the researcher',
    transferHelp:'Entries stay on your phone while offline. When connected, use the code from your researcher to sync, or export a file bundle.',
    participantId:'Participant ID', participantPlaceholder:'e.g. P001',
    participantHelp:'Use an ID, not your name or phone number.', syncKey:'Sync code from your researcher',
    syncPlaceholder:'Stored only on this device', syncButton:'Sync unsent entries',
    manualExport:'Export manually',
    exportHelp:'Download one ZIP with your scores and original audio. The bundle and audio filenames include dates, times and entry IDs.',
    exportButton:'Export complete ZIP', privacyHeading:'Saving and deleting data',
    privacyHelp:'Entries and audio stay in this browser. Clearing browser data, changing phones or removing the app may erase them. Export or sync regularly. Ask the researcher to delete copies already synced to the server.',
    clearButton:'Delete all entries on this device', footerLead:'Shike · personal reflection tool',
    footerNote:'Shows possible patterns, not medical conclusions'
  };
  const originalText = new WeakMap();
  const originalPlaceholder = new WeakMap();
  const originalAria = new WeakMap();
  let language = localStorage.getItem('shike_language_v1') === 'zh' ? 'zh' : 'en';
  const tr = (zh, en) => language === 'en' ? en : zh;
  const scaleSets = {
    before: [
      ['mood', '此刻心情怎么样？', '很低落', '很愉快', 'How is your mood right now?', 'Very low', 'Very good'],
      ['stress', '此刻压力有多大？', '没有', '很大', 'How stressed do you feel?', 'Not at all', 'Very stressed'],
      ['hunger', '身体有多饿？', '不饿', '很饿', 'How hungry do you feel?', 'Not hungry', 'Very hungry']
    ],
    after: [
      ['mood', '现在心情怎么样？', '很低落', '很愉快', 'How is your mood now?', 'Very low', 'Very good'],
      ['satisfaction', '这顿饭有多满足？', '不满足', '很满足', 'How satisfying was this meal?', 'Not satisfying', 'Very satisfying']
    ],
    later: [
      ['mood', '现在心情怎么样？', '很低落', '很愉快', 'How is your mood now?', 'Very low', 'Very good'],
      ['comfort', '身体有多舒服？', '不舒服', '很舒服', 'How comfortable does your body feel?', 'Uncomfortable', 'Very comfortable'],
      ['energy', '现在的精力怎么样？', '很疲惫', '精力很好', 'How is your energy now?', 'Exhausted', 'Full of energy']
    ]
  };
  const labels = {
    zh:{mood:'心情',stress:'压力',hunger:'饥饿',satisfaction:'满足',comfort:'舒适',energy:'精力'},
    en:{mood:'Mood',stress:'Stress',hunger:'Hunger',satisfaction:'Satisfaction',comfort:'Comfort',energy:'Energy'}
  };
  const stageLabels = {
    zh:{before:'吃饭前',after:'刚吃完',later:'约 1 小时后'},
    en:{before:'Before eating',after:'Just finished',later:'About 1 hour later'}
  };
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  let db;
  let stage = 'before';
  let scores = {};
  let audioBlob = null;
  let audioName = '';
  let audioUrl = '';
  let recorder = null;
  let discardRecording = false;
  let stream = null;
  let timer = null;
  let recordedSeconds = 0;
  let entries = [];

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => { const store = req.result.createObjectStore(STORE, {keyPath:'id'}); store.createIndex('created_at', 'created_at'); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  function txRequest(mode, action) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = action(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error(tr('保存失败','Could not save')));
    });
  }
  const allEntries = () => txRequest('readonly', store => store.getAll());
  const putEntry = entry => txRequest('readwrite', store => store.put(entry));
  const deleteEntry = id => txRequest('readwrite', store => store.delete(id));
  const clearEntries = () => txRequest('readwrite', store => store.clear());
  function toast(message) { const el=$('#toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove('show'),2800); }
  function error(message) { const el=$('#form-error'); el.textContent=message; el.hidden=false; el.scrollIntoView({block:'center',behavior:'smooth'}); }
  function uuid() { return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
  function formatDate(iso) { return new Intl.DateTimeFormat(language==='en'?'en-US':'zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(iso)); }
  function updateToday() { $('#today-label').textContent=new Intl.DateTimeFormat(language==='en'?'en-US':'zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(new Date()); }
  function updateConnectionStatus() { $('#connection-status').textContent=tr('作品集预览','Portfolio preview'); }
  function updateStageText() {
    $('#meal-title').textContent=stage==='before'?tr('这顿饭','This meal'):tr('对应的餐次','Linked meal');
    $('#meal-hint').textContent=stage==='before'?tr('简单写下准备吃什么，之后更容易对照。','A few words about what you plan to eat make it easier to look back.'):tr('选择先前记录，可把前后感受连在一起。','Choose an earlier entry to connect your before and after notes.');
    $('#voice-prompt').textContent={
      before:tr('现在发生了什么？为什么想吃这顿饭？','What is happening now? Why do you want this meal?'),
      after:tr('吃完感觉如何？有什么特别满意或不满意的？','How do you feel after eating? What worked or did not?'),
      later:tr('身体和精力有什么变化？','How do your body and energy feel now?')
    }[stage];
    $('#save-button').textContent=tr(`保存${stageLabels.zh[stage]}记录`,`Save ${stageLabels.en[stage]} entry`);
  }
  function updateRecorderText() {
    const recording=recorder?.state==='recording';
    $('#record-button').setAttribute('aria-label',recording?tr('停止录音','Stop recording'):tr('开始录音','Start recording'));
    $('#recorder-title').textContent=recording?tr('正在录音，点一下结束','Recording · tap to stop'):
      audioBlob?tr('语音已准备好','Voice note ready'):tr('点一下，录一段语音','Tap to record a voice note');
    $('#recorder-detail').textContent=recording?tr('建议说 15–45 秒','Try 15–45 seconds'):
      audioBlob?`${Math.max(1,Math.round(audioBlob.size/1024))} KB · ${tr('可先试听','listen before saving')}`:
      tr('只在你点击后使用麦克风','Microphone starts only when you tap');
  }
  function setLanguage(next) {
    language=next;
    localStorage.setItem('shike_language_v1',language);
    document.documentElement.lang=language==='en'?'en':'zh-CN';
    document.title=tr('食刻 · 用餐感受记录','Shike · meal and mood diary');
    document.querySelector('meta[name="description"]').content=tr('离线记录餐前与餐后的感受和语音。','Record feelings and voice notes before and after meals, even offline.');
    $$('[data-i18n]').forEach(el=>{if(!originalText.has(el))originalText.set(el,el.textContent);el.textContent=language==='en'?english[el.dataset.i18n]:originalText.get(el);});
    $$('[data-i18n-placeholder]').forEach(el=>{if(!originalPlaceholder.has(el))originalPlaceholder.set(el,el.placeholder);el.placeholder=language==='en'?english[el.dataset.i18nPlaceholder]:originalPlaceholder.get(el);});
    $$('[data-i18n-aria]').forEach(el=>{if(!originalAria.has(el))originalAria.set(el,el.getAttribute('aria-label'));el.setAttribute('aria-label',language==='en'?english[el.dataset.i18nAria]:originalAria.get(el));});
    const toggle=$('#language-toggle');toggle.textContent=language==='en'?'中文':'EN';
    toggle.setAttribute('aria-label',language==='en'?'切换到中文':'Switch to English');toggle.title=toggle.getAttribute('aria-label');
    const selectedMeal=$('#meal-picker').value,mealName=$('#meal-name').value;
    updateToday();updateConnectionStatus();updateStageText();updateRecorderText();
    renderMealPicker();if(selectedMeal&&[...$('#meal-picker').options].some(o=>o.value===selectedMeal))$('#meal-picker').value=selectedMeal;
    $('#meal-name').value=mealName;renderScales();renderHistory();

  }
  $('#language-toggle').addEventListener('click',()=>setLanguage(language==='zh'?'en':'zh'));
  function localDate(iso) { const d=new Date(iso); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
  function tzOffset() { return -new Date().getTimezoneOffset(); }

  function setView(name) {
    $$('.nav-button').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
    $$('.view').forEach(v=>{ const active=v.id===`${name}-view`; v.hidden=!active; v.classList.toggle('active',active); });
    if(name==='history') renderHistory();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  $$('.nav-button').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));

  function renderScales() {
    const list=$('#scale-list'); list.replaceChildren();
    for(const [key,titleZh,lowZh,highZh,titleEn,lowEn,highEn] of scaleSets[stage]) {
      const title=tr(titleZh,titleEn),low=tr(lowZh,lowEn),high=tr(highZh,highEn);
      const block=document.createElement('div'); block.className='scale-block';
      const heading=document.createElement('div'); heading.className='scale-title';
      const strong=document.createElement('strong'); strong.textContent=title;
      const hint=document.createElement('span'); hint.textContent=tr('0–4 分','0–4 scale'); heading.append(strong,hint);
      const options=document.createElement('div'); options.className='scale-options'; options.setAttribute('role','radiogroup'); options.setAttribute('aria-label',title);
      for(let n=0;n<=4;n++) {
        const button=document.createElement('button'); button.type='button'; button.textContent=String(n); button.setAttribute('role','radio'); button.setAttribute('aria-checked',String(scores[key]===n)); button.setAttribute('aria-label',tr(`${title} ${n} 分`,`${title}: ${n} out of 4`)); button.classList.toggle('active',scores[key]===n);
        button.addEventListener('click',()=>{ scores[key]=n; options.querySelectorAll('button').forEach((item,i)=>{ item.classList.toggle('active',i===n); item.setAttribute('aria-checked',String(i===n)); }); $('#form-error').hidden=true; });
        options.append(button);
      }
      const ends=document.createElement('div'); ends.className='scale-ends'; const left=document.createElement('span'); left.textContent=low; const right=document.createElement('span'); right.textContent=high; ends.append(left,right);
      block.append(heading,options,ends); list.append(block);
    }
  }
  function renderMealPicker() {
    const wrap=$('#meal-picker-wrap'); const select=$('#meal-picker');
    wrap.hidden=stage==='before'; select.replaceChildren();
    const before=entries.filter(e=>e.stage==='before').sort((a,b)=>b.created_at.localeCompare(a.created_at));
    const empty=document.createElement('option'); empty.value=''; empty.textContent=before.length?tr('选择已有餐次，或作为新餐记录','Choose a meal, or record a new one'):tr('目前没有餐前记录，可直接继续','No earlier meal entry. You can continue.'); select.append(empty);
    before.slice(0,30).forEach(e=>{ const o=document.createElement('option');o.value=e.meal_id;o.textContent=`${formatDate(e.created_at)} · ${e.meal_name||tr('未命名餐次','Unnamed meal')}`;select.append(o); });
    if(before.length) select.value=before[0].meal_id;
    updateMealNameFromPicker();
  }
  function updateMealNameFromPicker(){ if(stage==='before')return; const meal=entries.find(e=>e.stage==='before'&&e.meal_id===$('#meal-picker').value); $('#meal-name').value=meal?.meal_name||''; }
  $('#meal-picker').addEventListener('change',updateMealNameFromPicker);
  function setStage(next) {
    if(recorder?.state==='recording'){discardRecording=true;stopRecording();}
    stage=next; scores={}; $('#note').value=''; $('#meal-name').value=''; clearAudio(); $('#form-error').hidden=true;
    $$('.stage-card').forEach(b=>b.classList.toggle('active',b.dataset.stage===next));
    updateStageText();
    renderMealPicker(); renderScales();
  }
  $$('.stage-card').forEach(b=>b.addEventListener('click',()=>setStage(b.dataset.stage)));

  function clearAudio() { audioBlob=null; audioName=''; $('#audio-file').value=''; $('#voice-actions').hidden=true; $('#audio-preview').removeAttribute('src'); if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=''; updateRecorderText(); }
  function setAudio(blob,name) { clearAudio(); audioBlob=blob; audioName=name; audioUrl=URL.createObjectURL(blob); $('#audio-preview').src=audioUrl; $('#voice-actions').hidden=false; updateRecorderText(); }
  function stopRecording() { if(recorder?.state==='recording')recorder.stop(); clearInterval(timer); $('#record-button').classList.remove('recording'); $('#record-time').hidden=true; stream?.getTracks().forEach(t=>t.stop()); stream=null; updateRecorderText(); }
  async function startRecording() {
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast(tr('当前页面无法直接录音，请使用下方“选择录音文件”','Recording is unavailable here. Choose an audio file below.'));return;}
    try {
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      discardRecording=false;
      const chunks=[]; recorder=new MediaRecorder(stream);
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      recorder.onstop=()=>{ const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'}); if(blob.size&&!discardRecording)setAudio(blob,`voice-${Date.now()}.${blob.type.includes('mp4')?'m4a':blob.type.includes('ogg')?'ogg':'webm'}`); stream?.getTracks().forEach(t=>t.stop()); stream=null; };
      recorder.start();recordedSeconds=0;$('#record-button').classList.add('recording');updateRecorderText();$('#record-time').hidden=false;$('#record-time').textContent='00:00';
      timer=setInterval(()=>{recordedSeconds++;$('#record-time').textContent=`${String(Math.floor(recordedSeconds/60)).padStart(2,'0')}:${String(recordedSeconds%60).padStart(2,'0')}`;if(recordedSeconds>=120)stopRecording();},1000);
    } catch(e) {toast(e.name==='NotAllowedError'?tr('没有获得麦克风权限，可改用录音文件','Microphone permission was denied. You can choose an audio file.'):tr('无法启动录音，请改用录音文件','Could not start recording. Please choose an audio file.'));stream?.getTracks().forEach(t=>t.stop());stream=null;}
  }
  function renderHistory(){
    const list=$('#history-list');list.replaceChildren();
    if(!entries.length){const empty=document.createElement('div');empty.className='empty-state';const heading=document.createElement('strong');heading.textContent=tr('还没有记录','No entries yet');const hint=document.createElement('span');hint.textContent=tr('先从吃饭前的一次记录开始。','Start with a check-in before your next meal.');empty.append(heading,hint);list.append(empty);return;}
    const meals=new Map();for(const entry of entries){if(!meals.has(entry.meal_id))meals.set(entry.meal_id,[]);meals.get(entry.meal_id).push(entry);}
    for(const rows of meals.values()){
      const first=rows.find(r=>r.stage==='before')||rows.at(-1); const card=document.createElement('article');card.className='meal-history';
      const header=document.createElement('header');const title=document.createElement('div');const time=document.createElement('time');time.textContent=formatDate(first.created_at);const h=document.createElement('h3');h.textContent=rows.find(r=>r.meal_name)?.meal_name||tr('未命名的一顿饭','Unnamed meal');title.append(time,h);const count=document.createElement('small');count.textContent=tr(`${rows.length}/3 次记录`,`${rows.length}/3 entries`);header.append(title,count);card.append(header);
      for(const row of [...rows].sort((a,b)=>['before','after','later'].indexOf(a.stage)-['before','after','later'].indexOf(b.stage))){
        const line=document.createElement('div');line.className='stage-line';const top=document.createElement('div');top.className='stage-line-header';const strong=document.createElement('strong');strong.textContent=stageLabels[language][row.stage]||row.stage;const right=document.createElement('small');right.textContent=row.synced_at?tr('已同步','Synced'):tr('仅本机','On this device');top.append(strong,right);line.append(top);
        const detail=document.createElement('p');detail.textContent=Object.entries(row.scores).map(([k,v])=>`${labels[language][k]||k} ${v}`).join(' · ')+(row.note?` · ${row.note}`:'');line.append(detail);
        if(row.audio){const audio=document.createElement('audio');audio.controls=true;const url=URL.createObjectURL(row.audio);audio.src=url;audio.addEventListener('emptied',()=>URL.revokeObjectURL(url),{once:true});line.append(audio);}
        const del=document.createElement('button');del.type='button';del.className='small-action';del.textContent=tr('删除这条','Delete entry');del.addEventListener('click',async()=>{if(!confirm(tr('删除这条记录和本机语音？','Delete this entry and its audio from this device?')))return;await deleteEntry(row.id);await refresh();toast(tr('已删除','Deleted'));});line.append(del);card.append(line);
      }
      list.append(card);
    }
  }
  const originalTranslate = setLanguage;
  function previewLabels() {
    $('#recorder-title').textContent = tr('录音已停用','Recording disabled');
    $('#recorder-detail').textContent = '';
    $('#voice-help').textContent = tr('你可以查看表单并切换记录阶段。','Explore the form and switch between meal stages.');
    $('.save-hint').textContent = tr('作品集预览，填写内容不会保存。','Portfolio preview. Entries are not saved.');
  }
  const observer = new MutationObserver(previewLabels);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  originalTranslate(language);
  previewLabels();
  setStage('before');
  renderHistory();
  $('#entry-form').addEventListener('submit', event => event.preventDefault());
})();

