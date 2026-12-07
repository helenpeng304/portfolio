(function () {
  'use strict';
  const data = window.SHIKE_SCENARIO;
  const root = document.getElementById('app');
  const goals = [
    ['satisfy', '吃得满足', '想吃得过瘾、吃得够'],
    ['energy', '恢复精力', '饭后还想有力气做事'],
    ['comfort', '吃得舒服', '身体或心里都舒服'],
    ['special', '尝点新的', '换一种平时少吃的味道']
  ];
  const tastes = ['没想好', '热乎', '香辣', '清爽', '偏甜', '米饭', '面食', '面包'];
  const categories = ['全部', '正餐', '饮品', '小食甜点'];
  const subcategories = {
    '全部': ['全部', '米饭', '面食', '轻食', '快餐', '水果', '面包点心'],
    '正餐': ['全部', '米饭', '面食', '轻食', '卷饼', '快餐'],
    '饮品': ['全部', '奶茶', '果茶'],
    '小食甜点': ['全部', '水果', '面包点心']
  };
  const S = {
    view: 'food', sheet: null, goal: [], hunger: null, energy: null, reason: '', tastes: [],
    category: window.SHIKE_MODE === 'night' ? '小食甜点' : '全部', subcategory: '全部', mode: '都看看', query: '',
    detail: null, compare: [], chosen: null, showAllReviews: false,
    feedback: [null, null, null], mealFinished: false, saved: false,
    lunchTime: '12:00', lead: 30, reminderSaved: false
  };
  try {
    const r = JSON.parse(localStorage.getItem('shike-reminder-v1') || 'null');
    if (r && /^\d{2}:\d{2}$/.test(r.usualLunch) && [20, 30, 45].includes(r.leadMinutes)) {
      S.lunchTime = r.usualLunch; S.lead = r.leadMinutes; S.reminderSaved = true;
    }
  } catch (_) {}
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const item = id => data.dishes.find(d => d.id === id);
  const img = d => `assets/${esc(d.image)}`;
  const timeLabel = d => `${d.minutes}分钟`;
  const goalLabel = () => S.goal.map(id => goals.find(g => g[0] === id)?.[1]).filter(Boolean).join('＋');
  const statusReady = () => S.goal.length > 0 || S.hunger !== null || S.energy !== null || !!S.reason || S.tastes.length > 0;
  const headerSummary = () => {
    if (!statusReady()) return '今日状态 · 未确认';
    const parts = [];
    if (S.hunger !== null) parts.push(`饥${S.hunger}`);
    if (S.energy !== null) parts.push(`精${S.energy}`);
    return parts.length ? `${parts.join(' · ')} / 4` : goalLabel() || '已设口味';
  };
  const rank = d => {
    let n = 0;
    if (S.mode === '常点省心') n += ({chicken: 17, noodles: 13, light: 12, wrap: 11, fruit: 10, burger: 7})[d.id] || 0;
    if (S.mode === '换点花样') n += ({beef: 16, croissant: 14, 'fruit-tea': 12, 'milk-tea': 10, burger: 8})[d.id] || 0;
    if (S.mode === '都看看') n += ({chicken: 12, beef: 11, noodles: 10, light: 9, wrap: 8, burger: 7, 'milk-tea': 6, fruit: 5, croissant: 4, 'fruit-tea': 3})[d.id] || 0;
    if (S.goal.includes('comfort') && d.tags.some(t => ['清爽', '热乎'].includes(t))) n += 4;
    if (S.goal.includes('satisfy') && ['米饭', '面食', '快餐'].includes(d.category)) n += 3;
    if (S.goal.includes('special') && ['beef', 'croissant', 'fruit-tea'].includes(d.id)) n += 5;
    if (S.goal.includes('energy') && ['米饭', '轻食', '卷饼'].includes(d.category)) n += 2;
    if (S.hunger !== null && S.hunger <= 1 && ['水果', '饮品', '面包点心'].includes(d.category)) n += 2;
    if (S.hunger !== null && S.hunger >= 3 && ['米饭', '面食', '快餐'].includes(d.category)) n += 3;
    for (const taste of S.tastes) if (d.tags.includes(taste) || d.category === taste) n += 3;
    return n;
  };
  const filtered = () => data.dishes.filter(d => {
    if (S.category === '正餐' && !['米饭','面食','轻食','卷饼','快餐'].includes(d.category)) return false;
    if (S.category === '饮品' && d.category !== '饮品') return false;
    if (S.category === '小食甜点' && !['水果','面包点心'].includes(d.category)) return false;
    if (S.subcategory !== '全部') {
      if (S.subcategory === '奶茶' && d.id !== 'milk-tea') return false;
      else if (S.subcategory === '果茶' && d.id !== 'fruit-tea') return false;
      else if (!['奶茶','果茶'].includes(S.subcategory) && d.category !== S.subcategory) return false;
    }
    const q = S.query.trim().toLowerCase();
    const haystack = `${d.name} ${d.merchant} ${d.category} ${d.tags.join(' ')}`;
    return !q || `${haystack} ${window.ShikeI18n ? window.ShikeI18n.text(haystack) : ''}`.toLowerCase().includes(q);
  }).sort((a,b) => rank(b) - rank(a));
  const dishReviews = d => data.reviews.filter(r => r.dish === d.id);
  const historyMatches = d => data.history.filter(h => h.similar === d.id);
  const foodCard = d => {
    const reviews = dishReviews(d);
    const history = historyMatches(d);
    return `<article class="food-card" aria-label="${esc(d.name)}">
    <button class="food-image-button" type="button" onclick="Shike.detail('${d.id}')" aria-label="查看${esc(d.name)}">
      <img src="${img(d)}" alt="${esc(d.name)}演示图片" loading="lazy" ${d.id === 'fruit-tea' ? 'class="fruit-tea-image"' : ''}>
      <span class="eta">约${timeLabel(d)}</span>
    </button>
    <div class="food-body"><div class="food-category">${esc(d.category)} <span>· 演示菜品${history.length ? ' · 有过往线索' : ''}</span></div>
      <button class="food-name" type="button" onclick="Shike.detail('${d.id}')">${esc(d.name)}</button>
      <div class="food-merchant">${esc(d.merchant)}</div>
      <div class="food-meta"><span>约 ${esc(d.kcal)} kcal</span><span>${esc(d.portion.split('；')[0])}</span></div>
      <div class="food-bottom"><strong>¥${d.price}</strong><button class="plus" type="button" onclick="Shike.detail('${d.id}')" aria-label="查看${esc(d.name)}并选择">＋</button></div>
      <button class="card-review" type="button" onclick="Shike.detail('${d.id}')" aria-label="查看${esc(d.name)}的评价示例"><span>★ 评价示例 ${reviews.length} 条</span><small>${reviews.length ? '“' + esc(reviews[0].text) + '”' : '暂无评价示例'}</small></button>
    </div>
  </article>`;
  };
  const nav = () => `<nav class="bottom-nav" aria-label="主要页面">
    <button class="${S.view === 'food' ? 'active' : ''}" onclick="Shike.view('food')"><span class="nav-icon">⌕</span><span>找吃的</span></button>
    <button class="${S.view === 'reminder' ? 'active' : ''}" onclick="Shike.view('reminder')"><span class="nav-icon">◷</span><span>饭点</span></button>
  </nav>`;
  const topbar = () => {
    const night = window.SHIKE_MODE === 'night';
    const english = window.ShikeCompanion?.get().language === 'english';
    const title = english ? (night ? 'Shike · Night snack' : 'Shike · Meals') : (night ? '食刻 · 夜间加餐' : '食刻 · 点餐');
    return `<header class="topbar"><button class="status-chip" type="button" onclick="Shike.sheet('status')" aria-label="查看或更改当下状态"><span class="status-dot">食</span><span><b>${title}</b><small>${esc(headerSummary())}</small></span><span class="chevron">⌄</span></button><button class="status-edit" type="button" onclick="Shike.sheet('status')" aria-label="调整状态"><span aria-hidden="true">☷</span><small>调整状态</small></button></header>`;
  };
  function note() {
    if (!statusReady()) return `<div class="quick-note"><div><b>想更快找到合口味的？</b><p>用 10 秒点选当下状态；也可以直接逛。</p></div><button type="button" onclick="Shike.sheet('status')">快速确认</button></div>`;
    const h = S.hunger === null ? '饥饿未填' : S.hunger <= 1 ? '现在不太饿' : S.hunger >= 3 ? '现在很饿' : '现在有点饿';
    const e = S.energy === null ? '精力未填' : S.energy >= 3 ? '精力尚可' : '精力偏低';
    const voice = window.ShikeCompanion && !window.ShikeCompanion.isDefault() ? `<small class="companion-line">${esc(window.ShikeCompanion.line())}</small>` : '';
    return `<button class="quick-note filled" type="button" onclick="Shike.sheet('status')"><span><b>我了解了：${esc(goalLabel() || '随心看看')}</b><small>${esc(h)} · ${esc(e)}${S.tastes.length ? ' · 想要'+esc(S.tastes.join('、')) : ''}</small>${voice}</span><span class="note-arrow">修改 ›</span></button>`;
  }
  function foodView() {
    const list = filtered();
    return `<div class="food-view"><div class="hero"><span class="eyebrow">GOOD FOOD, RIGHT NOW</span><h1>现在想吃点什么？</h1><p>先看食物，再按你的状态调整顺序。</p></div>
      <label class="search"><span aria-hidden="true">⌕</span><input id="foodSearch" type="search" autocomplete="off" placeholder="搜米饭、奶茶、想吃的味道" value="${esc(S.query)}" oninput="Shike.search(this.value)"><span class="search-go">搜索</span></label>
      <div class="category-scroll" role="tablist" aria-label="食物种类">${categories.map(c => `<button role="tab" aria-selected="${S.category === c}" class="category ${S.category === c ? 'active':''}" onclick="Shike.category('${c}')">${c}</button>`).join('')}</div>
      <div class="sub-scroll">${subcategories[S.category].map(c => `<button class="subchip ${S.subcategory === c ? 'active':''}" onclick="Shike.subcategory('${c}')">${c}</button>`).join('')}</div>
      ${note()}
      ${S.chosen ? `<div class="meal-followup"><span><b>这次想吃：${esc(item(S.chosen).name)}</b><small>真正吃完后再记录感受</small></span><button type="button" onclick="Shike.openFeedback()">餐后反馈 ›</button></div>` : ''}
      <div class="section-head"><div><span class="eyebrow">EXPLORE THE MENU</span><h2>${S.query ? '搜索结果' : S.category === '全部' ? '今天可以吃这些' : S.category}</h2></div><span>${list.length} 个选择</span></div>
      <div class="mode-row" aria-label="浏览方式">${['都看看','常点省心','换点花样'].map(m => `<button class="mode ${S.mode === m ? 'active':''}" onclick="Shike.mode('${m}')">${m}</button>`).join('')}</div>
      <p class="sort-caption">${S.mode === '常点省心' ? '把过去记录过或考虑过的类型排在前面。' : S.mode === '换点花样' ? '先展示不同口味和类别；仍能看所有菜品。' : '结合你刚填的状态与口味调整顺序。'}</p>
      <div class="food-grid" id="foodResults">${list.length ? list.map(foodCard).join('') : '<div class="empty">还没有匹配的食物，试试其他分类或关键词。</div>'}</div>
      <p class="data-disclosure">测试原型：商家、菜品、图片、价格、配送时间、热量区间和评价均为演示。热量不是实测营养数据；这里不会真实下单。</p>
    </div>`;
  }
  function feedbackContent() {
    if (!S.mealFinished) return `<div class="wait-card"><span class="wait-icon">◌</span><h3>真正吃完后，再来记感受</h3><p>模拟选择不代表已经下单或吃过。实际吃的餐可以不同。</p><button class="solid" onclick="Shike.finished()">我已吃完真实午餐</button></div>`;
    const q = [['吃完当下有多饱？','不饱','很饱'],['现在身体有多舒服？','不舒服','很舒服'],['现在的精力怎么样？','很疲惫','精力很好']];
    return `${q.map((a,i) => `<div class="feedback-q"><h3>${a[0]}</h3>${scale('feedback',i,a[1],a[2])}</div>`).join('')}<p class="data-disclosure">餐后一小时的感觉，请到那时再问；不会在吃完当下预填。</p><button class="solid" onclick="Shike.saveFeedback()">${S.saved ? '更新本机反馈':'保存本机反馈'}</button>${S.saved ? '<p class="saved-message" role="status">已保存到当前浏览器。</p>':''}`;
  }
  function reminderView() {
    const [hour, minute] = S.lunchTime.split(':').map(Number);
    const total = (hour * 60 + minute - S.lead + 1440) % 1440;
    const preview = `${String(Math.floor(total / 60)).padStart(2,'0')}:${String(total % 60).padStart(2,'0')}`;
    const previewText = window.ShikeCompanion?.get().language === 'english'
      ? `Planned lunch ${esc(S.lunchTime)} · ${S.lead} min early`
      : `计划午餐 ${esc(S.lunchTime)} · 提前 ${S.lead} 分钟`;
    return `<div class="reminder-view"><span class="eyebrow">MEAL TIME</span><h1>别等饿过了头才想起吃</h1><p class="lead">先按习惯时间设一个提醒预览。饥饿仍要由你自己确认。</p><div class="reminder-card"><label for="mealTime">平常午餐时间</label><input id="mealTime" type="time" value="${esc(S.lunchTime)}" onchange="Shike.lunchTime(this.value)"><h3>提前多久提醒？</h3><div class="reminder-options">${[20,30,45].map(n => `<button type="button" class="${S.lead === n?'active':''}" onclick="Shike.lead(${n})">${n} 分钟</button>`).join('')}</div><div class="preview-line"><span>预计提醒时间</span><strong>${preview}</strong><p>${previewText}</p></div><button class="solid reminder-save" onclick="Shike.saveReminder()">保存本机设置</button>${S.reminderSaved ? '<p class="saved-message">已在此浏览器保存预览设置。</p>':''}</div><div class="record-info">目前不发送系统通知，也不根据心率或步数预测饥饿。手表数据只作为当天记录的背景线索。</div></div>`;
  }
  function scale(key,index,low,high) {
    const current = key === 'feedback' ? S.feedback[index] : S[key];
    return `<div class="scale-buttons">${[0,1,2,3,4].map(n => `<button class="${current === n ? 'active':''}" aria-pressed="${current === n}" onclick="Shike.score('${key}',${index},${n})">${n}</button>`).join('')}</div><div class="scale-ends"><span>${low}</span><span>${high}</span></div>`;
  }
  function statusSheet() {
    return `<div class="sheet-heading"><span class="eyebrow">10 SECOND CHECK-IN</span><h2>这一餐，先照顾现在的你</h2><p>可跳过任何问题，保存后直接回到菜单。</p></div>
      <section class="sheet-section"><div class="section-number">01 <span>这顿饭最想得到什么？</span></div><div class="goal-options">${goals.map(g => `<button class="goal-option ${S.goal.includes(g[0])?'active':''}" onclick="Shike.goal('${g[0]}')" aria-pressed="${S.goal.includes(g[0])}"><b>${g[1]}</b><small>${g[2]}</small></button>`).join('')}</div><p class="micro">最多选两项，只影响排序。</p></section>
      <section class="sheet-section"><div class="section-number">02 <span>当下状态</span></div><h3>现在有多饿？</h3>${scale('hunger',0,'不饿','很饿')}<h3>现在精力怎么样？</h3>${scale('energy',0,'很疲惫','精力很好')}<h3>为什么现在想点餐？</h3><div class="chip-wrap">${['到了饭点','赶时间','担心稍后饿','就是想吃这个味道','还说不清'].map(r => `<button class="pill ${S.reason === r?'active':''}" onclick="Shike.reason('${r}')">${r}</button>`).join('')}</div></section>
      <section class="sheet-section"><div class="section-number">03 <span>想要的味道</span></div><div class="chip-wrap">${tastes.map(t => `<button class="pill ${S.tastes.includes(t)?'active':''}" onclick="Shike.taste('${t}')">${t}</button>`).join('')}</div></section>
      <section class="sheet-section compact"><details class="evidence"><summary>今天已有的记录 <span>去标识化实际数值</span></summary><div class="evidence-grid"><div><small>分期睡眠</small><b>${esc(data.observed.sleep)}</b></div><div><small>另段未分期</small><b>${esc(data.observed.additionalSleep)}</b></div><div><small>午餐前步数</small><b>${esc(data.observed.daySteps)}</b></div></div><p>${esc(data.observed.sleepDetail)}；${esc(data.observed.additionalSleepDetail)}。两段之间有间隔。</p><p>${esc(data.observed.stepsDetail)}。资料截至 10/14 11:06。</p><p>这些记录不能单独判断此刻有多饿，也不代替你的自评。</p></details></section>
      ${window.ShikeCompanion ? window.ShikeCompanion.controls() : ''}
      `;
  }
  function detailSheet() {
    const d = item(S.detail);
    if (!d) return '';
    const allReviews = dishReviews(d);
    const visibleReviews = S.showAllReviews ? allReviews : allReviews.slice(0,2);
    const past = historyMatches(d);
    return `<div class="detail-hero"><img src="${img(d)}" alt="${esc(d.name)}演示图片"><span>演示菜品</span></div><div class="detail-main"><div class="detail-title"><div><span class="eyebrow">${esc(d.category)}</span><h2>${esc(d.name)}</h2><p>${esc(d.merchant)}</p></div><strong>¥${d.price}</strong></div><div class="detail-facts"><span>约 ${esc(d.kcal)} kcal</span><span>约 ${timeLabel(d)}</span></div><p class="detail-intro">${esc(d.intro)}</p><div class="portion"><b>份量线索</b><p>${esc(d.portion)}</p></div><div class="portion"><b>与你的记录有什么关系</b><p>${esc(d.highlight)}。${S.hunger === null ? '此刻饥饿程度尚未填写。' : `你刚才自评饥饿 ${S.hunger}/4；份量是否合适仍由你判断。`}</p></div>${past.length ? `<section class="detail-history"><h3>相近类型的过往记录</h3><p class="micro">保留原始记录状态；考虑过的餐不算吃过。</p>${past.map(h => `<div class="past-row"><span>${esc(h.date)} · ${esc(h.status)}</span><b>${esc(h.meal)}</b><p>${esc(h.detail)}</p></div>`).join('')}</section>` : ''}<div class="detail-review-head"><h3>餐后评价示例 <small>${allReviews.length} 条</small></h3><span>虚构测试内容</span></div>${visibleReviews.length ? visibleReviews.map(x => `<div class="mini-review"><span>体验者 ${esc(x.id)} · ${'★'.repeat(x.stars)} · ${esc(x.kind)}</span><p>${esc(x.text)}</p><small>${esc(x.after)}</small></div>`).join('') : '<p class="micro">暂时没有这道菜的评价示例。</p>'}${allReviews.length > 2 ? `<button class="text-link" onclick="Shike.seeReviews()">${S.showAllReviews ? '收起评价' : `展开全部 ${allReviews.length} 条评价`} ›</button>` : ''}<div class="detail-actions"><button class="outline" onclick="Shike.compare('${d.id}')">${S.compare.includes(d.id) ? '已加入比较':'加入比较'}</button><button class="solid" onclick="Shike.choose('${d.id}')">这份更想吃</button></div><p class="data-disclosure">模拟菜品，不创建真实订单；价格与热量仅用于界面测试。</p></div>`;
  }
  function compareSheet() {
    const choices = S.compare.map(item).filter(Boolean);
    return `<div class="sheet-heading"><span class="eyebrow">QUICK COMPARE</span><h2>哪一份更想吃？</h2><p>比较口味、份量和预计热量；最后由你选。</p></div><div class="compare-list">${choices.map(d => `<button class="compare-item" onclick="Shike.choose('${d.id}')"><img src="${img(d)}" alt="${esc(d.name)}演示图片"><span><b>${esc(d.name)}</b><small>¥${d.price} · 约${esc(d.kcal)} kcal</small><small>${esc(d.portion)}</small><small>评价示例 ${dishReviews(d).length} 条 · 过往线索 ${historyMatches(d).length} 条</small><small class="compare-review">“${esc(dishReviews(d)[0]?.text || '暂无评价示例')}”</small></span><strong>选它 ›</strong></button>`).join('')}</div><div class="portion"><b>参考依据与今天的情况</b><p>当前自评：${S.hunger === null ? '饥饿未填' : `饥饿 ${S.hunger}/4`}、${S.energy === null ? '精力未填' : `精力 ${S.energy}/4`}；目标：${esc(goalLabel() || '未指定')}。手表记录分期睡眠 ${esc(data.observed.sleep)}、另段未分期 ${esc(data.observed.additionalSleep)}，午餐前 ${esc(data.observed.daySteps)}。这些数值仅提供背景，不能替你决定想吃哪份。</p></div><button class="quiet-action" onclick="Shike.close()">继续看看其他菜</button>`;
  }
  function chosenSheet() {
    const d = item(S.chosen);
    if (!d) return '';
    const r = dishReviews(d)[0];
    return `<div class="sheet-heading"><span class="eyebrow">CHOICE SAVED</span><h2>这次想吃 ${esc(d.name)}</h2><p>模拟选择已记录。真正下单和用餐仍在线下完成。</p></div><div class="chosen-card"><img src="${img(d)}" alt="${esc(d.name)}演示图片"><div><b>${esc(d.name)}</b><small>¥${d.price} · 约 ${esc(d.kcal)} kcal</small><small>${esc(d.merchant)}</small></div></div><div class="portion"><b>这一餐的线索</b><p>${esc(d.highlight)}。${S.hunger === null ? '此刻饥饿仍未填写；' : `你现在饥饿 ${S.hunger}/4；`}记得核对真实店铺的规格、配送和价格。</p></div>${r ? `<div class="chosen-review"><b>餐后评价示例 · 虚构</b><p>“${esc(r.text)}”</p></div>` : ''}<button class="solid sheet-action" onclick="Shike.openFeedback()">吃完后记录感受</button><button class="quiet-action" onclick="Shike.close()">继续看菜单</button>`;
  }
  function overlay() {
    if (!S.sheet) return '';
    const content = S.sheet === 'status' ? statusSheet() : S.sheet === 'detail' ? detailSheet() : S.sheet === 'compare' ? compareSheet() : S.sheet === 'feedback' ? `<div class="sheet-heading"><span class="eyebrow">AFTER THE MEAL</span><h2>吃完感觉怎么样？</h2><p>只记录真实午餐的感受，约 10 秒完成。</p></div>${feedbackContent()}` : chosenSheet();
    return `<div class="scrim" onclick="Shike.close()"></div><section class="sheet" role="dialog" aria-modal="true" aria-label="${S.sheet === 'status' ? '调整状态' : S.sheet === 'detail' ? '菜品详情' : S.sheet === 'compare' ? '比较菜品' : S.sheet === 'feedback' ? '餐后反馈' : '模拟选择'}"><div class="sheet-top"><span class="drag-handle"></span><button onclick="Shike.close()" aria-label="关闭">×</button></div><div class="sheet-scroll" id="sheetScroll">${content}</div>${S.sheet === 'status' ? '<div class="sheet-footer"><button class="solid" onclick="Shike.saveStatus()">保存并看菜</button><button class="footer-skip" onclick="Shike.close()">先逛</button></div>' : ''}</section>`;
  }
  function render(preserve = false) {
    const main = document.getElementById('pageScroll');
    const sheet = document.getElementById('sheetScroll');
    const scroll = preserve ? main?.scrollTop || 0 : 0;
    const sheetScroll = preserve ? sheet?.scrollTop || 0 : 0;
    const markup = `<div class="screen">${topbar()}<div class="page-scroll" id="pageScroll">${S.view === 'food' ? foodView() : reminderView()}</div>${nav()}${overlay()}</div>`;
    root.innerHTML = window.ShikeI18n ? window.ShikeI18n.html(markup) : markup;
    document.getElementById('pageScroll').scrollTop = scroll;
    if (S.sheet) document.getElementById('sheetScroll').scrollTop = sheetScroll;
    document.body.classList.toggle('has-sheet', !!S.sheet);
  }
  const api = {
    view(v) { S.view = v; S.sheet = null; render(); },
    sheet(v) { S.sheet = v; render(true); },
    close() { S.sheet = null; render(true); },
    category(v) { S.category = v; S.subcategory = '全部'; render(true); },
    subcategory(v) { S.subcategory = v; render(true); },
    mode(v) { S.mode = v; render(true); },
    search(v) { S.query = v; const x = filtered(); const out = document.getElementById('foodResults'); const markup = x.length ? x.map(foodCard).join('') : '<div class="empty">还没有匹配的食物，试试其他分类或关键词。</div>'; if (out) out.innerHTML = window.ShikeI18n ? window.ShikeI18n.html(markup) : markup; document.querySelector('.section-head > span').textContent = window.ShikeI18n ? window.ShikeI18n.text(`${x.length} 个选择`) : `${x.length} 个选择`; },
    detail(id) { S.detail = id; S.showAllReviews = false; S.sheet = 'detail'; render(true); document.getElementById('sheetScroll').scrollTop = 0; },
    goal(id) { const at = S.goal.indexOf(id); if (at >= 0) S.goal.splice(at,1); else { if (S.goal.length === 2) S.goal.shift(); S.goal.push(id); } render(true); },
    score(key,index,n) { if (key === 'feedback') { S.feedback[index] = n; S.saved = false; } else S[key] = n; render(true); },
    reason(v) { S.reason = S.reason === v ? '' : v; render(true); },
    taste(v) { if (v === '没想好') S.tastes = S.tastes.includes(v) ? [] : [v]; else { S.tastes = S.tastes.filter(t => t !== '没想好'); const i = S.tastes.indexOf(v); if (i >= 0) S.tastes.splice(i,1); else S.tastes.push(v); } render(true); },
    saveStatus() { S.sheet = null; render(true); },
    compare(id) { if (!S.compare.includes(id)) S.compare.push(id); if (S.compare.length > 2) S.compare.shift(); S.sheet = S.compare.length >= 2 ? 'compare' : 'detail'; render(true); document.getElementById('sheetScroll').scrollTop = 0; },
    choose(id) { S.chosen = id; S.sheet = 'chosen'; render(true); document.getElementById('sheetScroll').scrollTop = 0; },
    seeReviews() { S.showAllReviews = !S.showAllReviews; render(true); },
    openFeedback() { S.sheet = 'feedback'; render(true); document.getElementById('sheetScroll').scrollTop = 0; },
    finished() { S.mealFinished = true; render(true); },
    saveFeedback() { try { localStorage.setItem('shike-feedback-v4', JSON.stringify({recordedAt:new Date().toISOString(),actualMeal:true,simulatedDish:S.chosen,scores:S.feedback,scale:'0-4'})); S.saved = true; render(true); } catch (_) { alert('浏览器未允许本地保存，请截图保留反馈。'); } },
    lunchTime(v) { S.lunchTime = v; S.reminderSaved = false; render(true); },
    lead(v) { S.lead = v; S.reminderSaved = false; render(true); },
    saveReminder() { try { localStorage.setItem('shike-reminder-v1',JSON.stringify({usualLunch:S.lunchTime,leadMinutes:S.lead})); S.reminderSaved = true; render(true); } catch (_) { alert('浏览器未允许本地保存。'); } }
  };
  window.Shike = api;
  if (window.ShikeCompanion) window.ShikeCompanion.onChange = () => { render(true); const settings = document.querySelector('.voice-settings'); if (settings) settings.open = true; };
  render();
})();
