import type { Metadata } from "next";
import "./globals.css";
import { APP_CONFIG } from "../lib/config";

export const metadata: Metadata = {
  title: `${APP_CONFIG.name} — Problem-First Research Intelligence`,
  description: "Autonomous AI innovation research focused on real-world problems, critical limitations, and actionable opportunities.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const storedTheme = localStorage.getItem('theme');
                  const supportDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (storedTheme === 'dark' || (!storedTheme && supportDarkMode)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans antialiased text-base leading-normal">
        {children}
      </body>
    </html>
  );
}
