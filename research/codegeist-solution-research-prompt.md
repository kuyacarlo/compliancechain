I'm entering "CodeGeist 2026" (Atlassian's annual Forge hackathon) as a SOLO developer. I've already researched the requirements myself — here they are so you don't need to re-derive them:

## HARD REQUIREMENTS (already confirmed)
- Build a Forge app (Atlassian's serverless app platform) integrating at least one Atlassian capability: Jira, Confluence, Jira Service Management, Bitbucket, Teamwork Graph, or Rovo.
- Pick ONE category: (a) Apps for Software Teams, (b) Apps for Business Teams, (c) Apps for Specialized Industries.
- Submission: public install link + instructions for judges, YouTube demo video <5 min (judges won't watch past ~3 min), English description, Devpost form. Deadline Dec 22, 2026.
- Solo entry allowed. $120k prize pool: $15k/$8k/$5k per category + four $1,500 bonus prizes (Best Rovo/Assignable Agents, Best Atlassian MCP app, Best Teamwork Graph integration, Best Marketplace-published app).
- Forge LLM usage is optional and NOT credited — Rovo is the encouraged AI path. Using Rovo modules + Teamwork Graph can stack bonus prizes.
- Theme: "Build with context" — Atlassian's Teamwork Graph connects goals, work, people, decisions, outcomes. Help teams "ship with confidence."

## JUDGING CRITERIA (20% each)
1. Technological Implementation — genuine working non-trivial app, not a shallow wrapper
2. Design — complete coherent product experience
3. Real-world need
4. Innovation
5. Demo video quality

## YOUR TASK: Generate and rank solution ideas

I need you to act as a hackathon strategist + product researcher. Produce a ranked shortlist of 5-8 concrete app ideas I could realistically build SOLO in ~6 weeks, then deep-dive the top 2-3.

For EACH idea, evaluate it against this problem-validation matrix (score each 1-5 with justification):
1. Real — exists in the real world, actually experienced
2. Large — many people hit it, ideally daily/repeat use
3. Significant — matters even if economy tanks
4. Relevant — fits my context (solo dev, Atlassian ecosystem, AI agents)
5. Urgent — what breaks in 5-10 years if unsolved

Also for each idea:
- Define the ICP precisely — and explicitly list who it is NOT for (narrow ICP beats broad)
- One-sentence problem statement in "what problem, for whom" format, simple enough for a 5-year-old
- Which category it fits and which bonus prizes it can realistically stack (Rovo agent modules? MCP server? Teamwork Graph? Marketplace listing?)
- 5 Whys down to the first-principle root cause — not the symptom
- What the app DOES (2-3 core features max — quality over quantity)
- Solo feasibility: can one dev + AI tools ship this? What's the riskiest technical dependency?
- What judges would poke at when they install it

CONSTRAINTS for ideas:
- Must genuinely use Forge + at least one Atlassian integration — not a generic AI wrapper
- Prefer ideas where Teamwork Graph + Rovo agents give a real edge (bonus prize stacking = extra $1,500 paths)
- Avoid: yet-another-Jira-dashboard, meeting summarizers, generic chatbots — likely saturated
- Favor: problems where "organizational context" (who decided what, why, what's blocked) is the actual moat

RESEARCH REQUIREMENTS:
- Study past CodeGeist/Atlassian hackathon winners (CodeGeist 2024/2025 if they exist, plus other Atlassian-sponsored Devpost hackathons) — what won, what judges praised
- Check the Atlassian developer community (community.developer.atlassian.com) for what Forge/Rovo/Teamwork Graph capabilities are actually usable today, known limitations, and what devs are asking for
- Look at Rovo agent / agentConnector / skill / action modules and the rovo:mcp module docs — which are stable enough to build on solo
- Sanity-check demand: search Reddit, HN, r/jira, Atlassian Community for complaints about context loss, stale decisions, cross-team visibility — real pain quotes beat hypotheticals
- Note anything about Marketplace publishing requirements/timeline for the bonus prize

OUTPUT FORMAT:
1. Top 3 ideas ranked, each with: problem statement, ICP + anti-ICP, category, bonus prizes targeted, feature scope (max 3), first-principles root cause, solo risk assessment, demo-video hook (the 30-second wow moment)
2. For the #1 pick: a draft PRD skeleton (Problem / Measures of Success / Scope / User story) and a suggested 90-second pitch narrative following "start small, go big" structure
3. A "what NOT to build" list with reasons
4. Sources cited for all claims
