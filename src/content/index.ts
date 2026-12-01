import { defaults, loadSettings, normalize, STORAGE_KEY } from "../shared/settings";
import { startObserver } from "./observer";
const controller = startObserver(document, { ...defaults, enabled: false });
let changed = false;
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[STORAGE_KEY]) {
    changed = true;
    controller.apply(normalize(changes[STORAGE_KEY].newValue));
  }
});
void loadSettings().then(settings => {
  if (!changed) controller.apply(settings);
}).catch(error => console.warn("[Hide Archived Repositories] Settings unavailable", error));
