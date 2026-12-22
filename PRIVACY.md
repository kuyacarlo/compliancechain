# Privacy Policy — ComplianceChain

Last updated: 2026-12-06

ComplianceChain is an Atlassian Forge app for Jira/Confluence (CodeGeist 2026 submission). It runs on Atlassian's Forge platform.

## Data accessed
When installed, the app reads Jira issue data (fields, comments, labels, issue links) and linked Confluence page metadata/content that the installing user is permitted to access, solely to compute release/compliance evidence checks.

## Data storage
- The app does **not** copy or store personal data in systems outside Atlassian.
- The app does **not** persist personal data (including Atlassian account IDs) in app storage.
- The app may store a small non-personal installation/seed marker (project key, space key, issue keys) in Forge app storage to avoid duplicate demo seeding.
- In-memory caching of Confluence page reads may occur during execution (up to ~60 seconds) and is not persisted beyond 24 hours.

## Data sharing / egress
The app declares no external egress permissions and does not transmit data to third-party services.

## Security
The app runs within Atlassian Forge's sandboxed runtime and uses Atlassian platform APIs with declared scopes.

## Contact
Support / questions: https://github.com/kuyacarlo/compliancechain/issues
