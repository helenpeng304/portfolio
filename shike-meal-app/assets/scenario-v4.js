/* Public test fixture. No names, precise locations, contacts, or raw wearable exports. */
window.SHIKE_SCENARIO = {
  caseLabel: '参与者 02 · 10/14 午餐前快照',
  caseDate: '2026-10-14',
  mealTime: '待参与者填写',
  observed: {
    sleep: '5小时45分',
    sleepDetail: '10/14 02:18–08:04 的 Apple Watch 分期睡眠合计，另有约 1 分钟清醒',
    additionalSleep: '2小时23分',
    additionalSleepDetail: '08:17–10:40 还有一段未分期睡眠；两段之间相隔约 13 分钟',
    previousSleep: '7小时28分',
    morningNote: '今天尚无餐前心情、饥饿或精力自评；请由参与者在本次流程点选',
    daySteps: '398 步',
    stepsDetail: '手表截至 10:58 的 5 条步数记录，今天尚未结束；手机另有 325 步，未相加',
    mealFact: '新导出只有健康记录，未提供今天午餐的点单、实际进食或餐后评价',
    updated: '资料截至 2026/10/14 11:06（UTC+8）；午餐状态与实际点单待补充'
  },
  profile: '你过去点过鸡腿饭，也会考虑轻食、口味和份量。今天想吃什么仍以你当下的选择为准。',
  history: [
    { date:'10/05', meal:'鸡腿饭', status:'餐前记录', detail:'曾考虑搭配是否均衡；实际吃了多少未记录。', image:'braised-chicken.webp', similar:'chicken' },
    { date:'10/06', meal:'健康卷', status:'动机已确认', detail:'当时不饿也不馋，担心夜里会饿，想提前吃一点。实际摄入量未知。', image:'healthy-wrap.webp', similar:'wrap' },
    { date:'10/07', meal:'煲仔饭', status:'实际摄入已更正', detail:'只吃了不到 8 粒看起来熟的玉米；未吃米饭、肉和蔬菜，不能算吃过一份煲仔饭。', image:null, similar:'chicken' },
    { date:'10/08', meal:'重庆小面', status:'餐前记录', detail:'到饭点了，饥饿自评 0/4；实际摄入量未核对。', image:'chongqing-noodles.webp', similar:'noodles' },
    { date:'10/08', meal:'果切', status:'有后续自评', detail:'约 55 分钟后反馈满足感 2/4，并评价这次味道不如上次。', image:'fruit-cup.webp', similar:'fruit' },
    { date:'10/08', meal:'轻食', status:'备选已确认', detail:'另一备选是肯德基；它只是考虑过的选项，不能记为已吃。', image:'poke-bowl.webp', similar:'light' },
    { date:'10/09', meal:'包子＋鸡蛋＋茉莉花茶', status:'有后续自评', detail:'约 160 分钟后记录满足感 1/4；不能当作刚吃完的即时反应。', image:null, similar:'wrap' }
  ],
  dishes: [
    { id:'light', name:'香煎鸡肉谷物碗', merchant:'青橙轻食 · 演示店', image:'poke-bowl.webp', price:29, kcal:'480–650', minutes:27, category:'轻食', intro:'鸡肉、谷物、时蔬，清爽的一碗', portion:'单碗轻食；真实克重未核，演示评价中有人觉得主食偏少', tags:['清爽','米饭','轻食'], highlight:'保留你曾考虑的轻食方向，但份量需要确认' },
    { id:'wrap', name:'暖烤鸡肉蔬菜卷', merchant:'卷卷厨房 · 演示店', image:'healthy-wrap.webp', price:26, kcal:'430–580', minutes:24, category:'卷饼', intro:'烤鸡肉与脆蔬菜，拿着吃也方便', portion:'单份蔬菜卷；真实大小与肉量未核', tags:['清爽','卷/轻食','热乎'], highlight:'作为可比较的卷类选项，不预设你一定喜欢' },
    { id:'noodles', name:'香辣重庆小面', merchant:'巷口面屋 · 演示店', image:'chongqing-noodles.webp', price:23, kcal:'550–760', minutes:22, category:'面食', intro:'红油香气配青菜，可调辣度', portion:'单碗热面；辣度可选，真实份量未核', tags:['香辣','面食','热乎'], highlight:'你记录过重庆小面，不等于每次都想吃' },
    { id:'chicken', name:'卤香鸡腿双蔬饭', merchant:'暖饭实验室 · 演示店', image:'braised-chicken.webp', price:27, kcal:'620–820', minutes:28, category:'米饭', intro:'鸡腿、米饭与两份蔬菜的热餐搭配', portion:'鸡腿＋米饭＋双蔬菜；示意结构，真实份量未核', tags:['米饭','热乎'], highlight:'参考你曾考虑的鸡腿饭搭配，保留熟悉选择' },
    { id:'burger', name:'香辣鸡腿堡套餐', merchant:'汉堡铺 · 演示店', image:'fried-chicken.webp', price:31, kcal:'680–900', minutes:25, category:'快餐', intro:'香辣鸡腿堡配小食，保留想吃的口味', portion:'汉堡与小食组合；真实规格未核', tags:['香辣','快餐'], highlight:'10/08 的另一备选是肯德基，未记录为已吃' },
    { id:'fruit', name:'缤纷鲜果切杯', merchant:'鲜果站 · 演示店', image:'fruit-cup.webp', price:19, kcal:'180–280', minutes:18, category:'水果', intro:'西瓜、芒果、奇异果与葡萄', portion:'水果杯更像加餐；是否够饱由你判断', tags:['清爽','水果'], highlight:'你曾给果切留下具体口味反馈' },
    { id:'beef', name:'香辣牛肉双蔬饭', merchant:'热饭屋 · 演示店', image:'spicy-beef.webp', price:32, kcal:'650–850', minutes:29, category:'米饭', intro:'牛肉、米饭与两份热蔬菜，带一点辣味', portion:'米饭＋牛肉＋双蔬；真实克重未核', tags:['香辣','米饭','热乎'], highlight:'保留热饭与肉的熟悉结构，换一种蛋白质和味道' },
    { id:'milk-tea', name:'黑糖珍珠鲜奶茶', merchant:'茶饮铺 · 演示店', image:'milk-tea.webp', price:18, kcal:'260–420', minutes:20, category:'饮品', intro:'奶香与黑糖珍珠，甜度可选', portion:'演示大杯饮品；真实容量与糖量未核', tags:['饮品','偏甜','冰饮'], highlight:'饮品方向来自餐前访谈，具体商品是演示候选' },
    { id:'fruit-tea', name:'鲜果冰茶', merchant:'茶饮铺 · 演示店', image:'milk-tea.webp', price:21, kcal:'140–290', minutes:22, category:'饮品', intro:'柑橘与莓果香气，冰爽清新', portion:'演示大杯饮品；真实容量与甜度未核', tags:['饮品','清爽','冰饮'], highlight:'用于测试想喝点东西时的快速筛选' },
    { id:'croissant', name:'热烤鸡蛋芝士可颂', merchant:'晨间烘焙 · 演示店', image:'croissant-egg-v1.png', price:24, kcal:'390–550', minutes:24, category:'面包点心', intro:'酥脆可颂夹鸡蛋、芝士和生菜', portion:'单个可颂三明治；作为加餐还是一餐由你判断', tags:['面包','热乎','酥脆'], highlight:'面包点心是新的探索类别，尚无这位参与者的实际偏好记录' }
  ],
  /* All reviews below are invented UI test examples, never participant records. */
  reviews: [
    { id:'A01', dish:'light', stars:5, kind:'口味', text:'鸡肉有香气，蔬菜也新鲜，吃起来清爽但不是寡淡。', after:'餐后自评：满足 4/4', photo:true },
    { id:'A02', dish:'light', stars:4, kind:'餐后感受', text:'我那天不算很饿，这份量刚好。一个小时后也没有想再找零食。', after:'餐后自评：舒适 3/4', photo:false },
    { id:'A03', dish:'light', stars:3, kind:'份量', text:'味道还不错，不过对我来说谷物偏少，下次会加一份主食。', after:'个人体验：份量偏少', photo:false },
    { id:'B01', dish:'wrap', stars:5, kind:'口味', text:'饼皮是热的，鸡肉和脆蔬菜搭配很香，赶时间时吃很方便。', after:'餐后自评：满足 4/4', photo:true },
    { id:'B02', dish:'wrap', stars:4, kind:'餐后感受', text:'当时只是担心晚些时候会饿，吃完觉得量比较合适。', after:'餐后自评：饱腹 3/4', photo:false },
    { id:'C01', dish:'noodles', stars:5, kind:'口味', text:'红油香，面条有嚼劲，热乎乎的很有食欲。', after:'餐后自评：满足 4/4', photo:true },
    { id:'C02', dish:'noodles', stars:3, kind:'餐后感受', text:'这次辣度对我有点高，味道喜欢，但下次会选微辣。', after:'餐后自评：舒适 2/4', photo:false },
    { id:'D01', dish:'chicken', stars:4, kind:'份量', text:'鸡腿和青菜都比较足，米饭对我来说稍多一点。', after:'个人体验：份量充足', photo:true },
    { id:'E01', dish:'burger', stars:5, kind:'口味', text:'鸡腿外层很脆，辣味够，想吃汉堡的时候会回购。', after:'餐后自评：满足 4/4', photo:true },
    { id:'E02', dish:'burger', stars:3, kind:'餐后感受', text:'吃的时候很香，但这次小食加得多，后来我自己觉得有点撑。', after:'餐后自评：舒适 2/4', photo:false },
    { id:'F01', dish:'fruit', stars:4, kind:'口味', text:'水果颜色很好看，西瓜和芒果甜，奇异果稍酸。', after:'餐后自评：口味 3/4', photo:true },
    { id:'F02', dish:'fruit', stars:3, kind:'餐后感受', text:'当加餐还可以，如果很饿，我会再点一份主食。', after:'个人体验：更适合加餐', photo:false },
    { id:'G01', dish:'beef', stars:4, kind:'份量', text:'牛肉和热蔬菜看起来很有食欲；示例份量仅用于比较。', after:'演示评价：请核对真实规格', photo:true },
    { id:'H01', dish:'milk-tea', stars:4, kind:'口味', text:'奶香足，黑糖味偏甜，想喝甜饮时会考虑。', after:'演示评价：甜度因人而异', photo:true },
    { id:'I01', dish:'fruit-tea', stars:4, kind:'口味', text:'果香很明显，天气热时想喝清爽一点的。', after:'演示评价：甜度可调', photo:true },
    { id:'J01', dish:'croissant', stars:4, kind:'口味', text:'外层酥脆，鸡蛋和芝士是热的，适合垫垫肚子。', after:'演示评价：份量因人而异', photo:true }
  ]
};
