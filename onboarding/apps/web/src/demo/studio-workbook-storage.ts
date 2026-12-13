import { studioWorkbooks, type StudioWorkbookId } from "./studio-workbook";

export function workbookStorageKey(epoch: number, hireId: string, station: StudioWorkbookId) {
  return `ensapia:workbook:v1:${epoch}:${hireId}:${station}`;
}

export function readWorkbookDraft(key: string, station: StudioWorkbookId): string[] | null {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    if (Array.isArray(stored) && stored.length === studioWorkbooks[station].fields.length &&
      stored.every((entry) => typeof entry === "string" && entry.trim().length > 0)) {
      return stored;
    }
  } catch {
    // Continue with an empty workbook when browser storage is unavailable.
  }
  return null;
}
