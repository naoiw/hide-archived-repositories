// Only examine known repository-list surfaces. Unknown markup is left untouched.
const LABELS = 'span.Label, span[class*="Label"], [data-testid="repository-visibility"], [data-testid="archived-label"], [data-testid="repository-archived-label"], [data-component="Label"]';
const ARCHIVED = /^(?:(?:public|private|internal)\s+)?archiv(?:e|ed)$/i;
const REPO_PATH = /^\/[^/]+\/[^/]+\/?$/;
const RESERVED = new Set(["orgs", "users", "search", "settings", "topics", "collections", "marketplace", "features", "sponsors", "login", "logout", "notifications"]);
export function surface(url: URL): "profile" | "organization" | "search" | null {
  if (url.hostname !== "github.com") return null;
  if (/^\/[^/]+\/?$/.test(url.pathname) && url.searchParams.get("tab") === "repositories") return "profile";
  if (/^\/orgs\/[^/]+\/repositories\/?$/.test(url.pathname)) return "organization";
  if (url.pathname === "/search" && /^(repositories|repos)$/i.test(url.searchParams.get("type") ?? "")) return "search";
  return null;
}
function hasRepositoryLink(card: Element): boolean {
  return Array.from(card.querySelectorAll<HTMLAnchorElement>('a[itemprop="name codeRepository"], h3 a[href], h2 a[href], [data-testid="list-view-item-title"] a[href], a[data-testid="list-view-item-title"], a[data-testid="repository-name"], a[data-testid="repository-link"]')).some(link => {
    try {
      const url = new URL(link.getAttribute("href") ?? "", "https://github.com");
      return url.hostname === "github.com" && REPO_PATH.test(url.pathname) && !RESERVED.has(url.pathname.split("/")[1].toLowerCase());
    } catch { return false; }
  });
}
function archived(card: Element): boolean {
  return Array.from(card.querySelectorAll(LABELS)).some(label => ARCHIVED.test((label.textContent ?? "").trim().replace(/\s+/g, " ")));
}
export function findArchivedCards(doc: Document, url: URL): Set<Element> {
  const kind = surface(url);
  if (!kind) return new Set();
  const selector = kind === "profile"
    ? '#user-repositories-list li'
    : kind === "organization"
    ? '#org-repositories li, main [data-testid="list-view-item"], main [data-testid="repository-list"] li, main [data-testid="repository-list-item"]'
    : 'main [data-testid="results-list"] > div, main [data-testid="search-result"], main [data-testid="repository-result"], main .repo-list-item, main [data-testid="results-list"] li';
  const matches = Array.from(doc.querySelectorAll(selector)).filter(card => hasRepositoryLink(card) && archived(card));
  // Prefer the innermost matching card; never dim an entire nested list.
  return new Set(matches.filter(card => !matches.some(other => other !== card && card.contains(other))));
}
