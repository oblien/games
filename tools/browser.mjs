import { chromium } from 'playwright-core';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const os = platform();
const fullPaths = [
  'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
  'chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
  'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
  'chrome-linux64/chrome',
  'chrome-linux/chrome',
  'chrome-win64/chrome.exe',
  'chrome-win/chrome.exe',
];
function managed(dir) {
  const exe = fullPaths.map((p) => join(dir, p)).find(existsSync);
  if (exe) return { dir, exe };
}
export function portableBrowser() {
  const bundled = managed(join(root, 'browser'));
  if (bundled) return bundled;
  const dir =
    process.env.PLAYWRIGHT_BROWSERS_PATH ||
    (os === 'darwin'
      ? join(homedir(), 'Library/Caches/ms-playwright')
      : os === 'win32'
        ? join(process.env.LOCALAPPDATA || homedir(), 'ms-playwright')
        : join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'ms-playwright'));
  if (existsSync(dir) && statSync(dir).isDirectory()) {
    for (const name of readdirSync(dir)
      .filter((s) => /^chromium-\d+$/.test(s))
      .sort((a, b) => b.slice(9) - a.slice(9))) {
      const match = managed(join(dir, name));
      if (match) return match;
    }
  }
}
function desktopBrowser() {
  return [
    os === 'darwin' && '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    os === 'darwin' && '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    os === 'win32' &&
      join(process.env.PROGRAMFILES || 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
    os === 'win32' &&
      join(
        process.env['PROGRAMFILES(X86)'] || 'C:/Program Files (x86)',
        'Microsoft/Edge/Application/msedge.exe',
      ),
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].find((p) => p && existsSync(p));
}

export async function launch({ headless = true, offline = false } = {}) {
  const executablePath =
    managed(join(root, 'browser'))?.exe ||
    process.env.OFFLINE_WEB_BROWSER ||
    portableBrowser()?.exe ||
    desktopBrowser();
  if (!executablePath && !headless)
    throw Error(
      'Install Chromium with npx playwright-core install chromium or set OFFLINE_WEB_BROWSER to your browser executable.',
    );
  return chromium.launch({
    headless,
    executablePath,
    chromiumSandbox: os !== 'linux' || process.getuid?.() !== 0,
    // An independent dead proxy also covers any Chromium traffic outside the page routes.
    ...(offline && { proxy: { server: 'http://127.0.0.1:1', bypass: '<-loopback>' } }),
    args: [
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-sync',
      '--no-default-browser-check',
      '--disable-features=MediaRouter,OptimizationHints',
      ...(offline
        ? [
            '--host-resolver-rules=MAP * ~NOTFOUND',
            '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
          ]
        : []),
    ],
  });
}
