/**
 * Project data. Add a new object to this array and a card + detail page appear
 * automatically (the detail route is generated from `slug`).
 */
export type ProjectCategory = "Client Project" | "Personal Project";
export type Visibility = "Private" | "Public";

export type Project = {
  slug: string;
  category: ProjectCategory;
  title: string;
  description: string; // short, shown on the card
  subtitle?: string; // optional one-liner shown under the title on card + detail page
  overview: string; // longer, shown on the detail page
  role: string;
  contribution: string[]; // bullet points on the detail page
  stack: string[];
  visibility: Visibility;
  // Place images in public/image/projects/<slug>/. main is shown on the card and at top of detail page.
  images?: { main: string; gallery?: string[] };
  // For private work with no screenshots: the main steps of the system, drawn as a flow on the card.
  flow?: string[];
  // Only set links for public projects. Private projects omit them entirely.
  links?: { github?: string; live?: string };
};

export const projects: Project[] = [
  {
    slug: "school-supplies-marketplace",
    category: "Client Project",
    title: "School Supplies Marketplace",
    description:
      "A multi-vendor marketplace where parents buy their child's booklist from the school's vendor, with FPX payments, courier delivery and vendor payouts.",
    overview:
      "A marketplace that connects school-supply vendors, schools and parents. A school publishes its booklist for each class, parents buy the whole list in a few taps, and the vendor packs and ships it. Payments go through FPX, deliveries are booked with couriers, and vendors are paid out after commission and gateway fees. I built it as the sole developer, from the database design to the go-live, including moving parents over from the old WordPress shop without asking anyone to reset a password.",
    role: "Sole Developer",
    contribution: [
      "Built the finance reports and vendor payouts on SQL views that split commission, gateway fees and refunds. Building them caught a one-sen rounding error in the old numbers.",
      "Used row locks so stock stays correct when many parents order the same item at once, and fixed duplicate delivery orders.",
      "Added booklist import from a school's own PDF or Excel file, so staff no longer retype lists by hand.",
      "Integrated Curlec FPX with a scheduled job that re-checks payments that were never confirmed, plus Lalamove and Ninja Van for delivery.",
      "Moved existing WordPress accounts over without password resets and set up deploys with no downtime on shared hosting.",
      "Cut the booklist page from 146 to 27 database queries.",
    ],
    stack: ["Laravel", "Filament", "MariaDB", "Curlec FPX", "Docker", "GitHub Actions"],
    flow: ["School posts booklist", "Parent pays by FPX", "Vendor packs order", "Courier delivers"],
    visibility: "Private",
  },
  {
    slug: "ai-chat-mcp",
    category: "Client Project",
    title: "AI Chat for Business Systems",
    subtitle: "MCP servers + WordPress plugin",
    description:
      "Connected the company's in-house AI chat to live systems through MCP, so staff and customers can ask about their own data. Then packaged it as a WordPress plugin.",
    overview:
      "The company runs its own AI chat service. My part was letting it answer questions from real business data without giving it more access than the person asking. On the marketplace, staff can ask about sales, refunds and deliveries, and parents can ask about their own orders. Each question goes through MCP tools I wrote, and every tool is read-only and checks who is asking before it returns anything. I then built a WordPress plugin that adds the same chat to any WordPress site as a chat bubble, shortcode or Elementor widget.",
    role: "Software Engineer",
    contribution: [
      "Built an admin MCP server with read-only report tools (sales, refunds, deliveries), each checking the user's role first.",
      "Built a parent MCP server whose tools are scoped to the parent's own children and orders, so one parent can never see another's data.",
      "Built a WordPress plugin that drops the chat into any site as a chat bubble, shortcode or Elementor widget, with read-only tools for the user's account and WooCommerce orders.",
      "Made the plugin update itself from GitHub releases, so client sites get fixes without anyone logging in to update them.",
      "Built a document step that reads SSM and bank documents with the in-house AI service and turns them into records for staff to review, switching to another model when the quota runs out.",
    ],
    stack: ["Laravel", "MCP", "PHP", "WordPress", "WooCommerce", "Elementor"],
    flow: ["User asks in chat", "In-house AI", "MCP tool checks role", "Read-only data"],
    visibility: "Private",
  },
  {
    slug: "whatsapp-business-portal",
    category: "Client Project",
    title: "WhatsApp Business Portal",
    description:
      "A multi-tenant WhatsApp Business messaging service: shared inbox, templates and bulk campaigns for each client, plus a REST API they can call from their own systems.",
    overview:
      "A messaging service that lets several businesses run their WhatsApp Business numbers from one portal. Each client signs up its own number, its team works from a shared inbox, and marketing sends approved templates as bulk campaigns. Clients can also send messages from their own systems through a versioned REST API. I built it alone, with most of the care going into rate limits, opt-outs and making the API safe to retry.",
    role: "Sole Developer",
    contribution: [
      "Built WhatsApp sign-up for clients, a shared inbox, message templates and bulk campaigns limited to 20 messages per second per number.",
      "Added opt-out keywords in English, Malay and Chinese so campaigns respect PDPA.",
      "Designed a versioned REST API with hashed API keys, rate limits and idempotency keys for safe retries.",
      "Signed every callback to clients and protected the callback URLs against SSRF.",
    ],
    stack: ["Laravel", "Filament", "WhatsApp Cloud API", "Redis", "MySQL", "Docker"],
    flow: ["Client system", "REST API", "Rate limit + opt-out", "WhatsApp Cloud API"],
    visibility: "Private",
  },
  {
    slug: "workshop-loyalty-platform",
    category: "Client Project",
    title: "Workshop Loyalty Platform",
    subtitle: "and a social-to-WordPress publisher",
    description:
      "A multi-tenant loyalty platform for an automotive parts company's workshop network, with five role panels and a points ledger that cannot be double-spent.",
    overview:
      "A loyalty platform for an automotive parts company and the workshops that sell its products. Each workshop is its own tenant, and five role panels give each type of user only the screens they need. Points are earned and redeemed through an add-only ledger, so the balance is always the sum of its history. For the same client I also built a publisher that copies their Facebook posts to their WordPress site automatically.",
    role: "Lead Developer",
    contribution: [
      "Built the multi-tenant platform with five role panels and an add-only points ledger with row locks to stop double spending.",
      "Found and fixed a data leak between tenants before it reached customers.",
      "Built the Facebook-to-WordPress publisher alone: a queued importer that can resume old-post imports, skips duplicates and re-hosts the media.",
      "Tracked down a stuck scheduler lock that had quietly stopped the sync, and fixed it.",
    ],
    stack: ["Laravel", "Filament", "MySQL", "Redis", "Docker"],
    flow: ["Workshop purchase", "Points ledger", "Customer balance", "Redemption"],
    visibility: "Private",
  },
  {
    slug: "client-support-portal",
    category: "Client Project",
    title: "Client Support Portal",
    subtitle: "Tickets, warranties and site monitoring",
    description:
      "The portal clients use to raise support tickets, and the team uses to track warranties and keep an eye on 100+ client WordPress sites.",
    overview:
      "A support portal for a software house with many clients. Clients submit a ticket from a public form and check its status without logging in. Inside, the team works the tickets, tracks each client's warranty and maintenance period, and sees every client WordPress site in one place: which are down, which need updates and whose SSL or domain is about to expire. I lead it with four other developers.",
    role: "Lead Developer",
    contribution: [
      "Lead the project with four other developers, splitting the work and reviewing what goes in.",
      "Built the ticket reports and the warranty and maintenance tracking for each client.",
      "Connected WordPress site monitoring through MainWP, so updates, security checks and site health show up on one dashboard.",
      "Added domain-expiry and SSL checks that post alerts to Discord before anything lapses.",
      "Built a system-updates page generated from merged GitHub pull requests, so clients can see what changed.",
    ],
    stack: ["Laravel", "Filament", "MainWP", "Discord", "MySQL", "Docker"],
    visibility: "Private",
  },
  {
    slug: "online-auction-platform",
    category: "Client Project",
    title: "Car Auction Platform",
    subtitle: "Back office, live console and bidder app",
    description:
      "A vehicle auction system for repossessed cars. I built the back-office workflow, the console staff use to run live auctions for 100+ bidders, and the Android and iOS bidder app.",
    overview:
      "An online auction system for repossessed vehicles. A car comes in from the bank, is stocked into the yard, inspected, scheduled into an auction and settled after the hammer falls. During my internship I built that back-office flow and the console staff use to run a live auction, where bids travel over Socket.IO to 100+ bidders at once. Later I built the bidder app for Android and iOS on the team's existing API and socket server.",
    role: "Developer",
    contribution: [
      "Built the back-office workflow: repossession intake, yard stock-in, inspection, auction scheduling and settlement, with checks that stop empty auctions going live and lock reserve prices once live.",
      "Built the live auction console with automatic lot changes, broadcast messages and timing synced with the server.",
      "Added bulk CSV lot upload with per-row error reports, invoices, payment vouchers, Certificates of Sale and a deposit-forfeit workflow with an audit history.",
      "Built the bidder app in about six weeks with NativePHP: biometric login, IC upload with the camera, and live bidding protected against double bids and duplicate events after reconnecting.",
      "Wrote one API layer of about 50 methods with mock data, so the app UI could be built before the backend endpoints were ready.",
    ],
    stack: ["Laravel", "Socket.IO", "NativePHP", "MySQL", "Docker"],
    flow: ["Vehicle intake", "Inspection", "Live auction", "Settlement"],
    visibility: "Private",
  },
  {
    slug: "school-donation-system",
    category: "Client Project",
    title: "Education Donation Platform",
    description:
      "A platform that matches sponsors to school requests. Schools post what they need, sponsors donate, and admins allocate donations against requests.",
    overview:
      "A donation platform for an education foundation. Schools register and submit requests for what they need, sponsors register and donate cash or items, and admins match donations to the right requests. Every status change runs through an approval workflow with reasons for rejection, and an audit trail records who did what. I worked on it as a co-developer.",
    role: "Co-Developer",
    contribution: [
      "Built the School and Sponsor portals and registration approval with email notifications.",
      "Built the finance report, the audit trail and a data-check command that flags records that don't add up.",
      "Made the staging and production deploys safer against failed or overlapping runs.",
    ],
    stack: ["Laravel", "Filament", "GitHub Actions", "MySQL", "Docker"],
    flow: ["School request", "Approval", "Sponsor donates", "Allocation"],
    visibility: "Private",
  },
  {
    slug: "air-conditioning-service-system",
    category: "Client Project",
    title: "Air-Conditioning Service ERP",
    description:
      "A four-panel field-service system for an air-conditioning company. A service job moves from quotation to approval to a technician on site, who works from a mobile panel.",
    overview:
      "A field-service system for an air-conditioning service company, split into four panels, one for each kind of user. A service order runs from request to quotation, customer approval, technician assignment and on-site work with photo evidence, then invoicing. I tested and refined it during my internship and kept building it as a co-developer after.",
    role: "Co-Developer",
    contribution: [
      "Built the service-order centre, technician commission and payouts, and department-based access.",
      "Built a mobile technician panel with a live camera that watermarks every photo, cutting admin task time by about 25%.",
      "Moved WhatsApp messaging to Bird's new API, and added quotations and satisfaction surveys sent as WhatsApp links in English, Malay and Chinese.",
      "Wrote database seeders for test and staging data and kept the developer documentation up to date.",
    ],
    stack: ["Laravel", "Filament", "Bird API", "MySQL", "Redis", "Docker"],
    flow: ["Service request", "Quotation", "Technician on site", "Invoice"],
    visibility: "Private",
  },
  {
    slug: "gym-management-system",
    category: "Client Project",
    title: "Gym Management System",
    description:
      "A gym management system wired to HIKVision door hardware. Members' faces and cards sync to the access controllers, so membership status decides who actually gets through the door.",
    overview:
      "A gym management system built as part of the same internal toolset. What makes it more than a CRUD admin is the HIKVision integration: member records sync to physical face and card access controllers, so a lapsed membership locks the door automatically and every entry is logged. On top of that it handles multi-branch operations, Razorpay payments, and a trainer credit system where members buy session credits and spend them on a specific trainer or a general class.",
    role: "Backend Software Developer",
    contribution: [
      "Integrated HIKVision access control: queued jobs push member face and card data to the door controllers, pull access logs back, and fire alerts on unauthorized entry.",
      "Built a trainer credit and session system where credits are either tied to one trainer or usable for general classes, with strict matching on redemption.",
      "Added Razorpay payment processing and normalized member IC/passport and phone numbers to E.164 on save.",
      "Built multi-branch support so one system runs multiple locations with branch-scoped member records and access profiles.",
    ],
    stack: ["Laravel", "Filament", "HIKVision API", "Razorpay", "MySQL", "Docker"],
    flow: ["Membership", "Sync to door", "Face or card entry", "Access log"],
    visibility: "Private",
    // No links — private client work.
  },
  {
    slug: "car-service-warranty-system",
    category: "Client Project",
    title: "Car Service & Warranty Management System",
    description:
      "A car service and warranty system for a dealer network, synced both ways with Autocount ERP so sales orders, stock, and outstanding balances stay in step.",
    overview:
      "A car service and warranty management system for a dealer network, the third in the same internal suite. The core of it is a two-way Autocount ERP integration: sales orders, items, stock, and debtor balances sync between the app and Autocount on a schedule, and a sales order pushes across when it moves from draft to approved. It also runs a dealer and customer reward-points scheme with redemptions, all behind a Livewire and Filament admin.",
    role: "Backend Software Developer",
    contribution: [
      "Built a two-way Autocount ERP integration: queued jobs and scheduled Artisan commands sync sales orders, items, stock, and outstanding balances, with sync logs for every run.",
      "Modelled the service and warranty records plus a dealer/customer reward-points system with point transactions and redemptions.",
      "Built reactive admin screens with Livewire on top of Filament for day-to-day operations.",
      "Set up GitHub Actions CI/CD that auto-deploys to separate staging and production servers on push.",
    ],
    stack: ["Laravel", "Filament", "Livewire", "MySQL", "Docker", "GitHub Actions"],
    flow: ["Sales order", "Approval", "AutoCount sync", "Reward points"],
    visibility: "Private",
    // No links — private client work.
  },
  {
    slug: "nfe-productivity-module",
    category: "Client Project",
    title: "Pembangunan Modul Productivity NFE",
    description:
      "A real-time NFE curriculum builder. Companies build training modules together, fields auto-save as they type, and a live presence bar shows who else is in the same module.",
    overview:
      "A production single-page app for designing Non-Formal Education (NFE) training modules. Companies log in and build structured curricula: programme details, ISCED level, hours, and per-topic content covering learning outcomes, WIL activities, dimension splits (PQCDSM, Flex, Moral), and methodology weighting. A compliance checker validates topic count, total hours, and percentage balances against a V.A.R.I.F checklist before a module can be submitted. Admins get a cross-company view, a paginated activity log, and user management. Fields auto-save with debounce, Supabase Realtime keeps collaborators in sync without reloads, and a presence bar shows who is currently online.",
    role: "Software Developer",
    contribution: [
      "Built the whole frontend as a modular vanilla-JS SPA (NFEApp, UIManager, ModuleManager, TopicManager, DashboardManager, RealtimeManager, PresenceManager) with no framework.",
      "Built the Supabase data layer: PostgreSQL schema for modules, topics, activity log, and user profiles, with email/password auth and Realtime subscriptions for live editing.",
      "Implemented two-tier access control at the application level: company users are scoped to their own modules, admins reach every company's data, the activity log, and user management.",
      "Deployed two Vercel Edge Functions. One serves Supabase credentials at runtime to keep secrets out of source. The other handles privileged admin user CRUD behind JWT and role checks.",
      "Built a compliance checker against the V.A.R.I.F validation criteria: minimum 5 topics, 80+ hours, dimension splits that sum to 100%, and full topic completion before submission.",
      "Implemented auto-save (1.2s debounce on module fields, immediate on topic fields) with 'syncing → synced' feedback, and made realtime updates skip DOM writes on a field while it is being edited to avoid clobbering input.",
      "Hardened security: XSS escaping on user content, a CORS origin allowlist on the edge functions, X-Frame-Options and X-Content-Type-Options headers, and the service-role key kept server-side.",
    ],
    stack: ["HTML", "CSS", "JavaScript", "Supabase", "Vercel"],
    flow: ["Draft module", "Live co-editing", "Compliance check", "Submit"],
    visibility: "Private",
    // No links — private client work.
  },
  {
    slug: "cikgu-offline",
    category: "Personal Project",
    title: "Cikgu Offline",
    subtitle: "Offline AI Tutor Agent",
    description:
      "An SPM Form 4 Mathematics tutor that runs entirely on a laptop with Wi-Fi off. 2nd place, Agentic AI Challenge (Open Category), Festival Idea Putrajaya 2026.",
    overview:
      "Cikgu Offline is an AI tutor for SPM Mathematics (KSSM Form 4) that works without internet, built for students in places where the connection can't be trusted. A local Qwen3 4B model decides what to teach: it reads a short diagnostic, writes a study plan with reasons, and picks the next question and its difficulty. Python checks every answer, so marking is always correct and the model never does the maths. It covers all 10 chapters in Bahasa Melayu and English, and teachers get a class view of which skills need work. I built it solo and it took 2nd place in the Open Category of the Agentic AI Challenge at Festival Idea Putrajaya 2026, run by the Ministry of Higher Education.",
    role: "Solo Developer",
    contribution: [
      "Built the agent loop with 8 tools on a local Qwen3 model running in Ollama, so it works with Wi-Fi off.",
      "Kept every answer on the server and checked it in Python, so the model can't give the answer away or mark it wrong.",
      "Added reply filters that remove answer reveals and Indonesian wording from the model's replies.",
      "Built a question generator where the wrong options come from common student mistakes, in Malay and English.",
      "Built a teacher view that shows which skills each student is stuck on, and a judge mode with a live log of the agent's tool calls.",
    ],
    stack: ["Python", "FastAPI", "Ollama", "Qwen3", "Next.js", "TypeScript"],
    visibility: "Private",
  },
  {
    slug: "fareeslab-portfolio",
    category: "Personal Project",
    title: "FareesLab",
    subtitle: "Developer Portfolio",
    description:
      "A developer portfolio with an interactive in-browser terminal. Visitors can navigate a simulated filesystem and run commands to find their way around the site.",
    overview:
      "A personal portfolio built to be more than a static resume. The centrepiece is an in-browser terminal with a simulated filesystem, so visitors can navigate directories and run commands to discover content through a CLI instead of just scrolling. Around it sits a minimal typographic design with Framer Motion scroll animations, a sound-wired keyboard, and a statically generated project detail system. The whole thing runs from a self-hosted Docker container behind Cloudflare.",
    role: "Full-Stack Developer",
    contribution: [
      "Built an interactive browser terminal with a simulated filesystem, a command parser, and a navigable directory tree.",
      "Designed and built the UI: typographic hierarchy, Framer Motion reveal animations, and a layout that works from mobile up to desktop.",
      "Wired custom audio: synthesised key-click sounds on terminal input and a quack on the Linux Tux easter egg.",
      "Set up a data-driven project system where adding one entry to a single file generates both the homepage card and a static detail page.",
      "Built a self-hosted CI/CD pipeline: GitHub Actions builds a Docker image, pushes it to GHCR, then SSHes into a VPS to restart the container. Nginx and a Cloudflare Origin Certificate handle TLS.",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Docker"],
    visibility: "Public",
    links: {
      github: "https://github.com/NikFarees/fareeslab-portfolio",
      live: "https://fareeslab.dev",
    },
  },
  {
    slug: "pennywise",
    category: "Personal Project",
    title: "PennyWise",
    subtitle: "Personal Finance Tracker",
    description:
      "A personal daily finance tracker. Log income, recurring bills, expenses, debts, and investments against a running daily balance, with an AI assistant for natural-language entry.",
    overview:
      "PennyWise is a personal daily finance tracker I built solo, end to end. Users log income (with Malaysian statutory deductions like EPF, SOCSO, and EIS worked out automatically), set recurring bills, record daily expenses, and keep tabs on debts, investments, and an emergency fund. A running daily balance ties it together and carries overspend forward day to day. A built-in AI assistant lets users log entries and ask questions in plain language, and it confirms each change before writing anything.",
    role: "Full-Stack Developer",
    contribution: [
      "Built the full stack solo: a Next.js App Router frontend, a Supabase Postgres backend, and Server Actions behind every mutation.",
      "Designed the schema with row-level security so each user can only ever touch their own rows.",
      "Implemented daily budgeting with carry-forward overspend logic and the EPF/SOCSO/EIS statutory deduction math.",
      "Built a voice and text AI assistant on Google Gemini with 21 tools. The model only drafts entries; the user confirms before anything is saved, through the same checks the forms use, and it switches model when one is unavailable.",
      "Hardened auth and security with Cloudflare Turnstile, optional TOTP MFA, Upstash rate limiting, and a per-request Content-Security-Policy.",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS", "Gemini AI"],
    visibility: "Public",
    links: {
      github: "https://github.com/NikFarees/pocket-balance",
      live: "https://pennywise.fareeslab.dev",
    },
  },
  {
    slug: "driving-school-management-system",
    category: "Personal Project",
    title: "DriveFlow",
    subtitle: "Driving School Management System",
    description:
      "My final-year project: a management system for a real driving school in Kelantan, built solo in plain PHP. It runs the whole student journey across three roles, from license booking and lesson scheduling to a four-stage driving test and payments.",
    overview:
      "DriveFlow is the management system I built solo as my final-year project for KMSE, a driving school in Pasir Mas, Kelantan. It replaces their old mix of the MyDIIMS portal and paper logbooks with one site for students, instructors, and admins. A student books a license and a lesson package, then moves through a four-stage test track (computer test, QTI, circuit, on-road) while attendance and payments are tracked against that enrollment. Instructors mark attendance, set their unavailable slots, and record test scores. Admins schedule lessons with conflict checks, issue licenses, and watch live KPIs on a Chart.js dashboard. It is plain PHP 8.2 with no framework: every page starts from a role-specific header that opens the session, connects the database, and enforces access before rendering, so each role only ever reaches its own screens.",
    role: "Full-Stack Developer",
    contribution: [
      "Built the whole system solo in plain PHP 8.2 with no framework, where each page includes a role header that runs the session, opens the database, and enforces role-based access before anything renders.",
      "Modelled the full student journey across three roles: license booking, lesson packages, a four-stage test progression (computer test, QTI, circuit, on-road), and payments tied to each enrollment.",
      "Built the admin side: lesson scheduling with conflict detection, bulk rescheduling, test-session capacity, license issuance, and a Chart.js dashboard with live KPIs for revenue, attendance, and enrollment.",
      "Designed the MariaDB schema around readable business IDs (e.g. ST001010125) instead of auto-increment integers, with a central users table extended by per-role student, instructor, and administrator tables.",
      "Containerised the stack with Docker Compose and phpMyAdmin, plus a Python seed generator that produces around 100 students of realistic Kelantan demo data with linked lesson, test, and payment journeys.",
    ],
    stack: ["PHP", "MariaDB", "Bootstrap", "Chart.js", "Docker"],
    visibility: "Private",
    // No links — private repo, localhost only.
  },
  {
    slug: "3d-portfolio",
    category: "Personal Project",
    title: "3D Portfolio",
    subtitle: "Interactive 3D Room",
    description:
      "An isometric 3D room portfolio built with React Three Fiber. Every section is a clickable object in the room — the laptop opens projects, the picture opens the bio, the medals open achievements.",
    overview:
      "A portfolio reimagined as an isometric 3D room rendered with React Three Fiber. Instead of scrolling sections, visitors click objects in the scene: the framed picture opens an About Me modal, the laptop opens a projects gallery, the medals show achievements, the metal case and album cover work experience and education, and the coffee maker lists the tech stack. The room's lighting shifts through day, evening, and night phases based on the visitor's local time, and a wandering cat roams the scene and meows on click. Every object is swappable — it starts as a primitive placeholder and can be dropped for a real GLB model without touching scene code.",
    role: "Frontend Developer",
    contribution: [
      "Built the isometric 3D room in React Three Fiber and drei, with GSAP driving camera transitions between focused objects.",
      "Designed a time-of-day lighting system (day/evening/night) driven by the visitor's local clock, with a URL override for previewing any phase.",
      "Built a swappable-model architecture: every object renders a primitive placeholder that can be swapped for a real GLB without touching scene logic.",
      "Used Zustand to share state between the R3F canvas and the DOM overlays (modals, HUD) driving each interaction.",
      "Kept all portfolio content in flat data files, separate from scene code, so bio, projects, experience, and stack are editable without touching 3D logic.",
    ],
    stack: ["React Three Fiber", "Three.js", "TypeScript", "Vite", "GSAP", "Zustand"],
    visibility: "Public",
    links: {
      github: "https://github.com/NikFarees/3d-portfolio",
      live: "https://3d-portfolio.fareeslab.dev",
    },
  },
];

export const getProject = (slug: string) =>
  projects.find((p) => p.slug === slug);

export const projectsByCategory = (category: ProjectCategory) =>
  projects.filter((p) => p.category === category);
