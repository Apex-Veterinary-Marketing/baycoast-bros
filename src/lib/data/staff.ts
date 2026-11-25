import { getCollection, getEntry } from "astro:content";
import { siteInfo } from "../../data/site";

// Empty when site.showStaff is false, so every page and link built from
// this list disappears with it.
export async function getAllStaff() {
  if (siteInfo.showStaff === false) return [];
  return getCollection("staff");
}
export async function getStaffBySlug(slug: string) {
  return getEntry("staff", slug);
}
