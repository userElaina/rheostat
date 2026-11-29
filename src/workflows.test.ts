import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));

function readProjectFile(path: string): string {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

const pagesWorkflow = readProjectFile(".github/workflows/deploy-pages.yml");

describe("Pages publish workflow", () => {
  it("runs on every push to main and can be started manually", () => {
    expect(pagesWorkflow).toMatch(
      /^on:\s*\n\s+push:\s*\n\s+branches:\s*\[main\]\s*\n\s+workflow_dispatch:\s*$/m,
    );
  });

  it("may push the built site back to the repository", () => {
    expect(pagesWorkflow).toMatch(/^permissions:\s*\n\s+contents:\s*write\s*$/m);
  });

  it("builds first, then publishes dist to the gh-pages root without Jekyll", () => {
    const steps = [
      "npm ci",
      "npm run build",
      'cp -a dist/. "$site"/',
      'touch "$site/.nojekyll"',
      "git push origin HEAD:gh-pages",
    ];
    const positions = steps.map((step) => pagesWorkflow.indexOf(step));

    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });
});

describe("retired infrastructure", () => {
  it("contains no active R2 upload command anywhere in tracked operational files", () => {
    const trackedFiles = execFileSync("git", ["ls-files"], {
      cwd: projectRoot,
      encoding: "utf8",
    })
      .trim()
      .split("\n")
      .filter(Boolean)
      .filter((path) => !path.startsWith("docs/plans/"))
      .filter((path) => !/(?:^|\/)(?:package-lock|pnpm-lock)\.yaml?$/.test(path))
      .filter((path) => path !== "package-lock.json")
      .filter((path) => path !== "src/workflows.test.ts");
    const forbiddenPatterns = [
      new RegExp(["wrangler", "r2", "(?:bucket|object)"].join("\\s+"), "i"),
      new RegExp(["media", "upload"].join(":"), "i"),
      new RegExp(["upload", "videos"].join("-"), "i"),
    ];
    const offenders: string[] = [];

    for (const path of trackedFiles) {
      const content = readFileSync(new URL(`../${path}`, import.meta.url));
      if (content.includes(0)) continue;
      const text = content.toString("utf8");
      if (forbiddenPatterns.some((pattern) => pattern.test(text))) offenders.push(path);
    }

    expect(offenders).toEqual([]);
  });
});
