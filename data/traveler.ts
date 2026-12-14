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

/** Certificates, drawn as admission tickets in the scrapbook. [issuer, name] */
export const certificateTickets: [string, string][] = [
  ["Microsoft", "Azure AI Fundamentals"],
  ["CompTIA", "Cloud+"],
  ["Coursera", "Google Project Management"],
  ["Cisco", "IT Essentials"],
  ["Competition", "Top Coders 2024: Python"],
  ["Course", "SwiftUI Academy: iOS"],
  ["Training", "Program Usahawan Peranti SPACE"],
];
