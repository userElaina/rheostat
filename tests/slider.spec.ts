import { expect, test } from "@playwright/test";

import { APP_PATH, setSliderScore } from "./helpers";

const milestones = [
  [-15, "梁化"],
  [-10, "小难梁"],
  [-5, "梁白开"],
  [0, "梁子"],
  [5, "梁武峰"],
  [10, "梁圣"],
  [15, "梁祖"],
] as const;

function formatLevel(score: number): string {
  if (score === 0) return "00";
  return `${score > 0 ? "+" : "-"}${String(Math.abs(score)).padStart(2, "0")}`;
}

test("页面包含 31 级控制和七个命名节点", async ({ page }) => {
  await page.goto(APP_PATH);
  const slider = page.locator("#strength-slider");

  await expect(slider).toBeEnabled();
  await expect(slider).toHaveAttribute("min", "-15");
  await expect(slider).toHaveAttribute("max", "15");
  await expect(slider).toHaveAttribute("step", "0.01");
  await expect(page.locator(".tick")).toHaveCount(31);
  await expect(page.locator(".stage-marker")).toHaveText([
    "梁化", "小难梁", "梁白开", "梁子", "梁武峰", "梁圣", "梁祖",
  ]);
});

test("七个里程碑同步更新文字、分值与 Canvas 描述", async ({ page }) => {
  await page.goto(APP_PATH);
  for (const [score, stage] of milestones) {
    await setSliderScore(page, score);
    await expect(page.locator(".stage-name")).toHaveText(stage);
    await expect(page.locator(".level-output")).toHaveText(formatLevel(score));
    await expect(page.locator(".portrait-canvas")).toHaveAttribute("aria-label", `当前形态：${stage}`);
  }
});

test("键盘可以把滑杆移动到梁祖", async ({ page }) => {
  await page.goto(APP_PATH);
  const slider = page.locator("#strength-slider");
  await expect(slider).toBeEnabled();
  await slider.focus();
  await slider.press("End");
  await expect(slider).toHaveValue("15");
  await expect(slider).toHaveAttribute("aria-valuetext", "梁祖，强度 +15，范围 -15 到 +15");
});

test("七个状态标签与对应大刻度对准，页面没有横向溢出", async ({ page }) => {
  await page.goto(APP_PATH);
  const alignments = await page.locator(".stage-marker").evaluateAll((markers) =>
    markers.map((marker, index) => {
      const markerRect = marker.getBoundingClientRect();
      const tickRect = document
        .querySelector<HTMLElement>(`.tick[data-score="${-15 + index * 5}"]`)!
        .getBoundingClientRect();
      return Math.abs(markerRect.left + markerRect.width / 2 - (tickRect.left + tickRect.width / 2));
    }),
  );
  for (const offset of alignments) expect(offset).toBeLessThanOrEqual(1);

  const viewport = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(viewport.scrollWidth).toBeLessThanOrEqual(viewport.clientWidth);
});
