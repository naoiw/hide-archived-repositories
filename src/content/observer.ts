import { findArchivedCards } from "./detector";
import { defaults, type Settings } from "../shared/settings";
export const CARD = "data-har-archived";
const MODE = "data-har-mode";
const HOVER = "data-har-hover";
export function startObserver(doc: Document, initial: Settings = defaults) {
  const win = doc.defaultView!;
  let settings = initial;
  let frame: number | null = null;
  let marked = new Set<Element>();
  const root = doc.documentElement;
  function refresh() {
    const next = settings.enabled ? findArchivedCards(doc, new URL(win.location.href)) : new Set<Element>();
    for (const card of marked) if (!next.has(card)) card.removeAttribute(CARD);
    for (const card of next) if (!card.hasAttribute(CARD)) card.setAttribute(CARD, "");
    marked = next;
  }
  function schedule() {
    if (frame !== null) return;
    frame = win.requestAnimationFrame(() => { frame = null; refresh(); });
  }
  function apply(next: Settings) {
    settings = next;
    root.setAttribute(MODE, next.enabled ? next.mode : "off");
    root.setAttribute(HOVER, String(next.revealOnHover));
    root.style.setProperty("--har-opacity", String(next.opacity / 100));
    refresh();
  }
  const observer = new MutationObserver(schedule);
  observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "data-testid", "data-component", "href", "role", "aria-label", "title"] });
  win.addEventListener("popstate", schedule);
  doc.addEventListener("turbo:load", schedule);
  doc.addEventListener("turbo:render", schedule);
  apply(initial);
  return {
    apply,
    stop() {
      observer.disconnect();
      if (frame !== null) win.cancelAnimationFrame(frame);
      win.removeEventListener("popstate", schedule);
      doc.removeEventListener("turbo:load", schedule);
      doc.removeEventListener("turbo:render", schedule);
      for (const card of marked) card.removeAttribute(CARD);
      root.removeAttribute(MODE);
      root.removeAttribute(HOVER);
      root.style.removeProperty("--har-opacity");
    },
  };
}
