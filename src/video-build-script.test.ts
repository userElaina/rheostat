import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = resolve(import.meta.dirname, "..");

function scriptFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = resolve(directory, entry);
    return statSync(path).isDirectory() ? scriptFiles(path) : [path];
  });
}

describe("video build scripts", () => {
  it("requires explicit opt-in to use FFmpeg in place of RIFE", () => {
    const build = spawnSync(process.execPath, [resolve(projectRoot, "scripts/media/build.mjs"), "video"], {
      env: { ...process.env, RIFE_BIN: "", MEDIA_INTERPOLATOR: "" },
      encoding: "utf8",
    });
    expect(build.status).toBe(1);
    expect(build.stderr).toContain("MEDIA_INTERPOLATOR=ffmpeg");
  });

  it("builds the video prototype from media source frames", () => {
    const script = readFileSync(resolve(projectRoot, "scripts/video/build-prototype.sh"), "utf8");
    expect(script).toContain('SOURCE_DIR="$PROJECT_ROOT/media/source-frames"');
  });

  it("ships source images and matching WebP posters for every keyframe", () => {
    const names = [
      ...Array.from({ length: 6 }, (_, index) => `lianghua-0${index}`),
      ...Array.from({ length: 31 }, (_, index) => `frame-${String(index).padStart(2, "0")}`),
    ];
    for (const name of names) {
      expect(statSync(resolve(projectRoot, "media/source-frames", `${name}.png`)).isFile()).toBe(true);
      const poster = readFileSync(resolve(projectRoot, "public/frames", `${name}.webp`));
      expect(poster.toString("ascii", 8, 12)).toBe("WEBP");
    }
  });

  const hasFfprobe = spawnSync("ffprobe", ["-version"], { stdio: "ignore" }).status === 0;
  it.skipIf(!hasFfprobe).each(["webm", "mp4"])("ships 289 scrubbable frames in %s", (extension) => {
    const probe = spawnSync("ffprobe", [
      "-v", "error", "-select_streams", "v:0", "-count_packets",
      "-show_entries", "stream=width,height,r_frame_rate,nb_read_packets", "-of", "json",
      resolve(projectRoot, "media", `liang-evolution.${extension}`),
    ], { encoding: "utf8" });
    expect(probe.status).toBe(0);
    expect(JSON.parse(probe.stdout).streams[0]).toMatchObject({
      width: 800, height: 800, r_frame_rate: "30/1", nb_read_packets: "289",
    });
  });

  const hasFfmpeg = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0;
  it.skipIf(!hasFfmpeg).each(["webm", "mp4"])("matches the eye-position guide at frame 4 in %s", (extension) => {
    const result = spawnSync("ffmpeg", [
      "-hide_banner", "-loglevel", "error", "-i", resolve(projectRoot, "media", `liang-evolution.${extension}`),
      "-i", resolve(projectRoot, "media/source-frames/lianghua-guides/004.png"),
      "-filter_complex", "[0:v]select='eq(n,4)',setpts=PTS-STARTPTS[frame];[1:v]format=yuv420p[ref];[frame][ref]ssim=stats_file=-:shortest=1",
      "-frames:v", "1", "-f", "null", "-",
    ], { encoding: "utf8" });
    expect(result.status).toBe(0);
    expect(Number(result.stdout.match(/All:([\d.]+)/)?.[1])).toBeGreaterThan(0.97);
  });

  it("does not let repository tools write generated video into public/video", () => {
    const offenders = scriptFiles(resolve(projectRoot, "scripts"))
      .filter((path) => readFileSync(path, "utf8").includes("public/video"));

    expect(offenders).toEqual([]);
  });
});
