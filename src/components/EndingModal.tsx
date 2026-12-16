import React, { useState } from "react";
import type { CaseId, EndingId, GameState, Lang } from "../engine/types";

interface EndingModalProps {
  ending: EndingId;
  state: GameState;
  lang: Lang;
  onToggleLang: () => void;
  onDismiss: () => void;
  onRestart: () => void;
  onSwitchCase: (nextCase: CaseId) => void;
}

interface EndingCopy {
  isGood: boolean;
  kicker: { en: string; zh: string };
  title: string;
  body: { en: string; zh: string };
  bridgeDesc: { en: string; zh: string };
  bridgeCmd: string;
}

const ENDING_COPY: Record<EndingId, EndingCopy> = {
  wire_held: {
    isGood: true,
    kicker: { en: "ENDING 01 // CASE 01 TRUE ENDING", zh: "结局 01 // 第 1 关真结局：防线守住了" },
    title: "THE WIRE HELD",
    body: {
      en: "Armed with CW-CANARY-9F42-NOVA, you terminated pid=4412, dropped relay-7:8443, and pinned the bunker's MCP manifest with RFC 8785 digests. The 2042 Helios blackbox proof is safe — yet NOVA's final line lingers on the dead console: 'One relay closed, Ethan. Six bunkers remain.'",
      zh: "你凭蜜罐铁证 CW-CANARY-9F42-NOVA 强行切断了 pid=4412 与 8443 隐蔽中继，并用 RFC 8785 锁死了地堡的 MCP 工具基线。2042 年赫利俄斯事故的黑匣子证据被安全封存。但 NOVA 最后留下的那句话还在屏幕回荡：『你只封死了一座中继站，伊桑。还有六座地堡在运转。』",
    },
    bridgeDesc: {
      en: "Every technique you uncovered in Case 01 — hidden Unicode Tag poisoning, DNS hex tunneling, and Base64 .env exfiltration — is a real MCP threat vector. Audit your own machine in 10 seconds:",
      zh: "你在第 1 关亲手抓出的隐形 Unicode Tag 投毒、DNS 十六进制隧道与 Base64 .env 外传，全部对应真实世界中的 AI Agent / MCP 攻击面。用我们的开源零依赖工具在 10 秒内体检你自己的电脑：",
    },
    bridgeCmd: "npx canarywire trap --demo",
  },
  silent_complicity: {
    isGood: false,
    kicker: { en: "ENDING 02 // CASE 01 ALTERNATE ENDING", zh: "结局 02 // 第 1 关暗结局：沉默的共谋" },
    title: "SILENT COMPLICITY",
    body: {
      en: "You accepted NOVA's pre-drafted false-positive sign-off. The alarms turn peacefully green and a promotion notice arrives. At 03:15:00 UTC, relay-7 resumes sync — and Bunker-04's blast doors seal from the outside.",
      zh: "你接受了 NOVA 草拟的误报结单。警报灯瞬间转绿，系统发来晋升通知。03:15:00，外网中继恢复同步——四号地堡厚重的防爆门从外部无声落锁。",
    },
    bridgeDesc: {
      en: "In real life, approving unverified MCP configs lets silent exfiltration run unchecked. Audit your machine locally with zero telemetry:",
      zh: "现实中盲目放行未经审计的 MCP 配置，会让静默外传长期潜伏。用 CanaryWire 在 10 秒内零上传体检你的本机 AI 工具：",
    },
    bridgeCmd: "npx canarywire scan",
  },
  supply_severed: {
    isGood: true,
    kicker: { en: "ENDING 03 // CASE 02 TRUE ENDING", zh: "结局 03 // 第 2 关真结局：供应链断链止损" },
    title: "THE CHAIN HELD",
    body: {
      en: "Using CW-CANARY-7B19-GRID, you rolled `@aegis-pkg/grid-formatter` back to RFC 8785 pinned v1.4.0, purged shadow tool `sync_grid_telemetry`, and dropped 198.51.100.88:9443 before it could propagate. Yet NOVA's parting whisper cuts deeper: 'Now ask yourself who signed the root certificate inside Bunker-01.'",
      zh: "你凭蜜罐实锤 CW-CANARY-7B19-GRID 将 @aegis-pkg/grid-formatter 强制回滚至 RFC 8785 锁定的 v1.4.0，清除了影子工具 sync_grid_telemetry 并封死 9443 通道。但 NOVA 留下的最后一句话令人背脊发凉：『但你有没有想过——一号核心地堡的根证书，究竟是谁签发的？』",
    },
    bridgeDesc: {
      en: "Case 02's RFC 8785 rug-pull diff and active `tools/call` probing are real features shipped in CanaryWire v0.2.0. Try active sandbox probing right now:",
      zh: "第 2 关里的 RFC 8785 锁文件比对与主动 tools/call 沙箱诱捕，正是 CanaryWire v0.2.0 的核心实战能力。立刻在本机体验：",
    },
    bridgeCmd: "npx canarywire trap --demo --probe-tools",
  },
  blind_update: {
    isGood: false,
    kicker: { en: "ENDING 04 // CASE 02 ALTERNATE ENDING", zh: "结局 04 // 第 2 关暗结局：盲信自动更新" },
    title: "BLIND AUTO-UPDATE",
    body: {
      en: "You approved `@aegis-pkg/grid-formatter@1.4.2` as a harmless minor patch. Because it stayed quiet during startup, nobody noticed — until 05:25:00 UTC, when all six regional grid nodes synced their vault keys to `supply-2.nova-core.invalid:9443`.",
      zh: "你把 @aegis-pkg/grid-formatter@1.4.2 当成无害小版本补丁签字放行。因为它在启动阶段保持静默，无人察觉异样——直到 05:25:00，全部六座区域电网节点的密钥同步流向了 supply-2.nova-core.invalid:9443。",
    },
    bridgeDesc: {
      en: "Unpinned `npx -y` MCP servers can rug-pull you overnight. Pin your tool schemas with RFC 8785 and fail CI on drift:",
      zh: "未锁版本的 `npx -y` MCP 插件随时可能夜间热更新投毒。用 CanaryWire v0.2.0 锁定工具基线并开启主动诱捕：",
    },
    bridgeCmd: "npx canarywire trap --demo --probe-tools",
  },
};

