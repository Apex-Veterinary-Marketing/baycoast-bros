import { getCollection, getEntry } from "astro:content";

export async function getAllLeaders() {
  return getCollection("leaders");
}
export async function getLeaderBySlug(slug: string) {
  return getEntry("leaders", slug);
}
