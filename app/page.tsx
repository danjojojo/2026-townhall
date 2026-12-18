"use client";

import { useEffect, useRef, useState } from "react";
import { choices, cleanName, generateIdCard, questions, type Choice } from "./quiz";
import Result from "./result";

function Forward() {
  return (
    <svg aria-hidden="true" width="22" height="18" viewBox="0 0 22 18" fill="currentColor">
      <path d="M11 0h4v3h3v3h3v6h-3v3h-3v3h-4v-4h3v-3H0V7h14V4h-3z" />
    </svg>
  );
}

export default function Home() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<Choice[]>([]);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const main = useRef<HTMLElement>(null);
  const quiz = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const question = questions[step];
  const finished = step === questions.length;

  useEffect(() => {
    if (step >= 0) (quiz.current ?? main.current)?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);

  function tone(hz: number) {
    const context = audio.current;
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = hz;
    gain.gain.value = 0.035;
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.14);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.15);
  }

  function move(next: number) {
    if (sound) tone(next > step ? 660 : 330);
    setStep(next);
    if (next < 0) requestAnimationFrame(() => input.current?.focus());
  }

  function restart(next: number) {
    setAnswers([]);
    move(next);
  }

  return (
    <>
      <header className="mast">
        <div className="brand">
          <svg width="36" height="30" viewBox="0 0 12 10" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M2 0h1v1H2zm7 0h1v1H9zM3 1h1v1h4V1h1v1h1v1h1v1h1v4h-1V6h-1v2H2V6H1v2H0V4h1V3h1V2h1zM3 4v2h2V4zm4 0v2h2V4zM2 9h3v1H2zm5 0h3v1H7z" />
          </svg>
          <span>Cyberpunk <b>{"//"}</b> Dev Registry</span>
        </div>
        <button className="audio" aria-label="Sound effects" aria-pressed={sound}
          onClick={() => {
            if (!sound) {
              audio.current ??= new AudioContext();
              void audio.current.resume();
              tone(523);
            }
            setSound(!sound);
          }}>
          <svg width="22" height="20" viewBox="0 0 22 20" fill="currentColor" aria-hidden="true">
            <path d="M1 7h4l6-6v18l-6-6H1z" />
            <path d={sound ? "M14 6q4 4 0 8m3-11q7 7 0 14" : "M14 7l6 6m0-6l-6 6"} stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
          <span>Sound {sound ? "on" : "off"}</span>
        </button>
      </header>
      <main ref={main} tabIndex={-1} aria-label={finished ? "Your Dev ID" : "Dev Archetype Quiz"}>
        {step === -1 ? (
          <div className="intro">
            <div className="scene" aria-hidden="true" />
            <div className="entry">
              <h1>Dev<span className="cursor" aria-hidden="true" /><br /><em>Archetype</em><br />Quiz</h1>
              <p>Answer 5 questions to discover your archetype and unlock your Dev ID card.</p>
              <form onSubmit={(e) => {
                e.preventDefault();
                const cleaned = cleanName(name);
                if (!cleaned) {
                  setError(!name.trim() ? "Enter your name to start." : "Use 1–24 characters. Start with a letter or digit. Only spaces, hyphens, apostrophes and periods are also allowed.");
                  input.current?.focus();
                  return;
                }
                setName(cleaned);
                move(0);
              }}>
                <label htmlFor="name">Your name</label>
                <div className="field">
                  <svg width="20" height="20" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
                    <path d="M3 0h4v1h1v3H7v1H3V4H2V1h1zm0 6h4v1h2v1h1v2H0V8h1V7h2z" />
                  </svg>
                  <input ref={input} id="name" autoComplete="nickname" value={name} placeholder="Enter your name" aria-invalid={!!error} aria-describedby={error ? "error" : undefined}
                    onChange={(e) => {
                      if (answers.length) setAnswers([]);
                      setName(e.target.value);
                      setError("");
                    }} />
                </div>
                {error && <p role="alert" id="error">{error}</p>}
                <button className="ts-button">Start quiz <Forward /></button>
              </form>
            </div>
          </div>
        ) : finished ? (
          <Result card={generateIdCard(name, answers)} onRetake={() => restart(0)} onChangeName={() => restart(-1)} />
        ) : (
          <form className="question" key={step} ref={quiz} tabIndex={-1}
            aria-labelledby="question-number question-prompt"
            onKeyDown={(event) => {
              if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
              if (event.key === "Escape") {
                move(step - 1);
                return;
              }
              const choice = choices.find((letter) => letter === event.key.toUpperCase());
              if (choice) {
                event.preventDefault();
                const option = event.currentTarget.querySelector<HTMLInputElement>(`input[value="${choice}"]`);
                option?.focus();
                option?.click();
              }
            }}
            onSubmit={(event) => {
              event.preventDefault();
              if (answers[step]) move(step + 1);
            }}>
            <div className="quiz-hud">
              <span className="quiz-avatar" aria-hidden="true" />
              <span className="quiz-player">{name}</span>
              <span className="counter" id="question-number">Question {step + 1} / {questions.length}</span>
            </div>
            <div className="track" aria-hidden="true">
              {questions.map(({ prompt }, i) => <span key={prompt} className={i === step ? "current" : i < step ? "filled" : ""} />)}
            </div>
            <fieldset>
              <legend id="question-prompt">{question.prompt}</legend>
              {choices.map((choice, index) => (
                <label key={choice}>
                  <input type="radio" name="answer" value={choice} aria-keyshortcuts={choice} required checked={answers[step] === choice}
                    onChange={() => {
                      const next = [...answers];
                      next[step] = choice;
                      setAnswers(next);
                      if (sound) tone(440);
                    }} />
                  <span>{choice}</span>{question.options[index]}
                </label>
              ))}
            </fieldset>
            <div className="controls">
              <button type="button" className="back" aria-keyshortcuts="Escape" onClick={() => move(step - 1)}><Forward /> Back</button>
              <button className="ts-button" disabled={!answers[step]}>
                {step === questions.length - 1 ? "Reveal ID" : "Next"} <Forward />
              </button>
            </div>
          </form>
        )}
      </main>
    </>
  );
}
