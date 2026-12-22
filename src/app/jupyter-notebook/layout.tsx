import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/routeMetadata";

export const metadata: Metadata = createRouteMetadata({
  title: "Jupyter Notebook",
  description: "Notebook-style JavaScript cells that execute fully in-browser with no server.",
  canonicalPath: "/jupyter-notebook",
});

export default function JupyterNotebookLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
