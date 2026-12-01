// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { findArchivedCards } from "../src/content/detector";
const card = (label: string, name = "repo") => `<li><h3><a href="/owner/${name}" itemprop="name codeRepository">${name}</a></h3><span class="Label">${label}</span></li>`;
const get = (path: string) => [...findArchivedCards(document, new URL(path,"https://github.com"))];
afterEach(() => { document.body.innerHTML = ""; });
describe("repository detection", () => {
  it("dims public/private/internal archive but not normal repositories or prose", () => {
    document.body.innerHTML = '<div id="user-repositories-list"><ul>'+card("Public archive","a")+card("Private archive","b")+card("Internal archive","c")+card("Public","archive-tool")+'<li><h3><a href="/owner/d">d</a></h3><p>Archived</p></li></ul></div>';
    expect(get("/owner?tab=repositories").map(e=>e.querySelector("a")!.textContent)).toEqual(["a","b","c"]);
    expect(get("/owner")).toHaveLength(0);
    expect(get("/owner/a")).toHaveLength(0);
  });
  it("handles organization legacy and modern cards", () => {
    document.body.innerHTML = '<main><div id="org-repositories"><ul>'+card("Archived")+'</ul></div><div data-testid="list-view-item"><h3><a href="/owner/modern">modern</a></h3><span data-component="Label">Archived</span></div></main>';
    expect(get("/orgs/owner/repositories")).toHaveLength(2);
  });
  it("handles repository search only, rejects nonrepository links and misleading labels", () => {
    document.body.innerHTML = '<main><div data-testid="results-list"><div><h3><a href="/owner/repo">repo</a></h3><span class="Label">Archived</span></div><div><h3><a href="/owner/live">live</a></h3><span class="Label">Not archived</span></div><div><h3><a href="/topics/archive">topic</a></h3><span class="Label">Archived</span></div></div></main>';
    expect(get("/search?q=foo&type=repositories")).toHaveLength(1);
    expect(get("/search?q=foo&type=issues")).toHaveLength(0);
  });
});

describe("organization layout variants", () => {
  it("detects Primer list items without h2/h3 and does not dim normal or foreign-owner rows", () => {
    document.body.innerHTML = '<div role="main"><ul><li id="old"><div><a href="/Owner/old"><span>old</span></a><span class="prc-Label-Label-abc">Archived</span></div></li><li id="live"><div><a href="/owner/live">live</a><span class="prc-Label-Label-abc">Public</span></div><p>Archived</p></li><li id="foreign"><a href="/other/foreign">foreign</a><span class="Label">Archived</span></li><li id="named"><a href="/owner/archived"><span class="Label">Archived</span></a></li></ul></div>';
    expect(get("/orgs/owner/repositories").map(e => e.id)).toEqual(["old"]);
    expect(get("/owner?tab=repositories").map(e => e.id)).toEqual(["old"]);
  });
  it("handles a standalone archive status next to a repository title", () => {
    document.body.innerHTML = '<main><div role="listitem" id="archived"><div><a href="/owner/old">old</a><span>Archived</span></div></div><div role="listitem" id="live"><a href="/owner/live">live</a><p><span>Archived</span></p></div></main>';
    expect(get("/orgs/owner/repositories").map(e => e.id)).toEqual(["archived"]);
  });
  it("handles repeated div cards without known CSS classes, never an entire list", () => {
    document.body.innerHTML = '<main><section><div id="archived"><div><a href="/owner/old">old</a><span class="Label">Archived</span></div></div><div id="live"><div><a href="/owner/live">live</a></div></div></section></main>';
    expect(get("/orgs/owner/repositories").map(e => e.id)).toEqual(["archived"]);
  });
  it("ignores a multi-repository container with an archive label", () => {
    document.body.innerHTML = '<main><div role="listitem"><span class="Label">Archived</span><a href="/owner/a">a</a><a href="/owner/b">b</a></div></main>';
    expect(get("/orgs/owner/repositories")).toHaveLength(0);
  });
});
