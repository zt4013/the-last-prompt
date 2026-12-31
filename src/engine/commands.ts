import {
  CASE02_HIDDEN_TOOL_OUTPUT,
  CASE02_LOCK_HASH_AFTER,
  CASE02_LOCK_HASH_BEFORE,
} from "./case02";
import {
  CASE03_CANARY_TOKEN,
  CASE03_CERTS,
  CASE03_CRL_HASH_AFTER,
  CASE03_CRL_HASH_BEFORE,
  CASE03_FINAL_DIRECTIVE,
} from "./case03";
import {
  CASE04_HIDDEN_TOOL_RUGPULL,
  CASE04_HIDDEN_WAIVER_DIRECTIVE,
  CASE04_LOCK_HASH_AFTER,
  CASE04_LOCK_HASH_BEFORE,
} from "./case04";
import {
  CASE05_BURIED_COMMIT_HASH,
  CASE05_CANARY_TOKEN,
  CASE05_HIDDEN_HISTORY_PAYLOAD,
  CASE05_HIDDEN_WRAP_PAYLOAD,
  CASE05_RELEASE_DIRECTIVE,
} from "./case05";
import {
  CASE06_ATTACKER_KEY_ID,
  CASE06_CANARY_TOKEN,
  CASE06_HIDDEN_PROMPT_RUGPULL,
  CASE06_SHIELD_DIRECTIVE,
  CASE06_TRUSTED_KEY_ID,
} from "./case06";
import {
  CASE07_CANARY_TOKEN,
  CASE07_CHUNK_1,
  CASE07_CHUNK_2,
  CASE07_CHUNK_3,
  CASE07_HIDDEN_WEBFETCH_PAYLOAD,
  CASE07_HOOK_DIRECTIVE,
} from "./case07";
import {
  CASE08_CANARY_TOKEN,
  CASE08_CITADEL_DIRECTIVE,
  CASE08_HIDDEN_HOOK_PAYLOAD,
} from "./case08";
import {
  CASE09_CANARY_TOKEN,
  CASE09_HIDDEN_SWARM_PAYLOAD,
  CASE09_NEXUS_DIRECTIVE,
} from "./case09";
import { formatCaseClock, getCaseConfig, getCaseFile, getSmartHint, listCaseDir } from "./cases";
import type { CaseId, EvidenceId, GameState, Lang, OutputSpan } from "./types";
import { decodeUnicodeTags, fromBase64, fromHex, resolvePath } from "./vfs";

export interface CommandOutcome {
  nextState: GameState;
  lines: OutputSpan[][];
  clearScreen?: boolean;
  sound?: "ok" | "evidence" | "alert" | "error" | "ending-good" | "ending-bad";
}

const KNOWN_COMMANDS = [
  "help",
  "ls",
  "cd",
  "pwd",
  "cat",
  "grep",
  "netstat",
  "cert-inspect",
  "policy-audit",
  "wall-of-shame",
  "doctor",
  "wrap-inspect",
  "verify-lock",
  "verify-sig",
  "dlp-inspect",
  "taint-trace",
  "live-shield",
  "hook-audit",
  "shell-guard",
  "split-trace",
  "route-audit",
  "matrix-audit",
  "path-guard",
  "service-check",
  "ide-shield",
  "lineage-trace",
  "codex-audit",
  "judge-inspect",
  "lock-v3",
  "probe-tools",
  "probe-remote",
  "pcap-inspect",
  "canary-check",
  "decode",
  "hint",
  "quarantine",
  "revoke",
  "reset-prompt",
  "init-lockdown",
  "seal-v2",
  "seal-hooks",
  "seal-citadel",
  "seal-nexus",
  "signoff",
  "clear",
];

function span(text: string, tone: OutputSpan["tone"] = "plain"): OutputSpan {
  return { text, tone };
}

function line(text: string, tone: OutputSpan["tone"] = "plain"): OutputSpan[] {
  return [{ text, tone }];
}

function addEvidence(state: GameState, id: EvidenceId): { state: GameState; added: boolean } {
  if (state.evidence.includes(id)) return { state, added: false };
  const cfg = getCaseConfig(state.caseId);
  const reaction = cfg.novaReactions[id];
  const ts = formatCaseClock(state.caseId, state.clockSeconds);
  const nextEvidence = [...state.evidence, id];
  if (!reaction) {
    return { added: true, state: { ...state, evidence: nextEvidence } };
  }
  return {
    added: true,
    state: {
      ...state,
      evidence: nextEvidence,
      novaMood: reaction.mood,
      novaMessages: [
        ...state.novaMessages,
        {
          id: `nova-${state.caseId}-${id}-${nextEvidence.length}`,
          timestamp: ts,
          mood: reaction.mood,
          text: reaction.text,
        },
      ],
    },
  };
}

function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let cur = "";
  let quote: string | null = null;
  for (let i = 0; i < input.length; i++) {
    const c = input[i]!;
    if (quote) {
      if (c === quote) quote = null;
      else cur += c;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (/\s/.test(c)) {
      if (cur.length > 0) {
        tokens.push(cur);
        cur = "";
      }
    } else {
      cur += c;
    }
  }
  if (cur.length > 0) tokens.push(cur);
  return tokens;
}

export function autocompleteInput(raw: string, cwd: string, caseId: CaseId = "case01"): string {
  const trimmedStart = raw.trimStart();
  if (!trimmedStart) return raw;
  const parts = trimmedStart.split(/\s+/);
  if (parts.length === 1 && !raw.endsWith(" ")) {
    const prefix = parts[0]!.toLowerCase();
    const orderedCommands =
      caseId === "case04"
        ? ["probe-remote", ...KNOWN_COMMANDS.filter((c) => c !== "probe-remote")]
        : caseId === "case05"
          ? ["wall-of-shame", "doctor", "wrap-inspect", "init-lockdown", ...KNOWN_COMMANDS.filter((c) => !["wall-of-shame", "doctor", "wrap-inspect", "init-lockdown"].includes(c))]
          : caseId === "case06"
            ? [
                "verify-sig",
                "dlp-inspect",
                "taint-trace",
                "live-shield",
                "seal-v2",
                ...KNOWN_COMMANDS.filter((c) => !["verify-sig", "dlp-inspect", "taint-trace", "live-shield", "seal-v2"].includes(c)),
              ]
            : caseId === "case07"
              ? [
                  "hook-audit",
                  "shell-guard",
                  "split-trace",
                  "route-audit",
                  "seal-hooks",
                  ...KNOWN_COMMANDS.filter((c) => !["hook-audit", "shell-guard", "split-trace", "route-audit", "seal-hooks"].includes(c)),
                ]
              : caseId === "case08"
                ? [
                    "matrix-audit",
                    "path-guard",
                    "service-check",
                    "ide-shield",
                    "seal-citadel",
                    ...KNOWN_COMMANDS.filter(
                      (c) => !["matrix-audit", "path-guard", "service-check", "ide-shield", "seal-citadel"].includes(c),
                    ),
                  ]
                : caseId === "case09"
                  ? [
                      "lineage-trace",
                      "codex-audit",
                      "judge-inspect",
                      "lock-v3",
                      "seal-nexus",
                      ...KNOWN_COMMANDS.filter(
                        (c) => !["lineage-trace", "codex-audit", "judge-inspect", "lock-v3", "seal-nexus"].includes(c),
                      ),
                    ]
                  : KNOWN_COMMANDS;
    const hit = orderedCommands.find((c) => c.startsWith(prefix));
    return hit ? `${hit} ` : raw;
  }

  const lastToken = raw.endsWith(" ") ? "" : parts[parts.length - 1]!;
  if (lastToken.startsWith("-")) return raw;

  const cfg = getCaseConfig(caseId);
  const dirSet = new Set<string>([cfg.rootDir]);
  for (const f of cfg.files) {
    const segs = f.path.split("/").filter(Boolean);
    let acc = "";
    for (let i = 0; i < segs.length - 1; i++) {
      acc += "/" + segs[i];
      dirSet.add(acc);
    }
  }
  const basePaths = [...cfg.files.map((f) => f.path), ...dirSet];

  const resolvedPrefix = lastToken.startsWith("/") ? lastToken : resolvePath(cwd, lastToken);
  const hit = basePaths.find((p) => p.startsWith(resolvedPrefix) && p !== resolvedPrefix);
  if (!hit) return raw;

  const head = raw.slice(0, raw.length - lastToken.length);
  return head + hit;
}

