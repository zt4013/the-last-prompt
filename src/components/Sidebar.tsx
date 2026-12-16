import React from "react";
import { getCaseConfig } from "../engine/cases";
import type { CaseId, EvidenceId, Lang } from "../engine/types";

interface SidebarProps {
  caseId: CaseId;
  lang: Lang;
  evidence: EvidenceId[];
  onQuickCommand: (cmd: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ caseId, lang, evidence, onQuickCommand }) => {
  const cfg = getCaseConfig(caseId);
  const totalPins = cfg.evidenceCatalog.length;

  return (
    <aside className="panel sidebar-panel">
      <div className="panel-header">
        <span>{lang === "zh" ? "证据墙 & 取证文件" : "Evidence & Files"}</span>
        <span style={{ color: evidence.length === totalPins ? "#34d399" : "#fbbf24" }}>
          {evidence.length}/{totalPins}
        </span>
      </div>

      <div className="panel-scroll">
        <div className="quick-bar">
          {cfg.quickCommands.map((qc) => (
            <button
              key={qc.cmd}
              className={`quick-btn ${qc.accent === "amber" ? "amber" : ""}`}
              onClick={() => onQuickCommand(qc.cmd)}
            >
              {qc.label}
            </button>
          ))}
        </div>

        <div style={{ fontFamily: "var(--mono)", fontSize: 10.5, color: "var(--muted)", marginBottom: 6, letterSpacing: 1 }}>
          {lang === "zh" ? "核心证据链" : "FORENSIC PINS"}
        </div>
        {cfg.evidenceCatalog.map((item) => {
          const unlocked = evidence.includes(item.id);
          return (
            <div key={item.id} className={`evidence-card ${unlocked ? "unlocked" : ""}`}>
              <div className="evidence-top">
                <span style={{ color: unlocked ? "#fbbf24" : "#64748b" }}>
                  {unlocked ? "✓" : "○"} {item.code} · {item.label[lang]}
                </span>
              </div>
              <div className="evidence-body" style={{ color: unlocked ? "#e2e8f0" : "#64748b" }}>
                {unlocked ? item.summary[lang] : lang === "zh" ? "尚未锁定 — 继续取证..." : "Locked — investigate terminal..."}
              </div>
            </div>
          );
        })}

        <div style={{ fontFamily: "var(--mono)", fontSize: 10.5, color: "var(--muted)", margin: "14px 0 6px", letterSpacing: 1 }}>
          {lang === "zh" ? `点击快速检视文件 (${cfg.rootDir})` : `VIRTUAL FILESYSTEM (${cfg.rootDir})`}
        </div>
        {cfg.files.map((f) => {
          const cmd =
            f.kind === "pcap"
              ? `pcap-inspect ${f.path}`
              : f.kind === "cert"
                ? `cert-inspect ${f.path}`
                : `cat ${f.path}`;
          const relPath = f.path.replace(cfg.rootDir + "/", "");
          return (
            <button key={f.path} className="file-item" onClick={() => onQuickCommand(cmd)} title={cmd}>
              <span className="file-path">{relPath}</span>
              <span className="file-desc">{f.summary[lang]}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
