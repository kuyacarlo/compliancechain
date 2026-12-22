---
marp: true
theme: compliancechain
paginate: false
size: 16:9
html: true
---


<!-- NOTE: Cover. Logo only. The narrator names the product and the category. -->

<div class="slide logo-slide">
  <div class="cover-lockup"><img src="assets/logos/compliancechain-mark.png" alt="ComplianceChain"><span class="wordmark">ComplianceChain</span></div>
</div>

---

<!-- NOTE: Thesis. A release is done, but the evidence isn't. -->

<div class="slide">
  <h1 class="thesis">The release is done.<br>The evidence <span class="accent">isn't</span>.</h1>
  <p class="sub">Jira checks one issue at a time. Release evidence spans tickets, current SOPs, and independent review.</p>
</div>

---

<!-- NOTE: The concrete scene. CLSD-10 shows Release gate FAIL with seven blocking flags. -->

<div class="slide">
  <h1 class="statement"><span class="status">7 blocking flags</span><br>on one release.</h1>
  <p class="statement-sub">CLSD-10 is one release container with three production changes.</p>
</div>

---

<!-- NOTE: Four failures. The exact failure modes the gate checks. -->

<div class="slide">
  <div class="fail-grid">
    <div class="fail-item">Stale SOPs</div>
    <div class="fail-item">Self-approvals</div>
    <div class="fail-item">Predated approvals</div>
    <div class="fail-item">Missing sign-offs</div>
  </div>
</div>

---

<!-- NOTE: Logo reprise. A beat before the solution. -->

<div class="slide logo-slide">
  <div class="cover-lockup"><img src="assets/logos/compliancechain-mark.png" alt="ComplianceChain"><span class="wordmark">ComplianceChain</span></div>
</div>

---

<!-- NOTE: Solution. Compliance validity is one cross-object invariant, computed by code. -->

<div class="slide">
  <div class="eq">
    <div class="eq-terms">
      <span class="eq-term">Ticket</span>
      <span class="eq-op">+</span>
      <span class="eq-term">current SOP</span>
      <span class="eq-op">+</span>
      <span class="eq-term">independent reviewer</span>
    </div>
    <div class="eq-result"><span class="op">=</span>deterministic verdict.</div>
  </div>
</div>

---

<!-- NOTE: Live product and value. CLSD-10 fails on cited evidence. -->

<div class="slide">
  <div class="start-grid">
    <div class="start-copy">
      <h2 class="start-title">START HERE: CLSD-10</h2>
      <div class="start-lines">
        <p class="start-line"><strong>Release gate: FAIL.</strong> 7 blocking flags.</p>
        <p class="start-line">CLSD-11: stale SOP v1, self-approved by its reporter.</p>
        <p class="start-line">CLSD-12: no approval. Every line cites its source.</p>
      </div>
    </div>
    <div class="shot-frame"><img src="assets/img/cc-panel.png" alt="ComplianceChain Evidence Chain Inspector on CLSD-10 showing Release gate FAIL"></div>
  </div>
</div>

---

<!-- NOTE: How it works. Three deterministic checks: Ticket, current SOP, independent reviewer. -->

<div class="slide">
  <div class="how-arch">
    <div class="how-col">
      <div class="how-top">Read</div>
      <p class="how-bottom">Issue, SOP, and approval comments, as the user.</p>
    </div>
    <div class="how-col">
      <div class="how-top">Check</div>
      <p class="how-bottom">accountId, timestamps, and versions. Zero LLM in the verdict path.</p>
    </div>
    <div class="how-col">
      <div class="how-top">Explain</div>
      <p class="how-bottom">Rovo formats the verdict. It never decides it.</p>
    </div>
    <div class="how-col">
      <div class="how-top">Act</div>
      <p class="how-bottom">Remediation waits for a human click.</p>
    </div>
  </div>
</div>

---

<!-- NOTE: Agent positioning. Audit Readiness Agent calls the deterministic tool and returns the same cited verdict. -->

<div class="slide center">
  <h2 class="agent-title">Code decides. Rovo formats.</h2>
  <div class="shot-frame agent-shot"><img src="assets/img/cc-agent.png" alt="Audit Readiness Agent answering in Rovo Chat with a cited Audit Verdict FAIL"></div>
</div>

---

<!-- NOTE: Stats and proposed impact. A failing release and a clean release, both caught on cited evidence. -->

<div class="slide">
  <h1 class="statement">7 flags on one release.<br>Every one <span class="accent">cited</span>.</h1>
  <p class="statement-sub">3 issues in CLSD-10 · 0 flags on clean CLSD-14, PASS · manual evidence prep becomes one deterministic gate.</p>
</div>

---

<!-- NOTE: Closing. Callback to the opening line. -->

<div class="slide center">
  <h1 class="close-line">The release is done.<br>Now the evidence <span class="accent">is too</span>.</h1>
  <p class="close-tag">Proof before ship.</p>
</div>

---

<!-- NOTE: Logo close. Thank you. -->

<div class="slide logo-slide">
  <div class="cover-lockup"><img src="assets/logos/compliancechain-mark.png" alt="ComplianceChain"><span class="wordmark">ComplianceChain</span></div>
</div>
