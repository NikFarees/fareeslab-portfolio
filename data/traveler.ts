/**
 * Content for the "traveller" home page that isn't in projects.ts or site.ts:
 * the result stamp on each project page, the journal stops and the scrapbook.
 */

/** Rubber stamp on a project's right-hand passport page: [top arc, middle, bottom arc]. */
export const projectStamps: Record<string, [string, string, string]> = {
  "school-supplies-marketplace": ["IN 5 WEEKS", "RM 1M+", "IN SALES"],
  "ai-chat-mcp": ["EVERY TOOL", "READ", "ONLY"],
  "whatsapp-business-portal": ["PER NUMBER", "20/S", "MESSAGES"],
  "workshop-loyalty-platform": ["LOYALTY", "5", "ROLE PANELS"],
  "client-support-portal": ["SITES WATCHED", "100+", "WORDPRESS"],
  "online-auction-platform": ["LIVE BIDDERS", "100+", "AT ONCE"],
  "school-donation-system": ["SPONSORS", "EDU", "TO SCHOOLS"],
  "air-conditioning-service-system": ["ADMIN TIME", "−25%", "PHOTO WATERMARK"],
  "gym-management-system": ["DOOR ACCESS", "FACE", "HIKVISION"],
  "car-service-warranty-system": ["AUTOCOUNT", "2-WAY", "ERP SYNC"],
  "cikgu-offline": ["AGENTIC AI CHALLENGE", "2ND", "NATIONAL 2026"],
  "fareeslab-portfolio": ["FAREESLAB.DEV", "LIVE", "IN-BROWSER TERMINAL"],
  pennywise: ["ROW-LEVEL", "RLS", "SECURITY"],
  "driving-school-management-system": ["FINAL YEAR", "FYP", "REAL CLIENT"],
  "3d-portfolio": ["TIME OF DAY", "3D", "LIGHTING"],
};

/** Shown in place of a screenshot when a project has none. */
export const noScreenshot: Record<string, { label: string; steps: string[] }> = {
  "driving-school-management-system": {
    label: "Driving test, four stages",
    steps: ["Computer test", "QTI", "Circuit", "On the road"],
  },
};

export const passportSections = {
  client: {
    name: "Client projects",
    intro:
      "Ten systems I built at Latitude Innovation for real businesses, from a marketplace to door hardware at a gym. The client names stay private and the screenshots are redrawn with demo data.",
    stamp: ["FOR CLIENTS", "SYSTEMS", "LATITUDE INNOVATION"] as const,
  },
  personal: {
    name: "Personal projects",
    intro:
      "Five things I built on my own time, including the AI tutor that came 2nd nationally. Three are public, with the code on GitHub.",
    stamp: ["ON MY OWN", "PROJECTS", "SIDE PROJECTS"] as const,
  },
};

export type StickyInk = "s-rose" | "s-butter" | "s-sage" | "s-sky";

export type JourneyStop = {
  /** Position on the 420 × 520 hand-drawn map. */
  x: number;
  y: number;
  /** Which side of the pin the label sits on. */
  side: "left" | "right";
  year: string;
  short: string;
  kind: string;
  /** "Mon YYYY"; `to` may be "now". Empty for the "next stop". */
  from: string;
  to: string;
  role: string;
  org: string;
  did: string[];
  note: [string, string];
  ink: StickyInk;
  now?: boolean;
  next?: boolean;
};

