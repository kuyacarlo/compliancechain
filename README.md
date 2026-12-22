<div align="center">

<img src="assets/logo-icon.png" alt="ComplianceChain Logo" width="120" />

# ComplianceChain

**Your release is done — but can you prove it still matches the rules?**

A pre-ship compliance evidence gate for Jira: every ticket audited against current SOP versions and independent review, with stale links, self-approvals, and missing sign-offs flagged — cited, deterministic, and human-approved.

<p>
  <a href="https://developer.atlassian.com/console/install/3d0c95b6-076e-4164-a53d-70512e6f889c?signature=AYABeLUgwkuEA8BlHoLo8K5cI30AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBgb9Gk5aGrNTNIsLpHU5ixQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDLDJgUBYaugLBUbuAAIBEIA77wi4DJVTGK%2FU2FdShtMR%2Bvqxni4S8OuttHfUfxJ7AdlQotVp56UhqrDZetcyViFYZfqzyJ3KCZa%2BjGQAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgE777NFbzbbYYzFlZlF9xDRAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMVgkY1VzL1O1mbhU4AgEQgDs%2BOO7jGURifDkh7NjFG001csh%2BxT05B8gzYAl18jBqJOYor9YfPYTtA2s%2BXG0VyYM5z4UC1hdrikySEQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAd5S6ocdzQ940yw9f0zXxSUAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzEYH82RQKaIW%2BzKXcCARCAO3%2BqQkt639CwGj0b1JoSxyZyLdAVyZmZQeTTcGkSaIRwAg9Xv8sLuGfV%2F3CI3pnp14v2GxejNX70prWeAgAAAAAMAAAQAAAAAAAAAAAAAAAAAL39WFGy2jD77N%2FEM%2FFe%2FSD%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJGIIlJzewgkC4Gq8nsUjik9tF4lPPDvlShBHOYGL%2B3GSOOfHe0Nv%2FFgKHUF2TmRNrmnMlfxOy8fp12q968m8nuylU%3D&product=jira&product=confluence"><img src="https://img.shields.io/badge/Install_on_Atlassian-Jira%20%2B%20Confluence-0052CC?logo=atlassian&logoColor=white" alt="Install on Atlassian" /></a>
  <img src="https://img.shields.io/badge/Atlassian%20Forge-App-0052CC" alt="Forge Badge" />
  <img src="https://img.shields.io/badge/Jira-Issue%20Panel-blue" alt="Jira Badge" />
  <img src="https://img.shields.io/badge/Confluence-SOP%20Versions-blue" alt="Confluence Badge" />
  <img src="https://img.shields.io/badge/Rovo-Agent%20%2B%20MCP-1E88E5" alt="Rovo Badge" />
  <img src="https://img.shields.io/badge/Teamwork%20Graph-Enrichment-2684FF" alt="TWG Badge" />
  <img src="https://img.shields.io/badge/Runtime-Node.js%2024-green" alt="Node Badge" />
  <img src="https://img.shields.io/badge/Hackathon-CodeGeist%202026-orange" alt="Hackathon Badge" />
</p>

</div>

---

## Demo

**Flagged — `CLSD-10` release gate FAIL** (7 blocking flags: stale SOPs, self-approvals)

<img src="assets/demo/panel-flagged.png" alt="Evidence Chain Inspector on CLSD-10 showing Release gate FAIL" width="900" />

| **Clean — `CLSD-14` release gate PASS** | **Rovo agent — `Audit Readiness Agent` verdict table** |
|---|---|
| ![](assets/demo/panel-clean.png) | ![](assets/demo/rovo-agent.png) |

<sub>Live on <code>one-atlas-wywx.atlassian.net</code> — narrated demo video: YouTube link coming soon.</sub>

---

## 🧩 Problem

Regulated teams stall right before release because compliance validity is a **cross-object invariant**: the work item, the current published SOP version, and an independent reviewer. Jira enforces local field rules on one issue at a time, so evidence gets assembled manually days before ship — letting stale SOP links and self-approvals slip through the cracks.

