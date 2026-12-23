import localFont from "next/font/local";

/** Fonts are part of the site, so there is no request to another server and no text jump. */
export const inter = localFont({ src: "./fonts/inter.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
export const sourceCode = localFont({ src: "./fonts/source-code-pro.woff2", weight: "200 900", variable: "--font-code", display: "swap", preload: false, adjustFontFallback: false });
