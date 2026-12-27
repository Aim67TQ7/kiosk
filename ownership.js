// A request for ongoing work is a prompt to clarify ownership, never an assignment.
(function (root) {
  'use strict';

  const system = /\b(?:AI|LLM|(?:you|I|we) (?:built|created|developed|shipped) (?:the |an? |our )?(?:[\w-]+ ){0,5}(?:assistant|workflow|agent)|chatbot|copilot|agentic|AI[- ]?agent|model (?:deployment|monitoring|inference|pipeline)|automation|automated workflow|AI workflow|prompt pipeline|bot|RAG pipeline)\b/i;
  const direct = /\b(?:(?:can|could|will|would) you|please|we (?:need|want|expect) you to|you(?:'ll|’ll| will| now| should| are|’re|'re| need to)|your (?:job|responsibility|role) is|assign(?:ed|ing) (?:this|it) to you)\b/i;
  const recurring = /\b(?:take over|own(?:ership of)?|be responsible for|in charge of|point (?:of contact|person)|ongoing|on[- ]call|every|each|daily|weekly|monthly|nightly|after (?:launch|go[- ]live)|going forward|from now on|long[- ]term|permanent(?:ly)?|continue to|keep|maintain)\b/i;
  const declined = /\b(?:not|never|don['’]t|doesn['’]t|no longer|won['’]t|shouldn['’]t|can['’]t|cannot|someone else|instead of you|no need|ignore|disregard)\b/i;
  const roles = [
    ['Production support', /\b(?:on[- ]call|monitor(?:ing)?|failed runs?|failures?|alerts?|incident response|outages?|troubleshoot(?:ing)?|pager|support tickets?|production support|triage)\b/i,
      'Name a support owner, escalation path and coverage window before launch.'],
    ['Data quality', /\b(?:clean(?:ing)? (?:up )?(?:the )?data|data quality|bad records?|duplicate records?|data cleanup|missing fields?|input validation|source data)\b/i,
      'Identify who can correct the source records and who verifies the fix.'],
    ['Security review', /\b(?:security (?:reviews?|approvals?|sign[- ]?off)|access (?:requests?|reviews?|controls?)|permission changes?|compliance reviews?)\b/i,
      'Confirm the authorized reviewer and document who grants access.'],
    ['Training', /\b(?:training|train|onboard(?:ing)?|office hours|user education)\b/i,
      'Assign a training owner and agree who updates the material when the workflow changes.'],
    ['Model evaluation', /\b(?:evals?|evaluations?|model accuracy|model drift|quality checks?|test sets?|retrain(?:ing)?|response quality)\b/i,
      'Agree on an evaluation owner, acceptance criteria and a review schedule.']
  ];

  function fresh(m) {
    return String(m.body ?? '').slice(0, 8000)
      .split(/^\s*(?:On [^\n]+ wrote:|---+\s*Original Message\s*---+|--[ \t]*$)/im)[0]
      .replace(/^[ \t]*>.*$/gm, '');
  }

  root.ownershipFor = function ownershipFor(messages) {
    if (!Array.isArray(messages) || !messages.length) return null;
    const latest = messages[messages.length - 1];
    if (!latest || latest.outgoing) return null;
    const recent = messages.slice(-4).filter(Boolean);
    if (!recent.some(m => system.test(String(m.subject ?? '').slice(0, 200)) || system.test(fresh(m)))) return null;
    const sentences = fresh(latest).split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean);
    for (let i = sentences.length - 1; i >= 0; i--) {
      const trigger = sentences[i];
      if (declined.test(trigger)) return null;
      if (!direct.test(trigger) || !recurring.test(trigger) || trigger.length > 320) continue;
      // Prefer a specific duty over generic monitoring when both occur.
      const matches = roles.filter(([, pattern]) => pattern.test(trigger));
      if (!matches.length) continue;
      const [role, , next] = matches[matches.length - 1];
      return { role, trigger, next };
    }
    return null;
  };
})(window);