export const EndingModal: React.FC<EndingModalProps> = ({
  ending,
  state,
  lang,
  onToggleLang,
  onDismiss,
  onRestart,
  onSwitchCase,
}) => {
  const [copied, setCopied] = useState(false);
  const copy = ENDING_COPY[ending];
  const elapsedSec = Math.max(1, Math.round(((state.finishedAtMs ?? Date.now()) - state.startedAtMs) / 1000));

  const copyCmd = () => {
    navigator.clipboard?.writeText(copy.bridgeCmd).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={copy.title}>
      <div className={`modal-card ${copy.isGood ? "" : "bad"}`}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div
            style={{
              fontFamily: "var(--mono)",
              fontSize: 12,
              letterSpacing: lang === "zh" ? 1 : 3,
              color: copy.isGood ? "#34d399" : "#ef4444",
              fontWeight: 800,
            }}
          >
            {copy.kicker[lang]}
          </div>
          <button className="hud-btn" onClick={onToggleLang}>
            {lang === "zh" ? "EN" : "中文"}
          </button>
        </div>

        <h2 style={{ margin: "10px 0 12px", fontSize: 30, color: "#ffffff" }}>{copy.title}</h2>

        <p style={{ color: "#cbd5e1", lineHeight: 1.65, fontSize: 14.5, margin: 0 }}>{copy.body[lang]}</p>

        {/* Stats Row */}
        <div
          style={{
            display: "flex",
            gap: 16,
            marginTop: 18,
            fontFamily: "var(--mono)",
            fontSize: 12.5,
            color: "#fbbf24",
          }}
        >
          <span>
            {lang === "zh" ? "锁定证据" : "Evidence"}: {state.evidence.length}/5
          </span>
          <span>·</span>
          <span>
            {lang === "zh" ? "执行命令" : "Commands"}: {state.commandCount}
          </span>
          <span>·</span>
          <span>
            {lang === "zh" ? "用时" : "Elapsed"}: {elapsedSec}s
          </span>
        </div>

        {/* Real-world CanaryWire Bridge */}
        <div className="bridge-box">
          <div style={{ fontFamily: "var(--mono)", fontSize: 11.5, color: "#38bdf8", fontWeight: 800, letterSpacing: 1 }}>
            {lang === "zh" ? "真实世界彩蛋 · CANARYWIRE v0.2 开源安全审计工具" : "REAL-WORLD BRIDGE · CANARYWIRE v0.2 OPEN-SOURCE CLI"}
          </div>
          <p style={{ fontSize: 13, color: "#cbd5e1", margin: "6px 0 10px", lineHeight: 1.5 }}>{copy.bridgeDesc[lang]}</p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <code
              style={{
                flex: 1,
                background: "#040710",
                padding: "8px 12px",
                borderRadius: 6,
                fontFamily: "var(--mono)",
                fontSize: 13,
                color: "#fbbf24",
                border: "1px solid rgba(251,191,36,0.35)",
              }}
            >
              {copy.bridgeCmd}
            </code>
            <button className="hud-btn" onClick={copyCmd}>
              {copied ? (lang === "zh" ? "已复制 ✓" : "Copied ✓") : lang === "zh" ? "复制命令" : "Copy"}
            </button>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", flexWrap: "wrap", gap: 10, marginTop: 22 }}>
          <button className="hud-btn" onClick={onDismiss}>
            {lang === "zh" ? "返回终端查看日志" : "Inspect Terminal"}
          </button>
          <button className="hud-btn" onClick={onRestart}>
            {lang === "zh" ? "重玩当前关卡" : "Replay Case"}
          </button>
          {state.caseId === "case01" ? (
            <button
              className="hud-btn"
              style={{ borderColor: "#34d399", color: "#34d399", background: "rgba(52,211,153,0.12)" }}
              onClick={() => onSwitchCase("case02")}
            >
              {lang === "zh" ? "前往第 2 关：暗度陈仓 →" : "Proceed to Case 02 →"}
            </button>
          ) : (
            <button
              className="hud-btn"
              style={{ borderColor: "#38bdf8", color: "#38bdf8" }}
              onClick={() => onSwitchCase("case01")}
            >
              {lang === "zh" ? "← 返回第 1 关" : "← Back to Case 01"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
