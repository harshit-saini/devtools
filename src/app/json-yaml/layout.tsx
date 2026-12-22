import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/routeMetadata";

export const metadata: Metadata = createRouteMetadata({
  title: "JSON to YAML and YAML to JSON Converter",
  description: "Convert JSON to YAML, or YAML to JSON, locally in your browser.",
  canonicalPath: "/json-yaml",
});

export default function JsonYamlLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
