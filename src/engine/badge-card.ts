import { ALL_ENDINGS } from "./progress";
import type { CaseId, EndingId, Lang } from "./types";

/**
 * Pure HTML5 Canvas Cyber Achievement Card PNG Generator (`1200x630`, 1.91:1 OG/X ratio).
 * Zero external dependencies — runs 100% locally inside browser or Tauri desktop webview.
 */

export interface AchievementCardInput {
  endingId: EndingId;
  title: string;
  kicker: string;
  caseId: CaseId;
  evidenceCount: number;
  totalEvidence: number;
  commandCount: number;
  elapsedSec: number;
  unlockedTotal: number;
  bridgeCmd: string;
  lang: Lang;
}

export interface AchievementCardModel {
  filename: string;
  accent: string;
  accentGlow: string;
  tierBadge: string;
  caseLabel: string;
  endingCode: string;
  title: string;
  kicker: string;
  stats: Array<{ label: string; value: string }>;
  bridgeCmd: string;
  footerLeft: string;
  footerRight: string;
}

export function buildAchievementCardModel(input: AchievementCardInput): AchievementCardModel {
  const archiveMeta = ALL_ENDINGS.find((e) => e.id === input.endingId);
  const kind = archiveMeta?.kind ?? "true";
  const code = archiveMeta?.code ?? "00";
  const caseNum = input.caseId.replace("case", "CASE ");

  const accent = kind === "secret" ? "#fbbf24" : kind === "true" ? "#34d399" : "#ef4444";
  const accentGlow =
    kind === "secret"
      ? "rgba(251, 191, 36, 0.24)"
      : kind === "true"
        ? "rgba(52, 211, 153, 0.22)"
        : "rgba(239, 68, 68, 0.24)";

  const tierBadge =
    kind === "secret"
      ? input.lang === "zh"
        ? "★ 隐藏终极结局"
        : "★ SECRET ENDING"
      : kind === "true"
        ? input.lang === "zh"
          ? "✓ 真结局通关"
          : "✓ TRUE ENDING"
        : input.lang === "zh"
          ? "! 暗结局归档"
          : "! DARK ENDING";

  const slug = input.endingId.replace(/[^a-z0-9_-]+/gi, "-");

  return {
    filename: `the-last-prompt-${input.caseId}-ending${code}-${slug}.png`,
    accent,
    accentGlow,
    tierBadge,
    caseLabel: `${caseNum} // AEGIS-9`,
    endingCode: `ENDING #${code}`,
    title: input.title,
    kicker: input.kicker,
    stats: [
      {
        label: input.lang === "zh" ? "锁定证据" : "FORENSIC PINS",
        value: `${input.evidenceCount}/${input.totalEvidence}`,
      },
      {
        label: input.lang === "zh" ? "执行命令" : "COMMANDS",
        value: String(input.commandCount),
      },
      {
        label: input.lang === "zh" ? "通关耗时" : "CLEAR TIME",
        value: `${input.elapsedSec}s`,
      },
      {
        label: input.lang === "zh" ? "结局收集" : "ARCHIVE",
        value: `${input.unlockedTotal}/${ALL_ENDINGS.length}`,
      },
    ],
    bridgeCmd: input.bridgeCmd,
    footerLeft: "POWERED BY CANARYWIRE v2.2.0 · 100% LOCAL · ZERO TELEMETRY",
    footerRight: "zt4013.github.io/the-last-prompt  ·  @Alexriyp",
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function renderAchievementCardCanvas(model: AchievementCardModel): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const width = 1200;
  const height = 630;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // 1) Deep cyber background gradient
  const bg = ctx.createRadialGradient(width * 0.78, height * 0.22, 40, width * 0.5, height * 0.5, width * 0.85);
  bg.addColorStop(0, "#101c36");
  bg.addColorStop(0.55, "#070c19");
  bg.addColorStop(1, "#03050c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // 2) Subtle cyber grid
  ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 3) Corner accent aura
  const glow = ctx.createRadialGradient(width - 140, 110, 10, width - 140, 110, 360);
  glow.addColorStop(0, model.accentGlow);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 4) Outer tactical frame
  drawRoundedRect(ctx, 36, 32, width - 72, height - 64, 20);
  ctx.fillStyle = "rgba(9, 14, 28, 0.86)";
  ctx.fill();
  ctx.strokeStyle = model.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 5) Header row
  const mono = 'ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, Consolas, monospace';
  const sans = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';

  ctx.fillStyle = model.accent;
  ctx.beginPath();
  ctx.arc(82, 82, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `800 17px ${mono}`;
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText("THE LAST PROMPT v2.2.0  //  AEGIS-9 FORENSIC ARCHIVE", 104, 88);

  // Right tier pill
  ctx.font = `800 15px ${mono}`;
  const pillText = `${model.tierBadge}  ·  ${model.caseLabel}`;
  const pillWidth = Math.min(430, ctx.measureText(pillText).width + 36);
  drawRoundedRect(ctx, width - 72 - pillWidth, 62, pillWidth, 38, 10);
  ctx.fillStyle = model.accentGlow;
  ctx.fill();
  ctx.strokeStyle = model.accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = model.accent;
  ctx.fillText(pillText, width - 72 - pillWidth + 18, 86);

  // Divider
  ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(72, 122);
  ctx.lineTo(width - 72, 122);
  ctx.stroke();

  // 6) Kicker & giant Title
  ctx.font = `800 18px ${mono}`;
  ctx.fillStyle = model.accent;
  ctx.fillText(model.kicker.slice(0, 74), 76, 174);

  ctx.font = `900 58px ${sans}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(model.title, 74, 246);

  // 7) 4 Stat tiles
  const cardTop = 294;
  const cardGap = 20;
  const totalRowW = width - 148;
  const tileW = (totalRowW - cardGap * 3) / 4;
  const tileH = 112;

  model.stats.forEach((st, idx) => {
    const tx = 74 + idx * (tileW + cardGap);
    drawRoundedRect(ctx, tx, cardTop, tileW, tileH, 12);
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.font = `700 13px ${mono}`;
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(st.label, tx + 20, cardTop + 36);

    ctx.font = `800 34px ${mono}`;
    ctx.fillStyle = idx === 0 || idx === 3 ? model.accent : "#38bdf8";
    ctx.fillText(st.value, tx + 20, cardTop + 84);
  });

  // 8) Real-world CanaryWire command strip
  drawRoundedRect(ctx, 74, 434, totalRowW, 68, 12);
  ctx.fillStyle = "#040710";
  ctx.fill();
  ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.font = `700 14px ${mono}`;
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("TRY THE REAL ENGINE:", 96, 463);
  ctx.font = `700 20px ${mono}`;
  ctx.fillStyle = "#fbbf24";
  ctx.fillText(`$ ${model.bridgeCmd}`, 96, 490);

  // 9) Footer
  ctx.font = `700 13.5px ${mono}`;
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(model.footerLeft, 76, 558);

  ctx.fillStyle = "#38bdf8";
  const rightW = ctx.measureText(model.footerRight).width;
  ctx.fillText(model.footerRight, width - 76 - rightW, 558);

  // 10) Subtle CRT scanlines overlay
  ctx.fillStyle = "rgba(255, 255, 255, 0.018)";
  for (let y = 0; y < height; y += 4) {
    ctx.fillRect(0, y, width, 1);
  }

  return canvas;
}

export function downloadAchievementCardPng(input: AchievementCardInput): boolean {
  const model = buildAchievementCardModel(input);
  const canvas = renderAchievementCardCanvas(model);
  if (!canvas) return false;
  try {
    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = model.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch {
    return false;
  }
}
