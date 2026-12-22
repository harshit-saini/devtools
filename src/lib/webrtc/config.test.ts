import { afterEach, expect, it, vi } from "vitest";
import { signalingUrl } from "./config";

afterEach(() => vi.unstubAllEnvs());

it.each([
  ["https://peer.example.com", "wss://peer.example.com"],
  ["http://localhost:8080", "ws://localhost:8080"],
  ["wss://peer.example.com/path", "wss://peer.example.com/path"],
  ["", "ws://localhost:8080"],
])("reads %j as %j", (configured, expected) => {
  vi.stubEnv("NEXT_PUBLIC_PEER_SERVER_URL", configured);
  expect(signalingUrl()).toBe(expected);
});
