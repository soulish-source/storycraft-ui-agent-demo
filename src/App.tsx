import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Columns2,
  Cpu,
  History,
  Layers,
  Monitor,
  Redo2,
  RotateCcw,
  Send,
  Settings2,
  Sliders,
  Smartphone,
  Sparkles,
  Undo2,
  Wand2,
  Zap,
} from 'lucide-react';
import { PRESET_STORIES, QUICK_PATCH_COMMANDS } from './data/presets';
import {
  cloneBlueprint,
  computeFingerprints,
  exportStandaloneHtml,
  generateThemeDirections,
  parseStoryJson,
  runSurgicalPatch,
} from './engine/agentEngine';
import { PlayableStage } from './components/PlayableStage';
import {
  LLMConfig,
  PatchRecord,
  SectionKey,
  StoryChoice,
  StoryMessage,
  StorySpec,
  StoryStat,
  ThemeDirection,
  UIBlueprint,
} from './types';

const SCOPE_LABELS: Record<string, string> = {
  sceneHeader: 'sceneHeader 顶栏',
  statusBar: 'statusBar 状态栏',
  characterBanner: 'characterBanner 角色',
  dialogueStream: 'dialogueStream 对话',
  choiceDeck: 'choiceDeck 选项',
  quickInventory: 'quickInventory 道具',
  layout: 'layout 布局',
  theme: 'theme 配色令牌',
};

