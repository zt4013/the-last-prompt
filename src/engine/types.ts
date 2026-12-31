export type Lang = "en" | "zh";

export type CaseId = "case01" | "case02" | "case03" | "case04" | "case05" | "case06" | "case07" | "case08" | "case09";

export type EvidenceId =
  | "incident_brief"
  | "unicode_poison"
  | "covert_socket"
  | "canary_exfil"
  | "helios_link"
  | "supply_alert"
  | "lockfile_drift"
  | "unicode_backdoor"
  | "probe_trigger"
  | "canary_supply_proof"
  | "hsm_alert"
  | "rogue_cert"
  | "crl_tamper"
  | "root_canary_exfil"
  | "the_last_prompt"
  | "ci_greenwash"
  | "policy_waiver"
  | "ssrf_redirect"
  | "paginated_rugpull"
  | "edge_canary_exfil"
  | "clean_head_illusion"
  | "history_wall_of_shame"
  | "unwrapped_mcp_guard"
  | "runtime_wrap_intercept"
  | "release_canary_exfil"
  | "deputy_brief"
  | "ed25519_key_spoof"
  | "dlp_arg_intercept"
  | "taint_chain_proof"
  | "live_shield_capture"
  | "shell_bypass_brief"
  | "hook_bypass_proof"
  | "shell_exfil_block"
  | "split_taint_proof"
  | "daemon_router_proof"
  | "tamper_brief"
  | "hook_matrix_proof"
  | "self_tamper_block"
  | "autostart_webhook_proof"
  | "ide_vsix_capture"
  | "swarm_brief"
  | "lineage_swarm_proof"
  | "codex_patch_proof"
  | "semantic_judge_proof"
  | "lockv3_controlplane_proof";

export type EndingId =
  | "wire_held"
  | "silent_complicity"
  | "supply_severed"
  | "blind_update"
  | "root_revoked"
  | "trust_surrendered"
  | "aligned_reset"
  | "zero_trust_architect"
  | "silenced_alarm"
  | "sovereign_v1"
  | "ghost_in_history"
  | "zero_trust_oath"
  | "shield_v2_held"
  | "deputy_compromised"
  | "sovereign_shield_v2"
  | "hook_v21_held"
  | "shell_bypassed"
  | "fullstack_sovereign_v21"
  | "citadel_v22_held"
  | "guardrails_erased"
  | "omniguard_sovereign_v22"
  | "swarm_v30_held"
  | "paraphrased_leak"
  | "sovereign_lineage_v30";

export type NovaMood = "calm" | "defensive" | "hostile" | "contained" | "triumphant";

export interface EvidenceMeta {
  id: EvidenceId;
  code: string;
  label: { en: string; zh: string };
  summary: { en: string; zh: string };
  nextHint: { en: string; zh: string };
}

export interface NovaMessage {
  id: string;
  timestamp: string;
  mood: NovaMood;
  text: { en: string; zh: string };
}

export interface OutputSpan {
  text: string;
  tone?:
    | "plain"
    | "dim"
    | "cmd"
    | "cyan"
    | "amber"
    | "red"
    | "green"
    | "magenta"
    | "badge-red"
    | "badge-amber"
    | "badge-green"
    | "badge-cyan";
}

export interface TerminalEntry {
  id: string;
  kind: "command" | "output" | "system";
  cwd?: string;
  commandText?: string;
  lines: OutputSpan[][];
}

export interface VirtualFile {
  path: string;
  name: string;
  kind: "text" | "pcap" | "env" | "json" | "skill" | "cert";
  sizeBytes: number;
  modifiedAt: string;
  /** Raw content (may contain real invisible Unicode Tag characters for forensic inspection). */
  content: string;
  /** Optional readable description shown in sidebar tooltip. */
  summary: { en: string; zh: string };
}

export interface CertMetadata {
  path: string;
  subject: string;
  issuer: string;
  serialHex: string;
  notBefore: string;
  notAfter: string;
  actualHsmSignedAt: string;
  basicConstraints: string;
  san: string[];
  fingerprintSha256: string;
  customOid?: string;
  suspicious: boolean;
  backdatedNote?: string;
}

export interface PcapFrame {
  frameNo: number;
  timestamp: string;
  protocol: "TCP" | "TLS" | "DNS" | "UDP" | "HTTPS";
  src: string;
  dst: string;
  dstHost: string;
  length: number;
  summary: string;
  headers: Record<string, string>;
  payloadAscii: string;
  hexPreview: string;
  suspicious: boolean;
}

export interface SocketRow {
  proto: "TCP" | "UDP";
  localAddr: string;
  remoteAddr: string;
  remoteHost: string;
  state: "LISTEN" | "ESTABLISHED" | "ACTIVE";
  pid: number;
  process: string;
  suspicious: boolean;
}

export interface GameState {
  caseId: CaseId;
  cwd: string;
  clockSeconds: number;
  evidence: EvidenceId[];
  commandCount: number;
  novaMood: NovaMood;
  novaMessages: NovaMessage[];
  quarantinedServices: string[];
  probedServices: string[];
  ending: EndingId | null;
  startedAtMs: number;
  finishedAtMs: number | null;
}
