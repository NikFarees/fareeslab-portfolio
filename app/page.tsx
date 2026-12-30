import "./traveler.css";
import "./phone-app.css";
import "./guestbook.css";
import InkDefs from "@/components/traveler/InkDefs";
import FlightPath from "@/components/traveler/FlightPath";
import Passport, { type PassportProject } from "@/components/traveler/Passport";
import Scrapbook from "@/components/traveler/Scrapbook";
import Journal from "@/components/traveler/Journal";
import Postcard from "@/components/traveler/Postcard";
import Guestbook, { GuestChips } from "@/components/traveler/Guestbook";
import Image from "next/image";
import AppTabBar from "@/components/traveler/app/AppTabBar";
import CaseDrawer, { type DrawerProject } from "@/components/traveler/app/CaseDrawer";
import PassportDeck from "@/components/traveler/app/PassportDeck";
import AppPostcard from "@/components/traveler/app/AppPostcard";
import { APP_BOOT_SCRIPT } from "@/components/traveler/app/tabs";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import PrivacyNote from "@/components/PrivacyNote";
import { noScreenshot, projectStamps } from "@/data/traveler";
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

// The phone layout's case-study drawer gets the full write-up and every screenshot.
const drawerProjects: DrawerProject[] = projects.map((p) => {
  const imgs = resolveProjectImages(p.slug);
  return {
    slug: p.slug,
    client: p.category === "Client Project",
    title: p.title,
    subtitle: p.subtitle,
    overview: p.overview,
    role: p.role,
    contribution: p.contribution,
    results: p.results,
    stack: p.stack,
    images: imgs ? [imgs.main, ...imgs.gallery] : [],
    flow: noScreenshot[p.slug],
    links: p.links ?? {},
  };
});

const latest = projects[0];
const latestImage = resolveProjectImages(latest.slug)?.main;
const minis = passportProjects.slice(1, 7);

export default function Home() {
  const { contact, documents } = site;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: APP_BOOT_SCRIPT }} />
      <InkDefs />
      <FlightPath />

      <div className="wrap">
        <header className="bar">
          <a className="me" href="#top"><img className="me-logo" src="/brand/logo-maroon.svg" alt="" width={38} height={38} />Nik Farees</a>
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
          <section className="hero" id="top" data-panel="home">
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

          {/* Phone only: the Home screen of the app layout. */}
          <section className="ma-home" data-panel="home" aria-label="Home">
            <div className="ma-appbar">
              <p className="ma-who">Nik Farees<small>Software engineer, Kuala Lumpur</small></p>
              <img className="ma-avatar" src="/brand/logo-seal.svg" alt="" width={42} height={42} />
            </div>
            <div className="ma-pass">
              <div className="ma-pass-main">
                <div className="ma-band"><b>Boarding pass</b><span>Kuala Lumpur</span></div>
                <div className="ma-route">
                  <div><p className="ma-code">IDEA</p><small>Your problem</small></div>
                  <span className="ma-ln" aria-hidden="true" />
                  <div style={{ textAlign: "right" }}><p className="ma-code">LIVE</p><small>A working system</small></div>
                </div>
                <div className="ma-cells">
                  <div><p>Passenger</p><b>Nik Farees</b></div>
                  <div><p>Gate</p><b>KL or remote</b></div>
                  <div><p>Class</p><b>Software engineer</b></div>
                  <div><p>Luggage</p><b>Laravel, Python, Next.js</b></div>
                </div>
              </div>
              <div className="ma-stubs">
                {[documents.resume, documents.cv].map((d, i) => (
                  <a key={d.href} href={d.href} download aria-label={`Download my ${d.label.toLowerCase()} (PDF, ${d.note})`}>
                    <small>Stub {i + 1}</small><b>{d.label}</b><u>Download</u>
                  </a>
                ))}
              </div>
            </div>
            <div className="ma-stats">
              <div><b>RM 1M+</b><span>in sales in 5 weeks, as sole developer</span></div>
              <div><b>{passportProjects.length}</b><span>projects in the passport</span></div>
              <div><b>2nd</b><span>national agentic AI challenge</span></div>
            </div>
            <div className="ma-sect"><h2>Latest launch</h2><button type="button" data-case={latest.slug}>Open</button></div>
            <button type="button" className="ma-launch" data-case={latest.slug}>
              {latestImage && <Image src={latestImage} alt="" width={800} height={500} sizes="92vw" />}
              <span className="ma-launch-body">
                <strong>{latest.title}</strong>
                <span>Launched 9 Nov 2026. 16,000+ parents registered and RM 1M+ in sales in five weeks.</span>
              </span>
            </button>
            <div className="ma-sect"><h2>From the passport</h2><a href="#work">See all {passportProjects.length}</a></div>
            <div className="ma-hscroll">
              {minis.map((p) => (
                <button key={p.slug} type="button" className="ma-mini" data-case={p.slug}>
                  {p.image ? <Image src={p.image} alt="" width={400} height={300} sizes="150px" /> : <span className="ma-noimg">NF</span>}
                  <span className="ma-mini-t">{p.title}<small>{p.subtitle || (p.client ? "Client project" : "Personal project")}</small></span>
                </button>
              ))}
            </div>
            <GuestChips />
          </section>
        </div>

      <section className="block" id="work" data-panel="work">
        <div className="wrap head">
          <h2>Work</h2>
          <p>
            All {passportProjects.length} projects, filed like a passport: {clientCount} for clients,{" "}
            {passportProjects.length - clientCount} of my own.{" "}
            <span className="hint-wide">Click or drag a page to turn it, or use the arrow keys.</span>
            <span className="hint-touch">Swipe or tap a page to turn it.</span>
            <span className="hint-app">Swipe to turn the pages, tap one to open its case study.</span>
          </p>
        </div>
        <div className="desk-passport"><Passport projects={passportProjects} /></div>
        <PassportDeck projects={passportProjects} />
      </section>

      <section className="block scrap-section" id="achievements" data-panel="awards">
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

      <section className="block on-dark" id="journey" data-panel="journey">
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

      <section className="block" id="contact" data-panel="contact">
        <div className="wrap">
          <div className="head">
            <h2>Contact</h2>
            <p>Hiring, or have a project in mind? Write to me. I usually reply within a day.</p>
          </div>
          <Postcard email={contact.email} linkedin={contact.linkedin} linkedinLabel={contact.linkedinLabel}
            github={contact.github} githubLabel={contact.githubLabel} />
          <AppPostcard email={contact.email} linkedin={contact.linkedin} linkedinLabel={contact.linkedinLabel}
            github={contact.github} githubLabel={contact.githubLabel} />
          <Guestbook />
        </div>
      </section>
      </main>

      <footer data-panel="contact">Nik Farees, 2026. Built with Next.js, hosted with Docker.</footer>
      <p className="privacy-note" data-panel="contact"><PrivacyNote /></p>

      <AppTabBar />
      <CaseDrawer projects={drawerProjects} />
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
