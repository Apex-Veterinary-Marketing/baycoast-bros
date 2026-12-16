import { getCollection, getEntry, type CollectionEntry } from "astro:content";

export type PageCollection = "services" | "locations" | "blog" | "pages";
export type AnyPage = CollectionEntry<PageCollection>;

/** Every routable entry except the homepage (served by src/pages/index.astro). */
export async function getRoutablePages(): Promise<AnyPage[]> {
  const all = await Promise.all((["services", "locations", "blog", "pages"] as const).map((c) => getCollection(c)));
  return all.flat().filter((e) => !(e.collection === "pages" && e.id === "home"));
}

export async function getHomePage() {
  const home = await getEntry("pages", "home");
  if (!home) throw new Error("src/content/pages/home.md is missing");
  return home;
}

export async function getServices(category?: "exterior" | "window") {
  const all = await getCollection("services");
  return category ? all.filter((s) => s.data.category === category) : all;
}

export async function getLocations() {
  return getCollection("locations");
}

export async function getBlogPosts() {
  return (await getCollection("blog")).sort((a, b) => b.data.publishedDate.getTime() - a.data.publishedDate.getTime());
}

// Per-page stylesheets, keyed by entry id. Inlined in <head> like WordPress did.
const pageCss = import.meta.glob<string>("../../styles/replica/pages/*.css", { query: "?raw", import: "default", eager: true });

export function getPageCss(id: string): string | undefined {
  // The December 2026 posts (src/content/blog/blog/*.md, URLs /blog/<slug>/) share one stylesheet.
  return pageCss[`../../styles/replica/pages/${id}.css`] ?? (id.startsWith("blog/") ? pageCss["../../styles/replica/pages/blog-post.css"] : undefined);
}
