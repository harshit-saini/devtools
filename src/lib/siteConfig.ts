import { tools } from "@/lib/tools";

export type SiteRoute = {
  path: string;
  name: string;
  description: string;
  changeFrequency: "daily" | "weekly" | "monthly";
  priority: number;
};

export const siteName = "DevTool Deck";
export const siteDescription =
  "Free, install-free developer tools that run in your browser: JSON formatter, regex tester, JWT decoder, drawing pad, QR generator, and more.";

function normalizeSiteUrl(value: string): string {
  const trimmed = value.trim();
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return withProtocol.replace(/\/+$/, "");
}

function resolveSiteUrl(): string {
  const candidate =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL ??
    "http://localhost:3000";

  return normalizeSiteUrl(candidate);
}

export const siteUrl = resolveSiteUrl();

export const siteRoutes: SiteRoute[] = [
  {
    path: "/",
    name: "Developer Tools Dashboard",
    description: "Explore browser-based developer tools without installing anything.",
    changeFrequency: "daily",
    priority: 1,
  },
  ...tools.map(({ path, name, description, priority }) => ({
    path,
    name,
    description,
    changeFrequency: "weekly" as const,
    priority,
  })),
];

export function toAbsoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}
