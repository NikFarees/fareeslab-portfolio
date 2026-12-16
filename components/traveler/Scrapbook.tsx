import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import ScrapBoard from "./ScrapBoard";
import ProofViewer from "./ProofViewer";
import { certificateTickets, proofs } from "@/data/traveler";

type Tape = "" | "sage" | "butter" | "stripe";
const at = (left: number, top: number, r: number, extra?: CSSProperties) => ({ left, top, "--r": `${r}deg`, ...extra }) as CSSProperties;
const TICKET_TILT = [-1.5, 1, 2, -1, 0.5, -2, 1.5];

/** Paperclip on a scrap that has photos behind it. The keyboard way into the viewer. */
function Clip({ id }: { id: string }) {
  const p = proofs[id];
  if (!p) return null;
  const n = p.photos.length;
  return (
    <button type="button" className="clip" data-proof={id} aria-label={`See ${n} photo${n > 1 ? "s" : ""}: ${p.title}`}>
      <svg viewBox="0 0 24 52" aria-hidden="true">
        <path d="M8 16 V38 a4.5 4.5 0 0 0 9 0 V11 a6.5 6.5 0 0 0 -13 0 V40 a8.5 8.5 0 0 0 17 0 V17" fill="none" stroke="#8E8B84" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <b>{n} photo{n > 1 ? "s" : ""}</b>
    </button>
  );
}

function Card({ style, tape = "", lined, proof, children }: { style: CSSProperties; tape?: Tape; lined?: boolean; proof?: string; children: ReactNode }) {
  return (
    <div className={`scrap card ${lined ? "lined" : ""} ${proof ? "has-proof" : ""}`} style={style} data-proof={proof}>
      <span className={`tape ${tape}`} />
      {proof && <Clip id={proof} />}
      {children}
    </div>
  );
}

const Note = ({ children }: { children: ReactNode }) => (
  <p className="hand" style={{ fontSize: 17, color: "#2A0E15" }}>{children}</p>
);

