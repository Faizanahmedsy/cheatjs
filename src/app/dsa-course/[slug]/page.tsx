import { JsonLd, lessonLd, pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Article } from "@/components/aws-v2/Article";
import { DSA_COURSE_TRACK, findPageBySlug } from "@/lib/aws-v2/pages";

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return DSA_COURSE_TRACK.pages.filter((p) => p.slug !== "home").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = findPageBySlug(slug, DSA_COURSE_TRACK);
  if (!page) return { title: "DSA Course" };
  return pageMeta({ title: `${page.title} · DSA Course`, description: page.blurb || page.subtitle, path: `/dsa-course/${page.slug}`, keywords: [page.title, "DSA Course"] });
}

export default async function DsaCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = findPageBySlug(slug, DSA_COURSE_TRACK);
  if (!page || page.slug === "home") notFound();
  return (
    <>
      <JsonLd data={lessonLd({ name: page.title, description: page.blurb || page.subtitle || page.title, path: `/dsa-course/${page.slug}`, section: "DSA Course", sectionPath: "/dsa-course" })} />
      <Article page={page} track={DSA_COURSE_TRACK} />
    </>
  );
}
