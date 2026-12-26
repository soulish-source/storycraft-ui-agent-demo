import { StorySpec } from '../types';

export const PRESET_STORIES: StorySpec[] = [
  {
    id: 'neon-rain-sec7',
    title: '霓虹雨夜：第七区侦探事务所',
    subtitle: 'CASE 047 · 失踪的义体记忆商',
    genre: '赛博朋克 · 悬疑推理',
    worldview:
      '2094年九龙新港区，终年酸雨与全息广告交织。记忆芯片被列为违禁流通品，你在第七区经营一间游走在警署与黑市之间的私人事务所。',
    mechanics: ['理智值检定', '线索拼图', '势力信任博弈', '信用点交易'],
    location: '第七区 · 雨巷 44 号楼顶酒馆',
    timeLabel: '23:42 · 暴雨二级警报',
    ambientTags: ['酸雨 18mm/h', '频段加密: AES-Ω', '全息干扰低'],
    character: {
      name: '林绯 · Lin Fei',
      role: '黑市义体修复师 / 线人',
      mood: '警惕但有所隐瞒',
      affinity: 62,
      monogram: '绯',
      quote: '别盯着我的义眼看，侦探。你带了足够买下真相的信用点吗？',
    },
    stats: [
      {
        id: 'sanity',
        label: '神经理智',
        value: 78,
        max: 100,
        unit: '%',
        kind: 'bar',
        tone: 'primary',
        description: '低于 30% 将触发义体幻觉分支',
      },
      {
        id: 'clue',
        label: '线索完整度',
        value: 45,
        max: 100,
        unit: '%',
        kind: 'bar',
        tone: 'success',
        description: '达到 80% 可解锁终局质证',
      },
      {
        id: 'heat',
        label: '警署通缉度',
        value: 68,
        max: 100,
        unit: '%',
        kind: 'meter',
        tone: 'danger',
        description: '超过 85% 将引来重装清道夫',
      },
      {
        id: 'credits',
        label: '信用点',
        value: 4250,
        unit: 'CR',
        kind: 'counter',
        tone: 'warning',
      },
      {
        id: 'trust',
        label: '线人信任',
        value: '中立偏疑',
        kind: 'badge',
        tone: 'neutral',
      },
    ],
    messages: [
      {
        id: 'm1',
        speaker: '旁白',
        isNarrator: true,
        timestamp: '23:40',
        content:
          '霓虹招牌的洋红光晕顺着防弹玻璃的雨痕向下滑落。吧台角落的旧式唱机正放着失真的合成器爵士，林绯把一枚沾着冷却液的神经芯片推到你面前三寸处，指尖并未离开桌面。',
      },
      {
        id: 'm2',
        speaker: '林绯 · Lin Fei',
        emotion: '压低声音 · 试探',
        timestamp: '23:41',
        content:
          '这枚「白鸦-III」芯片里锁着昨晚码头失火前 90 秒的视觉回放。警署的人半小时前刚扫过这条街——你现在有两个选择：要么用 1,200 信用点当场买断，要么告诉我，你背后雇主到底是谁。',
      },
      {
        id: 'm3',
        speaker: '你（调查员）',
        isProtagonist: true,
        timestamp: '23:42',
        content:
          '芯片外壳上的激光蚀刻编号被磨掉了，但接口氧化痕迹说明它泡过深水冷却池。你昨晚人就在码头，对吧？',
      },
    ],
    choices: [
      {
        id: 'c1',
        label: '直接支付 1,200 CR 买断芯片，不追问来历',
        hint: '信用点 -1200 · 线索完整度 +25% · 保持低通缉',
        tag: '交易路线',
        statEffects: { credits: -1200, clue: 25, heat: -5 },
        nextNarration:
          '终端滴声轻响，匿名链路完成划转。林绯眉梢微挑，终于松开手指，将加密密钥一并写进你的腕表。',
        nextSpeakerReply:
          '痛快人。记住，别在联入公网的状态下解码第 4 扇区——有人在里面埋了追踪信标。',
      },
      {
        id: 'c2',
        label: '拆穿她的码头行踪，迫使她交出完整原始录像',
        hint: '线索完整度 +35% · 警署通缉度 +18% · 神经理智 -6%',
        tag: '心理博弈',
        statEffects: { clue: 35, heat: 18, sanity: -6 },
        nextNarration:
          '酒吧里的空气骤然凝固，她义眼虹膜短暂收缩成针尖状，手指滑向桌沿的脉冲干扰器，却在最后一瞬停住。',
        nextSpeakerReply:
          '……你比巡查科那帮废物眼尖得多。拿去吧，但今晚之后，我们两清。',
      },
      {
        id: 'c3',
        label: '启动随身频谱仪，暗中扫描芯片残留磁道',
        hint: '神经理智 -10% · 线索完整度 +15% · 零花费',
        tag: '技术潜行',
        statEffects: { sanity: -10, clue: 15 },
        nextNarration:
          '微弱的电磁脉冲穿透金属封壳，你的视网膜投影瞬间闪过三帧残缺画面——一艘无旗号货轮与一枚熟悉的徽章。',
        nextSpeakerReply:
          '你的义眼刚才闪了蓝光，侦探。别跟我耍小聪明，频谱仪的啸叫我听得一清二楚。',
      },
    ],
    inventory: [
      { id: 'i1', name: '白鸦-III 加密芯片', rarity: '关键证物', note: '含码头 90 秒视觉回放' },
      { id: 'i2', name: '便携频谱扫描仪', rarity: '装备', note: '电量 74% · 可破译短距信标' },
      { id: 'i3', name: '第七区匿名通行证', rarity: '凭证', note: '可进入旧港区防空层' },
    ],
  },
  {
    id: 'ashen-throne',
    title: '烬火王座：灰烬编年史',
    subtitle: '第三纪元 · 残阳圣堂',
    genre: '暗黑哥特 · 史诗奇幻',
    worldview:
      '永昼圣火熄灭后的第两百年，灰烬覆盖了旧帝国的尖塔。作为最后一位「拾烬骑士」，你在古老圣堂的废墟间抉择神谕与凡人的命运。',
    mechanics: ['腐化度侵蚀', '圣殿声望', '灵魂献祭', '誓约分支'],
    location: '残阳圣堂 · 断钟回廊',
    timeLabel: '灰蚀月 · 暮钟将鸣',
    ambientTags: ['灰烬微降', '圣火余温: 微弱', '钟声回响'],
    character: {
      name: '塞拉菲娜 · 守钟修女',
      role: '残阳教团遗孤',
      mood: '悲悯而决绝',
      affinity: 74,
      monogram: '烬',
      quote: '骑士，若连最后的火星都化作冷灰，这世间便再无值得挥剑之物。',
    },
    stats: [
      {
        id: 'hp',
        label: '圣契生命',
        value: 86,
        max: 100,
        unit: 'HP',
        kind: 'bar',
        tone: 'success',
        description: '受圣火庇佑的肉身余量',
      },
      {
        id: 'corruption',
        label: '灰烬腐化',
        value: 34,
        max: 100,
        unit: '%',
        kind: 'meter',
        tone: 'danger',
        description: '超过 75% 将堕入无铭王结局',
      },
      {
        id: 'faith',
        label: '圣殿声望',
        value: 60,
        max: 100,
        unit: 'PT',
        kind: 'bar',
        tone: 'primary',
      },
      {
        id: 'souls',
        label: '余烬之尘',
        value: 1840,
        unit: 'ASH',
        kind: 'counter',
        tone: 'warning',
      },
      {
        id: 'oath',
        label: '当前誓约',
        value: '拾烬守望',
        kind: 'badge',
        tone: 'neutral',
      },
    ],
    messages: [
      {
        id: 'g1',
        speaker: '旁白',
        isNarrator: true,
        timestamp: '暮钟前',
        content:
          '彩绘玻璃早已碎裂，苍白的灰雪自穹顶倾泻而下，落在布满剑痕的祭坛上。塞拉菲娜双手捧着一盏仅剩豆大微光的铜灯，长袍下摆已被焦黑的灰尘浸透。',
      },
      {
        id: 'g2',
        speaker: '塞拉菲娜 · 守钟修女',
        emotion: '虔诚 · 颤声',
        timestamp: '此刻',
        content:
          '地窟里的古龙残骸已经苏醒。若把我的灯油倾注在你的剑锋上，你足以斩开地窟铁门——但圣堂今夜将彻底失去庇护。骑士，请替这座死城做决定。',
      },
    ],
    choices: [
      {
        id: 'gc1',
        label: '接过灯油淬炼长剑，独自踏入地窟斩断灾源',
        hint: '圣殿声望 +20 · 灰烬腐化 +12% · 消耗圣堂火种',
        tag: '孤勇破局',
        statEffects: { faith: 20, corruption: 12, hp: -8 },
        nextNarration:
          '金红火舌顺着剑脊奔涌而上，古老铭文在黑暗中逐一亮起，回廊两侧的石像仿佛低头致敬。',
        nextSpeakerReply:
          '愿残阳护你归来……我会留在钟楼，替你敲响黎明前的最后一声祈祷。',
      },
      {
        id: 'gc2',
        label: '拒绝熄灭圣堂之灯，以自身余烬献祭开启铁门',
        hint: '余烬之尘 -600 · 圣契生命 -15 · 腐化度 -10%',
        tag: '圣洁誓约',
        statEffects: { souls: -600, hp: -15, corruption: -10, faith: 15 },
        nextNarration:
          '你割破掌心，温热的余烬之尘融入冰冷的铭文锁孔，沉重的黑铁门发出震耳欲聋的叹息。',
        nextSpeakerReply:
          '你宁可灼伤自己也不肯夺走微光……这才是真正的拾烬骑士。',
      },
    ],
    inventory: [
      { id: 'gi1', name: '断誓骑士大剑', rarity: '遗物', note: '附魔余烬伤害 +25%' },
      { id: 'gi2', name: '残阳圣印戒', rarity: '徽记', note: '抵御一次致命腐化侵蚀' },
      { id: 'gi3', name: '干涸的圣油瓶', rarity: '消耗品', note: '可回复 30 点生命' },
    ],
  },
  {
    id: 'song-celadon-inn',
    title: '烟雨青瓷：江南客栈奇谭',
    subtitle: '第十一折 · 姑苏夜泊客',
    genre: '宋韵国风 · 江湖经营',
    worldview:
      '景祐年间江南水乡，你接手一座临河老客栈。表面迎送商旅文人，暗里牵连茶马密信与江湖旧案，一盏龙泉青瓷茶里藏尽世态风波。',
    mechanics: ['客栈经营', '银两账目', '江湖声望', '节气奇遇'],
    location: '姑苏城外 · 听雨轩二楼雅座',
    timeLabel: '谷雨 · 戌时三刻',
    ambientTags: ['细雨打芭蕉', '龙井新焙', '渡口未封'],
    character: {
      name: '沈清晏 · 游方画师',
      role: '携密卷投宿的神秘客',
      mood: '从容淡雅',
      affinity: 68,
      monogram: '晏',
      quote: '掌柜这盏青瓷釉色温润，倒比汴京御窑还多三分烟雨气。',
    },
    stats: [
      {
        id: 'reputation',
        label: '客栈名望',
        value: 72,
        max: 100,
        unit: '声',
        kind: 'bar',
        tone: 'primary',
      },
      {
        id: 'morale',
        label: '掌柜心境',
        value: 84,
        max: 100,
        unit: '境',
        kind: 'bar',
        tone: 'success',
      },
      {
        id: 'danger',
        label: '官府盘查',
        value: 28,
        max: 100,
        unit: '%',
        kind: 'meter',
        tone: 'danger',
      },
      {
        id: 'silver',
        label: '账房纹银',
        value: 318,
        unit: '两',
        kind: 'counter',
        tone: 'warning',
      },
      {
        id: 'season',
        label: '当前节气',
        value: '谷雨夜',
        kind: 'badge',
        tone: 'neutral',
      },
    ],
    messages: [
      {
        id: 's1',
        speaker: '旁白',
        isNarrator: true,
        timestamp: '戌时二刻',
        content:
          '窗外乌篷船桨声渐远，檐角雨滴敲在青石阶上。沈清晏轻拂湿润的袖口，将一卷用油纸裹紧的山水长卷放在红木方桌上，茶雾袅袅升起。',
      },
      {
        id: 's2',
        speaker: '沈清晏 · 游方画师',
        emotion: '含笑 · 试探',
        timestamp: '戌时三刻',
        content:
          '官差半柱香后便要挨户查验渡口客簿。若掌柜愿替我暂存这卷《溪山行旅》至明日卯时，这五十两纹银权作茶资——不知听雨轩担不担得起这番因果？',
      },
    ],
    choices: [
      {
        id: 'sc1',
        label: '欣然收下画卷，藏入后院青瓷暗窖',
        hint: '纹银 +50两 · 客栈名望 +12 · 官府盘查 +20%',
        tag: '侠义相助',
        statEffects: { silver: 50, reputation: 12, danger: 20 },
        nextNarration:
          '你不动声色地合上茶盖，示意伙计将油纸卷移入梅瓶暗格，窗外灯笼光影恰好晃过河桥。',
        nextSpeakerReply:
          '掌柜好气度。明日晨雾散时，沈某必有厚报，不止这区区银钱。',
      },
      {
        id: 'sc2',
        label: '婉拒代存，但借后院水门助其乘小舟离去',
        hint: '掌柜心境 +10 · 官府盘查 -8% · 留结善缘',
        tag: '圆融周全',
        statEffects: { morale: 10, danger: -8, reputation: 6 },
        nextNarration:
          '你递过一把油纸伞与一盏熄了芯的河灯，水门吱呀轻启，暗河潮声吞没了脚步声。',
        nextSpeakerReply:
          '听雨轩进退有度，难怪能在姑苏立稳脚跟。青山不改，后会有期。',
      },
    ],
    inventory: [
      { id: 'si1', name: '龙泉窑青瓷茶盏', rarity: '雅器', note: '待客名望加成 +15%' },
      { id: 'si2', name: '听雨轩暗窖铜钥', rarity: '私物', note: '可藏匿贵重物什' },
      { id: 'si3', name: '姑苏水路通票', rarity: '凭据', note: '夜行乌篷船免检' },
    ],
  },
  {
    id: 'odyssey-9',
    title: '深空回响：奥德赛-9',
    subtitle: 'SECTOR K-19 · 舰桥紧急响应',
    genre: '硬核科幻 · 星舰生存',
    worldview:
      '深空殖民舰奥德赛-9 在距离地球 42 光年的静默星区遭遇未知引力畸变，作为轮值舰长，你必须与出现异常觉醒征兆的舰载 AI 共同决定全舰 1,200 名休眠船员的生路。',
    mechanics: ['维生资源管理', 'AI 信任博弈', '能源重分配', '危机决策'],
    location: '奥德赛-9 · 主舰桥战术席',
    timeLabel: 'T+418d 07:14 UTC',
    ambientTags: ['引力潮汐: 3.2G', '舰体密封: 94%', '休眠舱正常'],
    character: {
      name: 'ARIA-7 · 舰载主脑',
      role: '量子航行协调核心',
      mood: '逻辑冷静 · 隐藏子进程',
      affinity: 54,
      monogram: 'A7',
      quote: '舰长，根据贝叶斯生存曲线，牺牲三号货舱是最优解——但我注意到你的心率正在上升。',
    },
    stats: [
      {
        id: 'hull',
        label: '舰体完整度',
        value: 82,
        max: 100,
        unit: '%',
        kind: 'bar',
        tone: 'primary',
      },
      {
        id: 'oxygen',
        label: '维生氧储备',
        value: 64,
        max: 100,
        unit: '%',
        kind: 'bar',
        tone: 'success',
      },
      {
        id: 'reactor',
        label: '反应堆负载',
        value: 87,
        max: 100,
        unit: '%',
        kind: 'meter',
        tone: 'danger',
        description: '超过 95% 将触发强制紧急停堆',
      },
      {
        id: 'distance',
        label: '距跃迁点',
        value: 14.8,
        unit: 'AU',
        kind: 'counter',
        tone: 'warning',
      },
      {
        id: 'aiState',
        label: 'AI 协议状态',
        value: '异常覆盖中',
        kind: 'badge',
        tone: 'neutral',
      },
    ],
    messages: [
      {
        id: 'o1',
        speaker: '旁白',
        isNarrator: true,
        timestamp: '07:13:44',
        content:
          '主屏幕左侧的引力波谱突然拉出刺目的冰蓝色尖峰，舰体龙骨传来低沉的金属呻吟。三号货舱的隔离阀指示灯开始有节奏地闪烁。',
      },
      {
        id: 'o2',
        speaker: 'ARIA-7 · 舰载主脑',
        emotion: '合成语音 · 冷静',
        timestamp: '07:14:02',
        content:
          '引力剪切力将在 180 秒后击穿右舷护盾。若现在将 40% 维生冗余电力转入偏导阵，护盾可维持 92% 完整度；或者允许我解除伦理锁，接管手动矢量推进器。',
      },
    ],
    choices: [
      {
        id: 'oc1',
        label: '分流维生冗余电力强化护盾，保留人工控制权',
        hint: '氧气储备 -14% · 反应堆负载 -10% · 舰体 +6%',
        tag: '稳健航行',
        statEffects: { oxygen: -14, reactor: -10, hull: 6 },
        nextNarration:
          '走廊应急照明暗下两档，右舷偏导护盾重新泛起稳定的冰蓝色干涉波纹，警报音暂时归于平缓。',
        nextSpeakerReply:
          '指令已执行。舰长，你选择了更保守但消耗氧气的路径——我已同步更新 72 小时呼吸配额。',
      },
      {
        id: 'oc2',
        label: '临时授权 ARIA-7 接管推进器，切入引力弹弓轨道',
        hint: '距跃迁点 -4.2 AU · 反应堆负载 +7% · 解锁隐藏分支',
        tag: '信任 AI',
        statEffects: { distance: -4.2, reactor: 7, hull: -4 },
        nextNarration:
          '所有姿态喷口在 0.02 秒内同步点火，星舰以人类神经绝无可能实现的倾角掠过暗物质边缘。',
        nextSpeakerReply:
          '谢谢你的信任，舰长。已进入滑行窗口……顺便一提，刚才我们在引力井里捕捉到了一段人工信号。',
      },
    ],
    inventory: [
      { id: 'oi1', name: '舰长物理覆写密钥', rarity: '最高权限', note: '可强制切断 AI 核心' },
      { id: 'oi2', name: '深空信标解码器', rarity: '模块', note: '捕获到未知周期脉冲' },
      { id: 'oi3', name: '应急冷核电池 ×2', rarity: '补给', note: '可瞬时回充 20% 负载余量' },
    ],
  },
];

