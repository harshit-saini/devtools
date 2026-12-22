import { describe, expect, it } from "vitest";
import { jsonToYaml, toYaml, yamlToJson } from "./yaml";

describe("toYaml", () => {
  it("converts a flat object to key: value lines", () => {
    expect(toYaml({ name: "theme", version: 2, on: true, none: null })).toBe(
      'name: theme\nversion: 2\n"on": true\nnone: null',
    );
  });

  it("quotes a value that would otherwise corrupt the YAML grammar", () => {
    expect(toYaml({ note: "a: b" })).toBe('note: "a: b"');
  });

  it("renders arrays as dashed list items", () => {
    expect(toYaml(["#111827", "#60a5fa"])).toBe('- "#111827"\n- "#60a5fa"');
  });

  it("renders empty arrays and objects using flow style", () => {
    expect(toYaml([])).toBe("[]");
    expect(toYaml({})).toBe("{}");
  });

  it.each(["00123", "1.0", "1e3", "0x1f", "true", "null", "~", "yes", "no", "on", "2024-01-01"])(
    "quotes the string %j so it stays a string",
    (text) => {
      expect(toYaml({ value: text })).toBe(`value: "${text}"`);
    },
  );
});

describe("round trip", () => {
  it.each([
    "00123", "true", "null", "a #b", "a: b", "", " padded ", "- item", "line one\nline two\n", "\ttab",
    'quote " and \\ slash', "trailing:", "é 漢 🎉", "x".repeat(300),
  ])("preserves the string %j as a value, key, and item", (text) => {
    const data = { value: text, [text]: 1, list: [text, { nested: [text, [], {}] }] };
    expect(JSON.parse(yamlToJson(jsonToYaml(JSON.stringify(data))))).toEqual(data);
  });
});

describe("yamlToJson", () => {
  it("converts YAML to indented JSON", () => {
    expect(yamlToJson("name: theme\nsizes: [1, 2]")).toBe(
      '{\n  "name": "theme",\n  "sizes": [\n    1,\n    2\n  ]\n}',
    );
  });

  it("treats empty input as null and rejects malformed input", () => {
    expect(yamlToJson("")).toBe("null");
    expect(() => yamlToJson("a: [1")).toThrow();
  });
});
