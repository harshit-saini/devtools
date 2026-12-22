# DevTool Deck

Free developer tools that run in the browser: JSON and YAML conversion, regex testing, JWT decoding,
diffing, CSV viewing, a code editor, a whiteboard, and more. Everything you type stays in your
browser, except in the peer-to-peer tools, which send it directly to the people in your room.

Built with Next.js (App Router), React, and TypeScript. Every page is static.

## Getting started

Requires Node.js 22.12 or later.

```bash
npm ci --ignore-scripts
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). No dependency needs its install script, so
`--ignore-scripts` is a safe default.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests (Vitest) |

CI runs lint, typecheck, tests, and build on every pull request. It first rejects source lines over
1,000 characters, because this repository was once infected with code hidden on very long lines.

## Adding a tool

1. Add an entry to `src/lib/tools.ts`. The dashboard, sidebar, and sitemap all read from it.
2. Add its icon to `src/components/toolIcons.ts`. TypeScript reports an error until you do.
3. Create `src/app/<path>/page.tsx`, plus a `layout.tsx` for its metadata.

For colors, use the variables in `src/app/globals.css` so the tool works in light and dark themes.

## Security headers

`next.config.ts` sets a Content Security Policy that limits network requests to this origin and the
signaling server. A tool that calls another host needs that host added to `connect-src`. Notebook
cells run in `public/notebook-worker.js`, which has its own policy because they need `eval`.

## Peer-to-peer tools

Three tools connect browsers directly to each other rather than through this app:

| Route | Tool | What it does |
| --- | --- | --- |
| `/meet` | Peer Video Chat | Camera, microphone, screen sharing, and text chat |
| `/file-share` | Peer File Share | Chunked file transfer with progress and end-to-end checksums |
| `/live-notepad` | Live Notepad | One shared note edited concurrently, with live cursors |

Media, file bytes, and note contents travel straight between browsers over WebRTC. A separate
signaling server ([peer-server](https://github.com/harshit-saini/peer-server)) only introduces
peers to each other by room code and relays the SDP and ICE messages needed to open the
connection; it never sees any content.

### Running them locally

1. Start the signaling server (defaults to port 8080):

   ```bash
   cd ../peer-server && npm install && npm run dev
   ```

2. Copy `.env.example` to `.env.local` and point `NEXT_PUBLIC_PEER_SERVER_URL` at it. The default
   (`ws://localhost:8080`) already matches the command above.

3. `npm run dev`, open one of the routes in two browser windows, and join the same room code -
   the invite-link button copies a URL that carries the code for you.

### Things worth knowing

- **A secure context is required.** `getUserMedia`, `getDisplayMedia`, and `crypto.subtle` only
  work over HTTPS or on `localhost`, and a page served over HTTPS cannot open a `ws://` socket. To
  test across two machines, run `npm run dev:https` and put TLS in front of the signaling server so
  it can be reached over `wss://`.
- **`Permissions-Policy` is set app-wide, not per route** (`next.config.ts`). The header binds to
  the document, and a client-side navigation does not fetch a new one - so a camera grant scoped to
  `/meet` would work on a hard load and fail silently after navigating there from another tool.
- **STUN only, by default.** Most home and office networks connect fine, but symmetric NAT and
  restrictive corporate firewalls cannot be traversed without a relay; those connections fail and
  the UI says so. Set `NEXT_PUBLIC_TURN_URLS` to supply one.
- **Anyone with a room code can join it.** Codes are generated from the platform CSPRNG at roughly
  35 bits, and a room exists only while its members are connected, but the code is the only thing
  keeping others out. A direct connection also reveals your IP address to the other peers.
- **Nothing is persisted.** A shared note lives only in the open tabs; received files sit in the
  tab's memory until saved, which is why transfers are capped at 256 MB.

### Shared implementation

`src/lib/webrtc/` holds the parts all three tools share: the signaling client, the peer mesh and
its negotiation, the in-band message protocol and its validators, a Logoot sequence CRDT for the
notepad, and the file-transfer chunking and integrity checks. The pure logic there is unit tested
under `src/lib/webrtc/*.test.ts`.

## Deployment

The app deploys to Vercel. Set `NEXT_PUBLIC_SITE_URL` to the public URL and
`NEXT_PUBLIC_PEER_SERVER_URL` to a `wss://` signaling server; see `.env.example`. Both are read at
build time, so rebuild after changing them. The build downloads fonts from Google and serves them
from this origin.
