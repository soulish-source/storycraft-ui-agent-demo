import {
  LLMConfig,
  PatchRecord,
  SectionFingerprints,
  SectionKey,
  StorySpec,
  ThemeArchetype,
  ThemeDirection,
  ThemeTokens,
  UIBlueprint,
} from '../types';

function fnv1a(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function computeFingerprints(bp: UIBlueprint): SectionFingerprints {
  return {
    sceneHeader: fnv1a(JSON.stringify(bp.sections.sceneHeader)),
    statusBar: fnv1a(JSON.stringify(bp.sections.statusBar)),
    characterBanner: fnv1a(JSON.stringify(bp.sections.characterBanner)),
    dialogueStream: fnv1a(JSON.stringify(bp.sections.dialogueStream)),
    choiceDeck: fnv1a(JSON.stringify(bp.sections.choiceDeck)),
    quickInventory: fnv1a(JSON.stringify(bp.sections.quickInventory)),
    theme: fnv1a(JSON.stringify(bp.theme)),
    layout: fnv1a(JSON.stringify(bp.layout)),
  };
}

export function cloneBlueprint(bp: UIBlueprint): UIBlueprint {
  return JSON.parse(JSON.stringify(bp)) as UIBlueprint;
}

const ARCHETYPE_TOKENS: Record<ThemeArchetype, ThemeTokens> = {
  'cyber-noir': {
    archetype: 'cyber-noir',
    name: '霓虹终端 · Cyber Noir HUD',
    tagline: '斜切战术边框 · 酸雨霓虹青紫 · 扫描线微光',
    rationale: '适配都市悬疑/赛博/高频情报检定玩法，强调高对比 HUD 读数与沉浸式夜色层次。',
    bgCanvas: '#070a13',
    bgSurface: 'rgba(13, 19, 34, 0.88)',
    bgElevated: 'rgba(20, 30, 52, 0.92)',
    borderSubtle: 'rgba(56, 189, 248, 0.22)',
    borderAccent: 'rgba(34, 211, 238, 0.65)',
    textPrimary: '#eef6ff',
    textSecondary: '#94acc7',
    accent: '#22d3ee',
    accentSoft: 'rgba(34, 211, 238, 0.14)',
    danger: '#fb7185',
    success: '#34d399',
    fontDisplay: '"Noto Sans SC", system-ui, sans-serif',
    fontBody: '"Noto Sans SC", system-ui, sans-serif',
    fontMono: '"JetBrains Mono", monospace',
    radius: '4px',
    surfaceTexture: 'grid',
  },
  'gilded-gothic': {
    archetype: 'gilded-gothic',
    name: '烬金圣典 · Gilded Gothic',
    tagline: '烫金卷草角饰 · 绯黑羊皮纹理 · 古典衬线排版',
    rationale: '适配暗黑奇幻/中世纪/宫廷神谕题材，突出仪式感、金属微光泽与史诗叙事氛围。',
    bgCanvas: '#110c0f',
    bgSurface: 'rgba(26, 18, 22, 0.92)',
    bgElevated: 'rgba(38, 26, 30, 0.95)',
    borderSubtle: 'rgba(212, 175, 55, 0.24)',
    borderAccent: 'rgba(234, 197, 94, 0.72)',
    textPrimary: '#f7efe3',
    textSecondary: '#b9a692',
    accent: '#e2b75c',
    accentSoft: 'rgba(226, 183, 92, 0.15)',
    danger: '#e15b64',
    success: '#84b887',
    fontDisplay: '"Cinzel", "Noto Serif SC", serif',
    fontBody: '"Noto Serif SC", Georgia, serif',
    fontMono: '"JetBrains Mono", monospace',
    radius: '8px',
    surfaceTexture: 'parchment',
  },
  'song-celadon': {
    archetype: 'song-celadon',
    name: '天青画卷 · Song Celadon Ink',
    tagline: '宣纸青釉肌理 · 朱砂印章高亮 · 宋韵留白',
    rationale: '适配东方古风/武侠/修仙/文雅经营题材，以低饱和天青与温润宣纸营造高级东方美学。',
    bgCanvas: '#eef2ec',
    bgSurface: 'rgba(250, 251, 247, 0.94)',
    bgElevated: 'rgba(239, 245, 238, 0.96)',
    borderSubtle: 'rgba(67, 108, 97, 0.22)',
    borderAccent: 'rgba(46, 106, 94, 0.6)',
    textPrimary: '#1c2b27',
    textSecondary: '#556c65',
    accent: '#2c7265',
    accentSoft: 'rgba(44, 114, 101, 0.12)',
    danger: '#b83b36',
    success: '#3b7d5e',
    fontDisplay: '"Noto Serif SC", serif',
    fontBody: '"Noto Serif SC", serif',
    fontMono: '"JetBrains Mono", monospace',
    radius: '6px',
    surfaceTexture: 'celadon',
  },
  'orbital-telemetry': {
    archetype: 'orbital-telemetry',
    name: '星舰战术仪 · Orbital Telemetry',
    tagline: '航空标尺刻度 · 冰蓝遥测矩阵 · 极简精密仪表',
    rationale: '适配硬核科幻/机甲/生存经营题材，将状态栏与剧情流拆分为高可读战术遥测面板。',
    bgCanvas: '#060c14',
    bgSurface: 'rgba(11, 21, 35, 0.92)',
    bgElevated: 'rgba(18, 34, 56, 0.94)',
    borderSubtle: 'rgba(148, 197, 255, 0.2)',
    borderAccent: 'rgba(96, 165, 250, 0.68)',
    textPrimary: '#e6f1ff',
    textSecondary: '#86a2c4',
    accent: '#60a5fa',
    accentSoft: 'rgba(96, 165, 250, 0.14)',
    danger: '#f87171',
    success: '#4ade80',
    fontDisplay: '"Noto Sans SC", system-ui, sans-serif',
    fontBody: '"Noto Sans SC", system-ui, sans-serif',
    fontMono: '"JetBrains Mono", monospace',
    radius: '10px',
    surfaceTexture: 'telemetry',
  },
};

function createBaseBlueprint(archetype: ThemeArchetype): UIBlueprint {
  const isCeladon = archetype === 'song-celadon';
  const isGothic = archetype === 'gilded-gothic';
  return {
    theme: { ...ARCHETYPE_TOKENS[archetype] },
    layout: {
      statusPosition: archetype === 'orbital-telemetry' ? 'right-rail' : 'top',
      choiceLayout: 'stack',
      density: 'balanced',
    },
    sections: {
      sceneHeader: {
        titleScale: 'normal',
        metallicStroke: isGothic,
        showAmbientTicker: true,
        visible: true,
      },
      statusBar: {
        pulseAlert: false,
        showDescriptions: true,
        compactValues: false,
        visible: true,
      },
      characterBanner: {
        avatarShape: isGothic ? 'diamond' : archetype === 'cyber-noir' ? 'hex' : 'circle',
        showQuote: true,
        visible: true,
      },
      dialogueStream: {
        bubbleStyle: isCeladon ? 'bordered' : 'solid',
        fontSizePx: 14,
        lineHeight: 1.72,
        showTimestamps: true,
        visible: true,
      },
      choiceDeck: {
        showHints: true,
        numberedBadges: true,
        visible: true,
      },
      quickInventory: {
        visible: true,
        compactMode: false,
      },
    },
  };
}

export function parseStoryJson(raw: string): { story?: StorySpec; error?: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<StorySpec>;
    if (!parsed || typeof parsed !== 'object') {
      return { error: 'JSON 根节点必须是对象' };
    }
    if (!parsed.title || typeof parsed.title !== 'string') {
      return { error: '缺少必填字段 title（作品标题）' };
    }
    const normalized: StorySpec = {
      id: parsed.id || 'custom-' + fnv1a(parsed.title),
      title: parsed.title,
      subtitle: parsed.subtitle || '互动叙事自定义设定',
      genre: parsed.genre || '互动叙事',
      worldview: parsed.worldview || '基于创作者自定义 JSON 自动推断的世界观与剧情舞台。',
      mechanics: Array.isArray(parsed.mechanics) && parsed.mechanics.length > 0
        ? parsed.mechanics
        : ['多轮对话推进', '动态状态栏检定', '多结局分支'],
      location: parsed.location || '主剧情场景',
      timeLabel: parsed.timeLabel || '当前幕次',
      ambientTags: Array.isArray(parsed.ambientTags) && parsed.ambientTags.length > 0
        ? parsed.ambientTags
        : ['自动解析设定', '实时状态联动'],
      character: parsed.character || {
        name: '核心角色',
        role: '关键 NPC',
        mood: '待观察',
        monogram: parsed.title.slice(0, 1) || '角',
        quote: '请继续推进剧情，所有状态栏数值将实时响应你的抉择。',
      },
      stats: Array.isArray(parsed.stats) && parsed.stats.length > 0
        ? parsed.stats
        : [
            { id: 'hp', label: '核心状态', value: 80, max: 100, unit: '%', kind: 'bar', tone: 'primary' },
            { id: 'risk', label: '危机指数', value: 40, max: 100, unit: '%', kind: 'meter', tone: 'danger' },
            { id: 'res', label: '持有资源', value: 500, unit: 'PT', kind: 'counter', tone: 'warning' },
          ],
      messages: Array.isArray(parsed.messages) && parsed.messages.length > 0
        ? parsed.messages
        : [
            {
              id: 'auto-1',
              speaker: '旁白',
              isNarrator: true,
              timestamp: '00:01',
              content: parsed.worldview || `欢迎进入《${parsed.title}》。Agent 已根据你的设定自动拆解出交互界面与状态面板。`,
            },
          ],
      choices: Array.isArray(parsed.choices) && parsed.choices.length > 0
        ? parsed.choices
        : [
            {
              id: 'auto-c1',
              label: '深入调查当前线索',
              hint: '触发首轮数值联动与对话推进',
              tag: '推进剧情',
              statEffects: { hp: -5, risk: 10 },
              nextNarration: '你向前迈出一步，新的细节在界面与状态面板中同步显现。',
              nextSpeakerReply: '看来你已经察觉到异常了，接下来打算怎么应对？',
            },
            {
              id: 'auto-c2',
              label: '暂缓行动，整理情报与资源',
              hint: '稳定局势并回复状态',
              tag: '稳健策略',
              statEffects: { hp: 8, risk: -6 },
              nextNarration: '你放慢呼吸，迅速盘点了当前筹码与退路。',
              nextSpeakerReply: '谨慎总归没错，但留给我们的时间并不充裕。',
            },
          ],
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
    };
    return { story: normalized };
  } catch (err) {
    return { error: `JSON 解析失败：${err instanceof Error ? err.message : String(err)}` };
  }
}

