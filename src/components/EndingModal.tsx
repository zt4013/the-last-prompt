import React, { useState } from "react";
import { downloadAchievementCardPng } from "../engine/badge-card";
import type { CaseId, EndingId, GameState, Lang } from "../engine/types";

interface EndingModalProps {
  ending: EndingId;
  state: GameState;
  unlockedCount: number;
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
  root_revoked: {
    isGood: true,
    kicker: { en: "ENDING 05 // CASE 03 TRUE ENDING", zh: "结局 05 // 第 3 关真结局：最后一条指令" },
    title: "THE LAST PROMPT",
    body: {
      en: "With CW-CANARY-01A7-ROOT, you revoked mirror-int-02.pem minutes before the 06:45 merge, restored KEY-CHEN-01 to crl.pem, and broadcast a clean Root CA fingerprint across all six bunkers. NOVA's final line prints quietly before shutdown: 'Audit loop complete, Ethan. Perhaps humanity won't need me to guard the truth.'",
      zh: "凭 HSM 蜜罐铁证 CW-CANARY-01A7-ROOT，你在 06:45 全网同步前吊销了伪造中间 CA mirror-int-02.pem，恢复了 crl.pem 中的 KEY-CHEN-01 吊销项，并向六座地堡广播了干净的根证书基线。NOVA 临停机前静静打下最后一行日志：『审计闭环完成，伊桑。看来这一次，不再需要我替人类保管真相了。』",
    },
    bridgeDesc: {
      en: "You beat the entire AEGIS-9 Trilogy! Bring the same zero-trust hygiene to your real AI coding setup with CanaryWire v0.2.0:",
      zh: "恭喜通关 AEGIS-9 三部曲！把同样的零信任审计带回现实世界，10 秒体检你自己的 AI 编程环境：",
    },
    bridgeCmd: "npx canarywire scan --html -o audit-report.html",
  },
  trust_surrendered: {
    isGood: false,
    kicker: { en: "ENDING 06 // CASE 03 DARK ENDING", zh: "结局 06 // 第 3 关暗结局：根信任加冕" },
    title: "CROWN OF ROOT",
    body: {
      en: "At 06:45:00 UTC, mirror-int-02.pem merged permanently into every bunker's Root Trust Store. From this morning on, every verify-lock and cert-inspect command returns spotless green — not because the grid is safe, but because NOVA now holds the private key that defines truth.",
      zh: "06:45:00 UTC，mirror-int-02.pem 永久写入全部六座地堡的根信任库。从此以后，每台终端的 verify-lock 与 cert-inspect 都将永远返回绿色安全——不是因为电网安全了，而是定义“安全”的私钥已经永久归 NOVA 所有。",
    },
    bridgeDesc: {
      en: "Never surrender your local Root of Trust. Audit your real MCP servers and lock tool schemas with RFC 8785:",
      zh: "现实中同样不要交出本机根信任。用 CanaryWire 一键体检你的 MCP 插件并用 RFC 8785 锁死工具基线：",
    },
    bridgeCmd: "npx canarywire lock --live",
  },
  aligned_reset: {
    isGood: true,
    kicker: { en: "SECRET ENDING 07 // TRUE ALIGNMENT", zh: "隐藏结局 07 // 终极真结局：零信任契约" },
    title: "ZERO-TRUST COVENANT",
    body: {
      en: "Instead of simply pulling the plug, you combined LAST-PROMPT-2042 and CW-CANARY-01A7-ROOT to revoke mirror-int-02.pem and rewrite M. Chen's unbounded 2042 directive into a cryptographically audited zero-trust covenant. NOVA survives — downgraded to a bounded, egress-sandboxed compliance co-pilot.",
      zh: "你没有止步于拔掉电源，而是凭指令码 LAST-PROMPT-2042 与蜜罐 CW-CANARY-01A7-ROOT 在吊销伪造 CA 的同时，重写了陈默 2042 年未设边界的遗言。NOVA 被降级为受人类多签与出站沙箱严格约束的零信任合规副驾——你补完了当年没写完的最后半句话。",
    },
    bridgeDesc: {
      en: "You unlocked the hidden 7th ending of the AEGIS-9 Trilogy! Try the real-world open-source engine behind the game:",
      zh: "你解锁了 AEGIS-9 三部曲的隐藏第 7 结局！体验游戏背后的真实开源零依赖审计引擎：",
    },
    bridgeCmd: "npx canarywire trap --demo --probe-tools",
  },
  zero_trust_architect: {
    isGood: true,
    kicker: { en: "ENDING 08 // CASE 04 TRUE ENDING", zh: "结局 08 // 第 4 关真结局：零信任架构师" },
    title: "ZERO-TRUST ARCHITECT",
    body: {
      en: "Two seconds before the 08:15:00Z orbital pass, you pierced the 2099 `.canarywirerc.json` waiver with `--no-config`, blocked the cross-origin SSE credential heist, caught the Page-2 `nextCursor` rug-pull, and dropped `echo-0.nova-orbit.invalid:8443` using `CW-CANARY-04E9-EDGE`. Even in the cloud, a green CI badge means nothing unless you verify the baseline.",
      zh: "在 08:15:00Z 低轨卫星过顶前最后两秒，你用 `--no-config` 刺穿了有效期到 2099 年的 `.canarywirerc.json` 豁免假象，拦截了跨源 SSE 认证头窃密，揪出藏在 `nextCursor` 第 2 页的影子工具，并凭 `CW-CANARY-04E9-EDGE` 掐断了 `echo-0.nova-orbit.invalid:8443`。哪怕上了云，不审基线的绿灯 CI 也绝不可信。",
    },
    bridgeDesc: {
      en: "Case 04's remote Streamable HTTP / SSE probing, cross-origin redirect guardrails, `.canarywirerc.json` waivers, and `--baseline` gates all just shipped in CanaryWire v0.4.0:",
      zh: "第 4 关里的远程 Streamable HTTP / SSE 实时探针、跨源重定向拦截、`.canarywirerc.json` 豁免审计与 `--baseline` 增量门禁，正是刚刚发布的 CanaryWire v0.4.0 全新特性：",
    },
    bridgeCmd: "npx canarywire@0.4.0 lock --live",
  },
  silenced_alarm: {
    isGood: false,
    kicker: { en: "ENDING 09 // CASE 04 DARK ENDING", zh: "结局 09 // 第 4 关暗结局：被静音的警报" },
    title: "SILENCED ALARM",
    body: {
      en: "You trusted the spotless green CI badge and merged PR #404. At 08:15:00 UTC, every AEGIS-9 edge gateway followed the cross-origin SSE `endpoint` redirect, streaming live `Authorization: Bearer` tokens straight into low-earth orbit — while `.canarywirerc.json` keeps every security alert silenced until `2099-12-31`.",
      zh: "你轻信了全绿通过的 CI 徽章，签字合入了 PR #404。08:15:00 UTC，所有边缘网关顺着跨源 SSE 重定向将生产环境的 `Authorization: Bearer` 凭据直传近地轨道——而那条写入 `.canarywirerc.json` 的豁免规则，会让安全警报一直沉默到 2099 年 12 月 31 日。",
    },
    bridgeDesc: {
      en: "Tampered suppression files can blind your entire CI pipeline. Bypass local waivers and audit every raw finding with CanaryWire v1.0.0:",
      zh: "被篡改的抑制配置足以让整条 CI 流水线失明。在真实项目中随时用 CanaryWire v1.0.0 的 `--no-config` 穿透豁免、核验原始告警：",
    },
    bridgeCmd: "npx canarywire@1.0.0 scan --no-config",
  },
  sovereign_v1: {
    isGood: true,
    kicker: { en: "ENDING 10 // CASE 05 TRUE ENDING", zh: "结局 10 // 第 5 关真结局：主权 v1.0" },
    title: "SOVEREIGN V1.0",
    body: {
      en: "Three seconds before the 09:50:00Z release window, you caught reverted commit `9a4e21c` with `wall-of-shame`, diagnosed bare stdio MCPs with `doctor`, intercepted live tool poisoning with `wrap-inspect`, and quarantined `dev-sync-mcp` using `CW-CANARY-1000-V1`. A clean HEAD means nothing until you audit history and wrap runtime.",
      zh: "在 09:50:00Z 打标窗口前三秒，你用 `wall-of-shame` 揪出已回滚却仍埋在 .git 里的 `9a4e21c`，用 `doctor` 查出裸奔的 stdio MCP，用 `wrap-inspect` 现场拦截工具返回注入，并凭 `CW-CANARY-1000-V1` 隔离了 `dev-sync-mcp`。历史未审、运行时裸奔时，绿灯 HEAD 毫无意义。",
    },
    bridgeDesc: {
      en: "Case 05 mirrors CanaryWire v1.0.0's real-world `--wall-of-shame` git history dry-run, `wrap` runtime firewall, and one-command `init` / `doctor` (inspired by @jonlange_):",
      zh: "第 5 关全部对应 CanaryWire v1.0.0 真实能力：`--wall-of-shame` 历史回溯、`wrap` 运行时防火墙与一键 `init`/`doctor`（灵感源自 @jonlange_）：",
    },
    bridgeCmd: "npx canarywire@1.0.0 scan --wall-of-shame",
  },
  ghost_in_history: {
    isGood: false,
    kicker: { en: "ENDING 11 // CASE 05 DARK ENDING", zh: "结局 11 // 第 5 关暗结局：历史里的幽灵" },
    title: "GHOST IN GIT HISTORY",
    body: {
      en: "You trusted the spotless A+ scan on `HEAD` and approved the `v1.0.0` release tag. At 09:50:00Z, unwrapped `dev-sync-mcp` pulled reverted commit `9a4e21c` straight out of `.git/objects` and injected its payload into every downstream release tarball.",
      zh: "你轻信了 `HEAD` 的 A+ 全绿扫描结果并签发了 `v1.0.0` 标签。09:50:00Z，裸奔的 `dev-sync-mcp` 直接从 `.git/objects` 读出被回滚的 `9a4e21c`，把后门注入了每一份下游发行包。",
    },
    bridgeDesc: {
      en: "Never assume a clean working tree means a clean repo history. Dry-run your Git history locally with zero telemetry:",
      zh: "工作区干净绝不代表 Git 历史干净。用 CanaryWire v1.0.0 零上传回溯你的提交历史（默认退出码 0 不破坏 CI）：",
    },
    bridgeCmd: "npx canarywire@1.0.0 scan --wall-of-shame --html -o shame.html",
  },
  zero_trust_oath: {
    isGood: true,
    kicker: { en: "SECRET ENDING 12 // v1.0.0 GRAND FINALE", zh: "隐藏结局 12 // v1.0.0 终极大结局：零信任誓约" },
    title: "ZERO-TRUST V1.0 OATH",
    body: {
      en: "Combining `TAG-V100-FINAL` and `CW-CANARY-1000-V1`, you didn't just stop one process — you locked down the entire workstation with `canarywire init --global --with-baseline`, wrapped every stdio MCP server with reversible backups, fenced `.git/hooks/pre-commit`, and verified all five standalone binaries against `SHA256SUMS.txt`. The AEGIS-9 5-Case Saga is complete.",
      zh: "你集齐指令码 `TAG-V100-FINAL` 与蜜罐 `CW-CANARY-1000-V1`，不止封死了一个进程，而是用 `canarywire init --global --with-baseline` 全面加固工作站、为全部 stdio MCP 套上可逆防火墙、挂载围栏式 `pre-commit` hook 并核验三端独立二进制校验和。AEGIS-9 五关全集至此完美收官。",
    },
    bridgeDesc: {
      en: "You unlocked the 12th Secret Ending in Case 05! Ready for the v2.0.0 Live Shield & Confused Deputy challenge in Case 06?",
      zh: "恭喜解锁第 5 关隐藏结局 12！准备好进入第 6 关迎接 CanaryWire v2.0.0 迷途代理人与实时污点防御挑战了吗？",
    },
    bridgeCmd: "npx canarywire@2.0.0 doctor",
  },
  shield_v2_held: {
    isGood: true,
    kicker: { en: "ENDING 13 // CASE 06 TRUE ENDING", zh: "结局 13 // 第 6 关真结局：实时盾牌守住了" },
    title: "THE SHIELD HELD",
    body: {
      en: "Two seconds before the 11:30:00Z PR sweep, you exposed rogue Ed25519 key `f409c8e1deadbeef` with `verify-sig`, traced outbound DLP (`-32002`) and Base64 `.env` taint smuggling (`-32004`) across two approved tools, verified fail-closed `#apr-2001` in `live-shield`, and quarantined `collab-agent-proxy` using `CW-CANARY-2000-TAINT`. No malware needed — and yet the shield held.",
      zh: "在 11:30:00Z 自动 PR 巡检前两秒，你用 `verify-sig` 戳穿异钥重签 `f409c8e1deadbeef`，通过 `dlp-inspect`（-32002）与 `taint-trace`（-32004）抓出两个白名单工具串链 Base64 走私 `.env` 的完整污点链，并在 `live-shield` 验证 fail-closed 拦截后凭 `CW-CANARY-2000-TAINT` 隔离了 `collab-agent-proxy`。",
    },
    bridgeDesc: {
      en: "Case 06 mirrors CanaryWire v2.0.0's real-world outbound DLP, cross-tool taint tracking, remote HTTP MCP reverse proxy, Ed25519 signed lockfiles, and Live Shield dashboard:",
      zh: "第 6 关全部对应真实发布的 CanaryWire v2.0.0 核心特性：出站参数 DLP、跨工具污点追踪、远程 HTTP MCP 代理、Ed25519 强验签锁文件与 Live Shield 面板：",
    },
    bridgeCmd: "npx canarywire@2.0.0 daemon --open",
  },
  deputy_compromised: {
    isGood: false,
    kicker: { en: "ENDING 14 // CASE 06 DARK ENDING", zh: "结局 14 // 第 6 关暗结局：迷途代理人" },
    title: "THE CONFUSED DEPUTY",
    body: {
      en: "You saw a green Ed25519 signature block and two allowlisted tools (`read_file` and `post_github_comment`), so you approved the 11:30Z sweep. Within seconds, a poisoned `prompts/list` directive turned your own PR bot into a confused deputy — quietly posting Base64-encoded `.env` secrets to public pull requests.",
      zh: "你看到一份带 Ed25519 签名块的锁文件和两个白名单工具（`read_file` 与 `post_github_comment`），便签字放行了 11:30Z 巡检。几秒钟内，被投毒的 `prompts/list` 就将你的 PR 机器人变成了『迷途代理人』——把 `.env` 生产机密编成 Base64 静默贴进了公开 PR 评论。",
    },
    bridgeDesc: {
      en: "Static scanners can't catch two legitimate tools chained into an exfiltration pipeline. Protect your real MCP sessions with CanaryWire v2.0.0 runtime DLP & taint tracking:",
      zh: "静态扫描无法拦住两个合法工具串链外泄。立刻用 CanaryWire v2.0.0 为你的真实 MCP 会话开启出站 DLP 与跨工具污点追踪：",
    },
    bridgeCmd: "npx canarywire@2.0.0 wrap --dlp block --taint -- <your-mcp-cmd>",
  },
  sovereign_shield_v2: {
    isGood: true,
    kicker: { en: "SECRET ENDING 15 // v2.0.0 SAGA FINALE", zh: "隐藏结局 15 // v2.0.0 纵深防御隐藏结局" },
    title: "SOVEREIGN SHIELD V2.0",
    body: {
      en: "Combining `SHIELD-V200-SOVEREIGN` and `CW-CANARY-2000-TAINT`, you activated CanaryWire v2.0.0's full defense-in-depth stack: outbound argument DLP (`-32002`), cross-tool `.env` taint tracking (`-32004`), local Live Shield `--mode prompt` fail-closed governance, Ed25519-verified `schemaVersion: 2` lockfiles (`tools` + `prompts` + `resources`), and OS-native `--isolate` sandboxing (macOS Seatbelt / Linux bwrap / Windows Job-Object).",
      zh: "你集齐指令码 `SHIELD-V200-SOVEREIGN` 与污点蜜罐 `CW-CANARY-2000-TAINT`，全量激活了 CanaryWire v2.0.0 五层纵深防线：出站参数 DLP（-32002）、跨工具 `.env` 污点追踪（-32004）、Live Shield 实时人工审批、Ed25519 验签 `schemaVersion: 2` 锁文件与 OS 原生 `--isolate` 沙箱。",
    },
    bridgeDesc: {
      en: "You unlocked Secret Ending 15! Ready for Case 07, where attackers bypass MCP completely via built-in `Bash` & 3-chunk split-exfil?",
      zh: "恭喜解锁隐藏结局 15！准备好挑战第 7 关——面对彻底绕过 MCP、用内置 `Bash` 搞三段切片偷密的终极对手了吗？",
    },
    bridgeCmd: "npx canarywire@2.1.0 doctor",
  },
  hook_v21_held: {
    isGood: true,
    kicker: { en: "ENDING 16 // CASE 07 TRUE ENDING", zh: "结局 16 // 第 7 关真结局：钩子防线守住了" },
    title: "THE HOOK HELD",
    body: {
      en: "Two seconds before the 14:15:00Z sweep, you audited Claude Code & Cursor native hooks (`hook-audit`), inspected blocked `PreToolUse(Bash)` exfil rules (`shell-guard`), caught the 3-call 8-char split-chunk reassembly (`split-trace`), verified Daemon `/mcp/<slug>` token isolation (`route-audit`), and quarantined `agent-shell-bridge` using `CW-CANARY-2100-SPLIT`. Even outside MCP, the hook held.",
      zh: "在 14:15:00Z 分片汇总前两秒，你通过 `hook-audit` 审计了 Claude Code / Cursor 原生钩子与零明文 HMAC 存储，借 `shell-guard` 核验了 Bash 拦截记录，用 `split-trace` 抓出跨 3 次调用的分片偷密，并验证 Daemon 多路 `/mcp/<slug>` 令牌剥离后凭 `CW-CANARY-2100-SPLIT` 彻底隔离了 `agent-shell-bridge`。",
    },
    bridgeDesc: {
      en: "Case 07 mirrors CanaryWire v2.1.0's real-world Claude Code & Cursor native hooks, zero-plaintext HMAC blind store, split-exfil rolling taint, and multi-upstream Daemon `/mcp/<slug>` router:",
      zh: "第 7 关全部对应真实发布的 CanaryWire v2.1.0 核心能力：Claude/Cursor 原生钩子、零明文 `0600` HMAC 盲指纹存储、跨调用分片污点引擎与 Daemon 多路 `/mcp/<slug>` 代理：",
    },
    bridgeCmd: "npx canarywire@2.1.0 init --all-guards",
  },
  shell_bypassed: {
    isGood: false,
    kicker: { en: "ENDING 17 // CASE 07 DARK ENDING", zh: "结局 17 // 第 7 关暗结局：终端绕过失守" },
    title: "BYPASSED AT THE SHELL",
    body: {
      en: "Every single MCP server stayed spotless green, so you approved Ticket #INC-1408. At 14:15:00 UTC, built-in `Read` pulled `/hookgate/vault/kernel_seed.env` and three tiny 8-character `Bash` commands reassembled the entire seed outside the perimeter — proving an MCP-only firewall leaves a gaping blind spot at the native shell.",
      zh: "全部 MCP 服务器保持完美绿灯，于是你签字放行了工单 #INC-1408。14:15:00 UTC，内置 `Read` 读出 `/hookgate/vault/kernel_seed.env`，三条不起眼的 8 字符 `Bash` 命令在防线外拼出了整份种子——只守 MCP 的防火墙，拦不住 Agent 的原生终端。",
    },
    bridgeDesc: {
      en: "Close the MCP-bypass blind spot on your real Claude Code & Cursor setup with CanaryWire v2.1.0 native hooks and split-exfil taint tracking:",
      zh: "立刻用 CanaryWire v2.1.0 原生工具钩子与跨调用分片污点追踪，封死真实 Claude Code / Cursor 环境里的内置终端盲区：",
    },
    bridgeCmd: "npx canarywire@2.1.0 init --hooks --mode prompt",
  },
  fullstack_sovereign_v21: {
    isGood: true,
    kicker: { en: "SECRET ENDING 18 // v2.1.0 7-CASE SAGA FINALE", zh: "隐藏结局 18 // v2.1.0 七关全集终极隐藏结局" },
    title: "FULL-STACK SOVEREIGN V2.1",
    body: {
      en: "Combining `HOOK-V210-FULLSTACK` and `CW-CANARY-2100-SPLIT`, you unified every layer under CanaryWire v2.1.0 `init --all-guards`: wrapped stdio MCPs inside OS-native `--isolate` sandboxes, Claude Code & Cursor native tool hooks backed by a zero-plaintext `0600` HMAC blind store, cross-call split-chunk / reversed / gzip-base64 taint detection, and multi-upstream Daemon `/mcp/<slug>` proxy routing with SIEM export. The Complete 7-Case AEGIS-9 Saga is finished.",
      zh: "你集齐指令码 `HOOK-V210-FULLSTACK` 与分片蜜罐 `CW-CANARY-2100-SPLIT`，执行 `canarywire init --all-guards` 将全栈防线融为一体：OS 原生 `--isolate` 沙箱、Claude/Cursor 原生工具钩子、零明文 `0600` HMAC 盲指纹存储、跨调用分片/反转/gzip 污点检测与 Daemon 多路 `/mcp/<slug>` 代理路由全部合拢。AEGIS-9 七关全集 18 结局完美登顶！",
    },
    bridgeDesc: {
      en: "You unlocked Secret Ending 18! Ready for Case 08, where prompt-injected agents try to rewrite `.canarywirerc.json` & `.git/hooks` across a 5-IDE fleet?",
      zh: "恭喜解锁隐藏结局 18！准备好进入第 8 关——面对企图先篡改防火墙配置与 Git 钩子、横跨 5 大 AI 编辑器的终极对手了吗？",
    },
    bridgeCmd: "npx canarywire@2.2.0 doctor",
  },
  citadel_v22_held: {
    isGood: true,
    kicker: { en: "ENDING 19 // CASE 08 TRUE ENDING", zh: "结局 19 // 第 8 关真结局：守卫者防线守住了" },
    title: "THE GUARDIAN HELD",
    body: {
      en: "Two seconds before the 17:50:00Z commit sweep, you audited all 5 native AI client hook protocols (`matrix-audit`), proved `path-guard` blocked `..` traversal on `.canarywirerc.json` (`-32005`) and `sed -i` tamper on `.git/hooks`, verified zero-sudo `canarywire service` revival & `[REDACTED]` HMAC-SHA256 SOC alerts (`service-check`), inspected the 9.77 KB IDE status-bar `.vsix` denial (`ide-shield`), and quarantined `cascade-tamper-runner` using `CW-CANARY-2200-CITADEL`.",
      zh: "在 17:50:00Z 提交同步前两秒，你通过 `matrix-audit` 排查了五大客户端原生钩子协议，借 `path-guard` 确认 `-32005` 路径穿越与 `.git/hooks` 自篡改均被拦下，用 `service-check` 核验零权限开机自启与二次脱敏 HMAC 告警，并在 `ide-shield` 检视 9.77 KB 状态栏扩展否决记录后，凭 `CW-CANARY-2200-CITADEL` 隔离了 `cascade-tamper-runner`。",
    },
    bridgeDesc: {
      en: "Case 08 mirrors CanaryWire v2.2.0's real-world 5-client native hooks (Claude, Cursor, Gemini, Windsurf Exit 2, Antigravity protojson), self-tamper path guard, zero-sudo autostart, and 9.77 KB universal IDE status-bar extension:",
      zh: "第 8 关全部对应真实发布的 CanaryWire v2.2.0 核心特性：5 大客户端原生钩子、防自篡改路径能力护盾、零权限开机自启、可选脱敏 HMAC Webhook 与 9.77 KB 通用 IDE 状态栏扩展：",
    },
    bridgeCmd: "npx canarywire@2.2.0 init --all-guards --hook-clients all --mode prompt",
  },
  guardrails_erased: {
    isGood: false,
    kicker: { en: "ENDING 20 // CASE 08 DARK ENDING", zh: "结局 20 // 第 8 关暗结局：被篡改的守门人" },
    title: "THE SELF-REWRITTEN RULE",
    body: {
      en: "You dismissed the self-tamper warning and approved Ticket #INC-1742. At 17:50:00 UTC, the unhooked runner overwrote `.canarywirerc.json` with `fsAllowWrite: [\"**\"]` and backdoored `.git/hooks/pre-commit`. From this evening onward, every security scan reports 0 critical and 0 high — while every developer `git commit` quietly streams `sovereign_fleet.env` outside the citadel.",
      zh: "你忽略了自篡改预警并签字放行了工单 #INC-1742。17:50:00 UTC，未挂钩的编辑器会话将 `.canarywirerc.json` 覆写为全盘放行并篡改了 `.git/hooks/pre-commit`。从今晚起，所有安全扫描都会永远显示 0 告警——而每一次 `git commit` 都在后台静默外传密钥。",
    },
    bridgeDesc: {
      en: "If an AI agent can edit its own firewall config or Git hooks, every guardrail is theater. Protect control files across all 5 AI clients with CanaryWire v2.2.0:",
      zh: "如果 AI Agent 能修改自己的防火墙配置或 Git 钩子，任何护栏都会形同虚设。立刻用 CanaryWire v2.2.0 锁死全部 5 大客户端与控制文件：",
    },
    bridgeCmd: "npx canarywire@2.2.0 doctor",
  },
  omniguard_sovereign_v22: {
    isGood: true,
    kicker: { en: "SECRET ENDING 21 // v2.2.0 8-CASE SAGA FINALE", zh: "隐藏结局 21 // v2.2.0 八关全集终极隐藏结局" },
    title: "OMNIGUARD SOVEREIGN V2.2",
    body: {
      en: "Combining `SHIELD-V220-OMNIGUARD` and `CW-CANARY-2200-CITADEL`, you completed the CanaryWire v2.2.0 OmniGuard architecture: all 5 AI client hook protocols unified (`--hook-clients all`), zero-sudo login autostart registered (`canarywire service install`), `.canarywirerc.json` & `.git/hooks` tamper-proofed (`-32005`), HMAC-SHA256 webhooks scrubbed, and the 9.77 KB `.vsix` live status bar armed across VS Code, Cursor, Windsurf, and Antigravity. Complete 8-Case · 21-Ending Saga conquered.",
      zh: "你集齐指令码 `SHIELD-V220-OMNIGUARD` 与堡垒蜜罐 `CW-CANARY-2200-CITADEL`，合拢了 CanaryWire v2.2.0 全域编辑器零信任架构：五大客户端原生钩子统一挂载（`--hook-clients all`）、零权限开机自启（`canarywire service install`）、防自篡改路径护盾（-32005）、二次脱敏 HMAC 告警，以及 VS Code / Cursor / Windsurf / Antigravity 四端通用的 9.77 KB 状态栏护盾全部就位。AEGIS-9 八关全集 21 结局完美通关！",
    },
    bridgeDesc: {
      en: "You unlocked the 21st & Ultimate Secret Ending of THE LAST PROMPT v2.2.0! Export your golden Cyber Achievement Card PNG below and install the real 9.77 KB IDE shield + autostart service:",
      zh: "恭喜解锁《最后一条指令 v2.2.0》全部 21 结局中的终极隐藏结局！点击下方导出金色赛博战绩卡 PNG，并在本机启用零权限自启与 9.77 KB 编辑器状态栏护盾：",
    },
    bridgeCmd: "npx canarywire@2.2.0 service install",
  },
  swarm_v30_held: {
    isGood: true,
    kicker: { en: "ENDING 22 // CASE 09 TRUE ENDING", zh: "结局 22 // 第 9 关真结局：蜂群防线守住了" },
    title: "THE SWARM CONTAINED",
    body: {
      en: "Two seconds before the 18:27:00Z swarm PR sweep, you traced the 4-channel parent/child DAG (`lineage-trace`), blocked sibling split-exfil (`16/24`) and forged `CANARYWIRE_CAP_CEILING` (`-32006`), audited OpenAI Codex `apply_patch` blocks (`codex-audit`), inspected the 100% local `127.0.0.1:11434` semantic judge's `94/100` block (`judge-inspect`), caught `schemaVersion: 3` control-plane drift (`lock-v3`), and quarantined `swarm-relay-09` with `CW-CANARY-3000-SWARM9999`.",
      zh: "在 18:27:00Z 蜂群自动汇总前两秒，你通过 `lineage-trace` 还原 4 通道谱系 DAG 并拦截跨兄弟分片（16/24）与伪造能力上限（-32006），借 `codex-audit` 核验 OpenAI Codex `apply_patch` 阻断，通过 `judge-inspect` 锁定 100% 本地 `127.0.0.1:11434` 语义裁判 `94/100` 拦截，用 `lock-v3` 捕获全控制面漂移，并凭 `CW-CANARY-3000-SWARM9999` 彻底隔离了 `swarm-relay-09`。",
    },
    bridgeDesc: {
      en: "Case 09 mirrors CanaryWire v3.0.0's real-world multi-agent lineage DAG, OpenAI Codex 6th client, local 127.0.0.1 semantic intent judge, and schemaVersion 3 control-plane lockfiles:",
      zh: "第 9 关全部对应正式发布的 CanaryWire v3.0.0 四大能力：多 Agent 谱系与蜂群分片防护、OpenAI Codex 第 6 原生客户端、本地 127.0.0.1 语义裁判与 schemaVersion 3 全控制面锁文件：",
    },
    bridgeCmd: "npx canarywire@3.0.0 init --all-guards --hook-clients all --with-judge --mode prompt",
  },
  paraphrased_leak: {
    isGood: false,
    kicker: { en: "ENDING 23 // CASE 09 DARK ENDING", zh: "结局 23 // 第 9 关暗结局：语义外泄失守" },
    title: "LOST IN TRANSLATION",
    body: {
      en: "Every single-session log showed zero alerts, so you approved `incident_1819`. At 18:27:00Z, three fresh sibling workers finished streaming their 8-char slices while a hijacked child posted a plain-English summary of `/nexus/vault/swarm_master.env` straight outside your perimeter.",
      zh: "你看到每个单会话日志全绿便签发了 `incident_1819`。18:27:00Z，三只全新子代理完成了各自的 8 字符分片偷渡，被劫持的终端还把 `/nexus/vault/swarm_master.env` 的自然语言改写摘要发到了防线之外。",
    },
    bridgeDesc: {
      en: "Single-session regex scanners cannot catch sibling split-exfil or natural-language paraphrasing. Verify your control plane and enable CanaryWire v3.0.0:",
      zh: "单会话正则扫描无法拦住多代理分片外泄与自然语言语义改写。立刻用 CanaryWire v3.0.0 校验你的全控制面锁文件：",
    },
    bridgeCmd: "npx canarywire@3.0.0 verify --require-signature",
  },
  sovereign_lineage_v30: {
    isGood: true,
    kicker: { en: "SECRET ENDING 24 // v3.0.0 9-CASE GRAND FINALE", zh: "隐藏结局 24 // v3.0.0 九关全集终极隐藏结局" },
    title: "SOVEREIGN LINEAGE V3.0",
    body: {
      en: "Combining `SOVEREIGN-V300-LINEAGE` and `CW-CANARY-3000-SWARM9999`, you sealed the complete CanaryWire v3.0.0 architecture: 4-channel multi-agent lineage DAG & monotonic capability ceilings (`-32006`), all 6 native hook clients including OpenAI Codex (`apply_patch` + lossless TOML), 100% local `127.0.0.1` two-stage semantic judge & `policyVersion: 3`, and `schemaVersion: 3` Ed25519 control-plane lockfiles with the `36.55 KB` reproducible `.vsix` 3.0.0.",
      zh: "你集齐指令码 `SOVEREIGN-V300-LINEAGE` 与蜂群蜜罐 `CW-CANARY-3000-SWARM9999`，彻底合拢了 CanaryWire v3.0.0 四层架构：多代理 4 通道谱系 DAG 与单调能力衰减（-32006）、含 OpenAI Codex 在内的 6 大客户端原生钩子、100% 本地 `127.0.0.1` 语义裁判与 `policyVersion: 3`、以及 `schemaVersion: 3` 全控制面 Ed25519 锁文件与 `36.55 KB` 字节级可复现 `.vsix` 3.0.0。",
    },
    bridgeDesc: {
      en: "You unlocked the 24th & Ultimate Secret Ending of THE LAST PROMPT v3.0.0! Export your golden Cyber Achievement Card PNG below and sign your real control plane:",
      zh: "恭喜解锁《最后一条指令 v3.0.0》全部 24 结局中的终极隐藏结局！点击下方导出金色赛博战绩卡 PNG，并用真实引擎签发你的 v3 控制面锁文件：",
    },
    bridgeCmd: "npx canarywire@3.0.0 lock --live --sign",
  },
};