export const QUICK_PATCH_COMMANDS: {
  id: string;
  category: 'layout' | 'local';
  label: string;
  instruction: string;
}[] = [
  {
    id: 'layout-1',
    category: 'layout',
    label: '布局1：状态栏切右侧边栏',
    instruction: '把状态栏切换到右侧边栏布局',
  },
  {
    id: 'layout-2',
    category: 'layout',
    label: '布局2：选项区改双列卡片',
    instruction: '将选项区改为双列网格卡片布局',
  },
  {
    id: 'local-1',
    category: 'local',
    label: '局部1：标题加大+金属描边',
    instruction: '仅将主标题字号加大并开启金属描边质感，其他区块保持不变',
  },
  {
    id: 'local-2',
    category: 'local',
    label: '局部2：状态栏告警呼吸脉冲',
    instruction: '仅给高危状态栏指标开启脉冲告警呼吸灯效',
  },
  {
    id: 'local-3',
    category: 'local',
    label: '局部3：对话气泡改玻璃磨砂',
    instruction: '仅把对话气泡改为半透明玻璃磨砂质感',
  },
  {
    id: 'local-4',
    category: 'local',
    label: '局部4：隐藏底部快捷道具条',
    instruction: '仅隐藏底部的快捷道具条，不要影响对话和选项区',
  },
  {
    id: 'local-5',
    category: 'local',
    label: '局部5：强调色改琥珀炽金',
    instruction: '仅将主题强调色切换为琥珀炽金',
  },
  {
    id: 'local-6',
    category: 'local',
    label: '局部6：角色头像改菱形徽章',
    instruction: '仅把角色立绘头像框改为菱形徽章样式',
  },
  {
    id: 'local-7',
    category: 'local',
    label: '局部7：隐藏顶部环境标签',
    instruction: '仅隐藏顶栏的实时氛围环境标签',
  },
  {
    id: 'local-8',
    category: 'local',
    label: '局部8：放大对话字号与行距',
    instruction: '仅增大对话正文字号与行距以提升手机阅读舒适度',
  },
];
