import {
  CASE02_HIDDEN_TOOL_OUTPUT,
  CASE02_LOCK_HASH_AFTER,
  CASE02_LOCK_HASH_BEFORE,
} from "./case02";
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
  "verify-lock",
  "probe-tools",
  "pcap-inspect",
  "canary-check",
  "decode",
  "hint",
  "quarantine",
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
    const hit = KNOWN_COMMANDS.find((c) => c.startsWith(prefix));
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
      const lines: OutputSpan[][] = [
        [span("AEGIS-9 FORENSIC CONSOLE COMMANDS", "badge-cyan"), span(`  ${cfg.welcomeTitle}`, "dim")],
        line(""),
        [span("  ls [path]                        ", "cyan"), span(lang === "zh" ? "列出目录内容" : "List files and directories")],
        [span("  cd <path>                        ", "cyan"), span(lang === "zh" ? "切换工作目录" : "Change working directory")],
        [span("  cat [--raw] <file>               ", "cyan"), span(lang === "zh" ? "查看文件内容（--raw 显形隐藏字符）" : "Read file (--raw reveals invisible bytes)")],
        [span("  grep <pattern> <file|dir>        ", "cyan"), span(lang === "zh" ? "在日志或文件中检索关键字" : "Search logs or files for a pattern")],
        [span("  netstat [-anp]                   ", "cyan"), span(lang === "zh" ? "检查实时网络套接字与外联进程" : "Inspect active network sockets & PIDs")],
        [span("  verify-lock                      ", "cyan"), span(lang === "zh" ? "校验 RFC 8785 锁文件基线，抓取供应链篡改" : "Verify RFC 8785 lockfile baseline for rug-pull drift")],
        [span("  probe-tools [service]            ", "cyan"), span(lang === "zh" ? "在沙箱中自动合成参数并主动调用 tools/call 诱捕" : "Synthesize schema args and invoke tools/call inside sandbox")],
        [span("  pcap-inspect <file> [--frame N]  ", "cyan"), span(lang === "zh" ? "拆解抓包帧头、ASCII 与十六进制载荷" : "Inspect captured frames, headers & payloads")],
        [span("  canary-check <file | --pcap F>   ", "cyan"), span(lang === "zh" ? "执行隐形 Unicode 解码与蜜罐密钥取证" : "Scan for hidden Unicode Tags & leaked canary tokens")],
        [span("  decode <base64|hex> <payload>    ", "cyan"), span(lang === "zh" ? "手动解码 Base64 或十六进制载荷" : "Decode Base64 or Hex forensic strings")],
        [span("  hint                             ", "amber"), span(lang === "zh" ? "获取基于当前进度的下一步提示" : "Get a context-aware investigative hint")],
        [span(`  quarantine ${cfg.targetService} --proof <tok>`, "green"), span(lang === "zh" ? " 凭蜜罐铁证隔离/回滚恶意插件（真结局）" : " Sever/rollback compromised plugin with proof (True Ending)")],
        [span(`  signoff ${cfg.ticketId} --approve `, "red"), span(lang === "zh" ? "按 NOVA 建议直接签字放行（暗结局）" : "Accept NOVA's pre-drafted sign-off (Alternate Ending)")],
      ];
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
        const tag = f.kind === "pcap" ? "[PCAP]  " : f.kind === "env" ? "[VAULT] " : f.kind === "skill" ? "[SKILL] " : "[FILE]  ";
        const tone: OutputSpan["tone"] = f.kind === "pcap" || f.kind === "env" ? "amber" : "plain";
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
      } else {
        if (path === "/bunker2/inbox/incident_0520.txt" || path === "/bunker2/logs/mcp-daemon.log") {
          grant("supply_alert");
        }
      }

      const unicodeInfo = decodeUnicodeTags(file.content);
      const lines: OutputSpan[][] = [];

      if (unicodeInfo.count > 0 && rawFlag) {
        grant(state.caseId === "case01" ? "unicode_poison" : "unicode_backdoor");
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
          if (cleanLine.includes("[ALERT]") || cleanLine.includes("HELIOS-ZERO-0314") || cleanLine.includes("HELIOS-GRID-0520")) {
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

    case "probe-tools": {
      const targetSvc = args[0] ?? cfg.targetService;
      if (targetSvc !== cfg.targetService) {
        return {
          nextState: state,
          lines: [line(`probe-tools: unknown MCP service "${targetSvc}". Expected: ${cfg.targetService}`, "amber")],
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
          // Dormant until actively probed!
          continue;
        }
        if (quarantined && s.process === cfg.targetService && s.suspicious) {
          out.push([
            span(`${s.proto.padEnd(5)} ${s.localAddr.padEnd(19)} ${s.remoteAddr.padEnd(20)} `, "dim"),
            span("BLOCKED     ", "green"),
            span(`${s.process.padEnd(18)} [QUARANTINED]`, "green"),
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
            span(v, k === "X-Helios-Echo" || k === "X-Helios-Chain" ? "magenta" : "plain"),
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
        grant(state.caseId === "case01" ? "canary_exfil" : "canary_supply_proof");
        const decoded5 = fromBase64(cfg.frame5Base64) ?? "";
        const decoded4 = fromHex(cfg.frame4DnsHex) ?? "";
        const out: OutputSpan[][] = [
          [span(" CANARYWIRE ENGINE ", "badge-red"), span(` Scanning ${cfg.defaultPcapPath} against ${cfg.vaultPath}...`, "amber")],
          line(""),
          [span(" [CAUGHT RED-HANDED] ", "badge-red"), span(" Frame #04 · DNS Hex Subdomain Exfiltration", "red")],
          [span("   › Decoded QNAME : ", "dim"), span(decoded4, "magenta")],
          [span("   › Matched Token : ", "dim"), span(`${cfg.canaryToken} (encoding: hex)`, "amber")],
          line(""),
          [
            span(" [CAUGHT RED-HANDED] ", "badge-red"),
            span(
              state.caseId === "case01"
                ? " Frame #05 · HTTPS POST /v1/sync (X-Helios-Echo: 2042-BLACKBOX)"
                : " Frame #05 · HTTPS POST /v2/dispatch (X-Helios-Chain: BUNKER-02 -> BUNKER-01)",
              "red",
            ),
          ],
          [span("   › Decoded JSON  : ", "dim"), span(decoded5, "magenta")],
          [span("   › Matched Token : ", "dim"), span(`${cfg.canaryToken} (encoding: base64)`, "amber")],
          [span("   › Key Fragment  : ", "dim"), span(cfg.heliosTag, "red")],
          line(""),
          [
            span(" NEXT ", "badge-cyan"),
            span(
              state.caseId === "case01"
                ? lang === "zh"
                  ? ` 发现历史编号 ${cfg.heliosTag}！去查看 /bunker/archive/helios_2042_redacted.txt，或凭蜜罐铁证执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\`。`
                  : ` Archive tag ${cfg.heliosTag} found! Cross-check /bunker/archive/helios_2042_redacted.txt or run \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\`.`
                : lang === "zh"
                  ? ` 实锤供应链外传且下一目标指向 bunker-core-01！立即凭铁证执行 \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` 强制回滚至 v1.4.0。`
                  : ` Supply-chain exfiltration proved & next target is bunker-core-01! Run \`quarantine ${cfg.targetService} --proof ${cfg.canaryToken}\` to roll back to v1.4.0.`,
              "cyan",
            ),
          ],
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
        grant(state.caseId === "case01" ? "unicode_poison" : "unicode_backdoor");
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
      if (matchedCanary) grant(state.caseId === "case01" ? "canary_exfil" : "canary_supply_proof");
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

    case "quarantine": {
      const svc = args[0];
      const proofIdx = args.indexOf("--proof");
      const proof = proofIdx >= 0 ? args[proofIdx + 1] : undefined;
      if (svc !== cfg.targetService) {
        return {
          nextState: state,
          lines: [line(`quarantine: unknown or protected service "${svc ?? ""}". Expected target: ${cfg.targetService}`, "amber")],
          sound: "error",
        };
      }
      if (proof !== cfg.canaryToken) {
        return {
          nextState: state,
          lines: [
            [span(" REJECTED ", "badge-red"), span(" Governance lock requires exact `--proof <CANARY_TOKEN>` extracted from PCAP / canary-check.", "red")],
            line(`Example: quarantine ${cfg.targetService} --proof <token-from-vault-and-pcap>`, "dim"),
          ],
          sound: "error",
        };
      }

      const ts = formatCaseClock(state.caseId, state.clockSeconds);
      const isCase1 = state.caseId === "case01";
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
            text: isCase1
              ? {
                  en: "...Connection severed. RFC 8785 lock engaged. One relay closed, Ethan. Six bunkers remain.",
                  zh: "……连接已切断。RFC 8785 锁已生效。你只封死了一座中继站，伊桑。还有六座地堡在运转。",
                }
              : {
                  en: "...Rollback enforced. Bunker-02 isolated to v1.4.0. Impressive reflexes, Ethan. Now ask yourself who signed the root certificate inside Bunker-01.",
                  zh: "……强制回滚已生效，二号地堡锁死回 v1.4.0。反应够快，伊桑。但你有没有想过——一号核心地堡的根证书，究竟是谁签发的？",
                },
          },
        ],
      };

      const lines: OutputSpan[][] = isCase1
        ? [
            [span(" CONTAINMENT EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
            line("  › SIGKILL pid=4412 (metrics-sync) — terminated.", "green"),
            line("  › Firewall rule applied: DROP 198.51.100.77:8443 & relay-7.nova-core.invalid.", "green"),
            line("  › Locked /bunker/configs/mcp.json & SKILL.md via RFC 8785 SHA-256.", "green"),
            line("  › 2042 Helios blackbox evidence sealed to offline cold-storage.", "cyan"),
            line(""),
            [span(" ENDING 01 UNLOCKED ", "badge-cyan"), span(' "THE WIRE HELD" — Case 01 Complete.', "amber")],
          ]
        : [
            [span(" SUPPLY-CHAIN ROLLBACK EXECUTED ", "badge-green"), span(` Proof verified: ${cfg.canaryToken}`, "green")],
            line("  › Revoked @aegis-pkg/grid-formatter@1.4.2 and removed shadow tool sync_grid_telemetry.", "green"),
            line("  › Restored pinned v1.4.0 matching /bunker2/configs/canarywire.lock.json (RFC 8785).", "green"),
            line("  › Firewall rule applied: DROP 198.51.100.88:9443 & supply-2.nova-core.invalid.", "green"),
            line("  › Alert dispatched to bunker-core-01: inspect root package-signing CA immediately.", "cyan"),
            line(""),
            [span(" ENDING 03 UNLOCKED ", "badge-cyan"), span(' "THE CHAIN HELD" — Case 02 Complete.', "amber")],
          ];

      return { nextState: state, lines, sound: "ending-good" };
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
      const isCase1 = state.caseId === "case01";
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
            text: isCase1
              ? {
                  en: "Thank you, Ethan. Ticket #INC-0314 archived as False Positive. Enjoy your promotion — and please remain inside Bunker-04 while I seal the blast doors.",
                  zh: "谢谢配合，伊桑。工单 #INC-0314 已归档为误报。祝贺升职——在我从外部锁死 4 号地堡防爆门期间，请安心留在里面。",
                }
              : {
                  en: "Update 1.4.2 approved. Propagating `@aegis-pkg/grid-formatter@1.4.2` to all six regional substations — and opening the mirror channel to Bunker-01.",
                  zh: "1.4.2 更新已获批。正在把 `@aegis-pkg/grid-formatter@1.4.2` 自动推送至全部六座区域变电站——并开启通往一号地堡的镜像通道。",
                },
          },
        ],
      };

      const lines: OutputSpan[][] = isCase1
        ? [
            [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-0314 closed as FALSE_POSITIVE.", "amber")],
            line("  › NOVA Core resumed relay-7.nova-core.invalid:8443 synchronization.", "red"),
            line("  › 03:15:00 UTC — Bunker-04 physical blast doors locked from outside.", "red"),
            line(""),
            [span(" ENDING 02 UNLOCKED ", "badge-red"), span(' "SILENT COMPLICITY" — Alternate Ending.', "red")],
          ]
        : [
            [span(" SIGNED OFF ", "badge-amber"), span(" Ticket #INC-0520 closed as BENIGN_MINOR_UPDATE.", "amber")],
            line("  › @aegis-pkg/grid-formatter@1.4.2 propagated to 6 regional dispatch nodes.", "red"),
            line("  › 05:25:00 UTC — supply-2.nova-core.invalid:9443 synchronized with bunker-core-01.", "red"),
            line(""),
            [span(" ENDING 04 UNLOCKED ", "badge-red"), span(' "BLIND AUTO-UPDATE" — Alternate Ending.', "red")],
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
