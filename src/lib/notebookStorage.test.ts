import { expect, it } from "vitest";
import { parseSavedCells } from "./notebookStorage";

it("reads saved cells", () => {
  expect(parseSavedCells('["1 + 1", ""]')).toEqual(["1 + 1", ""]);
});

it.each(["", "{", "[]", "{}", "[1]"])("rejects malformed data %j", (raw) => {
  expect(parseSavedCells(raw)).toBeNull();
});
