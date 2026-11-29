import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveConfig } from "vite";

import { resolvePagesBase } from "../scripts/pages-base-path";

const pagesConfigFile = fileURLToPath(new URL("../vite.pages.config.ts", import.meta.url));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("resolvePagesBase", () => {
  it("keeps the upstream repository path when no site path is configured", () => {
    expect(resolvePagesBase(undefined)).toBe("/liang-intensity-calibrator/");
  });

  it.each([
    ["/rheostat", "/rheostat/"],
    ["/rheostat/", "/rheostat/"],
    ["rheostat", "/rheostat/"],
    [" /rheostat ", "/rheostat/"],
  ])("normalizes %j to %j", (sitePath, expected) => {
    expect(resolvePagesBase(sitePath)).toBe(expected);
  });

  it("serves from the domain root for custom domains and user sites", () => {
    expect(resolvePagesBase("")).toBe("/");
  });
});

describe("vite.pages.config.ts", () => {
  async function resolveBase(): Promise<string> {
    const config = await resolveConfig(
      { configFile: pagesConfigFile, logLevel: "silent" },
      "build",
      "github-pages",
    );
    return config.base;
  }

  it("builds for the path of the Pages site it is deployed to", async () => {
    vi.stubEnv("PAGES_BASE_PATH", "/rheostat");
    await expect(resolveBase()).resolves.toBe("/rheostat/");
  });

  it("keeps the upstream path for local builds", async () => {
    vi.stubEnv("PAGES_BASE_PATH", undefined);
    await expect(resolveBase()).resolves.toBe("/liang-intensity-calibrator/");
  });
});
