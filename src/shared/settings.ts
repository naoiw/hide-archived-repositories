export const STORAGE_KEY = "settings";
export type Settings = { enabled: boolean; mode: "dim" | "hide"; opacity: number; revealOnHover: boolean };
export const defaults: Settings = { enabled: true, mode: "dim", opacity: 30, revealOnHover: true };
export function normalize(value: unknown): Settings {
  const s = value && typeof value === "object" ? value as Partial<Settings> : {};
  return {
    enabled: typeof s.enabled === "boolean" ? s.enabled : defaults.enabled,
    mode: s.mode === "hide" ? "hide" : "dim",
    opacity: typeof s.opacity === "number" && Number.isFinite(s.opacity)
      ? Math.max(10, Math.min(90, Math.round(s.opacity / 5) * 5)) : defaults.opacity,
    revealOnHover: typeof s.revealOnHover === "boolean" ? s.revealOnHover : defaults.revealOnHover,
  };
}
export async function loadSettings(): Promise<Settings> {
  const value = await chrome.storage.local.get(STORAGE_KEY);
  return normalize(value[STORAGE_KEY]);
}
export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: normalize(settings) });
}