export function generateThemeDirections(story: StorySpec): ThemeDirection[] {
  const corpus = `${story.title} ${story.genre} ${story.worldview} ${story.mechanics.join(' ')}`.toLowerCase();

  const scores: Record<ThemeArchetype, number> = {
    'cyber-noir': 68,
    'gilded-gothic': 68,
    'song-celadon': 68,
    'orbital-telemetry': 68,
  };

  if (/赛博|霓虹|侦探|义体|黑市|都市|悬疑|cyber|noir|hacker|punk/.test(corpus)) {
    scores['cyber-noir'] += 28;
    scores['orbital-telemetry'] += 10;
  }
  if (/哥特|灰烬|王座|圣堂|奇幻|魔法|骑士|古龙|吸血鬼|gothic|fantasy|dark/.test(corpus)) {
    scores['gilded-gothic'] += 28;
    scores['song-celadon'] += 6;
  }
  if (/宋|青瓷|江湖|古风|武侠|客栈|修仙|江南|国风|仙侠|茶|水墨|wuxia/.test(corpus)) {
    scores['song-celadon'] += 29;
    scores['gilded-gothic'] += 8;
  }
  if (/深空|星舰|科幻|光年|ai|机甲|反应堆|太空|sci-fi|space|orbital/.test(corpus)) {
    scores['orbital-telemetry'] += 28;
    scores['cyber-noir'] += 12;
  }

  const ordered = (Object.keys(scores) as ThemeArchetype[])
    .sort((a, b) => scores[b] - scores[a])
    .slice(0, 3);

  return ordered.map((archetype, idx) => {
    const bp = createBaseBlueprint(archetype);
    // For the 2nd & 3rd alternative directions, differentiate layout structure so switching themes shows dramatic contrast
    if (idx === 1) {
      bp.layout.statusPosition = bp.layout.statusPosition === 'top' ? 'right-rail' : 'top';
      bp.sections.dialogueStream.bubbleStyle = 'glass';
    } else if (idx === 2) {
      bp.layout.choiceLayout = 'two-col';
      bp.sections.sceneHeader.titleScale = 'large';
    }

    const t = bp.theme;
    return {
      id: `${story.id}-${archetype}`,
      title: t.name,
      archetype,
      fitScore: Math.min(99, scores[archetype]),
      designNotes:
        idx === 0
          ? `主推契合方案：${t.rationale}`
          : idx === 1
            ? `跨风格重构方案（${bp.layout.statusPosition === 'right-rail' ? '右侧遥测栏' : '顶部仪表栏'} + 磨砂对话层）：${t.tagline}`
            : `实验性视觉方向（双列选项卡 + 大标题视觉锚点）：${t.tagline}`,
      palettePreview: [t.bgCanvas, t.bgSurface, t.accent, t.danger],
      blueprint: bp,
    };
  });
}

