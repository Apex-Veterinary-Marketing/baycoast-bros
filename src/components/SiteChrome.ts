// The Kadence header, footer, mobile drawer, scroll-to-top button and sticky
// call bar, copied verbatim from baycoastbros.com (src/components/replica/*.html).
// Edit those HTML files to change the menu or footer.
import headerHtml from "./replica/header.html?raw";
import footerHtml from "./replica/footer.html?raw";
import drawerHtml from "./replica/mobile-drawer.html?raw";
import scrollUpHtml from "./replica/scroll-up.html?raw";
import stickyBarHtml from "./replica/sticky-bar.html?raw";

const norm = (p: string) => (p.replace(/\/+$/, "") || "/") + (p === "/" ? "" : "/");

/** Adds WordPress's current-menu-item classes to the menu entry for `path`. */
function markCurrent(html: string, path: string) {
  const target = norm(path);
  return html.replace(
    /(<li\b[^>]*class=")([^"]*)("[^>]*>\s*(?:<div class="drawer-nav-drop-wrap">)?<a href=")([^"]+)(")/g,
    (all, open, cls, mid, href, close) => {
      if (norm(href) !== target) return all;
      return `${open}${cls} current-menu-item current_page_item${mid}${href}${close} aria-current="page"`;
    }
  );
}

export const chrome = (path: string) => ({
  header: markCurrent(headerHtml, path),
  drawer: markCurrent(drawerHtml, path),
  footer: footerHtml,
  scrollUp: scrollUpHtml,
  stickyBar: stickyBarHtml,
});
