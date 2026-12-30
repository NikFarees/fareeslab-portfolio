"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import Emblem from "./Emblem";

type Props = { email: string; linkedin: string; linkedinLabel: string; github: string; githubLabel: string };

export default function Postcard({ email, linkedin, linkedinLabel, github, githubLabel }: Props) {
  const [turned, setTurned] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      track("copy_email");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the address is still on the card to copy by hand.
    }
  };

  return (
    <>
      <div className="post-wrap">
        <div className={`postcard ${turned ? "turned" : ""}`}>
          <div className="pc-face pc-back">
            <div className="msg">
              Hello from Kuala Lumpur!
              <br />
              <br />
              If you&apos;re hiring a software engineer, or just want to talk about a system you need, I&apos;d love to hear about it.
              <p className="sign">Nik</p>
            </div>
            <div className="addr">
              <div className="pstamp">
                <div>
                  <Emblem className="" />
                  Malaysia
                  <br />
                  2026
                </div>
              </div>
              <div className="postmark"><Postmark /></div>
              <div className="lines">
                <p><a href={`mailto:${email}`}>{email}</a></p>
                <p><a href={linkedin} target="_blank" rel="noopener noreferrer">{linkedinLabel}</a></p>
                <p><a href={github} target="_blank" rel="noopener noreferrer">{githubLabel}</a></p>
                <p>Kuala Lumpur, Malaysia</p>
              </div>
            </div>
          </div>
          <div className="pc-face pc-front" aria-hidden="true">
            <p className="greet">Greetings from</p>
            <p className="city">Kuala<br />Lumpur</p>
            <svg viewBox="0 0 420 260" fill="none" stroke="#C9A961" strokeWidth="2">
              <path d="M0 258 H420" />
              <path d="M40 258 V170 H70 V258 M90 258 V130 H118 V258 M300 258 V150 H330 V258 M350 258 V190 H390 V258" />
              <path d="M160 258 V70 L168 50 L176 70 V258 M168 50 V10" />
              <path d="M216 258 V70 L224 50 L232 70 V258 M224 50 V10" />
              <path d="M176 140 H216 M176 146 H216" />
              <path d="M260 258 V100 L266 92 L272 100 V258 M266 92 V60 M266 66 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0" />
            </svg>
          </div>
        </div>
      </div>
      <div className="pc-actions">
        <a className="pill" href={`mailto:${email}`} data-track="button_email">Email me</a>
        <button className="pill line" onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy email"}</button>
        <button className="pill line turn-card" onClick={() => { track("turn_postcard"); setTurned((t) => !t); }}>
          {turned ? "Turn it back" : "Turn the postcard over"}
        </button>
      </div>
    </>
  );
}

function Postmark() {
  return (
    <svg width="230" height="110" viewBox="0 0 230 110" filter="url(#ink)" aria-hidden="true">
      <defs>
        <path id="pm-ring" d="M 18 55 A 37 37 0 1 1 92 55 A 37 37 0 1 1 18 55" />
      </defs>
      <circle cx="55" cy="55" r="46" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="55" cy="55" r="33" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <text className="svg-label" fontSize="9.5" letterSpacing="1.6" fill="currentColor">
        <textPath href="#pm-ring">KUALA LUMPUR · MALAYSIA ·</textPath>
      </text>
      <text className="svg-label" x="55" y="60" textAnchor="middle" fontSize="13" fill="currentColor">2026</text>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M120 ${40 + i * 10} q 12 -6 24 0 t 24 0 t 24 0 t 24 0`} fill="none" stroke="currentColor" strokeWidth="1.6" />
      ))}
    </svg>
  );
}
