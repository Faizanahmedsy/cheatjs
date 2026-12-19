import { Article } from "@/components/aws-v2/Article";
import { HubCards } from "@/components/aws-v2/HubCards";
import { DSA_COURSE_TRACK, findPageBySlug } from "@/lib/aws-v2/pages";

export const revalidate = 300;

export default function DsaCourseHome() {
  const page = findPageBySlug("home", DSA_COURSE_TRACK)!;
  return <Article page={page} track={DSA_COURSE_TRACK} before={<HubCards track={DSA_COURSE_TRACK} />} />;
}
