/** The single list of tools behind the dashboard, sidebar, sitemap, and structured data. */
export type ToolCategory = "Collaborate" | "Create" | "Analyze";

export const toolCategories: ToolCategory[] = ["Collaborate", "Create", "Analyze"];

type ToolDefinition = {
  path: `/${string}`;
  name: string;
  description: string;
  category: ToolCategory;
  highlights: readonly string[];
  /** Sitemap priority. */
  priority: number;
};

export const tools = [
  {
    path: "/meet",
    name: "Peer Video Chat",
    description: "Browser-to-browser video calls with screen sharing and text chat, no account needed.",
    category: "Collaborate",
    highlights: ["Screen share", "Direct P2P"],
    priority: 0.84,
  },
  {
    path: "/file-share",
    name: "Peer File Share",
    description: "Send files straight to another browser, checksummed end to end with no upload.",
    category: "Collaborate",
    highlights: ["No upload", "Verified"],
    priority: 0.84,
  },
  {
    path: "/live-notepad",
    name: "Live Notepad",
    description: "One shared note several people edit at once, with live cursors and no server copy.",
    category: "Collaborate",
    highlights: ["Real-time", "Live cursors"],
    priority: 0.84,
  },
  {
    path: "/notepad",
    name: "Notepad",
    description: "Scratchpad with auto-save, quick import, export, and clipboard actions.",
    category: "Create",
    highlights: ["Auto-save", "Word count"],
    priority: 0.82,
  },
  {
    path: "/editor",
    name: "Code Editor",
    description: "Monaco-powered editor with templates, per-language drafts, and export actions.",
    category: "Create",
    highlights: ["Monaco", "Templates"],
    priority: 0.82,
  },
  {
    path: "/jupyter-notebook",
    name: "Jupyter Notebook",
    description: "Notebook-like JavaScript cells that run and save entirely in your browser.",
    category: "Create",
    highlights: ["Cell runner", "Local-only"],
    priority: 0.78,
  },
  {
    path: "/draw",
    name: "Drawing Pad",
    description: "Excalidraw whiteboard with local autosave and scene export support.",
    category: "Create",
    highlights: ["Excalidraw", "Scene save"],
    priority: 0.78,
  },
  {
    path: "/qr",
    name: "QR Generator",
    description: "Turn URLs into downloadable QR codes for quick sharing and mobile testing.",
    category: "Create",
    highlights: ["PNG export", "Local-only"],
    priority: 0.8,
  },
  {
    path: "/markdown",
    name: "Markdown Tool",
    description: "Write markdown with a live preview, split view, and import/export actions.",
    category: "Create",
    highlights: ["Live preview", "Open .md"],
    priority: 0.82,
  },
  {
    path: "/diff",
    name: "Diff Tool",
    description: "Visual side-by-side diff with editor controls and change stats.",
    category: "Analyze",
    highlights: ["Monaco diff", "Change stats"],
    priority: 0.8,
  },
  {
    path: "/csv",
    name: "CSV Viewer",
    description: "Upload CSV files into an interactive grid with filters and quick search.",
    category: "Analyze",
    highlights: ["ag-Grid", "JSON export"],
    priority: 0.8,
  },
  {
    path: "/json-yaml",
    name: "JSON / YAML Converter",
    description: "Convert JSON to YAML and back without leaving your browser.",
    category: "Analyze",
    highlights: ["JSON", "YAML", "Both ways"],
    priority: 0.8,
  },
  {
    path: "/http-headers",
    name: "HTTP Header Inspector",
    description: "Parse raw request or response headers into readable key/value rows.",
    category: "Analyze",
    highlights: ["Headers", "Inspector"],
    priority: 0.78,
  },
  {
    path: "/color-tools",
    name: "Color Theme Picker",
    description: "Pick colors and generate CSS variables to build consistent website themes.",
    category: "Create",
    highlights: ["Color picker", "Theme CSS"],
    priority: 0.78,
  },
  {
    path: "/uuid-generator",
    name: "UUID Generator",
    description: "Generate one or many UUID v4 values instantly with browser crypto.",
    category: "Analyze",
    highlights: ["UUID v4", "Bulk"],
    priority: 0.78,
  },
  {
    path: "/time-converter",
    name: "Time Converter",
    description: "Convert Unix timestamps and ISO date/time values both ways.",
    category: "Analyze",
    highlights: ["Unix", "ISO"],
    priority: 0.78,
  },
  {
    path: "/url-parser",
    name: "URL Parser / Builder",
    description: "Inspect URL parts and query strings for debugging links and APIs.",
    category: "Analyze",
    highlights: ["Query params", "URL parts"],
    priority: 0.78,
  },
  {
    path: "/base64",
    name: "Base64 Encoder/Decoder",
    description: "Encode or decode Base64 values locally for tokens, fixtures, and API testing.",
    category: "Analyze",
    highlights: ["Encode", "Decode"],
    priority: 0.8,
  },
  {
    path: "/json",
    name: "JSON Formatter",
    description: "Validate, format, minify, and sort JSON with instant parse feedback.",
    category: "Analyze",
    highlights: ["Validation", "Sort keys"],
    priority: 0.84,
  },
  {
    path: "/regex",
    name: "Regex Tester",
    description: "Live regex matching with flag toggles, captures, and replacement preview.",
    category: "Analyze",
    highlights: ["Captures", "Replace preview"],
    priority: 0.8,
  },
  {
    path: "/jwt",
    name: "JWT Decoder",
    description: "Decode JWT header and payload with readable claim timestamps.",
    category: "Analyze",
    highlights: ["Claims", "Date hints"],
    priority: 0.8,
  },
] as const satisfies readonly ToolDefinition[];

export type Tool = (typeof tools)[number];
export type ToolPath = Tool["path"];
