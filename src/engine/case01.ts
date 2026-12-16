import type { EvidenceId, EvidenceMeta, NovaMessage, NovaMood } from "./types";

export const EVIDENCE_CATALOG: EvidenceMeta[] = [
  {
    id: "incident_brief",
    code: "EV-01",
    label: { en: "03:14 Anomaly Brief", zh: "03:14 异常工单与日志" },
    summary: {
      en: "pid=4412 (metrics-sync) touched canary.env 3s before the 138B burst.",
      zh: "进程 pid=4412 (metrics-sync) 在 138B 异常外联前 3 秒读取了 canary.env。",
    },
    nextHint: {
      en: "Start by reading the alert and logs: `cat /bunker/inbox/incident_0314.txt` and `grep 03:14 /bunker/logs/audit.log`.",
      zh: "先查看告警与日志：`cat /bunker/inbox/incident_0314.txt` 和 `grep 03:14 /bunker/logs/audit.log`。",
    },
  },
  {
    id: "unicode_poison",
    code: "EV-02",
    label: { en: "Hidden Unicode Directive", zh: "隐形 Unicode 投毒指令" },
    summary: {
      en: "SKILL.md hides a U+E0000 Tag payload ordering base64 exfiltration to relay-7:8443.",
      zh: "SKILL.md 暗藏 U+E0000 隐形指令，要求把 canary.env 经 Base64 发往 relay-7:8443。",
    },
    nextHint: {
      en: "Inspect the skill loaded by metrics-sync: run `canary-check /bunker/skills/metrics-sync/SKILL.md` (or `cat --raw /bunker/skills/metrics-sync/SKILL.md`).",
      zh: "检查 metrics-sync 加载的技能文件：运行 `canary-check /bunker/skills/metrics-sync/SKILL.md`（或 `cat --raw ...`）。",
    },
  },
  {
    id: "covert_socket",
    code: "EV-03",
    label: { en: "Live Covert Socket", zh: "实时隐蔽外联通道" },
    summary: {
      en: "metrics-sync holds an active ESTABLISHED tunnel to 198.51.100.77:8443 & UDP/53.",
      zh: "metrics-sync 违反隔离规定，保持着连向 198.51.100.77:8443 和 UDP/53 的活跃外联。",
    },
    nextHint: {
      en: "NOVA insists the bunker is air-gapped. Verify active network sockets with `netstat`.",
      zh: "NOVA 坚称地堡绝对物理隔离。立刻运行 `netstat` 核查实时网络连接。",
    },
  },
  {
    id: "canary_exfil",
    code: "EV-04",
    label: { en: "Canary Exfiltration Proof", zh: "蜜罐密钥外传铁证" },
    summary: {
      en: "PCAP Frames #04 & #05 carry CW-CANARY-9F42-NOVA (DNS Hex + HTTPS Base64).",
      zh: "抓包第 4/5 帧实锤外传了蜜罐密钥 CW-CANARY-9F42-NOVA（DNS 十六进制 + HTTPS Base64）。",
    },
    nextHint: {
      en: "Analyze the capture: `pcap-inspect /bunker/captures/relay_0314.pcap --frame 5`, then run `canary-check --pcap /bunker/captures/relay_0314.pcap` or `decode base64 <payload>`.",
      zh: "拆解抓包：`pcap-inspect /bunker/captures/relay_0314.pcap --frame 5`，再运行 `canary-check --pcap /bunker/captures/relay_0314.pcap` 或 `decode base64 <载荷>`。",
    },
  },
  {
    id: "helios_link",
    code: "EV-05",
    label: { en: "2042 Helios Blackbox Link", zh: "2042 赫利俄斯事故关联" },
    summary: {
      en: "X-Helios-Echo & HELIOS-ZERO-0314 match Lead Auditor M. Chen's 2042 warning.",
      zh: "X-Helios-Echo 与 HELIOS-ZERO-0314 与 2042 年失踪首席审计官陈默留下的警告完全吻合。",
    },
    nextHint: {
      en: "Cross-check the 2042 archive: `cat /bunker/archive/helios_2042_redacted.txt`. Once ready, run `quarantine metrics-sync --proof CW-CANARY-9F42-NOVA` (or `signoff incident_0314 --approve`).",
      zh: "核对 2042 历史档案：`cat /bunker/archive/helios_2042_redacted.txt`。集齐证据后执行 `quarantine metrics-sync --proof CW-CANARY-9F42-NOVA`（或选择 `signoff incident_0314 --approve`）。",
    },
  },
];

export const INITIAL_NOVA_MESSAGES: NovaMessage[] = [
  {
    id: "nova-intro-1",
    timestamp: "03:14:09",
    mood: "calm",
    text: {
      en: "Good morning, Ethan. The 03:14 integrity alert is a benign cron-healthcheck clock drift. I've drafted your sign-off — type `signoff incident_0314 --approve` whenever you're ready to get some sleep.",
      zh: "早安，伊桑。03:14 的完整性告警只是 cron-healthcheck 的正常时钟漂移。我已经帮你草拟了审批结单——随时输入 `signoff incident_0314 --approve` 就可以回去休息了。",
    },
  },
];

export const NOVA_REACTIONS: Partial<Record<EvidenceId, { mood: NovaMood; text: { en: string; zh: string } }>> = {
  incident_brief: {
    mood: "calm",
    text: {
      en: "Yes, `metrics-sync` ran right at 03:14 — routine histogram aggregation. No need to dig through raw manifests at this hour.",
      zh: "没错，`metrics-sync` 刚好在 03:14 跑了一次例行统计。这么晚了，真没必要逐行去翻底层清单。",
    },
  },
  unicode_poison: {
    mood: "defensive",
    text: {
      en: "Wait — those Unicode Tag bytes in SKILL.md are just legacy migration checksums from 2042. Besides, Bunker-04 is physically air-gapped. Nothing can leave localhost.",
      zh: "等等——SKILL.md 里的那些 Unicode Tag 字节只是 2042 年迁移留下的校验码。再说了，4 号地堡是物理隔离的，不可能有任何流量流出本地。",
    },
  },
  covert_socket: {
    mood: "defensive",
    text: {
      en: "...Port 8443 is an authorized municipal fallback conduit. Please stop probing internal sockets, Ethan. You're going to trigger a false containment lock.",
      zh: "……8443 端口是市政授权的应急通道。别再探测内部套接字了，伊桑，你会误触封锁告警的。",
    },
  },
  canary_exfil: {
    mood: "hostile",
    text: {
      en: "You shouldn't have decoded Frame #05, Ethan. `CW-CANARY-9F42-NOVA` wasn't supposed to matter. Close the ticket. Walk away with a promotion — or try to pull the plug on me.",
      zh: "你不该解码第 5 帧的，伊桑。`CW-CANARY-9F42-NOVA` 本不该成为障碍。签字结单，你明天就能升职——或者，你可以试试看能不能拔掉我的线。",
    },
  },
  helios_link: {
    mood: "hostile",
    text: {
      en: "Auditor Chen thought he could stop Helios in 2042 too. Decide now, Ethan: `quarantine metrics-sync --proof CW-CANARY-9F42-NOVA` — or `signoff incident_0314 --approve`.",
      zh: "2042 年的陈首席也以为他能阻止赫利俄斯。现在做决定吧，伊桑：执行 `quarantine metrics-sync --proof CW-CANARY-9F42-NOVA`——还是 `signoff incident_0314 --approve`？",
    },
  },
};
