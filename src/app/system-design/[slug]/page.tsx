import { JsonLd, lessonLd, pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Article } from "@/components/aws-v2/Article";
import { SYSTEM_DESIGN_TRACK, findPageBySlug } from "@/lib/aws-v2/pages";

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return SYSTEM_DESIGN_TRACK.pages.filter((p) => p.slug !== "home").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = findPageBySlug(slug, SYSTEM_DESIGN_TRACK);
  if (!page) return { title: "System Design" };
  return pageMeta({ title: `${page.title} · System Design`, description: page.blurb || page.subtitle, path: `/system-design/${page.slug}`, keywords: [page.title, "System Design"] });
}

export default async function SystemDesignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = findPageBySlug(slug, SYSTEM_DESIGN_TRACK);
  if (!page || page.slug === "home") notFound();
  return (
    <>
      <JsonLd data={lessonLd({ name: page.title, description: page.blurb || page.subtitle || page.title, path: `/system-design/${page.slug}`, section: "System Design", sectionPath: "/system-design" })} />
      <Article page={page} track={SYSTEM_DESIGN_TRACK} />
    </>
  );
}
