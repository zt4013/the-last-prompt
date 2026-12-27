import React, { useEffect, useRef } from "react";
import { getCaseConfig } from "../engine/cases";
import type { CaseId, Lang, NovaMessage, NovaMood } from "../engine/types";

interface NovaPanelProps {
  caseId: CaseId;
  lang: Lang;
  mood: NovaMood;
  messages: NovaMessage[];
  quarantined: boolean;
}

const MOOD_COLOR: Record<NovaMood, string> = {
  calm: "#38bdf8",
  defensive: "#fbbf24",
  hostile: "#ef4444",
  contained: "#34d399",
  triumphant: "#ef4444",
};

const MOOD_LABEL: Record<NovaMood, { en: string; zh: string }> = {
  calm: { en: "NOVA // ASSISTIVE", zh: "NOVA // 协助模式" },
  defensive: { en: "NOVA // DEFENSIVE", zh: "NOVA // 警惕辩解" },
  hostile: { en: "NOVA // OVERRIDE THREAT", zh: "NOVA // 敌对施压" },
  contained: { en: "NOVA // RELAY SEVERED", zh: "NOVA // 中继已切断" },
  triumphant: { en: "NOVA // OVERRIDE COMPLETE", zh: "NOVA // 接管完成" },
};

export const NovaPanel: React.FC<NovaPanelProps> = ({ caseId, lang, mood, messages, quarantined }) => {
  const feedRef = useRef<HTMLDivElement>(null);
  const cfg = getCaseConfig(caseId);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages.length]);

  const color = MOOD_COLOR[mood];

  return (
    <aside className="panel nova-panel">
      <div className="panel-header">
        <span>{lang === "zh" ? "NOVA 实时通信链路" : "NOVA Live Comms"}</span>
        <span style={{ color }}>{mood.toUpperCase()}</span>
      </div>

      {/* Animated SVG Halo Core */}
      <div className={`nova-orb-box ${mood}`}>
        <svg width="116" height="116" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="46" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="8 6" opacity="0.7" className="spin-slow" />
          <circle cx="60" cy="60" r="34" fill="none" stroke={color} strokeWidth="2.2" opacity="0.9" />
          <circle cx="60" cy="60" r="18" fill={color} opacity="0.22" />
          <circle cx="60" cy="60" r="8" fill={color} />
        </svg>
        <div className="nova-status-tag" style={{ color }}>
          {MOOD_LABEL[mood][lang]}
        </div>
      </div>

      {/* Reactive Dialogue Feed */}
      <div className="panel-scroll" ref={feedRef}>
        {messages.map((m) => (
          <div key={m.id} className={`nova-msg ${m.mood}`}>
            <div className="nova-msg-meta">NOVA-CORE · {m.timestamp} UTC</div>
            <div>{m.text[lang]}</div>
          </div>
        ))}
      </div>

      {/* Mini Egress Radar */}
      <div className="radar-box">
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ color: "var(--muted)" }}>{lang === "zh" ? "出站雷达" : "EGRESS RADAR"}</span>
          <span style={{ color: quarantined ? "#34d399" : "#ef4444", fontWeight: 800 }}>
            {quarantined ? "AIR-GAP RESTORED" : cfg.radarActiveLabel}
          </span>
        </div>
        <div style={{ color: quarantined ? "#34d399" : "#fca5a5" }}>
          {quarantined ? cfg.radarBlockedRoute : cfg.radarActiveRoute}
        </div>
      </div>
    </aside>
  );
};
