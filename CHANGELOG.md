# Changelog — Web Security Scanner (WSS)

All notable changes to the Web Security Scanner project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased] — Current Development (v2.1+)

### Added
- **Node.js Aralık 2026 Güvenlik Bülteni (Placeholder)**: Node.js v26.14.0 / v24.24.0 / v22.24.0 altı sürümler için HIGH severity advisory (CVE'ler 9 Aralık 2026'da yayınlanacak) - `sast_engine.py` remediation ve `deep_sast_engine.py` NODE-ADV-011 kuralı eklendi.
- **Offline Passive HAR Auditor** (`har_analyzer.py`): Zero-traffic security audit of browser/proxy `.har` files for missing CSP/HSTS/XFO/XCTO headers, weak cookie flags (HttpOnly/Secure/SameSite), CORS with credentials, query/body secrets, shadow/debug endpoints (`swagger`, `actuator`, `.git`, `.env`, `.map`), and 5xx stack traces.
- **7-Question Triage & Validation Gate** (`ai_orchestrator.py` & `report_exporter.py`): Deterministic 7-point validation (scope, security impact, reproducible evidence, actionable flaw, beyond banner-only, chain amplifiable, non-duplicate) producing `confirmed` / `needs_validation` / `hardening_note` / `out_of_scope` verdicts.
- **Compound Risk Chain Detection**: Automated correlation of compound exploit chains (OAuth+Redirect ATO, CORS+Session Theft, SSRF+IMDSv1, DOM XSS+CSP, Prompt Injection+MCP Shell).
- **Bugcrowd VRT (P1–P5) & HackerOne Markdown Exporter** (`report_exporter.py`): VRT-aware severity mapping, CVSS v3.1 estimates, executive roadmap Markdown.
- **Local Defensive MCP Server** (`mcp_server.py`): JSON-RPC 2.0 stdio server exposing `wss_sast_scan`, `wss_cve_check`, `wss_analyze_har`, `wss_scan_history`, `wss_triage_and_report`, `wss_rules_lookup` for Claude Code, OpenClaw, Cursor, PhpStorm/VS Code.
- **Fail-Closed Scope Policy** (`safety_guard.py`): `ScopePolicy` class parsing `scope.json` and `scope.md` with strict allow/deny host lists, path exclusions, and HTTP method restrictions.
- **Comprehensive PII Sanitization** (`redaction.py`): Email, phone, SSN, credit card, national ID (TCKN), IBAN redaction alongside existing API key/JWT/PEM masking.
- **Scan History Regression Tracking** (`scan_history.py`): `REGRESSION (Reopened)` label for findings that were fixed then reappear in later scans.
- **18 New Deep SAST Rules** (`deep_sast_engine.py`):
  - Next.js: `NEXT-001` (Image Optimizer SSRF), `NEXT-002` (Server Action Mass Assignment), `NEXT-003` (Unsafe `postMessage`)
  - Laravel: `LARAVEL-001` (`$guarded = []`), `LARAVEL-002` (Blade `{!! !!}`), `LARAVEL-003` (Unsafe `unserialize`)
  - Spring/ASP.NET/SAML: `FW-001` (Actuator exposure), `FW-002` (ViewState MAC), `FW-003` (SAML signature), `FW-004` (Unsafe deserialization)
  - AI/RAG/MCP: `AI-SEC-006` (RAG tenant isolation), `AI-SEC-007` (Indirect prompt injection), `AI-SEC-008` (Bounded agent loops), `AI-SEC-009` (MCP tool shell injection), `AI-SEC-010` (LLM DOM XSS)
  - Cloud/IaC: `CLOUD-001` (S3 public ACL), `CLOUD-002` (EC2 IMDSv1), `CLOUD-003` (Wildcard IAM), `CLOUD-004` (GitHub Actions OIDC trust), `CLOUD-005` (Insecure gRPC)
  - Crypto/Timing: `CRYPTO-006` (Predictable PRNG), `CRYPTO-007` (Non-constant-time comparison)
- **WordPress Ultimate Member CVE-2026-134481** (`PHP-ADV-035`): CVSS 9.8 PHP Object Injection / RCE detection for `<= 2.14.1`.
- **Claude-BugHunter Attribution**: Defensive adaptation of 681 HackerOne report patterns integrated into deterministic engines.

### Changed
- **Capability Matrix** updated: SAST rules 146 → 164, categories 28 → 33.
- **Built on Giants' Shoulders** table: Claude-BugHunter (~70% overall repo), PentAGI (88% applicable scope), Claude-Red (~48% overall repo) with accurate English descriptions.
- **README** translated to English for all project attribution rows.

### Fixed
- `ScopePolicy` wildcard host matching (`*.example.com` now correctly matches subdomains only).
- Markdown scope list parsing (supports `-`, `*`, numbered lists).
- Triage gate `chain_candidate` keyword expansion (SQLi, RCE, upload, LFI, IDOR).

---

## [2.0.0] — 2026-11-23 — "Upstream Radar" Major Release

