import type { Page } from "@playwright/test";

// 预览服务把构建产物挂在子路径下，复现 GitHub Pages 的项目站点（/<仓库名>/）。
export const APP_PATH = "/rheostat/";

export async function setSliderScore(page: Page, score: number): Promise<void> {
  await page.locator("#strength-slider").evaluate((element, value) => {
    const slider = element as HTMLInputElement;
    slider.value = String(value);
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  }, score);
}
