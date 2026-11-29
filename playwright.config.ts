import { defineConfig, devices } from "@playwright/test";

const appUrl = "http://127.0.0.1:5173/rheostat/";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: appUrl,
    trace: "retain-on-failure",
  },
  webServer: {
    // 构建产物使用相对路径；用子路径预览来复现 GitHub Pages 的项目站点。
    command: "npm run build && npm run preview -- --host 127.0.0.1 --port 5173 --base /rheostat/",
    url: appUrl,
    reuseExistingServer: false,
  },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 1000 },
      },
    },
    {
      name: "mobile-chromium",
      use: {
        ...devices["iPhone 13"],
        browserName: "chromium",
      },
    },
  ],
});