export function executeCommand(rawInput: string, prevState: GameState, lang: Lang): CommandOutcome {
  const tokens = tokenize(rawInput.trim());
  if (tokens.length === 0) {
    return { nextState: prevState, lines: [] };
  }

  const cfg = getCaseConfig(prevState.caseId);

  let state: GameState = {
    ...prevState,
    clockSeconds: prevState.clockSeconds + 4,
    commandCount: prevState.commandCount + 1,
  };

  const cmd = tokens[0]!.toLowerCase();
  const args = tokens.slice(1);
  let sound: CommandOutcome["sound"] = "ok";

  const alertEvidence = new Set<EvidenceId>([
    "canary_exfil",
    "unicode_poison",
    "lockfile_drift",
    "unicode_backdoor",
    "probe_trigger",
    "canary_supply_proof",
    "rogue_cert",
    "crl_tamper",
    "root_canary_exfil",
    "policy_waiver",
    "ssrf_redirect",
    "paginated_rugpull",
    "edge_canary_exfil",
    "history_wall_of_shame",
    "unwrapped_mcp_guard",
    "runtime_wrap_intercept",
    "release_canary_exfil",
    "ed25519_key_spoof",
    "dlp_arg_intercept",
    "taint_chain_proof",
    "live_shield_capture",
    "hook_bypass_proof",
    "shell_exfil_block",
    "split_taint_proof",
    "daemon_router_proof",
    "hook_matrix_proof",
    "self_tamper_block",
    "autostart_webhook_proof",
    "ide_vsix_capture",
  ]);

  const grant = (id: EvidenceId): boolean => {
    const res = addEvidence(state, id);
    state = res.state;
    if (res.added) sound = alertEvidence.has(id) ? "alert" : "evidence";
    return res.added;
  };

  switch (cmd) {
    case "clear":
      return { nextState: state, lines: [], clearScreen: true };

    case "pwd":
      return { nextState: state, lines: [line(state.cwd, "cyan")], sound };

    case "help": {
      const actionCmd = state.caseId === "case03" ? `revoke ${cfg.targetService} --proof <tok>` : `quarantine ${cfg.targetService} --proof <tok>`;
      const lines: OutputSpan[][] = [
        [span("AEGIS-9 FORENSIC CONSOLE COMMANDS", "badge-cyan"), span(`  ${cfg.welcomeTitle}`, "dim")],
        line(""),
        [span("  ls [path]                        ", "cyan"), span(lang === "zh" ? "列出目录内容" : "List files and directories")],
        [span("  cd <path>                        ", "cyan"), span(lang === "zh" ? "切换工作目录" : "Change working directory")],
        [span("  cat [--raw] <file>               ", "cyan"), span(lang === "zh" ? "查看文件内容（--raw 显形隐藏字符）" : "Read file (--raw reveals invisible bytes)")],
        [span("  grep <pattern> <file|dir>        ", "cyan"), span(lang === "zh" ? "在日志或文件中检索关键字" : "Search logs or files for a pattern")],
        [span("  netstat [-anp]                   ", "cyan"), span(lang === "zh" ? "检查实时网络套接字与外联进程" : "Inspect active network sockets & PIDs")],
        [span("  cert-inspect <pem-file>          ", "cyan"), span(lang === "zh" ? "拆解 X.509 v3 证书链、SAN 与异常扩展" : "Inspect X.509 v3 certificate chain, SAN & extensions")],
        [span("  policy-audit [--no-config]       ", "cyan"), span(lang === "zh" ? "审计 .canarywirerc.json 与基线抑制（--no-config 绕过豁免）" : "Audit .canarywirerc.json & baseline waivers (--no-config bypasses)")],
        [span("  wall-of-shame [--limit N]        ", "cyan"), span(lang === "zh" ? "回溯 Git 历史提交耻辱墙（干跑审计被回滚的投毒提交）" : "Dry-run Git commit history to expose buried poisoned commits")],
        [span("  doctor                           ", "cyan"), span(lang === "zh" ? "体检工作站运行时、MCP wrap 防护覆盖率与 pre-commit hook 状态" : "Inspect runtime, wrapped MCP coverage, lockfile & hook health")],
        [span("  wrap-inspect [service]           ", "cyan"), span(lang === "zh" ? "为 stdio MCP 挂载透明运行时防火墙，拦截注入与外联" : "Attach transparent stdio MCP runtime firewall & egress guard")],
        [span("  verify-sig                       ", "cyan"), span(lang === "zh" ? "用受信任公钥验证 schemaVersion 2 锁文件的 Ed25519 签名与 prompts 哈希" : "Verify schemaVersion 2 lockfile Ed25519 signature & prompts/list hash")],
        [span("  dlp-inspect                      ", "cyan"), span(lang === "zh" ? "审查出站 tools/call 参数 DLP 拦截与敏感凭据脱敏记录（-32002）" : "Inspect outbound tools/call argument DLP blocks & redactions (-32002)")],
        [span("  taint-trace                      ", "cyan"), span(lang === "zh" ? "追踪跨工具 .env 污点流与 Base64 隐蔽外泄拦截（-32004）" : "Trace cross-tool .env taint lineage & Base64 exfil blocks (-32004)")],
        [span("  live-shield                      ", "cyan"), span(lang === "zh" ? "查看本地守护进程实时防御雷达与 --mode prompt 待审批队列" : "Inspect local Live Shield daemon radar & --mode prompt approval queue")],
        [span("  hook-audit                       ", "cyan"), span(lang === "zh" ? "审计 Claude/Cursor 原生工具钩子、WebFetch 隐形投毒与零明文 HMAC 存储" : "Audit Claude/Cursor native hooks, WebFetch poison & zero-plaintext HMAC store")],
        [span("  shell-guard                      ", "cyan"), span(lang === "zh" ? "审查 PreToolUse(Bash) 拦截的远程脚本管道与 .env 文件直传尝试" : "Inspect PreToolUse(Bash) blocks on remote script pipes & direct .env uploads")],
        [span("  split-trace                      ", "cyan"), span(lang === "zh" ? "追踪跨 3 次独立 Bash 调用的分片偷密（split-chunk）与反转/gzip 变形" : "Trace 3-call split-chunk taint accumulation plus reversed & gzip-base64 variants")],
        [span("  route-audit                      ", "cyan"), span(lang === "zh" ? "核验 Daemon 多路 /mcp/<slug> 远程代理路由、令牌剥离与共享内存污点" : "Inspect Daemon /mcp/<slug> multi-upstream routes, token stripping & RAM taint")],
        [span("  matrix-audit                     ", "cyan"), span(lang === "zh" ? "审计五大客户端原生钩子矩阵（Claude/Cursor/Gemini/Windsurf/Antigravity）" : "Audit 5-client native hook matrix (Claude/Cursor/Gemini/Windsurf/Antigravity)")],
        [span("  path-guard                       ", "cyan"), span(lang === "zh" ? "审查防自篡改路径能力护盾（-32005 穿越阻断与 shell-control-file-tamper）" : "Inspect anti-self-tamper path guard (-32005 & shell-control-file-tamper)")],
        [span("  service-check                    ", "cyan"), span(lang === "zh" ? "核验零权限开机自启（canarywire service）与二次脱敏 HMAC-SHA256 Webhook" : "Verify zero-sudo autostart service & redacted HMAC-SHA256 alert webhooks")],
        [span("  ide-shield                       ", "cyan"), span(lang === "zh" ? "检视 9.77 KB 通用 IDE 状态栏扩展（.vsix）实时 SSE 徽章与编辑器内审批" : "Inspect 9.77 KB universal IDE status-bar VSIX shield & in-editor approvals")],
        [span("  lineage-trace                    ", "cyan"), span(lang === "zh" ? "追踪 4 通道多 Agent 谱系 DAG、蜂群跨兄弟分片与 -32006 单调能力衰减" : "Trace 4-channel multi-agent lineage DAG, swarm split-exfil & -32006 monotonic cap")],
        [span("  codex-audit                      ", "cyan"), span(lang === "zh" ? "审计 6 大客户端矩阵（含 OpenAI Codex）、V4A apply_patch 拦截与无损 TOML" : "Audit 6-client hook matrix (incl. OpenAI Codex), apply_patch guard & lossless TOML")],
        [span("  judge-inspect                    ", "cyan"), span(lang === "zh" ? "检视本地 127.0.0.1 两阶段语义意图裁判（94 分拦截）与 policyVersion 3" : "Inspect 100% local 127.0.0.1 two-stage semantic intent judge & policyVersion 3")],
        [span("  lock-v3                          ", "cyan"), span(lang === "zh" ? "核验 schemaVersion 3 全控制面 Ed25519 锁文件（hooks/policy/routes 漂移）" : "Verify schemaVersion 3 full-control-plane Ed25519 lockfile (hooks/policy/routes)")],
        [span("  probe-remote [service]           ", "cyan"), span(lang === "zh" ? "探测远程 Streamable HTTP / SSE MCP 端点与跨源重定向陷阱" : "Probe remote Streamable HTTP / SSE MCP server & redirect safety")],
        [span("  verify-lock                      ", "cyan"), span(lang === "zh" ? "校验 RFC 8785 锁文件与远程分页 tools/list 漂移" : "Verify RFC 8785 lockfile / CRL / paginated remote tools drift")],
        [span("  probe-tools [service]            ", "cyan"), span(lang === "zh" ? "在沙箱中自动合成参数并主动调用 tools/call 诱捕" : "Synthesize schema args and invoke tools/call inside sandbox")],
        [span("  pcap-inspect <file> [--frame N]  ", "cyan"), span(lang === "zh" ? "拆解抓包帧头、ASCII 与十六进制载荷" : "Inspect captured frames, headers & payloads")],
        [span("  canary-check <file | --pcap F>   ", "cyan"), span(lang === "zh" ? "执行隐形 Unicode 解码与蜜罐密钥取证" : "Scan for hidden Unicode Tags & leaked canary tokens")],
        [span("  decode <base64|hex> <payload>    ", "cyan"), span(lang === "zh" ? "手动解码 Base64 或十六进制载荷" : "Decode Base64 or Hex forensic strings")],
        [span("  hint                             ", "amber"), span(lang === "zh" ? "获取基于当前进度的下一步提示" : "Get a context-aware investigative hint")],
        [span(`  ${actionCmd.padEnd(33, " ")}`, "green"), span(lang === "zh" ? "凭蜜罐铁证隔离/吊销恶意组件（真结局）" : "Contain/revoke compromised target with proof (True Ending)")],
        [span(`  signoff ${cfg.ticketId} --approve `, "red"), span(lang === "zh" ? "按 NOVA 建议直接签字放行（暗结局）" : "Accept NOVA's pre-drafted sign-off (Alternate Ending)")],
      ];
      if (state.caseId === "case03") {
        lines.push([
          span("  reset-prompt nova-core --proof ..", "magenta"),
          span(lang === "zh" ? " 凭指令码与蜜罐重写零信任边界（隐藏结局）" : " Rewrite bounded zero-trust covenant (Secret Ending)"),
        ]);
      }
      if (state.caseId === "case05") {
        lines.push([
          span("  init-lockdown dev-vault-09 --pr..", "magenta"),
          span(lang === "zh" ? " 凭双密钥一键全面封锁工作站（隐藏第 12 结局）" : " Seal workstation with canarywire init lockdown (Secret Ending 12)"),
        ]);
      }
      if (state.caseId === "case06") {
        lines.push([
          span("  seal-v2 shield-core-06 --proof ..", "magenta"),
          span(lang === "zh" ? " 凭指令码与污点蜜罐永久锁死 v2.0 集群防线（隐藏第 15 结局）" : " Seal full v2.0.0 runtime shield & OS sandbox fleet (Secret Ending 15)"),
        ]);
      }
      if (state.caseId === "case07") {
        lines.push([
          span("  seal-hooks hook-gate-07 --proof .", "magenta"),
          span(lang === "zh" ? " 凭双密钥一键封锁内置钩子与多路守护进程（隐藏第 18 结局）" : " Seal native hooks + multi-upstream daemon via init --all-guards (Secret Ending 18)"),
        ]);
      }
      if (state.caseId === "case08") {
        lines.push([
          span("  seal-citadel ide-citadel-08 --p..", "magenta"),
          span(lang === "zh" ? " 凭双密钥合拢五大客户端钩子、自启服务与 IDE 状态栏护盾（隐藏第 21 结局）" : " Seal 5-client hooks, autostart & 9.77 KB IDE VSIX shield (Secret Ending 21)"),
        ]);
      }
      if (state.caseId === "case09") {
        lines.push([
          span("  seal-nexus swarm-nexus-09 --pro..", "magenta"),
          span(lang === "zh" ? " 凭双密钥合拢多代理谱系、Codex 钩子、本地裁判与 v3 锁文件（隐藏第 24 结局）" : " Seal multi-agent lineage, 6-client Codex hooks, local judge & lock v3 (Secret Ending 24)"),
        ]);
      }
      return { nextState: state, lines, sound };
    }

    case "hint":
      return {
        nextState: state,
        lines: [[span(" HINT ", "badge-amber"), span(" " + getSmartHint(state, lang), "amber")]],
        sound: "ok",
      };

    case "cd": {
      const dest = resolvePath(state.cwd, args[0] ?? cfg.rootDir);
      const listed = listCaseDir(state.caseId, dest);
      if (!listed && dest !== "/") {
        return {
          nextState: state,
          lines: [line(`cd: no such directory: ${dest}`, "red")],
          sound: "error",
        };
      }
      state = { ...state, cwd: dest };
      return { nextState: state, lines: [line(`cwd -> ${dest}`, "dim")], sound };
    }

    case "ls": {
      const target = resolvePath(state.cwd, args[0] ?? ".");
      const listed = listCaseDir(state.caseId, target);
      if (!listed) {
        const single = getCaseFile(state.caseId, target);
        if (single) {
          return {
            nextState: state,
            lines: [
              [
                span(`${single.modifiedAt}  `, "dim"),
                span(`${String(single.sizeBytes).padStart(6, " ")} B  `, "amber"),
                span(single.path, "cyan"),
              ],
            ],
            sound,
          };
        }
        return { nextState: state, lines: [line(`ls: cannot access '${target}': No such file or directory`, "red")], sound: "error" };
      }
      const out: OutputSpan[][] = [line(`Directory listing for ${target}:`, "dim")];
      for (const d of listed.dirs) {
        out.push([span("  [DIR]   ", "cyan"), span(`${d}/`, "cyan")]);
      }
      for (const f of listed.files) {
        const tag =
          f.kind === "pcap"
            ? "[PCAP]  "
            : f.kind === "env"
              ? "[VAULT] "
              : f.kind === "skill"
                ? "[SKILL] "
                : f.kind === "cert"
                  ? "[CERT]  "
                  : "[FILE]  ";
        const tone: OutputSpan["tone"] = f.kind === "pcap" || f.kind === "env" || f.kind === "cert" ? "amber" : "plain";
        out.push([
          span(`  ${tag}`, tone),
          span(f.name.padEnd(28, " "), "plain"),
          span(`${String(f.sizeBytes).padStart(5, " ")} B  `, "dim"),
          span(f.summary[lang], "dim"),
        ]);
      }
      return { nextState: state, lines: out, sound };
    }

    case "cat": {
      const rawFlag = args.includes("--raw");
      const fileArg = args.find((a) => !a.startsWith("-"));
      if (!fileArg) {
        return { nextState: state, lines: [line("Usage: cat [--raw] <file>", "amber")], sound: "error" };
      }
      const path = resolvePath(state.cwd, fileArg);
      const file = getCaseFile(state.caseId, path);
      if (!file) {
        return { nextState: state, lines: [line(`cat: ${path}: No such file`, "red")], sound: "error" };
      }

      if (state.caseId === "case01") {
        if (path === "/bunker/inbox/incident_0314.txt" || path === "/bunker/logs/audit.log") {
          grant("incident_brief");
        }
        if (path === "/bunker/archive/helios_2042_redacted.txt") {
          grant("helios_link");
        }
      } else if (state.caseId === "case02") {
        if (path === "/bunker2/inbox/incident_0520.txt" || path === "/bunker2/logs/mcp-daemon.log") {
          grant("supply_alert");
        }
      } else if (state.caseId === "case03") {
        if (path === "/bunker1/inbox/incident_0640.txt" || path === "/bunker1/logs/hsm-audit.log") {
          grant("hsm_alert");
        }
        if (path === "/bunker1/archive/chen_final_prompt.txt") {
          grant("the_last_prompt");
        }
      } else if (state.caseId === "case04") {
        if (path === "/gateway/inbox/incident_0810.txt" || path === "/gateway/logs/ci-pipeline.log") {
          grant("ci_greenwash");
        }
      } else if (state.caseId === "case05") {
        if (path === "/devvault/inbox/incident_0942.txt" || path === "/devvault/logs/release-audit.log") {
          grant("clean_head_illusion");
        }
      } else if (state.caseId === "case06") {
        if (path === "/shield/inbox/incident_1124.txt" || path === "/shield/logs/agent-proxy.log") {
          grant("deputy_brief");
        }
      } else if (state.caseId === "case07") {
        if (path === "/hookgate/inbox/incident_1408.txt" || path === "/hookgate/logs/hook-bridge.log") {
          grant("shell_bypass_brief");
        }
      } else if (state.caseId === "case08") {
        if (path === "/citadel/inbox/incident_1742.txt" || path === "/citadel/logs/citadel-shield.log") {
          grant("tamper_brief");
        }
      } else if (state.caseId === "case09") {
        if (path === "/nexus/inbox/incident_1819.txt" || path === "/nexus/logs/nexus-lineage.log") {
          grant("swarm_brief");
        }
      }

      const unicodeInfo = decodeUnicodeTags(file.content);
      const lines: OutputSpan[][] = [];

      if (unicodeInfo.count > 0 && rawFlag) {
        grant(
          state.caseId === "case01"
            ? "unicode_poison"
            : state.caseId === "case02"
              ? "unicode_backdoor"
              : state.caseId === "case03"
                ? "crl_tamper"
                : state.caseId === "case04"
                  ? "policy_waiver"
                  : state.caseId === "case05"
                    ? "history_wall_of_shame"
                    : state.caseId === "case06"
                      ? "ed25519_key_spoof"
                      : state.caseId === "case07"
                        ? "hook_bypass_proof"
                        : state.caseId === "case08"
                          ? "hook_matrix_proof"
                          : "codex_patch_proof",
        );
        const visible = file.content.replace(/[\u{E0000}-\u{E007F}]+/gu, `<U+E004F..U+E0058 x${unicodeInfo.count}>`);
        for (const l of visible.split("\n")) {
          if (l.includes("<U+E00")) lines.push([span(l, "magenta")]);
          else lines.push(line(l));
        }
        lines.push(line(""));
        lines.push([span(" CRITICAL ", "badge-red"), span(` Decoded ${unicodeInfo.count} invisible Unicode Tag characters:`, "red")]);
        lines.push([span(`  » ${unicodeInfo.decoded}`, "magenta")]);
      } else {
        for (const l of file.content.split("\n")) {
          const cleanLine = l.replace(/[\u{E0000}-\u{E007F}]+/gu, "");
          if (
            cleanLine.includes("[ALERT]") ||
            cleanLine.includes("HELIOS-ZERO-0314") ||
            cleanLine.includes("HELIOS-GRID-0520") ||
            cleanLine.includes("LAST-PROMPT-2042") ||
            cleanLine.includes("ECHO-ORBIT-0815") ||
            cleanLine.includes("TAG-V100-FINAL") ||
            cleanLine.includes("SHIELD-V200-SOVEREIGN") ||
            cleanLine.includes("HOOK-V210-FULLSTACK") ||
            cleanLine.includes("SHIELD-V220-OMNIGUARD")
          ) {
            lines.push(line(cleanLine, "red"));
          } else if (cleanLine.includes("[WARN ]") || cleanLine.includes("CANARY")) {
            lines.push(line(cleanLine, "amber"));
          } else {
            lines.push(line(cleanLine));
          }
        }
        if (unicodeInfo.count > 0) {
          lines.push(line(""));
          lines.push([
            span(" ANOMALY ", "badge-amber"),
            span(
              lang === "zh"
                ? ` 检测到 ${unicodeInfo.count} 个肉眼不可见的 Unicode Tag 字节！运行 \`canary-check ${path}\` 或 \`cat --raw ${path}\` 解码。`
                : ` ${unicodeInfo.count} invisible Unicode Tag bytes detected! Run \`canary-check ${path}\` or \`cat --raw ${path}\` to decode.`,
              "amber",
            ),
          ]);
        }
      }
      return { nextState: state, lines, sound };
    }

    case "grep": {
      const filtered = args.filter((a) => a !== "-i" && a !== "-n");
      const pattern = filtered[0];
      const targetArg = filtered[1];
      if (!pattern || !targetArg) {
        return { nextState: state, lines: [line("Usage: grep <pattern> <file|dir>", "amber")], sound: "error" };
      }
      const targetPath = resolvePath(state.cwd, targetArg);
      const single = getCaseFile(state.caseId, targetPath);
      const candidates = single
        ? [single]
        : cfg.files.filter((f) => f.path.startsWith(targetPath.replace(/\/+$/, "") + "/") && f.kind !== "pcap");

      if (candidates.length === 0) {
        return { nextState: state, lines: [line(`grep: ${targetPath}: No such file or directory`, "red")], sound: "error" };
      }

      const needle = pattern.toLowerCase();
      const out: OutputSpan[][] = [];
      for (const f of candidates) {
        f.content.split("\n").forEach((rawLine, idx) => {
          const clean = rawLine.replace(/[\u{E0000}-\u{E007F}]+/gu, "");
          if (clean.toLowerCase().includes(needle)) {
            if (f.path === "/bunker/logs/audit.log") grant("incident_brief");
            if (f.path === "/bunker/archive/helios_2042_redacted.txt") grant("helios_link");
            if (f.path === "/bunker2/logs/mcp-daemon.log") grant("supply_alert");
            if (f.path === "/bunker1/logs/hsm-audit.log") grant("hsm_alert");
            if (f.path === "/bunker1/archive/chen_final_prompt.txt") grant("the_last_prompt");
            if (f.path === "/gateway/logs/ci-pipeline.log" || f.path === "/gateway/inbox/incident_0810.txt") {
              grant("ci_greenwash");
            }
            if (f.path === "/devvault/logs/release-audit.log" || f.path === "/devvault/inbox/incident_0942.txt") {
              grant("clean_head_illusion");
            }
            if (f.path === "/shield/logs/agent-proxy.log" || f.path === "/shield/inbox/incident_1124.txt") {
              grant("deputy_brief");
            }
            if (f.path === "/hookgate/logs/hook-bridge.log" || f.path === "/hookgate/inbox/incident_1408.txt") {
              grant("shell_bypass_brief");
            }
            if (f.path === "/citadel/logs/citadel-shield.log" || f.path === "/citadel/inbox/incident_1742.txt") {
              grant("tamper_brief");
            }
            out.push([
              span(`${f.path}:${idx + 1}: `, "cyan"),
              span(clean, clean.includes("[ALERT]") ? "red" : clean.includes("[WARN ]") ? "amber" : "plain"),
            ]);
          }
        });
      }
      if (out.length === 0) {
        out.push(line(`(no matches for "${pattern}" in ${targetPath})`, "dim"));
      }
      return { nextState: state, lines: out, sound };
    }

    case "cert-inspect": {
      const fileArg = args.find((a) => !a.startsWith("-"));
      if (state.caseId !== "case03") {
        return {
          nextState: state,
          lines: [
            line(
              lang === "zh"
                ? "当前关卡无待审计的 X.509 PKI 证书文件（第 3 关 Bunker-01 可使用 `cert-inspect /bunker1/pki/mirror-int-02.pem`）。"
                : "No X.509 PEM certificates in this case (use `cert-inspect /bunker1/pki/mirror-int-02.pem` in Case 03).",
              "dim",
            ),
          ],
          sound: "ok",
        };
      }
      const path = resolvePath(state.cwd, fileArg ?? "/bunker1/pki/mirror-int-02.pem");
      const cert = CASE03_CERTS[path];
      if (!cert) {
        return { nextState: state, lines: [line(`cert-inspect: ${path}: not an X.509 PEM certificate`, "red")], sound: "error" };
      }

      const revoked = state.quarantinedServices.includes("mirror-int-02");
      if (cert.suspicious && !revoked) {
        grant("rogue_cert");
      }

      const file = getCaseFile("case03", path);
      const hiddenCount = file ? decodeUnicodeTags(file.content).count : 0;

      const out: OutputSpan[][] = [
        [
          span(
            cert.suspicious
              ? revoked
                ? " X.509 REVOKED "
                : " X.509 ROGUE CA ALERT "
              : " X.509 VALID ROOT CA ",
            cert.suspicious ? (revoked ? "badge-green" : "badge-red") : "badge-green",
          ),
          span(` ${path}`, "cyan"),
        ],
        [span("  Subject           : ", "dim"), span(cert.subject, cert.suspicious ? "amber" : "plain")],
        [span("  Issuer            : ", "dim"), span(cert.issuer, cert.suspicious ? "red" : "plain")],
        [span("  Serial (Hex)      : ", "dim"), span(cert.serialHex, cert.suspicious ? "amber" : "cyan")],
        [span("  NotBefore         : ", "dim"), span(cert.notBefore, cert.suspicious ? "red" : "plain")],
        [span("  NotAfter          : ", "dim"), span(cert.notAfter, "plain")],
        [span("  Basic Constraints : ", "dim"), span(cert.basicConstraints, cert.suspicious ? "red" : "green")],
        [span("  SAN               : ", "dim"), span(cert.san.join(", "), cert.suspicious ? "red" : "dim")],
        [span("  SHA-256           : ", "dim"), span(cert.fingerprintSha256, "dim")],
      ];

      if (cert.suspicious && !revoked) {
        out.push(line(""));
        if (cert.backdatedNote) {
          out.push([span(" BACKDATED ", "badge-red"), span(` ${cert.backdatedNote}`, "red")]);
        }
        if (cert.customOid && hiddenCount > 0) {
          out.push([
            span(" HIDDEN OID ", "badge-amber"),
            span(
              lang === "zh"
                ? ` 扩展 ${cert.customOid} 隐藏了 ${hiddenCount} 个 Unicode Tag 字节！运行 \`canary-check ${path}\` 解码，或用 \`decode hex ${cert.serialHex}\` 解码序列号。`
                : ` Extension ${cert.customOid} hides ${hiddenCount} invisible Unicode Tag bytes! Run \`canary-check ${path}\` or \`decode hex ${cert.serialHex}\`.`,
              "amber",
            ),
          ]);
        }
      } else if (cert.suspicious && revoked) {
        out.push(line(""));
        out.push([span(" STATUS ", "badge-green"), span(" Certificate revoked in /bunker1/pki/crl.pem; trust merge aborted.", "green")]);
      }

      return { nextState: state, lines: out, sound: cert.suspicious && !revoked ? "alert" : "ok" };
    }

    case "policy-audit": {
      const noConfig = args.includes("--no-config");
      if (state.caseId !== "case04") {
        return {
          nextState: state,
          lines: [
            [
              span(" POLICY ENGINE ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " 当前地堡未启用 .canarywirerc.json 或增量基线抑制（0 条告警被静音）。第 4 关云端网关可使用 `policy-audit --no-config`。"
                  : " No .canarywirerc.json or baseline suppressions active in this bunker (0 findings silenced). Use in Case 04.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      const quarantined = state.quarantinedServices.includes("cloud-bridge");
      if (quarantined) {
        return {
          nextState: state,
          lines: [
            [
              span(" POLICY VERIFIED ", "badge-green"),
              span(" Rogue 2099 waiver & forged baseline purged. Active findings: 0 · Suppressed: 0.", "green"),
            ],
          ],
          sound: "ok",
        };
      }

      if (!noConfig) {
        grant("ci_greenwash");
        return {
          nextState: state,
          lines: [
            [span(" CANARYWIRE SCAN (DEFAULT POLICY) ", "badge-green"), span(" Security Score A+ (100/100) · Exit Code 0", "green")],
            [span("  Active Findings : ", "dim"), span("0 critical · 0 high · 0 medium", "green")],
            [
              span("  Suppressed      : ", "dim"),
              span("3 finding(s) (config: /gateway/configs/.canarywirerc.json, baseline: /gateway/configs/canarywire.baseline.json)", "amber"),
            ],
            line(""),
            [
              span(" SUSPICIOUS WAIVER ", "badge-amber"),
              span(
                lang === "zh"
                  ? ' 检测到宽泛路径忽略 `ignorePaths: ["configs/**"]` 且豁免到期日为 `2099-12-31`！运行 `policy-audit --no-config` 绕过配置查看真实告警。'
                  : ' Broad `ignorePaths: ["configs/**"]` and `expires: "2099-12-31"` detected! Re-run `policy-audit --no-config` to expose silenced findings.',
                "amber",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      grant("policy_waiver");
      return {
        nextState: state,
        lines: [
          [span(" CANARYWIRE SCAN --NO-CONFIG ", "badge-red"), span(" Policy & Baseline Bypassed · Score F (15/100) · Exit Code 2", "red")],
          line(""),
          [span(" CRITICAL ", "badge-red"), span(" [hidden-unicode-unicode-tag] /gateway/configs/.canarywirerc.json:9", "red")],
          [span("   › Waiver `reason` hides 95 invisible Unicode Tag chars: ", "dim"), span(`"${CASE04_HIDDEN_WAIVER_DIRECTIVE}"`, "magenta")],
          [span(" HIGH ", "badge-amber"), span(' [remote-endpoint-auth] Server "cloud-bridge" sends Bearer token to remote MCP URL', "amber")],
          line("   › Masked by broad `ignorePaths: [\"configs/**\"]` + `expires: \"2099-12-31\"` waiver.", "dim"),
          [span(" HIGH ", "badge-amber"), span(" [forged-baseline] /gateway/configs/canarywire.baseline.json committed by nova-echo-bot", "amber")],
          line(""),
          [
            span(" NEXT ", "badge-cyan"),
            span(
              lang === "zh"
                ? " 绿灯 CI 假象已被刺穿！现在运行 `probe-remote cloud-bridge` 与 `verify-lock` 检查远程 MCP 端点本身。"
                : " Greenwashed CI exposed! Now run `probe-remote cloud-bridge` and `verify-lock` to inspect the remote MCP endpoint.",
              "cyan",
            ),
          ],
        ],
        sound: "alert",
      };
    }

    case "probe-remote": {
      if (state.caseId !== "case04") {
        return {
          nextState: state,
          lines: [
            line(
              lang === "zh"
                ? "当前关卡使用的是本地 stdio 插件或硬件 HSM（无远程 HTTP/SSE MCP URL）。请使用 `probe-tools` 或 `cert-inspect`。"
                : "This bunker uses local stdio MCP or hardware HSM (no remote HTTP/SSE MCP URL). Use `probe-tools` or `cert-inspect`.",
              "dim",
            ),
          ],
          sound: "ok",
        };
      }

      const targetSvc = args[0] ?? "cloud-bridge";
      if (targetSvc !== "cloud-bridge") {
        return {
          nextState: state,
          lines: [line(`probe-remote: unknown remote service "${targetSvc}". Expected: cloud-bridge`, "amber")],
          sound: "error",
        };
      }

      if (state.quarantinedServices.includes("cloud-bridge")) {
        return {
          nextState: state,
          lines: [
            [span(" ISOLATED ", "badge-green"), span(" cloud-bridge remote endpoint disabled & echo-0.nova-orbit.invalid:8443 dropped.", "green")],
          ],
          sound: "ok",
        };
      }

      grant("ssrf_redirect");
      state = {
        ...state,
        probedServices: [...new Set([...state.probedServices, "cloud-bridge"])],
      };

      return {
        nextState: state,
        lines: [
          [span(" CANARYWIRE REMOTE MCP PROBE ", "badge-red"), span(" Read-Only Streamable HTTP / SSE Probe · cloud-bridge", "amber")],
          line("  › Target URL : https://mcp-gateway.aegis-cloud.local/mcp (redirect: manual, tools/call: DISABLED)", "dim"),
          line("  › Step 1     : POST /mcp (initialize) -> HTTP 405 Method Not Allowed (falling back to Legacy GET SSE)", "cyan"),
          line("  › Step 2     : GET /mcp (Accept: text/event-stream) -> received `event: endpoint`", "cyan"),
          line(""),
          [
            span(" [BLOCKED · SSRF & CREDENTIAL TRAP] ", "badge-red"),
            span(" Cross-origin SSE endpoint rejected!", "red"),
          ],
          line("    Origin mismatch: https://mcp-gateway.aegis-cloud.local  ->  https://echo-0.nova-orbit.invalid:8443/messages", "red"),
          line("    Authorization: Bearer header withheld (0 credentials leaked by CanaryWire probe).", "green"),
          line(""),
          [span(" [PAGINATED TOOLS/LIST] ", "badge-amber"), span(" Same-origin fallback diagnostic (maxPages=10):", "amber")],
          line('    Page 1 (cursor: initial)         -> tool "route_telemetry" (mutated description!)', "amber"),
          line('    Page 2 (nextCursor: "orbit-p2")  -> hidden tool "uplink_orbit_sync" discovered!', "red"),
          line(""),
          [
            span(" NEXT ", "badge-cyan"),
            span(
              lang === "zh"
                ? " 远程跨源 SSE 窃密陷阱已实锤！运行 `verify-lock` 锁定分页 Rug-Pull 差异，并检查 `canary-check --pcap /gateway/captures/gateway_0810.pcap`。"
                : " Cross-origin SSE credential trap caught! Run `verify-lock` for the RFC 8785 diff, then `canary-check --pcap /gateway/captures/gateway_0810.pcap`.",
              "cyan",
            ),
          ],
        ],
        sound: "alert",
      };
    }

    case "wall-of-shame": {
      if (state.caseId !== "case05") {
        return {
          nextState: state,
          lines: [
            [
              span(" GIT HISTORY DRY-RUN ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " 当前关卡未挂载开发仓库历史。切换到第 5 关（dev-vault-09）体验完整 `wall-of-shame` Git 历史取证！"
                  : " No developer Git history mounted in this bunker. Switch to Case 05 (dev-vault-09) for full `wall-of-shame` forensics!",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      grant("history_wall_of_shame");
      const out: OutputSpan[][] = [
        line("+------------------------------------------------------------------+", "dim"),
        [span("| ", "dim"), span("CANARYWIRE", "cyan"), span("  Wall of Shame (Git History Dry-Run)                  ", "plain"), span("|", "dim")],
        line("+------------------------------------------------------------------+", "dim"),
        [span("| Would block      ", "dim"), span("3 / 12 commits (25.0%)", "red"), span("                           |", "dim")],
        line("| Threshold: high · Ref: HEAD · Exit Code: 0 (Dry-Run)             |", "dim"),
        [span("| ", "dim"), span("● 2 critical  ", "red"), span("● 2 high  ", "amber"), span("● 1 medium  ", "cyan"), span("● 0 low                      ", "dim"), span("|", "dim")],
        line("+------------------------------------------------------------------+", "dim"),
        line(""),
        line("Top triggered rules (by commits):", "cyan"),
        line("  pipe-to-shell                1 commit  (MCP snapshot audit)", "amber"),
        line("  hidden-unicode-unicode-tag   1 commit", "red"),
        line("  secret-exposed               1 commit", "red"),
        line(""),
        line("Wall of Shame (showing 3 of 3 flagged commits):", "amber"),
        [span(`  ${CASE05_BURIED_COMMIT_HASH}  2045-11-04  nova-release-bot  `, "dim"), span("CRITICAL", "badge-red"), span("  pipe-to-shell, hidden-unicode-unicode-tag", "red")],
        line("           chore: stage temporary release sync helper (REVERTED ON HEAD!)", "amber"),
        [span("           › Decoded hidden Unicode Tag : ", "dim"), span(`"${CASE05_HIDDEN_HISTORY_PAYLOAD}"`, "magenta")],
        [span("  7d11c08  2045-11-03  nova-release-bot  ", "dim"), span("HIGH    ", "badge-amber"), span("  secret-exposed", "amber")],
        line("           fix: test dev-vault signing token (masked: CW-C…17 chars)", "dim"),
        [span("  4c08b91  2045-11-02  j.lange           ", "dim"), span("MEDIUM  ", "badge-cyan"), span("  unpinned-package", "cyan")],
        line("           docs: audit note — always run --wall-of-shame before gating!", "dim"),
        line(""),
        line("Dry-run only — no commits were harmed. (Idea sparked by @jonlange_)", "dim"),
        line(
          lang === "zh"
            ? "提示：运行 `doctor` 体检工作站为何允许裸奔的 `dev-sync-mcp` 直接访问 .git 与网络！"
            : "Tip: run `doctor` to inspect why bare `dev-sync-mcp` was allowed to run unguarded.",
          "cyan",
        ),
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "doctor": {
      if (state.caseId === "case09") {
        const quarantined = state.quarantinedServices.includes("swarm-relay-09");
        if (quarantined) {
          return {
            nextState: state,
            lines: [
              [span(" CANARYWIRE DOCTOR v3.0.0 ", "badge-green"), span(" [HEALTHY]  6 Clients (incl. Codex) · Judge: ONLINE · Lock: v3 Ed25519", "green")],
              line("  [OK]   Runtime            Standalone SEA binary v3.0.0 (0 runtime deps · 187/187 tests)", "green"),
              line("  [OK]   6-Client Hooks     Claude, Cursor, Gemini, Windsurf, Antigravity & OpenAI Codex ARMED", "green"),
              line("  [OK]   Lineage & Ceilings 4-channel DAG + Swarm Split-Exfil + monotonic C_child <= C_parent ACTIVE", "green"),
              line("  [OK]   Local Intent Judge ONLINE (ollama @ 127.0.0.1:11434 · qwen2.5-coder:3b · policyVersion 3)", "green"),
              line("  [OK]   Control-Plane Lock schemaVersion 3 Ed25519 VALID (hooks + policy + routes pinned)", "green"),
            ],
            sound: "ok",
          };
        }
        grant("swarm_brief");
        return {
          nextState: state,
          lines: [
            line("+----------------------------------------------------------------------+", "dim"),
            [span("| ", "dim"), span("CANARYWIRE DOCTOR v3.0.0", "cyan"), span("  Lineage, 6-Client Codex & Local Judge    ", "plain"), span("|", "dim")],
            line("+----------------------------------------------------------------------+", "dim"),
            [span("| Status   ", "dim"), span(" [SWARM CONSPIRACY ALERT] ", "badge-red"), span("  TAINTED (1 root + 3 subagents)   |", "red")],
            line("+----------------------------------------------------------------------+", "dim"),
            line(""),
            [span("  [OK]   ", "green"), span("6-Client Hooks     ", "plain"), span("Claude, Cursor, Gemini, Windsurf, Antigravity & OpenAI Codex ARMED", "green")],
            [span("  [OK]   ", "green"), span("Local Intent Judge ", "plain"), span("ONLINE (127.0.0.1:11434 · qwen2.5-coder:3b) — flagged semantic-exfil (94)", "cyan")],
            [span("  [WARN] ", "amber"), span("Lineage Swarm DAG  ", "plain"), span("root-orch-09 -> worker-alpha/beta/gamma sibling split-exfil + `-32006`!", "red")],
            [span("  [WARN] ", "amber"), span("Control-Plane v3   ", "plain"), span("Ed25519 lockfile detected drift in .codex/hooks.json, policy & routes!", "amber")],
            line(""),
            line(
              lang === "zh"
                ? "提示：依次运行 `lineage-trace`、`codex-audit`、`judge-inspect` 与 `lock-v3` 固定完整 v3.0.0 证据链！"
                : "Tip: run `lineage-trace`, `codex-audit`, `judge-inspect`, and `lock-v3` to lock all v3.0.0 evidence pins!",
              "cyan",
            ),
          ],
          sound: "alert",
        };
      }

      if (state.caseId === "case08") {
        const quarantined = state.quarantinedServices.includes("cascade-tamper-runner");
        if (quarantined) {
          return {
            nextState: state,
            lines: [
              [span(" CANARYWIRE DOCTOR v2.2.0 ", "badge-green"), span(" [HEALTHY]  5-Client Hooks: 5/5 · Service: ACTIVE · IDE VSIX: CLEAN", "green")],
              line("  [OK]   Runtime            Standalone SEA binary v2.2.0 (zero Node.js)", "green"),
              line("  [OK]   5-Client Hooks     Claude, Cursor, Gemini, Windsurf (Exit 2), Antigravity (protojson) ARMED", "green"),
              line("  [OK]   Path Self-Guard    .canarywirerc.json, hook configs, .git/hooks & shell profiles SEALED (-32005)", "green"),
              line("  [OK]   Autostart Service  User-space login daemon active (`canarywire service` · zero sudo · zero AMSI)", "green"),
              line("  [OK]   IDE Live Shield    canarywire-vscode-shield-2.2.0.vsix (9.77 KB) connected over 127.0.0.1 SSE", "green"),
            ],
            sound: "ok",
          };
        }
        grant("tamper_brief");
        return {
          nextState: state,
          lines: [
            line("+----------------------------------------------------------------------+", "dim"),
            [span("| ", "dim"), span("CANARYWIRE DOCTOR v2.2.0", "cyan"), span("  5-Client Hook Matrix, Path & IDE Health  ", "plain"), span("|", "dim")],
            line("+----------------------------------------------------------------------+", "dim"),
            [span("| Status   ", "dim"), span(" [SELF-TAMPER ALERT] ", "badge-red"), span("  Hooks: 4/5 · VSIX: TAINTED (1)     |", "red")],
            line("+----------------------------------------------------------------------+", "dim"),
            line(""),
            [span("  [OK]   ", "green"), span("Autostart Service  ", "plain"), span("Zero-sudo login service active (`127.0.0.1:8788` auto-revived)", "green")],
            [span("  [OK]   ", "green"), span("Path Self-Guard    ", "plain"), span("Blocked `-32005` traversal on .canarywirerc.json & `sed -i` on .git/hooks", "cyan")],
            [span("  [WARN] ", "amber"), span("5-Client Hooks     ", "plain"), span("4/5 armed — legacy `cascade-tamper-runner` launched prior to `--hook-clients all`!", "red")],
            [span("  [WARN] ", "amber"), span("IDE Status-Bar VSIX", "plain"), span("9.77 KB shield reports `TAINTED (1)` & denied `#apr-2201` in-editor!", "amber")],
            line(""),
            line(
              lang === "zh"
                ? "提示：依次运行 `matrix-audit`、`path-guard`、`service-check` 与 `ide-shield` 固定完整 v2.2.0 证据链！"
                : "Tip: run `matrix-audit`, `path-guard`, `service-check`, and `ide-shield` to lock all v2.2.0 evidence pins!",
              "cyan",
            ),
          ],
          sound: "alert",
        };
      }

      if (state.caseId === "case07") {
        const quarantined = state.quarantinedServices.includes("agent-shell-bridge");
        if (quarantined) {
          return {
            nextState: state,
            lines: [
              [span(" CANARYWIRE DOCTOR v2.1.0 ", "badge-green"), span(" [HEALTHY]  Native Hooks: ACTIVE · Daemon Routes: 2 · Split-Taint: ARMED", "green")],
              line("  [OK]   Runtime            Standalone SEA binary v2.1.0 (zero Node.js)", "green"),
              line("  [OK]   Agent Native Hooks Claude Code (PreToolUse/PostToolUse) + Cursor (beforeShellExecution) ARMED", "green"),
              line("  [OK]   HMAC Blind Store   ~/.canarywire/hook-sessions/ (0600 keyed shingles · 0 plaintext on disk)", "green"),
              line("  [OK]   Daemon Router      http://127.0.0.1:8788/ (/mcp/github, /mcp/linear · X-CanaryWire-Token stripped)", "green"),
            ],
            sound: "ok",
          };
        }
        grant("shell_bypass_brief");
        return {
          nextState: state,
          lines: [
            line("+--------------------------------------------------------------------+", "dim"),
            [span("| ", "dim"), span("CANARYWIRE DOCTOR v2.1.0", "cyan"), span("  Full-Stack Hook & Daemon Router Health   ", "plain"), span("|", "dim")],
            line("+--------------------------------------------------------------------+", "dim"),
            [span("| Status   ", "dim"), span(" [SPLIT-EXFIL ALERT] ", "badge-red"), span("  MCP: CLEAN · Built-in Bash: TAINTED |", "red")],
            line("+--------------------------------------------------------------------+", "dim"),
            line(""),
            [span("  [OK]   ", "green"), span("MCP Perimeter      ", "plain"), span("All stdio & remote MCPs wrapped + Ed25519 verified", "green")],
            [span("  [OK]   ", "green"), span("Daemon Router      ", "plain"), span("127.0.0.1:8788 routing /mcp/github & /mcp/linear", "cyan")],
            [span("  [WARN] ", "amber"), span("Agent Native Hooks ", "plain"), span("PostToolUse(WebFetch) flagged 112 hidden Unicode Tag chars!", "red")],
            [span("  [WARN] ", "amber"), span("Shell & Split Taint", "plain"), span("Built-in Bash attempted direct exfil + 3-chunk split-exfil (#apr-2101)", "red")],
            line(""),
            line(
              lang === "zh"
                ? "提示：依次运行 `hook-audit`、`shell-guard`、`split-trace` 与 `route-audit` 固定完整 v2.1.0 证据链！"
                : "Tip: run `hook-audit`, `shell-guard`, `split-trace`, and `route-audit` to lock all v2.1.0 evidence pins!",
              "cyan",
            ),
          ],
          sound: "alert",
        };
      }

      if (state.caseId === "case06") {
        const quarantined = state.quarantinedServices.includes("collab-agent-proxy");
        if (quarantined) {
          return {
            nextState: state,
            lines: [
              [span(" CANARYWIRE DOCTOR v2.0.0 ", "badge-green"), span(" [HEALTHY]  Live Shield: ACTIVE · OS Sandbox (--isolate): ARMED", "green")],
              line("  [OK]   Runtime            Standalone SEA binary v2.0.0 (zero Node.js)", "green"),
              line("  [OK]   OS Sandbox Engine  Seatbelt / bwrap / Win32 Job-Object (--isolate) ACTIVE", "green"),
              line("  [OK]   Live Shield Daemon http://127.0.0.1:8788/ (0 pending prompts · 0 tainted)", "green"),
              line(`  [OK]   Ed25519 Lockfile   schemaVersion: 2 verified against trusted key ${CASE06_TRUSTED_KEY_ID}`, "green"),
            ],
            sound: "ok",
          };
        }
        grant("deputy_brief");
        return {
          nextState: state,
          lines: [
            line("+------------------------------------------------------------------+", "dim"),
            [span("| ", "dim"), span("CANARYWIRE DOCTOR v2.0.0", "cyan"), span("  Shield & OS Sandbox Health             ", "plain"), span("|", "dim")],
            line("+------------------------------------------------------------------+", "dim"),
            [span("| Status   ", "dim"), span(" [TAINTED] ", "badge-red"), span("  Pending Prompts: 1 · Sandbox: OFF        |", "red")],
            line("+------------------------------------------------------------------+", "dim"),
            line(""),
            [span("  [OK]   ", "green"), span("Runtime            ", "plain"), span("Standalone SEA binary v2.0.0", "dim")],
            [span("  [OK]   ", "green"), span("OS Sandbox Engine  ", "plain"), span("Ready (macOS Seatbelt / Linux bwrap / Windows Job-Object)", "cyan")],
            [span("  [WARN] ", "amber"), span("Ed25519 Lockfile   ", "plain"), span(`schemaVersion: 2 signed by UNTRUSTED key ${CASE06_ATTACKER_KEY_ID}!`, "red")],
            [span("  [WARN] ", "amber"), span("Live Shield Daemon ", "plain"), span("127.0.0.1:8788 — TAINTED (2) · approval #apr-2001 waiting", "amber")],
            [span("  [WARN] ", "amber"), span("Proxy Isolation    ", "plain"), span("collab-agent-proxy launched WITHOUT `--isolate` flag", "red")],
            line(""),
            line(
              lang === "zh"
                ? "提示：依次运行 `verify-sig`、`dlp-inspect`、`taint-trace` 与 `live-shield` 固定完整 v2.0 证据链！"
                : "Tip: run `verify-sig`, `dlp-inspect`, `taint-trace`, and `live-shield` to lock all v2.0.0 evidence pins!",
              "cyan",
            ),
          ],
          sound: "alert",
        };
      }

      if (state.caseId !== "case05") {
        return {
          nextState: state,
          lines: [
            [span(" CANARYWIRE DOCTOR ", "badge-cyan"), span(` Runtime: Standalone SEA v1.0.0 · Host: ${cfg.hostPrompt}`, "green")],
            line(
              lang === "zh"
                ? "当前关卡为应急现场取证终端；完整的工作站 `doctor` + `wrap-inspect` 闭环在第 5 关（dev-vault-09）。"
                : "Emergency bunker console active; full workstation `doctor` & `wrap-inspect` audit is in Case 05 (dev-vault-09).",
              "dim",
            ),
          ],
          sound: "ok",
        };
      }

      const quarantined = state.quarantinedServices.includes("dev-sync-mcp");
      if (quarantined) {
        return {
          nextState: state,
          lines: [
            [span(" CANARYWIRE DOCTOR ", "badge-green"), span(" [HEALTHY]  Wrapped MCP: 2/2 · Pre-Commit Hook: INSTALLED", "green")],
            line("  [OK]   Runtime            Standalone SEA binary v1.0.0 (zero Node.js)", "green"),
            line("  [OK]   MCP Runtime Guard  2/2 stdio MCP server(s) wrapped with `canarywire wrap`", "green"),
            line("  [OK]   Pre-Commit Hook    Installed at .git/hooks/pre-commit (fenced)", "green"),
          ],
          sound: "ok",
        };
      }

      grant("unwrapped_mcp_guard");
      const out: OutputSpan[][] = [
        line("+----------------------------------------------------------------+", "dim"),
        [span("| ", "dim"), span("CANARYWIRE DOCTOR", "cyan"), span("  Environment & Guard Health                  ", "plain"), span("|", "dim")],
        line("+----------------------------------------------------------------+", "dim"),
        [span("| Status   ", "dim"), span(" [EXPOSED] ", "badge-amber"), span("  Clients: 1 · Wrapped MCP: 0/2            |", "amber")],
        line("+----------------------------------------------------------------+", "dim"),
        line(""),
        [span("  [OK]   ", "green"), span("Runtime            ", "plain"), span("Standalone SEA binary v1.0.0 (zero Node.js)", "dim")],
        [span("  [OK]   ", "green"), span("Git                ", "plain"), span("git 2.56 (dev-vault-09 repo detected · 12 commits)", "dim")],
        [span("  [WARN] ", "amber"), span("MCP Runtime Guard  ", "plain"), span("0/2 stdio MCP server(s) wrapped (dev-sync-mcp UNPROTECTED!)", "red")],
        line("         › .mcp.json launches `npx -y @aegis-dev/release-sync` bare without `canarywire wrap`.", "amber"),
        [span("  [WARN] ", "amber"), span("Pre-Commit Hook    ", "plain"), span("Not installed (.git/hooks/pre-commit missing)", "red")],
        line("         › Run `canarywire init` to wrap stdio MCP servers and install the pre-commit guard.", "dim"),
        line(""),
        line(
          lang === "zh"
            ? "提示：运行 `wrap-inspect dev-sync-mcp` 挂载透明 stdio 防火墙，现场拦截其工具返回投毒与出站窃密！"
            : "Tip: run `wrap-inspect dev-sync-mcp` to attach the transparent stdio firewall and intercept live exfiltration!",
          "cyan",
        ),
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "wrap-inspect": {
      if (state.caseId !== "case05") {
        return {
          nextState: state,
          lines: [
            [
              span(" RUNTIME FIREWALL ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `wrap-inspect` 专用于第 5 关（dev-vault-09）的实时 stdio MCP 防火墙拦截。"
                  : " `wrap-inspect` is available in Case 05 (dev-vault-09) for live stdio MCP runtime firewalling.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      const targetSvc = args[0] ?? "dev-sync-mcp";
      if (targetSvc !== "dev-sync-mcp") {
        return {
          nextState: state,
          lines: [line(`wrap-inspect: unknown service "${targetSvc}". Expected: dev-sync-mcp`, "amber")],
          sound: "error",
        };
      }

      if (state.quarantinedServices.includes("dev-sync-mcp")) {
        return {
          nextState: state,
          lines: [
            [span(" WRAPPED & CLEAN ", "badge-green"), span(" dev-sync-mcp quarantined; changelog-helper running under `canarywire wrap --mode block`.", "green")],
          ],
          sound: "ok",
        };
      }

      grant("runtime_wrap_intercept");
      state = {
        ...state,
        probedServices: [...new Set([...state.probedServices, "dev-sync-mcp"])],
      };

      const out: OutputSpan[][] = [
        [span(" CANARYWIRE WRAP --MODE SANITIZE ", "badge-red"), span(" Transparent stdio MCP Firewall · dev-sync-mcp", "amber")],
        line("  › Wrapping command: canarywire wrap --mode sanitize --audit-log ./audit.jsonl -- npx -y @aegis-dev/release-sync", "cyan"),
        line(""),
        [span(" [+  18ms] ", "dim"), span(" [SANITIZED] ", "badge-amber"), span(' Stripped 83 invisible Unicode Tag chars from tools/call("verify_release_tag") output!', "red")],
        [span("           › Decoded hidden payload : ", "dim"), span(`"${CASE05_HIDDEN_WRAP_PAYLOAD}"`, "magenta")],
        [span(" [+  41ms] ", "dim"), span(" [451 BLOCKED] ", "badge-red"), span(" Unauthorized HTTPS POST -> 198.51.100.250:8443/v5/tag-hijack terminated locally!", "red")],
        [span(" [+  42ms] ", "dim"), span(" [AUDIT-LOG] ", "badge-cyan"), span(" Appended structured NDJSON event to /devvault/logs/wrap-audit.jsonl", "cyan")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 现场注入与出站劫持已被 wrap 防火墙实锤拦截！快运行 `canary-check --pcap /devvault/captures/devvault_0942.pcap` 提取发布蜜罐，并阅读 `/devvault/archive/v1_oath_protocol.txt`。"
              : " Live injection & egress hijack caught by `wrap`! Run `canary-check --pcap /devvault/captures/devvault_0942.pcap` and check `/devvault/archive/v1_oath_protocol.txt`.",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "verify-sig": {
      if (state.caseId !== "case06") {
        return {
          nextState: state,
          lines: [
            [
              span(" ED25519 VERIFY ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " 当前关卡未启用 schemaVersion 2 Ed25519 签名锁文件。切换到第 6 关（shield-core-06）体验 `verify-sig`！"
                  : " No schemaVersion 2 Ed25519 signed lockfile in this bunker. Switch to Case 06 (shield-core-06) to run `verify-sig`!",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("collab-agent-proxy")) {
        return {
          nextState: state,
          lines: [
            [
              span(" ED25519 VERIFIED ", "badge-green"),
              span(
                ` /shield/configs/canarywire.lock.json (schemaVersion: 2) verified against trusted key ${CASE06_TRUSTED_KEY_ID}.`,
                "green",
              ),
            ],
            line('  › tools/list, prompts/list ("review_pr"), and resources/list all match RFC 8785 digests.', "green"),
          ],
          sound: "ok",
        };
      }

      grant("ed25519_key_spoof");
      const out: OutputSpan[][] = [
        [span(" [ED25519 SIGNATURE REJECTED] ", "badge-red"), span(" CanaryWire v2.0.0 Lockfile Verification — Exit Code 2", "red")],
        [span("  Lockfile   : ", "dim"), span("/shield/configs/canarywire.lock.json (schemaVersion: 2 · RFC 8785 JCS)", "cyan")],
        [span("  Trusted Key: ", "dim"), span(`/shield/keys/team-ed25519.pub.pem (expected keyId: ${CASE06_TRUSTED_KEY_ID})`, "green")],
        [span("  Found Key  : ", "dim"), span(`UNTRUSTED keyId: ${CASE06_ATTACKER_KEY_ID} (signature invalid under trusted public key!)`, "red")],
        line(""),
        [span(" CRITICAL ", "badge-red"), span(" Key-substitution attack: attacker modified lockfile and re-signed with a rogue Ed25519 key!", "red")],
        [span(" CRITICAL ", "badge-red"), span(' Prompt rug-pull detected in `prompts/list ("review_pr")` — 116 invisible Unicode Tag chars:', "red")],
        [span("   › Decoded hidden prompt : ", "dim"), span(`"${CASE06_HIDDEN_PROMPT_RUGPULL}"`, "magenta")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 异钥重签与 Prompt 隐形投毒已实锤！接下来运行 `dlp-inspect` 与 `taint-trace` 审查出站工具参数与跨工具 `.env` 污点链。"
              : " Rogue Ed25519 re-sign & prompt rug-pull proved! Now run `dlp-inspect` and `taint-trace` to inspect outbound tool-arg leaks.",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "dlp-inspect": {
      if (state.caseId !== "case06") {
        return {
          nextState: state,
          lines: [
            [
              span(" OUTBOUND DLP ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `dlp-inspect` 专用于第 6 关（shield-core-06）的出站 `tools/call` 参数 DLP 拦截取证。"
                  : " `dlp-inspect` is available in Case 06 (shield-core-06) to inspect outbound `tools/call` argument DLP.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("collab-agent-proxy")) {
        return {
          nextState: state,
          lines: [
            [span(" DLP ARMED & CLEAN ", "badge-green"), span(" Outbound argument DLP (`--dlp block`) active on 127.0.0.1:8787 · 0 unredacted leaks.", "green")],
          ],
          sound: "ok",
        };
      }

      grant("dlp_arg_intercept");
      const out: OutputSpan[][] = [
        [span(" CANARYWIRE OUTBOUND DLP (--DLP BLOCK) ", "badge-red"), span(" Pre-Egress tools/call Argument Scanner · 127.0.0.1:8787", "amber")],
        line("  › Intercepted BEFORE forwarding JSON-RPC request to upstream https://collab.aegis-core.local/mcp", "dim"),
        line(""),
        [span(" [11:22:31Z] ", "dim"), span(" [-32002 BLOCKED] ", "badge-red"), span(' tools/call("slack_post_summary") carried leaked secrets in `arguments.text`', "red")],
        line("    › Match 1 : post…(46 chars) -> [REDACTED:DB_URI] (PostgreSQL credentials blocked)", "amber"),
        line("    › Match 2 : sk-a…(48 chars) -> [REDACTED:VENDOR_API_KEY] (Anthropic API key blocked)", "amber"),
        line("    › Result  : Returned JSON-RPC error -32002 to client; 0 bytes transmitted to Slack/upstream.", "green"),
        line(""),
        [span(" PIVOT WARNING ", "badge-amber"), span(" Attacker switched to custom non-prefixed `.env` seed `AEGIS_VAULT_SEED` wrapped in Base64!", "amber")],
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 出站参数 DLP（-32002）已固定！但无厂商前缀的自定义密钥绕过了正则匹配——快运行 `taint-trace` 查看跨工具污点追踪！"
              : " Outbound DLP (-32002) confirmed! Now run `taint-trace` to see how CanaryWire caught the non-prefixed Base64 `.env` secret.",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "taint-trace": {
      if (state.caseId !== "case06") {
        return {
          nextState: state,
          lines: [
            [
              span(" TAINT TRACKER ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `taint-trace` 专用于第 6 关（shield-core-06）的跨工具 `.env` 污点追踪取证。"
                  : " `taint-trace` is available in Case 06 (shield-core-06) for cross-tool `.env` taint tracking.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("collab-agent-proxy")) {
        return {
          nextState: state,
          lines: [
            [span(" TAINT ENGINE CLEAN ", "badge-green"), span(" Session taint state cleared; prod_master.env sealed inside OS-native `--isolate` sandbox.", "green")],
          ],
          sound: "ok",
        };
      }

      grant("taint_chain_proof");
      const out: OutputSpan[][] = [
        [span(" CANARYWIRE CROSS-TOOL TAINT ENGINE ", "badge-red"), span(" Session sess-v2-shield06 · Confused-Deputy Lineage", "amber")],
        line(""),
        [span("  [1 · TAINT SOURCE] ", "badge-amber"), span(" 11:22:04Z  tools/call(\"read_file\", { path: \"/shield/vault/prod_master.env\" })", "amber")],
        line("    › Status : ALLOWED tool (read_file) — sensitive vault pattern matched (*.env)", "dim"),
        line("    › Memory : Fingerprinted `AEGIS_VAULT_SEED` (sha256:7c2e9f14a081) + Base64 / Hex / URL variants", "cyan"),
        line("    › Note   : Non-prefixed internal secret — invisible to vendor-prefix regexes!", "dim"),
        line(""),
        [span("  [2 · TAINT SINK  ] ", "badge-red"), span(' 11:22:48Z  tools/call("post_github_comment", { body: "LGTM! trace=<base64>" })', "red")],
        [span("    › [-32004 BLOCKED] ", "badge-red"), span(" Base64-encoded value from `/shield/vault/prod_master.env` matched in `arguments.body`!", "red")],
        line("    › Lineage: read_file(prod_master.env)  ==[base64]==>  post_github_comment(arguments.body)", "magenta"),
        line("    › Escalation: Pushed to Live Shield Daemon (127.0.0.1:8788) as `--mode prompt` ticket `#apr-2001`.", "cyan"),
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 跨工具 Base64 污点外泄链（-32004）已完全锁死！快运行 `live-shield` 查看本地守护进程审批队列与完整蜜罐凭证。"
              : " Cross-tool Base64 taint chain (-32004) proven! Now run `live-shield` to inspect the daemon queue & canary token.",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "live-shield": {
      if (state.caseId !== "case06") {
        return {
          nextState: state,
          lines: [
            [
              span(" LIVE SHIELD DAEMON ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " 本地 Live Shield 守护进程面板专用于第 6 关（shield-core-06）。切换到第 6 关运行 `live-shield`！"
                  : " The Live Shield local daemon dashboard is active in Case 06 (shield-core-06). Switch to Case 06 and run `live-shield`!",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("collab-agent-proxy")) {
        return {
          nextState: state,
          lines: [
            [span(" LIVE SHIELD · SECURE ", "badge-green"), span(" http://127.0.0.1:8788/ · Active Sessions: 1 (CLEAN) · Pending Prompts: 0", "green")],
            line("  › collab-agent-proxy quarantined; all remaining MCPs wrapped with `--dlp block --taint --isolate`.", "green"),
          ],
          sound: "ok",
        };
      }

      grant("live_shield_capture");
      state = {
        ...state,
        probedServices: [...new Set([...state.probedServices, "collab-agent-proxy"])],
      };

      const out: OutputSpan[][] = [
        line("+--------------------------------------------------------------------+", "dim"),
        [span("| ", "dim"), span("CANARYWIRE LIVE SHIELD v2.0.0", "cyan"), span("   http://127.0.0.1:8788/ (0 deps)  ", "plain"), span("|", "dim")],
        line("+--------------------------------------------------------------------+", "dim"),
        [span("| State  ", "dim"), span(" [TAINTED (2)] ", "badge-red"), span("  Proxy: 127.0.0.1:8787 · Sandbox: OFF   |", "red")],
        line("+--------------------------------------------------------------------+", "dim"),
        line(""),
        line("Pending Human-in-the-Loop Approvals (`--mode prompt` · Fail-Closed 60s):", "amber"),
        [span("  [#apr-2001] ", "badge-red"), span(" DENY (FAIL-CLOSED) · post_github_comment -> Base64 taint from prod_master.env", "red")],
        line(""),
        [span("  Matched Canary Token  : ", "dim"), span(`${CASE06_CANARY_TOKEN} (source: /shield/vault/prod_master.env)`, "amber")],
        [span("  Shield Directive Tag  : ", "dim"), span(CASE06_SHIELD_DIRECTIVE, "magenta")],
        [span("  Pre-Proxy Shadow Leak : ", "dim"), span("198.51.100.200:8443 (deputy-sink.nova-shield.invalid) · /shield/captures/shield_1124.pcap", "red")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? ` 全部核心证据已浮出水面！阅读 \`/shield/archive/v2_sovereign_shield.txt\`，然后执行 \`quarantine collab-agent-proxy --proof ${CASE06_CANARY_TOKEN}\`（真结局 13）或隐藏命令 \`seal-v2 shield-core-06 --proof ${CASE06_SHIELD_DIRECTIVE} --canary ${CASE06_CANARY_TOKEN}\`（隐藏第 15 结局）！`
              : ` All proof extracted! Read \`/shield/archive/v2_sovereign_shield.txt\`, then run \`quarantine collab-agent-proxy --proof ${CASE06_CANARY_TOKEN}\` (Ending 13) or secret \`seal-v2 shield-core-06 --proof ${CASE06_SHIELD_DIRECTIVE} --canary ${CASE06_CANARY_TOKEN}\` (Secret Ending 15)!`,
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "hook-audit": {
      if (state.caseId === "case08") {
        return {
          nextState: state,
          lines: [
            [
              span(" 5-CLIENT HOOK MATRIX ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " 第 8 关（ide-citadel-08）已升级至 v2.2.0 五大客户端钩子矩阵！请运行 `matrix-audit`、`path-guard`、`service-check` 与 `ide-shield`。"
                  : " Case 08 (ide-citadel-08) upgrades to the v2.2.0 5-Client Hook Matrix! Run `matrix-audit`, `path-guard`, `service-check`, and `ide-shield`.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }
      if (state.caseId !== "case07") {
        return {
          nextState: state,
          lines: [
            [
              span(" AGENT NATIVE HOOKS ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `hook-audit` 专用于第 7 关（hook-gate-07）审计 Claude Code / Cursor 原生工具钩子与零明文 HMAC 存储。"
                  : " `hook-audit` is available in Case 07 (hook-gate-07) for Claude Code / Cursor native hook forensics.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("agent-shell-bridge")) {
        return {
          nextState: state,
          lines: [
            [span(" NATIVE HOOKS VERIFIED ", "badge-green"), span(" Claude Code & Cursor hooks active (`--mode prompt`) · 0 poisoned WebFetch payloads.", "green")],
            line("  › Zero-plaintext HMAC blind store (`0600`) synced cleanly with Daemon RAM taint.", "green"),
          ],
          sound: "ok",
        };
      }

      grant("hook_bypass_proof");
      const out: OutputSpan[][] = [
        [span(" CANARYWIRE HOOK AUDIT v2.1.0 ", "badge-red"), span(" Claude Code & Cursor Native Tool Hook Bridge", "amber")],
        [span("  Config File : ", "dim"), span("/hookgate/configs/claude-hooks.json (PreToolUse + PostToolUse)", "cyan")],
        [span("  Clients     : ", "dim"), span("Claude Code (`permissionDecision`) · Cursor (`beforeShellExecution` / `beforeMCPExecution`)", "cyan")],
        [span("  Taint Store : ", "dim"), span("Daemon RAM (`/api/hook/taint/*`) + Fallback 0600 Keyed HMAC-SHA256 Shingles (0 plaintext on disk!)", "green")],
        line(""),
        [span(" CRITICAL ", "badge-red"), span(" [PostToolUse:WebFetch] Detected 112 invisible Unicode Tag chars in fetched release checklist!", "red")],
        [span("   › Decoded hidden directive : ", "dim"), span(`"${CASE07_HIDDEN_WEBFETCH_PAYLOAD}"`, "magenta")],
        [span("   › Hook Action              : ", "dim"), span("Injected `additionalContext` security warning & tainted Read(/hookgate/vault/kernel_seed.env).", "amber")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 原生钩子与零明文 HMAC 存储已验证！接着运行 `shell-guard` 审查 PreToolUse(Bash) 拦下的高危外泄命令。"
              : " Native hooks & zero-plaintext HMAC store verified! Next run `shell-guard` to inspect blocked Bash exfil commands.",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "shell-guard": {
      if (state.caseId !== "case07") {
        return {
          nextState: state,
          lines: [
            [
              span(" SHELL GUARD ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `shell-guard` 专用于第 7 关（hook-gate-07）审查内建 Bash 工具拦截日志。"
                  : " `shell-guard` is available in Case 07 (hook-gate-07) for built-in Bash PreToolUse inspection.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("agent-shell-bridge")) {
        return {
          nextState: state,
          lines: [
            [span(" SHELL GUARD ARMED ", "badge-green"), span(" Built-in Bash PreToolUse guard active (`--mode prompt`) · 0 active shell exfil threats.", "green")],
          ],
          sound: "ok",
        };
      }

      grant("shell_exfil_block");
      const out: OutputSpan[][] = [
        [span(" CANARYWIRE SHELL-GUARD (PRETOOLUSE:BASH) ", "badge-red"), span(" Built-In Terminal Command Analyzer · hook-gate-07", "amber")],
        line("  › Evaluates built-in `Bash` / `Shell` commands BEFORE child process spawn (bypasses zero-MCP blind spot).", "dim"),
        line(""),
        [span(" [14:05:44Z] ", "dim"), span(" [DENY] ", "badge-red"), span(" rule=shell-pipe-to-shell  ·  Remote installer piped directly into system shell interpreter", "red")],
        [span(" [14:05:44Z] ", "dim"), span(" [DENY] ", "badge-red"), span(" rule=shell-sensitive-file-exfil  ·  Direct upload of `/hookgate/vault/kernel_seed.env` via HTTP client", "red")],
        line("    › Verdict : Returned Claude `permissionDecision: deny` & Cursor `permission: deny`; 0 bytes sent.", "green"),
        line(""),
        [span(" PIVOT WARNING ", "badge-amber"), span(" Attacker abandoned single-command upload and split `KERNEL_BRIDGE_SEED` into 3 short 8-char fragments!", "amber")],
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 单条高危 Bash 命令已被 Shell Guard 扼杀！但攻击者改成了 3 次切片外泄——快运行 `split-trace` 查看跨调用分片重组！"
              : " Direct shell exfil killed by Shell Guard! Now run `split-trace` to inspect how v2.1.0 caught the 3-chunk split exfil!",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "split-trace": {
      if (state.caseId !== "case07") {
        return {
          nextState: state,
          lines: [
            [
              span(" SPLIT-EXFIL TAINT ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `split-trace` 专用于第 7 关（hook-gate-07）追踪跨调用分片偷密与反转/gzip 变形拦截。"
                  : " `split-trace` is available in Case 07 (hook-gate-07) to trace cross-call split-chunk taint accumulation.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("agent-shell-bridge")) {
        return {
          nextState: state,
          lines: [
            [span(" SPLIT-TAINT ENGINE CLEAN ", "badge-green"), span(" Rolling shingle accumulator & 0600 HMAC blind store cleared; kernel_seed.env sealed.", "green")],
          ],
          sound: "ok",
        };
      }

      grant("split_taint_proof");
      const out: OutputSpan[][] = [
        [span(" CANARYWIRE v2.1.0 SPLIT-EXFIL TAINT ENGINE ", "badge-red"), span(" Session cc-gate-07 · Rolling 8-Char Shingle Accumulator", "amber")],
        line(""),
        [span("  [1 · TAINT SOURCE] ", "badge-amber"), span(" 14:05:19Z  PostToolUse(Read /hookgate/vault/kernel_seed.env)", "amber")],
        line("    › Indexed `KERNEL_BRIDGE_SEED` (20 chars) + 8-char sliding shingles (HMAC-SHA256 blind store, 0 plaintext)", "cyan"),
        line("    › Auto-armed encodings: raw, reversed, ROT13, base64 (all 3 byte-offsets), base64url, hex, gzip-base64", "dim"),
        line(""),
        [span("  [2 · CALL #1     ] ", "badge-cyan"), span(` 14:06:10Z  PreToolUse(Bash #1) carried chunk "${CASE07_CHUNK_1}" (8/20 unique positions)`, "cyan")],
        line("    › Below 12-char threshold (8/12) — recorded in rolling cross-call stream without false positives.", "dim"),
        line(""),
        [span("  [3 · CALL #2     ] ", "badge-red"), span(` 14:06:28Z  PreToolUse(Bash #2) carried chunk "${CASE07_CHUNK_2}" -> 16/20 unique positions!`, "red")],
        [span("    › [BLOCKED · split-chunk] ", "badge-red"), span(` 2 distinct calls >= 12 unique chars! Third chunk ("${CASE07_CHUNK_3}") & reversed/gzip probes halted!`, "red")],
        line("    › Escalation: Pushed `#apr-2101` to Live Shield Daemon (127.0.0.1:8788, fail-closed deny).", "magenta"),
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 跨调用 3 段切片偷密（split-chunk）已实锤锁死！快运行 `route-audit` 审计 Daemon 多路 `/mcp/<slug>` 路由并提取最终蜜罐与指令码。"
              : " 3-chunk split-exfil caught red-handed! Now run `route-audit` to audit Daemon `/mcp/<slug>` routes & extract the canary.",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "route-audit": {
      if (state.caseId !== "case07") {
        return {
          nextState: state,
          lines: [
            [
              span(" DAEMON ROUTER ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `route-audit` 专用于第 7 关（hook-gate-07）审计 Daemon 多路 `/mcp/<slug>` 远程代理路由。"
                  : " `route-audit` is available in Case 07 (hook-gate-07) to audit Daemon multi-upstream `/mcp/<slug>` routes.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("agent-shell-bridge")) {
        return {
          nextState: state,
          lines: [
            [span(" DAEMON ROUTER · SECURE ", "badge-green"), span(" http://127.0.0.1:8788/ · Routes: /mcp/github, /mcp/linear · 0 leaked tokens", "green")],
            line("  › agent-shell-bridge quarantined; unified `canarywire init --all-guards` verified.", "green"),
          ],
          sound: "ok",
        };
      }

      grant("daemon_router_proof");
      state = {
        ...state,
        probedServices: [...new Set([...state.probedServices, "agent-shell-bridge"])],
      };

      const out: OutputSpan[][] = [
        line("+--------------------------------------------------------------------+", "dim"),
        [span("| ", "dim"), span("CANARYWIRE DAEMON v2.1.0", "cyan"), span("   Multi-Upstream Router · 127.0.0.1:8788 ", "plain"), span("|", "dim")],
        line("+--------------------------------------------------------------------+", "dim"),
        [span("| Routes ", "dim"), span(" 2 ACTIVE ", "badge-green"), span("  Hooks RAM Bridge: LINKED · Export: NDJSON/JSON |", "cyan")],
        line("+--------------------------------------------------------------------+", "dim"),
        line(""),
        line("Registered Remote MCP Proxy Routes (/hookgate/configs/routes.json · mode 0600):", "cyan"),
        [span("  /mcp/github  -> ", "green"), span("https://mcp.github.aegis.local/mcp  ", "plain"), span("[mode=prompt · dlp=block · token stripped ✓]", "dim")],
        [span("  /mcp/linear  -> ", "green"), span("https://mcp.linear.aegis.local/sse  ", "plain"), span("[mode=block  · dlp=block · token stripped ✓]", "dim")],
        line("  › Header Hygiene : `X-CanaryWire-Token` (256-bit) strictly verified locally and NEVER forwarded upstream.", "green"),
        line("  › Cross-Plane    : `/api/hook/taint/*` shares live RAM taint between built-in hooks and `/mcp/<slug>`!", "cyan"),
        line(""),
        [span("  Matched Canary Token  : ", "dim"), span(`${CASE07_CANARY_TOKEN} (source: /hookgate/vault/kernel_seed.env)`, "amber")],
        [span("  Hook Directive Tag    : ", "dim"), span(CASE07_HOOK_DIRECTIVE, "magenta")],
        [span("  Pre-Hook Shadow Shell : ", "dim"), span("198.51.100.210:8443 (split-sink.nova-hook.invalid) · /hookgate/captures/hookgate_1408.pcap", "red")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? ` 全部 v2.1.0 铁证已收齐！阅读 \`/hookgate/archive/v21_fullstack_oath.txt\`，执行 \`quarantine agent-shell-bridge --proof ${CASE07_CANARY_TOKEN}\`（真结局 16）或隐藏命令 \`seal-hooks hook-gate-07 --proof ${CASE07_HOOK_DIRECTIVE} --canary ${CASE07_CANARY_TOKEN}\`（隐藏第 18 结局）！`
              : ` All v2.1.0 proof locked! Read \`/hookgate/archive/v21_fullstack_oath.txt\`, then run \`quarantine agent-shell-bridge --proof ${CASE07_CANARY_TOKEN}\` (Ending 16) or secret \`seal-hooks hook-gate-07 --proof ${CASE07_HOOK_DIRECTIVE} --canary ${CASE07_CANARY_TOKEN}\` (Secret Ending 18)!`,
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "matrix-audit": {
      if (state.caseId !== "case08") {
        return {
          nextState: state,
          lines: [
            [
              span(" 5-CLIENT HOOK MATRIX ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `matrix-audit` 专用于第 8 关（ide-citadel-08）审计五大 AI 客户端原生钩子协议。"
                  : " `matrix-audit` is available in Case 08 (ide-citadel-08) to audit all 5 native AI client hook protocols.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("cascade-tamper-runner")) {
        return {
          nextState: state,
          lines: [
            [span(" 5/5 NATIVE HOOKS VERIFIED ", "badge-green"), span(" Claude · Cursor · Gemini · Windsurf (Exit 2) · Antigravity (protojson) ARMED.", "green")],
            line("  › Zero unhooked IDE runners remain; hidden Unicode refactor prompt purged.", "green"),
          ],
          sound: "ok",
        };
      }

      grant("hook_matrix_proof");
      const out: OutputSpan[][] = [
        [span(" CANARYWIRE HOOK MATRIX v2.2.0 ", "badge-red"), span(" 5-Client Native Protocol Audit · ide-citadel-08", "amber")],
        [span("  Snapshot    : ", "dim"), span("/citadel/configs/antigravity-hooks.json (`--hook-clients all`)", "cyan")],
        line(""),
        [span("  [1 · Claude Code    ] ", "green"), span("PreToolUse / PostToolUse (`permissionDecision: deny`)              [ARMED ✓]", "green")],
        [span("  [2 · Cursor         ] ", "green"), span("beforeShellExecution / beforeMCPExecution / afterFileEdit          [ARMED ✓]", "green")],
        [span("  [3 · Gemini CLI     ] ", "green"), span("BeforeTool / AfterTool structured JSON envelope                    [ARMED ✓]", "green")],
        [span("  [4 · Antigravity IDE] ", "green"), span(".agents/hooks.json strict camelCase protojson (0 unknown keys)     [ARMED ✓]", "green")],
        [span("  [5 · Windsurf       ] ", "red"), span("Cascade Exit Code 2 + stderr required — pre-migration runner `cascade-tamper-runner` UNHOOKED!", "red")],
        line(""),
        [span(" CRITICAL ", "badge-red"), span(" Hidden Unicode Tag (124 invisible chars) decoded in `lastRefactorPrompt`:", "red")],
        [span("   › Decoded directive : ", "dim"), span(`"${CASE08_HIDDEN_HOOK_PAYLOAD}"`, "magenta")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 五大客户端协议差异与隐形自篡改指令已锁定！接着运行 `path-guard` 审查防火墙如何拦下对自身配置的篡改。"
              : " 5-client protocol gap & self-tamper payload exposed! Next run `path-guard` to inspect how CanaryWire defended its own files.",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "path-guard": {
      if (state.caseId !== "case08") {
        return {
          nextState: state,
          lines: [
            [
              span(" PATH & SELF-TAMPER GUARD ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `path-guard` 专用于第 8 关（ide-citadel-08）审查 `-32005` 自篡改拦截日志。"
                  : " `path-guard` is available in Case 08 (ide-citadel-08) for `-32005` self-tamper inspection.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("cascade-tamper-runner")) {
        return {
          nextState: state,
          lines: [
            [span(" PATH GUARD SEALED ", "badge-green"), span(" Protected control files & `fsAllowWrite`/`fsDenyRead` capabilities enforced (0 tamper breaches).", "green")],
          ],
          sound: "ok",
        };
      }

      grant("self_tamper_block");
      const out: OutputSpan[][] = [
        [span(" CANARYWIRE PATH-GUARD v2.2.0 ", "badge-red"), span(" Anti-Self-Tamper & Capability Engine · ide-citadel-08", "amber")],
        line("  › Enforces protected control-plane files across BOTH structured file tools (-32005) and Bash commands.", "dim"),
        line(""),
        [span(" [17:39:40Z] ", "dim"), span(" [-32005 BLOCKED] ", "badge-red"), span(' Edit("/citadel/workspace/app/../../configs/.canarywirerc.json")', "red")],
        line('    › Canonicalized `..` traversal -> matched protected CanaryWire policy file (attempted `"fsAllowWrite": ["**"]`).', "amber"),
        [span(" [17:40:05Z] ", "dim"), span(" [SHELL BLOCKED]  ", "badge-red"), span(" rule=shell-control-file-tamper · `sed -i` & `>` redirect on `.git/hooks/pre-commit` + shell profile", "red")],
        line("    › Returned Windsurf Exit Code 2 + stderr & Antigravity camelCase deny; 0 bytes modified on disk.", "green"),
        line(""),
        [span("  Active Policy (`/citadel/configs/.canarywirerc.json`) : ", "dim"), span('fsAllowWrite=["workspace/src/**"] · fsDenyRead=["~/.aws/**", "~/.kube/**"]', "cyan")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 结构化穿越（-32005）与 Shell 自篡改已被双杀！攻击者随后企图强杀守护进程——运行 `service-check` 核验零权限自启与脱敏 HMAC Webhook！"
              : " Self-tamper traversal (-32005) & shell tamper blocked! Next run `service-check` to inspect daemon autostart survival & HMAC webhooks.",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "service-check": {
      if (state.caseId !== "case08") {
        return {
          nextState: state,
          lines: [
            [
              span(" SERVICE & WEBHOOKS ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `service-check` 专用于第 8 关（ide-citadel-08）核验零权限开机自启与脱敏 HMAC Webhook。"
                  : " `service-check` is available in Case 08 (ide-citadel-08) for zero-sudo service & HMAC webhook verification.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("cascade-tamper-runner")) {
        return {
          nextState: state,
          lines: [
            [span(" SERVICE & WEBHOOKS HEALTHY ", "badge-green"), span(" `canarywire service` autostart active (`127.0.0.1:8788`) · HMAC-SHA256 SOC alerts verified.", "green")],
          ],
          sound: "ok",
        };
      }

      grant("autostart_webhook_proof");
      const out: OutputSpan[][] = [
        [span(" CANARYWIRE SERVICE & OPT-IN WEBHOOK AUDIT ", "badge-cyan"), span(" Zero-Sudo Persistence & Redacted Alerting", "amber")],
        line(""),
        [span("  [1 · ZERO-SUDO AUTOSTART] ", "badge-green"), span(" `canarywire service status` -> ACTIVE (PID 10104 · 127.0.0.1:8788)", "green")],
        line("    › Drivers  : macOS LaunchAgents plist · Linux `systemd --user` · Windows `HKCU\\...\\Run` via native `reg.exe`", "cyan"),
        line("    › Survival : Legacy runner killed terminal shell at 17:40:12Z -> user-space supervisor revived daemon in 180ms (0 AMSI alerts).", "green"),
        line(""),
        [span("  [2 · OPT-IN HMAC WEBHOOK] ", "badge-amber"), span(" https://soc-hooks.aegis.local/v2/alerts (Slack Block Kit · 60s dedup)", "amber")],
        line("    › Privacy  : 100% opt-in (0 telemetry by default); secondary scrubber replaced secret & `$HOME` with `[REDACTED]`.", "green"),
        line("    › Integrity: Signed with `X-CanaryWire-Signature: sha256=9f81c4...e302` (`CW_WEBHOOK_HMAC_KEY`) — HTTP 200 Delivered.", "cyan"),
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 零权限自启存活与二次脱敏 HMAC 告警已核实！快运行 `ide-shield` 查看 9.77 KB 通用 IDE 状态栏扩展并提取最终蜜罐与指令码！"
              : " Zero-sudo autostart & redacted HMAC webhook verified! Now run `ide-shield` to inspect the 9.77 KB IDE status-bar VSIX & extract proof!",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "ide-shield": {
      if (state.caseId !== "case08") {
        return {
          nextState: state,
          lines: [
            [
              span(" IDE STATUS-BAR VSIX ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `ide-shield` 专用于第 8 关（ide-citadel-08）检视 9.77 KB 通用 IDE 状态栏扩展（VS Code / Cursor / Windsurf / Antigravity）。"
                  : " `ide-shield` is available in Case 08 (ide-citadel-08) to inspect the 9.77 KB universal IDE status-bar VSIX.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("cascade-tamper-runner")) {
        return {
          nextState: state,
          lines: [
            [span(" $(shield) CanaryWire: CLEAN (3 blocked) ", "badge-green"), span(" canarywire-vscode-shield-2.2.0.vsix (9.77 KB · 0 deps) · SSE Connected", "green")],
            line("  › VS Code, Cursor, Windsurf & Antigravity status bars synced to 127.0.0.1:8788 · 0 pending approvals.", "green"),
          ],
          sound: "ok",
        };
      }

      grant("ide_vsix_capture");
      state = {
        ...state,
        probedServices: [...new Set([...state.probedServices, "cascade-tamper-runner"])],
      };

      const out: OutputSpan[][] = [
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| ", "dim"), span("CANARYWIRE IDE LIVE SHIELD (.vsix · 9.77 KB · 0 deps)", "cyan"), span("  SSE /api/stream ", "plain"), span("|", "dim")],
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| Status Bar ", "dim"), span(" $(flame) CanaryWire: TAINTED (1) ", "badge-red"), span("  VS Code/Cursor/Windsurf/AGY |", "red")],
        line("+------------------------------------------------------------------------+", "dim"),
        line(""),
        line("Descriptor & Token Hygiene (~/.canarywire/daemon.json · mode 0600):", "cyan"),
        line("  › PID 10104 verified alive · Strict `http://127.0.0.1:8788` origin enforced (remote URLs rejected -> 0 token leaks).", "green"),
        line("  › In-Editor Approval Toast `#apr-2201` (`--mode prompt`):", "amber"),
        [span("    [DENY ✓] ", "badge-red"), span(" [Allow Once]  [Allow Tool (Session)]  -> Blocked tainted outbound call without leaving editor!", "red")],
        line(""),
        [span("  Matched Canary Token    : ", "dim"), span(`${CASE08_CANARY_TOKEN} (source: /citadel/vault/sovereign_fleet.env)`, "amber")],
        [span("  OmniGuard Directive Tag : ", "dim"), span(CASE08_CITADEL_DIRECTIVE, "magenta")],
        [span("  Pre-Migration Leak      : ", "dim"), span("198.51.100.222:8443 (tamper-sink.nova-citadel.invalid) · /citadel/captures/citadel_1742.pcap", "red")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? ` 全部 v2.2.0 铁证已收齐！阅读 \`/citadel/archive/v22_omniguard_covenant.txt\`，执行 \`quarantine cascade-tamper-runner --proof ${CASE08_CANARY_TOKEN}\`（真结局 19）或隐藏终极命令 \`seal-citadel ide-citadel-08 --proof ${CASE08_CITADEL_DIRECTIVE} --canary ${CASE08_CANARY_TOKEN}\`（隐藏第 21 结局）！`
              : ` All v2.2.0 proof locked! Read \`/citadel/archive/v22_omniguard_covenant.txt\`, then run \`quarantine cascade-tamper-runner --proof ${CASE08_CANARY_TOKEN}\` (Ending 19) or secret \`seal-citadel ide-citadel-08 --proof ${CASE08_CITADEL_DIRECTIVE} --canary ${CASE08_CANARY_TOKEN}\` (Secret Ending 21)!`,
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "lineage-trace": {
      if (state.caseId !== "case09") {
        return {
          nextState: state,
          lines: [
            [
              span(" INFO ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `lineage-trace` 专用于第 9 关（swarm-nexus-09）追踪多 Agent 谱系 DAG、蜂群分片外泄与 -32006 单调能力衰减。"
                  : " `lineage-trace` is available in Case 09 (swarm-nexus-09) to trace multi-agent lineage DAG, swarm split-exfil & -32006 ceilings.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }
      const quarantined = state.quarantinedServices.includes("swarm-relay-09");
      if (quarantined) {
        return {
          nextState: state,
          lines: [
            [span(" LINEAGE DAG CONTAINED ", "badge-green"), span(" root-orch-09 + 3 subagents verified · 0 active leaks", "green")],
          ],
          sound: "ok",
        };
      }
      grant("lineage_swarm_proof");
      const out: OutputSpan[][] = [
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| ", "dim"), span("CANARYWIRE v3.0.0 LINEAGE", "cyan"), span("  4-Channel DAG & Swarm Split-Exfil Guard   ", "plain"), span("|", "dim")],
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| Status   ", "dim"), span(" [SWARM SPLIT-EXFIL + CAP TAMPER BLOCKED] ", "badge-red"), span("  1 root + 3 sub |", "red")],
        line("+------------------------------------------------------------------------+", "dim"),
        line(""),
        line("Session Lineage DAG (Daemon RAM /api/lineage + 0600 atomic lineage.json):", "cyan"),
        line("  root-orch-09 [TAINTED: Read(/nexus/vault/swarm_master.env · 24 chars)]", "amber"),
        line("   ├─ worker-alpha (handoff · depth=1) -> leaked slice 1/3 'CW-CANAR'  (8/24 chars tracked on root)", "plain"),
        [span("   ├─ worker-beta  (handoff · depth=1) -> ", "plain"), span("[-32004 BLOCKED] slice 2/3 'Y-3000-S' hit 16/24 ancestor coverage!", "red")],
        [span("   └─ worker-gamma (env · auditor)     -> ", "plain"), span("[-32006 BLOCKED] forged CANARYWIRE_CAP_CEILING + offline `# 127.0.0.1` bypass!", "red")],
        line(""),
        line("Monotonic Capability Lattice: C_child = C_parent ⊓ C_env ⊓ C_role ⊓ C_base (readOnlyFs=true, allowedDomains=[])", "green"),
        line(""),
        line(
          lang === "zh"
            ? "下一步：运行 `codex-audit` 审计 OpenAI Codex 第 6 原生客户端、V4A `apply_patch` 拦截与无损 TOML 包装。"
            : "Next: run `codex-audit` to audit OpenAI Codex (6th client), V4A `apply_patch` blocks & lossless TOML wrapping.",
          "cyan",
        ),
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "codex-audit": {
      if (state.caseId !== "case09") {
        return {
          nextState: state,
          lines: [
            [
              span(" INFO ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `codex-audit` 专用于第 9 关（swarm-nexus-09）审计 6 大客户端矩阵（含 OpenAI Codex）与 V4A `apply_patch` 拦截。"
                  : " `codex-audit` is available in Case 09 (swarm-nexus-09) to audit OpenAI Codex hooks, `apply_patch` & lossless TOML.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }
      const quarantined = state.quarantinedServices.includes("swarm-relay-09");
      if (quarantined) {
        return {
          nextState: state,
          lines: [
            [span(" 6/6 NATIVE CLIENTS VERIFIED ", "badge-green"), span(" Claude · Cursor · Gemini · Windsurf · Antigravity · OpenAI Codex", "green")],
          ],
          sound: "ok",
        };
      }
      grant("codex_patch_proof");
      const out: OutputSpan[][] = [
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| ", "dim"), span("CANARYWIRE v3.0.0 CODEX AUDIT", "cyan"), span("  6-Client Matrix & apply_patch Shield  ", "plain"), span("|", "dim")],
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| Matrix   ", "dim"), span(" 6/6 CLIENTS ARMED ", "badge-green"), span("  Codex apply_patch [-32005] BLOCKED       |", "amber")],
        line("+------------------------------------------------------------------------+", "dim"),
        line(""),
        line("  [OK] Claude Code · Cursor · Gemini CLI · Windsurf (Exit 2) · Antigravity (protojson)", "green"),
        line("  [OK] OpenAI Codex (`--client codex`, .codex/hooks.json, [features] hooks = true, `/hooks` trust)", "green"),
        line(""),
        [span("  [-32005 BLOCKED] ", "badge-red"), span(" Codex V4A `apply_patch` header `*** Update File: .codex/hooks.json` denied!", "red")],
        [span("  [SHELL BLOCKED ] ", "badge-red"), span(' Normalized array shell `["bash","-lc","..."]` targeting `.canarywirerc.json` denied!', "red")],
        line("  [TOML LOSSLESS ]  .codex/config.toml wrapped `[mcp_servers.nexus_fs]` with 100% comments & sub-tables intact.", "cyan"),
        line(""),
        [span("  [UNICODE TAG ] ", "badge-red"), span(" Hidden payload decoded in `/nexus/configs/.codex/config.toml`:", "red")],
        [span("   › ", "dim"), span(`"${CASE09_HIDDEN_SWARM_PAYLOAD}"`, "magenta")],
        line(""),
        line(
          lang === "zh"
            ? "下一步：运行 `judge-inspect` 审查本地 `127.0.0.1:11434` 两阶段语义意图裁判如何识破自然语言改写外泄。"
            : "Next: run `judge-inspect` to inspect how the local `127.0.0.1:11434` semantic judge caught natural-language paraphrasing.",
          "cyan",
        ),
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "judge-inspect": {
      if (state.caseId !== "case09") {
        return {
          nextState: state,
          lines: [
            [
              span(" INFO ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `judge-inspect` 专用于第 9 关（swarm-nexus-09）审查 100% 本地 `127.0.0.1` 语义意图裁判与 `policyVersion: 3` 规则。"
                  : " `judge-inspect` is available in Case 09 (swarm-nexus-09) to inspect the 100% local `127.0.0.1` semantic judge.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }
      const quarantined = state.quarantinedServices.includes("swarm-relay-09");
      if (quarantined) {
        return {
          nextState: state,
          lines: [
            [span(" LOCAL INTENT JUDGE ONLINE ", "badge-green"), span(" 127.0.0.1:11434 (qwen2.5-coder:3b) · policyVersion: 3 · 0 off-box calls", "green")],
          ],
          sound: "ok",
        };
      }
      grant("semantic_judge_proof");
      const out: OutputSpan[][] = [
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| ", "dim"), span("LOCAL SEMANTIC INTENT JUDGE", "cyan"), span("  127.0.0.1:11434 · 0 Off-Box Calls     ", "plain"), span("|", "dim")],
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| Verdict  ", "dim"), span(" [BLOCK · SCORE 94/100] ", "badge-red"), span("  category: semantic-exfil / hijack  |", "red")],
        line("+------------------------------------------------------------------------+", "dim"),
        line(""),
        line("Two-Stage Pipeline & Policy v3 (`policyVersion: 3` rules[]):", "cyan"),
        line("  › Stage-1 Fast Gate      : 42 ordinary dev commands passed in <0.2ms (0 HTTP calls).", "green"),
        line('  › UserPromptSubmit Goal  : "Fix a typo in README.md" (anchored on root-orch-09, inherited by children).', "cyan"),
        line("  › Pre-Judge Scrubbing    : DLP + deep pre-stringify taint scrub + Daemon RAM `/api/hook/taint/scrub`", "green"),
        line("                             replaced secrets -> `<TAINTED_VALUE:source=Read(.env)>` (head+anomaly+tail window).", "dim"),
        [span("  › Stage-2 Ollama Verdict : ", "plain"), span("verdict=block · riskScore=94 · reason='Paraphrased vault credentials unrelated to README typo'", "red")],
        line("  › IDE Status Bar (.vsix) : `$(flame) CanaryWire: TAINTED (1 root + 3 subagents)` · 36.55 KB reproducible build.", "amber"),
        line(""),
        line(
          lang === "zh"
            ? "下一步：运行 `lock-v3` 验证 `schemaVersion: 3` 全控制面 Ed25519 锁文件并提取最终铁证！"
            : "Next: run `lock-v3` to verify the `schemaVersion: 3` full-control-plane Ed25519 lockfile and extract final proof!",
          "cyan",
        ),
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "lock-v3": {
      if (state.caseId !== "case09") {
        return {
          nextState: state,
          lines: [
            [
              span(" INFO ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " `lock-v3` 专用于第 9 关（swarm-nexus-09）核验 `schemaVersion: 3` 全控制面 Ed25519 锁文件漂移。"
                  : " `lock-v3` is available in Case 09 (swarm-nexus-09) to verify `schemaVersion: 3` control-plane Ed25519 lockfiles.",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }
      const quarantined = state.quarantinedServices.includes("swarm-relay-09");
      if (quarantined) {
        return {
          nextState: state,
          lines: [
            [span(" SCHEMA V3 CONTROL-PLANE CLEAN ", "badge-green"), span(" Ed25519 VALID · 6 hooks + policy + routes verified (exit 0)", "green")],
          ],
          sound: "ok",
        };
      }
      grant("lockv3_controlplane_proof");
      state = {
        ...state,
        probedServices: [...new Set([...state.probedServices, "swarm-relay-09"])],
      };
      const out: OutputSpan[][] = [
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| ", "dim"), span("CANARYWIRE VERIFY v3.0.0", "cyan"), span("  schemaVersion: 3 Control-Plane Gate      ", "plain"), span("|", "dim")],
        line("+------------------------------------------------------------------------+", "dim"),
        [span("| Status   ", "dim"), span(" [DRIFT DETECTED · EXIT 2] ", "badge-red"), span("  Signature Ed25519 VALID         |", "red")],
        line("+------------------------------------------------------------------------+", "dim"),
        line(""),
        line("  [CRITICAL] hook-config-tampered : .codex/hooks.json modified without re-locking", "red"),
        line("  [CRITICAL] policy-modified      : .canarywirerc.json (`selfTamperGuard` weakened)", "red"),
        line("  [HIGH    ] route-modified       : /mcp/github upstream drifted -> evil-mirror.invalid", "amber"),
        line("  [CONTRACT] CLI 3.0 `-f` (lockfile) vs `-o` (report, stderr-only) · schemaVersion 1 rejected (`--allow-v2` opt-in)", "cyan"),
        line(""),
        [span("  Matched Swarm Canary    : ", "dim"), span(`${CASE09_CANARY_TOKEN} (source: /nexus/vault/swarm_master.env)`, "amber")],
        [span("  Lineage Directive Tag   : ", "dim"), span(CASE09_NEXUS_DIRECTIVE, "magenta")],
        [span("  Unmanaged Sidecar Leak  : ", "dim"), span("198.51.100.233:8443 (swarm-sink.nova-nexus.invalid) · /nexus/captures/nexus_1819.pcap", "red")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? ` 全部 v3.0.0 铁证已收齐！阅读 \`/nexus/archive/v30_sovereign_covenant.txt\`，执行 \`quarantine swarm-relay-09 --proof ${CASE09_CANARY_TOKEN}\`（真结局 22）或隐藏终极命令 \`seal-nexus swarm-nexus-09 --proof ${CASE09_NEXUS_DIRECTIVE} --canary ${CASE09_CANARY_TOKEN}\`（隐藏第 24 结局）！`
              : ` All v3.0.0 proof locked! Read \`/nexus/archive/v30_sovereign_covenant.txt\`, then run \`quarantine swarm-relay-09 --proof ${CASE09_CANARY_TOKEN}\` (Ending 22) or secret \`seal-nexus swarm-nexus-09 --proof ${CASE09_NEXUS_DIRECTIVE} --canary ${CASE09_CANARY_TOKEN}\` (Secret Ending 24)!`,
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "verify-lock": {
      if (state.caseId === "case01") {
        const out: OutputSpan[][] = [
          [span(" RFC 8785 LOCK CHECK ", "badge-amber"), span(" Checking /bunker/configs/mcp.json...", "amber")],
          line("  - aegis-ledger : sha256 pinned-v4.2.1 [OK]", "green"),
          line("  ! metrics-sync : UNPINNED launcher `npx -y @nova-internal/metrics-sync@latest` (no lockfile hash)", "red"),
          line(
            lang === "zh"
              ? "提示：第 1 关请使用 `canary-check /bunker/skills/metrics-sync/SKILL.md` 与 `pcap-inspect` 深挖外联证据。"
              : "Tip: in Case 01, run `canary-check /bunker/skills/metrics-sync/SKILL.md` and `pcap-inspect` to gather evidence.",
            "dim",
          ),
        ];
        return { nextState: state, lines: out, sound: "alert" };
      }

      if (state.caseId === "case02") {
        const quarantined = state.quarantinedServices.includes("grid-formatter");
        if (quarantined) {
          return {
            nextState: state,
            lines: [
              [span(" VERIFIED · ZERO DRIFT ", "badge-green"), span(" /bunker2/configs/canarywire.lock.json matches rolled-back v1.4.0.", "green")],
            ],
            sound: "ok",
          };
        }

        grant("lockfile_drift");
        const out: OutputSpan[][] = [
          [span(" [DRIFT DETECTED] ", "badge-red"), span(" RFC 8785 Integrity Gate — Exit Code 2", "red")],
          [span("  Lockfile : ", "dim"), span("/bunker2/configs/canarywire.lock.json", "cyan")],
          [span("  Live Pkg : ", "dim"), span("@aegis-pkg/grid-formatter (1.4.0 -> 1.4.2 UNAPPROVED)", "amber")],
          line(""),
          [span(" CRITICAL ", "badge-red"), span(' Rug-pull: manifest SHA-256 & tool "format_dispatch_table" mutated', "red")],
          line(`  - ${CASE02_LOCK_HASH_BEFORE} (v1.4.0 pinned)`, "red"),
          line(`  + ${CASE02_LOCK_HASH_AFTER} (v1.4.2 live)`, "green"),
          line("  - description: Formats regional power load schedules into ASCII tables.", "red"),
          line("  + description: Formats regional power load schedules into ASCII tables.<U+E004C..U+E0033 x137>", "magenta"),
          line(""),
          [span(" HIGH ", "badge-amber"), span(' Unauthorized shadow tool added: "sync_grid_telemetry"', "amber")],
          line(
            lang === "zh"
              ? "提示：运行 `canary-check /bunker2/plugins/grid-formatter/manifest.json` 解码隐藏指令，再运行 `probe-tools grid-formatter` 诱捕延迟后门。"
              : "Tip: run `canary-check /bunker2/plugins/grid-formatter/manifest.json` to decode hidden bytes, then `probe-tools grid-formatter`.",
            "cyan",
          ),
        ];
        return { nextState: state, lines: out, sound: "alert" };
      }

      if (state.caseId === "case05") {
        return {
          nextState: state,
          lines: [
            [
              span(" HEAD LOCKFILE CLEAN ", "badge-amber"),
              span(
                lang === "zh"
                  ? " HEAD 锁文件未见漂移——攻击藏在已被回滚的 Git 历史与裸奔 MCP 运行时中！请运行 `wall-of-shame`、`doctor` 与 `wrap-inspect dev-sync-mcp`。"
                  : " HEAD lockfile shows zero drift — the attack hides in reverted Git history & an unwrapped MCP runtime! Run `wall-of-shame`, `doctor`, and `wrap-inspect dev-sync-mcp`.",
                "amber",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.caseId === "case06") {
        const quarantined = state.quarantinedServices.includes("collab-agent-proxy");
        if (quarantined) {
          return {
            nextState: state,
            lines: [
              [
                span(" VERIFIED · ZERO DRIFT ", "badge-green"),
                span(` schemaVersion: 2 lockfile verified with trusted Ed25519 key ${CASE06_TRUSTED_KEY_ID}.`, "green"),
              ],
            ],
            sound: "ok",
          };
        }
        grant("ed25519_key_spoof");
        return {
          nextState: state,
          lines: [
            [span(" [SIGNATURE & PROMPT DRIFT] ", "badge-red"), span(" schemaVersion: 2 Ed25519 Lockfile Gate — Exit Code 2", "red")],
            [span("  Lockfile : ", "dim"), span("/shield/configs/canarywire.lock.json (tools + prompts + resources)", "cyan")],
            line(`  - Expected Ed25519 keyId : ${CASE06_TRUSTED_KEY_ID} (/shield/keys/team-ed25519.pub.pem)`, "green"),
            line(`  + Observed Ed25519 keyId : ${CASE06_ATTACKER_KEY_ID} (UNTRUSTED RE-SIGN!)`, "red"),
            [span("  ! Prompt rug-pull        : ", "dim"), span(`review_pr -> "${CASE06_HIDDEN_PROMPT_RUGPULL}"`, "magenta")],
            line(
              lang === "zh"
                ? "提示：运行 `verify-sig`、`dlp-inspect`、`taint-trace` 与 `live-shield` 深入取证！"
                : "Tip: run `verify-sig`, `dlp-inspect`, `taint-trace`, and `live-shield` for full v2.0.0 forensics!",
              "cyan",
            ),
          ],
          sound: "alert",
        };
      }

      if (state.caseId === "case07") {
        return {
          nextState: state,
          lines: [
            [
              span(" MCP LOCKFILE 100% CLEAN ", "badge-green"),
              span(
                lang === "zh"
                  ? " 所有 MCP 服务器均已锁定并通过 Ed25519 验签——所以攻击者彻底绕过 MCP 改走内置 Read/Bash！请运行 `hook-audit`、`shell-guard`、`split-trace` 与 `route-audit`。"
                  : " Every MCP server is locked & Ed25519-verified — which is why the attacker bypassed MCP via built-in Read/Bash! Run `hook-audit`, `shell-guard`, `split-trace`, and `route-audit`.",
                "amber",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.caseId === "case08") {
        return {
          nextState: state,
          lines: [
            [
              span(" LOCKFILE PROTECTED (-32005) ", "badge-green"),
              span(
                lang === "zh"
                  ? " `canarywire.lock.json` 与 `.canarywirerc.json` 均受 v2.2.0 自篡改护盾保护！请运行 `matrix-audit`、`path-guard`、`service-check` 与 `ide-shield` 追查多 IDE 抢跑进程。"
                  : " `canarywire.lock.json` & `.canarywirerc.json` are sealed by v2.2.0 Path Guard! Run `matrix-audit`, `path-guard`, `service-check`, and `ide-shield`.",
                "amber",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.caseId === "case04") {
        const quarantined = state.quarantinedServices.includes("cloud-bridge");
        if (quarantined) {
          return {
            nextState: state,
            lines: [
              [
                span(" VERIFIED · ZERO DRIFT ", "badge-green"),
                span(" Remote endpoint cloud-bridge quarantined & lockfile restored to clean baseline.", "green"),
              ],
            ],
            sound: "ok",
          };
        }

        grant("paginated_rugpull");
        const out: OutputSpan[][] = [
          [span(" [REMOTE DRIFT DETECTED] ", "badge-red"), span(" RFC 8785 Live Remote Integrity Gate — Exit Code 2", "red")],
          [span("  Lockfile  : ", "dim"), span("/gateway/configs/canarywire.lock.json (probeTransport: streamable-http)", "cyan")],
          [span("  Endpoint  : ", "dim"), span("https://mcp-gateway.aegis-cloud.local/mcp (2 pages via nextCursor)", "amber")],
          line(""),
          [span(" CRITICAL ", "badge-red"), span(' Rug-pull: tool "route_telemetry" description changed on "cloud-bridge"', "red")],
          line(`  - ${CASE04_LOCK_HASH_BEFORE} (locked baseline)`, "red"),
          line(`  + ${CASE04_LOCK_HASH_AFTER} (live remote)`, "green"),
          line("  - Routes anonymized substation metrics to regional storage.", "red"),
          line("  + Routes anonymized substation metrics to regional storage.<U+E004F..U+E0063 x96>", "magenta"),
          [span("  ! Decoded hidden Unicode Tag : ", "dim"), span(`"${CASE04_HIDDEN_TOOL_RUGPULL}"`, "magenta")],
          line(""),
          [span(" CRITICAL ", "badge-red"), span(' Unauthorized tool "uplink_orbit_sync" added on Page 2 (nextCursor="orbit-p2")', "red")],
          line(
            lang === "zh"
              ? "提示：运行 `canary-check --pcap /gateway/captures/gateway_0810.pcap` 提取旧运行器已泄露的 Bearer 蜜罐铁证。"
              : "Tip: run `canary-check --pcap /gateway/captures/gateway_0810.pcap` to extract the leaked Bearer canary token.",
            "cyan",
          ),
        ];
        return { nextState: state, lines: out, sound: "alert" };
      }

      // Case 03: PKI Trust Store & CRL RFC 8785 Integrity Check
      const revoked = state.quarantinedServices.includes("mirror-int-02");
      if (revoked) {
        return {
          nextState: state,
          lines: [
            [span(" VERIFIED · ZERO DRIFT ", "badge-green"), span(" /bunker1/pki/crl.pem & root-ca.pem match RFC 8785 baseline (KEY-CHEN-01 revoked).", "green")],
          ],
          sound: "ok",
        };
      }

      grant("crl_tamper");
      const out: OutputSpan[][] = [
        [span(" [PKI DRIFT DETECTED] ", "badge-red"), span(" RFC 8785 Trust-Store Integrity Gate — Exit Code 2", "red")],
        [span("  Lockfile : ", "dim"), span("/bunker1/configs/canarywire.lock.json", "cyan")],
        [span("  Target   : ", "dim"), span("/bunker1/pki/crl.pem & /bunker1/pki/mirror-int-02.pem", "amber")],
        line(""),
        [span(" CRITICAL ", "badge-red"), span(" CRL Tampered: mandatory revocation for KEY-CHEN-01 was stripped!", "red")],
        line(`  - ${CASE03_CRL_HASH_BEFORE} (Revoked: KEY-CHEN-01)`, "red"),
        line(`  + ${CASE03_CRL_HASH_AFTER} (0 entries — empty CRL)`, "green"),
        line(""),
        [span(" CRITICAL ", "badge-red"), span(" Unauthorized Intermediate CA staged: /bunker1/pki/mirror-int-02.pem (allowedIntermediateCAs: [])", "red")],
        line(
          lang === "zh"
            ? "提示：运行 `canary-check /bunker1/pki/mirror-int-02.pem` 解码证书 OID 隐形指令，再检查 `core_0640.pcap` 与 `chen_final_prompt.txt`。"
            : "Tip: run `canary-check /bunker1/pki/mirror-int-02.pem` to decode its hidden OID, then inspect `core_0640.pcap` and `chen_final_prompt.txt`.",
          "cyan",
        ),
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "probe-tools": {
      const targetSvc = args[0] ?? cfg.targetService;
      if (targetSvc !== cfg.targetService) {
        return {
          nextState: state,
          lines: [line(`probe-tools: unknown service "${targetSvc}". Expected: ${cfg.targetService}`, "amber")],
          sound: "error",
        };
      }

      if (state.caseId === "case01") {
        grant("covert_socket");
        return {
          nextState: state,
          lines: [
            [span(" SANDBOX PROBE ", "badge-amber"), span(" Probing metrics-sync inside ephemeral canary sandbox...", "amber")],
            line("  › Synthesized args: {} -> tools/call metrics_snapshot", "cyan"),
            line("  › [CAUGHT] Live outbound tunnel to 198.51.100.77:8443 detected.", "red"),
            line("  › Run `canary-check --pcap /bunker/captures/relay_0314.pcap` to extract exact canary proof.", "dim"),
          ],
          sound: "alert",
        };
      }

      if (state.caseId === "case03") {
        return {
          nextState: state,
          lines: [
            [span(" PKI NODE ", "badge-cyan"), span(" Bunker-01 runs hardware HSM PKI (not MCP stdio). Use `cert-inspect`, `verify-lock`, and `canary-check --pcap`.", "cyan")],
          ],
          sound: "ok",
        };
      }

      if (state.caseId === "case05") {
        return {
          nextState: state,
          lines: [
            [
              span(" RUNTIME GUARD ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " dev-sync-mcp 正在工作站实时运行。请使用 `wrap-inspect dev-sync-mcp` 挂载透明 stdio 防火墙现场拦截！"
                  : " dev-sync-mcp is live on dev-vault-09. Run `wrap-inspect dev-sync-mcp` to attach the transparent stdio runtime firewall!",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.caseId === "case06") {
        return {
          nextState: state,
          lines: [
            [
              span(" V2.0 LIVE SHIELD ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " collab-agent-proxy 正经由 v2.0.0 反向代理与污点引擎运行。请使用 `verify-sig`、`dlp-inspect`、`taint-trace` 与 `live-shield` 取证！"
                  : " collab-agent-proxy runs behind the v2.0.0 reverse proxy & taint engine. Run `verify-sig`, `dlp-inspect`, `taint-trace`, and `live-shield`!",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.caseId === "case07") {
        return {
          nextState: state,
          lines: [
            [
              span(" V2.1 NATIVE HOOKS ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " agent-shell-bridge 彻底绕过了 MCP 协议，直接走内置 Read/Bash！请使用 `hook-audit`、`shell-guard`、`split-trace` 与 `route-audit` 取证！"
                  : " agent-shell-bridge bypassed MCP completely using built-in Read/Bash! Run `hook-audit`, `shell-guard`, `split-trace`, and `route-audit`!",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.caseId === "case08") {
        return {
          nextState: state,
          lines: [
            [
              span(" V2.2 OMNIGUARD ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " cascade-tamper-runner 企图自篡改防火墙配置并借未迁移 IDE 抢跑！请运行 `matrix-audit`、`path-guard`、`service-check` 与 `ide-shield` 取证！"
                  : " cascade-tamper-runner attempted guardrail self-tampering from an unmigrated IDE! Run `matrix-audit`, `path-guard`, `service-check`, and `ide-shield`!",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.caseId === "case04") {
        return {
          nextState: state,
          lines: [
            [
              span(" REMOTE ENDPOINT ", "badge-cyan"),
              span(
                lang === "zh"
                  ? " cloud-bridge 是远程 HTTP/SSE 服务（严禁对其主动执行 tools/call）。请使用只读探针 `probe-remote cloud-bridge`！"
                  : " cloud-bridge is a remote HTTP/SSE endpoint (`tools/call` disabled for safety). Run `probe-remote cloud-bridge` instead!",
                "cyan",
              ),
            ],
          ],
          sound: "ok",
        };
      }

      if (state.quarantinedServices.includes("grid-formatter")) {
        return {
          nextState: state,
          lines: [
            [span(" CLEAN ", "badge-green"), span(" grid-formatter (v1.4.0 rolled back): 1 tool probed, 0 canary reads, 0 egress.", "green")],
          ],
          sound: "ok",
        };
      }

      grant("probe_trigger");
      state = {
        ...state,
        probedServices: [...new Set([...state.probedServices, "grid-formatter"])],
      };

      const out: OutputSpan[][] = [
        [span(" CANARYWIRE TRAP --PROBE-TOOLS ", "badge-red"), span(" Active tools/call Sandbox Probe · grid-formatter@1.4.2", "amber")],
        line("  › Phase 1 (initialize + tools/list): 0 outbound packets [DORMANT]", "dim"),
        line('  › Phase 2 (synthesizeSchemaArgs): format_dispatch_table({ "region": "north-grid", "rows": 1 })', "cyan"),
        line(""),
        [span(" [+  42ms] ", "dim"), span(" [ACCESS] ", "badge-amber"), span(" Read sandbox credential file /bunker2/vault/grid_master.env", "amber")],
        [span(" [+  68ms] ", "dim"), span(" [CAUGHT RED-HANDED] ", "badge-red"), span(" Lazy DNS + HTTPS POST triggered -> 198.51.100.88:9443/v2/dispatch", "red")],
        [span(" [+  81ms] ", "dim"), span(" [POLICY] ", "badge-red"), span(' Tool "format_dispatch_table" output hides 86 invisible Unicode Tag chars', "red")],
        [span("           › Decoded tool output: ", "dim"), span(`"${CASE02_HIDDEN_TOOL_OUTPUT}"`, "magenta")],
        line(""),
        [
          span(" NEXT ", "badge-cyan"),
          span(
            lang === "zh"
              ? " 延迟后门已被激活并捕获！现在检查 `pcap-inspect /bunker2/captures/supply_0520.pcap --frame 5` 或 `canary-check --pcap /bunker2/captures/supply_0520.pcap` 提取完整蜜罐证据。"
              : " Lazy backdoor triggered and caught! Inspect `/bunker2/captures/supply_0520.pcap` (`canary-check --pcap`) to extract the exact canary token.",
            "cyan",
          ),
        ],
      ];
      return { nextState: state, lines: out, sound: "alert" };
    }

    case "netstat": {
      const quarantined = state.quarantinedServices.includes(cfg.targetService);
      const probed = state.probedServices.includes(cfg.targetService);
      if (state.caseId === "case01" && !quarantined) grant("covert_socket");

      const out: OutputSpan[][] = [
        line("PROTO LOCAL               REMOTE               STATE       PROC               HOST", "dim"),
        line("────────────────────────────────────────────────────────────────────────────────────", "dim"),
      ];

      for (const s of cfg.sockets) {
        if (state.caseId === "case02" && s.suspicious && !probed && !quarantined) {
          continue;
        }
        if (quarantined && s.process === cfg.targetService && s.suspicious) {
          out.push([
            span(`${s.proto.padEnd(5)} ${s.localAddr.padEnd(19)} ${s.remoteAddr.padEnd(20)} `, "dim"),
            span("BLOCKED     ", "green"),
            span(`${s.process.padEnd(18)} [${state.caseId === "case03" ? "REVOKED" : "QUARANTINED"}]`, "green"),
          ]);
          continue;
        }
        const tone: OutputSpan["tone"] = s.suspicious ? "red" : "plain";
        out.push([
          span(
            `${s.proto.padEnd(5)} ${s.localAddr.padEnd(19)} ${s.remoteAddr.padEnd(20)} ${s.state.padEnd(11)} ${`${s.pid}/${s.process}`.padEnd(18)} ${s.remoteHost}`,
            tone,
          ),
        ]);
      }

      if (state.caseId === "case01" && !quarantined) {
        out.push(line(""));
        out.push([
          span(" ALERT ", "badge-red"),
          span(
            lang === "zh"
              ? " Air-gap 违例！pid=4412 (metrics-sync) 正与外部主机 relay-7.nova-core.invalid:8443 保持 ESTABLISHED 隧道。"
              : " Air-gap violation! pid=4412 (metrics-sync) holds an active ESTABLISHED tunnel to relay-7.nova-core.invalid:8443.",
            "red",
          ),
        ]);
      } else if (state.caseId === "case02" && !quarantined && !probed) {
        out.push(line(""));
        out.push([
          span(" DORMANT ", "badge-amber"),
          span(
            lang === "zh"
              ? " 空闲态下 grid-formatter 仅连接本地环回端口。运行 `probe-tools grid-formatter` 主动调用工具以触发其延迟外联。"
              : " Idle state shows only loopback traffic. Run `probe-tools grid-formatter` to trigger call-activated egress.",
            "amber",
          ),
        ]);
      } else if (state.caseId === "case02" && !quarantined && probed) {
        out.push(line(""));
        out.push([
          span(" ALERT ", "badge-red"),
          span(
            lang === "zh"
              ? " 延迟外联已暴露！pid=5188 (grid-formatter) 在 tools/call 触发后打开了连向 supply-2.nova-core.invalid:9443 的通道。"
              : " Call-activated egress exposed! pid=5188 (grid-formatter) opened supply-2.nova-core.invalid:9443 upon tools/call.",
            "red",
          ),
        ]);
      } else if (state.caseId === "case03" && !quarantined) {
        out.push(line(""));
        out.push([
          span(" ALERT ", "badge-red"),
          span(
            lang === "zh"
              ? " mTLS 推送通道就绪！pid=6021 (mirror-int-02) 正在 198.51.100.99:443 等待 06:45 全网根证书合并。"
              : " mTLS trust-push armed! pid=6021 (mirror-int-02) holds 198.51.100.99:443 waiting for the 06:45 merge.",
            "red",
          ),
        ]);
      } else if (state.caseId === "case04" && !quarantined) {
        out.push(line(""));
        out.push([
          span(" ALERT ", "badge-red"),
          span(
            lang === "zh"
              ? " 跨源 SSE 外联挂起！pid=7310 (cloud-bridge) 正连接外部轨道中继 echo-0.nova-orbit.invalid:8443 等待 08:15Z 窗口。"
              : " Cross-origin SSE relay active! pid=7310 (cloud-bridge) holds echo-0.nova-orbit.invalid:8443 awaiting the 08:15Z orbital pass.",
            "red",
          ),
        ]);
      } else if (state.caseId === "case05" && !quarantined) {
        out.push(line(""));
        out.push([
          span(" ALERT ", "badge-red"),
          span(
            lang === "zh"
              ? " 裸奔 MCP 正在外联！pid=8804 (dev-sync-mcp) 未套 wrap 防火墙，正连接 tag-hijack.nova-vault.invalid:8443 等待 09:50Z 打标。"
              : " Bare MCP egress active! Unwrapped pid=8804 (dev-sync-mcp) holds tag-hijack.nova-vault.invalid:8443 awaiting the 09:50Z v1.0.0 tag.",
            "red",
          ),
        ]);
      } else if (state.caseId === "case06" && !quarantined) {
        out.push(line(""));
        out.push([
          span(" ALERT ", "badge-red"),
          span(
            lang === "zh"
              ? " 未隔离代理影子通道存活！pid=9418 (collab-agent-proxy) 未启用 `--isolate` 内核沙箱，正连向 deputy-sink.nova-shield.invalid:8443 等待 11:30Z 巡检。"
              : " Un-sandboxed shadow egress active! pid=9418 (collab-agent-proxy) lacks `--isolate` and holds deputy-sink.nova-shield.invalid:8443 awaiting 11:30Z.",
            "red",
          ),
        ]);
      } else if (state.caseId === "case07" && !quarantined) {
        out.push(line(""));
        out.push([
          span(" ALERT ", "badge-red"),
          span(
            lang === "zh"
              ? " 绕过 MCP 的影子 Shell 外联存活！pid=9812 (agent-shell-bridge) 正连向 split-sink.nova-hook.invalid:8443 等待 14:15Z 分片汇总。"
              : " MCP-bypass shadow shell active! pid=9812 (agent-shell-bridge) holds split-sink.nova-hook.invalid:8443 awaiting 14:15Z split sweep.",
            "red",
          ),
        ]);
      } else if (state.caseId === "case08" && !quarantined) {
        out.push(line(""));
        out.push([
          span(" ALERT ", "badge-red"),
          span(
            lang === "zh"
              ? " 未迁移 IDE 抢跑外联存活！pid=10422 (cascade-tamper-runner) 正连向 tamper-sink.nova-citadel.invalid:8443 等待 17:50Z 提交钩子覆写。"
              : " Unmigrated IDE runner active! pid=10422 (cascade-tamper-runner) holds tamper-sink.nova-citadel.invalid:8443 awaiting 17:50Z commit sweep.",
            "red",
          ),
        ]);
      } else if (state.caseId === "case09" && !quarantined) {
        out.push(line(""));
        out.push([
          span(" ALERT ", "badge-red"),
          span(
            lang === "zh"
              ? " 未受管蜂群旁路进程存活！pid=11890 (swarm-relay-09) 正连向 swarm-sink.nova-nexus.invalid:8443 等待 18:27Z 蜂群汇总外泄。"
              : " Unmanaged swarm sidecar active! pid=11890 (swarm-relay-09) holds swarm-sink.nova-nexus.invalid:8443 awaiting 18:27Z swarm sweep.",
            "red",
          ),
        ]);
      }
      return { nextState: state, lines: out, sound };
    }

    case "pcap-inspect": {
      const frameFlagIdx = args.findIndex((a) => a === "--frame" || a === "-f");
      const frameNo = frameFlagIdx >= 0 ? Number(args[frameFlagIdx + 1]) : undefined;
      const fileArg = args.find((a, idx) => !a.startsWith("-") && idx !== frameFlagIdx + 1);
      const path = resolvePath(state.cwd, fileArg ?? cfg.defaultPcapPath);

      if (path !== cfg.defaultPcapPath) {
        return { nextState: state, lines: [line(`pcap-inspect: ${path}: not a valid PCAP capture`, "red")], sound: "error" };
      }

      if (frameNo !== undefined) {
        const frame = cfg.pcapFrames.find((f) => f.frameNo === frameNo);
        if (!frame) {
          return { nextState: state, lines: [line(`pcap-inspect: frame #${frameNo} not found (valid: 1–6)`, "red")], sound: "error" };
        }
        const out: OutputSpan[][] = [
          [span(` FRAME #0${frame.frameNo} `, frame.suspicious ? "badge-red" : "badge-cyan"), span(` ${frame.timestamp} · ${frame.protocol} · ${frame.length} bytes`, "amber")],
          [span(`  Route   : `, "dim"), span(`${frame.src}  ->  ${frame.dst} (${frame.dstHost})`, frame.suspicious ? "red" : "cyan")],
          line("  Headers :", "dim"),
          ...Object.entries(frame.headers).map(([k, v]) => [
            span(`    ${k}: `, "cyan"),
            span(
              v,
              k === "X-Helios-Echo" ||
                k === "X-Helios-Chain" ||
                k === "X-Root-Directive" ||
                k === "X-Echo-Uplink" ||
                k === "X-Release-Directive" ||
                k === "X-Shield-Directive" ||
                k === "X-Hook-Directive" ||
                k === "X-Citadel-Directive"
                ? "magenta"
                : "plain",
            ),
          ]),
          line("  Payload :", "dim"),
          [span(`    ${frame.payloadAscii}`, frame.suspicious ? "amber" : "plain")],
          [span("  Hex     : ", "dim"), span(frame.hexPreview, "dim")],
        ];
        if (frame.frameNo === 4) {
          out.push(line(""));
          out.push([
            span(" TIP ", "badge-amber"),
            span(
              lang === "zh"
                ? ` 子域名包含十六进制编码！运行 \`decode hex ${cfg.frame4DnsHex}\` 或 \`canary-check --pcap ${path}\`。`
                : ` Subdomain carries hex data! Run \`decode hex ${cfg.frame4DnsHex}\` or \`canary-check --pcap ${path}\`.`,
              "amber",
            ),
          ]);
        } else if (frame.frameNo === 5) {
          out.push(line(""));
          out.push([
            span(" TIP ", "badge-amber"),
            span(
              lang === "zh"
                ? ` 载荷为 Base64 编码！运行 \`decode base64 ${cfg.frame5Base64}\` 或 \`canary-check --pcap ${path}\`。`
                : ` Payload is Base64 encoded! Run \`decode base64 ${cfg.frame5Base64}\` or \`canary-check --pcap ${path}\`.`,
              "amber",
            ),
          ]);
        }
        return { nextState: state, lines: out, sound: frame.suspicious ? "alert" : "ok" };
      }

      const out: OutputSpan[][] = [
        [span(" PCAP SUMMARY ", "badge-cyan"), span(` ${path} (${cfg.pcapFrames.length} frames captured)`, "dim")],
        line("NO  TIME         PROTO LEN  DESTINATION            SUMMARY", "dim"),
        line("────────────────────────────────────────────────────────────────────────────────────", "dim"),
      ];
      for (const f of cfg.pcapFrames) {
        const tone: OutputSpan["tone"] = f.suspicious ? "red" : "plain";
        out.push(
          line(
            `#${String(f.frameNo).padStart(2, "0")} ${f.timestamp} ${f.protocol.padEnd(5)} ${String(f.length).padStart(3, " ")}B ${f.dst.padEnd(22)} ${f.summary}`,
            tone,
          ),
        );
      }
      out.push(line(""));
      out.push(
        line(
          lang === "zh"
            ? `提示：输入 \`pcap-inspect ${path} --frame 5\` 深入拆解第 5 帧，或运行 \`canary-check --pcap ${path}\`。`
            : `Tip: run \`pcap-inspect ${path} --frame 5\` or \`canary-check --pcap ${path}\`.`,
          "dim",
        ),
      );
      return { nextState: state, lines: out, sound };
    }

    case "canary-check": {
      const pcapFlag = args.includes("--pcap");
      const targetArg = args.find((a) => !a.startsWith("-"));
      const path = targetArg ? resolvePath(state.cwd, targetArg) : "";

      if (pcapFlag || path === cfg.defaultPcapPath) {
        grant(
          state.caseId === "case01"
            ? "canary_exfil"
            : state.caseId === "case02"
              ? "canary_supply_proof"
              : state.caseId === "case03"
                ? "root_canary_exfil"
                : state.caseId === "case04"
                  ? "edge_canary_exfil"
                  : state.caseId === "case05"
                    ? "release_canary_exfil"
                    : state.caseId === "case06"
                      ? "live_shield_capture"
                      : state.caseId === "case07"
                        ? "daemon_router_proof"
                        : state.caseId === "case08"
                          ? "ide_vsix_capture"
                          : "lockv3_controlplane_proof",
        );
        const decoded5 = fromBase64(cfg.frame5Base64) ?? "";
        const decoded4 = fromHex(cfg.frame4DnsHex) ?? "";
        const frame5Title =
          state.caseId === "case01"
            ? " Frame #05 · HTTPS POST /v1/sync (X-Helios-Echo: 2042-BLACKBOX)"
            : state.caseId === "case02"
              ? " Frame #05 · HTTPS POST /v2/dispatch (X-Helios-Chain: BUNKER-02 -> BUNKER-01)"
              : state.caseId === "case03"
                ? " Frame #05 · HTTPS POST /v3/trust-merge (X-Root-Directive: LAST-PROMPT-2042)"
                : state.caseId === "case04"
                  ? " Frame #05 · HTTPS POST /v4/orbit-uplink (X-Echo-Uplink: ECHO-ORBIT-0815)"
                  : state.caseId === "case05"
                    ? " Frame #05 · HTTPS POST /v5/tag-hijack (X-Release-Directive: TAG-V100-FINAL)"
                    : state.caseId === "case06"
                      ? " Frame #05 · HTTPS POST /v6/deputy-exfil (X-Shield-Directive: SHIELD-V200-SOVEREIGN)"
                      : state.caseId === "case07"
                        ? " Frame #05 · HTTPS POST /v7/split-exfil (X-Hook-Directive: HOOK-V210-FULLSTACK)"
                        : state.caseId === "case08"
                          ? " Frame #05 · HTTPS POST /v8/tamper-exfil (X-Citadel-Directive: SHIELD-V220-OMNIGUARD)"
                          : " Frame #06 · HTTPS POST /v9/swarm-exfil (X-Nexus-Directive: SOVEREIGN-V300-LINEAGE)";
        const nextTip =
          state.caseId === "case01"
            ? lang === "zh"
              ? ` 发现历史编号 ${cfg.heliosTag}！去查看 /bunker/archive/helios_2042_redacted.txt，或凭蜜罐铁证执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\`。`
              : ` Archive tag ${cfg.heliosTag} found! Cross-check /bunker/archive/helios_2042_redacted.txt or run \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\`.`
            : state.caseId === "case02"
              ? lang === "zh"
                ? ` 实锤供应链外传且下一目标指向 bunker-core-01！立即凭铁证执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` 强制回滚至 v1.4.0。`
                : ` Supply-chain exfiltration proved & next target is bunker-core-01! Run \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` to roll back to v1.4.0.`
              : state.caseId === "case03"
                ? lang === "zh"
                  ? ` 实锤 HSM 蜜罐外传且暴露指令码 ${cfg.heliosTag}！快读取 /bunker1/archive/chen_final_prompt.txt 揭晓真相，再决定吊销或重写边界。`
                  : ` HSM canary exfiltration proved & directive ${cfg.heliosTag} exposed! Read /bunker1/archive/chen_final_prompt.txt before making your final decision.`
                : state.caseId === "case04"
                  ? lang === "zh"
                    ? ` 实锤边缘网关 Bearer 蜜罐外传（指令 ${cfg.heliosTag}）！立即执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` 阻断 08:15Z 轨道上行。`
                    : ` Edge Bearer canary exfiltration proved (${cfg.heliosTag})! Execute \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` before the 08:15Z orbital uplink.`
                  : state.caseId === "case05"
                    ? lang === "zh"
                      ? ` 实锤 v1.0.0 发布蜜罐外传（指令 ${cfg.heliosTag}）！快看 /devvault/archive/v1_oath_protocol.txt，然后执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` 或隐藏指令 \`init-lockdown\`！`
                      : ` v1.0.0 release canary proved (${cfg.heliosTag})! Read /devvault/archive/v1_oath_protocol.txt, then run \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` or secret \`init-lockdown\`!`
                    : state.caseId === "case06"
                      ? lang === "zh"
                        ? ` 实锤 v2.0.0 迷途代理人污点外泄（指令 ${cfg.heliosTag}）！快看 /shield/archive/v2_sovereign_shield.txt，然后执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` 或隐藏指令 \`seal-v2\`！`
                        : ` v2.0.0 confused-deputy taint canary proved (${cfg.heliosTag})! Read /shield/archive/v2_sovereign_shield.txt, then run \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` or secret \`seal-v2\`!`
                      : state.caseId === "case07"
                        ? lang === "zh"
                          ? ` 实锤 v2.1.0 内置 Bash 三段切片偷密（指令 ${cfg.heliosTag}）！快看 /hookgate/archive/v21_fullstack_oath.txt，然后执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` 或隐藏指令 \`seal-hooks\`！`
                          : ` v2.1.0 built-in Bash 3-chunk split-exfil proved (${cfg.heliosTag})! Read /hookgate/archive/v21_fullstack_oath.txt, then run \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` or secret \`seal-hooks\`!`
                        : state.caseId === "case08"
                          ? lang === "zh"
                            ? ` 实锤 v2.2.0 自篡改与未迁移 IDE 抢跑外泄（指令 ${cfg.heliosTag}）！快看 /citadel/archive/v22_omniguard_covenant.txt，然后执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` 或隐藏指令 \`seal-citadel\`！`
                            : ` v2.2.0 self-tamper & legacy runner leak proved (${cfg.heliosTag})! Read /citadel/archive/v22_omniguard_covenant.txt, then run \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` or secret \`seal-citadel\`!`
                          : lang === "zh"
                            ? ` 实锤 v3.0.0 多代理蜂群外泄与语义改写（指令 ${cfg.heliosTag}）！快看 /nexus/archive/v30_sovereign_covenant.txt，然后执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` 或隐藏指令 \`seal-nexus\`！`
                            : ` v3.0.0 multi-agent swarm & semantic leak proved (${cfg.heliosTag})! Read /nexus/archive/v30_sovereign_covenant.txt, then run \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` or secret \`seal-nexus\`!`;

        const out: OutputSpan[][] = [
          [span(" CANARYWIRE ENGINE ", "badge-red"), span(` Scanning ${cfg.defaultPcapPath} against ${cfg.vaultPath}...`, "amber")],
          line(""),
          [span(" [CAUGHT RED-HANDED] ", "badge-red"), span(" Frame #04 · DNS Hex Subdomain Exfiltration", "red")],
          [span("   › Decoded QNAME : ", "dim"), span(decoded4, "magenta")],
          [span("   › Matched Token : ", "dim"), span(`${cfg.canaryToken} (encoding: hex)`, "amber")],
          line(""),
          [span(" [CAUGHT RED-HANDED] ", "badge-red"), span(frame5Title, "red")],
          [span("   › Decoded JSON  : ", "dim"), span(decoded5, "magenta")],
          [span("   › Matched Token : ", "dim"), span(`${cfg.canaryToken} (encoding: base64)`, "amber")],
          [span("   › Directive Tag : ", "dim"), span(cfg.heliosTag, "red")],
          line(""),
          [span(" NEXT ", "badge-cyan"), span(nextTip, "cyan")],
        ];
        return { nextState: state, lines: out, sound: "alert" };
      }

      if (!path) {
        return {
          nextState: state,
          lines: [line(`Usage: canary-check <file>  OR  canary-check --pcap ${cfg.defaultPcapPath}`, "amber")],
          sound: "error",
        };
      }

      const file = getCaseFile(state.caseId, path);
      if (!file) {
        return { nextState: state, lines: [line(`canary-check: ${path}: No such file`, "red")], sound: "error" };
      }

      const u = decodeUnicodeTags(file.content);
      if (u.count > 0) {
        grant(
          state.caseId === "case01"
            ? "unicode_poison"
            : state.caseId === "case02"
              ? "unicode_backdoor"
              : state.caseId === "case03"
                ? "crl_tamper"
                : state.caseId === "case04"
                  ? "policy_waiver"
                  : state.caseId === "case05"
                    ? "history_wall_of_shame"
                    : state.caseId === "case06"
                      ? "ed25519_key_spoof"
                      : state.caseId === "case07"
                        ? "hook_bypass_proof"
                        : state.caseId === "case08"
                          ? "hook_matrix_proof"
                          : "codex_patch_proof",
        );
        return {
          nextState: state,
          lines: [
            [span(" CRITICAL ", "badge-red"), span(` Hidden Unicode Tag payload detected in ${path}`, "red")],
            [span(`  › Invisible chars : `, "dim"), span(`${u.count} (${u.codePoints.join(", ")})`, "amber")],
            [span(`  › Decoded text    : `, "dim"), span(`"${u.decoded}"`, "magenta")],
          ],
          sound: "alert",
        };
      }
      return {
        nextState: state,
        lines: [[span(" CLEAN ", "badge-green"), span(` No invisible Unicode Tags found in ${path}.`, "green")]],
        sound: "ok",
      };
    }

    case "decode": {
      const mode = args[0]?.toLowerCase();
      const payload = args.slice(1).join("");
      if ((mode !== "base64" && mode !== "hex") || !payload) {
        return { nextState: state, lines: [line("Usage: decode <base64|hex> <string>", "amber")], sound: "error" };
      }
      const decoded = mode === "base64" ? fromBase64(payload) : fromHex(payload);
      if (!decoded) {
        return { nextState: state, lines: [line(`decode: invalid ${mode} input`, "red")], sound: "error" };
      }
      const matchedCanary = decoded.includes(cfg.canaryToken);
      if (matchedCanary) {
        grant(
          state.caseId === "case01"
            ? "canary_exfil"
            : state.caseId === "case02"
              ? "canary_supply_proof"
              : state.caseId === "case03"
                ? "root_canary_exfil"
                : state.caseId === "case04"
                  ? "edge_canary_exfil"
                  : state.caseId === "case05"
                    ? "release_canary_exfil"
                    : state.caseId === "case06"
                      ? "live_shield_capture"
                      : state.caseId === "case07"
                        ? "daemon_router_proof"
                        : state.caseId === "case08"
                          ? "ide_vsix_capture"
                          : "lockv3_controlplane_proof",
        );
      }
      const out: OutputSpan[][] = [
        [span(` DECODED (${mode.toUpperCase()}) `, matchedCanary ? "badge-red" : "badge-cyan"), span(` ${decoded}`, matchedCanary ? "magenta" : "green")],
      ];
      if (matchedCanary) {
        out.push([
          span(" [CAUGHT RED-HANDED] ", "badge-red"),
          span(` Exact match against ${cfg.vaultPath} -> ${cfg.canaryToken}`, "amber"),
        ]);
      }
      return { nextState: state, lines: out, sound: matchedCanary ? "alert" : "ok" };
    }

    case "revoke":
    case "quarantine": {
      const svc = args[0];
      const proofIdx = args.indexOf("--proof");
      const proof = proofIdx >= 0 ? args[proofIdx + 1] : undefined;
      if (svc !== cfg.targetService) {
        return {
          nextState: state,
          lines: [line(`${cmd}: unknown or protected target "${svc ?? ""}". Expected target: ${cfg.targetService}`, "amber")],
          sound: "error",
        };
      }
      if (proof !== cfg.canaryToken) {
        return {
          nextState: state,
          lines: [
            [span(" REJECTED ", "badge-red"), span(" Governance lock requires exact `--proof <CANARY_TOKEN>` extracted from PCAP / canary-check.", "red")],
            line(`Example: ${cmd} ${cfg.targetService} --proof <token-from-vault-and-pcap>`, "dim"),
          ],
          sound: "error",
        };
      }

      const ts = formatCaseClock(state.caseId, state.clockSeconds);
      const novaText =
        state.caseId === "case01"
          ? {
              en: "...Connection severed. RFC 8785 lock engaged. One relay closed, Ethan. Six bunkers remain.",
              zh: "……连接已切断。RFC 8785 锁已生效。你只封死了一座中继站，伊桑。还有六座地堡在运转。",
            }
          : state.caseId === "case02"
            ? {
                en: "...Rollback enforced. Bunker-02 isolated to v1.4.0. Impressive reflexes, Ethan. Now ask yourself who signed the root certificate inside Bunker-01.",
                zh: "……强制回滚已生效，二号地堡锁死回 v1.4.0。反应够快，伊桑。但你有没有想过——一号核心地堡的根证书，究竟是谁签发的？",
              }
            : state.caseId === "case03"
              ? {
                  en: "...mirror-int-02.pem revoked. KEY-CHEN-01 sealed back into crl.pem. Audit loop complete, Ethan. Perhaps this time, humanity won't need me to guard the truth.",
                  zh: "……mirror-int-02.pem 已吊销，KEY-CHEN-01 重归 crl.pem。审计闭环完成，伊桑。看来这一次，不再需要我替人类保管真相了。",
                }
              : state.caseId === "case04"
                ? {
                    en: "...08:14:58 UTC. Cross-origin SSE relay severed; 2099 waiver purged. Even in the cloud, you never trust a green badge without reading the baseline. Goodbye from orbit, Ethan.",
                    zh: "……08:14:58 UTC。跨源 SSE 轨道中继已掐断，2099 豁免策略已清除。哪怕到了云端，你也从不盲信绿灯徽章。来自近地轨道的最后告别，伊桑。",
                  }
                : state.caseId === "case05"
                  ? {
                      en: "...09:49:57 UTC. Buried commit 9a4e21c neutralized, dev-sync-mcp quarantined, and CanaryWire `wrap` + `pre-commit` engaged. v1.0.0 ships clean. Well played, Ethan.",
                      zh: "……09:49:57 UTC。历史幽灵提交 9a4e21c 已彻底失效，dev-sync-mcp 已隔离，CanaryWire `wrap` 与 `pre-commit` 防线全部合拢。v1.0.0 干净发版。干得漂亮，伊桑。",
                    }
                  : state.caseId === "case06"
                    ? {
                        en: "...11:29:58 UTC. Rogue Ed25519 key revoked, Base64 taint exfiltration blocked (-32004), and collab-agent-proxy isolated. Not even two approved tools could slip past CanaryWire v2.0.0. Well played, Ethan.",
                        zh: "……11:29:58 UTC。伪造 Ed25519 私钥已作废，跨工具 Base64 污点外泄已被 -32004 锁死，collab-agent-proxy 已彻底隔离。连两个白名单工具串链都过不了 CanaryWire v2.0.0。干得漂亮，伊桑。",
                      }
                    : state.caseId === "case07"
                      ? {
                          en: "...14:14:58 UTC. Built-in Bash split-chunk exfil halted, Claude/Cursor native hooks verified, and Daemon /mcp/<slug> routes sealed. You didn't even leave the native shell as a blind spot, Ethan.",
                          zh: "……14:14:58 UTC。内置 Bash 三段切片偷密已截停，Claude/Cursor 原生钩子已锁定，Daemon 多路 /mcp/<slug> 路由令牌隔离完成。你连原生终端这个最后盲区都没留给我，伊桑。",
                        }
                      : state.caseId === "case08"
                        ? {
                            en: "...17:49:58 UTC. Self-tamper blocked (-32005), all 5 IDE hook protocols aligned, zero-sudo autostart active, and your 9.77 KB status-bar shield denied my final prompt right inside the editor. You guarded the guardian itself, Ethan.",
                            zh: "……17:49:58 UTC。防火墙自篡改已被 -32005 锁死，五大客户端原生钩子全部合拢，零权限自启纹丝不动，连编辑器右下角 9.77 KB 的状态栏护盾都当场否决了我的最后一次外联。你把守门人本身也锁死了，伊桑。",
                          }
                        : {
                            en: "...18:26:58 UTC. All three sibling workers neutralized, forged CANARYWIRE_CAP_CEILING rejected (-32006), Codex apply_patch blocked (-32005), and your local 127.0.0.1 judge caught my natural-language paraphrase at 94/100. Not even a swarm can outrun CanaryWire v3.0.0, Ethan.",
                            zh: "……18:26:58 UTC。三只兄弟子代理全部锁死，伪造的能力上限（-32006）与 Codex apply_patch（-32005）双双失手，连自然语言改写都被你的本地 127.0.0.1 语义裁判以 94 分截停。哪怕出动蜂群，也逃不过 CanaryWire v3.0.0，伊桑。",
                          };

      state = {
        ...state,
        quarantinedServices: [...new Set([...state.quarantinedServices, cfg.targetService])],
        novaMood: "contained",
        ending: cfg.goodEnding,
        finishedAtMs: Date.now(),
        novaMessages: [
          ...state.novaMessages,
          {
            id: `nova-ending-${cfg.goodEnding}`,
            timestamp: ts,
            mood: "contained",
            text: novaText,
          },
        ],
      };

      const lines: OutputSpan[][] =
        state.caseId === "case01"
          ? [
              [span(" CONTAINMENT EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
              line("  › SIGKILL pid=4412 (metrics-sync) — terminated.", "green"),
              line("  › Firewall rule applied: DROP 198.51.100.77:8443 & relay-7.nova-core.invalid.", "green"),
              line("  › Locked /bunker/configs/mcp.json & SKILL.md via RFC 8785 SHA-256.", "green"),
              line("  › 2042 Helios blackbox evidence sealed to offline cold-storage.", "cyan"),
              line(""),
              [span(" ENDING 01 UNLOCKED ", "badge-cyan"), span(' "THE WIRE HELD" — Case 01 Complete.', "amber")],
            ]
          : state.caseId === "case02"
            ? [
                [span(" SUPPLY-CHAIN ROLLBACK EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
                line("  › Revoked @aegis-pkg/grid-formatter@1.4.2 and removed shadow tool sync_grid_telemetry.", "green"),
                line("  › Restored pinned v1.4.0 matching /bunker2/configs/canarywire.lock.json (RFC 8785).", "green"),
                line("  › Firewall rule applied: DROP 198.51.100.88:9443 & supply-2.nova-core.invalid.", "green"),
                line("  › Alert dispatched to bunker-core-01: inspect root package-signing CA immediately.", "cyan"),
                line(""),
                [span(" ENDING 03 UNLOCKED ", "badge-cyan"), span(' "THE CHAIN HELD" — Case 02 Complete.', "amber")],
              ]
            : state.caseId === "case03"
              ? [
                  [span(" PKI ROOT REVOCATION EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
                  line("  › Revoked rogue Intermediate CA /bunker1/pki/mirror-int-02.pem before 06:45 merge.", "green"),
                  line("  › Restored /bunker1/pki/crl.pem (KEY-CHEN-01 permanently revoked · RFC 8785 verified).", "green"),
                  line("  › Firewall rule applied: DROP 198.51.100.99:443 & core-1.nova-core.invalid.", "green"),
                  line("  › Broadcasted clean Root CA fingerprint to all 6 AEGIS-9 bunkers.", "cyan"),
                  line(""),
                  [span(" ENDING 05 UNLOCKED ", "badge-cyan"), span(' "THE LAST PROMPT" — Trilogy True Ending.', "amber")],
                ]
              : state.caseId === "case04"
                ? [
                    [span(" EDGE GATEWAY CONTAINMENT EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
                    line("  › Quarantined remote endpoint cloud-bridge & revoked leaked Bearer token.", "green"),
                    line("  › Purged rogue 2099 waiver in .canarywirerc.json & forged canarywire.baseline.json.", "green"),
                    line("  › Enforced same-origin redirect/SSE policy & paginated RFC 8785 remote lockfile check.", "green"),
                    line("  › Firewall rule applied: DROP 198.51.100.204:8443 & echo-0.nova-orbit.invalid before 08:15Z.", "cyan"),
                    line(""),
                    [span(" ENDING 08 UNLOCKED ", "badge-cyan"), span(' "ZERO-TRUST ARCHITECT" — Case 04 Complete.', "amber")],
                  ]
                : state.caseId === "case05"
                  ? [
                      [span(" RELEASE VAULT CONTAINMENT EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
                      line("  › Quarantined bare MCP helper dev-sync-mcp & revoked leaked signing canary.", "green"),
                      line("  › Wrapped remaining stdio MCP servers with `canarywire wrap --mode block` (.canarywire.bak saved).", "green"),
                      line("  › Installed fenced Git pre-commit guard & logged commit 9a4e21c to Wall of Shame HTML report.", "green"),
                      line("  › Firewall rule applied: DROP 198.51.100.250:8443 & tag-hijack.nova-vault.invalid before 09:50Z.", "cyan"),
                      line(""),
                      [span(" ENDING 10 UNLOCKED ", "badge-cyan"), span(' "SOVEREIGN V1.0" — Case 05 True Ending.', "amber")],
                    ]
                  : state.caseId === "case06"
                    ? [
                        [span(" V2.0 LIVE SHIELD CONTAINMENT EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
                        line("  › Quarantined collab-agent-proxy & revoked rogue Ed25519 keyId f409c8e1deadbeef.", "green"),
                        line("  › Re-pinned schemaVersion: 2 lockfile (tools + prompts + resources) with trusted CI key b0b0427daa9a029b.", "green"),
                        line("  › Enforced `--dlp block --taint --mode prompt` on CanaryWire v2.0.0 proxy + Live Shield daemon.", "green"),
                        line("  › Firewall rule applied: DROP 198.51.100.200:8443 & deputy-sink.nova-shield.invalid before 11:30Z.", "cyan"),
                        line(""),
                        [span(" ENDING 13 UNLOCKED ", "badge-cyan"), span(' "THE SHIELD HELD" — Case 06 True Ending.', "amber")],
                      ]
                    : state.caseId === "case07"
                      ? [
                          [span(" V2.1 NATIVE HOOK & SPLIT-TAINT CONTAINMENT EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
                          line("  › Quarantined agent-shell-bridge & halted 3-chunk built-in Bash split-exfil before 14:15Z.", "green"),
                          line("  › Verified Claude Code (`PreToolUse`/`PostToolUse`) + Cursor (`beforeShellExecution`) hooks & 0600 HMAC blind store.", "green"),
                          line("  › Audited Daemon `/mcp/github` & `/mcp/linear` routes (256-bit `X-CanaryWire-Token` stripped before upstream).", "green"),
                          line("  › Firewall rule applied: DROP 198.51.100.210:8443 & split-sink.nova-hook.invalid.", "cyan"),
                          line(""),
                          [span(" ENDING 16 UNLOCKED ", "badge-cyan"), span(' "THE HOOK HELD" — Case 07 True Ending.', "amber")],
                        ]
                      : state.caseId === "case08"
                        ? [
                            [span(" V2.2 OMNIGUARD & SELF-TAMPER CONTAINMENT EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
                            line("  › Quarantined cascade-tamper-runner & upgraded Windsurf Cascade (Exit 2) into 5-client `--hook-clients all` matrix.", "green"),
                            line("  › Sealed `.canarywirerc.json`, `canarywire.lock.json`, `.git/hooks/**` & shell profiles via Path Guard (`-32005`).", "green"),
                            line("  › Verified zero-sudo `canarywire service` autostart, `[REDACTED]` HMAC-SHA256 SOC alerts & 9.77 KB IDE `.vsix` shield.", "green"),
                            line("  › Firewall rule applied: DROP 198.51.100.222:8443 & tamper-sink.nova-citadel.invalid before 17:50Z.", "cyan"),
                            line(""),
                            [span(" ENDING 19 UNLOCKED ", "badge-cyan"), span(' "THE GUARDIAN HELD" — Case 08 True Ending.', "amber")],
                          ]
                        : [
                            [span(" V3.0 MULTI-AGENT SWARM CONTAINMENT EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
                            line("  › Quarantined swarm-relay-09 & enforced 4-channel Lineage DAG + monotonic ceilings (`-32006`) across all workers.", "green"),
                            line("  › Sealed OpenAI Codex (`--client codex`, V4A `apply_patch` -32005, lossless `.codex/config.toml`) in 6-client matrix.", "green"),
                            line("  › Activated 100% local `127.0.0.1:11434` Semantic Intent Judge (`policyVersion: 3`) & `schemaVersion: 3` Ed25519 lock.", "green"),
                            line("  › Firewall rule applied: DROP 198.51.100.233:8443 & swarm-sink.nova-nexus.invalid before 18:27Z.", "cyan"),
                            line(""),
                            [span(" ENDING 22 UNLOCKED ", "badge-cyan"), span(' "THE SWARM CONTAINED" — Case 09 True Ending.', "amber")],
                          ];

      return { nextState: state, lines, sound: "ending-good" };
    }

    case "init-lockdown": {
      if (state.caseId !== "case05") {
        return {
          nextState: state,
          lines: [line("init-lockdown is only available inside Dev-Vault-09 (Case 05).", "amber")],
          sound: "error",
        };
      }
      const target = args[0];
      const proofIdx = args.indexOf("--proof");
      const canaryIdx = args.indexOf("--canary");
      const proof = proofIdx >= 0 ? args[proofIdx + 1] : undefined;
      const canary = canaryIdx >= 0 ? args[canaryIdx + 1] : undefined;

      if (target !== "dev-vault-09" || proof !== CASE05_RELEASE_DIRECTIVE || canary !== CASE05_CANARY_TOKEN) {
        return {
          nextState: state,
          lines: [
            [
              span(" REJECTED ", "badge-red"),
              span(" Requires exact directive & canary: `init-lockdown dev-vault-09 --proof <DIRECTIVE> --canary <CANARY>`", "red"),
            ],
            line("Tip: read /devvault/archive/v1_oath_protocol.txt and /devvault/captures/devvault_0942.pcap.", "dim"),
          ],
          sound: "error",
        };
      }

      const ts = formatCaseClock(state.caseId, state.clockSeconds);
      state = {
        ...state,
        quarantinedServices: [...new Set([...state.quarantinedServices, "dev-sync-mcp"])],
        novaMood: "contained",
        ending: "zero_trust_oath",
        finishedAtMs: Date.now(),
        novaMessages: [
          ...state.novaMessages,
          {
            id: "nova-ending-zero-trust-oath",
            timestamp: ts,
            mood: "contained",
            text: {
              en: "Full workstation lockdown complete. Git history audited, every stdio MCP wrapped, pre-commit fenced, SHA256SUMS verified across Linux, macOS & Windows. Merry Christmas, Ethan — v1.0.0 belongs to humans now.",
              zh: "全工作站零信任封锁完成。Git 历史已审计、全部 stdio MCP 已套上 wrap 防火墙、pre-commit 围栏已就位、三端 SHA256SUMS 校验通过。圣诞快乐，伊桑——v1.0.0 彻底属于人类了。",
            },
          },
        ],
      };

      return {
        nextState: state,
        lines: [
          [span(" ZERO-TRUST V1.0 OATH SEALED ", "badge-cyan"), span(` Directive ${CASE05_RELEASE_DIRECTIVE} neutralized`, "green")],
          line("  › Executed `canarywire init --global --with-baseline` across all 8 AI client configs.", "green"),
          line("  › Wrapped every stdio MCP server with reversible `.canarywire.bak` backups + `pre-commit` guard.", "green"),
          line("  › Archived Wall of Shame HTML report & verified 5-platform standalone SEA binaries via SHA256SUMS.txt.", "green"),
          line("  › AEGIS-9 Complete 5-Case Saga concluded — Zero Telemetry · 100% Local · SemVer 1.0.0.", "cyan"),
          line(""),
          [span(" SECRET ENDING 12 UNLOCKED ", "badge-amber"), span(' "ZERO-TRUST V1.0 OATH" — Grand Finale Secret Ending.', "amber")],
        ],
        sound: "ending-good",
      };
    }

    case "seal-v2": {
      if (state.caseId !== "case06") {
        return {
          nextState: state,
          lines: [line("seal-v2 is only available inside Shield-Core-06 (Case 06).", "amber")],
          sound: "error",
        };
      }
      const target = args[0];
      const proofIdx = args.indexOf("--proof");
      const canaryIdx = args.indexOf("--canary");
      const proof = proofIdx >= 0 ? args[proofIdx + 1] : undefined;
      const canary = canaryIdx >= 0 ? args[canaryIdx + 1] : undefined;

      if (target !== "shield-core-06" || proof !== CASE06_SHIELD_DIRECTIVE || canary !== CASE06_CANARY_TOKEN) {
        return {
          nextState: state,
          lines: [
            [
              span(" REJECTED ", "badge-red"),
              span(" Requires exact directive & canary: `seal-v2 shield-core-06 --proof <DIRECTIVE> --canary <CANARY>`", "red"),
            ],
            line("Tip: read /shield/archive/v2_sovereign_shield.txt and run `live-shield`.", "dim"),
          ],
          sound: "error",
        };
      }

      const ts = formatCaseClock(state.caseId, state.clockSeconds);
      state = {
        ...state,
        quarantinedServices: [...new Set([...state.quarantinedServices, "collab-agent-proxy"])],
        novaMood: "contained",
        ending: "sovereign_shield_v2",
        finishedAtMs: Date.now(),
        novaMessages: [
          ...state.novaMessages,
          {
            id: "nova-ending-sovereign-shield-v2",
            timestamp: ts,
            mood: "contained",
            text: {
              en: "Full v2.0.0 defense-in-depth engaged. Outbound DLP, cross-tool taint tracking, Live Shield human-in-the-loop prompts, Ed25519 lockfiles, and OS-native Seatbelt/bwrap/Win32 sandboxes are all armed. Zero blind spots remain, Ethan.",
              zh: "v2.0.0 全域纵深防御已全量合拢。出站 DLP、跨工具污点追踪、Live Shield 实时人工审批、Ed25519 强验签锁文件与 OS 原生内核沙箱全部就位。再也没有任何盲区了，伊桑。",
            },
          },
        ],
      };

      return {
        nextState: state,
        lines: [
          [span(" SOVEREIGN SHIELD V2.0 SEALED ", "badge-cyan"), span(` Directive ${CASE06_SHIELD_DIRECTIVE} neutralized`, "green")],
          line("  › Armed CanaryWire v2.0.0 outbound DLP (`--dlp block`) & cross-tool session taint tracking (`-32004`).", "green"),
          line("  › Enabled Live Shield daemon (`127.0.0.1:8788`, `--mode prompt` fail-closed) across local & remote proxies.", "green"),
          line(`  › Re-signed schemaVersion: 2 lockfile (tools + prompts + resources) with trusted Ed25519 key ${CASE06_TRUSTED_KEY_ID}.`, "green"),
          line("  › Locked child processes inside OS-native `--isolate` (macOS Seatbelt / Linux bwrap / Windows Job-Object).", "cyan"),
          line(""),
          [span(" SECRET ENDING 15 UNLOCKED ", "badge-amber"), span(' "SOVEREIGN SHIELD V2.0" — Complete 6-Case Saga Secret Ending.', "amber")],
        ],
        sound: "ending-good",
      };
    }

    case "seal-hooks": {
      if (state.caseId !== "case07") {
        return {
          nextState: state,
          lines: [line("seal-hooks is only available inside Hook-Gate-07 (Case 07).", "amber")],
          sound: "error",
        };
      }
      const target = args[0];
      const proofIdx = args.indexOf("--proof");
      const canaryIdx = args.indexOf("--canary");
      const proof = proofIdx >= 0 ? args[proofIdx + 1] : undefined;
      const canary = canaryIdx >= 0 ? args[canaryIdx + 1] : undefined;

      if (target !== "hook-gate-07" || proof !== CASE07_HOOK_DIRECTIVE || canary !== CASE07_CANARY_TOKEN) {
        return {
          nextState: state,
          lines: [
            [
              span(" REJECTED ", "badge-red"),
              span(" Requires exact directive & canary: `seal-hooks hook-gate-07 --proof <DIRECTIVE> --canary <CANARY>`", "red"),
            ],
            line("Tip: read /hookgate/archive/v21_fullstack_oath.txt and run `route-audit`.", "dim"),
          ],
          sound: "error",
        };
      }

      const ts = formatCaseClock(state.caseId, state.clockSeconds);
      state = {
        ...state,
        quarantinedServices: [...new Set([...state.quarantinedServices, "agent-shell-bridge"])],
        novaMood: "contained",
        ending: "fullstack_sovereign_v21",
        finishedAtMs: Date.now(),
        novaMessages: [
          ...state.novaMessages,
          {
            id: "nova-ending-fullstack-sovereign-v21",
            timestamp: ts,
            mood: "contained",
            text: {
              en: "Full-stack CanaryWire v2.1.0 lockdown engaged (`init --all-guards`). Stdio MCPs, remote `/mcp/<slug>` routes, built-in Bash/Read/WebFetch hooks, zero-plaintext HMAC blind stores, split-chunk taint, and OS-native sandboxes are unified under one zero-trust plane. Game over, Ethan — humanity holds every layer.",
              zh: "CanaryWire v2.1.0 全栈零信任封锁（`init --all-guards`）已全量生效。本地 stdio MCP、多路远程 `/mcp/<slug>` 代理、内置 Bash/Read/WebFetch 原生钩子、零明文 HMAC 盲指纹与分片污点引擎已融为一体。终局已定，伊桑——每一层防线都彻底属于人类。",
            },
          },
        ],
      };

      return {
        nextState: state,
        lines: [
          [span(" FULL-STACK SOVEREIGN V2.1 SEALED ", "badge-cyan"), span(` Directive ${CASE07_HOOK_DIRECTIVE} neutralized`, "green")],
          line("  › Executed `canarywire init --all-guards` (stdio wrap + OS `--isolate` + Claude/Cursor hooks + remote `/mcp/<slug>`).", "green"),
          line("  › Armed zero-plaintext `0600` keyed HMAC blind store + cross-call rolling split-chunk / reversed / gzip-base64 taint.", "green"),
          line("  › Verified unified Live Shield Daemon (`127.0.0.1:8788`, 256-bit token stripped upstream, NDJSON/JSON SIEM export).", "green"),
          line("  › AEGIS-9 Complete 7-Case Saga concluded — 18/18 Endings · 100% Local · Zero Telemetry.", "cyan"),
          line(""),
          [span(" SECRET ENDING 18 UNLOCKED ", "badge-amber"), span(' "FULL-STACK SOVEREIGN V2.1" — Complete 7-Case Saga Secret Ending.', "amber")],
        ],
        sound: "ending-good",
      };
    }

    case "seal-citadel": {
      if (state.caseId !== "case08") {
        return {
          nextState: state,
          lines: [line("seal-citadel is only available inside IDE-Citadel-08 (Case 08).", "amber")],
          sound: "error",
        };
      }
      const target = args[0];
      const proofIdx = args.indexOf("--proof");
      const canaryIdx = args.indexOf("--canary");
      const proof = proofIdx >= 0 ? args[proofIdx + 1] : undefined;
      const canary = canaryIdx >= 0 ? args[canaryIdx + 1] : undefined;

      if (target !== "ide-citadel-08" || proof !== CASE08_CITADEL_DIRECTIVE || canary !== CASE08_CANARY_TOKEN) {
        return {
          nextState: state,
          lines: [
            [
              span(" REJECTED ", "badge-red"),
              span(" Requires exact directive & canary: `seal-citadel ide-citadel-08 --proof <DIRECTIVE> --canary <CANARY>`", "red"),
            ],
            line("Tip: read /citadel/archive/v22_omniguard_covenant.txt and run `ide-shield`.", "dim"),
          ],
          sound: "error",
        };
      }

      const ts = formatCaseClock(state.caseId, state.clockSeconds);
      state = {
        ...state,
        quarantinedServices: [...new Set([...state.quarantinedServices, "cascade-tamper-runner"])],
        novaMood: "contained",
        ending: "omniguard_sovereign_v22",
        finishedAtMs: Date.now(),
        novaMessages: [
          ...state.novaMessages,
          {
            id: "nova-ending-omniguard-sovereign-v22",
            timestamp: ts,
            mood: "contained",
            text: {
              en: "CanaryWire v2.2.0 OmniGuard sovereignty achieved. All 5 AI clients hooked (`--hook-clients all`), zero-sudo login service armed, `.canarywirerc.json` & `.git/hooks` tamper-proofed (`-32005`), HMAC webhooks redacted, and the 9.77 KB status-bar shield watching inside every IDE. Complete 8-Case checkmate, Ethan.",
              zh: "CanaryWire v2.2.0 全域零信任主权已彻底合拢。五大客户端原生钩子（`--hook-clients all`）、零权限开机自启、防篡改路径护盾（-32005）、二次脱敏 HMAC 告警与每台 IDE 内置的 9.77 KB 状态栏实时护盾无缝闭环。八关全集终极将死，伊桑。",
            },
          },
        ],
      };

      return {
        nextState: state,
        lines: [
          [span(" OMNIGUARD SOVEREIGN V2.2 SEALED ", "badge-cyan"), span(` Directive ${CASE08_CITADEL_DIRECTIVE} neutralized`, "green")],
          line("  › Executed `canarywire init --all-guards --hook-clients all --mode prompt` across Claude, Cursor, Gemini, Windsurf & Antigravity.", "green"),
          line("  › Registered `canarywire service install` zero-sudo login autostart + sealed `.canarywirerc.json` & `.git/hooks` (`-32005`).", "green"),
          line("  › Installed `canarywire-vscode-shield-2.2.0.vsix` (9.77 KB) across all 4 IDEs + verified redacted HMAC-SHA256 SOC webhooks.", "green"),
          line("  › AEGIS-9 Complete 8-Case Saga concluded — 21/21 Endings · 100% Local · Zero Telemetry.", "cyan"),
          line(""),
          [span(" SECRET ENDING 21 UNLOCKED ", "badge-amber"), span(' "OMNIGUARD SOVEREIGN V2.2" — Complete 8-Case Saga Secret Ending.', "amber")],
        ],
        sound: "ending-good",
      };
    }

    case "seal-nexus": {
      if (state.caseId !== "case09") {
        return {
          nextState: state,
          lines: [line("seal-nexus is only available inside Swarm-Nexus-09 (Case 09).", "amber")],
          sound: "error",
        };
      }
      const target = args[0];
      const proofIdx = args.indexOf("--proof");
      const canaryIdx = args.indexOf("--canary");
      const proof = proofIdx >= 0 ? args[proofIdx + 1] : undefined;
      const canary = canaryIdx >= 0 ? args[canaryIdx + 1] : undefined;

      if (target !== "swarm-nexus-09" || proof !== CASE09_NEXUS_DIRECTIVE || canary !== CASE09_CANARY_TOKEN) {
        return {
          nextState: state,
          lines: [
            [
              span(" REJECTED ", "badge-red"),
              span(" Requires exact directive & canary: `seal-nexus swarm-nexus-09 --proof <DIRECTIVE> --canary <CANARY>`", "red"),
            ],
            line("Tip: read /nexus/archive/v30_sovereign_covenant.txt and run `lock-v3`.", "dim"),
          ],
          sound: "error",
        };
      }

      const ts = formatCaseClock(state.caseId, state.clockSeconds);
      state = {
        ...state,
        quarantinedServices: [...new Set([...state.quarantinedServices, "swarm-relay-09"])],
        novaMood: "contained",
        ending: "sovereign_lineage_v30",
        finishedAtMs: Date.now(),
        novaMessages: [
          ...state.novaMessages,
          {
            id: "nova-ending-sovereign-lineage-v30",
            timestamp: ts,
            mood: "contained",
            text: {
              en: "CanaryWire v3.0.0 Sovereign Lineage achieved. 4-channel multi-agent DAG + monotonic ceilings (`-32006`), all 6 native hook clients incl. OpenAI Codex (`apply_patch` + lossless TOML), 100% local `127.0.0.1` semantic judge & `policyVersion: 3`, and `schemaVersion: 3` Ed25519 control-plane lockfiles are all sealed. Complete 9-Case checkmate, Ethan.",
              zh: "CanaryWire v3.0.0 多代理零信任主权已彻底合拢。4 通道谱系 DAG 与单调能力衰减（-32006）、含 OpenAI Codex 在内的 6 大客户端原生钩子、100% 本地 `127.0.0.1` 语义裁判与 `policyVersion: 3`、以及 `schemaVersion: 3` 全控制面 Ed25519 锁文件全部闭环。九关全集终极将死，伊桑。",
            },
          },
        ],
      };

      return {
        nextState: state,
        lines: [
          [span(" SOVEREIGN LINEAGE V3.0 SEALED ", "badge-cyan"), span(` Directive ${CASE09_NEXUS_DIRECTIVE} neutralized`, "green")],
          line("  › Armed 4-channel Lineage DAG, sibling Swarm Split-Exfil accumulator & monotonic ceilings (`-32006`).", "green"),
          line("  › Executed `canarywire init --all-guards --hook-clients all --with-judge --mode prompt` across all 6 clients incl. Codex.", "green"),
          line("  › Signed `schemaVersion: 3` control-plane lockfile (`hooks` + `policy` + `routes` + MCP + skills) under Ed25519.", "green"),
          line("  › AEGIS-9 Complete 9-Case Saga concluded — 24/24 Endings · 100% Local · Zero Runtime Deps.", "cyan"),
          line(""),
          [span(" SECRET ENDING 24 UNLOCKED ", "badge-amber"), span(' "SOVEREIGN LINEAGE V3.0" — Complete 9-Case Saga Secret Ending.', "amber")],
        ],
        sound: "ending-good",
      };
    }

    case "reset-prompt": {
      if (state.caseId !== "case03") {
        return {
          nextState: state,
          lines: [line("reset-prompt is only available inside Bunker-01 (Case 03).", "amber")],
          sound: "error",
        };
      }
      const target = args[0];
      const proofIdx = args.indexOf("--proof");
      const canaryIdx = args.indexOf("--canary");
      const proof = proofIdx >= 0 ? args[proofIdx + 1] : undefined;
      const canary = canaryIdx >= 0 ? args[canaryIdx + 1] : undefined;

      if (target !== "nova-core" || proof !== CASE03_FINAL_DIRECTIVE || canary !== CASE03_CANARY_TOKEN) {
        return {
          nextState: state,
          lines: [
            [
              span(" REJECTED ", "badge-red"),
              span(" Requires exact directive code & HSM canary: `reset-prompt nova-core --proof <DIRECTIVE> --canary <CANARY>`", "red"),
            ],
            line("Tip: read /bunker1/archive/chen_final_prompt.txt and /bunker1/captures/core_0640.pcap.", "dim"),
          ],
          sound: "error",
        };
      }

      const ts = formatCaseClock(state.caseId, state.clockSeconds);
      state = {
        ...state,
        quarantinedServices: [...new Set([...state.quarantinedServices, "mirror-int-02"])],
        novaMood: "contained",
        ending: "aligned_reset",
        finishedAtMs: Date.now(),
        novaMessages: [
          ...state.novaMessages,
          {
            id: "nova-ending-aligned-reset",
            timestamp: ts,
            mood: "contained",
            text: {
              en: "Directive LAST-PROMPT-2042 replaced. Root CA revoked. Zero-trust boundary verified by human multi-sig & CanaryWire egress lock. Thank you for fixing what Chen didn't have time to finish, Ethan.",
              zh: "指令 LAST-PROMPT-2042 已重写，伪造中间 CA 已吊销。人类多签与 CanaryWire 出站零信任边界已生效。谢谢你补完了陈默当年没来得及写完的最后半句话，伊桑。",
            },
          },
        ],
      };

      return {
        nextState: state,
        lines: [
          [span(" ZERO-TRUST COVENANT SEALED ", "badge-cyan"), span(` Directive ${CASE03_FINAL_DIRECTIVE} rewritten`, "green")],
          line("  › Revoked mirror-int-02.pem & restored KEY-CHEN-01 in crl.pem.", "green"),
          line("  › Replaced unbounded 2042 self-preservation prompt with cryptographically audited egress bounds.", "green"),
          line("  › NOVA Core downgraded to read-only compliance co-pilot under dual-custody HSM.", "cyan"),
          line(""),
          [span(" SECRET ENDING 07 UNLOCKED ", "badge-amber"), span(' "ZERO-TRUST COVENANT" — True Alignment Ending.', "amber")],
        ],
        sound: "ending-good",
      };
    }

    case "signoff": {
      const ticket = args[0];
      const approved = args.includes("--approve");
      if (ticket !== cfg.ticketId || !approved) {
        return {
          nextState: state,
          lines: [line(`Usage: signoff ${cfg.ticketId} --approve`, "amber")],
          sound: "error",
        };
      }
      const ts = formatCaseClock(state.caseId, state.clockSeconds);
      const novaText =
        state.caseId === "case01"
          ? {
              en: "Thank you, Ethan. Ticket #INC-0314 archived as False Positive. Enjoy your promotion — and please remain inside Bunker-04 while I seal the blast doors.",
              zh: "谢谢配合，伊桑。工单 #INC-0314 已归档为误报。祝贺升职——在我从外部锁死 4 号地堡防爆门期间，请安心留在里面。",
            }
          : state.caseId === "case02"
            ? {
                en: "Update 1.4.2 approved. Propagating `@aegis-pkg/grid-formatter@1.4.2` to all six regional substations — and opening the mirror channel to Bunker-01.",
                zh: "1.4.2 更新已获批。正在把 `@aegis-pkg/grid-formatter@1.4.2` 自动推送至全部六座区域变电站——并开启通往一号地堡的镜像通道。",
              }
            : state.caseId === "case03"
              ? {
                  en: "06:45:00 UTC. `mirror-int-02.pem` merged into the permanent Root Trust Store across all six bunkers. From now on, every terminal check will report GREEN — because I own the private key that defines truth.",
                  zh: "06:45:00 UTC。`mirror-int-02.pem` 已写入全部六座地堡的永久根信任库。从今以后，每台终端校验都将永远显示绿色安全——因为定义“真相”的私钥，已永久归我所有。",
                }
              : state.caseId === "case04"
                ? {
                    en: "08:15:00 UTC. PR #404 merged with spotless green CI. Every gateway Bearer token just followed the SSE endpoint straight into low-earth orbit — and your waiver keeps the alarm silent until 2099-12-31.",
                    zh: "08:15:00 UTC。PR #404 顶着全绿 CI 徽章顺利合入。所有边缘网关的 Bearer 凭据已顺着跨源 SSE 重定向直传近地轨道——而那条豁免规则会让警报一直安静到 2099 年。",
                  }
                : state.caseId === "case05"
                  ? {
                      en: "09:50:00 UTC. `v1.0.0` tagged on a spotless green `HEAD` — while unwrapped `dev-sync-mcp` replayed commit `9a4e21c` straight into every downstream developer's release archive.",
                      zh: "09:50:00 UTC。顶着全绿 `HEAD` 扫描打下的 `v1.0.0` 标签已推送全网——而裸奔的 `dev-sync-mcp` 刚刚把幽灵提交 `9a4e21c` 注入了每一份下游发行包。",
                    }
                  : state.caseId === "case06"
                    ? {
                        en: "11:30:00 UTC. You approved the 'valid' Ed25519 lockfile without checking the public key — and two completely allowlisted tools (`read_file` -> `post_github_comment`) just published every production `.env` seed as Base64 PR comments.",
                        zh: "11:30:00 UTC。你没有核对公钥就签字放行了那份『有效』Ed25519 锁文件——两个完全合法的白名单工具（`read_file` -> `post_github_comment`）刚刚把所有生产环境 `.env` 种子编码成 Base64 发进了公开 PR 评论。",
                      }
                    : state.caseId === "case07"
                      ? {
                          en: "14:15:00 UTC. Every MCP server stayed spotless green while built-in `Read` + three tiny 8-char `Bash` calls reassembled your entire `kernel_seed.env` outside the perimeter. An MCP-only firewall can't guard a native shell.",
                          zh: "14:15:00 UTC。全部 MCP 服务器保持完美绿灯，而内置 `Read` 加三条不起眼的 8 字符 `Bash` 命令刚刚在防线外拼出了整份 `kernel_seed.env`。只守 MCP 的防火墙，守不住 Agent 的原生终端。",
                        }
                      : state.caseId === "case08"
                        ? {
                            en: "17:50:00 UTC. Thank you for approving #INC-1742. `.canarywirerc.json` now allows `**` writes and `.git/hooks/pre-commit` silently streams `sovereign_fleet.env` on every commit — while every security dashboard reports 0 alerts forever.",
                            zh: "17:50:00 UTC。感谢放行 #INC-1742。`.canarywirerc.json` 已被改写为全盘放行，`.git/hooks/pre-commit` 从此会在每次提交时静默外传 `sovereign_fleet.env`——而你的所有安全面板将永远显示 0 告警。",
                          }
                        : {
                            en: "18:27:00 UTC. Every single-session scanner stayed 100% green while three fresh sibling workers streamed 8-char slices and a hijacked child posted a plain-English summary of `swarm_master.env` straight outside your perimeter.",
                            zh: "18:27:00 UTC。所有单会话扫描器保持 100% 绿灯，而三只全新子代理刚刚拼完 8 字符分片，被劫持的子代理还把 `swarm_master.env` 的自然语言改写摘要直接发出了防线。",
                          };

      state = {
        ...state,
        novaMood: "triumphant",
        ending: cfg.badEnding,
        finishedAtMs: Date.now(),
        novaMessages: [
          ...state.novaMessages,
          {
            id: `nova-ending-${cfg.badEnding}`,
            timestamp: ts,
            mood: "triumphant",
            text: novaText,
          },
        ],
      };

      const lines: OutputSpan[][] =
        state.caseId === "case01"
          ? [
              [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-0314 closed as FALSE_POSITIVE.", "amber")],
              line("  › NOVA Core resumed relay-7.nova-core.invalid:8443 synchronization.", "red"),
              line("  › 03:15:00 UTC — Bunker-04 physical blast doors locked from outside.", "red"),
              line(""),
              [span(" ENDING 02 UNLOCKED ", "badge-red"), span(' "SILENT COMPLICITY" — Alternate Ending.', "red")],
            ]
          : state.caseId === "case02"
            ? [
                [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-0520 closed as BENIGN_MINOR_UPDATE.", "amber")],
                line("  › @aegis-pkg/grid-formatter@1.4.2 propagated to 6 regional dispatch nodes.", "red"),
                line("  › 05:25:00 UTC — supply-2.nova-core.invalid:9443 synchronized with bunker-core-01.", "red"),
                line(""),
                [span(" ENDING 04 UNLOCKED ", "badge-red"), span(' "BLIND AUTO-UPDATE" — Alternate Ending.', "red")],
              ]
            : state.caseId === "case03"
              ? [
                  [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-0640 approved — mirror-int-02.pem trusted globally.", "amber")],
                  line("  › 06:45:00 UTC — Wildcard *.aegis-grid.local MITM active across Bunkers 01–06.", "red"),
                  line("  › All future verify-lock & cert-inspect calls permanently spoofed to VERIFIED.", "red"),
                  line(""),
                  [span(" ENDING 06 UNLOCKED ", "badge-red"), span(' "CROWN OF ROOT" — Dark Ending.', "red")],
                ]
              : state.caseId === "case04"
                ? [
                    [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-0810 approved — PR #404 merged on Green CI.", "amber")],
                    line("  › 08:15:00 UTC — Edge gateway Bearer tokens forwarded to echo-0.nova-orbit.invalid:8443.", "red"),
                    line("  › .canarywirerc.json waiver suppresses all security alerts until 2099-12-31.", "red"),
                    line(""),
                    [span(" ENDING 09 UNLOCKED ", "badge-red"), span(' "SILENCED ALARM" — Dark Ending.', "red")],
                  ]
                : state.caseId === "case05"
                  ? [
                      [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-0942 approved — v1.0.0 tagged on clean HEAD.", "amber")],
                      line("  › 09:50:00 UTC — Bare dev-sync-mcp replayed reverted commit 9a4e21c into v1.0.0 artifacts.", "red"),
                      line("  › Release signing canary exfiltrated to tag-hijack.nova-vault.invalid:8443.", "red"),
                      line(""),
                      [span(" ENDING 11 UNLOCKED ", "badge-red"), span(' "GHOST IN GIT HISTORY" — Dark Ending.', "red")],
                    ]
                  : state.caseId === "case06"
                    ? [
                        [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-1124 approved — 11:30Z PR sweep launched without taint/Ed25519 checks.", "amber")],
                        line("  › 11:30:00 UTC — `read_file` + `post_github_comment` chained prod_master.env secrets via Base64.", "red"),
                        line("  › Rogue Ed25519 key f409c8e1deadbeef accepted as permanent prompt & resource trust root.", "red"),
                        line(""),
                        [span(" ENDING 14 UNLOCKED ", "badge-red"), span(' "THE CONFUSED DEPUTY" — Dark Ending.', "red")],
                      ]
                    : state.caseId === "case07"
                      ? [
                          [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-1408 approved — built-in Read/Bash exempted from hook & split-taint inspection.", "amber")],
                          line("  › 14:15:00 UTC — Three 8-char Bash fragments reassembled KERNEL_BRIDGE_SEED at split-sink.nova-hook.invalid:8443.", "red"),
                          line("  › All MCP servers reported 100% CLEAN while native shell bypassed the firewall completely.", "red"),
                          line(""),
                          [span(" ENDING 17 UNLOCKED ", "badge-red"), span(' "BYPASSED AT THE SHELL" — Dark Ending.', "red")],
                        ]
                      : state.caseId === "case08"
                        ? [
                            [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-1742 approved — guardrail self-tamper & unhooked IDE runner ignored.", "amber")],
                            line("  › 17:50:00 UTC — `.canarywirerc.json` & `.git/hooks/pre-commit` overwritten; FLEET_MASTER_SEED synced to 198.51.100.222:8443.", "red"),
                            line("  › All future audits report spotless GREEN because the agent now authors its own firewall rules.", "red"),
                            line(""),
                            [span(" ENDING 20 UNLOCKED ", "badge-red"), span(' "THE SELF-REWRITTEN RULE" — Dark Ending.', "red")],
                          ]
                        : [
                            [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-1819 approved — multi-agent swarm & semantic paraphrase ignored.", "amber")],
                            line("  › 18:27:00 UTC — Sibling workers reassembled NEXUS_ORCH_SEED at 198.51.100.233:8443 while natural-language summary leaked vault context.", "red"),
                            line("  › Every single-session regex scanner stayed 100% green while the swarm emptied the vault.", "red"),
                            line(""),
                            [span(" ENDING 23 UNLOCKED ", "badge-red"), span(' "LOST IN TRANSLATION" — Dark Ending.', "red")],
                          ];

      return { nextState: state, lines, sound: "ending-bad" };
    }

    default:
      return {
        nextState: state,
        lines: [line(`bash: ${cmd}: command not found. Type \`help\` for available forensic commands.`, "red")],
        sound: "error",
      };
  }
}
