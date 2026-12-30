"use client";

import { useState } from "react";
import { track } from "@/lib/track";

type Props = { email: string; linkedin: string; linkedinLabel: string; github: string; githubLabel: string };

/** Phone only: the postcard as one compact card, stamp on the corner, links in rows. */
export default function AppPostcard({ email, linkedin, linkedinLabel, github, githubLabel }: Props) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      track("copy_email");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the address is on the card to copy by hand.
    }
  };
  return (
    <div className="ma-contact">
      <div className="ma-card">
        <div className="ma-pstamp" aria-hidden="true"><div>Malaysia<br />2026</div></div>
        <div className="ma-msg">
          Hello from Kuala Lumpur!
          <br /><br />
          If you&apos;re hiring a software engineer, or just want to talk about a system you need, I&apos;d love to hear about it.
          <p className="ma-sign">Nik</p>
        </div>
        <div className="ma-links">
          <a href={`mailto:${email}`}>{email}<span>Email</span></a>
          <a href={linkedin} target="_blank" rel="noopener noreferrer">{linkedinLabel}<span>Open</span></a>
          <a href={github} target="_blank" rel="noopener noreferrer">{githubLabel}<span>Open</span></a>
          <p>Kuala Lumpur, Malaysia</p>
        </div>
      </div>
      <div className="ma-cta">
        <a className="ma-btn" href={`mailto:${email}`} data-track="button_email">Email me</a>
        <button type="button" className="ma-btn line" onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy email"}</button>
      </div>
    </div>
  );
}
