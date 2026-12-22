import { Article } from "@/components/aws-v2/Article";
import { HubCards } from "@/components/aws-v2/HubCards";
import { CS_CORE_TRACK, findPageBySlug } from "@/lib/aws-v2/pages";

export const revalidate = 300;

export default function CsCoreHome() {
  const page = findPageBySlug("home", CS_CORE_TRACK)!;
  return <Article page={page} track={CS_CORE_TRACK} before={<HubCards track={CS_CORE_TRACK} />} />;
}
