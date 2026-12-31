import React from "react";
import { ALL_ENDINGS } from "../engine/progress";
import type { CaseId, EndingId, Lang } from "../engine/types";

interface EndingsGalleryModalProps {
  unlocked: EndingId[];
  lang: Lang;
  onClose: () => void;
  onJumpCase: (caseId: CaseId) => void;
  onClearArchive: () => void;
}

export const EndingsGalleryModal: React.FC<EndingsGalleryModalProps> = ({
  unlocked,
  lang,
  onClose,
  onJumpCase,
  onClearArchive,
}) => {
  const total = ALL_ENDINGS.length;
  const count = unlocked.length;
  const pct = Math.round((count / total) * 100);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Endings Archive">
      <div className="modal-card gallery-card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={{ fontFamily: "var(--mono)", fontSize: 11.5, letterSpacing: 2, color: "#38bdf8", fontWeight: 800 }}>
              {lang === "zh" ? "AEGIS-9 个人档案 // 本地持久存档" : "AEGIS-9 DOSSIER // LOCAL ARCHIVE"}
            </div>
            <h2 style={{ margin: "6px 0 0", fontSize: 22, color: "#ffffff" }}>
              {lang === "zh" ? `结局收集柜 (${count}/${total})` : `ENDINGS ARCHIVE (${count}/${total})`}
            </h2>
          </div>
          <button className="hud-btn" onClick={onClose}>
            {lang === "zh" ? "关闭" : "CLOSE"}
          </button>
        </div>

        <div className="gallery-progress-track">
          <div className="gallery-progress-fill" style={{ width: `${pct}%` }} />
        </div>

        <div className="gallery-grid">
          {ALL_ENDINGS.map((item) => {
            const isUnlocked = unlocked.includes(item.id);
            const toneColor =
              item.kind === "secret" ? "#fbbf24" : item.kind === "true" ? "#34d399" : "#ef4444";

            return (
              <div
                key={item.id}
                className={`gallery-item ${isUnlocked ? "unlocked" : ""} kind-${item.kind}`}
              >
                <div className="gallery-item-top">
                  <span style={{ color: isUnlocked ? toneColor : "#64748b", fontWeight: 800 }}>
                    {isUnlocked ? "✓" : "○"} #{item.code} · {item.label[lang]}
                  </span>
                  <button
                    className="gallery-jump-btn"
                    onClick={() => {
                      onJumpCase(item.caseId);
                      onClose();
                    }}
                  >
                    {item.caseId === "case01"
                      ? lang === "zh"
                        ? "第 1 关"
                        : "Case 01"
                      : item.caseId === "case02"
                        ? lang === "zh"
                          ? "第 2 关"
                          : "Case 02"
                        : item.caseId === "case03"
                          ? lang === "zh"
                            ? "第 3 关"
                            : "Case 03"
                          : item.caseId === "case04"
                            ? lang === "zh"
                              ? "第 4 关"
                              : "Case 04"
                            : item.caseId === "case05"
                              ? lang === "zh"
                                ? "第 5 关"
                                : "Case 05"
                              : item.caseId === "case06"
                                ? lang === "zh"
                                  ? "第 6 关"
                                  : "Case 06"
                                : item.caseId === "case07"
                                  ? lang === "zh"
                                    ? "第 7 关"
                                    : "Case 07"
                                  : item.caseId === "case08"
                                    ? lang === "zh"
                                      ? "第 8 关"
                                      : "Case 08"
                                    : lang === "zh"
                                      ? "第 9 关"
                                      : "Case 09"}
                  </button>
                </div>
                <div className="gallery-item-title" style={{ color: isUnlocked ? "#ffffff" : "#64748b" }}>
                  {isUnlocked ? item.title : lang === "zh" ? "??? [尚未解锁]" : "??? [LOCKED]"}
                </div>
                <div className="gallery-item-hint">
                  {item.hint[lang]}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18, gap: 10 }}>
          <span style={{ fontFamily: "var(--mono)", fontSize: 11.5, color: "var(--muted)" }}>
            {count === total
              ? lang === "zh"
                ? `★ 恭喜达成 ${total}/${total} 全结局收集！`
                : `★ 100% (${total}/${total}) Completion Achieved!`
              : lang === "zh"
                ? "解锁进度自动保存在本地浏览器 / 桌面端存储中。"
                : "Progress persists locally across browser & desktop sessions."}
          </span>
          {count > 0 && (
            <button className="hud-btn" style={{ color: "#fca5a5", borderColor: "rgba(239,68,68,0.4)" }} onClick={onClearArchive}>
              {lang === "zh" ? "清空收集记录" : "Clear Archive"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
