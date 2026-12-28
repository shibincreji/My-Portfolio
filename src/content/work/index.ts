// Case study metadata. The body of each case study is the MDX file with the
// same name as its slug; src/content/work/content.ts maps slugs to those
// files. Keeping metadata separate means the home page can list the case
// studies without loading their content.

export type CaseStudy = {
  slug: string;
  title: string;
  kind: string;
  summary: string;
  stack: string[];
  // Public source repository, shown as a link under the title. Leave out for
  // work that has no public code.
  repo?: string;
  // A blog post about the project, shown as a link beside the code link.
  // Link only: never copy numbers or details from the post into the site.
  post?: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "whatsapp-mcp",
    title: "WhatsApp MCP server",
    kind: "Personal project",
    summary:
      "A local, read-only MCP server that lets Claude read my WhatsApp Desktop chats, built around privacy guardrails.",
    stack: ["TypeScript", "Node.js", "MCP SDK", "SQLite"],
    repo: "https://github.com/shibincreji/whatsapp-mcp",
    post: "https://shibincreji.notion.site/I-Let-Claude-Read-My-WhatsApp-Safely-4445c9c6f4f081ac9e53fc470ec093f7",
  },
  {
    slug: "ai-operations-dashboard",
    title: "AI Project Operations Dashboard",
    kind: "Internal work project",
    summary:
      "A Node.js and Express app that brings Jira, GitHub and Zendesk together through APIs and MCP to show release readiness.",
    stack: ["Node.js", "Express", "REST APIs", "MCP"],
  },
  {
    slug: "smart-bandage",
    title: "Smart Bandage",
    kind: "Team project, team lead",
    summary:
      "An IoT health-monitoring system with real-time vital signs, RFID authentication and cloud data. I led the cross-functional team that built it.",
    stack: ["Arduino", "C++", "MAX30102", "MFRC522 RFID", "ESP8266", "ThingSpeak"],
    repo: "https://github.com/shibincreji/Smart-Bandage",
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((study) => study.slug === slug);
}
