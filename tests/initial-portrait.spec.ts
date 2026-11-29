import { expect, test, type Locator, type Page } from "@playwright/test";

import { APP_PATH, setSliderScore } from "./helpers";

async function readCenterPixels(canvas: Locator): Promise<number[]> {
  return canvas.evaluate((element) => {
    const target = element as HTMLCanvasElement;
    return Array.from(
      target
        .getContext("2d")!
        .getImageData(target.width / 2 - 16, target.height / 2 - 16, 32, 32).data,
    );
  });
}

async function settleVideo(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const video = document.querySelector<HTMLVideoElement>(".evolution-video")!;
    if (video.seeking) {
      await new Promise((resolve) => video.addEventListener("seeked", resolve, { once: true }));
    }
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

test("子路径下的静态首帧会交给 Range 视频，且没有资源加载失败", async ({ page }) => {
  const posterRequests: string[] = [];
  const videoResponses: Array<{ pathname: string; status: number }> = [];
  const failedResponses: string[] = [];
  const pageErrors: string[] = [];

  page.on("request", (request) => {
    const pathname = new URL(request.url()).pathname;
    if (/\/frames\/frame-12\.webp$/u.test(pathname)) posterRequests.push(pathname);
  });
  page.on("response", (response) => {
    const pathname = new URL(response.url()).pathname;
    if (/\/video\/liang-evolution\.(?:webm|mp4)$/u.test(pathname)) {
      videoResponses.push({ pathname, status: response.status() });
    }
    if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`);
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(APP_PATH);

  await expect(page.locator("#strength-slider")).toBeEnabled();
  await expect(page.locator(".portrait-canvas")).toHaveAttribute("data-frame", "096");
  await expect(page.locator(".ssr-poster")).toHaveCount(0);

  expect(posterRequests).toContain(`${APP_PATH}frames/frame-12.webp`);
  expect(videoResponses.some(({ pathname, status }) =>
    pathname.startsWith(`${APP_PATH}video/`) && status === 206,
  )).toBe(true);
  expect(failedResponses).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test("解码视频不改变肖像容器的正方形布局", async ({ page }) => {
  await page.goto(APP_PATH);
  await expect(page.locator("#strength-slider")).toBeEnabled();

  const dimensions = await page.evaluate(() => {
    const shell = document.querySelector<HTMLElement>(".portrait-shell")!;
    const canvas = document.querySelector<HTMLCanvasElement>(".portrait-canvas")!;
    const video = document.querySelector<HTMLVideoElement>(".evolution-video")!;
    const shellRect = shell.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    const videoRect = video.getBoundingClientRect();
    return {
      shell: { width: shellRect.width, height: shellRect.height },
      canvas: { width: canvasRect.width, height: canvasRect.height },
      video: {
        width: videoRect.width,
        height: videoRect.height,
        position: getComputedStyle(video).position,
      },
    };
  });

  expect(dimensions.shell.height).toBeCloseTo(dimensions.shell.width, 0);
  expect(dimensions.canvas.height).toBeCloseTo(dimensions.canvas.width, 0);
  expect(dimensions.video).toEqual({ width: 1, height: 1, position: "absolute" });
});

test("拖动滑杆使用视频帧更新画面，不请求等级图片", async ({ page }) => {
  const posterRequests: string[] = [];
  page.on("request", (request) => {
    const pathname = new URL(request.url()).pathname;
    if (/\/frames\/frame-\d+\.(?:png|webp)$/u.test(pathname)) posterRequests.push(pathname);
  });

  await page.goto(APP_PATH);
  const canvas = page.locator(".portrait-canvas");
  await expect(page.locator("#strength-slider")).toBeEnabled();
  posterRequests.length = 0;

  await setSliderScore(page, -10);
  await expect(canvas).toHaveAttribute("data-frame", "000");
  const firstPixels = await canvas.evaluate((element) => Array.from(
    (element as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, 32, 32).data,
  ));
  await setSliderScore(page, 15);
  await expect(canvas).toHaveAttribute("data-frame", "240");
  await expect.poll(async () => canvas.evaluate((element, previousPixels) => {
    const pixels = (element as HTMLCanvasElement)
      .getContext("2d")!
      .getImageData(0, 0, 32, 32).data;
    return pixels.some((value, index) => value !== previousPixels[index]);
  }, firstPixels)).toBe(true);

  expect(posterRequests).toEqual([]);
});

test("梁化区间显示占位图，进入小难梁后恢复视频帧", async ({ page }) => {
  const placeholderStatuses: number[] = [];
  page.on("response", (response) => {
    if (/\/frames\/placeholder\.svg$/u.test(new URL(response.url()).pathname)) {
      placeholderStatuses.push(response.status());
    }
  });

  await page.goto(APP_PATH);
  const canvas = page.locator(".portrait-canvas");
  await expect(page.locator("#strength-slider")).toBeEnabled();

  await setSliderScore(page, -15);
  await expect(canvas).toHaveAttribute("data-frame", "placeholder");
  const placeholderPixels = await readCenterPixels(canvas);
  const alphas = placeholderPixels.filter((_, index) => index % 4 === 3);
  expect(alphas.every((alpha) => alpha === 255)).toBe(true);
  expect(placeholderStatuses).toContain(200);

  await setSliderScore(page, -11);
  await expect(canvas).toHaveAttribute("data-frame", "placeholder");

  await setSliderScore(page, -10);
  await expect(canvas).toHaveAttribute("data-frame", "000");
  await expect.poll(() => readCenterPixels(canvas)).not.toEqual(placeholderPixels);

  // 视频定位尚未结束就退回梁化时，迟到的视频帧不能盖掉占位图。
  await setSliderScore(page, 15);
  await expect(canvas).toHaveAttribute("data-frame", "240");
  await setSliderScore(page, -10);
  await setSliderScore(page, -15);
  await settleVideo(page);
  await expect(canvas).toHaveAttribute("data-frame", "placeholder");
  expect(await readCenterPixels(canvas)).toEqual(placeholderPixels);
});
