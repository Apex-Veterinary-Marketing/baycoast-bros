import { siteInfo } from "../../data/site";
import type { SiteInfo } from "../../data/site";

// Accessor kept consistent with every other data module in this folder —
// even though today this just returns a static import, a future swap to a
// remote source (e.g. a small CMS-editable JSON) only touches this file.
export async function getSiteInfo(): Promise<SiteInfo> {
  return siteInfo;
}
