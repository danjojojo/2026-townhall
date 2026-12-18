"use client";

import { useState, type PointerEvent } from "react";
import { attributes, type generateIdCard } from "./quiz";
import styles from "./result.module.css";

type ResultProps = {
  card: ReturnType<typeof generateIdCard>;
  onRetake: () => void;
  onChangeName: () => void;
};

function tilt(event: PointerEvent<HTMLDivElement>) {
  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  target.style.setProperty("--pitch", `${(0.5 - y) * 8}deg`);
  target.style.setProperty("--yaw", `${(x - 0.5) * 9}deg`);
  target.style.setProperty("--light", `${x * 100}% ${y * 100}%`);
}

function reset(event: PointerEvent<HTMLDivElement>) {
  for (const key of ["--pitch", "--yaw", "--light"]) {
    event.currentTarget.style.removeProperty(key);
  }
}

function Portrait() {
  return (
    <svg className={styles.portrait} viewBox="0 0 100 116" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="50" cy="50" r="33" opacity=".55" />
      <path d="M2 65h96M15 27v61m70-61v61" strokeDasharray="3 4" opacity=".5" />
      <g fill="#100e21" strokeLinejoin="round">
        <path d="M-2 117q4-24 36-32l5-20h22l5 20q32 8 36 32Z" />
        <path d="m34 85 16 11 16-11M28 57l-1-15 4-12 10-8 14-2 13 6 6 15-2 18-10 13-12 6-12-6Z" />
        <path d="m28 45 12-10 12 3 10-6 11 12" />
      </g>
      <path d="M39 51h7m8 0h7" strokeWidth="2.5" className={styles.eyes} />
      <path d="M6 16V6h10m68 0h10v10M6 100v10h10m68 0h10v-10" />
    </svg>
  );
}

export default function Result({ card, onRetake, onChangeName }: ResultProps) {
  const { name, idNumber, archetype, secondary, prophecy } = card;
  const [office, setOffice] = useState(false);

  return (
    <section className={styles.result} data-build={archetype.id} data-office={office} aria-label="Your developer ID">
      <button
        className={styles.mode}
        type="button"
        role="switch"
        aria-checked={office}
        onClick={() => setOffice(!office)}
      >
        Office Mode
      </button>
      <div
        className={styles.stage}
        onPointerMove={tilt}
        onPointerDown={tilt}
        onPointerLeave={reset}
        onPointerCancel={reset}
        onPointerUp={(event) => { if (event.pointerType !== "mouse") reset(event); }}
      >
        <article className={styles.card}>
          <header className={styles.registry}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="m12 2 10 5v10l-10 5-10-5V7Zm0 20V12L2 7m10 5 10-5M7 4.5l10 5v5" />
            </svg>
            CYBERPUNK DEV REGISTRY
            <span>2026</span>
          </header>
          <div className={styles.identity}>
            <Portrait />
            <div>
              <div className={styles.id}>{idNumber}</div>
              <h1>{name.toUpperCase()}</h1>
              <h2>{archetype.title}</h2>
              {archetype.role}
            </div>
          </div>
          <p>{archetype.description}</p>
          {secondary && (
            <p className={styles.secondary}>Secondary build: <strong>{secondary.title}</strong></p>
          )}
          <ul className={styles.stats} aria-label="Attributes">
            {attributes.map(({ id, label, alias }) => {
              const score = card.attributes[id as keyof typeof card.attributes];
              return (
                <li key={id}>
                  <div>{label} <span>/ {alias}</span></div>
                  <b>{score}<span>/10</span></b>
                  <div className={styles.track} aria-hidden="true">
                    <div style={{ width: `${score * 10}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <blockquote className={styles.prophecy}>
            <div>Prophecy <span>{prophecy.id}</span></div>
            “{prophecy.text}”
          </blockquote>
        </article>
      </div>
      <div className={styles.arm} aria-hidden="true" />
      <div className={styles.actions}>
        <button type="button" onClick={onRetake}>
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true">
            <path d="M3 3v7h7M3 10a9 9 0 1 1 1 7" />
          </svg>
          Retake
        </button>
        <button type="button" onClick={onChangeName}>Change name</button>
      </div>
    </section>
  );
}
