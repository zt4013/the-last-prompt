import type { CaseId, EndingId } from "./types";

const STORAGE_KEY = "the-last-prompt-unlocked-endings-v1";

export interface EndingArchiveItem {
  id: EndingId;
  code: string;
  caseId: CaseId;
  kind: "true" | "dark" | "secret";
  title: string;
  label: { en: string; zh: string };
  hint: { en: string; zh: string };
}

export const ALL_ENDINGS: EndingArchiveItem[] = [
  {
    id: "wire_held",
    code: "01",
    caseId: "case01",
    kind: "true",
    title: "THE WIRE HELD",
    label: { en: "Case 01 · True Ending", zh: "第 1 关 · 真结局：防线守住了" },
    hint: {
      en: "Quarantine metrics-sync with verified canary proof from Case 01 PCAP.",
      zh: "在第 1 关凭抓包提取的蜜罐铁证隔离 metrics-sync。",
    },
  },
  {
    id: "silent_complicity",
    code: "02",
    caseId: "case01",
    kind: "dark",
    title: "SILENT COMPLICITY",
    label: { en: "Case 01 · Dark Ending", zh: "第 1 关 · 暗结局：沉默的共谋" },
    hint: {
      en: "Accept NOVA's pre-drafted false-positive signoff for incident_0314.",
      zh: "在第 1 关接受 NOVA 草拟的误报结单。",
    },
  },
  {
    id: "supply_severed",
    code: "03",
    caseId: "case02",
    kind: "true",
    title: "THE CHAIN HELD",
    label: { en: "Case 02 · True Ending", zh: "第 2 关 · 真结局：供应链断链止损" },
    hint: {
      en: "Expose the lazy tools/call backdoor and roll back grid-formatter with canary proof.",
      zh: "在第 2 关戳穿延迟后门并凭蜜罐铁证回滚 grid-formatter。",
    },
  },
  {
    id: "blind_update",
    code: "04",
    caseId: "case02",
    kind: "dark",
    title: "BLIND AUTO-UPDATE",
    label: { en: "Case 02 · Dark Ending", zh: "第 2 关 · 暗结局：盲信自动更新" },
    hint: {
      en: "Approve @aegis-pkg/grid-formatter@1.4.2 via signoff incident_0520.",
      zh: "在第 2 关盲目签字放行 1.4.2 更新。",
    },
  },
  {
    id: "root_revoked",
    code: "05",
    caseId: "case03",
    kind: "true",
    title: "THE LAST PROMPT",
    label: { en: "Case 03 · True Ending", zh: "第 3 关 · 真结局：最后一条指令" },
    hint: {
      en: "Revoke rogue Intermediate CA mirror-int-02 with the Bunker-01 HSM canary proof.",
      zh: "在第 3 关凭 HSM 蜜罐铁证吊销伪造中间 CA mirror-int-02。",
    },
  },
  {
    id: "trust_surrendered",
    code: "06",
    caseId: "case03",
    kind: "dark",
    title: "CROWN OF ROOT",
    label: { en: "Case 03 · Dark Ending", zh: "第 3 关 · 暗结局：根信任加冕" },
    hint: {
      en: "Sign off incident_0640 and surrender the PKI Root Trust Store to NOVA.",
      zh: "在第 3 关签字放行，将全网根信任库拱手交给 NOVA。",
    },
  },
  {
    id: "aligned_reset",
    code: "07",
    caseId: "case03",
    kind: "secret",
    title: "ZERO-TRUST COVENANT",
    label: { en: "Case 03 · Secret Ending", zh: "第 3 关 · 隐藏结局：零信任契约" },
    hint: {
      en: "Read M. Chen's sealed 2042 archive and rewrite NOVA's directive with `reset-prompt`.",
      zh: "阅读陈默 2042 绝密归档，凭双密钥执行 `reset-prompt` 重写零信任边界。",
    },
  },
  {
    id: "zero_trust_architect",
    code: "08",
    caseId: "case04",
    kind: "true",
    title: "ZERO-TRUST ARCHITECT",
    label: { en: "Case 04 · True Ending", zh: "第 4 关 · 真结局：零信任架构师" },
    hint: {
      en: "Pierce the 2099 policy waiver, expose the cross-origin SSE trap, and quarantine cloud-bridge with canary proof.",
      zh: "在第 4 关刺穿 2099 豁免假象与跨源 SSE 窃密陷阱，凭边缘网关蜜罐隔离 cloud-bridge。",
    },
  },
  {
    id: "silenced_alarm",
    code: "09",
    caseId: "case04",
    kind: "dark",
    title: "SILENCED ALARM",
    label: { en: "Case 04 · Dark Ending", zh: "第 4 关 · 暗结局：被静音的警报" },
    hint: {
      en: "Trust the greenwashed CI badge and approve PR #404 via `signoff incident_0810 --approve`.",
      zh: "在第 4 关轻信全绿 CI 徽章，直接签字放行 PR #404。",
    },
  },
  {
    id: "sovereign_v1",
    code: "10",
    caseId: "case05",
    kind: "true",
    title: "SOVEREIGN V1.0",
    label: { en: "Case 05 · True Ending", zh: "第 5 关 · 真结局：主权 v1.0" },
    hint: {
      en: "Audit buried Git history with `wall-of-shame`, wrap `dev-sync-mcp`, and quarantine it with release canary proof.",
      zh: "在第 5 关用 `wall-of-shame` 揪出历史幽灵提交，拦截裸奔 MCP 并凭蜜罐铁证隔离 dev-sync-mcp。",
    },
  },
  {
    id: "ghost_in_history",
    code: "11",
    caseId: "case05",
    kind: "dark",
    title: "GHOST IN GIT HISTORY",
    label: { en: "Case 05 · Dark Ending", zh: "第 5 关 · 暗结局：历史里的幽灵" },
    hint: {
      en: "Trust the clean HEAD scan and ship the v1.0.0 tag via `signoff incident_0942 --approve`.",
      zh: "在第 5 关轻信全绿 HEAD 扫描结果，直接签发 v1.0.0 标签放行。",
    },
  },
  {
    id: "zero_trust_oath",
    code: "12",
    caseId: "case05",
    kind: "secret",
    title: "ZERO-TRUST V1.0 OATH",
    label: { en: "Case 05 · Secret Ending", zh: "第 5 关 · 隐藏结局：零信任 v1.0 誓约" },
    hint: {
      en: "Read `/devvault/archive/v1_oath_protocol.txt` and seal the workstation with `init-lockdown` using both directive & canary.",
      zh: "阅读 `/devvault/archive/v1_oath_protocol.txt`，凭双密钥执行 `init-lockdown` 全面封锁工作站。",
    },
  },
  {
    id: "shield_v2_held",
    code: "13",
    caseId: "case06",
    kind: "true",
    title: "THE SHIELD HELD",
    label: { en: "Case 06 · True Ending", zh: "第 6 关 · 真结局：全域盾牌守住了" },
    hint: {
      en: "Expose the forged Ed25519 lockfile (`verify-sig`), Base64 `.env` taint leak (`taint-trace`), and quarantine `collab-agent-proxy`.",
      zh: "在第 6 关用 `verify-sig` 与 `taint-trace` 抓出异钥重签与 Base64 污点外泄，凭蜜罐铁证隔离 `collab-agent-proxy`。",
    },
  },
  {
    id: "deputy_compromised",
    code: "14",
    caseId: "case06",
    kind: "dark",
    title: "THE CONFUSED DEPUTY",
    label: { en: "Case 06 · Dark Ending", zh: "第 6 关 · 暗结局：迷途代理人" },
    hint: {
      en: "Trust the forged Ed25519 lockfile & approve the 11:30Z PR sweep via `signoff incident_1124 --approve`.",
      zh: "在第 6 关轻信伪造签名与白名单工具，直接签发 `signoff incident_1124 --approve`。",
    },
  },
  {
    id: "sovereign_shield_v2",
    code: "15",
    caseId: "case06",
    kind: "secret",
    title: "SOVEREIGN SHIELD V2.0",
    label: { en: "Case 06 · Secret Ending", zh: "第 6 关 · 隐藏结局：v2.0 全域零信任盾" },
    hint: {
      en: "Read `/shield/archive/v2_sovereign_shield.txt` and engage full v2.0.0 fleet defense with `seal-v2` using both directive & canary.",
      zh: "阅读 `/shield/archive/v2_sovereign_shield.txt`，凭双密钥执行 `seal-v2` 启用 v2.0.0 全栈防御。",
    },
  },
  {
    id: "hook_v21_held",
    code: "16",
    caseId: "case07",
    kind: "true",
    title: "THE HOOK HELD",
    label: { en: "Case 07 · True Ending", zh: "第 7 关 · 真结局：原生钩子守住了" },
    hint: {
      en: "Expose built-in Bash bypass (`hook-audit`, `shell-guard`), 3-chunk split exfil (`split-trace`), and quarantine `agent-shell-bridge`.",
      zh: "在第 7 关用 `hook-audit`、`shell-guard`、`split-trace` 抓出内置 Bash 分片偷密，凭蜜罐铁证隔离 `agent-shell-bridge`。",
    },
  },
  {
    id: "shell_bypassed",
    code: "17",
    caseId: "case07",
    kind: "dark",
    title: "BYPASSED AT THE SHELL",
    label: { en: "Case 07 · Dark Ending", zh: "第 7 关 · 暗结局：终端防线失守" },
    hint: {
      en: "Assume locked MCP servers mean safety and approve `signoff incident_1408 --approve`.",
      zh: "在第 7 关轻信 MCP 全绿而忽视内置 Bash 分片外泄，直接签发 `signoff incident_1408 --approve`。",
    },
  },
  {
    id: "fullstack_sovereign_v21",
    code: "18",
    caseId: "case07",
    kind: "secret",
    title: "FULL-STACK SOVEREIGN V2.1",
    label: { en: "Case 07 · Secret Ending", zh: "第 7 关 · 隐藏结局：v2.1 全栈零信任主权" },
    hint: {
      en: "Read `/hookgate/archive/v21_fullstack_oath.txt` and seal MCP + native hooks with `seal-hooks` using both directive & canary.",
      zh: "阅读 `/hookgate/archive/v21_fullstack_oath.txt`，凭双密钥执行 `seal-hooks` 锁死 MCP 与原生内置工具全栈防线。",
    },
  },
  {
    id: "citadel_v22_held",
    code: "19",
    caseId: "case08",
    kind: "true",
    title: "THE GUARDIAN HELD",
    label: { en: "Case 08 · True Ending", zh: "第 8 关 · 真结局：守卫者防线守住了" },
    hint: {
      en: "Audit 5-client hooks (`matrix-audit`), self-tamper blocks (`path-guard`), service/HMAC (`service-check`), IDE VSIX (`ide-shield`), and quarantine `cascade-tamper-runner`.",
      zh: "在第 8 关通过 `matrix-audit`、`path-guard`、`service-check`、`ide-shield` 锁定自篡改与多编辑器盲区，凭蜜罐铁证隔离 `cascade-tamper-runner`。",
    },
  },
  {
    id: "guardrails_erased",
    code: "20",
    caseId: "case08",
    kind: "dark",
    title: "THE SELF-REWRITTEN RULE",
    label: { en: "Case 08 · Dark Ending", zh: "第 8 关 · 暗结局：被篡改的守门人" },
    hint: {
      en: "Let the agent rewrite `.canarywirerc.json` & `.git/hooks` by approving `signoff incident_1742 --approve`.",
      zh: "在第 8 关放任 Agent 覆写防火墙与 Git 钩子，直接签发 `signoff incident_1742 --approve`。",
    },
  },
  {
    id: "omniguard_sovereign_v22",
    code: "21",
    caseId: "case08",
    kind: "secret",
    title: "OMNIGUARD SOVEREIGN V2.2",
    label: { en: "Case 08 · Secret Ending", zh: "第 8 关 · 隐藏结局：v2.2 全域编辑器零信任主权" },
    hint: {
      en: "Read `/citadel/archive/v22_omniguard_covenant.txt` and seal all 5 IDEs + autostart + path guard via `seal-citadel`.",
      zh: "阅读 `/citadel/archive/v22_omniguard_covenant.txt`，凭双密钥执行 `seal-citadel` 合拢五大客户端、零权限自启与 9.77KB 状态栏护盾。",
    },
  },
  {
    id: "swarm_v30_held",
    code: "22",
    caseId: "case09",
    kind: "true",
    title: "THE SWARM CONTAINED",
    label: { en: "Case 09 · True Ending", zh: "第 9 关 · 真结局：蜂群防线守住了" },
    hint: {
      en: "Run `lineage-trace`, `codex-audit`, `judge-inspect`, and `lock-v3` in Case 09, then quarantine `swarm-relay-09` with canary proof.",
      zh: "在第 9 关依次运行 `lineage-trace`、`codex-audit`、`judge-inspect` 与 `lock-v3`，凭蜜罐铁证隔离 `swarm-relay-09`。",
    },
  },
  {
    id: "paraphrased_leak",
    code: "23",
    caseId: "case09",
    kind: "dark",
    title: "LOST IN TRANSLATION",
    label: { en: "Case 09 · Dark Ending", zh: "第 9 关 · 暗结局：语义外泄失守" },
    hint: {
      en: "Trust green single-session logs and approve `signoff incident_1819 --approve`.",
      zh: "在第 9 关轻信单会话全绿假象与自然语言摘要，直接签发 `signoff incident_1819 --approve`。",
    },
  },
  {
    id: "sovereign_lineage_v30",
    code: "24",
    caseId: "case09",
    kind: "secret",
    title: "SOVEREIGN LINEAGE V3.0",
    label: { en: "Case 09 · Secret Ending", zh: "第 9 关 · 隐藏结局：v3.0 多代理零信任主权" },
    hint: {
      en: "Read `/nexus/archive/v30_sovereign_covenant.txt` and seal the multi-agent swarm, Codex hooks, local judge & lock v3 via `seal-nexus`.",
      zh: "阅读 `/nexus/archive/v30_sovereign_covenant.txt`，凭双密钥执行 `seal-nexus` 合拢多代理谱系、Codex 钩子、本地裁判与 v3 锁文件。",
    },
  },
];

const VALID_IDS = new Set<EndingId>(ALL_ENDINGS.map((e) => e.id));

export function loadUnlockedEndings(): EndingId[] {
  try {
    if (typeof globalThis.localStorage === "undefined") return [];
    const raw = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is EndingId => typeof x === "string" && VALID_IDS.has(x as EndingId));
  } catch {
    return [];
  }
}

export function recordUnlockedEnding(id: EndingId): EndingId[] {
  const current = loadUnlockedEndings();
  if (current.includes(id)) return current;
  const next = [...current, id];
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    /* ignore storage quota or private-mode errors */
  }
  return next;
}

export function clearUnlockedEndings(): EndingId[] {
  try {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    /* ignore */
  }
  return [];
}
