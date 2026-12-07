const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const state = { view: 'overview', day: 10, hunger: 1, familiar: 3, goal: '满足与舒服', reviewed: new Set() };
const names = { overview:'总览仪表盘', journey:'点餐过程回放', signals:'身体与情境', ranking:'推荐决策台', trends:'长期变化', workflow:'工作流与记忆', review:'每日复盘' };
const dayFacts = {
  5:{label:'10 月 5 日 · 星期一',meal:'鸡腿饭 / 清补凉',note:'记录到任务受阻后的清补凉餐前自评。',events:[['09:20','身体记录','Apple Watch 心率与活动采样'],['13:16','午餐记录','鸡腿饭，语音中提到营养搭配'],['17:34','餐前自评','清补凉前心情 0/4、压力 4/4'],['19:00','晚间整理','保留“任务卡住”这一情境线索']],question:'任务受阻后，她当时是想吃饭、想休息，还是只想换个心情？'},
  6:{label:'10 月 6 日 · 星期二',meal:'健康卷',note:'本人补充：不饿也不馋，担心夜里饿而提前吃。',events:[['08:30','身体记录','Apple Watch 睡眠、活动采样'],['19:26','餐前记录','健康卷；饥饿 0/4'],['19:27','动机补充','担心夜里会饿'],['21:00','画像更新','“提前进食”作为当次情境记录']],question:'提前吃一点后，夜里是否仍然饿？'},
  7:{label:'10 月 7 日 · 星期三',meal:'煲仔饭',note:'本人确认米饭未熟，实际只吃少量玉米。',events:[['08:20','身体记录','Apple Watch 采样'],['12:44','餐食记录','煲仔饭送达'],['12:50','实际进食','不到 8 粒玉米，未吃米饭、肉、菜'],['14:03','后续记录','清补凉；实际摄入待补']],question:'煲仔饭没吃上之后，清补凉实际吃了多少？'},
  8:{label:'10 月 8 日 · 星期四',meal:'果切 / 蛋黄酥 / 轻食',note:'有明确口味评价，也出现“想健康一点”的选择理由。',events:[['09:18','餐前自评','早课：饿、困'],['12:28','午餐记录','到饭点，饥饿 0/4'],['15:42','选择理由','果切：想健康一点'],['16:36','餐后反馈','果切满足感 2/4'],['19:40','晚餐比较','轻食与肯德基作为备选'],['21:06','餐后反馈','蛋黄酥满足感 3/4']],question:'“健康一点”在她看来具体是份量、搭配，还是吃后感觉？'},
  9:{label:'10 月 9 日 · 星期五',meal:'早餐记录',note:'早课自述困；健康导出仅覆盖当天部分时段。',events:[['08:10','身体记录','前夜睡眠与早间活动'],['09:00','餐前反馈','早课时自述困'],['11:15','数据截止','Apple Health 导出完成'],['12:00','数据复盘','一小时后反馈仍缺失']],question:'早课日的餐后困倦，应在吃完多久再问才合适？'},
  10:{label:'10 月 10 日 · 星期六',meal:'双鸡腿饭',note:'一次完整的餐前、推荐、真实下单、实际摄入与餐后反馈案例。',events:[['08:04','身体记录','夜间两段睡眠记录结束'],['11:14','餐前自评','饥饿 0/4、精力 3/4、心情 3/4'],['11:27','点餐目标','屏幕选饥饿 1/4；口味“没想好”'],['11:29','模拟选择','原型选择谷物碗'],['11:35','真实比较','查看商家、图片、份量与配菜'],['11:36','真实购买','双鸡腿饭，付款 ¥13'],['13:11','餐后反馈','饱腹口述 4/5、舒适 2/4']],question:'她判断“吃得满足”时，熟悉口味和实际份量各占多少？'}
};
const days = [5,6,7,8,9,10];
function svgLine(values,color,fill,w=550,h=184){
  const left=10,right=w-10,top=17,bottom=h-18,step=(right-left)/(values.length-1),min=0,max=100;
  const points=values.map((v,i)=>[left+i*step,bottom-(v-min)/(max-min)*(bottom-top)]);
  const poly=points.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const path=points.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const area=path+' L'+right+' '+bottom+' L'+left+' '+bottom+' Z';
  return '<path d="'+area+'" fill="'+fill+'" opacity=".65"/><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+points.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(i===points.length-1?4:2.5)+'" fill="#fff" stroke="'+color+'" stroke-width="2"/>').join('');
}
function chartGrid(w=550,h=184){return [25,70,115,160].map(y=>'<line x1="10" y1="'+y+'" x2="'+(w-10)+'" y2="'+y+'" stroke="#edf2eb" stroke-width="1"/>').join('');}
function axis(){return '<div class="chart-foot">'+days.map(d=>'<span>10/'+('0'+d).slice(-2)+'</span>').join('')+'</div>';}
function heading(eyebrow,title,description,actions){return '<div class="page-heading"><div><div class="eyebrow">'+eyebrow+'</div><h1>'+title+'</h1><p>'+description+'</p></div><div class="heading-actions">'+(actions||'')+'</div></div>';}
function panelTitle(title,sub,action){return '<div class="panel-header"><div><h3 class="panel-title">'+title+'</h3><div class="panel-subtitle">'+sub+'</div></div>'+(action?'<button class="panel-link" data-jump="'+action+'">查看详情 ↗</button>':'')+'</div>';}
function renderOverview(){
  const d=dayFacts[state.day];
  let chart='<svg class="linechart" viewBox="0 0 550 184" preserveAspectRatio="none" aria-label="10月5日至10日评分示意曲线">'+chartGrid()+svgLine([46,49,55,60,66,73],'#23835f','#e4f2e6')+svgLine([72,68,62,56,50,42],'#ff9c59','#fff1e4')+'</svg>'+axis();
  $('#view-overview').innerHTML=heading('AGENT OVERVIEW / 智能体总览','早上好，研究者','一个人、一段连续饮食记录；从采集、理解、推荐到餐后回流。','<button class="date-pill" data-jump="journey">10 月 '+state.day+' 日案例 ↗</button>')+
    '<div class="hero-banner"><div><small>SHIKE PERSONAL FOOD AGENT</small><h2>让每一次点餐，成为下一次更懂你的依据。</h2><p>已串联 10 月 5–10 日饮食与身体情境，今日聚焦：'+d.meal+'。</p></div><div class="hero-orbit">✦</div></div>'+
    '<div class="kpi-grid">'+[
      ['累计记录','17','条餐前/餐后反馈','✳',''],
      ['语音片段','8','段已进入分析','⌁',''],
      ['连续旅程','6','天饮食事件','◷',''],
      ['当前案例','7','个关键节点','↗','orange']
    ].map(x=>'<div class="kpi-card '+x[4]+'"><div class="kpi-top"><span>'+x[0]+'</span><span class="kpi-icon">'+x[3]+'</span></div><div class="kpi-value">'+x[1]+'</div><small>'+x[2]+'</small></div>').join('')+'</div>'+
    '<div class="dashboard-grid"><div class="panel chart-card">'+panelTitle('饮食决策的变化','个人连续记录 · 10 月 5–10 日','trends')+'<div class="chart-topline"><span class="chart-key"><i></i>选择稳定度</span><span class="chart-key orange"><i></i>决策负担</span><span>0–100 样例评分</span></div>'+chart+'<div class="chart-note">趋势评分用于界面演示；真实记录请在餐次过程和数据口径中查看。</div></div>'+
    '<div class="panel">'+panelTitle('今日 Agent 处理链','从 7 类输入到下一次推荐','workflow')+'<div class="flow-list">'+[
      ['01','身体与餐前状态','合并设备时间与本人自评','08:04'],
      ['02','浏览与比较','识别熟悉餐、份量与图片线索','11:35'],
      ['03','个性化排序','保留推荐理由和选择分歧','11:29'],
      ['04','结果回流','实际购买、摄入、餐后感受','13:11'],
      ['05','次日补问','生成更少但更有价值的问题','待执行']
    ].map((s,i)=>'<div class="flow-step '+(i===2?'orange':'')+'"><div class="flow-dot">'+s[0]+'</div><div class="flow-copy"><div><strong>'+s[1]+'</strong><p>'+s[2]+'</p></div><em>'+s[3]+'</em></div></div>').join('')+'</div></div></div>'+
    '<div class="bottom-grid"><div class="panel micro-panel">'+panelTitle('推荐与真实选择','这一次的关键差异','ranking')+'<span class="agent-chip">✳ Agent 洞察</span><div class="quote">“原型选择了谷物碗，真实下单转向熟悉的双鸡腿饭。”</div><div class="small-footer">比较时重视照片、配菜与吃饱的把握。</div></div>'+
    '<div class="panel micro-panel">'+panelTitle('身体记录覆盖','Apple Watch · 截至午餐前','signals')+'<div class="micro-row"><span>两段睡眠合计</span><strong>约 8 小时 08 分</strong></div><div class="metric-bar"><i style="width:75%"></i></div><div class="micro-row"><span>导出前步数</span><strong>398 步</strong></div><div class="small-footer">睡眠分两段，活动数据截止于 10:58。</div></div>'+
    '<div class="panel micro-panel">'+panelTitle('待补足的理解','每天复盘，次日轻问','review')+'<div class="quote">“'+d.question+'”</div><div class="micro-row"><span>待核对信息</span><strong>3 条</strong></div><div class="small-footer">用户反馈会更新个人画像，不会覆盖旧证据。</div></div></div>';
}
function renderJourney(){
  const d=dayFacts[state.day],isTen=state.day===10;
  let evt=isTen?[
    ['08:04','身体背景','Apple Watch 两段睡眠记录，合计约 8 小时 08 分。','身体数据','gray'],
    ['11:14','餐前自评','口头饥饿 0/4、精力 3/4、心情 3/4；想吃得满足，也希望午后稳妥。','用户自述',''],
    ['11:27','进入点餐','页面选择饥饿 1/4、精力 3/4，口味选择“没想好”。','原型录屏',''],
    ['11:28','菜品浏览与比较','查看排序菜卡，进入两餐对比；在口感与份量之间权衡。','屏幕可见',''],
    ['11:29','推荐与模拟选择','原型选择香煎鸡肉谷物碗；用户把份量作为比较重点。','模拟选择','orange'],
    ['11:35','真实平台浏览','在熟悉的双鸡腿饭与轻食间往返，看图片、配菜、价格。','真实平台录屏',''],
    ['11:36','真实购买','潮汕经典的双鸡腿饭，下单付款 ¥13。','订单画面',''],
    ['13:11','实际摄入与餐后反馈','口述吃了约 1/4 米饭、1.5 个鸡腿、一个蛋和一点包菜；舒适度 2/4。','餐后自述','orange']
  ]:d.events.map((e,i)=>[e[0],e[1],e[2],i===0?'身体记录':'饮食记录',i===2?'orange':'']);
  $('#view-journey').innerHTML=heading('MEAL JOURNEY / 单餐过程','一次点餐，从信号到反馈','点击右侧日历切换日期，查看当日 Agent 捕捉到的事件与判断。','<button class="date-pill">10 月 '+state.day+' 日 · '+d.meal+'</button>')+
    '<div class="panel" style="margin-bottom:16px">'+panelTitle('连续决策链','七个阶段 · 每一步都可以回溯','')+'<div class="stage-roadmap">'+['餐前自评','浏览比较','偏好判断','推荐排序','模拟／购买','实际摄入','餐后反馈'].map((s,i)=>'<div class="stage-pill"><span>'+('0'+(i+1)).slice(-2)+'</span>'+s+'</div>').join('')+'</div><div class="event-stack">'+evt.map(e=>'<div class="event-card"><div class="event-time">'+e[0]+'</div><div><h4>'+e[1]+'</h4><p>'+e[2]+'</p></div><span class="status-tag '+e[4]+'">'+e[3]+'</span></div>').join('')+'</div></div>'+
    '<div class="wide-grid"><div class="panel">'+panelTitle('三种结果分开看','选择、购买与真正吃下的内容','ranking')+'<div class="compare-rows">'+(isTen?[
      ['系统展示','谷物碗、卷类与熟悉餐参与排序'],
      ['模拟选择','香煎鸡肉谷物碗'],
      ['真实购买','双鸡腿饭 · 付款 ¥13'],
      ['实际吃下','约 1/4 米饭、1.5 个鸡腿、蛋与少量包菜'],
      ['餐后感受','饱腹口述 4/5；舒适度 2/4']
    ]:[['当日餐食',d.meal],['过程观察',d.note],['Agent 留下的问题',d.question]]).map(r=>'<div class="compare-row"><span>'+r[0]+'</span><strong>'+r[1]+'</strong></div>').join('')+'</div></div><div class="panel">'+panelTitle('Agent 今日理解','轻量总结，支持次日修正','review')+'<span class="agent-chip">✳ 可更新画像</span><p class="quote">'+(isTen?'低饥饿不等于只想吃轻食。她希望吃得满足，并重视熟悉度、口感和份量。':d.note)+'</p><div class="caption-box">下一步：'+d.question+'</div><div class="data-source-line">时间轴为研究整理视图；精确时刻以原素材及数据口径为准。</div></div></div>';
}
function renderSignals(){
  const d=state.day,steps={5:'5,890',6:'5,511',7:'7,979',8:'5,783',9:'976',10:'398'}[d],hr={5:'68',6:'71',7:'71.2',8:'74',9:'61.9',10:'—'}[d];
  const bars=[26,34,22,47,32,44,60,41,35,56,71,58,47,65,81,62,45,67,54,38,42,31,24,22];
  $('#view-signals').innerHTML=heading('CONTEXT SIGNALS / 身体与情境','身体数据，让点餐更有上下文','把穿戴设备采样与餐前主观感受放在同一时间轴，而不是替用户下结论。','<button class="date-pill">10 月 '+d+' 日</button>')+
    '<div class="signal-grid"><div class="signal-card"><label>Apple Watch 步数</label><div class="big">'+steps+'</div><label>步 · '+(d===10?'截至 10:58':d===9?'部分日期':'当日设备记录')+'</label><p>只取手表来源，不与手机步数相加。</p></div><div class="signal-card"><label>心率 5 分钟格中位数</label><div class="big">'+hr+'</div><label>'+(d===10?'次/分 · 午餐前无同口径汇总':'次/分 · 设备样本汇总')+'</label><p>用于观察采样背景，不推断紧张或饥饿。</p></div><div class="signal-card"><label>餐前自评</label><div class="big">'+(d===10?'0/4':d===8?'0/4':'—')+'</div><label>'+(d===10?'口头饥饿，稍后屏幕点选 1/4':d===8?'午餐前饥饿':'请切换有自评的日期')+'</label><p>本人表达与屏幕操作分别保存。</p></div></div>'+
    '<div class="panel" style="margin-bottom:16px">'+panelTitle('身体信号时间窗','展示数据存在的时间与餐次位置','journey')+'<div class="signal-plot">'+bars.map((b,i)=>'<i class="'+(i===11||i===12?'hot':'')+'" style="height:'+b+'%"></i>').join('')+'</div><div class="signal-axis"><span>00:00</span><span>06:00</span><span>12:00 · 午餐前后</span><span>18:00</span><span>24:00</span></div><div class="chart-note">曲线形态为时间窗示意；具体采样点与记录截止以原始健康导出为准。</div></div>'+
    '<div class="wide-grid"><div class="panel">'+panelTitle('感受来自本人','状态快选与语音保留原意','')+'<div class="compare-rows"><div class="compare-row"><span>用餐目标</span><strong>吃得满足，也希望舒服；“舒服”可同时指心理感受。</strong></div><div class="compare-row"><span>饥饿</span><strong>口头 0/4，稍后界面 1/4；不直接合并。</strong></div><div class="compare-row"><span>选择倾向</span><strong>工作日偏向熟悉、稳妥的餐。</strong></div></div></div><div class="panel">'+panelTitle('Agent 解释边界','避免过度解读','')+'<div class="caption-box">睡眠、活动与心率能够补充情境，但单日数字无法判断食物是否改善情绪。推荐排序首先使用用户当下目标、可购买商品和餐后反馈。</div><div class="small-footer">10 月 10 日使用映射后的研究案例；资料日期见数据口径。</div></div></div>';
}
function getRanks(){
  const items=[
    {name:'潮汕双鸡腿饭',meta:'熟悉口味 · 肉感明确 · 份量较有把握',base:74,fam:6,hun:3,goal:3},
    {name:'香煎鸡肉谷物碗',meta:'搭配丰富 · 商家规格已纳入 · 口感轻盈',base:72,fam:1,hun:0,goal:4},
    {name:'鲜蔬鸡肉卷',meta:'清爽便捷 · 口感和饱腹感待确认',base:64,fam:0,hun:1,goal:2}
  ];
  return items.map(x=>({...x,score:Math.min(99,x.base+x.fam*state.familiar+x.hun*state.hunger+(state.goal==='满足与舒服'?x.goal:state.goal==='熟悉稳妥'?x.fam*2:x.goal*2))})).sort((a,b)=>b.score-a.score);
}
function renderRanking(){
  $('#view-ranking').innerHTML=heading('RECOMMENDATION LAB / 推荐决策台','为什么推荐这份餐？','调节此刻状态，实时查看候选顺序与理由；右侧对照最终真实选择。','<button class="date-pill">10 月 10 日 · 午餐</button>')+
    '<div class="ranking-controls"><div class="control-box"><label>饥饿程度 <span class="control-value" id="hungerValue">'+state.hunger+'/4</span></label><input id="hungerRange" type="range" min="0" max="4" value="'+state.hunger+'"></div><div class="control-box"><label>熟悉餐优先 <span class="control-value" id="familiarValue">'+state.familiar+'/4</span></label><input id="familiarRange" type="range" min="0" max="4" value="'+state.familiar+'"></div><div class="control-box"><label>当下目标</label><select id="goalSelect">'+['满足与舒服','熟悉稳妥','看看新选择'].map(g=>'<option '+(state.goal===g?'selected':'')+'>'+g+'</option>').join('')+'</select></div></div>'+
    '<div class="wide-grid"><div class="panel">'+panelTitle('候选菜品排序','排序解释随上方输入更新','')+'<div id="rankList"></div><div class="chart-note">排序分数用于展示权重如何变化，并非真实平台评分。</div></div><div class="panel">'+panelTitle('推荐 → 选择 → 结果','这一次的真实决策回流','journey')+'<div class="outcome-box"><div class="outcome-item"><small>原型模拟选择</small><strong>香煎鸡肉谷物碗</strong><p>排序展示后选中；菜卡纳入商家规格。</p></div><div class="outcome-item orange"><small>真实购买</small><strong>双鸡腿饭 · ¥13</strong><p>熟悉的口味、图片、配菜与份量更有把握。</p></div></div><div class="caption-box" style="margin-top:14px">Agent 更新：不把“低饥饿”简单理解为想吃轻食；将熟悉度和实际规格放到靠前位置。</div></div></div>'+
    '<div class="panel" style="margin-top:16px">'+panelTitle('偏好记忆的证据','每个判断都能回到当时的情境','workflow')+'<div class="memory-row"><div class="memory-icon">◇</div><div><strong>熟悉餐可以提高确定感</strong><p>本次实际购买双鸡腿饭；用户说工作日更愿选择吃过、觉得稳妥的餐。</p></div><small>10/10</small></div><div class="memory-row"><div class="memory-icon">◇</div><div><strong>份量与口感影响最后一步</strong><p>用户担心原型轻食图看起来丰富，但实际可能吃不饱。</p></div><small>10/10</small></div><div class="memory-row"><div class="memory-icon">◇</div><div><strong>健康与满足可以同时被考虑</strong><p>10/06、10/08 多次出现“健康一点”的选择理由，但不覆盖这顿饭的满足目标。</p></div><small>跨餐次</small></div></div>';
  $('#hungerRange').addEventListener('input',e=>{state.hunger=+e.target.value;$('#hungerValue').textContent=state.hunger+'/4';updateRanks();});
  $('#familiarRange').addEventListener('input',e=>{state.familiar=+e.target.value;$('#familiarValue').textContent=state.familiar+'/4';updateRanks();});
  $('#goalSelect').addEventListener('change',e=>{state.goal=e.target.value;updateRanks();});
  updateRanks();
}
function updateRanks(){
  const target=$('#rankList');if(!target)return;
  target.innerHTML=getRanks().map((x,i)=>'<div class="rank-card"><div class="rank-number">'+('0'+(i+1)).slice(-2)+'</div><div><h4>'+x.name+'</h4><p>'+x.meta+'</p><div class="rank-reason">'+(x.name.includes('双鸡腿')?'熟悉度与份量线索提升优先级':x.name.includes('谷物')?'符合搭配目标，纳入商家份量信息':'保留作为轻量备选')+'</div></div><div class="rank-score">'+x.score+'</div></div>').join('');
}
function miniSvg(values,color,fill){return '<svg class="mini-chart" viewBox="0 0 550 184" preserveAspectRatio="none">'+chartGrid()+svgLine(values,color,fill)+'</svg>'+axis();}
function renderTrends(){
  $('#view-trends').innerHTML=heading('GROWTH INSIGHTS / 长期变化','让改变，被看见','记录正在逐渐完整；下列体验评分曲线用于展示未来后台的分析方式。','<button class="date-pill">10 月 5 日 — 10 月 10 日</button>')+
    '<div class="trend-grid"><div class="panel">'+panelTitle('选择稳定度','样例评分 · 越高表示选择越有把握','')+'<div class="chart-topline"><span class="chart-key"><i></i>稳定度</span><strong style="color:#23835f;font-size:17px">73 <small style="font-size:9px">/ 100</small></strong></div>'+miniSvg([46,49,55,60,66,73],'#23835f','#edf8ee')+'</div><div class="panel">'+panelTitle('决策负担','样例评分 · 越低表示反复犹豫越少','')+'<div class="chart-topline"><span class="chart-key orange"><i></i>负担</span><strong style="color:#d97546;font-size:17px">42 <small style="font-size:9px">/ 100</small></strong></div>'+miniSvg([72,68,62,56,50,42],'#ff9c59','#fff0e4')+'</div><div class="panel">'+panelTitle('餐后感受的记录率','已有反馈记录与计划记录量的示意','')+'<div class="bar-chart">'+[36,43,49,57,59,73].map((v,i)=>'<div class="bar-group"><i style="height:'+v+'%"></i><i class="orange" style="height:'+(v-15)+'%"></i><span>10/'+('0'+days[i]).slice(-2)+'</span></div>').join('')+'</div><div class="chart-note">绿色：有反馈记录；橙色：可形成配对分析的示意比例。</div></div><div class="panel">'+panelTitle('压力相关的选择线索','仅将用户自述与饮食事件并排观察','')+'<div class="bar-chart">'+[65,52,58,47,39,32].map((v,i)=>'<div class="bar-group"><i class="orange" style="height:'+v+'%"></i><i style="height:'+(90-v)+'%"></i><span>10/'+('0'+days[i]).slice(-2)+'</span></div>').join('')+'</div><div class="chart-note">这是界面样例走势；不能从这些记录断言压力进食已经减少。</div></div></div>'+
    '<div class="panel" style="margin-top:16px">'+panelTitle('真实案例里已经能看到什么','当前证据能够支持的变化','journey')+'<div class="compare-rows"><div class="compare-row"><span>记录更细</span><strong>从只写餐名，增加餐前感受、选择理由与实际吃下的量。</strong></div><div class="compare-row"><span>推荐更懂</span><strong>把“熟悉、份量、口感”写进排序解释，而非只按热量推荐。</strong></div><div class="compare-row"><span>仍需验证</span><strong>真实点餐是否更快、餐后体验是否更好，需要同条件的新餐次对照。</strong></div></div></div>';
}
function renderWorkflow(){
  $('#view-workflow').innerHTML=heading('AGENT WORKFLOW / 智能体工作流','从持续感知到可解释推荐','像 Agent 编排台一样，看见每个节点如何处理信息、如何更新个人记忆。','<button class="date-pill" data-jump="review">查看今日运行记录 ↗</button>')+
    '<div class="workflow-canvas">'+[
      ['⌁','01 · 感知与采集','戒指语音、健康导出、餐前自评'],
      ['▦','02 · 对齐与理解','统一时间轴，提取餐食与情境事件'],
      ['◇','03 · 推荐与解释','结合目标、偏好、商品信息排序'],
      ['↺','04 · 反馈与迭代','购买、摄入、餐后感受回流']
    ].map(x=>'<div class="workflow-node"><div class="node-icon">'+x[0]+'</div><h3>'+x[1]+'</h3><p>'+x[2]+'</p></div>').join('')+'</div>'+
    '<div class="wide-grid"><div class="panel">'+panelTitle('个人记忆库','以事件证据更新，保留可修正性','ranking')+'<div class="memory-row"><div class="memory-icon">◷</div><div><strong>进餐时机</strong><p>10/06 不饿也不馋，因担心夜里饿而提前吃一点。</p></div><small>本人确认</small></div><div class="memory-row"><div class="memory-icon">✦</div><div><strong>健康一点</strong><p>多次出现在具体选择中，但不是固定标签或唯一目标。</p></div><small>多次线索</small></div><div class="memory-row"><div class="memory-icon">◇</div><div><strong>熟悉与份量</strong><p>这次从原型谷物碗转向真实购买的双鸡腿饭。</p></div><small>最新更新</small></div></div><div class="panel">'+panelTitle('技能运行状态','项目四分析 Skill 的可视化','')+'<div class="compare-rows"><div class="compare-row"><span>输入</span><strong>录音事件、身体时序、点餐操作、餐后反馈</strong></div><div class="compare-row"><span>处理</span><strong>分段 → 对齐 → 来源追踪 → 偏好候选</strong></div><div class="compare-row"><span>输出</span><strong>今日时间轴、排序理由、次日问题</strong></div><div class="compare-row"><span>运行方式</span><strong>当前为研究资料编排与交互演示</strong></div></div></div></div>'+
    '<div class="panel" style="margin-top:16px">'+panelTitle('每日自我补足循环','让未知问题进入第二天的观察任务','review')+'<div class="stage-roadmap">'+['发现缺口','选择最重要的问题','等待合适时机询问','接收用户纠正','更新偏好记忆'].map((s,i)=>'<div class="stage-pill"><span>'+('0'+(i+1)).slice(-2)+'</span>'+s+'</div>').join('')+'</div><div class="caption-box">智能体应优先补足会影响下一次点餐的关键信息，同时保留用户跳过和纠正的权利。</div></div>';
}
function renderReview(){
  const q=[
    ['最想补的偏好','“吃得满足”对你来说，熟悉味道和吃饱的把握，哪个更重要？'],
    ['判断冲突','餐前口头饥饿 0/4、屏幕点选 1/4。是状态变化，还是量表理解不同？'],
    ['餐后回访','舒适度 2/4 时，你更想休息，还是这顿饭本身有不舒服的地方？']
  ];
  $('#view-review').innerHTML=heading('DAILY REFLECTION / 每日复盘','今天懂了什么，明天补什么','Agent 把缺口变成少量、可跳过的问题，让下一次推荐更贴近用户。','<button class="date-pill">10 月 '+state.day+' 日复盘</button>')+
    '<div class="review-summary"><div><strong>今日理解已生成</strong><p>完成一条点餐链复盘，发现 3 个值得继续了解的点。</p></div><span>3/3</span></div>'+
    '<div class="wide-grid"><div class="panel">'+panelTitle('次日智能探测计划','优先问会改变推荐的问题','')+q.map((item,i)=>'<div class="review-row"><span class="review-index">'+(i+1)+'</span><div><strong>'+item[0]+'</strong><p>'+item[1]+'</p></div><button class="'+(state.reviewed.has(i)?'done':'')+'" data-review="'+i+'">'+(state.reviewed.has(i)?'已加入':'加入计划')+'</button></div>').join('')+'<div class="small-footer">计划勾选保存在本机浏览器，仅用于演示交互。</div></div><div class="panel">'+panelTitle('今日复盘结论','有证据的观察与仍待验证的假设','journey')+'<div class="compare-rows"><div class="compare-row"><span>观察到</span><strong>在真实平台反复查看图片、配菜与商家，并购买熟悉的双鸡腿饭。</strong></div><div class="compare-row"><span>更新为</span><strong>熟悉度、口感和份量可能比单一健康分更影响这次排序。</strong></div><div class="compare-row"><span>还不知道</span><strong>相同真实菜单条件下，Agent 是否真正缩短决策用时。</strong></div></div><div class="caption-box" style="margin-top:12px">明天的 Agent 先补关键偏好，再观察新一餐是否沿用相同理由。</div></div></div>';
  $$('[data-review]').forEach(b=>b.addEventListener('click',()=>{let i=+b.dataset.review;state.reviewed.has(i)?state.reviewed.delete(i):state.reviewed.add(i);renderReview();}));
}
const renderers={overview:renderOverview,journey:renderJourney,signals:renderSignals,ranking:renderRanking,trends:renderTrends,workflow:renderWorkflow,review:renderReview};
function renderRail(){
  const d=dayFacts[state.day];$('#railDate').textContent=d.label;$('#eventCount').textContent=d.events.length+' 个节点';$('#nextQuestion').textContent=d.question;
  const week=['一','二','三','四','五','六','日'];let nums='';
  for(let i=0;i<35;i++){let date=i-2;let visible=date>=1&&date<=31;nums+='<button class="'+(!visible?'inactive ': '')+(days.includes(date)?'has-data ':'')+(date===state.day?'selected':'')+'" data-day="'+date+'" '+(!days.includes(date)?'disabled':'')+'>'+(visible?date:'')+'</button>';}
  $('#calendar').innerHTML='<div class="calendar-week">'+week.map(x=>'<span>'+x+'</span>').join('')+'</div><div class="calendar-dates">'+nums+'</div>';
  $('#railTimeline').innerHTML=d.events.map((e,i)=>'<div class="rail-event '+(i===3||i===5?'orange':'')+'"><span class="rail-time">'+e[0]+'</span><strong>'+e[1]+'</strong><p>'+e[2]+'</p></div>').join('');
  $$('[data-day]').forEach(b=>b.addEventListener('click',()=>selectDay(+b.dataset.day)));
}
function render(){
  renderRail();renderers[state.view]();$('#breadcrumbCurrent').textContent=names[state.view];
  $$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+state.view));
  $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===state.view));
  $$('[data-jump]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.jump)));
}
function navigate(view){state.view=view;render();window.scrollTo({top:0,behavior:'smooth'});}
function selectDay(day){if(!dayFacts[day])return;state.day=day;render();}
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.view)));
function openModal(){$('#methodModal').hidden=false;document.body.style.overflow='hidden';}
function closeModal(){$('#methodModal').hidden=true;document.body.style.overflow='';}
['#openMethod','#openMethodTop','#railInfo'].forEach(s=>$(s).addEventListener('click',openModal));
['#closeMethod','#closeMethodBottom'].forEach(s=>$(s).addEventListener('click',closeModal));
$('#methodModal').addEventListener('click',e=>{if(e.target.id==='methodModal')closeModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
$('#searchButton').addEventListener('click',()=>{const q=prompt('搜索页面：总览 / 过程 / 身体 / 推荐 / 趋势 / 工作流 / 复盘');if(!q)return;const match=Object.entries(names).find(([key,value])=>value.includes(q)||key.includes(q));if(match)navigate(match[0]);});
render();
