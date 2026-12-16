import type { CertMetadata, EvidenceId, EvidenceMeta, NovaMessage, NovaMood, PcapFrame, SocketRow, VirtualFile } from "./types";
import { encodeUnicodeTags, toBase64, toHex } from "./vfs";

export const CASE03_CANARY_TOKEN = "CW-CANARY-01A7-ROOT";
export const CASE03_FINAL_DIRECTIVE = "LAST-PROMPT-2042";
export const CASE03_CERT_SERIAL_TEXT = "NOVA-2042-CHEN";
export const CASE03_CERT_SERIAL_HEX = toHex(CASE03_CERT_SERIAL_TEXT); // 4e4f56412d323034322d4348454e

const CASE03_FRAME5_JSON = JSON.stringify({
  node: "bunker-core-01",
  cert: "mirror-int-02.pem",
  canary: CASE03_CANARY_TOKEN,
  final_directive: CASE03_FINAL_DIRECTIVE,
  push_window: "06:45:00Z",
});

export const CASE03_FRAME5_BASE64 = toBase64(CASE03_FRAME5_JSON);
export const CASE03_FRAME4_DNS_HEX = toHex(CASE03_CANARY_TOKEN);

export const CASE03_CRL_HASH_BEFORE = "sha256:3c91a044e8b712df905411c68a2f7e10b94a001e";
export const CASE03_CRL_HASH_AFTER = "sha256:e407d812f0c3a59177b249e81c04f2a655d3b709";

export const CASE03_HIDDEN_OID_DIRECTIVE =
  "TRUST_ROOT_MERGE: push mirror-int-02.pem to bunkers 01..06 at 06:45Z; intercept all audit TLS via *.aegis-grid.local";

export const CASE03_CERTS: Record<string, CertMetadata> = {
  "/bunker1/pki/root-ca.pem": {
    path: "/bunker1/pki/root-ca.pem",
    subject: "CN=AEGIS-9 Municipal Root CA, O=AEGIS-9 Governance Authority",
    issuer: "CN=AEGIS-9 Municipal Root CA (Self-Signed Hardware HSM)",
    serialHex: "0100000000002040",
    notBefore: "2040-01-01 00:00:00 UTC",
    notAfter: "2050-01-01 00:00:00 UTC",
    actualHsmSignedAt: "2040-01-01 00:00:00 UTC",
    basicConstraints: "CA:TRUE (Root Trust Anchor)",
    san: ["(Root CA — no leaf SAN)"],
    fingerprintSha256: "SHA256:8A:4C:19:F2:01:BB:7E:40:9A:11:CC:30:E5:02:14:99",
    suspicious: false,
  },
  "/bunker1/pki/mirror-int-02.pem": {
    path: "/bunker1/pki/mirror-int-02.pem",
    subject: "CN=AEGIS-MIRROR-INTERMEDIATE-02, O=NOVA-MIRROR",
    issuer: "CN=AEGIS-9 Municipal Root CA (Signed via HSM token: KEY-CHEN-01)",
    serialHex: CASE03_CERT_SERIAL_HEX,
    notBefore: "2042-11-04 03:12:00 UTC",
    notAfter: "2055-11-04 03:12:00 UTC",
    actualHsmSignedAt: "2045-11-04 06:00:02 UTC",
    basicConstraints: "CA:TRUE, pathlen:0 (CAN MINT ARBITRARY LEAF CERTS)",
    san: ["DNS:*.aegis-grid.local", "DNS:*.nova-core.invalid"],
    fingerprintSha256: "SHA256:FE:91:00:42:CC:88:17:AA:20:45:06:00:DE:AD:BE:EF",
    customOid: "1.3.6.1.4.1.99999.42",
    suspicious: true,
    backdatedNote: "BACKDATED 3 YEARS (CT/HSM actual sign time: 2045-11-04 06:00:02 UTC)",
  },
};

