import { BASE_PATH, PUBLIC_ORIGIN } from "./base-path";
import type { Metadata } from "next";
import { BILLU, SITE_NAME } from "./subjects";

/** The public address: the Billu site forwards /class/* to this project. */
export const SITE_ORIGIN = PUBLIC_ORIGIN;
export const SITE_URL = `${PUBLIC_ORIGIN}${BASE_PATH}`;

export function absolute(path = "/"): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/** Title, description, canonical, Open Graph and Twitter for one page. */
const OG_IMAGE = { url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: "Billu Class" };

export function pageMeta({ title, description, path, keywords = [] }: { title: string; description: string; path: string; keywords?: string[] }): Metadata {
  const url = absolute(path);
  const fullTitle = title === SITE_NAME ? `${SITE_NAME} · Visual DSA, AI and ML, AWS and JavaScript` : `${title} · ${SITE_NAME}`;
  return {
    title: fullTitle,
    description,
    keywords: [...keywords, "Ustad Billu", "Billu Class", "Ustad Billu ki Class", "learn coding", "interview preparation"],
    alternates: { canonical: url },
    openGraph: { type: "website", url, title: fullTitle, description, siteName: SITE_NAME, locale: "en_IN", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [OG_IMAGE.url] },
  };
}

export const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  // Same @id as on the main site and on faizansaiyed.in, so search engines read one organisation and one person.
  "@id": "https://ustadbillu.in/#org",
  name: "Ustad Billu",
  url: "https://ustadbillu.in",
  logo: `${SITE_URL}/icon.png`,
  description: "Ustad Billu is a faceless tech education channel where a teacher cat explains DSA, interview preparation, generative AI and AWS in simple Hindi.",
  sameAs: [BILLU.youtube, BILLU.instagram, "https://www.linkedin.com/company/ustadbillu"],
  founder: { "@type": "Person", "@id": "https://faizansaiyed.in/#person", name: "Faizanahmed Saiyed", url: "https://faizansaiyed.in" },
};

export const WEBSITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: ["Ustad Billu ki Class", "Billu ki Class", "Cheat JS", "CheatJS"],
  url: SITE_URL,
  inLanguage: "en-IN",
  publisher: { "@id": "https://ustadbillu.in/#org" },
  description: "Free visual lessons from Ustad Billu: visual chapters for DSA, system design, JavaScript, React, operating systems, networks, DBMS, AWS and AI, a DSA visualizer with 174 questions, quizzes and flashcards.",
};

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Old pages kept for reference: people can open them, search results show the new ones instead. */
export const archivedMeta = (title: string): Metadata => ({ title: `${title} · ${SITE_NAME}`, robots: { index: false, follow: true } });

/** BreadcrumbList + LearningResource structured data for one lesson page. */
export function lessonLd({ name, description, path, section, sectionPath }: { name: string; description: string; path: string; section: string; sectionPath: string }) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absolute("/") },
        { "@type": "ListItem", position: 2, name: section, item: absolute(sectionPath) },
        { "@type": "ListItem", position: 3, name, item: absolute(path) },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name,
      description,
      url: absolute(path),
      inLanguage: "en-IN",
      isAccessibleForFree: true,
      learningResourceType: "Interactive lesson",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      author: { "@id": "https://ustadbillu.in/#org" },
    },
  ];
}
