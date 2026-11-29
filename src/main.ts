import "./styles.css";

import { mountApp } from "./app";
import { createVideoRenderer, getPosterPath, type VideoRenderer } from "./video-renderer";

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("找不到应用挂载节点");

const baseUrl = import.meta.env.BASE_URL;
const poster = document.createElement("img");
poster.className = "ssr-poster";
poster.src = getPosterPath(0, baseUrl);
poster.alt = "";
poster.setAttribute("aria-hidden", "true");

let renderer: VideoRenderer | undefined;
const controller = mountApp(app, (score) => renderer?.render(score), poster);
const videoRenderer = createVideoRenderer(controller.canvas, baseUrl);
renderer = videoRenderer;

async function loadMedia(): Promise<void> {
  try {
    await videoRenderer.drawPoster(poster, controller.score);
    poster.remove();
    controller.setFirstFrameReady();
    videoRenderer.render(controller.score);
    await videoRenderer.loadVideo();
    controller.setReady();
  } catch {
    controller.setError("连续画面加载失败，请刷新重试");
  }
}

void loadMedia();

window.addEventListener("resize", () => {
  videoRenderer.redraw();
});
