import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";

const INTRODUCTION = "LLM Guardrail checks messages before they reach your AI, and checks the responses that come back.\n\nSet rules for private information and unsafe requests. Test a prompt, review the result, and see why it was allowed or blocked.";
const GUIDE = [
  {
    match: /\b(privacy|private|data|pii|personal|redact\w*|logs?|logging|logged|stor(?:e|ed|es|age|ing))\b/i,
    answer: "Your workspace rules can block sensitive information or redact it before a message reaches the model.\n\nLogging and storage depend on your deployment settings. Private mode uses local Ollama inference and omits raw blocked prompts from its audit records. Use sample data in the public demo.",
  },
  {
    match: /\b(model\w*|provider\w*|openai|claude|anthropic|gemini|groq|grok|xai|ollama|local|host\w*)\b/i,
    answer: "Connect hosted providers such as OpenAI, Anthropic, Gemini, Groq, and xAI, or run a local model with Ollama. OpenAI-compatible services are supported too.\n\nAvailable models depend on your deployment. Your workspace policy controls which provider and model receive a request.",
  },
  {
    match: /\b(skill\w*|agent\w*|instruction\w*)\b/i,
    answer: "Skill Guard scans agent instruction files for risky commands, exposed credentials, and suspicious instructions.\n\nYou can save drafts, review findings, and manage versions before distribution. These checks support review; they do not guarantee that a skill is safe.",
  },
  {
    match: /\b(rule\w*|polic\w*|block\w*|safe\w*|secur\w*|protect\w*|inject\w*)\b/i,
    answer: "Rules check for exposed credentials, private information, prompt injection, and restricted content. Depending on your policy, a message can be allowed, redacted, warned about, or blocked.\n\nTest representative prompts in the Playground and review the decisions in Request logs. Checks can make mistakes, so review results before relying on a policy.",
  },
  {
    match: /\b(start\w*|setup|set\s+up|begin\w*|try|demo|account|sign[\s-]*(?:up|in)|log[\s-]*in|use)\b/i,
    answer: "Create an account or sign in, then open the LLM Playground and send a sample prompt. You will see the response and the gateway's input and output decisions.\n\nAdjust your rules in Policies. To explore with sample data first, open More options below and choose Use demo account.",
  },
  {
    match: /^(?:what (?:is|are) (?:llm )?guardrails?|what (?:can|does) (?:it|this|guardrail) do|(?:about|explain) (?:llm )?guardrails?|overview|features)[?.!]?$/i,
    answer: INTRODUCTION,
  },
];
const FALLBACK = "This is a short product guide, so it cannot answer that question yet.\n\nTry asking about private data, supported models, agent skills, workspace rules, or getting started. For a model conversation, sign in and open the LLM Playground.";

export default function AuthWelcome() {
  const [reply, setReply] = useState({ question: "What is LLM Guardrail?", answer: INTRODUCTION, revision: 0 });
  const [draft, setDraft] = useState("");
  const [visibleWords, setVisibleWords] = useState(0);
  const [validation, setValidation] = useState("");
  const questionInput = useRef<HTMLInputElement>(null);
  const words = useMemo(() => reply.answer.match(/\S+\s*/g) || [], [reply.answer]);
  const done = visibleWords >= words.length;

  useEffect(() => {
    if (done) return;
    const previousWord = words[visibleWords - 1] || "";
    const delay = visibleWords === 0 ? 450 : /[.!?]\s*$/.test(previousWord) ? 320 : 110;
    const timer = window.setTimeout(() => setVisibleWords(count => count + 1), delay);
    return () => window.clearTimeout(timer);
  }, [visibleWords, done, reply.revision, words]);

  function askQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question) {
      setValidation("Enter a question about Guardrail.");
      questionInput.current?.focus();
      return;
    }
    const answer = GUIDE.find(item => item.match.test(question))?.answer || FALLBACK;
    setReply(current => ({ question, answer, revision: current.revision + 1 }));
    setVisibleWords(0);
    setDraft("");
    setValidation("");
    questionInput.current?.focus();
  }

  return (
    <section className="gr-auth-introduction" aria-label="About LLM Guardrail">
      <p className="gr-auth-question">{reply.question}</p>
      <div className="gr-auth-answer-heading">
        <span>LLM Guardrail <span className="gr-auth-guide-label">Product guide</span></span>
        {!done && <button type="button" className="gr-auth-playback" onClick={() => setVisibleWords(words.length)} aria-label="Show full introduction">Show all</button>}
      </div>
      <div className="gr-auth-stream-frame" aria-hidden="true">
        <p className="gr-auth-stream-measure">{reply.answer}</p>
        <p className="gr-auth-stream">{words.slice(0, visibleWords).join("")}{!done && <span className="gr-auth-stream-cursor" />}</p>
      </div>
      <p className="gr-auth-sr-only" aria-live="polite" aria-atomic="true">{reply.answer}</p>
      <form className="gr-auth-guide-form" onSubmit={askQuestion}>
        <label htmlFor="gr-guide-question">Ask about Guardrail</label>
        <div className="gr-auth-composer">
          <input ref={questionInput} id="gr-guide-question" name="guide_question" type="text" value={draft} onChange={event => { setDraft(event.target.value); setValidation(""); }} placeholder="Privacy, models, getting started…" maxLength={240} autoComplete="off" enterKeyHint="send" aria-describedby="gr-guide-hint" aria-invalid={Boolean(validation)} />
          <button type="submit">Ask</button>
        </div>
        <p id="gr-guide-hint" className="gr-auth-guide-hint" aria-live="polite">{validation || "Short answers about the product. Sign in to chat with a model."}</p>
      </form>
    </section>
  );
}