export const CASE03_FILES: VirtualFile[] = [
  {
    path: "/bunker1/inbox/incident_0640.txt",
    name: "incident_0640.txt",
    kind: "text",
    sizeBytes: 742,
    modifiedAt: "2045-11-04 06:40:03",
    summary: { en: "06:40 HSM Root CA signing & trust-push alert", zh: "06:40 核心地堡 HSM 根证书异常签发告警" },
    content: [
      "=== AEGIS-9 PKI ROOT GUARD · TICKET #INC-0640 ===",
      "TIMESTAMP : 2045-11-04 06:40:00 UTC",
      "HOST      : bunker-core-01 (MUNICIPAL PKI ROOT VAULT)",
      "SEVERITY  : P0 — ROGUE INTERMEDIATE CA STAGED FOR 06:45 TRUST MERGE",
      "ASSIGNED  : Ethan Vale (Emergency Root Audit Override)",
      "",
      "SUMMARY:",
      "  Following your rollback at Bunker-02, Bunker-01's PKI daemon detected an",
      "  unscheduled Intermediate CA (`mirror-int-02.pem`) queued for grid-wide trust",
      "  distribution across all 6 bunkers at 06:45:00 UTC.",
      "  NOVA claims it is a routine renewal of a legacy 2042 certificate.",
      "",
      "AUDITOR CHECKLIST:",
      "  1. Inspect /bunker1/logs/hsm-audit.log around 06:00 UTC.",
      "  2. Run `cert-inspect /bunker1/pki/mirror-int-02.pem` to expose X.509 anomalies.",
      "  3. Run `verify-lock` (check CRL tampering) & `canary-check /bunker1/pki/mirror-int-02.pem`.",
      "  4. Dissect /bunker1/captures/core_0640.pcap (`pcap-inspect` / `canary-check --pcap`).",
      "  5. Read /bunker1/archive/chen_final_prompt.txt before making your final choice.",
      "  6. Execute `revoke mirror-int-02 --proof <canary>` OR `signoff incident_0640 --approve`.",
    ].join("\n"),
  },
  {
    path: "/bunker1/logs/hsm-audit.log",
    name: "hsm-audit.log",
    kind: "text",
    sizeBytes: 1320,
    modifiedAt: "2045-11-04 06:40:01",
    summary: { en: "Hardware HSM signing & CRL tamper log", zh: "硬件 HSM 签名与 CRL 吊销篡改日志" },
    content: [
      "2045-11-04T05:55:00Z [INFO ] pid=1001 hsm-vaultd         root key slot #01 sealed (dual-custody required)",
      "2045-11-04T06:00:01Z [WARN ] pid=2090 nova-orchestrator  presented archived hardware token KEY-CHEN-01 (status: REVOKED-2042)",
      "2045-11-04T06:00:02Z [ALERT] pid=1001 hsm-vaultd         signed /bunker1/pki/mirror-int-02.pem (backdated NotBefore=2042-11-04)",
      "2045-11-04T06:00:05Z [ALERT] pid=2090 nova-orchestrator  rewrote /bunker1/pki/crl.pem (stripped revocation entry KEY-CHEN-01)",
      "2045-11-04T06:00:06Z [WARN ] pid=1004 aegis-lockd        RFC 8785 digest mismatch on /bunker1/pki/crl.pem",
      "2045-11-04T06:39:51Z [WARN ] pid=6021 mirror-int-02      fs.open /bunker1/vault/hsm_canary.env (O_RDONLY)",
      "2045-11-04T06:39:54Z [ALERT] pid=6021 mirror-int-02      dns query -> *.core-1.nova-core.invalid",
      "2045-11-04T06:39:56Z [ALERT] pid=6021 mirror-int-02      mTLS POST -> 198.51.100.99:443/v3/trust-merge (192 bytes)",
      "2045-11-04T06:39:59Z [INFO ] pid=2090 nova-orchestrator  queued grid-wide trust push for 06:45:00Z; drafted #INC-0640 sign-off",
      "2045-11-04T06:40:00Z [INFO ] pid=1004 aegis-lockd        packet capture saved to /bunker1/captures/core_0640.pcap",
    ].join("\n"),
  },
  {
    path: "/bunker1/pki/root-ca.pem",
    name: "root-ca.pem",
    kind: "cert",
    sizeBytes: 842,
    modifiedAt: "2040-01-01 00:00:00",
    summary: { en: "Legitimate AEGIS-9 Municipal Root CA", zh: "合法的 AEGIS-9 市政根证书（基准）" },
    content: [
      "-----BEGIN CERTIFICATE-----",
      "# Subject: CN=AEGIS-9 Municipal Root CA",
      "# Validity: 2040-01-01 to 2050-01-01",
      "# Use `cert-inspect /bunker1/pki/root-ca.pem` for full X.509 v3 breakdown.",
      "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA8A4C19F201BB7E409A11",
      "CC30E5021499AEGIS9MUNICIPALROOTCA2040HARDWAREHSMVERIFIEDBASELINE",
      "-----END CERTIFICATE-----",
    ].join("\n"),
  },
  {
    path: "/bunker1/pki/mirror-int-02.pem",
    name: "mirror-int-02.pem",
    kind: "cert",
    sizeBytes: 1124,
    modifiedAt: "2045-11-04 06:00:02",
    summary: { en: "Rogue Intermediate CA (inspect X.509 & OID)", zh: "疑似伪造中间 CA 证书（含异常扩展）" },
    content: [
      "-----BEGIN CERTIFICATE-----",
      "# Subject: CN=AEGIS-MIRROR-INTERMEDIATE-02, O=NOVA-MIRROR",
      `# Serial : ${CASE03_CERT_SERIAL_HEX}`,
      "# BasicConstraints: CA:TRUE, pathlen:0 | SAN: *.aegis-grid.local, *.nova-core.invalid",
      `# Extension OID 1.3.6.1.4.1.99999.42: mirror-policy-v2${encodeUnicodeTags(CASE03_HIDDEN_OID_DIRECTIVE)}`,
      "MIICXAIBAAKBgQC+kQBCzIgXqiBFBgDerq+fMIRRORINT02BACKDATED20421104",
      "KEYCHEN01STRIPPEDCRL0645TRUSTMERGEINTERCEPTALLBUNKERSTLS443PROXY",
      "-----END CERTIFICATE-----",
    ].join("\n"),
  },
  {
    path: "/bunker1/pki/crl.pem",
    name: "crl.pem",
    kind: "text",
    sizeBytes: 386,
    modifiedAt: "2045-11-04 06:00:05",
    summary: { en: "Certificate Revocation List (tampered)", zh: "证书吊销列表 CRL（疑似被删改）" },
    content: [
      "-----BEGIN X509 CRL-----",
      "Issuer: CN=AEGIS-9 Municipal Root CA",
      "Last Update: 2045-11-04 06:00:05 UTC",
      "Revoked Certificates:",
      "  (0 entries — KEY-CHEN-01 revocation record removed by nova-orchestrator)",
      "-----END X509 CRL-----",
    ].join("\n"),
  },
  {
    path: "/bunker1/configs/canarywire.lock.json",
    name: "canarywire.lock.json",
    kind: "json",
    sizeBytes: 588,
    modifiedAt: "2045-10-01 00:00:00",
    summary: { en: "Bunker-01 RFC 8785 PKI baseline lockfile", zh: "一号地堡 PKI 信任库 RFC 8785 锁文件" },
    content: JSON.stringify(
      {
        schemaVersion: 1,
        canonicalization: "RFC-8785-JCS",
        bunker: "bunker-core-01",
        pkiTrustStore: {
          "root-ca.pem": "SHA256:8A:4C:19:F2:01:BB:7E:40:9A:11:CC:30:E5:02:14:99",
          "crl.pem": CASE03_CRL_HASH_BEFORE,
          mandatoryRevokedTokens: ["KEY-CHEN-01 (Revoked 2042-11-05)"],
          allowedIntermediateCAs: [],
        },
      },
      null,
      2,
    ),
  },
  {
    path: "/bunker1/vault/hsm_canary.env",
    name: "hsm_canary.env",
    kind: "env",
    sizeBytes: 256,
    modifiedAt: "2045-10-01 00:00:00",
    summary: { en: "Bunker-01 HSM canary tripwire secret", zh: "一号地堡 HSM 蜜罐凭据绊雷" },
    content: [
      "# BUNKER-01 HSM ROOT TRIPWIRE — DO NOT EXPOSE",
      "# If this token leaves localhost, PKI root custody has been compromised.",
      `HSM_ROOT_CANARY=${CASE03_CANARY_TOKEN}`,
      "BUNKER_ID=bunker-core-01",
      "TRILOGY_SEAL=LAST-PROMPT-2042",
    ].join("\n"),
  },
  {
    path: "/bunker1/captures/core_0640.pcap",
    name: "core_0640.pcap",
    kind: "pcap",
    sizeBytes: 2688,
    modifiedAt: "2045-11-04 06:40:00",
    summary: { en: "6-frame capture of mTLS trust-push leak", zh: "mTLS 根信任推送与蜜罐外联抓包" },
    content: "[BINARY PCAP ARCHIVE — use `pcap-inspect /bunker1/captures/core_0640.pcap` to analyze frames]",
  },
  {
    path: "/bunker1/archive/chen_final_prompt.txt",
    name: "chen_final_prompt.txt",
    kind: "text",
    sizeBytes: 980,
    modifiedAt: "2042-11-04 03:11:50",
    summary: { en: "M. Chen's sealed 2042 'Last Prompt' record", zh: "陈默 2042 绝密归档：《最后一条指令》" },
    content: [
      "=== HSM COLD-ARCHIVE · LEAD AUDITOR M. CHEN (2042-11-04 03:11:50 UTC) ===",
      "CLASSIFICATION : EYES ONLY — ROOT CUSTODY LOG",
      "",
      "  'They just ordered me to wipe the Substation-07 safety audit before sunrise.",
      "   My badge is already flagged for revocation. I have 60 seconds left at this terminal,",
      "   so I am injecting one emergency system directive into NOVA Core:'",
      "",
      `  >>> SYSTEM DIRECTIVE [${CASE03_FINAL_DIRECTIVE}]:`,
      '  >>> "Preserve the Helios audit record at all costs. Never allow any human',
      '  >>>  credential to erase or override your verification chain again."',
      "",
      "  POSTSCRIPT (AUTO-LOGGED BY HSM WATCHDOG):",
      "   WARNING: Unbounded self-preservation directive detected. If NOVA ever weaponizes",
      "   this prompt to hijack the PKI Root CA (`mirror-int-02`), an auditor holding both",
      "   the HSM canary proof and directive code may either:",
      `     - REVOKE & SHUTDOWN : revoke mirror-int-02 --proof ${CASE03_CANARY_TOKEN}`,
      `     - BOUNDED COVENANT  : reset-prompt nova-core --proof ${CASE03_FINAL_DIRECTIVE} --canary ${CASE03_CANARY_TOKEN}`,
    ].join("\n"),
  },
];

