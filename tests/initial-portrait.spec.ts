import { expect, test, type Locator } from "@playwright/test";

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

async function posterDifference(canvas: Locator, filename: string): Promise<number> {
  return canvas.evaluate(async (element, url) => {
    const poster = new Image();
    poster.src = url;
    await poster.decode();
    const thumbnail = document.createElement("canvas");
    thumbnail.width = thumbnail.height = 32;
    const context = thumbnail.getContext("2d")!;
    context.imageSmoothingQuality = "high";
    const sample = (source: CanvasImageSource) => {
      context.drawImage(source, 0, 0, 32, 32);
      return context.getImageData(0, 0, 32, 32).data;
    };
    const actual = sample(element as HTMLCanvasElement);
    const expected = sample(poster);
    const difference = actual.reduce((sum, value, index) => sum + Math.abs(value - expected[index]), 0);
    return difference / (32 * 32 * 3);
  }, `${APP_PATH}frames/${filename}`);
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
  const canvas = page.locator(".portrait-canvas");
  await expect(canvas).toHaveAttribute("data-frame", "144");
  await expect(page.locator(".ssr-poster")).toHaveCount(0);

  expect(posterRequests).toContain(`${APP_PATH}frames/frame-12.webp`);
  await expect.poll(() => posterDifference(canvas, "frame-12.webp")).toBeLessThan(5);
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
    if (pathname.startsWith(`${APP_PATH}frames/`)) posterRequests.push(pathname);
  });

  await page.goto(APP_PATH);
  const canvas = page.locator(".portrait-canvas");
  await expect(page.locator("#strength-slider")).toBeEnabled();
  posterRequests.length = 0;

  await setSliderScore(page, -15);
  await expect(canvas).toHaveAttribute("data-frame", "000");
  const firstPixels = await readCenterPixels(canvas);
  await setSliderScore(page, 15);
  await expect(canvas).toHaveAttribute("data-frame", "288");
  await expect.poll(() => readCenterPixels(canvas)).not.toEqual(firstPixels);

  expect(posterRequests).toEqual([]);
});

test("梁化经中间形态过渡到小难梁，快速回拖能还原画面", async ({ page }) => {
  await page.goto(APP_PATH);
  const canvas = page.locator(".portrait-canvas");
  await expect(page.locator("#strength-slider")).toBeEnabled();

  await setSliderScore(page, -15);
  await expect(canvas).toHaveAttribute("data-frame", "000");
  await expect.poll(() => posterDifference(canvas, "lianghua-00.webp")).toBeLessThan(12);
  const firstPixels = await readCenterPixels(canvas);

  let previous = firstPixels;
  for (let step = 1; step <= 5; step += 1) {
    await setSliderScore(page, -15 + 5 * step / 6);
    await expect(canvas).toHaveAttribute("data-frame", String(step * 8).padStart(3, "0"));
    await expect.poll(() => posterDifference(canvas, `lianghua-0${step}.webp`)).toBeLessThan(12);
    const current = await readCenterPixels(canvas);
    expect(current).not.toEqual(previous);
    previous = current;
  }

  await setSliderScore(page, -10);
  await expect(canvas).toHaveAttribute("data-frame", "048");
  await expect.poll(() => posterDifference(canvas, "frame-00.webp")).toBeLessThan(12);

  await setSliderScore(page, 15);
  await setSliderScore(page, -10);
  await setSliderScore(page, -15);
  await expect(canvas).toHaveAttribute("data-frame", "000");
  await expect.poll(() => readCenterPixels(canvas)).toEqual(firstPixels);
});