/** Oldest first. The map draws the route through them in this order. */
export const journeyStops: JourneyStop[] = [
  {
    x: 70, y: 470, side: "right", year: "2021", short: "Foundation", kind: "STUDY", from: "Aug 2021", to: "Aug 2022",
    role: "Foundation in Computer Technology", org: "Universiti Kuala Lumpur (MIIT), Kuala Lumpur",
    did: ["My first real programming classes.", "Finished with CGPA 3.93.", "Won the Best Student Award."],
    note: ["3.93", "CGPA, plus Best Student"], ink: "s-sky",
  },
  {
    x: 160, y: 380, side: "right", year: "2022", short: "Software Engineering degree", kind: "STUDY", from: "Sep 2022", to: "Feb 2026",
    role: "Bachelor of IT (Hons) in Software Engineering", org: "Universiti Kuala Lumpur (MIIT), Kuala Lumpur",
    did: [
      "Dean's List in all 6 semesters.",
      "Graduated with CGPA 3.81.",
      "Final-year project DriveFlow: a driving school system for a real client in Kelantan, with 3 user roles and 26 modules.",
      "Silver Award at the GreenAR Challenge 2023 for an AR green-city prototype.",
    ],
    note: ["6 / 6", "semesters on the Dean's List"], ink: "s-sage",
  },
  {
    x: 90, y: 280, side: "right", year: "2023", short: "Lecturer assistant", kind: "PART-TIME", from: "Oct 2023", to: "Mar 2024",
    role: "Lecturer Assistant, Principles of Computer Programming", org: "Universiti Kuala Lumpur (MIIT), during my degree",
    did: ["Helped run weekly lectures and labs.", "Gave one-to-one debugging help.", "Prepared lab exercises and course material, and helped with grading."],
    note: ["50+", "students helped through their first code"], ink: "s-sky",
  },
  {
    x: 230, y: 215, side: "right", year: "2025", short: "Web developer intern", kind: "INTERNSHIP", from: "Sep 2025", to: "Feb 2026",
    role: "Web Developer (Intern)", org: "Latitude Innovation Sdn. Bhd., Kuala Lumpur",
    did: [
      "Built back-office workflows for a car auction: intake, stock-in, inspection, scheduling and settlement.",
      "Built the console staff use to run live auctions for 100+ bidders at once (Socket.IO).",
      "Added bulk CSV lot upload, invoices, payment vouchers and Certificates of Sale.",
      "Built WordPress plugins for a school bookshop and set up 5+ preschool websites.",
    ],
    note: ["100+", "bidders live on my auction console"], ink: "s-butter",
  },
  {
    x: 300, y: 125, side: "left", year: "Mar 2026", short: "Software engineer", kind: "FULL-TIME", from: "Mar 2026", to: "now",
    role: "Software Engineer", org: "Latitude Innovation Sdn. Bhd., Kuala Lumpur",
    did: [
      "Launched a school-supplies marketplace: RM 1M+ in sales and 16,000+ parents registered in its first five weeks.",
      "Built a workshop loyalty platform and a WhatsApp Business portal, from database to launch.",
      "Connect live systems to the in-house AI chat through MCP, and built a WordPress plugin for it.",
      "Look after 30+ client WordPress sites, and set up Docker and GitHub Actions deploys for 5 systems.",
      "Cut a page from 146 to 27 database queries and a query from 10s to 0.3s.",
      "Lead the client-support portal with 4 other developers.",
    ],
    note: ["RM 1M+", "in sales in 5 weeks on a marketplace I built solo"], ink: "s-rose", now: true,
  },
  {
    x: 370, y: 40, side: "left", year: "Next", short: "Your team?", kind: "NEXT STOP", from: "", to: "",
    role: "Your team?", org: "Kuala Lumpur or remote",
    did: ["Looking for a software engineer role.", "Happy with Laravel, Python, Next.js and AI work.", "Write to me on the postcard below."],
    note: ["Open", "to new roles"], ink: "s-butter", next: true,
  },
];

export type CertificateTicket = {
  issuer: string;
  name: string;
  /** Month and year it was issued, e.g. "Aug 2023". */
  issued?: string;
  expires?: string;
  /** Public credential page. Tickets without one are not links. */
  url?: string;
  /** Where the link goes, shown on the ticket. */
  host?: string;
  /** Key into `proofs`. When set, the ticket opens the photo viewer instead of linking out. */
  proof?: string;
};

/** Certificates, drawn as admission tickets in the scrapbook. */
export const certificateTickets: CertificateTicket[] = [
  { issuer: "Microsoft", name: "Azure AI Fundamentals", issued: "Aug 2023",
    url: "https://www.credly.com/badges/9caae665-8595-4b67-9eff-f987fbe30f6b", host: "Credly", proof: "azure-ai" },
  { issuer: "CompTIA", name: "Cloud+", issued: "Feb 2024", expires: "Feb 2027",
    url: "https://www.credly.com/badges/4f5034b3-dbf8-445c-a73a-7e0b5bcd6a9f", host: "Credly", proof: "cloud-plus" },
  { issuer: "Coursera", name: "Google Project Management", issued: "Nov 2024",
    url: "https://www.credly.com/badges/50d22c1c-8b7e-49c2-935c-c6f19e5bc07c", host: "Credly", proof: "google-pm" },
  { issuer: "Cisco", name: "IT Essentials", issued: "Mar 2023",
    url: "https://www.credly.com/badges/f8e8e242-51b1-4d4f-89e2-8d1556183fbf", host: "Credly", proof: "cisco-ite" },
  { issuer: "Competition", name: "Top Coders 2024: Python", issued: "2024", proof: "topcoders" },
  { issuer: "Course", name: "SwiftUI Academy: iOS", proof: "swiftui" },
  { issuer: "Training", name: "Program Usahawan Peranti SPACE", proof: "usahawan" },
  { issuer: "TestDome", name: "Python", issued: "Mar 2023",
    url: "https://www.testdome.com/certificates/76a12800d4dc431abef39b41c4e07094", host: "TestDome", proof: "testdome-python" },
  { issuer: "TestDome", name: "Java", issued: "Mar 2023",
    url: "https://www.testdome.com/certificates/f04b3191be9a4544a4ec6a8d10691057", host: "TestDome", proof: "testdome-java" },
  { issuer: "freeCodeCamp", name: "Responsive Web Design", issued: "Jul 2021",
    url: "https://freecodecamp.org/certification/fcc895d47b4-42ee-47f7-ae72-7d235df9ee05/responsive-web-design", host: "freeCodeCamp", proof: "fcc-rwd" },
];