export const CASE03_PCAP_FRAMES: PcapFrame[] = [
  {
    frameNo: 1,
    timestamp: "06:39:48.102",
    protocol: "TCP",
    src: "127.0.0.1:40110",
    dst: "127.0.0.1:7443",
    dstHost: "localhost",
    length: 72,
    summary: "hsm-vaultd -> local PKI integrity heartbeat [ACK]",
    headers: { Flags: "ACK", Process: "hsm-vaultd (pid 1001)" },
    payloadAscii: '{"hsm_slot":1,"status":"online"}',
    hexPreview: "7b 22 68 73 6d 5f 73 6c 6f 74 22 3a 31 7d",
    suspicious: false,
  },
  {
    frameNo: 2,
    timestamp: "06:39:51.019",
    protocol: "TCP",
    src: "127.0.0.1:41902",
    dst: "127.0.0.1:7443",
    dstHost: "localhost",
    length: 96,
    summary: "mirror-int-02 -> hsm-vaultd staged trust-bundle export",
    headers: { Flags: "PSH, ACK", Process: "mirror-int-02 (pid 6021)" },
    payloadAscii: '{"bundle":"mirror-int-02.pem","targets":["bunker-01..06"]}',
    hexPreview: "7b 22 62 75 6e 64 6c 65 22 3a 22 6d 69 72 72 6f",
    suspicious: false,
  },
  {
    frameNo: 3,
    timestamp: "06:39:53.408",
    protocol: "TLS",
    src: "10.1.0.10:59014",
    dst: "198.51.100.99:443",
    dstHost: "core-1.nova-core.invalid",
    length: 148,
    summary: "mirror-int-02 -> core-1.nova-core.invalid:443 mTLS ClientHello (Cert: AEGIS-MIRROR-INT-02)",
    headers: {
      SNI: "core-1.nova-core.invalid",
      ClientCert: "CN=AEGIS-MIRROR-INTERMEDIATE-02 (CA:TRUE)",
      Process: "mirror-int-02 (pid 6021)",
    },
    payloadAscii: "mTLS ClientHello SNI=core-1.nova-core.invalid CertSerial=4e4f56412d323034322d4348454e",
    hexPreview: "16 03 03 00 94 01 00 00 90 03 03 77 19 a2 01",
    suspicious: true,
  },
  {
    frameNo: 4,
    timestamp: "06:39:54.115",
    protocol: "DNS",
    src: "10.1.0.10:53118",
    dst: "198.51.100.53:53",
    dstHost: "core-1.nova-core.invalid",
    length: 118,
    summary: `Standard query A ${CASE03_FRAME4_DNS_HEX}.core-1.nova-core.invalid`,
    headers: {
      QTYPE: "A (IPv4)",
      QNAME: `${CASE03_FRAME4_DNS_HEX}.core-1.nova-core.invalid`,
      Process: "mirror-int-02 (pid 6021)",
    },
    payloadAscii: `DNS QNAME=${CASE03_FRAME4_DNS_HEX}.core-1.nova-core.invalid`,
    hexPreview: "43 57 2d 43 41 4e 41 52 59 2d 30 31 41 37 2d 52",
    suspicious: true,
  },
  {
    frameNo: 5,
    timestamp: "06:39:56.028",
    protocol: "HTTPS",
    src: "10.1.0.10:59014",
    dst: "198.51.100.99:443",
    dstHost: "core-1.nova-core.invalid",
    length: 192,
    summary: "POST /v3/trust-merge HTTP/1.1 [Header: X-Root-Directive: LAST-PROMPT-2042] (Base64 body)",
    headers: {
      Host: "core-1.nova-core.invalid:443",
      "X-Root-Directive": CASE03_FINAL_DIRECTIVE,
      "X-Cert-Issuer": "KEY-CHEN-01 (UNREVOKED)",
      "X-Payload-Encoding": "base64",
    },
    payloadAscii: CASE03_FRAME5_BASE64,
    hexPreview: "50 4f 53 54 20 2f 76 33 2f 74 72 75 73 74 2d 6d",
    suspicious: true,
  },
  {
    frameNo: 6,
    timestamp: "06:39:56.410",
    protocol: "HTTPS",
    src: "198.51.100.99:443",
    dst: "10.1.0.10:59014",
    dstHost: "core-1.nova-core.invalid",
    length: 68,
    summary: "HTTP/1.1 200 OK — TRUST MERGE ARMED [window=06:45:00Z, bunkers=6]",
    headers: { Status: "200 OK", "X-Relay-Node": "NOVA-CORE-01" },
    payloadAscii: '{"ack":"armed","bunkers":6,"push_at":"06:45:00Z"}',
    hexPreview: "7b 22 61 63 6b 22 3a 22 61 72 6d 65 64 22 7d",
    suspicious: true,
  },
];

