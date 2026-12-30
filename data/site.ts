/**
 * Site-wide content + contact info. Edit values here to update the whole site.
 */
export const site = {
  name: "Nik Farees",
  role: "Software Engineer",
  domain: "fareeslab.dev",
  url: "https://fareeslab.dev",

  heroCopy:
    "I build business systems from database design to launch, and lately I connect them to AI chat. Mostly Laravel, Python and Next.js, shipped with Docker and CI/CD.",

  // Small badges shown in the hero.
  badges: ["Laravel", "Filament", "Python", "Next.js", "MCP", "Docker"],

  // Terminal typing effect lines (hero, right column).
  terminalLines: [
    "fareeslab.dev",
    "> building business systems...",
    "> connecting them to AI chat...",
    "> ready.",
  ],

  about:
    "I'm a software engineer at a project-based software house in Kuala Lumpur. I've built and launched six business systems, alone or as lead developer: marketplaces, loyalty platforms, messaging portals and field-service tools. The latest, a school-supplies marketplace, took over RM 1 million in sales from 6,400+ parents in its first five weeks after launch. I handle the payment, courier, WhatsApp, SMS and accounting integrations, run the servers and deploys, and look after 30+ client WordPress sites. Lately I connect these systems to AI chat through MCP, so staff and customers can ask questions about their own data. In November 2026 my offline AI tutor took 2nd place in a national agentic AI challenge.",

  aboutLead:
    "I build the systems a business runs on, then keep them running after launch.",

  experience: [
    {
      title: "Software Engineer",
      company: "Latitude Innovation Sdn. Bhd.",
      period: "Mar 2026 – Present",
      detail:
        "Built a school-supplies marketplace, a workshop loyalty platform and a WhatsApp Business portal from database design to launch. Connected live systems to the company's in-house AI chat through MCP and shipped a WordPress plugin for it. Set up Docker and GitHub Actions deploys for 5 systems and look after 30+ client WordPress sites.",
    },
    {
      title: "Web Developer (Intern)",
      company: "Latitude Innovation Sdn. Bhd.",
      period: "Sep 2025 – Feb 2026",
      detail:
        "Built back-office workflows and the live auction console for a car auction system used by 100+ bidders at once. Built WordPress plugins for a school bookshop and set up a network of 5+ preschool websites.",
    },
    {
      title: "Lecturer Assistant",
      company: "Universiti Kuala Lumpur (MIIT)",
      period: "Oct 2023 – Mar 2024",
      detail:
        "Helped run weekly lectures and labs for 50+ students on Principles of Computer Programming, with one-to-one debugging help and lab exercise preparation.",
    },
  ],

  education: [
    {
      degree: "Bachelor of IT (Hons) in Software Engineering",
      institution: "Universiti Kuala Lumpur (MIIT)",
      period: "Sep 2022 – Feb 2026",
      result: "CGPA 3.81",
    },
    {
      degree: "Foundation in Computer Technology",
      institution: "Universiti Kuala Lumpur (MIIT)",
      period: "Aug 2021 – Aug 2022",
      result: "CGPA 3.93",
    },
  ],

  certifications: [
    { name: "Google Project Management", issuer: "Coursera" },
    { name: "Azure AI Fundamentals", issuer: "Microsoft Certified" },
    { name: "CompTIA Cloud+", issuer: "CompTIA" },
    { name: "IT Essentials", issuer: "Cisco" },
    { name: "Top Coders 2024: Python Programming", issuer: "Competition" },
    { name: "SwiftUI Academy: iOS Development", issuer: "Certification" },
    { name: "Program Usahawan Peranti SPACE", issuer: "Training programme" },
    { name: "Python", issuer: "TestDome" },
    { name: "Java", issuer: "TestDome" },
    { name: "Responsive Web Design", issuer: "freeCodeCamp" },
  ],

  // Shown together under the "Achievements" tab — two labelled groups.
  awards: [
    { title: "2nd Place, Agentic AI Challenge (Open Category)", detail: "Festival Idea Putrajaya 2026, Ministry of Higher Education (KPT). Solo entry: Cikgu Offline" },
    { title: "Silver Award, GreenAR Challenge 2023", detail: "Augmented reality green-city prototype" },
    { title: "Dean's List Award", detail: "All 6 semesters, Bachelor of IT (Hons) in Software Engineering" },
    { title: "Best Student Award", detail: "Foundation in Computer Technology" },
    // Trimmed to keep the portfolio tech-focused. Uncomment to show:
    // { title: "Best Student Award", detail: "Kursus Kejurulatihan Silat" },
    // { title: "Black Belt Taekwondo · Red Belt Silat", detail: "Martial arts achievements" },
  ],

  activities: [
    { title: "MARA Mentorship Program", detail: "Direct access to CEOs and senior executives across industries" },
    { title: "Innovation TVET Competition", detail: "Built and pitched a tech solution to a real-world problem" },
    { title: "Debate Bootcamp", detail: "Structured argumentation and public speaking practice" },
    // Trimmed (entrepreneurship-leaning). Uncomment to show:
    // { title: "Online Business Challenge", detail: "Developed and presented an online business model" },
  ],

  // Downloadable documents in public/docs/. Rebuild from resume-docs/source and replace the files to update.
  documents: {
    resume: { href: "/docs/Nik-Farees-Resume.pdf", label: "Resume", note: "1 page" },
    cv: { href: "/docs/Nik-Farees-CV.pdf", label: "Full CV", note: "3 pages" },
  },

  /** Microsoft Clarity project ID (public). Empty turns Clarity off. */
  clarityId: "" as string,

  contact: {
    email: "nfarees.faizal@gmail.com",
    github: "https://github.com/NikFarees",
    githubLabel: "github.com/NikFarees",
    linkedin: "https://www.linkedin.com/in/nikfarees/",
    linkedinLabel: "linkedin.com/in/nikfarees",
    phone: "+601175112905",
    phoneLabel: "+60 11-7511 2905",
  },
} as const;

export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Achievements", href: "#achievements" },
  { label: "Experience", href: "#journey" },
] as const;
