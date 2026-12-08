import fs from 'node:fs';
import path from 'node:path';
import { _electron as electron } from 'playwright-core';

const outDir = path.resolve('win-screenshots');
fs.mkdirSync(outDir, { recursive: true });

// Locate unpacked Windows executable inside release/<version>/win-unpacked/
const releaseRoot = path.resolve('release');
let exePath = null;
for (const ver of fs.readdirSync(releaseRoot)) {
  const unpackedDir = path.join(releaseRoot, ver, 'win-unpacked');
  if (fs.existsSync(unpackedDir)) {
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
});

const consoleErrors = [];
const pageErrors = [];

try {
  const win = await app.firstWindow();
  await win.setViewportSize({ width: 1360, height: 880 });

  win.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  win.on('pageerror', (err) => {
    pageErrors.push(String(err));
  });

  await win.waitForLoadState('domcontentloaded');
  await win.waitForTimeout(1500);

  // 1. Capture Home / Locus Search view
  await win.screenshot({ path: path.join(outDir, '01-win-home.png') });
  console.log('Saved 01-win-home.png');

  // 2. Click first locus row to open right-hand Inspector Drawer
  const firstRow = win.locator('tbody tr').first();
  if ((await firstRow.count()) > 0) {
    await firstRow.click();
    await win.waitForTimeout(600);
    await win.screenshot({ path: path.join(outDir, '02-win-drawer.png') });
    console.log('Saved 02-win-drawer.png');

    // Add locus to A4 clinical report
    const addBtn = win.locator('button').filter({ hasText: /加入.*报告|Add to.*Report/i }).first();
    if ((await addBtn.count()) > 0) {
      await addBtn.click();
      await win.waitForTimeout(400);
    }
  }

  // 3. Switch to A4 Report Studio tab in the top dock
  const reportTab = win.locator('button, [role="tab"]').filter({ hasText: /A4 报告|A4 Report/i }).first();
  if ((await reportTab.count()) > 0) {
    await reportTab.click();
    await win.waitForTimeout(900);
    await win.screenshot({ path: path.join(outDir, '03-win-a4-report.png') });
    console.log('Saved 03-win-a4-report.png');
  }

  console.log('Console errors:', consoleErrors.length, consoleErrors);
  console.log('Page errors:', pageErrors.length, pageErrors);

  if (pageErrors.length > 0) {
    throw new Error(`Uncaught page errors on Windows: ${pageErrors.join(' | ')}`);
  }
} finally {
  await app.close();
}

console.log('WINDOWS_E2E_VERIFY_PASSED');