export type ProofPhoto = {
  src: string;
  alt: string;
  caption?: string;
  /** Placeholder art, labelled as an example in the viewer. Remove once a real photo is in. */
  example?: boolean;
};

/** Photos (and an optional outside link) behind an award or certificate, shown in the viewer. */
export type Proof = {
  title: string;
  kind: string;
  note?: string;
  photos: ProofPhoto[];
  link?: { url: string; label: string };
};

const CREDLY_IMG = "https://images.credly.com/size/680x680/images";
const credly = (id: string) => ({ url: `https://www.credly.com/badges/${id}`, label: "Verify on Credly" });

/**
 * Anything in the scrapbook with data-proof="<key>" opens these in a popup (desktop) or drawer (phone).
 * Own photos and scans go in /public/image/achievements/. Badge art is loaded from Credly.
 */
export const proofs: Record<string, Proof> = {
  "agentic-ai": {
    title: "2nd place, Agentic AI Challenge 2026",
    kind: "Award · Festival Idea Putrajaya 2026",
    note: "Ministry of Higher Education. My solo entry, Cikgu Offline.",
    photos: [
      { src: "/image/achievements/agentic-ai-award.jpg", alt: "Nik Farees on stage receiving the runner-up award for Cikgu Offline", caption: "On stage for 2nd place, Open category" },
      { src: "/image/achievements/agentic-ai-pitch.jpg", alt: "Nik Farees pitching Cikgu Offline on stage", caption: "Pitching Cikgu Offline" },
    ],
  },
  // Dean's List was every semester (6). Only 5 certificates scanned so far: add the 6th when found.
  "deans-list": {
    title: "Dean's List",
    kind: "Award · Universiti Kuala Lumpur, MIIT",
    note: "Bachelor of Information Technology (Hons) in Software Engineering.",
    photos: [
      { src: "/image/achievements/deans-list-2022-09.jpg", alt: "Dean's List certificate, September 2022 semester", caption: "September 2022 semester" },
      { src: "/image/achievements/deans-list-2023-02.jpg", alt: "Dean's List certificate, February 2023 semester", caption: "February 2023 semester" },
      { src: "/image/achievements/deans-list-2023-10.jpg", alt: "Dean's List certificate, October 2023 semester", caption: "October 2023 semester" },
      { src: "/image/achievements/deans-list-2024-03.jpg", alt: "Dean's List certificate, March 2024 semester", caption: "March 2024 semester" },
      { src: "/image/achievements/deans-list-2024-10.jpg", alt: "Dean's List certificate, October 2024 semester", caption: "October 2024 semester" },
    ],
  },
  topcoders: {
    title: "Top Coders Malaysia 2024",
    kind: "Competition · Python · 2024",
    note: "A national coding challenge, run at UniKL.",
    photos: [
      { src: "/image/achievements/topcoders-1.jpg", alt: "Receiving the Top Coders 2024 certificate of participation", caption: "Certificate of participation" },
      { src: "/image/achievements/topcoders-2.jpg", alt: "Working through the challenge at a computer", caption: "During the challenge" },
    ],
  },
  swiftui: {
    title: "SwiftUI Academy: iOS",
    kind: "Course · iOS with SwiftUI",
    note: "Our team built Volunify, a volunteering app, in SwiftUI.",
    photos: [
      { src: "/image/achievements/swiftui-1.jpg", alt: "Presenting Volunify to an audience", caption: "Pitching Volunify" },
      { src: "/image/achievements/swiftui-2.jpg", alt: "The Volunify team posing together", caption: "The team" },
      { src: "/image/achievements/swiftui-3.jpg", alt: "Five Volunify app screens: map, donation, home, rewards and schedule", caption: "Volunify, the app we built" },
      { src: "/image/achievements/swiftui-4.jpg", alt: "Coding on a laptop during the course", caption: "Building it" },
    ],
  },
  usahawan: {
    title: "Program Usahawan Peranti SPACE",
    kind: "Training programme",
    photos: [
      { src: "/image/achievements/usahawan-1.jpg", alt: "Six people posing together on a hotel staircase", caption: "The group" },
      { src: "/image/achievements/usahawan-2.jpg", alt: "A participant giving a thumbs up while holding up the model of their product idea", caption: "Our product idea, built as a model" },
    ],
  },
  mara: {
    title: "MARA Mentorship",
    kind: "Programme · MARA",
    note: "Sessions with CEOs and senior leaders from different industries.",
    photos: [
      { src: "/image/achievements/mara-1.jpg", alt: "The mentorship group at Generali", caption: "Visit to Generali" },
      { src: "/image/achievements/mara-2.jpg", alt: "A senior leader speaking to the mentees", caption: "Session with a senior leader" },
      { src: "/image/achievements/mara-3.jpg", alt: "The mentorship group standing in a lobby", caption: "The cohort" },
      { src: "/image/achievements/mara-4.jpg", alt: "Mentors and mentees at a dinner table", caption: "Dinner with the mentors" },
      { src: "/image/achievements/mara-5.jpg", alt: "Mentors and mentees at lunch", caption: "Lunch with the group" },
    ],
  },
  "testdome-python": {
    title: "TestDome: Python",
    kind: "Certificate · TestDome · Mar 2023",
    note: "Passed the public Python test, ranking in the top 10%.",
    photos: [{ src: "/image/achievements/testdome-python.jpg", alt: "TestDome Python certificate, ranking in the top 10%", caption: "Certificate" }],
    link: { url: "https://www.testdome.com/certificates/76a12800d4dc431abef39b41c4e07094", label: "Verify on TestDome" },
  },
  "testdome-java": {
    title: "TestDome: Java",
    kind: "Certificate · TestDome · Mar 2023",
    note: "Passed the public Java test, ranking in the top 10%.",
    photos: [{ src: "/image/achievements/testdome-java.jpg", alt: "TestDome Java certificate, ranking in the top 10%", caption: "Certificate" }],
    link: { url: "https://www.testdome.com/certificates/f04b3191be9a4544a4ec6a8d10691057", label: "Verify on TestDome" },
  },
  "fcc-rwd": {
    title: "Responsive Web Design",
    kind: "Certificate · freeCodeCamp · Jul 2021",
    note: "Developer certification, about 300 hours of work.",
    photos: [{ src: "/image/achievements/fcc-rwd.jpg", alt: "freeCodeCamp Responsive Web Design certificate", caption: "Certificate" }],
    link: { url: "https://freecodecamp.org/certification/fcc895d47b4-42ee-47f7-ae72-7d235df9ee05/responsive-web-design", label: "Verify on freeCodeCamp" },
  },
  "azure-ai": {
    title: "Microsoft Certified: Azure AI Fundamentals",
    kind: "Certificate · Microsoft · Aug 2023",
    photos: [{ src: `${CREDLY_IMG}/4136ced8-75d5-4afb-8677-40b6236e2672/azure-ai-fundamentals-600x600.png`, alt: "Azure AI Fundamentals badge", caption: "Credly badge" }],
    link: credly("9caae665-8595-4b67-9eff-f987fbe30f6b"),
  },
  "cloud-plus": {
    title: "CompTIA Cloud+ ce",
    kind: "Certificate · CompTIA · Feb 2024, valid to Feb 2027",
    photos: [{ src: `${CREDLY_IMG}/b2e3c623-cc4a-4f0c-8a3b-aa6231e138fe/blob`, alt: "CompTIA Cloud+ ce badge", caption: "Credly badge" }],
    link: credly("4f5034b3-dbf8-445c-a73a-7e0b5bcd6a9f"),
  },
  "google-pm": {
    title: "Google Project Management Professional Certificate",
    kind: "Certificate · Google via Coursera · Nov 2024",
    note: "6 courses and a capstone.",
    photos: [{ src: `${CREDLY_IMG}/a34119f2-402f-4443-8555-ccfe2520f1df/GCC_badge_PGM_1000x1000.png`, alt: "Google Project Management badge", caption: "Credly badge" }],
    link: credly("50d22c1c-8b7e-49c2-935c-c6f19e5bc07c"),
  },
  "cisco-ite": {
    title: "IT Essentials",
    kind: "Certificate · Cisco · Mar 2023",
    photos: [{ src: `${CREDLY_IMG}/04e8034c-81f5-4f7f-ab23-e8b428c31ce9/ITE.png`, alt: "Cisco IT Essentials badge", caption: "Credly badge" }],
    link: credly("f8e8e242-51b1-4d4f-89e2-8d1556183fbf"),
  },
};