Existing tools record tickets. They do not prove the release still matches the rules.

---

## 🌟 Vision

A release process where "are we compliant?" is answered by the system, not by whoever assembled the evidence folder last. Every gate is deterministic, every flag carries its citation, and no model ever gets to decide pass/fail.

---

## 🎯 Purpose

Built for **CodeGeist 2026** (Atlassian Forge hackathon, *Apps for Specialized Industries*), ComplianceChain merges a Jira evidence panel, Confluence SOP version tracking, Teamwork Graph enrichment, and Rovo agent + MCP surfaces into one app — because regulated teams need the verdict where the release work already happens.

---

## 👥 Target Users

- **Primary — Regulated engineering teams** (fintech, healthtech, ISO/SOC 2 shops) shipping through Jira release tickets: automatic stale-policy and self-approval detection before ship.
- **Secondary — Compliance/audit reviewers**: a cited, per-ticket evidence chain instead of a scramble before every release.

---

## ✨ Features

- **Evidence Chain Inspector (`jira:issuePanel`, UI Kit 2)** — Deterministically audits a Jira issue (or rolls up children of a release epic/container) against linked Confluence SOP pages and approval comments (`compliancechain:approved`). Flags `missing-sop-link`, `stale-sop`, `missing-approval`, `self-approval`, and `approval-predates-sop-update` with cited evidence.
- **Rovo Audit Readiness Agent (`rovo:agent` + `rovo:skill` + `action`)** — Summarizes the deterministic pass/fail verdict and cited flags without re-deciding compliance. Can propose remediation tasks via `propose-remediation-task` when explicitly requested by a user.
- **Pre-Release MCP Gate (`rovo:mcp`)** — Exposes `get-release-evidence` and `verify-release-evidence` for automated release checklists and external MCP clients.
- **One-click Seed Demo Context** — Idempotently creates a Change Control SOP (bumped to v2 after ticket creation), a release container, and 3 flagged child tickets on any fresh site.

---

## 🛠️ Tech Stack

`Atlassian Forge` · `Jira` · `Confluence` · `Rovo` (`agent`/`action`/`skill`/`mcp`) · `Teamwork Graph` · `Model Context Protocol` · `UI Kit 2` · `Node.js 24` · `React` · `JavaScript`

---

## 🏗️ Architecture

- **Deterministic compliance engine (`src/backend/evidence.js`)** — Pass/fail computed solely from `accountId` equality, ISO timestamps, labels, and Confluence page version numbers. **No LLM decides pass/fail.**
- **Permission-filtered reads (`api.asUser()`)** — Zero `asApp()` calls; unreadable SOP pages emit `warn` flags (`sop-page-unreadable`) instead of fabricating evidence
- **TWG enrichment + REST fallback** — Jira/Confluence REST computes every flag reliably; optional Teamwork Graph owner/contributor lookups race an 8-second timeout
- **Runtime** — Node.js 24 (`nodejs24.x`, `arm64`, 256MB); Forge Storage used solely for the idempotent seed flag

### Directory Structure

```
├── manifest.yml                  # Forge app: modules, scopes, Rovo agent + MCP
├── src/
│   ├── resolver.js               # invoke() resolver for the issue panel
│   ├── actions.js                # Rovo agent action handlers
│   └── backend/
│       ├── evidence.js           # deterministic pass/fail check engine
│       ├── jira.js               # Jira REST traversal + rollup
│       ├── confluence.js         # SOP page/version retrieval
│       ├── adf.js                # ADF comment parsing
│       ├── seeder.js             # idempotent demo-context seeder
│       └── twg.js                # Teamwork Graph + timeout fallback
├── test/                         # node --test suites (101 tests)
├── assets/                       # logos + demo screenshot gallery
└── skills/audit-readiness/       # Rovo skill definition
```

---

## 🚀 How to Run Locally

