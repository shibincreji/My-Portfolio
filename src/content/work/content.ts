import type { ComponentType } from "react";
import AiOperationsDashboard from "./ai-operations-dashboard.mdx";
import SmartBandage from "./smart-bandage.mdx";
import WhatsappMcp from "./whatsapp-mcp.mdx";

// Maps each case study slug to its MDX body. To add a case study: write the
// MDX file, add it here, and add its metadata in index.ts.
export const caseStudyContent: Record<string, ComponentType> = {
  "whatsapp-mcp": WhatsappMcp,
  "ai-operations-dashboard": AiOperationsDashboard,
  "smart-bandage": SmartBandage,
};
