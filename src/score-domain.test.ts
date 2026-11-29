import { describe, expect, it } from "vitest";

import { clampScore, describeScore, formatSignedScore } from "./score-domain";

describe("signed score domain", () => {
  it("限制分值到 -15 到 15", () => {
    expect(clampScore(-16)).toBe(-15);
    expect(clampScore(0)).toBe(0);
    expect(clampScore(16)).toBe(15);
  });

  it.each([
    [-15, 0, "梁化"],
    [-10, 5, "小难梁"],
    [-5, 10, "梁白开"],
    [0, 15, "梁子"],
    [5, 20, "梁武峰"],
    [10, 25, "梁圣"],
    [15, 30, "梁祖"],
  ] as const)("将分值 %s 映射到刻度 %s 和阶段 %s", (score, levelIndex, stage) => {
    expect(describeScore(score)).toMatchObject({
      displayScore: score,
      levelIndex,
      stage,
    });
  });

  it("让文字、阶段和图片共享同一个四舍五入结果", () => {
    expect(describeScore(9.5)).toMatchObject({
      displayScore: 10,
      levelIndex: 25,
      stage: "梁圣",
    });
    expect(describeScore(9.49)).toMatchObject({
      displayScore: 9,
      levelIndex: 24,
      stage: "梁武峰",
    });
  });

  it("只有小难梁之前的梁化使用占位图", () => {
    expect(describeScore(-15).isPlaceholder).toBe(true);
    expect(describeScore(-10.6).isPlaceholder).toBe(true);
    expect(describeScore(-10.4).isPlaceholder).toBe(false);
    expect(describeScore(15).isPlaceholder).toBe(false);
  });

  it("计算相对于完整轨道的百分比", () => {
    expect(describeScore(-15).trackProgress).toBe(0);
    expect(describeScore(0).trackProgress).toBe(0.5);
    expect(describeScore(15).trackProgress).toBe(1);
  });

  it("格式化带符号的展示值", () => {
    expect(formatSignedScore(-3)).toBe("-03");
    expect(formatSignedScore(0)).toBe("00");
    expect(formatSignedScore(3)).toBe("+03");
  });
});