export function App() {
  const initialStory = PRESET_STORIES[0];
  const initialDirections = useMemo(() => generateThemeDirections(initialStory), []);

  const [rawJson, setRawJson] = useState<string>(() => JSON.stringify(initialStory, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [story, setStory] = useState<StorySpec>(initialStory);
  const [directions, setDirections] = useState<ThemeDirection[]>(initialDirections);
  const [activeDirectionId, setActiveDirectionId] = useState<string>(initialDirections[0].id);

  const [blueprint, setBlueprint] = useState<UIBlueprint>(() =>
    cloneBlueprint(initialDirections[0].blueprint)
  );
  const [previousThemeBp, setPreviousThemeBp] = useState<UIBlueprint | null>(
    cloneBlueprint(initialDirections[1].blueprint)
  );

  // Runtime playable states
  const [stats, setStats] = useState<StoryStat[]>(() =>
    JSON.parse(JSON.stringify(initialStory.stats))
  );
  const [messages, setMessages] = useState<StoryMessage[]>(() =>
    JSON.parse(JSON.stringify(initialStory.messages))
  );
  const [recentDeltas, setRecentDeltas] = useState<Record<string, number>>({});

  // Surgical patch history & undo/redo
  const [patchHistory, setPatchHistory] = useState<PatchRecord[]>([]);
  const [redoStack, setRedoStack] = useState<PatchRecord[]>([]);
  const [highlightedScope, setHighlightedScope] = useState<
    SectionKey | 'layout' | 'theme' | null
  >(null);
  const [chatInput, setChatInput] = useState('');
  const [isPatching, setIsPatching] = useState(false);

  // Evaluator tools
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showStressPanel, setShowStressPanel] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showLLMModal, setShowLLMModal] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const [llmConfig, setLlmConfig] = useState<LLMConfig>({
    enabled: false,
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini',
  });

  const currentFingerprints = useMemo(() => computeFingerprints(blueprint), [blueprint]);
  const latestPatch = patchHistory.length > 0 ? patchHistory[patchHistory.length - 1] : null;

  const loadStorySpec = (nextStory: StorySpec, updateEditor = true) => {
    const nextDirs = generateThemeDirections(nextStory);
    setStory(nextStory);
    if (updateEditor) {
      setRawJson(JSON.stringify(nextStory, null, 2));
    }
    setJsonError(null);
    setDirections(nextDirs);
    setActiveDirectionId(nextDirs[0].id);
    setBlueprint(cloneBlueprint(nextDirs[0].blueprint));
    setPreviousThemeBp(nextDirs[1] ? cloneBlueprint(nextDirs[1].blueprint) : null);
    setStats(JSON.parse(JSON.stringify(nextStory.stats)));
    setMessages(JSON.parse(JSON.stringify(nextStory.messages)));
    setRecentDeltas({});
    setPatchHistory([]);
    setRedoStack([]);
    setHighlightedScope(null);
  };

  const handleAnalyzeJson = () => {
    const { story: parsed, error } = parseStoryJson(rawJson);
    if (error || !parsed) {
      setJsonError(error || 'JSON 校验失败');
      return;
    }
    loadStorySpec(parsed, false);
  };

  const handleSelectDirection = (dir: ThemeDirection) => {
    if (dir.id === activeDirectionId) return;
    setPreviousThemeBp(cloneBlueprint(blueprint));
    setActiveDirectionId(dir.id);
    setBlueprint(cloneBlueprint(dir.blueprint));
    setPatchHistory([]);
    setRedoStack([]);
    setHighlightedScope('theme');
    setTimeout(() => setHighlightedScope(null), 1300);
  };

  const executeInstruction = async (instruction: string) => {
    const trimmed = instruction.trim();
    if (!trimmed || isPatching) return;
    setIsPatching(true);
    try {
      const record = await runSurgicalPatch(
        blueprint,
        trimmed,
        patchHistory.length + 1,
        llmConfig
      );
      setBlueprint(cloneBlueprint(record.blueprintAfter));
      setPatchHistory((prev) => [...prev, record]);
      setRedoStack([]);
      setHighlightedScope(record.targetScope);
      setChatInput('');
      setTimeout(() => setHighlightedScope(null), 1500);
    } finally {
      setIsPatching(false);
    }
  };

  const handleUndo = () => {
    if (patchHistory.length === 0) return;
    const last = patchHistory[patchHistory.length - 1];
    setBlueprint(cloneBlueprint(last.blueprintBefore));
    setPatchHistory((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [last, ...prev]);
    setHighlightedScope(last.targetScope);
    setTimeout(() => setHighlightedScope(null), 1200);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const [nextRec, ...rest] = redoStack;
    setBlueprint(cloneBlueprint(nextRec.blueprintAfter));
    setPatchHistory((prev) => [...prev, nextRec]);
    setRedoStack(rest);
    setHighlightedScope(nextRec.targetScope);
    setTimeout(() => setHighlightedScope(null), 1200);
  };

  const handleRestoreCheckpoint = (idx: number) => {
    const target = patchHistory[idx];
    if (!target) return;
    setBlueprint(cloneBlueprint(target.blueprintBefore));
    const removed = patchHistory.slice(idx);
    setPatchHistory(patchHistory.slice(0, idx));
    setRedoStack([...removed, ...redoStack]);
  };

  const handleSelectChoice = (choice: StoryChoice) => {
    const deltas: Record<string, number> = {};
    if (choice.statEffects) {
      setStats((prev) =>
        prev.map((s) => {
          const d = choice.statEffects?.[s.id];
          if (d === undefined || typeof s.value !== 'number') return s;
          deltas[s.id] = d;
          let updated = Number((s.value + d).toFixed(1));
          if (s.max !== undefined) {
            updated = Math.max(0, Math.min(s.max, updated));
          } else {
            updated = Math.max(0, updated);
          }
          return { ...s, value: updated };
        })
      );
    }
    setRecentDeltas(deltas);
    const nowTime = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        speaker: '你（选择执行）',
        isProtagonist: true,
        timestamp: nowTime,
        content: choice.label,
      },
      {
        id: `n-${Date.now() + 1}`,
        speaker: '旁白',
        isNarrator: true,
        timestamp: nowTime,
        content: choice.nextNarration,
      },
      {
        id: `r-${Date.now() + 2}`,
        speaker: story.character.name,
        emotion: '剧情响应',
        timestamp: nowTime,
        content: choice.nextSpeakerReply,
      },
    ]);
  };

  const handleInjectStressData = () => {
    setStats((prev) => [
      ...prev.map((s, idx) => {
        if (idx === 0) {
          return {
            ...s,
            label: '极长状态栏字段名溢出防破版压力测试指标_ALPHA_01',
            value: typeof s.value === 'number' ? 99 : '超长动态文本状态·防破版验证中',
            description:
              '自动截断与弹性折行测试：在 390×844 手机屏和桌面双栏下均保持卡片等高且不撑破外层容器。',
          };
        }
        if (s.kind === 'counter') {
          return { ...s, value: 987654321 };
        }
        if (s.tone === 'danger' && typeof s.value === 'number') {
          return { ...s, value: 96 };
        }
        return s;
      }),
      {
        id: `stress-extra-${Date.now()}`,
        label: '动态新增临时增益状态',
        value: '极度亢奋 · 剩余 3 回合',
        kind: 'badge',
        tone: 'warning',
        description: '模拟剧情中临时挂载的新状态字段',
      },
    ]);
    setHighlightedScope('statusBar');
    setTimeout(() => setHighlightedScope(null), 1300);
  };

  const handleResetStats = () => {
    setStats(JSON.parse(JSON.stringify(story.stats)));
    setMessages(JSON.parse(JSON.stringify(story.messages)));
    setRecentDeltas({});
  };

  const exportedHtml = useMemo(
    () => exportStandaloneHtml(story, blueprint),
    [story, blueprint]
  );

  return (
    <div className="studio-root">
      {/* TOP BAR */}
      <header className="studio-topbar">
        <div className="studio-brand">
          <div className="studio-logo">
            <Wand2 size={18} />
          </div>
          <div>
            <h1>StoryCraft UI Agent · 作品美化引擎 Demo</h1>
            <p>
              JSON 设定解析 → 多主题高精度生成 → AST 区块隔离局部修改 → 390×844 移动端验收
            </p>
          </div>
        </div>

        <div className="studio-toolbar">
          <button
            type="button"
            className={`btn ${viewport === 'desktop' ? 'active' : ''}`}
            onClick={() => {
              setViewport('desktop');
              setCompareMode(false);
            }}
          >
            <Monitor size={14} /> 桌面端
          </button>
          <button
            type="button"
            className={`btn ${viewport === 'mobile' ? 'active' : ''}`}
            onClick={() => {
              setViewport('mobile');
              setCompareMode(false);
            }}
          >
            <Smartphone size={14} /> 390×844 手机端
          </button>
          <button
            type="button"
            className={`btn ${compareMode ? 'active' : ''}`}
            onClick={() => {
              setCompareMode((v) => !v);
              setViewport('desktop');
            }}
          >
            <Columns2 size={14} /> 主题并排对比
          </button>
          <button
            type="button"
            className={`btn btn-warn ${showStressPanel ? 'active' : ''}`}
            onClick={() => setShowStressPanel((v) => !v)}
          >
            <Sliders size={14} /> 状态栏压测
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleUndo}
            disabled={patchHistory.length === 0}
            title="撤回最近一次修改"
          >
            <Undo2 size={14} /> 撤回 ({patchHistory.length})
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            title="重做"
          >
            <Redo2 size={14} /> 重做
          </button>
          <button
            type="button"
            className={`btn ${llmConfig.enabled ? 'active' : ''}`}
            onClick={() => setShowLLMModal(true)}
          >
            <Cpu size={14} /> {llmConfig.enabled ? 'LLM 补丁模式' : 'AST 零Key引擎'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowExportModal(true)}
          >
            <Code2 size={14} /> 导出前端卡 HTML
          </button>
        </div>
      </header>

      {/* WORKSPACE */}
      <main className="studio-workspace">
        {/* LEFT STUDIO SIDEBAR */}
        <aside className="studio-sidebar">
          {/* 1. STORY JSON INPUT */}
          <section className="panel-card">
            <div className="panel-header">
              <div className="panel-title">
                <Layers size={14} /> 1. 输入作品 JSON 设定（支持任意新题材）
              </div>
              <span className="panel-badge">STEP 1 &amp; 9</span>
            </div>

            <div className="preset-grid">
              {PRESET_STORIES.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-btn ${story.id === preset.id ? 'active' : ''}`}
                  onClick={() => loadStorySpec(preset)}
                >
                  <strong>{preset.title}</strong>
                  <span>{preset.genre}</span>
                </button>
              ))}
            </div>

            <textarea
              className="json-editor"
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
              spellCheck={false}
              aria-label="作品设定 JSON"
            />
            {jsonError && <div className="error-banner">{jsonError}</div>}
            <button type="button" className="btn btn-primary" onClick={handleAnalyzeJson}>
              <Sparkles size={14} /> Agent 解析设定并生成 3 套主题方向
            </button>
          </section>

          {/* 2. THEME DIRECTION SELECTOR */}
          <section className="panel-card">
            <div className="panel-header">
              <div className="panel-title">
                <Sparkles size={14} /> 2. 选择主题方向 / 切换重生成
              </div>
              <span className="panel-badge">STEP 2 &amp; 3</span>
            </div>

            <div className="direction-list">
              {directions.map((dir) => (
                <button
                  key={dir.id}
                  type="button"
                  className={`direction-card ${activeDirectionId === dir.id ? 'active' : ''}`}
                  onClick={() => handleSelectDirection(dir)}
                >
                  <div className="direction-top">
                    <strong>{dir.title}</strong>
                    <span className="direction-score">契合度 {dir.fitScore}%</span>
                  </div>
                  <p className="direction-notes">{dir.designNotes}</p>
                  <div className="palette-dots">
                    {dir.palettePreview.map((hex, i) => (
                      <span
                        key={i}
                        className="palette-dot"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 3. MULTI-TURN SURGICAL PATCH CHAT */}
          <section className="panel-card">
            <div className="panel-header">
              <div className="panel-title">
                <Zap size={14} /> 3. 多轮对话 · 区块隔离局部修改
              </div>
              <span className="panel-badge">STEP 5–7</span>
            </div>

            <div className="quick-chips">
              {QUICK_PATCH_COMMANDS.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  className={`chip-btn ${cmd.category === 'layout' ? 'is-layout' : ''}`}
                  onClick={() => executeInstruction(cmd.instruction)}
                  disabled={isPatching}
                >
                  {cmd.label}
                </button>
              ))}
            </div>

            <form
              className="chat-form"
              onSubmit={(e) => {
                e.preventDefault();
                executeInstruction(chatInput);
              }}
            >
              <input
                className="chat-input"
                placeholder="输入局部修改指令，例如：仅把强调色改为绯红 / 状态栏切右侧"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isPatching || !chatInput.trim()}
              >
                <Send size={13} />
              </button>
            </form>

            {/* SECTION FINGERPRINT INTEGRITY PROOF */}
            <div className="audit-box">
              <div className="audit-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <CheckCircle2 size={13} /> 区块哈希防误伤审计
                </span>
                <span>
                  {latestPatch
                    ? `仅变更 ${latestPatch.changedScopes.length}/${latestPatch.totalScopes} 区块`
                    : '8/8 区块基线已锁定'}
                </span>
              </div>
              <div className="audit-grid">
                {(Object.keys(currentFingerprints) as (keyof typeof currentFingerprints)[]).map(
                  (k) => {
                    const isChanged = latestPatch?.changedScopes.includes(k);
                    return (
                      <div
                        key={k}
                        className={`audit-row ${isChanged ? 'changed' : 'unchanged'}`}
                      >
                        <span>{k}</span>
                        <span>
                          {isChanged ? 'PATCHED' : `#${currentFingerprints[k].slice(0, 5)}`}
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </section>

          {/* 4. VERSION HISTORY & CHECKPOINT ROLLBACK */}
          <section className="panel-card">
            <div className="panel-header">
              <div className="panel-title">
                <History size={14} /> 4. 修改历史栈（支持任意步撤回）
              </div>
              <span className="panel-badge">{patchHistory.length} 步</span>
            </div>

            {patchHistory.length === 0 ? (
              <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                点击上方任意「布局调整」或「局部修改」快捷指令，即可实时记录 Patch 快照并验证其余区块零变化。
              </div>
            ) : (
              <div className="history-list">
                {[...patchHistory].reverse().map((rec) => {
                  const origIdx = patchHistory.findIndex((p) => p.id === rec.id);
                  return (
                    <div key={rec.id} className="history-item">
                      <div className="history-top">
                        <strong>
                          #{rec.stepNo} {SCOPE_LABELS[rec.targetScope] || rec.targetScope}
                        </strong>
                        <span className="history-scope">{rec.timestamp}</span>
                      </div>
                      <p className="history-summary">{rec.summary}</p>
                      <div className="history-actions">
                        <span>
                          未受影响区块：{rec.unchangedCount}/{rec.totalScopes}
                        </span>
                        <button
                          type="button"
                          className="mini-link"
                          onClick={() => handleRestoreCheckpoint(origIdx)}
                        >
                          撤回到此步之前
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </aside>

        {/* RIGHT STAGE */}
        <section className="studio-stage-area">
          {showStressPanel && (
            <div className="stress-drawer">
              <div className="panel-header">
                <div className="panel-title">
                  <Sliders size={14} /> 验收第 4 步：动态状态栏数据变更与极端防破版压测
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-warn"
                    onClick={handleInjectStressData}
                  >
                    一键注入极端超长文本 + 999999999 数值
                  </button>
                  <button type="button" className="btn" onClick={handleResetStats}>
                    <RotateCcw size={12} /> 恢复初始状态
                  </button>
                </div>
              </div>
              <div className="stress-controls">
                {stats.slice(0, 5).map((st) => (
                  <label key={st.id} className="stress-field">
                    <span>
                      {st.label}（{st.value}
                      {st.unit || ''}）
                    </span>
                    {typeof st.value === 'number' && st.max ? (
                      <input
                        type="range"
                        min={0}
                        max={st.max}
                        value={st.value}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setStats((prev) =>
                            prev.map((item) => (item.id === st.id ? { ...item, value: v } : item))
                          );
                        }}
                      />
                    ) : (
                      <input
                        type="text"
                        value={String(st.value)}
                        onChange={(e) => {
                          const v = e.target.value;
                          setStats((prev) =>
                            prev.map((item) =>
                              item.id === st.id
                                ? {
                                    ...item,
                                    value:
                                      typeof item.value === 'number' && !Number.isNaN(Number(v)) && v !== ''
                                        ? Number(v)
                                        : v,
                                  }
                                : item
                            )
                          );
                        }}
                      />
                    )}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="stage-container">
            {compareMode && previousThemeBp ? (
              <div className="compare-grid">
                <div className="compare-col">
                  <div className="compare-label">
                    <span>当前主主题：{blueprint.theme.name}</span>
                    <span>布局：{blueprint.layout.statusPosition}</span>
                  </div>
                  <PlayableStage
                    story={story}
                    blueprint={blueprint}
                    stats={stats}
                    messages={messages}
                    viewport="desktop"
                    highlightedScope={highlightedScope}
                    onSelectChoice={handleSelectChoice}
                    recentDeltas={recentDeltas}
                    compactPreview
                  />
                </div>
                <div className="compare-col">
                  <div className="compare-label">
                    <span>对照备选主题：{previousThemeBp.theme.name}</span>
                    <span>布局：{previousThemeBp.layout.statusPosition}</span>
                  </div>
                  <PlayableStage
                    story={story}
                    blueprint={previousThemeBp}
                    stats={stats}
                    messages={messages}
                    viewport="desktop"
                    highlightedScope={null}
                    onSelectChoice={handleSelectChoice}
                    recentDeltas={recentDeltas}
                    compactPreview
                  />
                </div>
              </div>
            ) : viewport === 'mobile' ? (
              <div className="mobile-bezel" aria-label="390x844 手机端预览视口">
                <div className="mobile-notch">
                  <span>09:41</span>
                  <span>iPhone 390 × 844 实机视口</span>
                  <span>5G · 98%</span>
                </div>
                <div className="mobile-screen-scroll">
                  <PlayableStage
                    story={story}
                    blueprint={blueprint}
                    stats={stats}
                    messages={messages}
                    viewport="mobile"
                    highlightedScope={highlightedScope}
                    onSelectChoice={handleSelectChoice}
                    recentDeltas={recentDeltas}
                  />
                </div>
              </div>
            ) : (
              <PlayableStage
                story={story}
                blueprint={blueprint}
                stats={stats}
                messages={messages}
                viewport="desktop"
                highlightedScope={highlightedScope}
                onSelectChoice={handleSelectChoice}
                recentDeltas={recentDeltas}
              />
            )}
          </div>
        </section>
      </main>

      {/* EXPORT MODAL */}
      {showExportModal && (
        <div className="modal-backdrop" onClick={() => setShowExportModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div className="panel-title">
                <Code2 size={15} /> 导出独立 HTML / CSS 前端卡代码（兼容 SillyTavern 正则渲染）
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  navigator.clipboard?.writeText(exportedHtml);
                  setCopiedHtml(true);
                  setTimeout(() => setCopiedHtml(false), 1800);
                }}
              >
                {copiedHtml ? '已复制代码' : '复制 HTML'}
              </button>
            </div>
            <pre className="modal-code">{exportedHtml}</pre>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setShowExportModal(false)}>
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LLM ENGINE CONFIG MODAL */}
      {showLLMModal && (
        <div className="modal-backdrop" onClick={() => setShowLLMModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div className="panel-title">
                <Settings2 size={15} /> Agent 局部补丁引擎配置
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', lineHeight: 1.6 }}>
              默认采用「AST 确定性局部补丁引擎」，零 API Key 即可稳定完成全部 9 步验收。若需演示真实大模型
              Tool Calling / JSON Schema 约束输出，可填入任意 OpenAI 兼容接口（如 DeepSeek / OpenAI），
              系统依然会通过服务端/客户端 Scope 白名单硬隔离，确保模型绝不会重写未选中的区块。
            </p>
            <label className="stress-field">
              <span>启用真实 LLM API 驱动局部修改</span>
              <input
                type="checkbox"
                checked={llmConfig.enabled}
                onChange={(e) => setLlmConfig((c) => ({ ...c, enabled: e.target.checked }))}
                style={{ width: 16, height: 16 }}
              />
            </label>
            <label className="stress-field">
              <span>Base URL（OpenAI Compatible）</span>
              <input
                type="text"
                value={llmConfig.baseUrl}
                onChange={(e) => setLlmConfig((c) => ({ ...c, baseUrl: e.target.value }))}
              />
            </label>
            <label className="stress-field">
              <span>Model 名称</span>
              <input
                type="text"
                value={llmConfig.model}
                onChange={(e) => setLlmConfig((c) => ({ ...c, model: e.target.value }))}
              />
            </label>
            <label className="stress-field">
              <span>API Key（仅保存在当前浏览器内存，不落盘）</span>
              <input
                type="text"
                placeholder="sk-..."
                value={llmConfig.apiKey}
                onChange={(e) => setLlmConfig((c) => ({ ...c, apiKey: e.target.value }))}
              />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowLLMModal(false)}
              >
                保存配置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
