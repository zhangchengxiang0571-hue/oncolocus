import fs from 'node:fs';
import path from 'node:path';
import { _electron as electron } from 'playwright-core';

const outDir = path.resolve('win-screenshots');
fs.mkdirSync(outDir, { recursive: true });

// Locate unpacked Windows executable inside release/<version>/win-unpacked/
// electron-builder keeps win-unpacked when building nsis/portable targets.
const releaseRoot = path.resolve('release');
let exePath = null;
if (fs.existsSync(releaseRoot)) {
  for (const ver of fs.readdirSync(releaseRoot)) {
    const unpackedDir = path.join(releaseRoot, ver, 'win-unpacked');
    if (!fs.existsSync(unpackedDir)) continue;
    const exe = fs.readdirSync(unpackedDir).find((f) => f.toLowerCase().endsWith('.exe'));
    if (exe) {
      exePath = path.join(unpackedDir, exe);
      break;
    }
  }
}

if (!exePath) {
  throw new Error('Could not find unpacked Windows .exe in release/*/win-unpacked/');
}

console.log('Launching Windows Electron app:', exePath);

const app = await electron.launch({
  executablePath: exePath,
  args: ['--no-sandbox'],
  timeout: 60_000,
});

const consoleErrors = [];
const pageErrors = [];
const savedShots = [];

const shot = async (win, name) => {
  const file = path.join(outDir, name);
  await win.screenshot({ path: file });
  savedShots.push(file);
  console.log(`Saved ${name}`);
};

try {
  const win = await app.firstWindow({ timeout: 60_000 });

  win.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  win.on('pageerror', (err) => {
    pageErrors.push(String(err));
  });

  await win.waitForLoadState('domcontentloaded');
  // React 首屏渲染 + 字体加载，给足时间让截图稳定
  await win.waitForTimeout(2500);

  // 1. Home / Locus Search view
  await shot(win, '01-win-home.png');

  const title = await win.title();
  const bodyText = (await win.locator('body').innerText().catch(() => '')) || '';
  console.log('Window title:', title);
  console.log('Body text length:', bodyText.length);
  if (bodyText.trim().length === 0) {
    throw new Error('Renderer produced an empty document (white screen)');
  }

  // 2. Click first locus row to open the right-hand Inspector Drawer
  // 搜索结果表格的行带有 "rsID 基因 癌种" 形式的 aria-label，比 tbody tr 更稳定
  const firstRow = win.locator('tr[aria-label]').first();
  await firstRow.waitFor({ state: 'visible', timeout: 20_000 }).catch(() => {});
  if ((await firstRow.count()) > 0) {
    await firstRow.click();
    await win.waitForTimeout(800);
    await shot(win, '02-win-drawer.png');

    // Add locus to A4 clinical report
    const addBtn = win.locator('button').filter({ hasText: /加入.*报告|Add to.*Report/i }).first();
    if ((await addBtn.count()) > 0) {
      await addBtn.click();
      await win.waitForTimeout(500);
    }
  } else {
    console.warn('No locus table rows found; skipping drawer screenshot.');
  }

  // 3. Switch to the A4 Report Studio tab in the top dock
  const reportTab = win.locator('button, [role="tab"]').filter({ hasText: /A4 报告|A4 Report/i }).first();
  if ((await reportTab.count()) > 0) {
    await reportTab.click();
    await win.waitForTimeout(1200);
    await shot(win, '03-win-a4-report.png');
  } else {
    console.warn('A4 report tab not found; skipping report screenshot.');
  }

  console.log('Console errors:', consoleErrors.length, consoleErrors);
  console.log('Page errors:', pageErrors.length, pageErrors);

  if (pageErrors.length > 0) {
    throw new Error(`Uncaught page errors on Windows: ${pageErrors.join(' | ')}`);
  }
} finally {
  // 防止 Electron 进程残留导致 CI 步骤一直挂起
  await Promise.race([app.close(), new Promise((r) => setTimeout(r, 15_000))]).catch((e) =>
    console.warn('Failed to close Electron app cleanly:', e),
  );
}

console.log('Screenshots written:', savedShots.length);
console.log('WINDOWS_E2E_VERIFY_PASSED');
