// Excalidraw downloads its canvas fonts from a CDN (esm.sh) unless they are served locally.
// Copy them out of the installed package so the drawing pad makes no third-party requests.
import { cpSync } from "node:fs";
import { fileURLToPath } from "node:url";

const source = new URL("../node_modules/@excalidraw/excalidraw/dist/prod/fonts/", import.meta.url);
const target = new URL("../public/excalidraw/fonts/", import.meta.url);

cpSync(fileURLToPath(source), fileURLToPath(target), { recursive: true });
