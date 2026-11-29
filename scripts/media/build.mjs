import { execFileSync } from "node:child_process";
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
const media = join(projectRoot, "media");
const sources = join(media, "source-frames");
const posters = join(projectRoot, "public", "frames");
const fps = 30;
const framesPerInterval = 8;
const resize = "scale=800:800:force_original_aspect_ratio=increase,crop=800:800";
const videoFiles = ["liang-evolution.webm", "liang-evolution.mp4"];

function numberedNames(prefix, count) {
  return Array.from({ length: count }, (_, i) => prefix + String(i).padStart(2, "0"));
}

const names = [...numberedNames("lianghua-", 6), ...numberedNames("frame-", 31)];
const frameCount = (names.length - 1) * framesPerInterval + 1;

function ffmpeg(args) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", ...args], {
    stdio: "inherit",
  });
}

function buildPosters(selection) {
  mkdirSync(posters, { recursive: true });
  for (const name of selection) {
    if (!names.includes(name)) throw new Error(`未知源帧：${name}`);
    ffmpeg([
      "-i", join(sources, name + ".png"), "-vf", resize,
      "-c:v", "libwebp", "-quality", "82", join(posters, name + ".webp"),
    ]);
  }
}

function buildVideo(work) {
  const interpolator = process.env.MEDIA_INTERPOLATOR || "rife";
  if (interpolator !== "rife" && interpolator !== "ffmpeg") {
    throw new Error("MEDIA_INTERPOLATOR 仅支持 rife 或 ffmpeg。");
  }
  if (interpolator === "rife" && !process.env.RIFE_BIN) {
    throw new Error("请通过 RIFE_BIN 指定 RIFE 可执行文件。要改用 FFmpeg 插帧，可设置 MEDIA_INTERPOLATOR=ffmpeg。");
  }
  const input = join(work, "input");
  mkdirSync(input);
  const videoSources = [names[0], "lianghua-guides/004", ...names.slice(1)];
  videoSources.forEach((name, i) => {
    const source = join(sources, name + ".png");
    if (!existsSync(source)) throw new Error(`缺少源图片：${source}`);
    const target = join(input, String(i).padStart(3, "0") + ".png");
    ffmpeg(["-i", source, "-vf", resize, "-pix_fmt", "rgb24", target]);
  });

  let inputArgs;
  let filter = "format=yuv420p";
  if (interpolator === "rife") {
    const rife = resolve(process.env.RIFE_BIN);
    const model = resolve(process.env.RIFE_MODEL || join(dirname(rife), "rife-v4.6"));
    const output = join(work, "interpolated");
    mkdirSync(output);
    // The native CLI samples inputCount / outputCount and repeats the last input at the end.
    // Request exactly eight samples per input, then encode through the first copy of the last image.
    const outputCount = videoSources.length * framesPerInterval;
    execFileSync(rife, [
      "-i", input, "-o", output, "-n", String(outputCount), "-m", model, "-z", "-f", "%08d.png",
    ], { cwd: dirname(rife), stdio: "inherit" });
    const frames = readdirSync(output).filter((path) => path.endsWith(".png")).sort();
    if (frames.length !== outputCount) throw new Error(`RIFE 插帧数异常：${frames.length}`);
    videoSources.forEach((_, i) => {
      copyFileSync(join(input, String(i).padStart(3, "0") + ".png"), join(output, frames[i * framesPerInterval]));
    });
    inputArgs = ["-framerate", String(fps), "-i", join(output, "%08d.png")];
  } else {
    inputArgs = ["-framerate", `${fps}/${framesPerInterval}`, "-i", join(input, "%03d.png")];
    // minterpolate needs lookahead to emit the final source image at its exact timestamp.
    filter += `,tpad=stop=2:stop_mode=clone,minterpolate=fps=${fps}:mi_mode=mci:me_mode=bidir:mc_mode=aobmc:scd=none`;
  }

  // The guide splits the first eight-frame interval into two four-frame intervals.
  // Keep every second sample there, then resume the regular eight samples per interval.
  filter += `,select='gte(n,${2 * framesPerInterval})+not(mod(n,2))',settb=1/${fps},setpts=N,fps=${fps}`;
  ffmpeg([
    ...inputArgs, "-filter_complex", `${filter},split=2[webm][mp4]`,
    "-map", "[webm]", "-frames:v", String(frameCount), "-c:v", "libvpx-vp9",
    "-crf", "28", "-b:v", "0", "-row-mt", "1", "-cpu-used", "2", "-g", "4", join(work, videoFiles[0]),
    "-map", "[mp4]", "-frames:v", String(frameCount), "-c:v", "libx264",
    "-preset", "medium", "-crf", "18", "-g", "4", "-keyint_min", "1", "-sc_threshold", "0",
    "-movflags", "+faststart", join(work, videoFiles[1]),
  ]);

  for (const file of videoFiles) {
    const metadata = execFileSync("ffprobe", [
      "-v", "error", "-select_streams", "v:0", "-count_frames",
      "-show_entries", "stream=width,height,r_frame_rate,nb_read_frames", "-of", "json", join(work, file),
    ], { encoding: "utf8" });
    const [stream] = JSON.parse(metadata).streams;
    if (stream.width !== 800 || stream.height !== 800 || stream.r_frame_rate !== `${fps}/1`
      || Number(stream.nb_read_frames) !== frameCount) {
      throw new Error(`${file} 的视频尺寸、帧率或帧数异常：${metadata}`);
    }
  }
  for (const file of videoFiles) renameSync(join(work, file), join(media, file));
}

const [command, ...selection] = process.argv.slice(2);
if (command === "posters") {
  buildPosters(selection.length ? selection : names);
} else if (command === "video") {
  const work = mkdtempSync(join(media, ".build-"));
  try {
    buildVideo(work);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
} else {
  throw new Error("用法：node scripts/media/build.mjs video | posters [源帧名…]");
}
