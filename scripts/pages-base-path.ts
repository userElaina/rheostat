const UPSTREAM_PAGES_BASE = "/liang-intensity-calibrator/";

// `actions/configure-pages` reports the site path as "/<repo>", or "" for a custom domain or user site.
export function resolvePagesBase(sitePath: string | undefined): string {
  if (sitePath === undefined) return UPSTREAM_PAGES_BASE;
  const segments = sitePath.trim().split("/").filter(Boolean);
  return segments.length > 0 ? `/${segments.join("/")}/` : "/";
}
