import { createSetting } from "./settings";

/** Date Night Roulette ideas someone kept, by their wording. Kept on this device. */
const isTexts = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
export const savedDates = createSetting<string[]>("closer.dates.saved", [], isTexts);

/** Adds the idea if it isn't there, removes it if it is. Returns whether it is now saved. */
export function toggleSavedDate(text: string): boolean {
  const now = savedDates.get();
  if (now.includes(text)) { savedDates.set(now.filter((t) => t !== text)); return false; }
  savedDates.set([...now, text]);
  return true;
}