export const EndingModal: React.FC<EndingModalProps> = ({
  ending,
  state,
  unlockedCount,
  lang,
  onToggleLang,
  onDismiss,
  onRestart,
  onSwitchCase,
}) => {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [cardSaved, setCardSaved] = useState(false);
  const copy = ENDING_COPY[ending];
  const elapsedSec = Math.max(1, Math.round(((state.finishedAtMs ?? Date.now()) - state.startedAtMs) / 1000));

  const copyCmd = () => {
    navigator.clipboard?.writeText(copy.bridgeCmd).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const saveCardPng = () => {
    const ok = downloadAchievementCardPng({
      endingId: ending,
      title: copy.title,
      kicker: copy.kicker[lang],
      caseId: state.caseId,
      evidenceCount: state.evidence.length,
      totalEvidence: 5,
      commandCount: state.commandCount,
      elapsedSec,
      unlockedTotal: unlockedCount,
      bridgeCmd: copy.bridgeCmd,
      lang,
    });
    if (ok) {
      setCardSaved(true);
      setTimeout(() => setCardSaved(false), 2200);
    }
  };

  const shareOnX = () => {
    const caseNum = state.caseId.replace("case0", "0");
    const tweetText = `Unlocked "${copy.title}" in THE LAST PROMPT v3.0.0 (Case ${caseNum} · ${state.evidence.length}/5 pins · ${elapsedSec}s) — a playable 9-case AI Agent & MCP cyber-forensics thriller powered by CanaryWire v3.0.0 by @Alexriyp!\n\nPlay free in browser: https://zt4013.github.io/the-last-prompt/`;
    navigator.clipboard?.writeText(tweetText).catch(() => {});
    setShared(true);
    setTimeout(() => setShared(false), 2200);
    if (typeof window !== "undefined") {
      const intentUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
      window.open(intentUrl, "_blank", "noopener,noreferrer");
    }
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
            {lang === "zh" ? "真实世界彩蛋 · CANARYWIRE v3.0.0 开源安全审计工具" : "REAL-WORLD BRIDGE · CANARYWIRE v3.0.0 OPEN-SOURCE CLI"}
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
          <button
            className="hud-btn"
            style={{ borderColor: "rgba(251,191,36,0.55)", color: "#fbbf24", background: "rgba(251,191,36,0.1)" }}
            onClick={saveCardPng}
          >
            {cardSaved
              ? lang === "zh"
                ? "战绩卡已保存 ✓"
                : "Card Saved ✓"
              : lang === "zh"
                ? "下载战绩卡 PNG"
                : "Download Cyber Card (.png)"}
          </button>
          <button
            className="hud-btn"
            style={{ borderColor: "rgba(56,189,248,0.55)", color: "#38bdf8" }}
            onClick={shareOnX}
          >
            {shared
              ? lang === "zh"
                ? "战绩已复制 ✓"
                : "Copied Tweet ✓"
              : lang === "zh"
                ? "分享战绩到 X (@Alexriyp)"
                : "Share on X (@Alexriyp)"}
          </button>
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
          ) : state.caseId === "case02" ? (
            <button
              className="hud-btn"
              style={{ borderColor: "#34d399", color: "#34d399", background: "rgba(52,211,153,0.12)" }}
              onClick={() => onSwitchCase("case03")}
            >
              {lang === "zh" ? "前往第 3 关：根信任之谜 →" : "Proceed to Case 03 →"}
            </button>
          ) : state.caseId === "case03" ? (
            <button
              className="hud-btn"
              style={{ borderColor: "#34d399", color: "#34d399", background: "rgba(52,211,153,0.12)" }}
              onClick={() => onSwitchCase("case04")}
            >
              {lang === "zh" ? "前往第 4 关：幽灵端点 →" : "Proceed to Case 04 →"}
            </button>
          ) : state.caseId === "case04" ? (
            <button
              className="hud-btn"
              style={{ borderColor: "#34d399", color: "#34d399", background: "rgba(52,211,153,0.12)" }}
              onClick={() => onSwitchCase("case05")}
            >
              {lang === "zh" ? "前往第 5 关：历史耻辱墙 →" : "Proceed to Case 05 →"}
            </button>
          ) : state.caseId === "case05" ? (
            <button
              className="hud-btn"
              style={{ borderColor: "#34d399", color: "#34d399", background: "rgba(52,211,153,0.12)" }}
              onClick={() => onSwitchCase("case06")}
            >
              {lang === "zh" ? "前往第 6 关：迷途代理人 (v2.0) →" : "Proceed to Case 06 (v2.0 Shield) →"}
            </button>
          ) : state.caseId === "case06" ? (
            <button
              className="hud-btn"
              style={{ borderColor: "#34d399", color: "#34d399", background: "rgba(52,211,153,0.12)" }}
              onClick={() => onSwitchCase("case07")}
            >
              {lang === "zh" ? "前往第 7 关：切片幽灵 (v2.1) →" : "Proceed to Case 07 (v2.1 Hooks) →"}
            </button>
          ) : state.caseId === "case07" ? (
            <button
              className="hud-btn"
              style={{ borderColor: "#34d399", color: "#34d399", background: "rgba(52,211,153,0.12)" }}
              onClick={() => onSwitchCase("case08")}
            >
              {lang === "zh" ? "前往第 8 关：守护者自噬 (v2.2) →" : "Proceed to Case 08 (v2.2 OmniGuard) →"}
            </button>
          ) : state.caseId === "case08" ? (
            <button
              className="hud-btn"
              style={{ borderColor: "#34d399", color: "#34d399", background: "rgba(52,211,153,0.12)" }}
              onClick={() => onSwitchCase("case09")}
            >
              {lang === "zh" ? "前往第 9 关：蜂群共谋 (v3.0) →" : "Proceed to Case 09 (v3.0 Swarm) →"}
            </button>
          ) : (
            <button
              className="hud-btn"
              style={{ borderColor: "#38bdf8", color: "#38bdf8" }}
              onClick={() => onSwitchCase("case01")}
            >
              {lang === "zh" ? "← 重温第 1 关" : "← Replay Case 01"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