/** Awards, certificates and activities, laid out like a scrapbook page. */
export default function Scrapbook() {
  return (
    <>
    <p className="swipe-hint hand">Swipe through the scrapbook →</p>
    <ScrapBoard>
      <figure className="scrap polaroid featured hand has-proof" style={at(0, 10, -4)} data-proof="agentic-ai">
        <span className="tape" />
        <Clip id="agentic-ai" />
        <svg className="award-rosette" viewBox="0 0 120 170" aria-hidden="true">
          <path d="M42 88 L24 166 L42 152 L54 168 L60 96 Z" fill="#7E1F33" />
          <path d="M78 88 L96 166 L78 152 L66 168 L60 96 Z" fill="#561020" />
          {Array.from({ length: 18 }, (_, i) => (
            <ellipse key={i} cx="60" cy="20" rx="9" ry="18" fill={i % 2 ? "#C79A3E" : "#E2BE6A"} transform={`rotate(${i * 20} 60 60)`} />
          ))}
          <circle cx="60" cy="60" r="36" fill="#F0D592" stroke="#A97E2C" strokeWidth="2" />
          <circle cx="60" cy="60" r="29" fill="none" stroke="#A97E2C" strokeWidth="1" />
          <text x="60" y="62" textAnchor="middle" fontSize="26" fill="#561020">2nd</text>
          <text x="60" y="78" textAnchor="middle" fontSize="9.5" fill="#561020">NATIONAL</text>
        </svg>
        <Image src="/image/achievements/agentic-ai-award.jpg" alt="Nik Farees on stage receiving the runner-up award for Cikgu Offline" width={2000} height={1500} sizes="330px" />
        <p>
          <strong>2nd place, Agentic AI Challenge 2026</strong>
          <small>Festival Idea Putrajaya, Ministry of Higher Education. My solo entry, Cikgu Offline.</small>
        </p>
      </figure>

      <Card style={at(380, 0, 3, { width: 290 })} tape="sage" proof="deans-list">
        <h3>Dean&apos;s List</h3>
        <p>Every semester of my Software Engineering degree. CGPA 3.81.</p>
        <div className="ticks">
          {[1, 2, 3, 4, 5, 6].map((n) => <span key={n}><i />Sem {n}</span>)}
        </div>
      </Card>

      <div className="scrap" style={at(720, 20, -6, { width: 180, textAlign: "center" })}>
        <svg className="rosette" viewBox="0 0 150 210" aria-hidden="true">
          <path d="M52 110 L30 205 L52 188 L66 206 L75 118 Z" fill="#7E1F33" />
          <path d="M98 110 L120 205 L98 188 L84 206 L75 118 Z" fill="#561020" />
          {Array.from({ length: 16 }, (_, i) => (
            <ellipse key={i} cx="75" cy="27" rx="11" ry="22" fill={i % 2 ? "#B9B6AE" : "#CFCCC4"} transform={`rotate(${i * 22.5} 75 75)`} />
          ))}
          <circle cx="75" cy="75" r="44" fill="#D6D4CE" stroke="#9C9A94" strokeWidth="2" />
          <circle cx="75" cy="75" r="36" fill="none" stroke="#9C9A94" strokeWidth="1" />
          <text x="75" y="70" textAnchor="middle" fontSize="14" fill="#4A4844">SILVER</text>
          <text x="75" y="90" textAnchor="middle" fontSize="18" fill="#2A0E15">2023</text>
        </svg>
        <p className="hand" style={{ fontSize: 18, marginTop: 4, color: "#2A0E15" }}>Silver, GreenAR Challenge. An AR green-city prototype.</p>
      </div>

      <Card style={at(940, 60, 5, { width: 220 })} tape="butter" lined>
        <svg className="star" viewBox="0 0 120 120" aria-hidden="true" style={{ width: 70, float: "right", margin: "-6px -6px 0 6px" }}>
          <path d="M60 8 L74 44 L112 46 L82 70 L93 108 L60 86 L27 108 L38 70 L8 46 L46 44 Z" fill="#C9A961" stroke="#8C6A24" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <h3>Best Student</h3>
        <Note>Foundation in Computer Technology, CGPA 3.93</Note>
      </Card>

      <Card style={at(360, 250, -2, { width: 230 })} tape="butter">
        <svg viewBox="0 0 200 54" aria-hidden="true" style={{ width: "100%", height: "auto", marginBottom: 8 }}>
          <rect x="0" y="8" width="200" height="14" rx="3" fill="#1E1A1A" />
          <rect x="0" y="32" width="200" height="14" rx="3" fill="#9B1B24" />
          <path d="M92 4 L108 4 L112 26 L88 26 Z" fill="#111" />
          <path d="M92 28 L108 28 L112 50 L88 50 Z" fill="#7E141B" />
        </svg>
        <h3>Black belt, red belt</h3>
        <Note>Taekwondo black belt, Silat red belt, and Best Student on a Silat coaching course.</Note>
      </Card>

      <div className="scrap tickets-scrap" style={at(20, 470, -1.5)}>
        <p className="tickets-title hand">Certificates collected</p>
        <div className="tickets">
          {certificateTickets.map(({ issuer, name, issued, expires, url, host, proof }, i) => {
            const style = { transform: `rotate(${TICKET_TILT[i % TICKET_TILT.length]}deg)` };
            const inner = (
              <>
                <div className="side"><span>ADMIT ONE</span></div>
                {proof && proofs[proof] && (
                  <span className="cam" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                    {proofs[proof].photos.length}
                  </span>
                )}
                <div className="body">
                  <p className="iss">{issuer}</p>
                  <p className="nm">{name}</p>
                  {(issued || url) && (
                    <p className="when">
                      {issued}
                      {expires && <> · valid to {expires}</>}
                      {url && <>{issued ? " · " : ""}<span className="verify">{host} ↗</span></>}
                    </p>
                  )}
                </div>
              </>
            );
            if (proof && proofs[proof]) {
              return (
                <button type="button" className="ticket linked" key={name} style={style} data-proof={proof}
                  aria-label={`${name}, ${issuer}: see the certificate${url ? ` and the ${host} link` : ""}`}>
                  {inner}
                </button>
              );
            }
            return url ? (
              <a className="ticket linked" key={name} style={style} href={url} target="_blank" rel="noopener noreferrer"
                aria-label={`${name}, ${issuer}: view credential on ${host}`}>
                {inner}
              </a>
            ) : (
              <div className="ticket" key={name} style={style}>{inner}</div>
            );
          })}
        </div>
      </div>

      <Card style={at(600, 390, -3, { width: 250 })} tape="stripe" lined proof="mara">
        <h3>MARA Mentorship</h3>
        <Note>Sessions with CEOs and senior leaders from different industries.</Note>
      </Card>
      <Card style={at(880, 360, 4, { width: 250 })} lined>
        <h3>Innovation TVET</h3>
        <Note>Built and pitched a tech fix for a real problem.</Note>
      </Card>
      <Card style={at(600, 620, 2, { width: 250 })} tape="sage" lined>
        <h3>Debate Bootcamp</h3>
        <Note>Practice arguing a point clearly in front of people.</Note>
      </Card>
      <Card style={at(880, 600, -3, { width: 240 })} tape="stripe" lined>
        <h3>Online Business Challenge</h3>
        <Note>Built and presented an online business model.</Note>
      </Card>
      <p className="drag-hint" style={{ left: 1000, top: 810, transform: "rotate(-5deg)" }}>psst, everything here can be dragged</p>
    </ScrapBoard>
    <ProofViewer proofs={proofs} />
    </>
  );
}
