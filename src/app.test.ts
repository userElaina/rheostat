// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from "vitest";

import { mountApp } from "./app";

describe("liang slider app", () => {
  let root: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '<main id="app"></main>';
    root = document.querySelector<HTMLElement>("#app")!;
  });

  it("挂载客户端界面时保留服务端首帧节点", () => {
    const poster = document.createElement("img");
    poster.className = "ssr-poster";
    root.append(poster);

    mountApp(root, undefined, poster);

    expect(root.querySelector(".portrait-shell > .ssr-poster")).toBe(poster);
  });

  it("渲染 -15 到 15 的连续预览滑杆和 31 个语义刻度", () => {
    mountApp(root);

    const slider = root.querySelector<HTMLInputElement>("#strength-slider")!;
    expect(slider.min).toBe("-15");
    expect(slider.max).toBe("15");
    expect(slider.step).toBe("0.01");
    expect(root.querySelectorAll(".tick")).toHaveLength(31);
  });

  it("保留连续滑动位置并用最近等级更新文字", () => {
    const positions: number[] = [];
    const controller = mountApp(root, (position) => positions.push(position));

    controller.setScore(6.35);

    const slider = root.querySelector<HTMLInputElement>("#strength-slider")!;
    expect(slider.value).toBe("6.35");
    expect(controller.score).toBe(6.35);
    expect(positions.at(-1)).toBe(6.35);
    expect(root.querySelector(".stage-name")?.textContent).toBe("梁武峰");
    expect(root.querySelector(".level-output")?.textContent).toBe("+06");
  });

  it("初始状态显示中立梁子", () => {
    mountApp(root);

    expect(root.querySelector(".stage-name")?.textContent).toBe("梁子");
    expect(root.querySelector(".stage-index")?.textContent).toBe("阶段 04 / 07");
    expect(root.querySelector(".level-output")?.textContent).toBe("00");
    expect(root.querySelector(".load-state")?.textContent).toBe("载入连续祖力…");
  });

  it("拖动滑杆时实时回调分值，并同步梁圣文字和无障碍读数", () => {
    const positions: number[] = [];
    const controller = mountApp(root, (position) => positions.push(position));

    controller.slider.value = "10";
    controller.slider.dispatchEvent(new Event("input", { bubbles: true }));

    expect(positions.at(-1)).toBe(10);
    expect(controller.score).toBe(10);
    expect(root.querySelector(".stage-name")?.textContent).toBe("梁圣");
    expect(root.querySelector(".stage-index")?.textContent).toBe("阶段 06 / 07");
    expect(controller.slider.getAttribute("aria-valuetext")).toBe(
      "梁圣，强度 +10，范围 -15 到 +15",
    );
  });

  it("首帧绘制后立即撤去遮罩，但继续锁定滑杆直到视频就绪", () => {
    const controller = mountApp(root);
    const slider = root.querySelector<HTMLInputElement>("#strength-slider")!;
    const loadState = root.querySelector<HTMLElement>(".load-state")!;

    controller.setFirstFrameReady();

    expect(loadState.hidden).toBe(true);
    expect(slider.disabled).toBe(true);

    controller.setReady();

    expect(slider.disabled).toBe(false);
  });

  it("画面加载失败时锁定滑杆并显示错误", () => {
    const controller = mountApp(root);
    const loadState = root.querySelector<HTMLElement>(".load-state")!;
    controller.setReady();

    controller.setError("连续画面加载失败，请刷新重试");

    expect(controller.slider.disabled).toBe(true);
    expect(loadState.hidden).toBe(false);
    expect(loadState.classList.contains("is-error")).toBe(true);
    expect(loadState.textContent).toBe("连续画面加载失败，请刷新重试");
  });

  it("显示七个命名节点，并让大刻度落在节点分值上", () => {
    mountApp(root);

    const labels = Array.from(root.querySelectorAll(".stage-marker"), (node) =>
      node.textContent?.trim(),
    );
    const markerScores = Array.from(
      root.querySelectorAll<HTMLElement>(".stage-marker"),
      (node) => node.dataset.score,
    );
    const majorTickScores = Array.from(
      root.querySelectorAll<HTMLElement>(".tick--major"),
      (node) => node.dataset.score,
    );

    expect(labels).toEqual(["梁化", "小难梁", "梁白开", "梁子", "梁武峰", "梁圣", "梁祖"]);
    expect(markerScores).toEqual(["-15", "-10", "-5", "0", "5", "10", "15"]);
    expect(majorTickScores).toEqual(markerScores);
  });
});
