import type { Metadata, Viewport } from "next";
import { Toaster } from "@/components/ui/toaster";
import { Navbar } from "@/components/Navbar";
import { SubjectBar } from "@/components/SubjectBar";
import { MobileCrumbs } from "@/components/MobileCrumbs";
import { ReadingFocusExit } from "@/components/ReadingFocusExit";
import { SiteFooter } from "@/components/SiteFooter";
import { SideRail } from "@/components/shell/SideRail";
import { ToolRail } from "@/components/shell/ToolRail";
import { ArtDefs } from "@/components/ui/Art";
import { FooterGate } from "@/components/FooterGate";
import { BilluPeek } from "@/components/BilluPeek";
import { KeyboardShortcuts } from "@/components/KeyboardShortcuts";
import { MODE_SCRIPT } from "@/components/ModeToggle";
import { APP_SCRIPT } from "@/lib/android-app";
import { BASE_PATH } from "@/lib/base-path";
import { JsonLd, ORGANIZATION_LD, SITE_ORIGIN, WEBSITE_LD, pageMeta } from "@/lib/seo";
import { PwaRegister } from "@/components/PwaRegister";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { SyncIntro } from "@/components/SyncIntro";
import { SyncRunner } from "@/components/SyncRunner";
import Script from "next/script";
import { inter, sourceCode } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Billu Class",
    description: "Free visual lessons from Ustad Billu, with no sign up, no credit card and no ads: DSA, system design, JavaScript, React, operating systems, computer networks, DBMS, AWS and AI, explained with moving pictures, 174 DSA questions that run line by line, quizzes and flashcards.",
    path: "/",
    keywords: ["DSA visualizer", "learn DSA", "AWS SAA-C03", "AI and ML", "Gen AI", "JavaScript cheatsheet"],
  }),
  // Each page sets its own canonical; the layout must not point every page at the home page.
  alternates: undefined,
  metadataBase: new URL(SITE_ORIGIN),
  applicationName: "Billu Class",
  authors: [{ name: "Faizan", url: "https://faizansaiyed.in" }],
  creator: "Ustad Billu",
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.ico`, sizes: "48x48" },
      { url: `${BASE_PATH}/favicon-48.png`, sizes: "48x48", type: "image/png" },
      { url: `${BASE_PATH}/favicon-192.png`, sizes: "192x192", type: "image/png" },
    ],
    shortcut: `${BASE_PATH}/favicon.ico`,
  },
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  appleWebApp: { capable: true, title: "Billu Class", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#09090b", width: "device-width", initialScale: 1, maximumScale: 5 };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark overflow-x-clip ${inter.variable} ${sourceCode.variable}`}
      style={{ colorScheme: "dark" }}
      suppressHydrationWarning
    >
      <body
        className="font-body antialiased bg-background overflow-x-clip"
        suppressHydrationWarning
      >
        {/* Both run before the first paint: the Android bridge, and white mode without a dark flash. */}
        <script dangerouslySetInnerHTML={{ __html: APP_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
        <ArtDefs />
        <Navbar />
        <SideRail />
        <ToolRail />
        <div data-chrome aria-hidden="true" className="site-frame" />
        <div className="site-page flex min-h-[calc(100dvh-3.5rem)] flex-col md:min-h-dvh">
          <SubjectBar />
          <MobileCrumbs />
          <div className="flex-grow">{children}</div>
          <FooterGate>
            <SiteFooter />
          </FooterGate>
        </div>
        <JsonLd data={[ORGANIZATION_LD, WEBSITE_LD]} />
        <Script src={`${BASE_PATH}/billu-audio.js`} strategy="afterInteractive" />
        <BilluPeek />
        <KeyboardShortcuts />
        <ReadingFocusExit />
        <Toaster />
        <SyncRunner />
        <SyncIntro />
        <PwaRegister />
        <SiteAnalytics />
      </body>
    </html>
  );
}
