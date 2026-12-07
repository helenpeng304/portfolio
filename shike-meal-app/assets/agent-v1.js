(function () {
  'use strict';

  const phone = document.querySelector('.phone');
  const data = window.SHIKE_SCENARIO;
  if (!phone || !data) return;
  const storageKey = 'shike-agent-demo-history-v1';
  const avatar = 'assets/companion-dormouse.png';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const english = () => window.ShikeCompanion?.get().language === 'english';
  const t = (zh, en) => english() ? en : zh;
  const records = (() => {
    try { const value = JSON.parse(localStorage.getItem(storageKey) || '[]'); return Array.isArray(value) ? value.slice(0,20) : []; }
    catch (_) { return []; }
  })();
  let current = {id: String(Date.now()), at: new Date().toISOString(), messages: []};
  let visible = window.SHIKE_MODE === 'night';
  let page = 'chat';
  let viewed = null;
  let notice = '';
  let nudge = '';
  let nudgeCount = 0;
  let recognition = null;
  const root = document.createElement('div');
  root.id = 'shike-agent-root';
  phone.appendChild(root);

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(records.slice(0,20))); }
    catch (_) { notice = t('当前浏览器未允许保存对话记录。','This browser did not save chat history.'); }
  }
  function archive() {
    if (!current.messages.some(m => m.role === 'user')) return;
    const index = records.findIndex(r => r.id === current.id);
    if (index >= 0) records.splice(index,1);
    records.unshift(JSON.parse(JSON.stringify(current)));
    if (records.length > 20) records.length = 20;
    persist();
  }
  function lineFor(input) {
    const q = input.toLowerCase();
    if (/鸡蛋汉堡|egg burger/.test(q)) return {
      text: t('你提到鸡蛋汉堡。演示菜单暂时没有这道菜，我先放两款相近的小食；真实下单前仍要核对营业和配送。','You mentioned an egg burger. It is not in this demo menu. Here are two nearby snack ideas; check real availability before ordering.'),
      dishes: ['croissant','fruit']
    };
    if (/不饿|放松|烦|累|压力|聊|心情|stressed|tired|talk|relax/.test(q)) return {
      text: t('听起来你想先换换心情。可以再说两句，也可以先看一份小食；不需要现在就决定。','It sounds like you may want a small pause. We can talk a little more, or look at a snack. There is no need to decide yet.'),
      dishes: ['croissant','fruit']
    };
    if (/甜|dessert|sweet/.test(q)) return {
      text: t('想要一点甜味。我先给你看两份演示选择，份量和口感由你比较。','Something sweet sounds good. Here are two demo options; you can compare their size and taste.'),
      dishes: ['fruit','croissant']
    };
    if (/辣|热乎|spicy|warm/.test(q)) return {
      text: t('想吃热乎或带点辣味的。先看两道演示菜，你也可以直接打开全部菜单。','You want something warm or spicy. Here are two demo dishes, and the full menu is always available.'),
      dishes: ['beef','noodles']
    };
    if (/熟悉|稳妥|常点|familiar|usual/.test(q)) return {
      text: t('先从熟悉的口味看起。下面是演示菜单中的两道选择，并非实时商家商品。','Let’s start with familiar tastes. These are demo dishes, not live merchant listings.'),
      dishes: ['chicken','croissant']
    };
    return {
      text: t('我先听到你的想法了。你更想吃一份正餐，还是少量小食？也可以直接看菜单。','I hear you. Would you prefer a meal or a small snack? You can also browse the menu directly.'),
      dishes: ['croissant','chicken']
    };
  }
  function foodCards(ids) {
    if (!ids?.length) return '';
    return `<div class="agent-food-list">${ids.map(id => {
      const d = data.dishes.find(x => x.id === id);
      if (!d) return '';
      return `<button type="button" class="agent-food-card" data-agent-action="dish" data-id="${esc(d.id)}"><img src="assets/${esc(d.image)}" alt="${esc(d.name)}"><span><b>${esc(d.name)}</b><small>¥${esc(d.price)} · ${t('约','approx.')} ${esc(d.kcal)} kcal</small><small>${t('演示商品 · 查看详情','Demo item · View details')}</small></span><span aria-hidden="true">›</span></button>`;
    }).join('')}</div>`;
  }
  function messagesHtml(messages) {
    return messages.map(m => `<div class="agent-message ${m.role}">${m.role === 'assistant' ? `<img src="${avatar}" alt="">` : ''}<div class="agent-bubble"><p>${esc(m.text)}</p>${m.role === 'assistant' ? foodCards(m.dishes) : ''}</div></div>`).join('');
  }
  function greeting() {
    return t('现在想吃点什么，还是想先聊聊？','What would you like to eat, or would you rather talk first?');
  }
  function chatPage() {
    const starter = current.messages.length === 0;
    const messages = starter ? [{role:'assistant',text:greeting()}] : current.messages;
    return `<div class="agent-screen">
      <header class="agent-header"><button type="button" class="agent-icon-button" data-agent-action="close" aria-label="${t('直接看菜单','Browse menu')}">‹</button><div><b>${t('食刻伙伴','Shike companion')}</b><small>${t('模拟对话 · 随时看菜单','Demo chat · Menu anytime')}</small></div><button type="button" class="agent-head-link" data-agent-action="history">${t('历史','History')}</button></header>
      <div class="agent-scroll" id="agent-scroll">${starter ? `<div class="agent-hero"><div class="agent-halo"><img src="${avatar}" alt="${t('食刻小伙伴','Shike companion')}"></div><span>${t('晚上好，我在。','I’m here with you.')}</span></div>` : ''}<div class="agent-messages">${messagesHtml(messages)}</div>${starter ? `<div class="agent-quick"><button type="button" data-agent-action="quick" data-value="${t('想吃点小食','A small snack')}">${t('想吃点小食','A small snack')}</button><button type="button" data-agent-action="quick" data-value="${t('想先聊聊','Talk first')}">${t('想先聊聊','Talk first')}</button><button type="button" data-agent-action="quick" data-value="${t('想吃熟悉的','Something familiar')}">${t('想吃熟悉的','Something familiar')}</button></div>` : ''}</div>
      <div class="agent-composer"><div class="agent-compose-row"><label class="sr-only" for="agent-input">${t('告诉伙伴你想吃什么','Tell the companion what you want')}</label><input id="agent-input" maxlength="240" placeholder="${t('说说现在想吃什么…','Tell me what sounds good…')}" autocomplete="off"><button type="button" class="agent-send" data-agent-action="send" aria-label="${t('发送','Send')}">↗</button></div><div class="agent-bottom-row"><button type="button" class="agent-voice" data-agent-action="voice" aria-label="${t('语音输入','Voice input')}">◉ ${t('说话','Speak')}</button><button type="button" data-agent-action="language">${english() ? '中文' : 'EN'}</button><button type="button" data-agent-action="close">${t('直接看菜单','Browse menu')} ›</button></div>${notice ? `<p class="agent-notice" role="status">${esc(notice)}</p>` : ''}<small class="agent-demo-label">${t('对话与菜品均为演示，不会真实下单。','Demo chat and dishes. No real order is placed.')}</small></div>
    </div>`;
  }
  function historyPage() {
    return `<div class="agent-screen"><header class="agent-header"><button type="button" class="agent-icon-button" data-agent-action="back" aria-label="${t('返回对话','Back to chat')}">‹</button><div><b>${t('历史聊天','Chat history')}</b><small>${t('仅保存在当前浏览器','Saved in this browser only')}</small></div><button type="button" class="agent-head-link" data-agent-action="new">${t('新对话','New')}</button></header><div class="agent-scroll agent-history"><h1>${t('聊过的时刻','Past conversations')}</h1><p>${t('只保留你主动发送的模拟对话，可随时删除。','Only chats you send are kept here. Delete them anytime.')}</p>${records.length ? records.map(r => `<div class="agent-history-row"><button type="button" data-agent-action="view-record" data-id="${esc(r.id)}"><b>${esc(new Date(r.at).toLocaleString(english() ? 'en-US' : 'zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}))}</b><span>${esc(r.messages.find(m=>m.role==='user')?.text || '')}</span></button><button type="button" class="agent-delete" data-agent-action="delete" data-id="${esc(r.id)}" aria-label="${t('删除这段对话','Delete this chat')}">×</button></div>`).join('') : `<div class="agent-empty">${t('还没有聊天记录。','No chat history yet.')}</div>`}</div></div>`;
  }
  function recordPage() {
    const r = records.find(x=>x.id===viewed);
    if (!r) { page='history'; return historyPage(); }
    return `<div class="agent-screen"><header class="agent-header"><button type="button" class="agent-icon-button" data-agent-action="history" aria-label="${t('返回历史','Back to history')}">‹</button><div><b>${t('那次聊了什么','Conversation')}</b><small>${esc(new Date(r.at).toLocaleString(english() ? 'en-US' : 'zh-CN'))}</small></div><button type="button" class="agent-head-link" data-agent-action="new">${t('新对话','New')}</button></header><div class="agent-scroll agent-record"><div class="agent-messages">${messagesHtml(r.messages)}</div></div><div class="agent-record-footer"><button type="button" data-agent-action="new">${t('开始新对话','Start a new chat')}</button></div></div>`;
  }
  function render() {
    root.innerHTML = `${!visible ? `${nudge ? `<button type="button" class="agent-nudge" data-agent-action="open">${esc(nudge)}</button>` : ''}<button type="button" class="agent-fab" data-agent-action="open" aria-label="${t('打开食刻伙伴','Open Shike companion')}"><img src="${avatar}" alt=""><span>${t('聊聊吃什么','Talk about food')}</span></button>` : ''}${visible ? `<div class="agent-overlay" role="dialog" aria-modal="true" aria-label="${t('食刻伙伴模拟对话','Shike companion demo chat')}">${page === 'chat' ? chatPage() : page === 'history' ? historyPage() : recordPage()}</div>` : ''}`;
    document.body.classList.toggle('agent-open', visible);
    if (visible && page === 'chat' && current.messages.length) {
      const sc = root.querySelector('#agent-scroll');
      if (sc) sc.scrollTop = sc.scrollHeight;
    }
  }
  function send(value) {
    const input = String(value || '').trim().slice(0,240);
    if (!input) return;
    current.messages.push({role:'user',text:input});
    const answer = lineFor(input);
    current.messages.push({role:'assistant',text:answer.text,dishes:answer.dishes});
    archive(); notice=''; page='chat'; render();
    root.querySelector('#agent-input')?.focus();
  }
  root.addEventListener('click', event => {
    const button=event.target.closest('[data-agent-action]');
    if (!button || !root.contains(button)) return;
    const action=button.dataset.agentAction;
    if (action==='open') { visible=true; page='chat'; render(); }
    else if (action==='close') { archive(); visible=false; page='chat'; notice=''; render(); }
    else if (action==='send') send(root.querySelector('#agent-input')?.value);
    else if (action==='quick') send(button.dataset.value);
    else if (action==='history') { archive(); page='history'; render(); }
    else if (action==='back') { page='chat'; render(); }
    else if (action==='new') { archive(); current={id:String(Date.now()),at:new Date().toISOString(),messages:[]}; page='chat'; viewed=null; render(); }
    else if (action==='view-record') { viewed=button.dataset.id; page='record'; render(); }
    else if (action==='delete') { const i=records.findIndex(r=>r.id===button.dataset.id); if (i>=0) { records.splice(i,1); if (button.dataset.id===current.id) current={id:String(Date.now()),at:new Date().toISOString(),messages:[]}; persist(); render(); } }
    else if (action==='dish') { visible=false; page='chat'; render(); window.Shike?.detail(button.dataset.id); }
    else if (action==='language') { window.ShikeCompanion?.set('language',english()?'mandarin':'english'); render(); }
    else if (action==='voice') {
      const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
      if (!Speech) { notice=t('当前浏览器不支持语音输入，请用文字或下方选项。','Voice input is unavailable in this browser. Please type instead.'); render(); root.querySelector('#agent-input')?.focus(); return; }
      try {
        recognition?.abort(); recognition=new Speech(); recognition.lang=english()?'en-US':'zh-CN'; recognition.interimResults=false;
        recognition.onresult=e=>{ const said=e.results[0]?.[0]?.transcript||''; if(said)send(said); };
        recognition.onerror=()=>{notice=t('没有听清，请再试一次或改用文字。','I could not hear that. Please try again or type.');render();};
        recognition.start(); notice=t('正在听，请说出你想吃什么。','Listening. Tell me what sounds good.'); render();
      } catch (_) { notice=t('语音输入暂时不可用，请用文字。','Voice input is unavailable. Please type.'); render(); }
    }
  });
  root.addEventListener('keydown', event => { if (event.key==='Enter' && event.target.id==='agent-input') { event.preventDefault(); send(event.target.value); } });
  document.addEventListener('keydown', event => { if (event.key==='Escape' && visible) { visible=false; render(); } });
  window.ShikeAgentDemo={open(){visible=true;page='chat';render();},close(){visible=false;render();},mode(){return window.SHIKE_MODE;}};
  render();
  function scheduleNudge() {
    if (window.SHIKE_MODE === 'night' || nudgeCount >= 2) return;
    setTimeout(() => {
      if (visible || document.body.classList.contains('has-sheet')) { scheduleNudge(); return; }
      nudge = nudgeCount === 0 ? t('还没想好？和我聊聊。','Not sure yet? Talk to me.') : t('想吃甜的，还是热乎的？','Sweet or something warm?');
      nudgeCount += 1; render();
      setTimeout(() => { nudge=''; if (!visible) render(); scheduleNudge(); }, 6500);
    }, nudgeCount === 0 ? 15000 : 90000);
  }
  scheduleNudge();
})();
