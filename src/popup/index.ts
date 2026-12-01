import { defaults, loadSettings, normalize, saveSettings, type Settings } from "../shared/settings";
const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const enabled = byId<HTMLInputElement>("enabled");
const mode = byId<HTMLSelectElement>("mode");
const opacity = byId<HTMLInputElement>("opacity");
const hover = byId<HTMLInputElement>("hover");
const reset = byId<HTMLButtonElement>("reset");
const value = byId<HTMLOutputElement>("value");
const status = byId<HTMLParagraphElement>("status");
let queue = Promise.resolve();
let generation = 0;
function render(s: Settings) {
  enabled.checked = s.enabled;
  mode.value = s.mode;
  opacity.value = String(s.opacity);
  hover.checked = s.revealOnHover;
  value.value = s.opacity + "%";
  enabled.disabled = reset.disabled = false;
  mode.disabled = !s.enabled;
  opacity.disabled = hover.disabled = !s.enabled || s.mode !== "dim";
}
function commit(s: Settings) {
  const settings = normalize(s);
  render(settings);
  const id = ++generation;
  status.textContent = "保存中…";
  queue = queue.then(async () => {
    try { await saveSettings(settings); if (id === generation) status.textContent = "保存しました"; }
    catch { if (id === generation) status.textContent = "設定の保存に失敗しました"; }
  });
}
function read(): Settings {
  return { enabled: enabled.checked, mode: mode.value === "hide" ? "hide" : "dim", opacity: Number(opacity.value), revealOnHover: hover.checked };
}
void loadSettings().then(settings => {
  render(settings);
  for (const control of [enabled, mode, opacity, hover]) control.addEventListener("input", () => commit(read()));
  reset.addEventListener("click", () => commit(defaults));
}).catch(() => { status.textContent = "設定を読み込めませんでした"; });