### Prerequisites

- [Node.js 24+](https://nodejs.org/) and [pnpm](https://pnpm.io/)
- [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/) (`npm i -g @forge/cli`)

### Setup

```bash
pnpm install
pnpm test        # 101 unit tests (node --test)
forge lint
forge deploy     # deploy to your Forge environment
# then install on a Jira/Confluence site via Developer Console
```

### Judge quickstart (<90s)

1. Install ComplianceChain on a Jira + Confluence Cloud site.
2. Open any Jira issue → expand the **Evidence Chain** panel → click **Seed Demo Context**.
   - Idempotently creates a Change Control SOP (updated to v2 after ticket creation), a release container, and 3 flagged child tickets (self-approved, stale-SOP, and unapproved).
3. Open the seeded release container — the panel shows **Release gate: FAIL** with cited `stale-sop`, `self-approval`, `approval-predates-sop-update`, and `missing-approval` flags.
4. Click **Ask Audit Agent** to open the **Audit Readiness Agent** in Rovo Chat for a cited summary.
5. *(Optional MCP)* Add `https://mcp.atlassian.com/forge/v1/3d0c95b6-076e-4164-a53d-70512e6f889c` in an MCP client after enabling external MCP access, then invoke `verify-release-evidence`.

---

## 🌐 Deployment

Live production (`v2.10.0`) on the CodeGeist 2026 provisioned site: **https://one-atlas-wywx.atlassian.net** — zero DEV badge.

**[Install ComplianceChain on Jira + Confluence](https://developer.atlassian.com/console/install/3d0c95b6-076e-4164-a53d-70512e6f889c?signature=AYABeLUgwkuEA8BlHoLo8K5cI30AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBgb9Gk5aGrNTNIsLpHU5ixQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDLDJgUBYaugLBUbuAAIBEIA77wi4DJVTGK%2FU2FdShtMR%2Bvqxni4S8OuttHfUfxJ7AdlQotVp56UhqrDZetcyViFYZfqzyJ3KCZa%2BjGQAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgE777NFbzbbYYzFlZlF9xDRAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMVgkY1VzL1O1mbhU4AgEQgDs%2BOO7jGURifDkh7NjFG001csh%2BxT05B8gzYAl18jBqJOYor9YfPYTtA2s%2BXG0VyYM5z4UC1hdrikySEQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAd5S6ocdzQ940yw9f0zXxSUAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzEYH82RQKaIW%2BzKXcCARCAO3%2BqQkt639CwGj0b1JoSxyZyLdAVyZmZQeTTcGkSaIRwAg9Xv8sLuGfV%2F3CI3pnp14v2GxejNX70prWeAgAAAAAMAAAQAAAAAAAAAAAAAAAAAL39WFGy2jD77N%2FEM%2FFe%2FSD%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJGIIlJzewgkC4Gq8nsUjik9tF4lPPDvlShBHOYGL%2B3GSOOfHe0Nv%2FFgKHUF2TmRNrmnMlfxOy8fp12q968m8nuylU%3D&product=jira&product=confluence)** (org-admin consent required for Teamwork Graph scopes).

---

## 👨‍💻 Team

**Team:** Solo entry — built by [@kuyacarlo](https://github.com/kuyacarlo) with AI agents.

---

## 🗺️ Roadmap

- Preset audit templates (SOC 2 Change Control, ISO 27001, MedTech DHF)
- Dedicated Jira project summary panel and JSM release-gate hooks
- Marketplace listing once the pilot workflow stabilizes

---

## Why Forge?

Compliance evidence lives in Jira issues and Confluence pages; reviewers live in the same tools. Forge puts the gate *inside* the issue panel and exposes the same verdict to Rovo and MCP clients — with `asUser` permissions so nobody sees evidence they couldn't already read. In regulated workflows, "the agent summarizes, deterministic code decides" is the only credible architecture, and Forge is what makes that boundary enforceable.

---

## 📜 License

MIT
