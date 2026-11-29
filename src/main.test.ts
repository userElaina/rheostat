// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const controller = {
    canvas: document.createElement("canvas"),
    slider: document.createElement("input"),
    score: 0,
    setScore: vi.fn(),
    setFirstFrameReady: vi.fn(),
    setReady: vi.fn(),
    setError: vi.fn(),
  };
  const renderer = {
    drawPoster: vi.fn<() => Promise<void>>(),
    loadVideo: vi.fn<() => Promise<void>>(),
    render: vi.fn(),
    redraw: vi.fn(),
  };
  return {
    controller,
    renderer,
    mountApp: vi.fn((
      _root: HTMLElement,
      _onScoreChange?: (score: number) => void,
      _poster?: HTMLImageElement,
    ) => controller),
    createVideoRenderer: vi.fn(() => renderer),
  };
});

vi.mock("./app", () => ({ mountApp: mocks.mountApp }));
vi.mock("./video-renderer", async (importOriginal) => {
  const original = await importOriginal<typeof import("./video-renderer")>();
  return { ...original, createVideoRenderer: mocks.createVideoRenderer };
});

describe("static Pages bootstrap", () => {
  beforeEach(() => {
    document.body.innerHTML = '<main id="app"></main>';
    vi.clearAllMocks();
    vi.resetModules();
    mocks.controller.score = 0;
    mocks.renderer.drawPoster.mockResolvedValue(undefined);
    mocks.renderer.loadVideo.mockResolvedValue(undefined);
  });

  it("先用首帧占位，视频就绪后再解锁滑杆", async () => {
    await import("./main");
    await vi.waitFor(() => expect(mocks.controller.setReady).toHaveBeenCalled());

    const [root, , poster] = mocks.mountApp.mock.calls[0];
    expect(root).toBe(document.querySelector("#app"));
    expect(poster?.className).toBe("ssr-poster");
    expect(poster?.getAttribute("src")).toBe("/frames/frame-15.webp");
    expect(mocks.renderer.drawPoster).toHaveBeenCalledWith(poster, 0);

    const order = [
      mocks.renderer.drawPoster,
      mocks.controller.setFirstFrameReady,
      mocks.renderer.render,
      mocks.renderer.loadVideo,
      mocks.controller.setReady,
    ].map((fn) => fn.mock.invocationCallOrder[0]);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(mocks.controller.setError).not.toHaveBeenCalled();
  });

  it("滑杆分值变化时交给视频渲染器", async () => {
    await import("./main");
    await vi.waitFor(() => expect(mocks.controller.setReady).toHaveBeenCalled());

    mocks.mountApp.mock.calls[0][1]?.(7);

    expect(mocks.renderer.render).toHaveBeenLastCalledWith(7);
  });

  it("连续画面加载失败时提示刷新，滑杆保持锁定", async () => {
    mocks.renderer.loadVideo.mockRejectedValue(new Error("video failed"));

    await import("./main");
    await vi.waitFor(() =>
      expect(mocks.controller.setError).toHaveBeenCalledWith("连续画面加载失败，请刷新重试"),
    );

    expect(mocks.controller.setReady).not.toHaveBeenCalled();
  });

  it("窗口尺寸变化时重绘当前画面", async () => {
    await import("./main");
    await vi.waitFor(() => expect(mocks.controller.setReady).toHaveBeenCalled());

    window.dispatchEvent(new Event("resize"));

    expect(mocks.renderer.redraw).toHaveBeenCalled();
  });
});
