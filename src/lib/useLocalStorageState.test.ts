import { describe, expect, it } from "vitest";
import { createReadOnce } from "./useLocalStorageState";

describe("createReadOnce", () => {
  it("ignores later writes, so an autosave cannot overwrite newer input", () => {
    let stored: string | null = "restored";
    const read = createReadOnce(() => stored, "default", (raw) => raw);
    expect(read()).toBe("restored");
    stored = "autosaved";
    expect(read()).toBe("restored");
  });

  it("falls back to the default when nothing is stored", () => {
    expect(createReadOnce(() => null, "default", (raw) => raw)()).toBe("default");
  });

  it("returns a stable reference for parsed objects", () => {
    const read = createReadOnce(() => "[1]", [] as number[], (raw) => JSON.parse(raw) as number[]);
    expect(read()).toBe(read());
  });
});
