import type { NextConfig } from "next";
import { signalingUrl } from "./src/lib/webrtc/config";

const isDev = process.env.NODE_ENV === "development";

function contentSecurityPolicy(directives: Record<string, string[]>): string {
  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ");
}

// connect-src is what matters most here: people paste tokens and private data into these tools, so
// pages may only talk to this origin and the signaling server. Scripts need 'unsafe-inline' because
// every page is static, and Next.js nonces would force them all to render per request.
const pageCsp = contentSecurityPolicy({
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-inline'",
    // Excalidraw's export compiles a WebAssembly font subsetter.
    "'wasm-unsafe-eval'",
    ...(isDev ? ["'unsafe-eval'"] : []),
  ],
  "style-src": ["'self'", "'unsafe-inline'"],
  // Markdown previews can show remote images.
  "img-src": ["'self'", "data:", "blob:", "https:", "http:"],
  "font-src": ["'self'", "data:"],
  "connect-src": ["'self'", "data:", "blob:", new URL(signalingUrl()).origin, ...(isDev ? ["ws:"] : [])],
  "worker-src": ["'self'", "blob:"],
  "media-src": ["'self'", "blob:"],
  // Excalidraw can embed videos and other sites in a drawing.
  "frame-src": ["https:"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
});

// Notebook cells are the visitor's own code: they need eval, and may call any API. A worker loaded
// from a file uses the policy of its own response, so this does not loosen the page's policy.
const notebookWorkerCsp = contentSecurityPolicy({
  "default-src": ["'none'"],
  "script-src": ["'self'", "'unsafe-eval'", "https:"],
  "connect-src": ["*"],
});

const securityHeaders = [
  { key: "Content-Security-Policy", value: pageCsp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // An empty allowlist - camera=() - disables the feature for every origin including this one, so
  // it blocked getUserMedia on the peer-to-peer video tool. `self` grants it to this origin only,
  // which still keeps it away from any embedded frame.
  //
  // This has to stay on the catch-all rule rather than being scoped to the video route:
  // Permissions-Policy binds to the document, and a client-side navigation does not fetch a new
  // one. A route-scoped grant would work on a hard load of /meet and silently fail after
  // navigating there from another tool.
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(self), display-capture=(self), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/jupiter-notebook", destination: "/jupyter-notebook", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Later rules win when two set the same header.
        source: "/notebook-worker.js",
        headers: [{ key: "Content-Security-Policy", value: notebookWorkerCsp }],
      },
    ];
  },
};

export default nextConfig;
