import type { Metadata } from "next";
import "./globals.css";

// Phase A placeholder. Fonts (next/font), the theme toggle and full metadata
// are added in Phase B once the palette and font option is chosen.
export const metadata: Metadata = {
  title: "Shibin C Reji",
  description: "Portfolio of Shibin C Reji, software engineer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
