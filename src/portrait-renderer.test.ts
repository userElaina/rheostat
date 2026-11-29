import { describe, expect, it } from "vitest";

import { getPosterPath } from "./video-renderer";

describe("SSR poster state", () => {
  it("为小难梁到梁祖的里程碑提供对应主形态的 WebP 首帧路径", () => {
    expect(getPosterPath(-10, "/")).toBe("/frames/frame-00.webp");
    expect(getPosterPath(-5, "/")).toBe("/frames/frame-06.webp");
    expect(getPosterPath(0, "/")).toBe("/frames/frame-12.webp");
    expect(getPosterPath(5, "/")).toBe("/frames/frame-18.webp");
    expect(getPosterPath(10, "/")).toBe("/frames/frame-24.webp");
    expect(getPosterPath(15, "/")).toBe("/frames/frame-30.webp");
  });

  it("梁化还没有人像素材，使用占位图", () => {
    expect(getPosterPath(-15, "/")).toBe("/frames/placeholder.svg");
    expect(getPosterPath(-10.6, "/")).toBe("/frames/placeholder.svg");
    expect(getPosterPath(-10.4, "/")).toBe("/frames/frame-00.webp");
  });

  it("按页面语义等级选择唯一对应帧", () => {
    expect(getPosterPath(9.5, "/")).toBe(getPosterPath(10, "/"));
    expect(getPosterPath(9.49, "/")).toBe(getPosterPath(9, "/"));
  });

  it("越界位置收束到首尾", () => {
    expect(getPosterPath(-20, "/")).toBe("/frames/placeholder.svg");
    expect(getPosterPath(99, "/")).toBe("/frames/frame-30.webp");
  });
});
