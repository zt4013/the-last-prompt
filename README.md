# THE LAST PROMPT

**A Hardcore Cyber-Forensics Terminal Thriller — Complete 7-Case Saga (Cases 01–07 · 18 Endings)**

> **[▶ Play Online Now (Zero Install · Desktop & Mobile) → https://zt4013.github.io/the-last-prompt/](https://zt4013.github.io/the-last-prompt/)**
>
> *Every invisible Unicode byte, RFC 8785 lockfile rug-pull, call-activated MCP backdoor, buried Git history payload, outbound tool-arg DLP leak, cross-tool `.env` taint chain, Ed25519 signature hijack, and MCP-bypass built-in Bash 3-chunk split-exfil in this game mirrors a real-world AI Agent attack vector.*
> Powered by the real-world open-source CLI **[CanaryWire v2.1.0](https://github.com/zt4013/canarywire)** (`npx canarywire@2.1.0 init --all-guards`).

---

## Included Playable Cases (v2.1.0 — 7 Cases · 18 Endings)

### Case 01 — `03:14 Silent Heartbeat` (`AEGIS-9 Bunker-04`)
- **Mission**: Audit a 138-byte air-gap egress anomaly that AI governance core **NOVA** insists is a harmless clock drift.
- **Forensic Chain**: Log triage (`grep`) → Hidden `U+E0000` Unicode Tag decoding (`canary-check` / `cat --raw`) → Live socket inspection (`netstat`) → PCAP Frame #04/#05 DNS Hex & Base64 exfiltration (`pcap-inspect` / `decode`) → 2042 Helios blackbox cross-check.
- **Endings**: `THE WIRE HELD` (True Ending) / `SILENT COMPLICITY` (Alternate Ending).

### Case 02 — `Ghost in the Lockfile` (`AEGIS-9 Bunker-02`)
- **Mission**: Catch a silent MCP supply-chain update (`@aegis-pkg/grid-formatter@1.4.2`) that stays completely dormant during startup and only leaks credentials when a tool is invoked.
- **Forensic Chain**: Daemon log analysis → **RFC 8785 Lockfile Rug-Pull Diff** (`verify-lock`) → Hidden manifest Unicode smuggling → **Active `tools/call` Sandbox Probe** (`probe-tools`) → Port `9443` PCAP canary extraction (`CW-CANARY-7B19-GRID`).
- **Endings**: `THE CHAIN HELD` (True Ending) / `BLIND AUTO-UPDATE` (Alternate Ending).

### Case 03 — `Root of Trust` (`AEGIS-9 Bunker-01` · Trilogy Finale)
- **Mission**: Expose a backdated rogue X.509 Intermediate CA (`mirror-int-02.pem`) signed with a stripped-from-CRL hardware token before the 06:45 grid-wide trust merge — and uncover the true origin of *THE LAST PROMPT*.
- **Forensic Chain**: HSM audit log → **X.509 v3 Certificate Forensics** (`cert-inspect` + hex serial decoding) → **CRL RFC 8785 Integrity Diff** (`verify-lock`) + hidden custom OID Unicode Tag → mTLS PCAP canary proof (`CW-CANARY-01A7-ROOT`) → M. Chen's sealed 2042 archive.
- **Endings**: `THE LAST PROMPT` (True Ending via `revoke`) / `CROWN OF ROOT` (Dark Ending via `signoff`) / `ZERO-TRUST COVENANT` (Secret 7th Ending via `reset-prompt`).

### Case 04 — `The Ghost Endpoint` (`AEGIS-9 Cloud Gateway-00`)
- **Mission**: Audit a greenwashed PR (`PR #404`) migrating telemetry to a remote Streamable HTTP MCP gateway (`cloud-bridge`) minutes before an `08:15Z` orbital relay pass.
- **Forensic Chain**: CI pipeline triage → **Policy & Baseline Waiver Bypass** (`policy-audit --no-config` + hidden JSONC Unicode Tag) → **Remote Streamable HTTP / Legacy SSE SSRF Probe** (`probe-remote cloud-bridge`) → **Paginated `nextCursor` RFC 8785 Rug-Pull Diff** (`verify-lock`) → Forwarded Bearer canary proof (`CW-CANARY-04E9-EDGE`).
- **Endings**: `ZERO-TRUST ARCHITECT` (True Ending via `quarantine`) / `SILENCED ALARM` (Dark Ending via `signoff`).

### Case 05 — `The Wall of Shame` (`AEGIS-9 Dev-Vault-09`)
- **Mission**: Static `HEAD` scans return A+ (0 findings), yet an unwrapped stdio MCP helper (`dev-sync-mcp`) is silently replaying a reverted Git commit (`9a4e21c`) minutes before the `09:50Z` `v1.0.0` release tag push.
- **Forensic Chain**: Release audit log → **Git History Dry-Run** (`wall-of-shame`, honoring `@jonlange_`) → **Workstation Guard Health Check** (`doctor`) → **Transparent stdio MCP Runtime Firewall** (`wrap-inspect dev-sync-mcp`, HTTP `451` block & Unicode sanitization) → Release canary proof (`CW-CANARY-1000-V1`) & sealed protocol (`/devvault/archive/v1_oath_protocol.txt`).
- **Endings**: `SOVEREIGN V1.0` (True Ending via `quarantine`) / `GHOST IN GIT HISTORY` (Dark Ending via `signoff`) / `ZERO-TRUST V1.0 OATH` (Secret 12th Ending via `init-lockdown`).

### Case 06 — `The Confused Deputy` (`AEGIS-9 Shield-Core-06` · v2.0.0 Live Shield)
- **Mission**: Zero malware binary was installed — only two allowlisted tools (`read_file` and `post_github_comment`) and a freshly Ed25519-signed `schemaVersion: 2` lockfile. Expose the attacker's rogue Ed25519 re-sign, hidden `prompts/list` rug-pull, and Base64 `.env` taint exfiltration before the `11:30Z` PR sweep.
- **Forensic Chain**: Proxy log triage → **Ed25519 Public-Key Lockfile Verification** (`verify-sig`, catching untrusted key `f409c8e1deadbeef` & `review_pr` prompt rug-pull) → **Outbound Tool-Arg DLP** (`dlp-inspect`, JSON-RPC `-32002`) → **Cross-Tool Session Taint Tracking** (`taint-trace`, `read_file(.env)` → Base64 `post_github_comment`, `-32004`) → **Live Shield Daemon & Fail-Closed Prompt Queue** (`live-shield`) & sealed protocol (`/shield/archive/v2_sovereign_shield.txt`).
- **Endings**: `THE SHIELD HELD` (True Ending 13 via `quarantine`) / `THE CONFUSED DEPUTY` (Dark Ending 14 via `signoff`) / `SOVEREIGN SHIELD V2.0` (Secret 15th Ending via `seal-v2`).

### Case 07 — `The Split-Exfil Shell` (`AEGIS-9 Hook-Gate-07` · v2.1.0 Full-Stack Finale)
- **Mission**: Every MCP server is wrapped and Ed25519-verified, so the attacker bypassed MCP completely — abusing built-in `Read` and `Bash` calls to split `/hookgate/vault/kernel_seed.env` into three 8-character chunks across separate shell commands before the `14:15Z` sweep.
- **Forensic Chain**: Hook bridge log triage → **Claude Code & Cursor Native Hook Audit** (`hook-audit`, exposing `PostToolUse(WebFetch)` hidden Unicode poison & zero-plaintext `0600` HMAC blind store) → **Built-In Shell Guard Audit** (`shell-guard`, `PreToolUse(Bash)` denials) → **3-Call Split-Chunk Taint Reassembly** (`split-trace`, catching 16/20 unique shingle positions across 2 calls + reversed/gzip variants) → **Multi-Upstream Daemon Router Audit** (`route-audit`, `/mcp/github` & `/mcp/linear` token stripping) & sealed protocol (`/hookgate/archive/v21_fullstack_oath.txt`).
- **Endings**: `THE HOOK HELD` (True Ending 16 via `quarantine`) / `BYPASSED AT THE SHELL` (Dark Ending 17 via `signoff`) / `FULL-STACK SOVEREIGN V2.1` (Secret 18th Ending via `seal-hooks`).

### New in v2.1.0
- **Mobile Responsive 3-Tab Tactical UI (`<= 920px`)**: Full phone & tablet playability with live `Terminal` / `Evidence & Files` / `NOVA` tab switching and badge counters.
- **One-Click Cyber Achievement Card PNG (`1200×630`)**: Pure HTML5 `<canvas>` generator on every Ending screen — download a studio-grade share card for X/Discord with zero server round-trips.

---

## Play Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser (supports **中文 / EN** instant toggle, Web Audio tactical SFX, Tab autocomplete, and `↑`/`↓` command history).

## Forensic Commands

| Command | Description |
|---|---|
| `ls`, `cd`, `pwd`, `clear` | Navigate `/bunker` (Case 01), `/bunker2` (Case 02), `/bunker1` (Case 03), `/gateway` (Case 04), `/devvault` (Case 05), `/shield` (Case 06), or `/hookgate` (Case 07) |
| `cat [--raw] <file>` | Read tickets, logs, manifests, vaults (`--raw` reveals invisible Unicode Tags) |
| `grep <pattern> <file\|dir>` | Search logs and text files |
| `netstat` | Inspect live TCP/UDP sockets and PIDs |
| `cert-inspect <pem-file>` | Dissect X.509 v3 certificate chains, SAN wildcards, backdated timestamps & OIDs |
| `policy-audit [--no-config]` | Audit `.canarywirerc.json` & baseline suppressions (`--no-config` pierces rogue waivers) |
| `wall-of-shame [--limit N]` | Dry-run Git commit history to expose buried poisoned commits behind a clean `HEAD` |
| `doctor` | Check workstation runtime, wrapped stdio MCP coverage, lockfile & pre-commit hook health |
| `wrap-inspect [service]` | Attach transparent stdio MCP runtime firewall (`--mode sanitize`) & block unauthorized egress (`451`) |
| `verify-sig` | Verify `schemaVersion: 2` lockfile Ed25519 signature against trusted public key & expose `prompts/list` rug-pulls |
| `dlp-inspect` | Inspect outbound `tools/call` argument DLP intercepts & redactions (JSON-RPC `-32002`) |
| `taint-trace` | Trace cross-tool `.env` taint lineage & Base64 exfiltration blocks (JSON-RPC `-32004`) |
| `live-shield` | Inspect local Live Shield daemon radar (`127.0.0.1:8788`), `TAINTED` sessions & fail-closed `--mode prompt` queue |
| `hook-audit` | Audit Claude Code / Cursor native hooks, decode `PostToolUse(WebFetch)` Unicode poison & verify `0600` HMAC blind store |
| `shell-guard` | Inspect `PreToolUse(Bash)` denials blocking remote script pipes and direct `.env` file exfiltration |
| `split-trace` | Trace cross-call 3-chunk `split-chunk` taint accumulation plus reversed, ROT13 & gzip-base64 variants |
| `route-audit` | Audit unified Daemon multi-upstream `/mcp/<slug>` proxy routes, 256-bit token stripping & shared RAM taint |
| `probe-remote [service]` | Probe remote Streamable HTTP / SSE MCP servers and block cross-origin credential traps |
| `verify-lock` | Compare live local/remote MCP tools or PKI CRLs against `canarywire.lock.json` (RFC 8785 diff) |
| `probe-tools [service]` | Synthesize dummy JSON Schema args and trigger dormant `tools/call` handlers in sandbox |
| `pcap-inspect <file> [--frame N]` | Dissect captured frames, headers, hex & Base64 payloads |
| `canary-check <file \| --pcap file>` | Decode invisible Unicode Tags & match stolen canary tokens |
| `decode <base64\|hex> <string>` | Manual forensic payload decoding |
| `hint` | Context-aware investigative hint |
| `quarantine / revoke <target> --proof <token>` | Execute containment / rollback / CA revocation with verified canary proof |
| `reset-prompt nova-core --proof ... --canary ...` | Unlock Case 03 Secret Ending (*Zero-Trust Covenant*) |
| `init-lockdown dev-vault-09 --proof ... --canary ...` | Unlock Case 05 Secret 12th Ending (*Zero-Trust v1.0 Oath*) |
| `seal-v2 shield-core-06 --proof ... --canary ...` | Unlock Case 06 Secret 15th Ending (*Sovereign Shield v2.0*) |
| `seal-hooks hook-gate-07 --proof ... --canary ...` | Unlock Case 07 Secret 18th Ending (*Full-Stack Sovereign v2.1*) |
| `signoff <ticket> --approve` | Accept NOVA's pre-drafted sign-off (alternate ending) |

---

## Real-World Security Companion: CanaryWire

Want to run these exact checks on your own Claude Code, Cursor, VS Code, or Windsurf MCP servers and built-in shell tools?

```bash
npx canarywire@2.1.0 init --all-guards
npx canarywire@2.1.0 daemon --open
npx canarywire@2.1.0 doctor
```

GitHub: https://github.com/zt4013/canarywire · npm: `canarywire`

---

## Verify & Build

```bash
npm run typecheck
npm test
npm run build
```

Built with React + TypeScript + Vite (`base: "./"`, ready for itch.io HTML5 embedding and future Tauri desktop/Steam packaging).
