// All site copy lives here and in src/content/work. Use only facts Shibin has
// supplied. Where something is missing, render a visible <Todo>.

export const site = {
  name: "Shibin C Reji",
  role: "Software Engineer",
  location: "Trivandrum, India",
  // TODO(Shibin): confirm the final address. Used for the sitemap, canonical
  // links and Open Graph tags.
  url: "https://shibincreji.netlify.app",
  headline:
    "Software engineer building full-stack fintech systems and practical AI tools.",
  description:
    "Shibin C Reji is a software engineer in Trivandrum, India, working on full-stack fintech systems at Zafin and building AI tooling with Claude and MCP.",
  email: "shibincreji24@gmail.com",
  github: "https://github.com/shibincreji",
  linkedin: "https://www.linkedin.com/in/shibincreji",
  blog: "https://shibincreji.notion.site/My-Thoughts-Obviously-f42e76bb24cc449abbc55961b80c2a75",
  resumePath: "/resume.pdf",
} as const;

// Social preview image, generated at build time by src/app/og.png/route.tsx.
export const ogImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${site.name}, ${site.role}`,
};

// One string per paragraph. The first is the lead; the rest are set in the
// muted colour. "Forward-deployed" appears once, as the direction Shibin wants
// to go in. Do not use it to label past work or as a job title.
export const about: string[] = [
  "I'm a software engineer at Zafin, a fintech SaaS company that builds product and pricing software for banks. I own a product area across frontend and backend, and I led a module of a cloud SaaS pricing platform.",
  "My work covers both sides of delivery: implementing software on-premises for banks, and building the cloud SaaS product itself. On the implementation side, that means getting software working inside a customer's own environment, alongside the systems they already run.",
  "More recently my focus has moved to AI engineering and agentic systems. I build tools on LLMs and the Model Context Protocol (MCP) that let AI agents work with real systems and data, inside clear guardrails. Next, I want to bring the two together in forward-deployed work: taking agentic AI into the places where it will be used.",
];

export const experience = {
  company: "Zafin",
  companyNote: "Fintech SaaS for banking product and pricing",
  roles: [
    { title: "Technical Consultant II", period: "Jun 2024 to present" },
    {
      title: "Consultant, Technology and Integration Services",
      period: "Jan 2024 to May 2024",
    },
    { title: "Software Engineering Intern", period: "Jul 2023 to Dec 2023" },
  ],
  highlights: [
    "Own a product area across frontend and backend, including defect resolution.",
    "Led a module of a cloud SaaS pricing platform.",
    "Worked across on-premises bank implementations and cloud SaaS product development.",
    "Built an AI-powered project operations dashboard.",
  ],
} as const;

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Java", "TypeScript", "JavaScript", "SQL", "C"] },
  {
    group: "Backend",
    items: ["Spring Boot", "Node.js", "Express", "REST APIs", "Hibernate", "Kafka"],
  },
  { group: "Frontend", items: ["React", "Next.js", "Tailwind CSS"] },
  { group: "Data", items: ["PostgreSQL", "MySQL", "MongoDB"] },
  {
    group: "Cloud and DevOps",
    items: ["Azure", "AKS", "Docker", "Kubernetes", "CI/CD", "Git"],
  },
  {
    group: "AI engineering",
    items: ["Claude API", "MCP", "Claude Code", "Prompt engineering"],
  },
];

export const education = {
  degree: "B.E. Computer Science and Engineering",
  school: "Rajarajeswari College of Engineering, Bangalore",
  period: "2019 to 2023",
  notes: ["CGPA 9.11", "Department Topper"],
} as const;

export const certifications: string[] = [
  "Meta Front-End Developer Professional Certificate",
  "Full-Stack Web Development with React (Coursera)",
  "MongoDB Node.js Developer Path",
  "McKinsey Forward Program 2026",
];
