export { EVIDENCE_CATALOG, INITIAL_NOVA_MESSAGES, NOVA_REACTIONS } from "./case01";
export { createInitialGameState, formatCaseClock, getSmartHint } from "./cases";
export type { EvidenceMeta } from "./types";

export function formatClock(clockSeconds: number): string {
  const baseMin = 14;
  const totalSec = clockSeconds;
  const min = baseMin + Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `03:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