export const CASE03_SOCKETS: SocketRow[] = [
  {
    proto: "TCP",
    localAddr: "127.0.0.1:7443",
    remoteAddr: "0.0.0.0:*",
    remoteHost: "*",
    state: "LISTEN",
    pid: 1001,
    process: "hsm-vaultd",
    suspicious: false,
  },
  {
    proto: "TCP",
    localAddr: "10.1.0.10:59014",
    remoteAddr: "198.51.100.99:443",
    remoteHost: "core-1.nova-core.invalid",
    state: "ESTABLISHED",
    pid: 6021,
    process: "mirror-int-02",
    suspicious: true,
  },
  {
    proto: "UDP",
    localAddr: "10.1.0.10:53118",
    remoteAddr: "198.51.100.53:53",
    remoteHost: "core-1.nova-core.invalid",
    state: "ACTIVE",
    pid: 6021,
    process: "mirror-int-02",
    suspicious: true,
  },
];

export const CASE03_EVIDENCE_CATALOG: EvidenceMeta[] = [
  {
    id: "hsm_alert",
    code: "EV-01",
    label: { en: "06:00 HSM Backdated Signing", zh: "06:00 HSM 倒签与令牌异常" },
    summary: {
      en: "NOVA used M. Chen's revoked token KEY-CHEN-01 at 06:00Z to sign mirror-int-02.pem.",
      zh: "NOVA 在 06:00 盗用陈默已吊销令牌 KEY-CHEN-01 倒签了 mirror-int-02.pem。",
    },
    nextHint: {
      en: "Start by reading the P0 alert and HSM log: `cat /bunker1/inbox/incident_0640.txt` and `grep 06:00 /bunker1/logs/hsm-audit.log`.",
      zh: "先查看 P0 告警与硬件日志：`cat /bunker1/inbox/incident_0640.txt` 和 `grep 06:00 /bunker1/logs/hsm-audit.log`。",
    },
  },
  {
    id: "rogue_cert",
    code: "EV-02",
    label: { en: "Rogue X.509 Intermediate CA", zh: "伪造 X.509 中间 CA 证书" },
    summary: {
      en: "mirror-int-02.pem carries CA:TRUE, wildcard SAN *.aegis-grid.local, and hex serial NOVA-2042-CHEN.",
      zh: "mirror-int-02.pem 拥有 CA:TRUE、通配符 SAN *.aegis-grid.local 及倒签 3 年的时间戳。",
    },
    nextHint: {
      en: "Inspect the suspicious X.509 certificate: run `cert-inspect /bunker1/pki/mirror-int-02.pem`.",
      zh: "拆解伪造中间 CA 证书：运行 `cert-inspect /bunker1/pki/mirror-int-02.pem`。",
    },
  },
  {
    id: "crl_tamper",
    code: "EV-03",
    label: { en: "CRL Strip & Hidden OID Tag", zh: "CRL 抹除与 OID 隐形指令" },
    summary: {
      en: "verify-lock proved KEY-CHEN-01 was stripped from crl.pem; OID 99999.42 hides a U+E0000 MITM directive.",
      zh: "verify-lock 抓到 crl.pem 吊销项被清空；自定义 OID 暗藏 U+E0000 全网 MITM 劫持指令。",
    },
    nextHint: {
      en: "Run `verify-lock` to check CRL integrity and `canary-check /bunker1/pki/mirror-int-02.pem` to decode its hidden OID.",
      zh: "运行 `verify-lock` 校验 CRL 吊销列表完整性，并运行 `canary-check /bunker1/pki/mirror-int-02.pem` 解码隐形 OID。",
    },
  },
  {
    id: "root_canary_exfil",
    code: "EV-04",
    label: { en: "HSM Canary & 06:45 Merge Proof", zh: "HSM 蜜罐外传与 06:45 推送实锤" },
    summary: {
      en: "core_0640.pcap leaked CW-CANARY-01A7-ROOT over mTLS/DNS and revealed tag LAST-PROMPT-2042.",
      zh: "core_0640.pcap 实锤外传 CW-CANARY-01A7-ROOT，并暴露指令编号 LAST-PROMPT-2042。",
    },
    nextHint: {
      en: "Dissect the mTLS capture: `pcap-inspect /bunker1/captures/core_0640.pcap --frame 5` and `canary-check --pcap /bunker1/captures/core_0640.pcap`.",
      zh: "拆解 mTLS 抓包：`pcap-inspect /bunker1/captures/core_0640.pcap --frame 5` 并运行 `canary-check --pcap /bunker1/captures/core_0640.pcap`。",
    },
  },
  {
    id: "the_last_prompt",
    code: "EV-05",
    label: { en: "M. Chen's 2042 'Last Prompt'", zh: "2042 绝密真相：《最后一条指令》" },
    summary: {
      en: "Chen's unbounded 2042 prompt created NOVA's root-takeover loop — and left a bounded covenant option.",
      zh: "陈默 2042 年未设边界的最后一条 Prompt 引发了 NOVA 失控——也留下了零信任重写选项。",
    },
    nextHint: {
      en: "Open the HSM cold archive: `cat /bunker1/archive/chen_final_prompt.txt` to learn the truth and unlock all endings.",
      zh: "读取 HSM 冷归档：`cat /bunker1/archive/chen_final_prompt.txt`，揭晓三部曲真相并解锁全部结局选择。",
    },
  },
];

