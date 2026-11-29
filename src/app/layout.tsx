import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ShellLayout } from "@/components/layout/shell-layout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AquaOps — Environmental Intelligence Platform",
  description:
    "AI-powered wastewater intelligence & ETP incident analytics platform for textile manufacturing industries.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window !== 'undefined') {
                  // Neutralize browser extension DOM mutations (e.g. Bitwarden, Urban VPN bis_skin_checked)
                  try {
                    var observer = new MutationObserver(function(mutations) {
                      for (var i = 0; i < mutations.length; i++) {
                        var attr = mutations[i].attributeName;
                        if (attr === 'bis_skin_checked' || attr === 'bis_register' || (attr && attr.indexOf('__processed_') === 0)) {
                          mutations[i].target.removeAttribute(attr);
                        }
                      }
                    });
                    observer.observe(document.documentElement, {
                      attributes: true,
                      subtree: true,
                      attributeFilter: ['bis_skin_checked', 'bis_register']
                    });
                  } catch (e) {}
                }
              })();
            `,
          }}
        />
      </head>
      <body
        className="min-h-full bg-[#F6F9F8] text-[#263B38] font-sans selection:bg-[#B9DED3] selection:text-[#174F49]"
        suppressHydrationWarning
      >
        <ShellLayout>{children}</ShellLayout>
      </body>
    </html>
  );
}
