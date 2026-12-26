import React, { useState } from 'react';
import {
  Activity,
  Backpack,
  Compass,
  MapPin,
  MessageSquare,
  Sparkles,
  Clock,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react';
import {
  SectionKey,
  StoryChoice,
  StoryMessage,
  StorySpec,
  StoryStat,
  UIBlueprint,
} from '../types';

interface PlayableStageProps {
  story: StorySpec;
  blueprint: UIBlueprint;
  stats: StoryStat[];
  messages: StoryMessage[];
  viewport: 'desktop' | 'mobile';
  highlightedScope: SectionKey | 'layout' | 'theme' | null;
  onSelectChoice: (choice: StoryChoice) => void;
  recentDeltas: Record<string, number>;
  compactPreview?: boolean;
}

function GothicCorner({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  const rot =
    pos === 'tl' ? '0' : pos === 'tr' ? '90' : pos === 'br' ? '180' : '270';
  return (
    <svg
      className={`ornament-corner ornament-${pos}`}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      style={{ transform: `rotate(${rot}deg)` }}
      aria-hidden="true"
    >
      <path
        d="M2 22V6C2 3.79086 3.79086 2 6 2H22"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M6 16V8C6 6.89543 6.89543 6 8 6H16"
        stroke="currentColor"
        strokeWidth="0.9"
        opacity="0.65"
      />
      <circle cx="6" cy="6" r="2" fill="currentColor" />
    </svg>
  );
}

function CyberCorner({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  const rot =
    pos === 'tl' ? '0' : pos === 'tr' ? '90' : pos === 'br' ? '180' : '270';
  return (
    <svg
      className={`ornament-corner ornament-${pos}`}
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      style={{ transform: `rotate(${rot}deg)` }}
      aria-hidden="true"
    >
      <path d="M1 14V4L4 1H14" stroke="currentColor" strokeWidth="1.6" />
      <rect x="4" y="4" width="3" height="3" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export const PlayableStage: React.FC<PlayableStageProps> = ({
  story,
  blueprint,
  stats,
  messages,
  viewport,
  highlightedScope,
  onSelectChoice,
  recentDeltas,
  compactPreview = false,
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const { theme, layout, sections } = blueprint;
  const isMobile = viewport === 'mobile';
  const effectiveStatusPos = isMobile ? 'top' : layout.statusPosition;
  const effectiveChoiceLayout = isMobile ? 'stack' : layout.choiceLayout;

  const cssVars = {
    '--sc-bg-canvas': theme.bgCanvas,
    '--sc-bg-surface': theme.bgSurface,
    '--sc-bg-elevated': theme.bgElevated,
    '--sc-border-subtle': theme.borderSubtle,
    '--sc-border-accent': theme.borderAccent,
    '--sc-text-primary': theme.textPrimary,
    '--sc-text-secondary': theme.textSecondary,
    '--sc-accent': theme.accent,
    '--sc-accent-soft': theme.accentSoft,
    '--sc-danger': theme.danger,
    '--sc-success': theme.success,
    '--sc-font-display': theme.fontDisplay,
    '--sc-font-body': theme.fontBody,
    '--sc-font-mono': theme.fontMono,
    '--sc-radius': theme.radius,
  } as React.CSSProperties;

  const scopeClass = (scope: SectionKey) =>
    highlightedScope === scope ? 'sc-section sc-section-patched' : 'sc-section';

  const renderStatToneColor = (tone?: StoryStat['tone']) => {
    if (tone === 'danger') return 'var(--sc-danger)';
    if (tone === 'success') return 'var(--sc-success)';
    if (tone === 'warning') return '#f59e0b';
    if (tone === 'neutral') return 'var(--sc-text-secondary)';
    return 'var(--sc-accent)';
  };

  const renderStatusBlock = () => {
    if (!sections.statusBar.visible) return null;
    const isRightRail = effectiveStatusPos === 'right-rail';
    const isStrip = effectiveStatusPos === 'compact-strip';

    return (
      <section
        className={`${scopeClass('statusBar')} sc-status-panel ${
          isRightRail ? 'is-rail' : isStrip ? 'is-strip' : 'is-top'
        }`}
        data-section="statusBar"
      >
        <div className="sc-block-kicker">
          <Activity size={13} />
          <span>动态状态遥测 · STATUS MATRIX</span>
          <span className="sc-kicker-count">{stats.length} 项联动</span>
        </div>

        <div className="sc-stats-grid">
          {stats.map((stat) => {
            const numericVal = typeof stat.value === 'number' ? stat.value : null;
            const maxVal = stat.max ?? 100;
            const pct =
              numericVal !== null && (stat.kind === 'bar' || stat.kind === 'meter')
                ? Math.max(0, Math.min(100, (numericVal / Math.max(1, maxVal)) * 100))
                : null;
            const isDangerHot =
              stat.tone === 'danger' && numericVal !== null && pct !== null && pct >= 60;
            const delta = recentDeltas[stat.id];

            return (
              <div
                key={stat.id}
                className={`sc-stat-card ${
                  sections.statusBar.pulseAlert && isDangerHot ? 'is-pulsing-danger' : ''
                }`}
                title={stat.description || `${stat.label}: ${stat.value}${stat.unit ?? ''}`}
              >
                <div className="sc-stat-top">
                  <span className="sc-stat-label">{stat.label}</span>
                  <span
                    className="sc-stat-value"
                    style={{ color: renderStatToneColor(stat.tone) }}
                  >
                    {typeof stat.value === 'number'
                      ? stat.value.toLocaleString('en-US')
                      : String(stat.value)}
                    {stat.unit ? <small className="sc-stat-unit">{stat.unit}</small> : null}
                    {delta !== undefined && delta !== 0 ? (
                      <em className={`sc-delta ${delta > 0 ? 'up' : 'down'}`}>
                        {delta > 0 ? `+${delta}` : delta}
                      </em>
                    ) : null}
                  </span>
                </div>

                {pct !== null ? (
                  <div className="sc-bar-track">
                    {theme.archetype === 'orbital-telemetry' ? (
                      <div className="sc-segmented-bar">
                        {Array.from({ length: 10 }).map((_, segIdx) => {
                          const filled = pct >= (segIdx + 1) * 10 - 4;
                          return (
                            <span
                              key={segIdx}
                              className={`sc-seg ${filled ? 'filled' : ''}`}
                              style={
                                filled
                                  ? { backgroundColor: renderStatToneColor(stat.tone) }
                                  : undefined
                              }
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <div
                        className="sc-bar-fill"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: renderStatToneColor(stat.tone),
                        }}
                      />
                    )}
                  </div>
                ) : null}

                {sections.statusBar.showDescriptions && stat.description && !isStrip ? (
                  <div className="sc-stat-desc">{stat.description}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div
      className={`sc-stage-shell archetype-${theme.archetype} texture-${theme.surfaceTexture} ${
        isMobile ? 'viewport-mobile' : 'viewport-desktop'
      } ${compactPreview ? 'is-compact-preview' : ''}`}
      style={cssVars}
    >
      {theme.archetype === 'gilded-gothic' && (
        <>
          <GothicCorner pos="tl" />
          <GothicCorner pos="tr" />
          <GothicCorner pos="bl" />
          <GothicCorner pos="br" />
        </>
      )}
      {theme.archetype === 'cyber-noir' && (
        <>
          <CyberCorner pos="tl" />
          <CyberCorner pos="tr" />
          <CyberCorner pos="bl" />
          <CyberCorner pos="br" />
        </>
      )}

      {/* SECTION 1: SCENE HEADER */}
      {sections.sceneHeader.visible && (
        <header
          className={`${scopeClass('sceneHeader')} sc-scene-header`}
          data-section="sceneHeader"
        >
          <div className="sc-header-top">
            <div className="sc-genre-pill">
              <Sparkles size={12} />
              <span>{story.genre}</span>
            </div>
            {theme.archetype === 'song-celadon' && (
              <span className="sc-celadon-seal" aria-hidden="true">
                雅韵
              </span>
            )}
            <div className="sc-meta-inline">
              <span>
                <MapPin size={12} />
                {story.location}
              </span>
              <span>
                <Clock size={12} />
                {story.timeLabel}
              </span>
            </div>
          </div>

          <h1
            className={`sc-story-title ${
              sections.sceneHeader.titleScale === 'large' ? 'is-large' : ''
            } ${sections.sceneHeader.metallicStroke ? 'is-metallic' : ''}`}
          >
            {story.title}
          </h1>
          <p className="sc-story-subtitle">{story.subtitle}</p>

          {sections.sceneHeader.showAmbientTicker && story.ambientTags.length > 0 && (
            <div className="sc-ambient-row">
              {story.ambientTags.map((tag, idx) => (
                <span key={idx} className="sc-ambient-chip">
                  <Compass size={11} />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>
      )}

      {/* MAIN BODY (TOP STATUS OR RIGHT RAIL) */}
      <div
        className={`sc-body-grid ${
          effectiveStatusPos === 'right-rail' ? 'has-right-rail' : 'is-single-col'
        }`}
      >
        <div className="sc-main-column">
          {effectiveStatusPos !== 'right-rail' && renderStatusBlock()}

          {/* SECTION 3: CHARACTER BANNER */}
          {sections.characterBanner.visible && (
            <section
              className={`${scopeClass('characterBanner')} sc-character-card`}
              data-section="characterBanner"
            >
              <div
                className={`sc-avatar shape-${sections.characterBanner.avatarShape}`}
                aria-hidden="true"
              >
                <span>{story.character.monogram}</span>
              </div>
              <div className="sc-character-info">
                <div className="sc-character-head">
                  <strong>{story.character.name}</strong>
                  <span className="sc-role-tag">{story.character.role}</span>
                  <span className="sc-mood-tag">{story.character.mood}</span>
                </div>
                {sections.characterBanner.showQuote && (
                  <p className="sc-character-quote">“{story.character.quote}”</p>
                )}
              </div>
            </section>
          )}

          {/* SECTION 4: DIALOGUE STREAM */}
          {sections.dialogueStream.visible && (
            <section
              className={`${scopeClass('dialogueStream')} sc-dialogue-panel style-${
                sections.dialogueStream.bubbleStyle
              }`}
              data-section="dialogueStream"
            >
              <div className="sc-block-kicker">
                <MessageSquare size={13} />
                <span>沉浸式剧情流 · NARRATIVE FEED</span>
                <span className="sc-kicker-count">{messages.length} 条记录</span>
              </div>

              <div
                className="sc-messages-list"
                style={{
                  fontSize: `${sections.dialogueStream.fontSizePx}px`,
                  lineHeight: sections.dialogueStream.lineHeight,
                }}
              >
                {messages.map((msg) => (
                  <article
                    key={msg.id}
                    className={`sc-msg-item ${
                      msg.isNarrator
                        ? 'is-narrator'
                        : msg.isProtagonist
                          ? 'is-protagonist'
                          : 'is-npc'
                    }`}
                  >
                    <div className="sc-msg-meta">
                      <span className="sc-msg-speaker">{msg.speaker}</span>
                      {msg.emotion && <span className="sc-msg-emotion">{msg.emotion}</span>}
                      {sections.dialogueStream.showTimestamps && msg.timestamp && (
                        <span className="sc-msg-time">{msg.timestamp}</span>
                      )}
                    </div>
                    <div className="sc-msg-content">{msg.content}</div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 5: CHOICE DECK */}
          {sections.choiceDeck.visible && (
            <section
              className={`${scopeClass('choiceDeck')} sc-choice-panel`}
              data-section="choiceDeck"
            >
              <div className="sc-block-kicker">
                <ShieldAlert size={13} />
                <span>交互抉择面板 · INTERACTIVE CHOICES</span>
                <span className="sc-kicker-count">点击即可实时触发状态变动</span>
              </div>

              <div className={`sc-choices-grid layout-${effectiveChoiceLayout}`}>
                {story.choices.map((choice, idx) => (
                  <button
                    key={choice.id}
                    type="button"
                    className="sc-choice-btn"
                    onClick={() => onSelectChoice(choice)}
                  >
                    <div className="sc-choice-head">
                      {sections.choiceDeck.numberedBadges && (
                        <span className="sc-choice-index">0{idx + 1}</span>
                      )}
                      <span className="sc-choice-label">{choice.label}</span>
                      <ChevronRight size={15} className="sc-choice-arrow" />
                    </div>
                    {sections.choiceDeck.showHints && (
                      <div className="sc-choice-footer">
                        {choice.tag && <span className="sc-choice-tag">{choice.tag}</span>}
                        <span className="sc-choice-hint">{choice.hint}</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 6: QUICK INVENTORY */}
          {sections.quickInventory.visible && story.inventory.length > 0 && (
            <section
              className={`${scopeClass('quickInventory')} sc-inventory-panel`}
              data-section="quickInventory"
            >
              <div className="sc-block-kicker">
                <Backpack size={13} />
                <span>随身证物与行囊 · QUICK INVENTORY</span>
              </div>
              <div className="sc-inventory-row">
                {story.inventory.map((item) => {
                  const active = selectedItemId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`sc-inv-chip ${active ? 'active' : ''}`}
                      onClick={() => setSelectedItemId(active ? null : item.id)}
                    >
                      <div className="sc-inv-top">
                        <strong>{item.name}</strong>
                        {item.rarity && <span>{item.rarity}</span>}
                      </div>
                      <small>{item.note}</small>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {effectiveStatusPos === 'right-rail' && (
          <aside className="sc-right-rail">{renderStatusBlock()}</aside>
        )}
      </div>
    </div>
  );
};
