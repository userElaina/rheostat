// @vitest-environment jsdom

import { describe, expect, it } from "vitest";

import {
  createVideoRenderer,
  getPosterPath,
  scoreToVideoFrame,
  scoreToVideoTime,
} from "./video-renderer";

describe("Pages media paths", () => {
  it("把海报和视频解析到仓库子路径", () => {
    expect(getPosterPath(0, "/liang-intensity-calibrator/")).toBe(
      "/liang-intensity-calibrator/frames/frame-12.webp",
    );
    expect(getPosterPath(-15, "/liang-intensity-calibrator")).toBe(
      "/liang-intensity-calibrator/frames/lianghua-00.webp",
    );

    const canvas = document.createElement("canvas");
    document.body.append(canvas);
    createVideoRenderer(canvas, "/liang-intensity-calibrator/");

    const sources = Array.from(document.querySelectorAll<HTMLSourceElement>("video source"));
    expect(sources.map((source) => source.getAttribute("src"))).toEqual([
      "/liang-intensity-calibrator/video/liang-evolution.webm",
      "/liang-intensity-calibrator/video/liang-evolution.mp4",
    ]);
  });
});

describe("scoreToVideoTime", () => {
  it("定位到目标帧中点，并限制越界分值", () => {
    const duration = 289 / 30;
    expect(scoreToVideoTime(-20, duration)).toBe(0.5 / 30);
    expect(scoreToVideoTime(-12.5, duration)).toBe(24.5 / 30);
    expect(scoreToVideoTime(-10, duration)).toBe(48.5 / 30);
    expect(scoreToVideoTime(0, duration)).toBe(144.5 / 30);
    expect(scoreToVideoTime(20, duration)).toBeCloseTo(288.5 / 30, 8);
  });
});

describe("video scrubbing", () => {
  it("让每个档位的里程碑落在视频的主形态帧上", () => {
    expect([-15, -10, -5, 0, 5, 10, 15].map(scoreToVideoFrame)).toEqual([
      0, 48, 96, 144, 192, 240, 288,
    ]);
  });

  it("连续拖动可经过梁化和小难梁之间的全部 49 帧", () => {
    for (let frame = 0; frame <= 48; frame += 1) {
      expect(scoreToVideoFrame(-15 + 5 * frame / 48)).toBe(frame);
    }
  });
});
