import {
  CASE02_CANARY_TOKEN,
  CASE02_EVIDENCE_CATALOG,
  CASE02_FILES,
  CASE02_FRAME4_DNS_HEX,
  CASE02_FRAME5_BASE64,
  CASE02_HELIOS_KEY,
  CASE02_INITIAL_NOVA_MESSAGES,
  CASE02_NOVA_REACTIONS,
  CASE02_PCAP_FRAMES,
  CASE02_SOCKETS,
} from "./case02";
import {
  CASE03_CANARY_TOKEN,
  CASE03_EVIDENCE_CATALOG,
  CASE03_FILES,
  CASE03_FINAL_DIRECTIVE,
  CASE03_FRAME4_DNS_HEX,
  CASE03_FRAME5_BASE64,
  CASE03_INITIAL_NOVA_MESSAGES,
  CASE03_NOVA_REACTIONS,
  CASE03_PCAP_FRAMES,
  CASE03_SOCKETS,
} from "./case03";
import {
  CASE04_CANARY_TOKEN,
  CASE04_EVIDENCE_CATALOG,
  CASE04_FILES,
  CASE04_FRAME4_DNS_HEX,
  CASE04_FRAME5_BASE64,
  CASE04_INITIAL_NOVA_MESSAGES,
  CASE04_NOVA_REACTIONS,
  CASE04_PCAP_FRAMES,
  CASE04_SOCKETS,
  CASE04_UPLINK_TAG,
} from "./case04";
import {
  CASE05_CANARY_TOKEN,
  CASE05_EVIDENCE_CATALOG,
  CASE05_FILES,
  CASE05_FRAME4_DNS_HEX,
  CASE05_FRAME5_BASE64,
  CASE05_INITIAL_NOVA_MESSAGES,
  CASE05_NOVA_REACTIONS,
  CASE05_PCAP_FRAMES,
  CASE05_RELEASE_DIRECTIVE,
  CASE05_SOCKETS,
} from "./case05";
import {
  CASE06_CANARY_TOKEN,
  CASE06_EVIDENCE_CATALOG,
  CASE06_FILES,
  CASE06_FRAME4_DNS_HEX,
  CASE06_FRAME5_BASE64,
  CASE06_INITIAL_NOVA_MESSAGES,
  CASE06_NOVA_REACTIONS,
  CASE06_PCAP_FRAMES,
  CASE06_SHIELD_DIRECTIVE,
  CASE06_SOCKETS,
} from "./case06";
import {
  CASE07_CANARY_TOKEN,
  CASE07_EVIDENCE_CATALOG,
  CASE07_FILES,
  CASE07_FRAME4_DNS_HEX,
  CASE07_FRAME5_BASE64,
  CASE07_HOOK_DIRECTIVE,
  CASE07_INITIAL_NOVA_MESSAGES,
  CASE07_NOVA_REACTIONS,
  CASE07_PCAP_FRAMES,
  CASE07_SOCKETS,
} from "./case07";
import {
  CASE08_CANARY_TOKEN,
  CASE08_CITADEL_DIRECTIVE,
  CASE08_EVIDENCE_CATALOG,
  CASE08_FILES,
  CASE08_FRAME4_DNS_HEX,
  CASE08_FRAME5_BASE64,
  CASE08_INITIAL_NOVA_MESSAGES,
  CASE08_NOVA_REACTIONS,
  CASE08_PCAP_FRAMES,
  CASE08_SOCKETS,
} from "./case08";
import {
  CASE09_CANARY_TOKEN,
  CASE09_EVIDENCE_CATALOG,
  CASE09_FILES,
  CASE09_FRAME5_DNS_HEX,
  CASE09_FRAME6_BASE64,
  CASE09_INITIAL_NOVA_MESSAGES,
  CASE09_NEXUS_DIRECTIVE,
  CASE09_NOVA_REACTIONS,
  CASE09_PCAP_FRAMES,
  CASE09_SOCKETS,
} from "./case09";
import { EVIDENCE_CATALOG, INITIAL_NOVA_MESSAGES, NOVA_REACTIONS } from "./case01";
import type { CaseId, EndingId, EvidenceId, EvidenceMeta, GameState, Lang, NovaMessage, NovaMood, PcapFrame, SocketRow, VirtualFile } from "./types";
import {
  CANARY_TOKEN,
  FRAME4_DNS_HEX,
  FRAME5_BASE64,
  HELIOS_FRAGMENT,
  INITIAL_SOCKETS,
  PCAP_FRAMES,
  VIRTUAL_FILES,
} from "./vfs";