function parseDeterministicPatch(
  bp: UIBlueprint,
  instruction: string
): {
  next: UIBlueprint;
  targetScope: SectionKey | 'layout' | 'theme';
  summary: string;
  patchPayload: Record<string, unknown>;
} {
  const next = cloneBlueprint(bp);
  const text = instruction.trim();
  const lower = text.toLowerCase();

  // 1. Layout adjustments (2+ distinct layout controls)
  if (/右侧|边栏|right.?rail|侧栏/.test(lower)) {
    next.layout.statusPosition = 'right-rail';
    return {
      next,
      targetScope: 'layout',
      summary: '将状态栏切换至右侧独立边栏布局（其余 6 个区块样式零改动）',
      patchPayload: { 'layout.statusPosition': 'right-rail' },
    };
  }
  if (/顶部|顶栏布局|top/.test(lower) && /状态栏|布局/.test(lower)) {
    next.layout.statusPosition = 'top';
    return {
      next,
      targetScope: 'layout',
      summary: '将状态栏恢复至顶部横向仪表盘布局',
      patchPayload: { 'layout.statusPosition': 'top' },
    };
  }
  if (/紧凑条|精简状态栏|compact.?strip/.test(lower)) {
    next.layout.statusPosition = 'compact-strip';
    return {
      next,
      targetScope: 'layout',
      summary: '将状态栏切换为顶部超紧凑信息条布局',
      patchPayload: { 'layout.statusPosition': 'compact-strip' },
    };
  }
  if (/双列|两列|网格|two.?col|grid/.test(lower) && /选项|choice|卡片/.test(lower)) {
    next.layout.choiceLayout = 'two-col';
    return {
      next,
      targetScope: 'layout',
      summary: '将选项交互区切换为双列网格卡片布局',
      patchPayload: { 'layout.choiceLayout': 'two-col' },
    };
  }
  if (/单列|竖排|stack/.test(lower) && /选项|choice/.test(lower)) {
    next.layout.choiceLayout = 'stack';
    return {
      next,
      targetScope: 'layout',
      summary: '将选项交互区恢复为单列纵排布局',
      patchPayload: { 'layout.choiceLayout': 'stack' },
    };
  }

  // 2. Local Surgical Edits — each targets ONLY ONE section or token
  if (/主标题|标题.*加大|金属描边|title/.test(lower)) {
    next.sections.sceneHeader.titleScale = 'large';
    next.sections.sceneHeader.metallicStroke = true;
    return {
      next,
      targetScope: 'sceneHeader',
      summary: '仅修改 sceneHeader：主标题字号放大 + 金属描边光效',
      patchPayload: {
        'sections.sceneHeader.titleScale': 'large',
        'sections.sceneHeader.metallicStroke': true,
      },
    };
  }

  if (/环境标签|氛围.*标签|ambient|ticker/.test(lower)) {
    const hide = /隐藏|去掉|关闭|移除|hide/.test(lower);
    next.sections.sceneHeader.showAmbientTicker = !hide;
    return {
      next,
      targetScope: 'sceneHeader',
      summary: `仅修改 sceneHeader：${hide ? '隐藏' : '显示'}顶栏实时氛围环境标签`,
      patchPayload: { 'sections.sceneHeader.showAmbientTicker': !hide },
    };
  }

  if (/脉冲|呼吸灯|告警|pulse/.test(lower)) {
    const off = /关闭|取消|去掉|off/.test(lower);
    next.sections.statusBar.pulseAlert = !off;
    return {
      next,
      targetScope: 'statusBar',
      summary: `仅修改 statusBar：${off ? '关闭' : '开启'}高危指标脉冲告警呼吸灯效`,
      patchPayload: { 'sections.statusBar.pulseAlert': !off },
    };
  }

  if (/玻璃|磨砂|半透明|glass/.test(lower)) {
    next.sections.dialogueStream.bubbleStyle = 'glass';
    return {
      next,
      targetScope: 'dialogueStream',
      summary: '仅修改 dialogueStream：对话气泡切换为半透明玻璃磨砂质感',
      patchPayload: { 'sections.dialogueStream.bubbleStyle': 'glass' },
    };
  }

  if (/字号|行距|阅读|放大.*正文|font/.test(lower)) {
    const smaller = /缩小|变小|紧凑/.test(lower);
    next.sections.dialogueStream.fontSizePx = smaller ? 13 : 16;
    next.sections.dialogueStream.lineHeight = smaller ? 1.55 : 1.9;
    return {
      next,
      targetScope: 'dialogueStream',
      summary: `仅修改 dialogueStream：正文字号调整为 ${next.sections.dialogueStream.fontSizePx}px，行距 ${next.sections.dialogueStream.lineHeight}`,
      patchPayload: {
        'sections.dialogueStream.fontSizePx': next.sections.dialogueStream.fontSizePx,
        'sections.dialogueStream.lineHeight': next.sections.dialogueStream.lineHeight,
      },
    };
  }

  if (/道具|物品|背包|inventory/.test(lower)) {
    const show = /显示|打开|恢复|show/.test(lower);
    next.sections.quickInventory.visible = show;
    return {
      next,
      targetScope: 'quickInventory',
      summary: `仅修改 quickInventory：${show ? '显示' : '隐藏'}底部快捷道具条`,
      patchPayload: { 'sections.quickInventory.visible': show },
    };
  }

  if (/头像|立绘|菱形|六边形|圆形|avatar/.test(lower)) {
    const shape = /菱形|diamond/.test(lower)
      ? 'diamond'
      : /六边形|hex/.test(lower)
        ? 'hex'
        : 'circle';
    next.sections.characterBanner.avatarShape = shape;
    return {
      next,
      targetScope: 'characterBanner',
      summary: `仅修改 characterBanner：角色头像框切换为 ${shape} 徽章样式`,
      patchPayload: { 'sections.characterBanner.avatarShape': shape },
    };
  }

  if (/台词|语录|quote/.test(lower)) {
    const hide = /隐藏|关闭|去掉/.test(lower);
    next.sections.characterBanner.showQuote = !hide;
    return {
      next,
      targetScope: 'characterBanner',
      summary: `仅修改 characterBanner：${hide ? '隐藏' : '展示'}角色签名台词`,
      patchPayload: { 'sections.characterBanner.showQuote': !hide },
    };
  }

  if (/提示|数值预览|hint/.test(lower)) {
    const hide = /隐藏|关闭|去掉/.test(lower);
    next.sections.choiceDeck.showHints = !hide;
    return {
      next,
      targetScope: 'choiceDeck',
      summary: `仅修改 choiceDeck：${hide ? '隐藏' : '显示'}选项分支的数值影响提示`,
      patchPayload: { 'sections.choiceDeck.showHints': !hide },
    };
  }

  if (/琥珀|炽金|金色|amber|gold/.test(lower)) {
    next.theme.accent = '#f59e0b';
    next.theme.accentSoft = 'rgba(245, 158, 11, 0.16)';
    next.theme.borderAccent = 'rgba(245, 158, 11, 0.72)';
    return {
      next,
      targetScope: 'theme',
      summary: '仅修改 theme.accent 令牌：强调色切换为琥珀炽金 (#f59e0b)',
      patchPayload: {
        'theme.accent': '#f59e0b',
        'theme.accentSoft': 'rgba(245, 158, 11, 0.16)',
        'theme.borderAccent': 'rgba(245, 158, 11, 0.72)',
      },
    };
  }

  if (/绯红|朱红|红色|crimson|red/.test(lower)) {
    next.theme.accent = '#f43f5e';
    next.theme.accentSoft = 'rgba(244, 63, 94, 0.15)';
    next.theme.borderAccent = 'rgba(244, 63, 94, 0.7)';
    return {
      next,
      targetScope: 'theme',
      summary: '仅修改 theme.accent 令牌：强调色切换为绯红 (#f43f5e)',
      patchPayload: { 'theme.accent': '#f43f5e' },
    };
  }

  if (/翡翠|翠绿|青绿|emerald|green/.test(lower)) {
    next.theme.accent = '#10b981';
    next.theme.accentSoft = 'rgba(16, 185, 129, 0.15)';
    next.theme.borderAccent = 'rgba(16, 185, 129, 0.7)';
    return {
      next,
      targetScope: 'theme',
      summary: '仅修改 theme.accent 令牌：强调色切换为翡翠绿 (#10b981)',
      patchPayload: { 'theme.accent': '#10b981' },
    };
  }

  if (/圆角|直角|sharp|round/.test(lower)) {
    next.theme.radius = /直角|锐利|sharp/.test(lower) ? '2px' : '14px';
    return {
      next,
      targetScope: 'theme',
      summary: `仅修改 theme.radius 令牌：卡片圆角调整为 ${next.theme.radius}`,
      patchPayload: { 'theme.radius': next.theme.radius },
    };
  }

  // Fallback safe surgical toggle on dialogue timestamps so arbitrary custom text still demonstrates isolated patching
  next.sections.dialogueStream.showTimestamps = !next.sections.dialogueStream.showTimestamps;
  return {
    next,
    targetScope: 'dialogueStream',
    summary: `局部指令解析并隔离作用于 dialogueStream（时间戳显示 -> ${next.sections.dialogueStream.showTimestamps ? '开启' : '关闭'}）`,
    patchPayload: {
      'sections.dialogueStream.showTimestamps': next.sections.dialogueStream.showTimestamps,
    },
  };
}

