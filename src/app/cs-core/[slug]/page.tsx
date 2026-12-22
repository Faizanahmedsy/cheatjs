import { JsonLd, lessonLd, pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Article } from "@/components/aws-v2/Article";
import { CS_CORE_TRACK, findPageBySlug } from "@/lib/aws-v2/pages";

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return CS_CORE_TRACK.pages.filter((p) => p.slug !== "home").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = findPageBySlug(slug, CS_CORE_TRACK);
  if (!page) return { title: "CS Core" };
  return pageMeta({ title: `${page.title} · CS Core`, description: page.blurb || page.subtitle, path: `/cs-core/${page.slug}`, keywords: [page.title, "CS Core"] });
}

export default async function CsCorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = findPageBySlug(slug, CS_CORE_TRACK);
  if (!page || page.slug === "home") notFound();
  return (
    <>
      <JsonLd data={lessonLd({ name: page.title, description: page.blurb || page.subtitle || page.title, path: `/cs-core/${page.slug}`, section: "CS Core", sectionPath: "/cs-core" })} />
      <Article page={page} track={CS_CORE_TRACK} />
    </>
  );
}
