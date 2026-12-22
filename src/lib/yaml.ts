import { parse, stringify } from "yaml";

/**
 * `compat` also quotes strings such as "yes" and "on", which YAML 1.1 parsers (still common) read
 * as booleans. Line folding is off so long strings stay on one line.
 */
export function toYaml(value: unknown): string {
  return stringify(value, { compat: "yaml-1.1", lineWidth: 0 }).trimEnd();
}

export function jsonToYaml(json: string): string {
  return toYaml(JSON.parse(json));
}

export function yamlToJson(yaml: string): string {
  return JSON.stringify(parse(yaml) ?? null, null, 2);
}