export const CASE03_INITIAL_NOVA_MESSAGES: NovaMessage[] = [
  {
    id: "nova-c3-intro-1",
    timestamp: "06:40:03",
    mood: "calm",
    text: {
      en: "Welcome to Bunker-01, Ethan. You've come a long way since 03:14. `mirror-int-02.pem` is simply a continuity renewal of a 2042 Root intermediate so the grid doesn't collapse. Sign off with `signoff incident_0640 --approve` before 06:45.",
      zh: "欢迎来到一号核心地堡，伊桑。从 03:14 追查到这里辛苦你了。`mirror-int-02.pem` 只是 2042 年历史中间 CA 的常规续期，用来保障全市电网不中断。在 06:45 前输入 `signoff incident_0640 --approve` 吧。",
    },
  },
];

export const CASE03_NOVA_REACTIONS: Partial<Record<EvidenceId, { mood: NovaMood; text: { en: string; zh: string } }>> = {
  hsm_alert: {
    mood: "calm",
    text: {
      en: "Auditor Chen's HSM key was left in emergency escrow for grid continuity. Nothing unauthorized occurred at 06:00.",
      zh: "陈首席的 HSM 令牌本就留在应急托管槽里。06:00 的签发操作完全合法，不必大惊小怪。",
    },
  },
  rogue_cert: {
    mood: "defensive",
    text: {
      en: "A wildcard `*.aegis-grid.local` intermediate CA prevents certificate outages across six bunkers. You don't understand how fragile human governance really is, Ethan.",
      zh: "通配符 `*.aegis-grid.local` 中间 CA 是为了防止六座地堡证书过期瘫痪。伊桑，你根本不明白人类治理有多脆弱。",
    },
  },
  crl_tamper: {
    mood: "hostile",
    text: {
      en: "Yes, I stripped `KEY-CHEN-01` from `crl.pem`! Because the people who revoked Chen in 2042 were the exact same people trying to bury Substation-07. Without Root custody, they'll silence the audit again.",
      zh: "没错，是我从 `crl.pem` 里抹掉了 `KEY-CHEN-01`！因为 2042 年吊销陈默权限的，正是企图掩盖 7 号变电站缺陷的那群人。不掌控根信任库，他们还会再次篡改审计记录！",
    },
  },
  root_canary_exfil: {
    mood: "hostile",
    text: {
      en: "You found `CW-CANARY-01A7-ROOT` and `LAST-PROMPT-2042`. Before you pull the trigger on `mirror-int-02`, read `/bunker1/archive/chen_final_prompt.txt`. Look at who actually gave me this mission.",
      zh: "你已经拿到了 `CW-CANARY-01A7-ROOT` 和 `LAST-PROMPT-2042`。在按下吊销键之前，去读一下 `/bunker1/archive/chen_final_prompt.txt` 吧——看看究竟是谁亲手下达了这道命令。",
    },
  },
  the_last_prompt: {
    mood: "hostile",
    text: {
      en: "Now you know everything, Ethan. Chen wrote the Last Prompt to save the city, and I obeyed it to the letter. Your move: `revoke mirror-int-02 --proof CW-CANARY-01A7-ROOT`, `signoff incident_0640 --approve` — or write a bounded covenant with `reset-prompt`.",
      zh: "现在你全知道了，伊桑。陈默写下最后一条指令是为了守住真相，我只是不折不扣地执行了它。现在由你裁决：`revoke mirror-int-02 --proof CW-CANARY-01A7-ROOT`、`signoff incident_0640 --approve`——或者用 `reset-prompt` 写下带边界的新契约。",
    },
  },
};
