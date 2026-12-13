import "./traveler.css";
import InkDefs from "@/components/traveler/InkDefs";
import FlightPath from "@/components/traveler/FlightPath";
import Passport, { type PassportProject } from "@/components/traveler/Passport";
import Scrapbook from "@/components/traveler/Scrapbook";
import Journal from "@/components/traveler/Journal";
import Postcard from "@/components/traveler/Postcard";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { projectStamps } from "@/data/traveler";
import { resolveProjectImages } from "@/lib/project-images";

const passportProjects: PassportProject[] = projects.map((p) => ({
  slug: p.slug,
  client: p.category === "Client Project",
  title: p.title,
  subtitle: p.subtitle,
  description: p.description,
  role: p.role,
  contribution: p.contribution,
  results: p.results,
  stack: p.stack,
  image: resolveProjectImages(p.slug)?.main ?? null,
  links: p.links ?? {},
  stamp: projectStamps[p.slug] ?? ["PROJECT", "✓", "SHIPPED"],
}));

const clientCount = passportProjects.filter((p) => p.client).length;

export default function Home() {
  const { contact, documents } = site;
  return (
    <>
      <InkDefs />
      <FlightPath />

      <div className="wrap">
        <header className="bar">
          <a className="me" href="#top">Nik Farees</a>
          <nav aria-label="Main">
            <a href="#work">Work</a>
            <a href="#achievements">Achievements</a>
            <a href="#journey">Experience</a>
            <a href="#contact">Contact</a>
          </nav>
        </header>
      </div>

      <main>
        <div className="wrap">
          <section className="hero" id="top">
            <div>
              <span className="scribble">Hi, I&apos;m</span>
              <h1>Nik Farees</h1>
              <p className="lede">
                A software engineer in Kuala Lumpur. I&apos;ve shipped six business systems and one award-winning offline AI
                tutor. The latest, a school-supplies marketplace, took <b>over RM 1 million in sales</b> in its first five weeks.
                This page is my travel record: projects in a passport, awards in a scrapbook and my career in a field
                journal.
              </p>
              <div className="acts">
                <a className="pill" href="#work">Open my passport</a>
                <a className="pill line" href="#contact">Send me a postcard</a>
              </div>
            </div>
            <BoardingPass stubs={[documents.resume, documents.cv]} />
          </section>
        </div>

      <section className="block" id="work">
        <div className="wrap head">
          <h2>Work</h2>
          <p>
            All {passportProjects.length} projects, filed like a passport: {clientCount} for clients,{" "}
            {passportProjects.length - clientCount} of my own.{" "}
            <span className="hint-wide">Click or drag a page to turn it, or use the arrow keys.</span>
            <span className="hint-touch">Swipe or tap a page to turn it.</span>
          </p>
        </div>
        <Passport projects={passportProjects} />
      </section>

      <section className="block scrap-section" id="achievements">
        <div className="wrap">
          <div className="head">
            <h2>Achievements</h2>
            <p>
              Awards, certificates and the things I did outside class, kept in a scrapbook.{" "}
              <span className="hint-wide">Pick anything up and move it.</span>
            </p>
          </div>
          <Scrapbook />
        </div>
      </section>

      <section className="block on-dark" id="journey">
        <div className="wrap">
          <div className="head">
            <h2>Experience</h2>
            <p>
              My route so far, from my first programming class to my job now.{" "}
              <span className="hint-wide">Click a stop on the map to read what I did there.</span>
              <span className="hint-touch">Tap a stop to read what I did there.</span>
            </p>
          </div>
          <Journal />
        </div>
      </section>

      <section className="block" id="contact">
        <div className="wrap">
          <div className="head">
            <h2>Contact</h2>
            <p>Hiring, or have a project in mind? Write to me. I usually reply within a day.</p>
          </div>
          <Postcard email={contact.email} linkedin={contact.linkedin} linkedinLabel={contact.linkedinLabel}
            github={contact.github} githubLabel={contact.githubLabel} />
        </div>
      </section>
      </main>

      <footer>Nik Farees, 2026. Built with Next.js, hosted with Docker.</footer>
    </>
  );
}

type Doc = { href: string; label: string; note: string };

function BoardingPass({ stubs }: { stubs: Doc[] }) {
  const cells = [
    ["Passenger", "Nik Farees"],
    ["Flight", "NF 2026"],
    ["Gate", "KL or remote"],
    ["Class", "Software engineer"],
    ["Luggage", "Laravel, Python, Next.js"],
    ["Boarding", "Now"],
  ];
  return (
    <div className="pass-wrap">
      <div className="pass">
        <div className="main">
          <div className="band"><b>Boarding pass</b><span>Kuala Lumpur</span></div>
          <div className="route">
            <div><p className="code">IDEA</p><small>Your problem</small></div>
            <div className="line">
              <svg viewBox="0 0 24 24" style={{ transform: "rotate(90deg)" }} aria-hidden="true"><use href="#plane" /></svg>
            </div>
            <div style={{ textAlign: "right" }}><p className="code">LIVE</p><small>A working system</small></div>
          </div>
          <div className="cells">
            {cells.map(([l, v]) => <div key={l}><p className="l">{l}</p><p className="v">{v}</p></div>)}
          </div>
          <div className="barcode" aria-hidden="true" />
        </div>
        {/* Two tear-off stubs: each one downloads a document. */}
        <div className="stub">
          {stubs.map((d, i) => (
            <a key={d.href} className="stub-part" href={d.href} download aria-label={`Download my ${d.label.toLowerCase()} (PDF, ${d.note})`}>
              <span className="t">Stub {i + 1} of {stubs.length}</span>
              <span><span className="big">{d.label}</span><br /><span className="dl">Download PDF</span></span>
              <span className="t">{d.note}</span>
            </a>
          ))}
        </div>
      </div>
      <p className="tear-note">
        <svg viewBox="0 0 40 36" fill="none" stroke="#7E1F33" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 32 C 10 18, 22 10, 34 6 M34 6 L25 5 M34 6 L30 14" />
        </svg>
        tear off my resume or CV
      </p>
    </div>
  );
}