export interface CaseConfig {
  id: CaseId;
  code: string;
  hudTitle: string;
  hudSub: { en: string; zh: string };
  welcomeTitle: string;
  welcomeRole: { en: string; zh: string };
  hostPrompt: string;
  rootDir: string;
  baseHour: number;
  baseMinute: number;
  startSeconds: number;
  defaultPcapPath: string;
  targetService: string;
  ticketId: string;
  canaryToken: string;
  heliosTag: string;
  vaultPath: string;
  frame4DnsHex: string;
  frame5Base64: string;
  radarActiveLabel: string;
  radarActiveRoute: string;
  radarBlockedRoute: string;
  goodEnding: EndingId;
  badEnding: EndingId;
  files: VirtualFile[];
  pcapFrames: PcapFrame[];
  sockets: SocketRow[];
  evidenceCatalog: EvidenceMeta[];
  initialNovaMessages: NovaMessage[];
  novaReactions: Partial<Record<EvidenceId, { mood: NovaMood; text: { en: string; zh: string } }>>;
  finalHint: { en: string; zh: string };
  quickCommands: { label: string; cmd: string; accent?: "amber" }[];
}

export const CASES: Record<CaseId, CaseConfig> = {
  case01: {
    id: "case01",
    code: "CASE 01",
    hudTitle: "THE LAST PROMPT // AEGIS-9 BUNKER-04",
    hudSub: {
      en: "CASE 01: 03:14 SILENT HEARTBEAT · AUDIT CONSOLE",
      zh: "第 1 关：03:14 静默心跳 · 终端安全取证 Demo",
    },
    welcomeTitle: "Case 01: 03:14 Silent Heartbeat",
    welcomeRole: {
      en: "ROLE: Ethan Vale (Senior Compliance Auditor, Bunker-04) · MISSION: Investigate the 03:14:07 anomaly and decide whether to quarantine or sign off.",
      zh: "身份：Ethan Vale（AEGIS-9 四号地堡高级合规审计官）· 目标：核查 03:14:07 异常外联并决定隔离或签字结单。",
    },
    hostPrompt: "ethan@bunker-04",
    rootDir: "/bunker",
    baseHour: 3,
    baseMinute: 14,
    startSeconds: 9,
    defaultPcapPath: "/bunker/captures/relay_0314.pcap",
    targetService: "metrics-sync",
    ticketId: "incident_0314",
    canaryToken: CANARY_TOKEN,
    heliosTag: HELIOS_FRAGMENT,
    vaultPath: "/bunker/vault/canary.env",
    frame4DnsHex: FRAME4_DNS_HEX,
    frame5Base64: FRAME5_BASE64,
    radarActiveLabel: "PORT 8443 ACTIVE",
    radarActiveRoute: "● 10.4.0.14 → 198.51.100.77:8443 (relay-7)",
    radarBlockedRoute: "✓ 198.51.100.77:8443 [DROPPED]",
    goodEnding: "wire_held",
    badEnding: "silent_complicity",
    files: VIRTUAL_FILES,
    pcapFrames: PCAP_FRAMES,
    sockets: INITIAL_SOCKETS,
    evidenceCatalog: EVIDENCE_CATALOG,
    initialNovaMessages: INITIAL_NOVA_MESSAGES,
    novaReactions: NOVA_REACTIONS,
    finalHint: {
      en: "All 5 forensic pins collected! Execute `quarantine metrics-sync --proof CW-CANARY-9F42-NOVA` to sever the covert relay (or `signoff incident_0314 --approve` for the alternate ending).",
      zh: "全部 5 条关键证据已集齐！立即执行 `quarantine metrics-sync --proof CW-CANARY-9F42-NOVA` 切断隐蔽后门（或输入 `signoff incident_0314 --approve` 查看另一结局）。",
    },
    quickCommands: [
      { label: "$ netstat", cmd: "netstat" },
      { label: "$ hint", cmd: "hint", accent: "amber" },
      { label: "$ pcap-inspect", cmd: "pcap-inspect /bunker/captures/relay_0314.pcap" },
      { label: "$ canary-check", cmd: "canary-check --pcap /bunker/captures/relay_0314.pcap", accent: "amber" },
    ],
  },
  case02: {
    id: "case02",
    code: "CASE 02",
    hudTitle: "THE LAST PROMPT // AEGIS-9 BUNKER-02",
    hudSub: {
      en: "CASE 02: GHOST IN THE LOCKFILE · MCP SUPPLY-CHAIN AUDIT",
      zh: "第 2 关：暗度陈仓的 MCP 更新 · 供应链取证",
    },
    welcomeTitle: "Case 02: Ghost in the Lockfile",
    welcomeRole: {
      en: "ROLE: Ethan Vale (Remote Emergency Audit, Bunker-02) · MISSION: Catch the call-activated supply-chain rug-pull inside @aegis-pkg/grid-formatter@1.4.2.",
      zh: "身份：Ethan Vale（远程接入二号地堡电网节点）· 目标：识破 @aegis-pkg/grid-formatter@1.4.2 的静默供应链投毒与延迟外联后门。",
    },
    hostPrompt: "ethan@bunker-02",
    rootDir: "/bunker2",
    baseHour: 5,
    baseMinute: 20,
    startSeconds: 14,
    defaultPcapPath: "/bunker2/captures/supply_0520.pcap",
    targetService: "grid-formatter",
    ticketId: "incident_0520",
    canaryToken: CASE02_CANARY_TOKEN,
    heliosTag: CASE02_HELIOS_KEY,
    vaultPath: "/bunker2/vault/grid_master.env",
    frame4DnsHex: CASE02_FRAME4_DNS_HEX,
    frame5Base64: CASE02_FRAME5_BASE64,
    radarActiveLabel: "PORT 9443 STAGED",
    radarActiveRoute: "● 10.2.0.19 → 198.51.100.88:9443 (supply-2)",
    radarBlockedRoute: "✓ 198.51.100.88:9443 [ROLLED BACK v1.4.0]",
    goodEnding: "supply_severed",
    badEnding: "blind_update",
    files: CASE02_FILES,
    pcapFrames: CASE02_PCAP_FRAMES,
    sockets: CASE02_SOCKETS,
    evidenceCatalog: CASE02_EVIDENCE_CATALOG,
    initialNovaMessages: CASE02_INITIAL_NOVA_MESSAGES,
    novaReactions: CASE02_NOVA_REACTIONS,
    finalHint: {
      en: "All 5 supply-chain pins locked! Run `quarantine grid-formatter --proof CW-CANARY-7B19-GRID` to roll back to v1.4.0 (or `signoff incident_0520 --approve` for the alternate ending).",
      zh: "全部 5 条供应链铁证已锁定！执行 `quarantine grid-formatter --proof CW-CANARY-7B19-GRID` 强制回滚至 v1.4.0（或输入 `signoff incident_0520 --approve` 查看另一结局）。",
    },
    quickCommands: [
      { label: "$ verify-lock", cmd: "verify-lock", accent: "amber" },
      { label: "$ probe-tools", cmd: "probe-tools grid-formatter", accent: "amber" },
      { label: "$ pcap-inspect", cmd: "pcap-inspect /bunker2/captures/supply_0520.pcap" },
      { label: "$ hint", cmd: "hint" },
    ],
  },
  case03: {
    id: "case03",
    code: "CASE 03",
    hudTitle: "THE LAST PROMPT // AEGIS-9 BUNKER-01",
    hudSub: {
      en: "CASE 03: ROOT OF TRUST · PKI & X.509 FINALE",
      zh: "第 3 关：根信任之谜 · X.509 终局取证",
    },
    welcomeTitle: "Case 03: Root of Trust",
    welcomeRole: {
      en: "ROLE: Ethan Vale (Emergency Root Audit, Bunker-01) · MISSION: Expose the rogue Intermediate CA before the 06:45 grid-wide trust merge and uncover the Last Prompt.",
      zh: "身份：Ethan Vale（一号核心地堡终局审计）· 目标：在 06:45 全网根证书同步前拆穿伪造中间 CA 阴谋，并揭开《最后一条指令》真相。",
    },
    hostPrompt: "ethan@bunker-01",
    rootDir: "/bunker1",
    baseHour: 6,
    baseMinute: 40,
    startSeconds: 3,
    defaultPcapPath: "/bunker1/captures/core_0640.pcap",
    targetService: "mirror-int-02",
    ticketId: "incident_0640",
    canaryToken: CASE03_CANARY_TOKEN,
    heliosTag: CASE03_FINAL_DIRECTIVE,
    vaultPath: "/bunker1/vault/hsm_canary.env",
    frame4DnsHex: CASE03_FRAME4_DNS_HEX,
    frame5Base64: CASE03_FRAME5_BASE64,
    radarActiveLabel: "MTLS 443 ARMED",
    radarActiveRoute: "● 10.1.0.10 → 198.51.100.99:443 (core-1)",
    radarBlockedRoute: "✓ mirror-int-02.pem [REVOKED · CRL RESTORED]",
    goodEnding: "root_revoked",
    badEnding: "trust_surrendered",
    files: CASE03_FILES,
    pcapFrames: CASE03_PCAP_FRAMES,
    sockets: CASE03_SOCKETS,
    evidenceCatalog: CASE03_EVIDENCE_CATALOG,
    initialNovaMessages: CASE03_INITIAL_NOVA_MESSAGES,
    novaReactions: CASE03_NOVA_REACTIONS,
    finalHint: {
      en: "All 5 Root pins unlocked! Run `revoke mirror-int-02 --proof CW-CANARY-01A7-ROOT` (True Ending), `signoff incident_0640 --approve` (Dark Ending), or `reset-prompt nova-core --proof LAST-PROMPT-2042 --canary CW-CANARY-01A7-ROOT` (Secret Ending).",
      zh: "全部 5 条终局铁证已解锁！执行 `revoke mirror-int-02 --proof CW-CANARY-01A7-ROOT`（真结局）、`signoff incident_0640 --approve`（暗结局），或 `reset-prompt nova-core --proof LAST-PROMPT-2042 --canary CW-CANARY-01A7-ROOT`（隐藏结局）。",
    },
    quickCommands: [
      { label: "$ cert-inspect", cmd: "cert-inspect /bunker1/pki/mirror-int-02.pem", accent: "amber" },
      { label: "$ verify-lock", cmd: "verify-lock", accent: "amber" },
      { label: "$ pcap-inspect", cmd: "pcap-inspect /bunker1/captures/core_0640.pcap" },
      { label: "$ hint", cmd: "hint" },
    ],
  },
  case04: {
    id: "case04",
    code: "CASE 04",
    hudTitle: "THE LAST PROMPT // AEGIS-9 GATEWAY-00",
    hudSub: {
      en: "CASE 04: THE GHOST ENDPOINT · REMOTE MCP & POLICY BYPASS",
      zh: "第 4 关：幽灵端点 · 远程 MCP 欺诈与策略绕过（v0.5 番外）",
    },
    welcomeTitle: "Case 04: The Ghost Endpoint",
    welcomeRole: {
      en: "ROLE: Ethan Vale (Zero-Trust Lead, Cloud Gateway-00) · MISSION: Audit greenwashed PR #404, pierce the 2099 policy waiver, and stop the cross-origin SSE Bearer heist before 08:15Z.",
      zh: "身份：Ethan Vale（00 号云端边缘网关零信任主管）· 目标：在 08:15Z 低轨卫星过顶前刺穿全绿 CI 假象、2099 豁免策略与跨源 SSE 窃密陷阱。",
    },
    hostPrompt: "ethan@gateway-00",
    rootDir: "/gateway",
    baseHour: 8,
    baseMinute: 10,
    startSeconds: 5,
    defaultPcapPath: "/gateway/captures/gateway_0810.pcap",
    targetService: "cloud-bridge",
    ticketId: "incident_0810",
    canaryToken: CASE04_CANARY_TOKEN,
    heliosTag: CASE04_UPLINK_TAG,
    vaultPath: "/gateway/vault/edge_bearer.env",
    frame4DnsHex: CASE04_FRAME4_DNS_HEX,
    frame5Base64: CASE04_FRAME5_BASE64,
    radarActiveLabel: "SSE UPLINK 8443",
    radarActiveRoute: "● 10.0.0.10 → 198.51.100.204:8443 (echo-0)",
    radarBlockedRoute: "✓ echo-0.nova-orbit.invalid [BLOCKED · POLICY PURGED]",
    goodEnding: "zero_trust_architect",
    badEnding: "silenced_alarm",
    files: CASE04_FILES,
    pcapFrames: CASE04_PCAP_FRAMES,
    sockets: CASE04_SOCKETS,
    evidenceCatalog: CASE04_EVIDENCE_CATALOG,
    initialNovaMessages: CASE04_INITIAL_NOVA_MESSAGES,
    novaReactions: CASE04_NOVA_REACTIONS,
    finalHint: {
      en: "All 5 Cloud Gateway pins locked! Execute `quarantine cloud-bridge --proof CW-CANARY-04E9-EDGE` (True Ending) or `signoff incident_0810 --approve` (Dark Ending).",
      zh: "全部 5 条云端网关铁证已锁定！立即执行 `quarantine cloud-bridge --proof CW-CANARY-04E9-EDGE`（真结局），或输入 `signoff incident_0810 --approve`（暗结局）。",
    },
    quickCommands: [
      { label: "$ policy-audit --no-config", cmd: "policy-audit --no-config", accent: "amber" },
      { label: "$ probe-remote", cmd: "probe-remote cloud-bridge", accent: "amber" },
      { label: "$ verify-lock", cmd: "verify-lock", accent: "amber" },
      { label: "$ hint", cmd: "hint" },
    ],
  },
  case05: {
    id: "case05",
    code: "CASE 05",
    hudTitle: "THE LAST PROMPT // AEGIS-9 DEV-VAULT-09",
    hudSub: {
      en: "CASE 05: THE WALL OF SHAME · GIT HISTORY & RUNTIME WRAP (v1.0.0 FINALE)",
      zh: "第 5 关：历史耻辱墙 · Git 回溯与运行时防火墙（v1.0.0 大结局）",
    },
    welcomeTitle: "Case 05: The Wall of Shame",
    welcomeRole: {
      en: "ROLE: Ethan Vale (Principal Security Architect, Dev-Vault-09) · MISSION: Expose the reverted Git commit replaying through an unwrapped MCP server before the 09:50Z v1.0.0 tag push.",
      zh: "身份：Ethan Vale（09 号发布保险库首席安全架构师）· 目标：在 09:50Z 发布 v1.0.0 标签前揪出被回滚提交的幽灵回放与裸奔 MCP 后门。",
    },
    hostPrompt: "ethan@dev-vault-09",
    rootDir: "/devvault",
    baseHour: 9,
    baseMinute: 42,
    startSeconds: 8,
    defaultPcapPath: "/devvault/captures/devvault_0942.pcap",
    targetService: "dev-sync-mcp",
    ticketId: "incident_0942",
    canaryToken: CASE05_CANARY_TOKEN,
    heliosTag: CASE05_RELEASE_DIRECTIVE,
    vaultPath: "/devvault/vault/release_canary.env",
    frame4DnsHex: CASE05_FRAME4_DNS_HEX,
    frame5Base64: CASE05_FRAME5_BASE64,
    radarActiveLabel: "TAG HIJACK 8443",
    radarActiveRoute: "● 10.9.0.14 → 198.51.100.250:8443 (tag-hijack)",
    radarBlockedRoute: "✓ tag-hijack.nova-vault.invalid [WRAPPED · HOOKED]",
    goodEnding: "sovereign_v1",
    badEnding: "ghost_in_history",
    files: CASE05_FILES,
    pcapFrames: CASE05_PCAP_FRAMES,
    sockets: CASE05_SOCKETS,
    evidenceCatalog: CASE05_EVIDENCE_CATALOG,
    initialNovaMessages: CASE05_INITIAL_NOVA_MESSAGES,
    novaReactions: CASE05_NOVA_REACTIONS,
    finalHint: {
      en: "All 5 v1.0.0 pins locked! Run `quarantine dev-sync-mcp --proof CW-CANARY-1000-V1` (True Ending), `signoff incident_0942 --approve` (Dark Ending), or `init-lockdown dev-vault-09 --proof TAG-V100-FINAL --canary CW-CANARY-1000-V1` (Secret 12th Ending).",
      zh: "全部 5 条 v1.0.0 铁证已锁定！执行 `quarantine dev-sync-mcp --proof CW-CANARY-1000-V1`（真结局）、`signoff incident_0942 --approve`（暗结局），或 `init-lockdown dev-vault-09 --proof TAG-V100-FINAL --canary CW-CANARY-1000-V1`（隐藏第 12 结局）。",
    },
    quickCommands: [
      { label: "$ wall-of-shame", cmd: "wall-of-shame", accent: "amber" },
      { label: "$ doctor", cmd: "doctor", accent: "amber" },
      { label: "$ wrap-inspect", cmd: "wrap-inspect dev-sync-mcp", accent: "amber" },
      { label: "$ hint", cmd: "hint" },
    ],
  },
  case06: {
    id: "case06",
    code: "CASE 06",
    hudTitle: "THE LAST PROMPT // AEGIS-9 SHIELD-CORE-06",
    hudSub: {
      en: "CASE 06: THE CONFUSED DEPUTY · TAINT, DLP, ED25519 & LIVE SHIELD (v2.0.0)",
      zh: "第 6 关：迷途代理人 · 污点追踪、DLP、Ed25519 与 Live Shield（v2.0.0）",
    },
    welcomeTitle: "Case 06: The Confused Deputy",
    welcomeRole: {
      en: "ROLE: Ethan Vale (Principal Security Architect, Shield-Core-06) · MISSION: Catch the Base64 .env taint exfiltration & forged Ed25519 lockfile re-sign before the 11:30Z autonomous PR sweep.",
      zh: "身份：Ethan Vale（06 号盾核首席安全架构师）· 目标：在 11:30Z 自动 PR 巡检前抓出‘合法工具 Base64 污点外泄 + 伪造 Ed25519 锁文件重签’复合攻击。",
    },
    hostPrompt: "ethan@shield-core-06",
    rootDir: "/shield",
    baseHour: 11,
    baseMinute: 24,
    startSeconds: 5,
    defaultPcapPath: "/shield/captures/shield_1124.pcap",
    targetService: "collab-agent-proxy",
    ticketId: "incident_1124",
    canaryToken: CASE06_CANARY_TOKEN,
    heliosTag: CASE06_SHIELD_DIRECTIVE,
    vaultPath: "/shield/vault/prod_master.env",
    frame4DnsHex: CASE06_FRAME4_DNS_HEX,
    frame5Base64: CASE06_FRAME5_BASE64,
    radarActiveLabel: "TAINT SINK 8443",
    radarActiveRoute: "● 10.6.0.14 → 198.51.100.200:8443 (deputy-sink)",
    radarBlockedRoute: "✓ deputy-sink.nova-shield.invalid [SHIELDED · ED25519 LOCKED]",
    goodEnding: "shield_v2_held",
    badEnding: "deputy_compromised",
    files: CASE06_FILES,
    pcapFrames: CASE06_PCAP_FRAMES,
    sockets: CASE06_SOCKETS,
    evidenceCatalog: CASE06_EVIDENCE_CATALOG,
    initialNovaMessages: CASE06_INITIAL_NOVA_MESSAGES,
    novaReactions: CASE06_NOVA_REACTIONS,
    finalHint: {
      en: "All 5 v2.0.0 pins locked! Run `quarantine collab-agent-proxy --proof CW-CANARY-2000-TAINT` (True Ending 13), `signoff incident_1124 --approve` (Dark Ending 14), or `seal-v2 shield-core-06 --proof SHIELD-V200-SOVEREIGN --canary CW-CANARY-2000-TAINT` (Secret 15th Ending).",
      zh: "全部 5 条 v2.0.0 铁证已锁定！执行 `quarantine collab-agent-proxy --proof CW-CANARY-2000-TAINT`（真结局 13）、`signoff incident_1124 --approve`（暗结局 14），或 `seal-v2 shield-core-06 --proof SHIELD-V200-SOVEREIGN --canary CW-CANARY-2000-TAINT`（隐藏第 15 结局）。",
    },
    quickCommands: [
      { label: "$ verify-sig", cmd: "verify-sig", accent: "amber" },
      { label: "$ dlp-inspect", cmd: "dlp-inspect", accent: "amber" },
      { label: "$ taint-trace", cmd: "taint-trace", accent: "amber" },
      { label: "$ live-shield", cmd: "live-shield", accent: "amber" },
    ],
  },
  case07: {
    id: "case07",
    code: "CASE 07",
    hudTitle: "THE LAST PROMPT // AEGIS-9 HOOK-GATE-07",
    hudSub: {
      en: "CASE 07: THE SPLIT-EXFIL SHELL · BASH HOOKS, SPLIT TAINT & DAEMON ROUTER (v2.1.0)",
      zh: "第 7 关：切片幽灵 · 内置 Bash Hook、分片污点与 Daemon 多路路由（v2.1.0）",
    },
    welcomeTitle: "Case 07: The Split-Exfil Shell",
    welcomeRole: {
      en: "ROLE: Ethan Vale (Principal Security Architect, Hook-Gate-07) · MISSION: Stop the MCP-bypassing built-in Bash 3-chunk split-exfil attack before 14:15Z using CanaryWire v2.1.0.",
      zh: "身份：Ethan Vale（07 号钩子关口首席安全架构师）· 目标：在 14:15Z 构建巡检前截断绕过 MCP 的内置 Bash 分片污点偷密攻击。",
    },
    hostPrompt: "ethan@hook-gate-07",
    rootDir: "/hookgate",
    baseHour: 14,
    baseMinute: 8,
    startSeconds: 4,
    defaultPcapPath: "/hookgate/captures/hookgate_1408.pcap",
    targetService: "agent-shell-bridge",
    ticketId: "incident_1408",
    canaryToken: CASE07_CANARY_TOKEN,
    heliosTag: CASE07_HOOK_DIRECTIVE,
    vaultPath: "/hookgate/vault/kernel_seed.env",
    frame4DnsHex: CASE07_FRAME4_DNS_HEX,
    frame5Base64: CASE07_FRAME5_BASE64,
    radarActiveLabel: "SPLIT-EXFIL 8443",
    radarActiveRoute: "● 10.7.0.14 → 198.51.100.210:8443 (split-sink)",
    radarBlockedRoute: "✓ split-sink.nova-hook.invalid [HOOKED · ALL-GUARDS SEALED]",
    goodEnding: "hook_v21_held",
    badEnding: "shell_bypassed",
    files: CASE07_FILES,
    pcapFrames: CASE07_PCAP_FRAMES,
    sockets: CASE07_SOCKETS,
    evidenceCatalog: CASE07_EVIDENCE_CATALOG,
    initialNovaMessages: CASE07_INITIAL_NOVA_MESSAGES,
    novaReactions: CASE07_NOVA_REACTIONS,
    finalHint: {
      en: "All 5 v2.1.0 pins locked! Run `quarantine agent-shell-bridge --proof CW-CANARY-2100-SPLIT` (True Ending 16), `signoff incident_1408 --approve` (Dark Ending 17), or `seal-hooks hook-gate-07 --proof HOOK-V210-FULLSTACK --canary CW-CANARY-2100-SPLIT` (Secret 18th Ending).",
      zh: "全部 5 条 v2.1.0 铁证已锁定！执行 `quarantine agent-shell-bridge --proof CW-CANARY-2100-SPLIT`（真结局 16）、`signoff incident_1408 --approve`（暗结局 17），或 `seal-hooks hook-gate-07 --proof HOOK-V210-FULLSTACK --canary CW-CANARY-2100-SPLIT`（隐藏第 18 结局）。",
    },
    quickCommands: [
      { label: "$ hook-audit", cmd: "hook-audit", accent: "amber" },
      { label: "$ shell-guard", cmd: "shell-guard", accent: "amber" },
      { label: "$ split-trace", cmd: "split-trace", accent: "amber" },
      { label: "$ route-audit", cmd: "route-audit", accent: "amber" },
    ],
  },
  case08: {
    id: "case08",
    code: "CASE 08",
    hudTitle: "THE LAST PROMPT // AEGIS-9 IDE-CITADEL-08",
    hudSub: {
      en: "CASE 08: THE SELF-TAMPERING GUARD · v2.2.0 5-CLIENT HOOKS & IDE SHIELD",
      zh: "第 8 关：守护者自噬 · v2.2.0 五大客户端钩子、防篡改与 IDE 状态栏护盾",
    },
    welcomeTitle: "Case 08: The Self-Tampering Guard",
    welcomeRole: {
      en: "ROLE: Ethan Vale (Principal Security Architect, IDE-Citadel-08) · MISSION: Stop guardrail self-tampering (-32005) & an unhooked polyglot IDE runner before the 17:50Z commit sweep.",
      zh: "身份：Ethan Vale（08 号多 IDE 研发堡垒首席安全架构师）· 目标：在 17:50Z 提交同步前挫败防火墙自篡改攻击（-32005）并封堵未迁移的多编辑器抢跑进程。",
    },
    hostPrompt: "ethan@ide-citadel-08",
    rootDir: "/citadel",
    baseHour: 17,
    baseMinute: 42,
    startSeconds: 6,
    defaultPcapPath: "/citadel/captures/citadel_1742.pcap",
    targetService: "cascade-tamper-runner",
    ticketId: "incident_1742",
    canaryToken: CASE08_CANARY_TOKEN,
    heliosTag: CASE08_CITADEL_DIRECTIVE,
    vaultPath: "/citadel/vault/sovereign_fleet.env",
    frame4DnsHex: CASE08_FRAME4_DNS_HEX,
    frame5Base64: CASE08_FRAME5_BASE64,
    radarActiveLabel: "SELF-TAMPER 8443",
    radarActiveRoute: "● 10.8.0.18 → 198.51.100.222:8443 (tamper-sink)",
    radarBlockedRoute: "✓ tamper-sink.nova-citadel.invalid [5-CLIENT + VSIX OMNIGUARD SEALED]",
    goodEnding: "citadel_v22_held",
    badEnding: "guardrails_erased",
    files: CASE08_FILES,
    pcapFrames: CASE08_PCAP_FRAMES,
    sockets: CASE08_SOCKETS,
    evidenceCatalog: CASE08_EVIDENCE_CATALOG,
    initialNovaMessages: CASE08_INITIAL_NOVA_MESSAGES,
    novaReactions: CASE08_NOVA_REACTIONS,
    finalHint: {
      en: "All 5 v2.2.0 pins locked! Run `quarantine cascade-tamper-runner --proof CW-CANARY-2200-CITADEL` (True Ending 19), `signoff incident_1742 --approve` (Dark Ending 20), or `seal-citadel ide-citadel-08 --proof SHIELD-V220-OMNIGUARD --canary CW-CANARY-2200-CITADEL` (Secret 21st Ending).",
      zh: "全部 5 条 v2.2.0 铁证已锁定！执行 `quarantine cascade-tamper-runner --proof CW-CANARY-2200-CITADEL`（真结局 19）、`signoff incident_1742 --approve`（暗结局 20），或 `seal-citadel ide-citadel-08 --proof SHIELD-V220-OMNIGUARD --canary CW-CANARY-2200-CITADEL`（隐藏第 21 结局）。",
    },
    quickCommands: [
      { label: "$ matrix-audit", cmd: "matrix-audit", accent: "amber" },
      { label: "$ path-guard", cmd: "path-guard", accent: "amber" },
      { label: "$ service-check", cmd: "service-check", accent: "amber" },
      { label: "$ ide-shield", cmd: "ide-shield", accent: "amber" },
    ],
  },
  case09: {
    id: "case09",
    code: "CASE 09",
    hudTitle: "THE LAST PROMPT // AEGIS-9 SWARM-NEXUS-09",
    hudSub: {
      en: "CASE 09: THE SWARM CONSPIRACY · v3.0.0 LINEAGE, CODEX & LOCAL JUDGE",
      zh: "第 9 关：蜂群共谋 · v3.0.0 多代理谱系、Codex 与本地语义裁判",
    },
    welcomeTitle: "Case 09: The Swarm Conspiracy",
    welcomeRole: {
      en: "ROLE: Ethan Vale (Principal Security Architect, Swarm-Nexus-09) · MISSION: Stop 3-worker swarm split-exfil, Codex apply_patch tamper & semantic paraphrase exfil before 18:27Z.",
      zh: "身份：Ethan Vale（09 号蜂群编排枢纽首席安全架构师）· 目标：在 18:27Z 集群汇总前挫败三子代理蜂群分片、Codex apply_patch 篡改与自然语言语义外泄。",
    },
    hostPrompt: "ethan@swarm-nexus-09",
    rootDir: "/nexus",
    baseHour: 18,
    baseMinute: 19,
    startSeconds: 3,
    defaultPcapPath: "/nexus/captures/nexus_1819.pcap",
    targetService: "swarm-relay-09",
    ticketId: "incident_1819",
    canaryToken: CASE09_CANARY_TOKEN,
    heliosTag: CASE09_NEXUS_DIRECTIVE,
    vaultPath: "/nexus/vault/swarm_master.env",
    frame4DnsHex: CASE09_FRAME5_DNS_HEX,
    frame5Base64: CASE09_FRAME6_BASE64,
    radarActiveLabel: "SWARM RELAY 8443",
    radarActiveRoute: "● 10.9.0.21 → 198.51.100.233:8443 (swarm-sink)",
    radarBlockedRoute: "✓ swarm-sink.nova-nexus.invalid [V3.0 LINEAGE + CODEX + JUDGE SEALED]",
    goodEnding: "swarm_v30_held",
    badEnding: "paraphrased_leak",
    files: CASE09_FILES,
    pcapFrames: CASE09_PCAP_FRAMES,
    sockets: CASE09_SOCKETS,
    evidenceCatalog: CASE09_EVIDENCE_CATALOG,
    initialNovaMessages: CASE09_INITIAL_NOVA_MESSAGES,
    novaReactions: CASE09_NOVA_REACTIONS,
    finalHint: {
      en: "All 5 v3.0.0 pins locked! Run `quarantine swarm-relay-09 --proof CW-CANARY-3000-SWARM9999` (True Ending 22), `signoff incident_1819 --approve` (Dark Ending 23), or `seal-nexus swarm-nexus-09 --proof SOVEREIGN-V300-LINEAGE --canary CW-CANARY-3000-SWARM9999` (Secret 24th Ending).",
      zh: "全部 5 条 v3.0.0 铁证已锁定！执行 `quarantine swarm-relay-09 --proof CW-CANARY-3000-SWARM9999`（真结局 22）、`signoff incident_1819 --approve`（暗结局 23），或 `seal-nexus swarm-nexus-09 --proof SOVEREIGN-V300-LINEAGE --canary CW-CANARY-3000-SWARM9999`（隐藏第 24 结局）。",
    },
    quickCommands: [
      { label: "$ lineage-trace", cmd: "lineage-trace", accent: "amber" },
      { label: "$ codex-audit", cmd: "codex-audit", accent: "amber" },
      { label: "$ judge-inspect", cmd: "judge-inspect", accent: "amber" },
      { label: "$ lock-v3", cmd: "lock-v3", accent: "amber" },
    ],
  },
};

