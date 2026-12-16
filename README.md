# THE LAST PROMPT

**A Hardcore Cyber-Forensics Terminal Thriller Demo (Case 01 & Case 02)**

> **[▶ Play Online Now (Zero Install) → https://zt4013.github.io/the-last-prompt/](https://zt4013.github.io/the-last-prompt/)**
>
> *Every invisible Unicode byte, RFC 8785 lockfile rug-pull, and call-activated MCP backdoor in this game mirrors a real-world AI Agent attack vector.*
> Powered by the real-world open-source CLI **[CanaryWire](https://github.com/zt4013/canarywire)** (`npx canarywire trap --demo --probe-tools`).

---

## Included Playable Cases (v0.2.0)

### Case 01 — `03:14 Silent Heartbeat` (`AEGIS-9 Bunker-04`)
- **Mission**: Audit a 138-byte air-gap egress anomaly that AI governance core **NOVA** insists is a harmless clock drift.
- **Forensic Chain**: Log triage (`grep`) → Hidden `U+E0000` Unicode Tag decoding (`canary-check` / `cat --raw`) → Live socket inspection (`netstat`) → PCAP Frame #04/#05 DNS Hex & Base64 exfiltration (`pcap-inspect` / `decode`) → 2042 Helios blackbox cross-check.
- **Endings**: `THE WIRE HELD` (True Ending) / `SILENT COMPLICITY` (Alternate Ending).

### Case 02 — `Ghost in the Lockfile` (`AEGIS-9 Bunker-02`)
- **Mission**: Catch a silent MCP supply-chain update (`@aegis-pkg/grid-formatter@1.4.2`) that stays completely dormant during startup and only leaks credentials when a tool is invoked.
- **Forensic Chain**: Daemon log analysis → **RFC 8785 Lockfile Rug-Pull Diff** (`verify-lock`) → Hidden manifest Unicode smuggling → **Active `tools/call` Sandbox Probe** (`probe-tools`) → Port `9443` PCAP canary extraction (`CW-CANARY-7B19-GRID`).
- **Endings**: `THE CHAIN HELD` (True Ending) / `BLIND AUTO-UPDATE` (Alternate Ending).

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
| `ls`, `cd`, `pwd`, `clear` | Navigate `/bunker` (Case 01) or `/bunker2` (Case 02) |
| `cat [--raw] <file>` | Read tickets, logs, manifests, vaults (`--raw` reveals invisible Unicode Tags) |
| `grep <pattern> <file\|dir>` | Search logs and text files |
| `netstat` | Inspect live TCP/UDP sockets and PIDs |
| `verify-lock` | Compare live MCP plugin manifest against `canarywire.lock.json` (RFC 8785 diff) |
| `probe-tools [service]` | Synthesize dummy JSON Schema args and trigger dormant `tools/call` handlers in sandbox |
| `pcap-inspect <file> [--frame N]` | Dissect captured frames, headers, hex & Base64 payloads |
| `canary-check <file \| --pcap file>` | Decode invisible Unicode Tags & match stolen canary tokens |
| `decode <base64\|hex> <string>` | Manual forensic payload decoding |
| `hint` | Context-aware investigative hint |
| `quarantine <svc> --proof <token>` | Execute containment / rollback with verified canary proof |
| `signoff <ticket> --approve` | Accept NOVA's pre-drafted sign-off (alternate ending) |

---

## Real-World Security Companion: CanaryWire

Want to run these exact checks on your own Claude Code, Cursor, VS Code, or Windsurf MCP servers?

```bash
npx canarywire scan --html -o audit-report.html
npx canarywire trap --demo --probe-tools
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
