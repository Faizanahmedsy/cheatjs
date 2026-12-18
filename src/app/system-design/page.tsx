import { Article } from "@/components/aws-v2/Article";
import { HubCards } from "@/components/aws-v2/HubCards";
import { SYSTEM_DESIGN_TRACK, findPageBySlug } from "@/lib/aws-v2/pages";

export const revalidate = 300;

export default function SystemDesignHome() {
  const page = findPageBySlug("home", SYSTEM_DESIGN_TRACK)!;
  return <Article page={page} track={SYSTEM_DESIGN_TRACK} before={<HubCards track={SYSTEM_DESIGN_TRACK} />} />;
}
