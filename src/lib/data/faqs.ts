import { getCollection } from "astro:content";

export async function getAllFaqs() {
  const faqs = await getCollection("faqs");
  return faqs.sort((a, b) => a.data.order - b.data.order);
}
