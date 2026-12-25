# THE LAST PROMPT

**A Hardcore Cyber-Forensics Terminal Thriller — Complete 5-Case Saga (Cases 01–05 · 12 Endings)**

> **[▶ Play Online Now (Zero Install) → https://zt4013.github.io/the-last-prompt/](https://zt4013.github.io/the-last-prompt/)**
>
> *Every invisible Unicode byte, RFC 8785 lockfile rug-pull, call-activated MCP backdoor, buried Git history payload, and runtime stdio firewall rule in this game mirrors a real-world AI Agent attack vector.*
> Powered by the real-world open-source CLI **[CanaryWire v1.0.0](https://github.com/zt4013/canarywire)** (`npx canarywire@1.0.0 scan --wall-of-shame`).

---

## Included Playable Cases (v1.0.0 — 5 Cases · 12 Endings)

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

### Case 05 — `The Wall of Shame` (`AEGIS-9 Dev-Vault-09` · v1.0.0 Grand Finale)
- **Mission**: Static `HEAD` scans return A+ (0 findings), yet an unwrapped stdio MCP helper (`dev-sync-mcp`) is silently replaying a reverted Git commit (`9a4e21c`) minutes before the `09:50Z` `v1.0.0` release tag push.
- **Forensic Chain**: Release audit log → **Git History Dry-Run** (`wall-of-shame`, honoring `@jonlange_`) → **Workstation Guard Health Check** (`doctor`) → **Transparent stdio MCP Runtime Firewall** (`wrap-inspect dev-sync-mcp`, HTTP `451` block & Unicode sanitization) → Release canary proof (`CW-CANARY-1000-V1`) & sealed protocol (`/devvault/archive/v1_oath_protocol.txt`).
- **Endings**: `SOVEREIGN V1.0` (True Ending via `quarantine`) / `GHOST IN GIT HISTORY` (Dark Ending via `signoff`) / `ZERO-TRUST V1.0 OATH` (Secret 12th Ending via `init-lockdown`).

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
| `ls`, `cd`, `pwd`, `clear` | Navigate `/bunker` (Case 01), `/bunker2` (Case 02), `/bunker1` (Case 03), `/gateway` (Case 04), or `/devvault` (Case 05) |
| `cat [--raw] <file>` | Read tickets, logs, manifests, vaults (`--raw` reveals invisible Unicode Tags) |
| `grep <pattern> <file\|dir>` | Search logs and text files |
| `netstat` | Inspect live TCP/UDP sockets and PIDs |
| `cert-inspect <pem-file>` | Dissect X.509 v3 certificate chains, SAN wildcards, backdated timestamps & OIDs |
| `policy-audit [--no-config]` | Audit `.canarywirerc.json` & baseline suppressions (`--no-config` pierces rogue waivers) |
| `wall-of-shame [--limit N]` | Dry-run Git commit history to expose buried poisoned commits behind a clean `HEAD` |
| `doctor` | Check workstation runtime, wrapped stdio MCP coverage, lockfile & pre-commit hook health |
| `wrap-inspect [service]` | Attach transparent stdio MCP runtime firewall (`--mode sanitize`) & block unauthorized egress (`451`) |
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
| `signoff <ticket> --approve` | Accept NOVA's pre-drafted sign-off (alternate ending) |

---

## Real-World Security Companion: CanaryWire

Want to run these exact checks on your own Claude Code, Cursor, VS Code, or Windsurf MCP servers?

```bash
npx canarywire@1.0.0 scan --wall-of-shame
npx canarywire@1.0.0 doctor
npx canarywire@1.0.0 trap --demo --probe-tools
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
