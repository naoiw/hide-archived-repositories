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

// Organization lists have multiple layouts (including Primer React). Do not depend
// on a particular generated CSS class or require a heading around the repository link.
const ORG_ROOTS = 'main, [role="main"], #org-repositories, [data-testid="repository-list"]';
const ORG_ROWS = 'li, [role="listitem"], [role="row"], tr, [data-testid="list-view-item"], [data-testid="repository-list-item"], [data-testid="repository-item"], [data-component="ListItem"], [data-component="ListView.Item"], [data-component="ListViewItem"], .Box-row';
const ORG_LABELS = LABELS + ', [class*="label" i], [data-testid*="archive" i], [aria-label], [title], [data-component="Badge"]';
function organizationLinks(container: Element, owner: string): Set<string> {
  const names = new Set<string>();
  for (const link of container.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    try {
      const target = new URL(link.getAttribute("href") ?? "", "https://github.com");
      if (target.hostname !== "github.com" || !REPO_PATH.test(target.pathname)) continue;
      const [, account, name] = target.pathname.split("/");
      if (account.toLowerCase() !== owner || !/^[a-z0-9_.-]+$/i.test(name)) continue;
      const text = (link.textContent ?? "").trim().replace(/\s+/g, "").toLowerCase();
      if (text === name.toLowerCase() || text === (account + "/" + name).toLowerCase() ||
          link.matches('a[itemprop="name codeRepository"], a[data-testid="repository-name"], a[data-testid="repository-link"], a[data-testid="list-view-item-title"]')) {
        names.add(name.toLowerCase());
      }
    } catch { /* not a repository link */ }
  }
  return names;
}
function isOrgArchiveLabel(element: Element): boolean {
  if (element.closest('a, button, [role="button"], [role="menu"], [role="menuitem"]')) return false;
  const text = (element.textContent ?? "").trim().replace(/\s+/g, " ");
  return ARCHIVED.test(text) || ["aria-label", "title"].some(attr => ARCHIVED.test(element.getAttribute(attr)?.trim() ?? ""));
}
function organizationCards(doc: Document, owner: string): Set<Element> {
  const roots = Array.from(doc.querySelectorAll(ORG_ROOTS));
  const result = new Set<Element>();
  for (const root of roots) {
    const badges = Array.from(root.querySelectorAll(ORG_LABELS)).filter(isOrgArchiveLabel);
    // Some layouts use a plain span for status next to the title. Accept it only
    // in a compact title group that itself contains exactly one repository link.
    for (const span of root.querySelectorAll("span")) {
      if (span.childElementCount || !isOrgArchiveLabel(span) || !span.parentElement) continue;
      if (organizationLinks(span.parentElement, owner).size === 1 &&
          !span.parentElement.matches(ORG_ROWS) &&
          !span.closest('p, [data-testid="repository-description"]')) badges.push(span);
    }
    for (const badge of new Set(badges)) {
      const row = badge.closest(ORG_ROWS);
      if (row && row !== root && root.contains(row) && organizationLinks(row, owner).size === 1) {
        result.add(row);
        continue;
      }
      // Unknown div-based layout: only accept a repeated sibling card with a
      // different repository name. Never mark a wrapper containing several repos.
      for (let node = badge.parentElement; node && node !== root; node = node.parentElement) {
        const names = organizationLinks(node, owner);
        if (names.size > 1) break;
        if (names.size !== 1 || !node.parentElement) continue;
        const sibling = Array.from(node.parentElement.children).some(other =>
          other !== node && other.tagName === node!.tagName &&
          organizationLinks(other, owner).size === 1 &&
          [...organizationLinks(other, owner)].some(name => !names.has(name)));
        if (sibling) { result.add(node); break; }
      }
    }
  }
  return new Set([...result].filter(card => ![...result].some(other => other !== card && card.contains(other))));
}

export function findArchivedCards(doc: Document, url: URL): Set<Element> {
  const kind = surface(url);
  if (!kind) return new Set();
  if (kind === "organization") return organizationCards(doc, url.pathname.split("/")[2].toLowerCase());
  if (kind === "profile" && !doc.querySelector("#user-repositories-list")) {
    // Organization profile links may use the same tab URL as personal profiles.
    return organizationCards(doc, url.pathname.split("/")[1].toLowerCase());
  }
  const selector = kind === "profile"
    ? '#user-repositories-list li'
    : 'main [data-testid="results-list"] > div, main [data-testid="search-result"], main [data-testid="repository-result"], main .repo-list-item, main [data-testid="results-list"] li';
  const matches = Array.from(doc.querySelectorAll(selector)).filter(card => hasRepositoryLink(card) && archived(card));
  // Prefer the innermost matching card; never dim an entire nested list.
  return new Set(matches.filter(card => !matches.some(other => other !== card && card.contains(other))));
}
