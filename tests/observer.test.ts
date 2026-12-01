// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { startObserver, CARD } from "../src/content/observer";
import { defaults, normalize } from "../src/shared/settings";
afterEach(() => { document.body.innerHTML = ""; history.replaceState({}, "", "/"); vi.restoreAllMocks(); });
it("reacts to inserted, relabeled and removed cards and restores when disabled", async () => {
  history.replaceState({}, "", "/owner?tab=repositories");
  document.body.innerHTML = '<div id="user-repositories-list"><ul></ul></div>';
  const controller = startObserver(document);
  try {
    const list = document.querySelector("ul")!;
    list.innerHTML = '<li><h3><a href="/owner/r">r</a></h3><span class="Label">Archived</span></li>';
    await vi.waitFor(() => expect(list.querySelector("li")!.hasAttribute(CARD)).toBe(true));
    controller.apply({...defaults,mode:"hide"});
    expect(document.documentElement.getAttribute("data-har-mode")).toBe("hide");
    list.querySelector("span")!.textContent = "Public";
    await vi.waitFor(() => expect(list.querySelector("li")!.hasAttribute(CARD)).toBe(false));
    list.querySelector("span")!.textContent = "Archived";
    await vi.waitFor(() => expect(list.querySelector("li")!.hasAttribute(CARD)).toBe(true));
    controller.apply({...defaults,enabled:false});
    expect(list.querySelector("li")!.hasAttribute(CARD)).toBe(false);
    controller.apply(defaults);
    history.pushState({}, "", "/owner");
    document.dispatchEvent(new Event("turbo:load"));
    await vi.waitFor(() => expect(list.querySelector("li")!.hasAttribute(CARD)).toBe(false));
  } finally { controller.stop(); }
});
it("normalizes corrupted settings", () => {
  expect(normalize({mode:"invalid",opacity:999,enabled:"yes",revealOnHover:false})).toEqual({...defaults,opacity:90,revealOnHover:false});
  expect(normalize(null)).toEqual(defaults);
});