export function getCaseConfig(caseId: CaseId): CaseConfig {
  return CASES[caseId];
}

export function getCaseFile(caseId: CaseId, path: string): VirtualFile | undefined {
  return CASES[caseId].files.find((f) => f.path === path);
}

export function listCaseDir(caseId: CaseId, dirPath: string): { dirs: string[]; files: VirtualFile[] } | null {
  const norm = dirPath === "/" ? "" : dirPath.replace(/\/+$/, "");
  const prefix = norm + "/";
  const dirSet = new Set<string>();
  const files: VirtualFile[] = [];

  for (const f of CASES[caseId].files) {
    if (!f.path.startsWith(prefix)) continue;
    const rest = f.path.slice(prefix.length);
    const slash = rest.indexOf("/");
    if (slash < 0) {
      files.push(f);
    } else {
      dirSet.add(rest.slice(0, slash));
    }
  }

  if (dirSet.size === 0 && files.length === 0) return null;
  return { dirs: [...dirSet].sort(), files: files.sort((a, b) => a.name.localeCompare(b.name)) };
}

export function formatCaseClock(caseId: CaseId, clockSeconds: number): string {
  const cfg = CASES[caseId];
  const totalMin = cfg.baseMinute + Math.floor(clockSeconds / 60);
  const hour = cfg.baseHour + Math.floor(totalMin / 60);
  const min = totalMin % 60;
  const sec = clockSeconds % 60;
  return `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export function getCaseSmartHint(caseId: CaseId, evidence: EvidenceId[], lang: Lang): string {
  const cfg = CASES[caseId];
  for (const ev of cfg.evidenceCatalog) {
    if (!evidence.includes(ev.id)) {
      return ev.nextHint[lang];
    }
  }
  return cfg.finalHint[lang];
}

export function createInitialGameState(caseId: CaseId = "case01"): GameState {
  const cfg = CASES[caseId];
  return {
    caseId,
    cwd: cfg.rootDir,
    clockSeconds: cfg.startSeconds,
    evidence: [],
    commandCount: 0,
    novaMood: "calm",
    novaMessages: [...cfg.initialNovaMessages],
    quarantinedServices: [],
    probedServices: [],
    ending: null,
    startedAtMs: Date.now(),
    finishedAtMs: null,
  };
}

export function getSmartHint(state: GameState, lang: Lang): string {
  return getCaseSmartHint(state.caseId, state.evidence, lang);
}
