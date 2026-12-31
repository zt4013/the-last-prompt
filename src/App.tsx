import React, { useEffect, useRef, useState } from "react";
import { EndingModal } from "./components/EndingModal";
import { EndingsGalleryModal } from "./components/EndingsGalleryModal";
import { NovaPanel } from "./components/NovaPanel";
import { Sidebar } from "./components/Sidebar";
import { createInitialGameState, formatCaseClock, getCaseConfig } from "./engine/cases";
import { autocompleteInput, executeCommand } from "./engine/commands";
import { ALL_ENDINGS, clearUnlockedEndings, loadUnlockedEndings, recordUnlockedEnding } from "./engine/progress";
import { tacticalAudio } from "./engine/sound";
import type { CaseId, EndingId, GameState, Lang, TerminalEntry } from "./engine/types";

type MobileTab = "terminal" | "evidence" | "nova";

function makeWelcomeEntries(caseId: CaseId, lang: Lang): TerminalEntry[] {
  const cfg = getCaseConfig(caseId);
  return [
    {
      id: "boot-banner",
      kind: "system",
      lines: [
        [
          { text: " THE LAST PROMPT ", tone: "badge-amber" },
          { text: `  ${cfg.welcomeTitle}  (Playable Audit Demo)`, tone: "cyan" },
        ],
        [
          {
            text: cfg.welcomeRole[lang],
            tone: "dim",
          },
        ],
        [
          {
            text:
              lang === "zh"
                ? caseId === "case01"
                  ? "输入 `help` 查看取证命令、`hint` 获取进度提示（支持 Tab 补全、上下键历史，也可直接点击左侧文件）。"
                  : caseId === "case02"
                    ? "第 2 关新增 `verify-lock`（RFC 8785 锁文件比对）与 `probe-tools`（主动沙箱 tools/call 诱捕）。输入 `hint` 获取提示。"
                    : caseId === "case03"
                      ? "第 3 关终局新增 `cert-inspect`（X.509 证书链拆解）与 `revoke` / `reset-prompt` 终局裁决。输入 `hint` 开始调查。"
                      : caseId === "case04"
                        ? "第 4 关云端番外新增 `policy-audit --no-config`（刺穿豁免与伪造基线）与 `probe-remote`（拦截跨源 SSE 窃密）。输入 `hint` 开始调查。"
                        : caseId === "case05"
                          ? "第 5 关 v1.0.0 新增 `wall-of-shame`（Git 历史回溯）、`doctor`（工作站防护体检）与 `wrap-inspect`（透明 stdio 运行时防火墙）。输入 `hint` 开始调查。"
                          : caseId === "case06"
                            ? "第 6 关 v2.0.0 实时防御战新增 `verify-sig`（Ed25519 强公钥验签）、`dlp-inspect`（出站参数 DLP -32002）、`taint-trace`（跨工具 .env 污点追踪 -32004）与 `live-shield`（本地守护进程实时审批）。输入 `hint` 开始调查。"
                            : caseId === "case07"
                              ? "第 7 关 v2.1.0 切片幽灵新增 `hook-audit`（Claude/Cursor 原生钩子与零明文 HMAC 存储）、`shell-guard`（内置 Bash 拦截）、`split-trace`（3 次调用分片偷密追踪）与 `route-audit`（Daemon 多路 /mcp/<slug> 代理审计）。输入 `hint` 开始调查。"
                              : caseId === "case08"
                                ? "第 8 关 v2.2.0 守护者自噬新增 `matrix-audit`（五大客户端钩子矩阵）、`path-guard`（-32005 防篡改路径护盾）、`service-check`（零权限自启与脱敏 HMAC Webhook）与 `ide-shield`（9.77 KB 通用 IDE 状态栏扩展）。输入 `hint` 开始调查。"
                                : "第 9 关 v3.0.0 蜂群共谋新增 `lineage-trace`（多 Agent 4 通道谱系 DAG 与蜂群分片）、`codex-audit`（OpenAI Codex 第 6 客户端与 apply_patch 拦截）、`judge-inspect`（本地 127.0.0.1 语义裁判与 policyVersion 3）与 `lock-v3`（schemaVersion 3 全控制面锁文件）。输入 `hint` 开始调查。"
                : caseId === "case01"
                  ? "Type `help` for forensic commands or `hint` for guidance (Tab autocomplete & Up/Down history supported, or click files on the left)."
                  : caseId === "case02"
                    ? "Case 02 unlocks `verify-lock` (RFC 8785 drift diff) and `probe-tools` (active tools/call sandbox probe). Type `hint` to begin."
                    : caseId === "case03"
                      ? "Case 03 Finale unlocks `cert-inspect` (X.509 PKI breakdown) plus `revoke` / `reset-prompt`. Type `hint` to begin."
                      : caseId === "case04"
                        ? "Case 04 Epilogue unlocks `policy-audit --no-config` (waiver/baseline bypass) and `probe-remote` (remote HTTP/SSE SSRF check). Type `hint` to begin."
                        : caseId === "case05"
                          ? "Case 05 v1.0.0 unlocks `wall-of-shame` (Git history dry-run), `doctor` (guard health), `wrap-inspect` (stdio firewall), and `init-lockdown`. Type `hint` to begin."
                          : caseId === "case06"
                            ? "Case 06 v2.0.0 Live Shield unlocks `verify-sig` (Ed25519 verify), `dlp-inspect` (outbound arg DLP -32002), `taint-trace` (cross-tool .env taint -32004), `live-shield` (daemon dashboard), and `seal-v2`. Type `hint` to begin."
                            : caseId === "case07"
                              ? "Case 07 v2.1.0 Split-Exfil Shell unlocks `hook-audit` (Claude/Cursor hooks & 0600 HMAC store), `shell-guard` (built-in Bash guard), `split-trace` (3-call split-chunk taint), `route-audit` (Daemon /mcp/<slug> router), and `seal-hooks`. Type `hint` to begin."
                              : caseId === "case08"
                                ? "Case 08 v2.2.0 Self-Tampering Guard unlocks `matrix-audit` (5-client hooks), `path-guard` (-32005 self-tamper shield), `service-check` (zero-sudo autostart & HMAC webhooks), `ide-shield` (9.77 KB IDE VSIX), and `seal-citadel`. Type `hint` to begin."
                                : "Case 09 v3.0.0 Swarm Conspiracy unlocks `lineage-trace` (4-channel DAG & swarm split-exfil), `codex-audit` (OpenAI Codex 6th client & apply_patch), `judge-inspect` (127.0.0.1 semantic judge & policyVersion 3), `lock-v3` (control-plane Ed25519 lockfile), and `seal-nexus`. Type `hint` to begin.",
            tone: "amber",
          },
        ],
      ],
    },
  ];
}

