(() => {
  const requested = new URLSearchParams(location.search).get('lang');
  const language = requested === 'zh' ? 'zh' : 'en';
  const remembered = sessionStorage.getItem('shike-language-state');
  if (remembered) {
    try {
      const saved = JSON.parse(remembered);
      if (saved.view && names[saved.view]) state.view = saved.view;
      if (saved.day && dayFacts[saved.day]) state.day = saved.day;
      if (Number.isInteger(saved.hunger)) state.hunger = saved.hunger;
      if (Number.isInteger(saved.familiar)) state.familiar = saved.familiar;
      if (saved.goal) state.goal = saved.goal;
      if (Array.isArray(saved.reviewed)) state.reviewed = new Set(saved.reviewed);
      render();
    } catch {}
    sessionStorage.removeItem('shike-language-state');
  }

  const switcher = document.createElement('div');
  switcher.className = 'lang-switch';
  switcher.setAttribute('role', 'group');
  switcher.setAttribute('aria-label', 'Language / 语言');
  switcher.innerHTML = '<button type="button" data-language="zh" aria-label="中文">ZH</button><button type="button" data-language="en" aria-label="English">EN</button>';
  document.querySelector('.top-actions').prepend(switcher);
  switcher.querySelector('[data-language="' + language + '"]').classList.add('active');
  switcher.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    if (button.dataset.language === language) return;
    sessionStorage.setItem('shike-language-state', JSON.stringify({
      view: state.view, day: state.day, hunger: state.hunger,
      familiar: state.familiar, goal: state.goal, reviewed: [...state.reviewed]
    }));
    const url = new URL(location.href);
    if (button.dataset.language === 'en') url.searchParams.set('lang', 'en');
    else url.searchParams.set('lang', 'zh');
    location.href = url.href;
  }));
  if (language !== 'en') return;

  document.documentElement.lang = 'en';
  document.title = 'Shike · AI Agent Data Studio';
  document.querySelector('meta[name="description"]').content =
    'Shike AI Agent Data Studio: meal decisions, health context, explainable recommendations, daily reflection, and evidence linked insights.';

  const translations = Object.fromEntries([
    ['食刻','Shike'],['食','S'],['研','R'],['饮食决策工作空间','Food Decision Workspace'],
    ['个人研究项目 · P01','Personal research · P01'],['工作台','Workspace'],['智能体能力','Agent capabilities'],
    ['总览仪表盘','Overview'],['点餐过程回放','Order journey'],['身体与情境','Body & context'],
    ['推荐决策台','Recommendation Lab'],['长期变化','Long-term trends'],['工作流与记忆','Workflow & memory'],
    ['每日复盘','Daily reflection'],['Agent 正在观察','Agent is observing'],
    ['今天已整理 7 个饮食事件','7 food-related events organized today'],
    ['数据口径与来源','Data methods & sources'],['作品演示视图 · UTC+8','Research demo · UTC+8'],
    ['数据已同步','Data synced'],['今天','Today'],['餐次日程','Meal schedule'],
    ['明天继续了解','Explore tomorrow'],['查看完整过程','View full journey'],
    ['查看 Agent 补问计划 →','View Agent follow-up plan →'],['查看详情 ↗','View details ↗'],
    ['查看今日运行记录 ↗','View today’s run ↗'],['我知道了','Got it'],
    ['DATA NOTE / 数据口径','DATA NOTE / METHODS'],['这张工作台如何组织数据','How this dashboard organizes data'],
    ['本页是项目四的作品演示后台。10 月 5–9 日来自食刻记录与健康导出；10 月 10 日的点餐过程使用原始发生在 10 月 14 日的研究素材，按作品叙事重排日期。页面把两组资料编排为一位演示用户的连续旅程，不应当作为原始研究时间线引用。',
     'This is a portfolio demonstration for Project Four. October 5–9 uses Shike diary entries and health exports. The October 10 order journey uses research material originally recorded on October 14, with the date rearranged for the project narrative. These sources are presented as one demonstration user journey and must not be cited as the original research chronology.'],
    ['趋势中的“决策负担”和“饮食选择稳定度”为界面样例评分，尚无足够的同条件连续实验能证明改善。原型选择与真实购买、下单商品与实际摄入分别呈现。身体信号只作为情境，不用于诊断情绪或计算食物效果。',
     'Decision burden and choice stability are sample interface scores. There are not yet enough comparable repeated tests to establish improvement. Prototype selection, actual purchase, ordered items, and food consumed are shown separately. Body signals provide context and are not used to diagnose emotion or claim food effects.'],
    ['记录数据','Recorded data'],['研究标注','Research annotation'],['界面样例评分','Sample UI scores'],
    ['一','Mon'],['二','Tue'],['三','Wed'],['四','Thu'],['五','Fri'],['六','Sat'],['日','Sun'],
    ['Agent 今日理解','What the Agent learned today'],['Agent 留下的问题','Agent follow-up question'],
    ['Agent 解释边界','Interpretation limits'],['待执行','Pending'],['待核对信息','Items to clarify'],
    ['4 个节点','4 events'],['6 个节点','6 events'],['7 个节点','7 events'],
    ['健康卷','Healthy wrap'],['煲仔饭','Claypot rice'],['早餐记录','Breakfast log'],
    ['双鸡腿饭','Double chicken-leg rice'],['鸡腿饭 / 清补凉','Chicken rice / herbal dessert'],
    ['果切 / 蛋黄酥 / 轻食','Fruit cup / egg-yolk pastry / light meal'],
    ['鸡腿饭，语音中提到营养搭配','Chicken rice; voice note mentions balanced nutrition'],
    ['记录到任务受阻后的清补凉餐前自评。','Pre-meal self-rating before herbal dessert after a task setback.'],
    ['本人补充：不饿也不馋，担心夜里饿而提前吃。','User clarified: not hungry or craving food, but ate early out of concern about being hungry later.'],
    ['本人确认米饭未熟，实际只吃少量玉米。','User confirmed the rice was undercooked and only a little corn was eaten.'],
    ['有明确口味评价，也出现“想健康一点”的选择理由。','Clear taste feedback and a wish to choose something healthier were recorded.'],
    ['早课自述困；健康导出仅覆盖当天部分时段。','User reported feeling tired during an early class; health export covers only part of the day.'],
    ['一次完整的餐前、推荐、真实下单、实际摄入与餐后反馈案例。','A complete case spanning pre-meal state, recommendation, real order, consumption, and feedback.'],
    ['任务受阻后，她当时是想吃饭、想休息，还是只想换个心情？','After the task setback, did she want food, rest, or a change of mood?'],
    ['提前吃一点后，夜里是否仍然饿？','After eating early, was she still hungry later that night?'],
    ['煲仔饭没吃上之后，清补凉实际吃了多少？','After the claypot rice could not be eaten, how much herbal dessert did she consume?'],
    ['“健康一点”在她看来具体是份量、搭配，还是吃后感觉？','For her, does “healthier” mean portion, balance, or how she feels afterward?'],
    ['早课日的餐后困倦，应在吃完多久再问才合适？','On early-class days, when after a meal should we ask about tiredness?'],
    ['她判断“吃得满足”时，熟悉口味和实际份量各占多少？','When judging satisfaction, how much do familiar taste and portion size each matter?'],
    ['身体记录','Body record'],['午餐记录','Lunch log'],['餐前自评','Pre-meal rating'],
    ['晚间整理','Evening review'],['餐前记录','Pre-meal log'],['动机补充','Motivation note'],
    ['画像更新','Profile update'],['餐食记录','Meal log'],['实际进食','Food consumed'],
    ['后续记录','Follow-up log'],['选择理由','Reason for choice'],['餐后反馈','Post-meal feedback'],
    ['晚餐比较','Dinner comparison'],['餐前反馈','Pre-meal feedback'],['数据截止','Data cutoff'],
    ['数据复盘','Data review'],['点餐目标','Ordering goal'],['模拟选择','Prototype selection'],
    ['真实比较','Real-world comparison'],['真实购买','Actual purchase'],
    ['Apple Watch 心率与活动采样','Apple Watch heart-rate and activity samples'],
    ['Apple Watch 睡眠、活动采样','Apple Watch sleep and activity samples'],
    ['Apple Watch 采样','Apple Watch samples'],['前夜睡眠与早间活动','Previous night’s sleep and morning activity'],
    ['Apple Health 导出完成','Apple Health export completed'],
    ['清补凉前心情 0/4、压力 4/4','Mood 0/4 and stress 4/4 before herbal dessert'],
    ['保留“任务卡住”这一情境线索','Keep the task setback as a contextual clue'],
    ['健康卷；饥饿 0/4','Healthy wrap; hunger 0/4'],
    ['担心夜里会饿','Concern about being hungry later that night'],
    ['“提前进食”作为当次情境记录','Record “eating early” as context for this occasion'],
    ['煲仔饭送达','Claypot rice delivered'],
    ['不到 8 粒玉米，未吃米饭、肉、菜','Fewer than 8 corn kernels; no rice, meat, or vegetables eaten'],
    ['清补凉；实际摄入待补','Herbal dessert; amount eaten remains unknown'],
    ['早课：饿、困','Early class: hungry and tired'],
    ['到饭点，饥饿 0/4','Mealtime arrived; hunger 0/4'],
    ['果切：想健康一点','Fruit cup: wanted something healthier'],
    ['果切满足感 2/4','Fruit cup satisfaction 2/4'],
    ['轻食与肯德基作为备选','Light meal and KFC considered as options'],
    ['蛋黄酥满足感 3/4','Egg-yolk pastry satisfaction 3/4'],
    ['早课时自述困','Reported tiredness during an early class'],
    ['一小时后反馈仍缺失','One-hour follow-up still missing'],
    ['夜间两段睡眠记录结束','Two overnight sleep segments ended'],
    ['饥饿 0/4、精力 3/4、心情 3/4','Hunger 0/4, energy 3/4, mood 3/4'],
    ['屏幕选饥饿 1/4；口味“没想好”','Screen selection: hunger 1/4; taste preference “not sure yet”'],
    ['原型选择谷物碗','Grain bowl selected in prototype'],
    ['查看商家、图片、份量与配菜','Reviewed merchant, photos, portion, and side dishes'],
    ['双鸡腿饭，付款 ¥13','Double chicken-leg rice; paid ¥13'],
    ['饱腹口述 4/5、舒适 2/4','Reported fullness 4/5 and comfort 2/4']
  ]);
  Object.assign(translations, Object.fromEntries([
    ['AGENT OVERVIEW / 智能体总览','AGENT OVERVIEW / DASHBOARD'],
    ['早上好，研究者','Good morning, researcher'],
    ['一个人、一段连续饮食记录；从采集、理解、推荐到餐后回流。',
     'One person, one continuous food journey: from sensing and understanding to recommendations and feedback.'],
    ['让每一次点餐，成为下一次更懂你的依据。','Let every meal decision make the next one more personal.'],
    ['累计记录','Diary entries'],['条餐前/餐后反馈','pre- and post-meal entries'],
    ['语音片段','Voice clips'],['段已进入分析','clips included in analysis'],
    ['连续旅程','Continuous journey'],['天饮食事件','days of food events'],
    ['当前案例','Current case'],['个关键节点','key events'],
    ['饮食决策的变化','How meal decisions are changing'],
    ['个人连续记录 · 10 月 5–10 日','Personal journey · October 5–10'],
    ['选择稳定度','Choice stability'],['决策负担','Decision burden'],
    ['0–100 样例评分','0–100 sample scores'],
    ['趋势评分用于界面演示；真实记录请在餐次过程和数据口径中查看。',
     'Trend scores illustrate the interface. See the meal journey and data note for recorded observations.'],
    ['今日 Agent 处理链','Today’s Agent pipeline'],['从 7 类输入到下一次推荐','From seven input types to the next recommendation'],
    ['身体与餐前状态','Body and pre-meal state'],['合并设备时间与本人自评','Align device timestamps with self-ratings'],
    ['浏览与比较','Browsing and comparison'],['识别熟悉餐、份量与图片线索','Identify familiar meals, portions, and photo cues'],
    ['个性化排序','Personalized ranking'],['保留推荐理由和选择分歧','Keep ranking reasons and choice differences'],
    ['结果回流','Outcome feedback'],['实际购买、摄入、餐后感受','Purchase, intake, and post-meal feelings'],
    ['次日补问','Next-day follow-up'],['生成更少但更有价值的问题','Generate fewer, more useful questions'],
    ['推荐与真实选择','Recommendation vs. actual choice'],['这一次的关键差异','The key difference in this case'],
    ['✳ Agent 洞察','✳ Agent insight'],
    ['“原型选择了谷物碗，真实下单转向熟悉的双鸡腿饭。”',
     '“The prototype choice was a grain bowl, while the actual order was familiar double chicken-leg rice.”'],
    ['比较时重视照片、配菜与吃饱的把握。','Photos, sides, and confidence in feeling full mattered during comparison.'],
    ['身体记录覆盖','Body-data coverage'],['Apple Watch · 截至午餐前','Apple Watch · before lunch'],
    ['两段睡眠合计','Two sleep segments total'],['约 8 小时 08 分','about 8 h 08 min'],
    ['导出前步数','Steps before export'],['398 步','398 steps'],
    ['睡眠分两段，活动数据截止于 10:58。','Sleep was recorded in two segments; activity data ends at 10:58.'],
    ['待补足的理解','Questions to resolve'],['每天复盘，次日轻问','Daily review, a light question tomorrow'],
    ['用户反馈会更新个人画像，不会覆盖旧证据。','Feedback updates the personal profile without erasing earlier evidence.'],
    ['MEAL JOURNEY / 单餐过程','MEAL JOURNEY / REPLAY'],
    ['一次点餐，从信号到反馈','One meal decision, from signals to feedback'],
    ['点击右侧日历切换日期，查看当日 Agent 捕捉到的事件与判断。',
     'Use the calendar on the right to explore events and Agent interpretations for each day.'],
    ['连续决策链','Decision journey'],['七个阶段 · 每一步都可以回溯','Seven stages · every step is traceable'],
    ['浏览比较','Browse & compare'],['偏好判断','Preference judgment'],
    ['推荐排序','Recommendation ranking'],['模拟／购买','Prototype / purchase'],
    ['实际摄入','Food consumed'],['身体背景','Body context'],
    ['Apple Watch 两段睡眠记录，合计约 8 小时 08 分。',
     'Two Apple Watch sleep segments totaled about 8 hours 8 minutes.'],
    ['口头饥饿 0/4、精力 3/4、心情 3/4；想吃得满足，也希望午后稳妥。',
     'Reported hunger 0/4, energy 3/4, and mood 3/4; wanted a satisfying meal and a steady afternoon.'],
    ['进入点餐','Start ordering'],
    ['页面选择饥饿 1/4、精力 3/4，口味选择“没想好”。',
     'Selected hunger 1/4 and energy 3/4 on screen; chose “not sure yet” for taste.'],
    ['菜品浏览与比较','Browse and compare dishes'],
    ['查看排序菜卡，进入两餐对比；在口感与份量之间权衡。',
     'Viewed ranked dish cards, compared two meals, and weighed texture against portion size.'],
    ['推荐与模拟选择','Recommendation and prototype choice'],
    ['原型选择香煎鸡肉谷物碗；用户把份量作为比较重点。',
     'Selected the seared-chicken grain bowl in the prototype; portion size was a key comparison factor.'],
    ['真实平台浏览','Real-platform browsing'],
    ['在熟悉的双鸡腿饭与轻食间往返，看图片、配菜、价格。',
     'Compared familiar double chicken-leg rice with a light meal, reviewing photos, sides, and price.'],
    ['潮汕经典的双鸡腿饭，下单付款 ¥13。',
     'Ordered double chicken-leg rice from Chaoshan Classic and paid ¥13.'],
    ['实际摄入与餐后反馈','Food consumed and post-meal feedback'],
    ['口述吃了约 1/4 米饭、1.5 个鸡腿、一个蛋和一点包菜；舒适度 2/4。',
     'Reported eating about one-quarter of the rice, 1.5 chicken legs, one egg, and some cabbage; comfort 2/4.'],
    ['原型录屏','Prototype screen recording'],['屏幕可见','Visible on screen'],
    ['真实平台录屏','Real-platform screen recording'],['订单画面','Order screen'],
    ['餐后自述','Post-meal report'],['用户自述','User report'],['饮食记录','Food diary'],
    ['三种结果分开看','Three outcomes, kept separate'],
    ['选择、购买与真正吃下的内容','Choice, purchase, and food actually eaten'],
    ['系统展示','System options'],['谷物碗、卷类与熟悉餐参与排序','Grain bowl, wraps, and familiar meals were ranked'],
    ['香煎鸡肉谷物碗','Seared-chicken grain bowl'],
    ['双鸡腿饭 · 付款 ¥13','Double chicken-leg rice · paid ¥13'],
    ['实际吃下','Actually eaten'],
    ['约 1/4 米饭、1.5 个鸡腿、蛋与少量包菜','About ¼ of the rice, 1.5 chicken legs, an egg, and some cabbage'],
    ['餐后感受','Post-meal feelings'],['饱腹口述 4/5；舒适度 2/4','Reported fullness 4/5; comfort 2/4'],
    ['当日餐食','Meals that day'],['过程观察','Process observation'],
    ['✳ 可更新画像','✳ Revisable profile'],
    ['低饥饿不等于只想吃轻食。她希望吃得满足，并重视熟悉度、口感和份量。',
     'Low hunger did not mean she wanted only a light meal. She sought satisfaction and valued familiarity, texture, and portion.'],
    ['时间轴为研究整理视图；精确时刻以原素材及数据口径为准。',
     'This is a research-organized timeline; refer to the original sources and data note for precise timing.']
  ]));
  Object.assign(translations, Object.fromEntries([
    ['主导航','Main navigation'],['智能体导航','Agent navigation'],
    ['日期与事件','Dates and events'],['查看时间轴说明','Timeline information'],
    ['搜索','Search'],['数据说明','Data note'],['关闭','Close'],
    ['中文','Chinese'],['10月5日至10日评分示意曲线','Illustrative score curves, October 5–10'],
    ['健康一点','Healthier choice'],['餐次日程','Meal schedule'],
    ['实际购买、摄入、餐后感受','Purchase, intake, and post-meal feelings'],
    ['查看完整过程 ↗','View full journey ↗'],
    ['她判断“吃得满足”时，熟悉口味和实际份量各占多少？',
     'When judging satisfaction, how much do familiar taste and portion size each matter?'],
    ['一小时后反馈仍缺失','One-hour follow-up still missing'],
    ['完整的餐前、推荐、真实下单、实际摄入与餐后反馈案例。',
     'Complete case with pre-meal state, recommendation, real order, intake, and feedback.'],
    ['双鸡腿饭 · 付款 ¥13','Double chicken-leg rice · paid ¥13'],
    ['饱腹口述 4/5；舒适度 2/4','Reported fullness 4/5; comfort 2/4'],
    ['录音事件、身体时序、点餐操作、餐后反馈',
     'Recorded events, body data, ordering actions, post-meal feedback'],
    ['口头 0/4，稍后界面 1/4；不直接合并。',
     'Verbal rating 0/4 and later screen selection 1/4 remain separate.']
  ]));

  const weekdays = { '一':'Monday','二':'Tuesday','三':'Wednesday','四':'Thursday','五':'Friday','六':'Saturday','日':'Sunday' };
  function translateCore(value) {
    if (!value || !/[\u3400-\u9fff]/.test(value)) return value;
    if (Object.prototype.hasOwnProperty.call(translations, value)) return translations[value];
    let match;
    if ((match = value.match(/^下一步：(.+)$/))) return 'Next step: ' + translateCore(match[1]);
    if ((match = value.match(/^“(.+)”$/))) return '“' + translateCore(match[1]) + '”';
    if ((match = value.match(/^已串联 10 月 5–10 日饮食与身体情境，今日聚焦：(.+)。$/)))
      return 'Food and body context from October 5–10 is connected. Today’s focus: ' + translateCore(match[1]) + '.';
    if ((match = value.match(/^10 月 (\d+) 日 · 星期([一二三四五六日])$/)))
      return 'October ' + match[1] + ', 2026 · ' + weekdays[match[2]];
    if ((match = value.match(/^10 月 (\d+) 日 · (.+)$/)))
      return 'October ' + match[1] + ' · ' + translateCore(match[2]);
    if ((match = value.match(/^10 月 (\d+) 日案例 ↗$/))) return 'October ' + match[1] + ' case ↗';
    if ((match = value.match(/^10 月 (\d+) 日复盘$/))) return 'October ' + match[1] + ' review';
    if ((match = value.match(/^10 月 (\d+) 日$/))) return 'October ' + match[1];
    if ((match = value.match(/^(\d+) 个节点$/))) return match[1] + ' events';
    return value;
  }
  function translateDocument() {
    document.querySelectorAll('option').forEach(option => {
      const source = option.textContent.trim();
      if (/^[\u3400-\u9fff]/.test(source) && !option.hasAttribute('value')) option.value = source;
    });
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest('.lang-switch')) continue;
      const text = node.textContent;
      const core = text.trim();
      if (!core || !/[\u3400-\u9fff]/.test(core)) continue;
      const translated = translateCore(core);
      if (translated !== core) {
        const start = text.match(/^\s*/)[0];
        const end = text.match(/\s*$/)[0];
        node.textContent = start + translated + end;
      }
    }
    document.querySelectorAll('[aria-label], [title], [placeholder], [alt]').forEach(element => {
      for (const attr of ['aria-label','title','placeholder','alt']) {
        const value = element.getAttribute(attr);
        if (!value || !/[\u3400-\u9fff]/.test(value)) continue;
        const translated = translateCore(value);
        if (translated !== value) element.setAttribute(attr, translated);
      }
    });
  }
  translateDocument();
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; translateDocument(); });
  });
  observer.observe(document.body, { childList:true, characterData:true, subtree:true });

  const search = document.querySelector('#searchButton');
  const englishSearch = search.cloneNode(true);
  search.replaceWith(englishSearch);
  englishSearch.addEventListener('click', () => {
    const query = prompt('Search pages: overview, journey, body, recommendations, trends, workflow, or review');
    if (!query) return;
    const routes = {
      overview:'overview', journey:'journey', order:'journey', body:'signals',
      health:'signals', recommendation:'ranking', ranking:'ranking',
      trend:'trends', workflow:'workflow', memory:'workflow', review:'review'
    };
    const key = query.toLowerCase().trim();
    const match = Object.keys(routes).find(word => word.includes(key) || key.includes(word));
    if (match) navigate(routes[match]);
  });
  Object.assign(translations, Object.fromEntries([
    ['GROWTH INSIGHTS / 长期变化','GROWTH INSIGHTS / TRENDS'],
    ['让改变，被看见','Make change visible'],
    ['记录正在逐渐完整；下列体验评分曲线用于展示未来后台的分析方式。',
     'Records are becoming more complete. These experience-score curves illustrate how the future dashboard could analyze progress.'],
    ['10 月 5 日 — 10 月 10 日','October 5 – October 10'],
    ['样例评分 · 越高表示选择越有把握','Sample score · higher means more confidence in a choice'],
    ['稳定度','Stability'],['负担','Burden'],
    ['样例评分 · 越低表示反复犹豫越少','Sample score · lower means less repeated hesitation'],
    ['餐后感受的记录率','Post-meal feedback coverage'],
    ['已有反馈记录与计划记录量的示意','Illustration of captured versus planned feedback'],
    ['绿色：有反馈记录；橙色：可形成配对分析的示意比例。',
     'Green: feedback recorded. Orange: illustrative share available for paired analysis.'],
    ['压力相关的选择线索','Stress-related choice clues'],
    ['仅将用户自述与饮食事件并排观察','View self-reports alongside food events'],
    ['这是界面样例走势；不能从这些记录断言压力进食已经减少。',
     'This is an illustrative trend; these records do not establish that stress-related eating has declined.'],
    ['真实案例里已经能看到什么','What the recorded cases show so far'],
    ['当前证据能够支持的变化','Changes supported by current evidence'],
    ['记录更细','Richer records'],
    ['从只写餐名，增加餐前感受、选择理由与实际吃下的量。',
     'Records now include pre-meal feelings, choice reasons, and food actually eaten, beyond just a meal name.'],
    ['推荐更懂','More relevant ranking'],
    ['把“熟悉、份量、口感”写进排序解释，而非只按热量推荐。',
     'Ranking explanations now include familiarity, portion, and texture instead of relying on calories alone.'],
    ['仍需验证','Still to test'],
    ['真实点餐是否更快、餐后体验是否更好，需要同条件的新餐次对照。',
     'Whether real ordering is faster and post-meal experience improves requires new, comparable meal trials.'],
    ['AGENT WORKFLOW / 智能体工作流','AGENT WORKFLOW / SYSTEM'],
    ['从持续感知到可解释推荐','From ongoing sensing to explainable recommendations'],
    ['像 Agent 编排台一样，看见每个节点如何处理信息、如何更新个人记忆。',
     'See how each Agent node handles information and updates personal memory.'],
    ['01 · 感知与采集','01 · Sense & collect'],['02 · 对齐与理解','02 · Align & understand'],
    ['03 · 推荐与解释','03 · Rank & explain'],['04 · 反馈与迭代','04 · Learn from feedback'],
    ['戒指语音、健康导出、餐前自评','Ring voice notes, health exports, pre-meal ratings'],
    ['统一时间轴，提取餐食与情境事件','Align one timeline and extract meal and context events'],
    ['结合目标、偏好、商品信息排序','Rank by goals, preferences, and product information'],
    ['购买、摄入、餐后感受回流','Feed purchase, intake, and post-meal feelings back'],
    ['个人记忆库','Personal memory'],['以事件证据更新，保留可修正性','Update from event evidence and keep it revisable'],
    ['进餐时机','Meal timing'],
    ['10/06 不饿也不馋，因担心夜里饿而提前吃一点。',
     'On October 6, she ate early despite not feeling hungry or craving food because she expected to be hungry later.'],
    ['本人确认','Confirmed by user'],['健康一点','A little healthier'],
    ['多次出现在具体选择中，但不是固定标签或唯一目标。',
     'This appeared in several choices, but is neither a fixed label nor the only goal.'],
    ['熟悉与份量','Familiarity & portion'],
    ['这次从原型谷物碗转向真实购买的双鸡腿饭。',
     'This time, the prototype grain bowl gave way to a real purchase of double chicken-leg rice.'],
    ['技能运行状态','Skill run status'],['项目四分析 Skill 的可视化','Project Four analysis Skill, made visible'],
    ['输入','Inputs'],['录音事件、身体时序、点餐操作、餐后反馈',
     'Recorded events, body data, ordering actions, post-meal feedback'],
    ['处理','Processing'],['分段 → 对齐 → 来源追踪 → 偏好候选',
     'Segment → align → trace sources → propose preferences'],
    ['输出','Outputs'],['今日时间轴、排序理由、次日问题',
     'Daily timeline, ranking reasons, next-day questions'],
    ['运行方式','Current mode'],['当前为研究资料编排与交互演示',
     'Research-material organization and interactive demonstration'],
    ['每日自我补足循环','Daily learning loop'],
    ['让未知问题进入第二天的观察任务','Turn open questions into tomorrow’s observation tasks'],
    ['发现缺口','Find gaps'],['选择最重要的问题','Prioritize a question'],
    ['等待合适时机询问','Ask at the right moment'],['接收用户纠正','Receive correction'],
    ['更新偏好记忆','Update preference memory'],
    ['智能体应优先补足会影响下一次点餐的关键信息，同时保留用户跳过和纠正的权利。',
     'The Agent prioritizes information that could change the next recommendation, while letting the user skip or correct it.'],
    ['DAILY REFLECTION / 每日复盘','DAILY REFLECTION / REVIEW'],
    ['今天懂了什么，明天补什么','What we learned today, what to ask tomorrow'],
    ['Agent 把缺口变成少量、可跳过的问题，让下一次推荐更贴近用户。',
     'The Agent turns gaps into a few optional questions to improve the next recommendation.'],
    ['今日理解已生成','Today’s reflection is ready'],
    ['完成一条点餐链复盘，发现 3 个值得继续了解的点。',
     'One meal journey reviewed; three points are worth exploring further.'],
    ['次日智能探测计划','Tomorrow’s inquiry plan'],
    ['优先问会改变推荐的问题','Prioritize questions that could change the ranking'],
    ['最想补的偏好','Highest-priority preference'],
    ['“吃得满足”对你来说，熟悉味道和吃饱的把握，哪个更重要？',
     'For you, which matters more to feeling satisfied: a familiar taste or confidence that you will feel full?'],
    ['判断冲突','Conflicting ratings'],
    ['餐前口头饥饿 0/4、屏幕点选 1/4。是状态变化，还是量表理解不同？',
     'Pre-meal verbal hunger was 0/4, while the on-screen selection was 1/4. Did the state change, or was the scale interpreted differently?'],
    ['餐后回访','Post-meal follow-up'],
    ['舒适度 2/4 时，你更想休息，还是这顿饭本身有不舒服的地方？',
     'When comfort was 2/4, did you mainly want to rest, or was something about the meal uncomfortable?'],
    ['加入计划','Add to plan'],['已加入','Added'],
    ['计划勾选保存在本机浏览器，仅用于演示交互。',
     'Plan selections stay in this browser and only demonstrate the interaction.'],
    ['今日复盘结论','Today’s review'],['有证据的观察与仍待验证的假设',
     'Evidence-based observations and hypotheses still to test'],
    ['观察到','Observed'],
    ['在真实平台反复查看图片、配菜与商家，并购买熟悉的双鸡腿饭。',
     'She repeatedly checked photos, sides, and merchants on the real platform, then bought a familiar chicken-leg rice meal.'],
    ['更新为','Updated interpretation'],
    ['熟悉度、口感和份量可能比单一健康分更影响这次排序。',
     'Familiarity, texture, and portion may matter more than a single health score in this ranking.'],
    ['还不知道','Still unknown'],
    ['相同真实菜单条件下，Agent 是否真正缩短决策用时。',
     'Whether the Agent truly reduces decision time with the same real menu.'],
    ['明天的 Agent 先补关键偏好，再观察新一餐是否沿用相同理由。',
     'Tomorrow, the Agent will clarify a key preference, then see whether the next meal follows the same reasoning.']
  ]));
  Object.assign(translations, Object.fromEntries([
    ['CONTEXT SIGNALS / 身体与情境','CONTEXT SIGNALS / BODY DATA'],
    ['身体数据，让点餐更有上下文','Body data adds context to meal decisions'],
    ['把穿戴设备采样与餐前主观感受放在同一时间轴，而不是替用户下结论。',
     'Place wearable samples and pre-meal self-ratings on one timeline without drawing conclusions for the user.'],
    ['Apple Watch 步数','Apple Watch steps'],['心率 5 分钟格中位数','Median heart rate in 5-minute bins'],
    ['餐前自评','Pre-meal rating'],['步 · 当日设备记录','steps · device record for the day'],
    ['步 · 部分日期','steps · partial day'],['步 · 截至 10:58','steps · through 10:58'],
    ['只取手表来源，不与手机步数相加。','Watch steps only; phone steps are not added.'],
    ['次/分 · 午餐前无同口径汇总','bpm · no comparable pre-lunch summary'],
    ['次/分 · 设备样本汇总','bpm · device-sample summary'],
    ['用于观察采样背景，不推断紧张或饥饿。','Provides sampling context; it does not infer stress or hunger.'],
    ['口头饥饿，稍后屏幕点选 1/4','Reported hunger, then selected 1/4 on screen'],
    ['午餐前饥饿','Hunger before lunch'],['请切换有自评的日期','Select a date with a self-rating'],
    ['本人表达与屏幕操作分别保存。','Verbal report and on-screen selection are stored separately.'],
    ['身体信号时间窗','Body-signal time window'],
    ['展示数据存在的时间与餐次位置','Shows when samples exist relative to the meal'],
    ['12:00 · 午餐前后','12:00 · around lunch'],
    ['曲线形态为时间窗示意；具体采样点与记录截止以原始健康导出为准。',
     'The curve is a time-window illustration. Refer to the original health export for sample times and data cutoff.'],
    ['感受来自本人','Feelings in her own words'],['状态快选与语音保留原意','Quick ratings and voice notes retain their context'],
    ['用餐目标','Meal goal'],
    ['吃得满足，也希望舒服；“舒服”可同时指心理感受。',
     'Wanted satisfaction and comfort; “comfort” can also describe an emotional feeling.'],
    ['饥饿','Hunger'],['口头 0/4，稍后界面 1/4；不直接合并。',
     'Verbal rating 0/4 and later screen selection 1/4 remain separate.'],
    ['选择倾向','Choice tendency'],['工作日偏向熟悉、稳妥的餐。',
     'On workdays, she tends to favor familiar, reliable meals.'],
    ['避免过度解读','Avoid overinterpretation'],
    ['睡眠、活动与心率能够补充情境，但单日数字无法判断食物是否改善情绪。推荐排序首先使用用户当下目标、可购买商品和餐后反馈。',
     'Sleep, activity, and heart rate provide context, but a single day cannot show whether food improved mood. Ranking prioritizes the user’s current goal, available dishes, and post-meal feedback.'],
    ['10 月 10 日使用映射后的研究案例；资料日期见数据口径。',
     'October 10 uses the remapped research case; see the data note for its source date.'],
    ['RECOMMENDATION LAB / 推荐决策台','RECOMMENDATION LAB / RANKING'],
    ['为什么推荐这份餐？','Why recommend this meal?'],
    ['调节此刻状态，实时查看候选顺序与理由；右侧对照最终真实选择。',
     'Adjust the current state to see the ranking and reasons update, then compare with the final real choice.'],
    ['饥饿程度','Hunger level'],['熟悉餐优先','Prioritize familiar meals'],['当下目标','Current goal'],
    ['满足与舒服','Satisfaction & comfort'],['熟悉稳妥','Familiar & reliable'],
    ['看看新选择','Explore something new'],
    ['候选菜品排序','Candidate ranking'],['排序解释随上方输入更新','Reasons update with the controls above'],
    ['排序分数用于展示权重如何变化，并非真实平台评分。',
     'Ranking scores show how weights change; they are not real platform ratings.'],
    ['潮汕双鸡腿饭','Chaoshan double chicken-leg rice'],
    ['熟悉口味 · 肉感明确 · 份量较有把握','Familiar taste · satisfying texture · clearer portion'],
    ['搭配丰富 · 商家规格已纳入 · 口感轻盈','Balanced components · merchant details included · light texture'],
    ['鲜蔬鸡肉卷','Fresh-vegetable chicken wrap'],
    ['清爽便捷 · 口感和饱腹感待确认','Fresh and convenient · texture and fullness need feedback'],
    ['熟悉度与份量线索提升优先级','Familiarity and portion cues lift its rank'],
    ['符合搭配目标，纳入商家份量信息','Fits the balance goal; merchant portion details included'],
    ['保留作为轻量备选','Kept as a lighter option'],
    ['推荐 → 选择 → 结果','Recommendation → choice → outcome'],
    ['这一次的真实决策回流','Outcome feedback from this real decision'],
    ['原型模拟选择','Prototype choice'],['排序展示后选中；菜卡纳入商家规格。',
     'Selected after viewing the ranking; dish card includes merchant details.'],
    ['双鸡腿饭 · ¥13','Double chicken-leg rice · ¥13'],
    ['熟悉的口味、图片、配菜与份量更有把握。',
     'Familiar taste, photos, sides, and a more certain portion.'],
    ['Agent 更新：不把“低饥饿”简单理解为想吃轻食；将熟悉度和实际规格放到靠前位置。',
     'Agent update: low hunger does not automatically mean a light meal; familiarity and actual product details receive greater weight.'],
    ['偏好记忆的证据','Evidence behind preference memory'],
    ['每个判断都能回到当时的情境','Every judgment links back to its context'],
    ['熟悉餐可以提高确定感','Familiar meals can improve confidence'],
    ['本次实际购买双鸡腿饭；用户说工作日更愿选择吃过、觉得稳妥的餐。',
     'She bought double chicken-leg rice and said she prefers meals she knows on workdays.'],
    ['份量与口感影响最后一步','Portion and texture affect the final step'],
    ['用户担心原型轻食图看起来丰富，但实际可能吃不饱。',
     'She worried that a light meal could look generous in the prototype but still leave her hungry.'],
    ['健康与满足可以同时被考虑','Health and satisfaction can coexist'],
    ['10/06、10/08 多次出现“健康一点”的选择理由，但不覆盖这顿饭的满足目标。',
     '“A little healthier” appeared on October 6 and 8, but does not override this meal’s satisfaction goal.'],
    ['多次线索','Repeated clues'],['跨餐次','Across meals'],['最新更新','Latest update']
  ]));
  Object.assign(translations, {
    '3 条':'3 items',
    '身体数据':'Body data',
    '轻量总结，支持次日修正':'Brief summary for the next day',
    '午餐':'Lunch',
    'Language / 语言':'Language'
  });
  translateDocument();
})();

