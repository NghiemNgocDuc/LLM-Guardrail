import { useEffect, useState } from "react";

const INTRODUCTION = "LLM Guardrail checks messages before they reach your AI, and checks the responses that come back.\n\nSet rules for private information and unsafe requests. Test a prompt, review the result, and see why it was allowed or blocked.";
const WORDS = INTRODUCTION.match(/\S+\s*/g) || [];

export default function AuthWelcome() {
  const [visibleWords, setVisibleWords] = useState(0);
  const done = visibleWords >= WORDS.length;

  useEffect(() => {
    if (done) return;
    const previousWord = WORDS[visibleWords - 1] || "";
    const delay = visibleWords === 0 ? 650 : /[.!?]\s*$/.test(previousWord) ? 420 : 145;
    const timer = window.setTimeout(() => setVisibleWords(count => count + 1), delay);
    return () => window.clearTimeout(timer);
  }, [visibleWords, done]);

  return (
    <section className="gr-auth-introduction" aria-label="About LLM Guardrail">
      <p className="gr-auth-question">What is LLM Guardrail?</p>
      <div className="gr-auth-answer-heading">
        <span>LLM Guardrail</span>
        {!done && <button type="button" className="gr-auth-playback" onClick={() => setVisibleWords(WORDS.length)} aria-label="Show full introduction">Show all</button>}
      </div>
      <div className="gr-auth-stream-frame" aria-hidden="true">
        <p className="gr-auth-stream-measure">{INTRODUCTION}</p>
        <p className="gr-auth-stream">{WORDS.slice(0, visibleWords).join("")}{!done && <span className="gr-auth-stream-cursor" />}</p>
      </div>
      <p className="gr-auth-sr-only">{INTRODUCTION}</p>
    </section>
  );
}
