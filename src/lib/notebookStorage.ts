/** Reads the saved list of cell sources, or returns null if it is missing, empty, or malformed. */
export function parseSavedCells(raw: string): string[] | null {
  try {
    const value: unknown = JSON.parse(raw);
    const isValid = Array.isArray(value) && value.length > 0 && value.every((code) => typeof code === "string");
    return isValid ? (value as string[]) : null;
  } catch {
    return null;
  }
}