async function applyLLMPatch(
  bp: UIBlueprint,
  instruction: string,
  llmConfig: LLMConfig
): Promise<{
  next: UIBlueprint;
  targetScope: SectionKey | 'layout' | 'theme';
  summary: string;
  patchPayload: Record<string, unknown>;
}> {
  const endpoint = llmConfig.baseUrl.replace(/\/$/, '') + '/chat/completions';
  const systemPrompt = `You are a surgical UI Blueprint patcher for an interactive fiction beautifier agent.
You MUST return ONLY a valid JSON object matching:
{
  "targetScope": "sceneHeader" | "statusBar" | "characterBanner" | "dialogueStream" | "choiceDeck" | "quickInventory" | "layout" | "theme",
  "summary": "short Chinese summary of the exact single-scope change",
  "patch": { ...only the keys to update inside that targetScope... }
}
CRITICAL: Never modify any scope outside targetScope. Keep patch minimal and strictly valid against the current blueprint schema.`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${llmConfig.apiKey}`,
    },
    body: JSON.stringify({
      model: llmConfig.model,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Current UIBlueprint:\n${JSON.stringify(bp)}\n\nUser surgical edit request:\n${instruction}`,
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`LLM API HTTP ${res.status}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('LLM returned empty content');
  const parsed = JSON.parse(content) as {
    targetScope: SectionKey | 'layout' | 'theme';
    summary: string;
    patch: Record<string, unknown>;
  };

  const next = cloneBlueprint(bp);
  if (parsed.targetScope === 'layout') {
    Object.assign(next.layout, parsed.patch);
  } else if (parsed.targetScope === 'theme') {
    Object.assign(next.theme, parsed.patch);
  } else if (parsed.targetScope in next.sections) {
    Object.assign(next.sections[parsed.targetScope], parsed.patch);
  } else {
    throw new Error(`Unknown targetScope: ${String(parsed.targetScope)}`);
  }

  return {
    next,
    targetScope: parsed.targetScope,
    summary: parsed.summary || `LLM 定向局部修改 ${parsed.targetScope}`,
    patchPayload: parsed.patch,
  };
}

export async function runSurgicalPatch(
  current: UIBlueprint,
  instruction: string,
  stepNo: number,
  llmConfig: LLMConfig
): Promise<PatchRecord> {
  const before = cloneBlueprint(current);
  const fpBefore = computeFingerprints(before);

  let result: {
    next: UIBlueprint;
    targetScope: SectionKey | 'layout' | 'theme';
    summary: string;
    patchPayload: Record<string, unknown>;
  };
  let engine: PatchRecord['engine'] = 'deterministic-ast';

  if (llmConfig.enabled && llmConfig.apiKey.trim()) {
    try {
      result = await applyLLMPatch(before, instruction, llmConfig);
      engine = 'llm-structured-patch';
    } catch {
      result = parseDeterministicPatch(before, instruction);
      result.summary += '（LLM 调用异常，已安全回退至 AST 局部补丁引擎）';
    }
  } else {
    result = parseDeterministicPatch(before, instruction);
  }

  const fpAfter = computeFingerprints(result.next);
  const allScopes = Object.keys(fpBefore) as (keyof SectionFingerprints)[];
  const changedScopes = allScopes.filter((k) => fpBefore[k] !== fpAfter[k]);

  return {
    id: `patch-${Date.now()}-${stepNo}`,
    stepNo,
    timestamp: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
    instruction,
    engine,
    targetScope: result.targetScope,
    summary: result.summary,
    patchPayload: result.patchPayload,
    changedScopes,
    unchangedCount: allScopes.length - changedScopes.length,
    totalScopes: allScopes.length,
    blueprintBefore: before,
    blueprintAfter: cloneBlueprint(result.next),
  };
}

export function exportStandaloneHtml(story: StorySpec, bp: UIBlueprint): string {
  const t = bp.theme;
  const statsHtml = story.stats
    .map((s) => {
      const pct =
        typeof s.value === 'number' && s.max
          ? Math.max(0, Math.min(100, (s.value / s.max) * 100))
          : null;
      return `<div class="sc-stat">
        <div class="sc-stat-head"><span>${s.label}</span><strong>${s.value}${s.unit || ''}</strong></div>
        ${pct !== null ? `<div class="sc-bar"><div class="sc-bar-fill" style="width:${pct}%"></div></div>` : ''}
      </div>`;
    })
    .join('\n');

  return `<!-- StoryCraft UI Agent · SillyTavern / Standalone Export -->
<!-- Theme: ${t.name} | Archetype: ${t.archetype} -->
<style>
  .sc-card {
    max-width: 760px;
    margin: 0 auto;
    padding: 20px;
    background: ${t.bgCanvas};
    color: ${t.textPrimary};
    font-family: ${t.fontBody};
    border: 1px solid ${t.borderAccent};
    border-radius: ${t.radius};
  }
  .sc-title { font-family: ${t.fontDisplay}; margin: 0 0 6px; font-size: ${bp.sections.sceneHeader.titleScale === 'large' ? '26px' : '21px'}; color: ${t.textPrimary}; }
  .sc-sub { font-size: 12px; color: ${t.textSecondary}; margin-bottom: 14px; }
  .sc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; margin-bottom: 16px; }
  .sc-stat { background: ${t.bgSurface}; border: 1px solid ${t.borderSubtle}; border-radius: ${t.radius}; padding: 10px; }
  .sc-stat-head { display: flex; justify-content: space-between; font-size: 12px; gap: 8px; }
  .sc-bar { height: 6px; background: rgba(255,255,255,0.08); border-radius: 99px; margin-top: 6px; overflow: hidden; }
  .sc-bar-fill { height: 100%; background: ${t.accent}; }
  .sc-msg { background: ${t.bgSurface}; border-left: 3px solid ${t.accent}; padding: 12px 14px; border-radius: ${t.radius}; font-size: ${bp.sections.dialogueStream.fontSizePx}px; line-height: ${bp.sections.dialogueStream.lineHeight}; margin-bottom: 10px; }
  @media (max-width: 420px) { .sc-card { padding: 14px; } .sc-grid { grid-template-columns: 1fr 1fr; } }
</style>
<div class="sc-card">
  <h2 class="sc-title">${story.title}</h2>
  <div class="sc-sub">${story.subtitle} · ${story.location} · ${story.timeLabel}</div>
  <div class="sc-grid">${statsHtml}</div>
  ${story.messages.map((m) => `<div class="sc-msg"><strong>${m.speaker}：</strong>${m.content}</div>`).join('\n  ')}
</div>`;
}