### Added
- **Strix Finding-First & Patch-Review Pipeline**: Immutable finding IDs before remediation, context-delegated fixes, automated patch verification (empty diffs, secret leaks, sink regressions).
- **Claude-Red Frontmatter Enforcement**: Strict YAML frontmatter (`name`, `description`) required for all agent skills.
- **7 New NPM CVE Checks**: Automated detection via `js_cve_scanner.py`.
- **DAST Bootstrap Probes**: Pre-scan surface mapping for authenticated contexts.

### Security Advisories (2026-11-23 Radar)
- **8 NPM CVEs** integrated into threat intel.
- **PHP 2026 Advisories** baseline expanded.

---

## [1.9.0] — 2026-11-16 — "Nuxt/SvelteKit/Strix" Release

### Added
- **Nuxt/Nitro `//` Middleware Bypass** (`CVE-2026-128077`): Path normalization enforcement.
- **SvelteKit `reroute` URIError Hardening** (`CVE-2026-128117..123`): `try/catch` around `decodeURI`/`decodeURIComponent`.
- **Strix Caido HTTPQL Grammar** (`usestrix/strix#4719329`): Strict `namespace.field.operator:value` clauses.
- **8 NPM CVEs** added to threat intel.

---

## [1.8.0] — 2026-11-09 — "Web3 / Supply Chain" Release

### Added
- **CVE-2026-62300** `filecoin-pin` detection.
- **Zod Patch Baseline** supply chain check.
- **Lockfile Scanning** for npm/pip/Cargo/Composer/Maven/NuGet/Gem.
- **Unbounded DAG Pinning Check** (`WEB3-PIN-001`).

---

## [1.7.0] — 2026-10-28 — "Results UI Redesign" Release

### Added
- Collapsible module summary in scan results.
- Instant severity/search triage bar.
- 1-line accordion finding cards.
- High-contrast badge tokens for KRITIK/YÜKSEK triage pills.

---

## [1.6.0] — 2026-10-21 — "Next.js Security / SAST Templates" Release

### Added
- **Next.js Nov 2026 Security Release Checks** (`v16.4.5` / `v15.5.29`).
- SAST scanning of `.html/.vue/.ejs` templates, `.min.js` banners, `next.config.*` `cacheComponents` (`NEXT-ADV-006`).

---

## [1.5.0] — 2026-10-14 — "UZEM UI/UX Pro Max" Release

### Added
- Tactical Dark CSS theme.
- Compact module toggle.
- Ethical consent collapse logic.
- Prominent report export toolbar.
- VibeCodedApps vitrin design system, accordion module layout, quick preset pills.

---

## [1.4.0] — 2026-10-07 — "Retire.js / JS CVE Integration" Release

### Added
- **Retire.js & Official JS CVE/Patch Scanner** integrated into SAST and Threat Intel (`js_cve_scanner.py`).
- One-command selective component installer (Lite/Full + browser/Strix/Strix-dind add-ons, flags + interactive, persisted via `.env`).

---

## [1.3.0] — 2026-09-30 — "Strix + Chromium Bundling" Release

### Added
- Strix + Chromium bundled by default in Full installs.
- Docker: cross-platform user home (`~` -> `/workspace:ro`).
- Strix-dind: pre-create `/app/strix_scans` for non-root scanner, dedicated `strix_scans_dind` volume.

---

## [1.2.0] — 2026-09-15 — "AI Red Team Orchestration v7" Release

### Added
- **Real Strix Integration** + evidence-verified AI Red Team pipeline.
- Background AI jobs with operator questions, per-agent models, mentor.
- Robust JSON layer, telemetry, coverage matrix.
- Claude / Azure / Bedrock / Vertex AI / Gemini / OpenRouter / Ollama connectors.

---

## [1.1.0] — 2026-08-20 — "Phase 6E/6F/6G" Release

### Added
- Browser simulation engine: crawler, JS analysis, form injection, clickjacking, session flow.
- Deep SAST: Python AST, JS taint analysis, entropy secrets, 107 total rules.
- NoSQL injection, SSTI, open redirect tests + chaining correlation engine.
- Evidence-driven findings, CVSS, coverage tracking, multi-format reports (MD/JSON/HTML/SARIF/CSV).

---

## [1.0.0] — 2026-07-15 — "Initial Standalone Release"

### Added
- **Zero-dependency local server mode** with passive header inspection (Faz 1).
- **Deep passive scan**: cookies, TLS, robots.txt, mixed content, tech fingerprint.
- **SAST engine**: 42 rules, 10 categories + OSV dependency audit (Faz 2).
- **Active security testing engine** with ethical gate and rate limiting (Faz 3).
- Docker support and web UI configuration for OpenAI-compatible and Vertex/Gemini models.
- Project renamed to **Web Security Scanner** (`web-security-scanner`).
- MIT License.

---

## Legend

| Prefix | Meaning |
|--------|---------|
| `Added` | New features, rules, capabilities |
| `Changed` | Changes in existing functionality |
| `Deprecated` | Soon-to-be removed features |
| `Removed` | Removed features |
| `Fixed` | Bug fixes |
| `Security` | Vulnerability fixes / advisory integrations |

---

> **Source of Truth**: This changelog is derived from `standalone-apps/web-security-scanner` git history.
> For commit-level detail, see `git log --oneline --graph` in that directory.
> Companion rules project: `standalone-apps/vibecoding-security-rules` (synced via `vibe-coded-apps/scripts/sync-skills.mjs`).