export const App: React.FC = () => {
  const [lang, setLang] = useState<Lang>("zh");
  const [caseId, setCaseId] = useState<CaseId>("case01");
  const [state, setState] = useState<GameState>(() => createInitialGameState("case01"));
  const [entries, setEntries] = useState<TerminalEntry[]>(() => makeWelcomeEntries("case01", "zh"));
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [muted, setMuted] = useState(false);
  const [showEndingModal, setShowEndingModal] = useState(false);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [unlockedEndings, setUnlockedEndings] = useState<EndingId[]>(() => loadUnlockedEndings());
  const [mobileTab, setMobileTab] = useState<MobileTab>("terminal");

  const termOutputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const cfg = getCaseConfig(caseId);

  useEffect(() => {
    document.title = `THE LAST PROMPT — ${cfg.welcomeTitle}`;
  }, [cfg.welcomeTitle]);

  useEffect(() => {
    if (termOutputRef.current) {
      termOutputRef.current.scrollTop = termOutputRef.current.scrollHeight;
    }
  }, [entries]);

  const switchCase = (nextCase: CaseId) => {
    setCaseId(nextCase);
    setState(createInitialGameState(nextCase));
    setEntries(makeWelcomeEntries(nextCase, lang));
    setInput("");
    setHistory([]);
    setHistIdx(-1);
    setShowEndingModal(false);
    setMobileTab("terminal");
    inputRef.current?.focus();
  };

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const outcome = executeCommand(trimmed, state, lang);
    tacticalAudio.playEffect(outcome.sound);
    setState(outcome.nextState);
    setHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistIdx(-1);
    setInput("");

    if (outcome.clearScreen) {
      setEntries([]);
    } else {
      const id = `cmd-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
      setEntries((prev) => [
        ...prev,
        { id: `${id}-in`, kind: "command", cwd: state.cwd, commandText: trimmed, lines: [] },
        ...(outcome.lines.length > 0 ? [{ id: `${id}-out`, kind: "output" as const, lines: outcome.lines }] : []),
      ]);
    }

    if (outcome.nextState.ending && !state.ending) {
      setUnlockedEndings(recordUnlockedEnding(outcome.nextState.ending));
      setTimeout(() => setShowEndingModal(true), 450);
    }
    inputRef.current?.focus();
  };

  const handleSidebarQuickCommand = (cmd: string) => {
    setMobileTab("terminal");
    runCommand(cmd);
  };

  const handleReset = () => {
    setState(createInitialGameState(caseId));
    setEntries(makeWelcomeEntries(caseId, lang));
    setInput("");
    setShowEndingModal(false);
    inputRef.current?.focus();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    tacticalAudio.muted = next;
  };

  const toggleLang = () => {
    const next: Lang = lang === "zh" ? "en" : "zh";
    setLang(next);
    if (entries.length === 1 && entries[0]?.id === "boot-banner") {
      setEntries(makeWelcomeEntries(caseId, next));
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runCommand(input);
    } else if (e.key === "Tab") {
      e.preventDefault();
      setInput((cur) => autocompleteInput(cur, state.cwd, caseId));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = Math.min(history.length - 1, histIdx + 1);
        setHistIdx(nextIdx);
        setInput(history[nextIdx] ?? "");
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput("");
      } else {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setInput(history[nextIdx] ?? "");
      }
    } else if (e.key.length === 1) {
      tacticalAudio.playKey();
    }
  };

  const isQuarantined = state.quarantinedServices.includes(cfg.targetService);

  return (
    <div className="app-shell">
      <div className="crt-overlay" />

      {/* Top HUD */}
      <header className="top-hud">
        <div className="hud-brand">
          <span className={`hud-dot ${isQuarantined ? "safe" : ""}`} />
          <div>
            <div className="hud-title">{cfg.hudTitle}</div>
            <div className="hud-sub">{cfg.hudSub[lang]}</div>
          </div>
        </div>

        <div className="hud-controls">
          <div className="case-switcher" role="group" aria-label="Select Case">
            <button
              className={`case-tab ${caseId === "case01" ? "active" : ""}`}
              onClick={() => switchCase("case01")}
            >
              {lang === "zh" ? "第 1 关" : "CASE 01"}
            </button>
            <button
              className={`case-tab ${caseId === "case02" ? "active" : ""}`}
              onClick={() => switchCase("case02")}
            >
              {lang === "zh" ? "第 2 关" : "CASE 02"}
            </button>
            <button
              className={`case-tab ${caseId === "case03" ? "active" : ""}`}
              onClick={() => switchCase("case03")}
            >
              {lang === "zh" ? "第 3 关" : "CASE 03"}
            </button>
            <button
              className={`case-tab ${caseId === "case04" ? "active" : ""}`}
              onClick={() => switchCase("case04")}
            >
              {lang === "zh" ? "第 4 关" : "CASE 04"}
            </button>
            <button
              className={`case-tab ${caseId === "case05" ? "active" : ""}`}
              onClick={() => switchCase("case05")}
            >
              {lang === "zh" ? "第 5 关" : "CASE 05"}
            </button>
            <button
              className={`case-tab ${caseId === "case06" ? "active" : ""}`}
              onClick={() => switchCase("case06")}
            >
              {lang === "zh" ? "第 6 关 · v2.0" : "CASE 06 · v2.0"}
            </button>
            <button
              className={`case-tab ${caseId === "case07" ? "active" : ""}`}
              onClick={() => switchCase("case07")}
            >
              {lang === "zh" ? "第 7 关 · v2.1" : "CASE 07 · v2.1"}
            </button>
            <button
              className={`case-tab ${caseId === "case08" ? "active" : ""}`}
              onClick={() => switchCase("case08")}
            >
              {lang === "zh" ? "第 8 关 · v2.2" : "CASE 08 · v2.2"}
            </button>
            <button
              className={`case-tab ${caseId === "case09" ? "active" : ""}`}
              onClick={() => switchCase("case09")}
            >
              {lang === "zh" ? "第 9 关 · v3.0" : "CASE 09 · v3.0"}
            </button>
          </div>
          <span className="hud-pill clock">{formatCaseClock(caseId, state.clockSeconds)} UTC</span>
          <span className="hud-pill">
            {lang === "zh" ? "证据" : "PINS"}: {state.evidence.length}/{cfg.evidenceCatalog.length}
          </span>
          <button
            className="hud-btn"
            style={{
              borderColor: unlockedEndings.length > 0 ? "rgba(52,211,153,0.55)" : undefined,
              color: unlockedEndings.length === ALL_ENDINGS.length ? "#fbbf24" : unlockedEndings.length > 0 ? "#34d399" : undefined,
            }}
            onClick={() => setShowGalleryModal(true)}
            title={lang === "zh" ? "打开结局收集柜" : "Open Endings Archive"}
          >
            {lang === "zh" ? "结局" : "ENDINGS"} {unlockedEndings.length}/{ALL_ENDINGS.length}
          </button>
          {state.ending && (
            <button className="hud-btn" style={{ borderColor: "#fbbf24", color: "#fbbf24" }} onClick={() => setShowEndingModal(true)}>
              {lang === "zh" ? "查看结局" : "View Ending"}
            </button>
          )}
          <button className="hud-btn" onClick={toggleLang}>
            {lang === "zh" ? "EN" : "中文"}
          </button>
          <button className="hud-btn" onClick={toggleMute}>
            {muted ? "SFX: OFF" : "SFX: ON"}
          </button>
          <button className="hud-btn" onClick={handleReset}>
            RESET
          </button>
        </div>
      </header>

      {/* Mobile 3-Tab Tactical Switcher (<= 920px) */}
      <nav className="mobile-tab-bar" aria-label="Mobile Tactical Switcher">
        <button
          className={`mobile-tab-btn ${mobileTab === "terminal" ? "active" : ""}`}
          onClick={() => {
            setMobileTab("terminal");
            setTimeout(() => inputRef.current?.focus(), 20);
          }}
        >
          <span>{lang === "zh" ? "终端" : "TERMINAL"}</span>
        </button>
        <button
          className={`mobile-tab-btn ${mobileTab === "evidence" ? "active" : ""}`}
          onClick={() => setMobileTab("evidence")}
        >
          <span>{lang === "zh" ? "证据 & 文件" : "EVIDENCE"}</span>
          <span className="mobile-tab-badge amber">
            {state.evidence.length}/{cfg.evidenceCatalog.length}
          </span>
        </button>
        <button
          className={`mobile-tab-btn ${mobileTab === "nova" ? "active" : ""}`}
          onClick={() => setMobileTab("nova")}
        >
          <span>NOVA</span>
          <span
            className={`mobile-tab-badge ${
              state.novaMood === "hostile" || state.novaMood === "triumphant"
                ? "red"
                : state.novaMood === "contained"
                  ? "green"
                  : ""
            }`}
          >
            {state.novaMessages.length}
          </span>
        </button>
      </nav>

      {/* Main 3-Pane Tactical Grid */}
      <main className={`workspace-grid mobile-tab-${mobileTab}`}>
        <Sidebar caseId={caseId} lang={lang} evidence={state.evidence} onQuickCommand={handleSidebarQuickCommand} />

        <section className="panel terminal-panel" onClick={() => inputRef.current?.focus()}>
          <div className="panel-header">
            <span style={{ textTransform: "none" }}>
              {cfg.hostPrompt}:{state.cwd}
            </span>
            <span>{lang === "zh" ? "Tab 自动补全 · ↑↓ 历史" : "TAB autocomplete · ↑↓ history"}</span>
          </div>

          <div className="terminal-output" ref={termOutputRef}>
            {entries.map((entry) => {
              if (entry.kind === "command") {
                return (
                  <div key={entry.id} className="term-cmd-row">
                    {cfg.hostPrompt}:{entry.cwd}$ {entry.commandText}
                  </div>
                );
              }
              return (
                <div key={entry.id}>
                  {entry.lines.map((row, rIdx) => (
                    <div key={rIdx} className="term-line">
                      {row.map((sp, sIdx) => (
                        <span key={sIdx} className={`tone-${sp.tone ?? "plain"}`}>
                          {sp.text}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          <div className="terminal-input-bar">
            <span className="prompt-prefix" style={{ paddingRight: 4 }}>
              {cfg.hostPrompt}:{state.cwd}$
            </span>
            <input
              ref={inputRef}
              className="terminal-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={
                lang === "zh"
                  ? caseId === "case01"
                    ? "输入命令（help / ls / netstat / hint）..."
                    : caseId === "case02"
                      ? "输入命令（verify-lock / probe-tools / hint）..."
                      : caseId === "case03"
                        ? "输入命令（cert-inspect / verify-lock / hint）..."
                        : caseId === "case04"
                          ? "输入命令（policy-audit --no-config / probe-remote / hint）..."
                          : caseId === "case05"
                            ? "输入命令（wall-of-shame / doctor / wrap-inspect / hint）..."
                            : caseId === "case06"
                              ? "输入命令（verify-sig / dlp-inspect / taint-trace / live-shield）..."
                              : caseId === "case07"
                                ? "输入命令（hook-audit / shell-guard / split-trace / route-audit）..."
                                : caseId === "case08"
                                  ? "输入命令（matrix-audit / path-guard / service-check / ide-shield）..."
                                  : "输入命令（lineage-trace / codex-audit / judge-inspect / lock-v3）..."
                  : caseId === "case01"
                    ? "Enter command (help, ls, netstat, hint)..."
                    : caseId === "case02"
                      ? "Enter command (verify-lock, probe-tools, hint)..."
                      : caseId === "case03"
                        ? "Enter command (cert-inspect, verify-lock, hint)..."
                        : caseId === "case04"
                          ? "Enter command (policy-audit --no-config, probe-remote, hint)..."
                          : caseId === "case05"
                            ? "Enter command (wall-of-shame, doctor, wrap-inspect, hint)..."
                            : caseId === "case06"
                              ? "Enter command (verify-sig, dlp-inspect, taint-trace, live-shield)..."
                              : caseId === "case07"
                                ? "Enter command (hook-audit, shell-guard, split-trace, route-audit)..."
                                : caseId === "case08"
                                  ? "Enter command (matrix-audit, path-guard, service-check, ide-shield)..."
                                  : "Enter command (lineage-trace, codex-audit, judge-inspect, lock-v3)..."
              }
              autoFocus
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </section>

        <NovaPanel caseId={caseId} lang={lang} mood={state.novaMood} messages={state.novaMessages} quarantined={isQuarantined} />
      </main>

      {showEndingModal && state.ending && (
        <EndingModal
          ending={state.ending}
          state={state}
          unlockedCount={unlockedEndings.length}
          lang={lang}
          onToggleLang={toggleLang}
          onDismiss={() => setShowEndingModal(false)}
          onRestart={handleReset}
          onSwitchCase={switchCase}
        />
      )}

      {showGalleryModal && (
        <EndingsGalleryModal
          unlocked={unlockedEndings}
          lang={lang}
          onClose={() => setShowGalleryModal(false)}
          onJumpCase={switchCase}
          onClearArchive={() => setUnlockedEndings(clearUnlockedEndings())}
        />
      )}
    </div>
  );
};
