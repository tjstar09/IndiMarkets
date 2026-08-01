#!/usr/bin/env node
/**
 * IndiMarkets Frontend Driver
 * Uses Playwright to drive the app headlessly.
 *
 * Usage:
 *   node driver.mjs              # start dev server, navigate, screenshot
 *   node driver.mjs --port 5173  # custom port
 */

import { chromium } from 'playwright';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.argv.find(a => a.startsWith('--port='))?.split('=')[1] || '5173');
const BASE_URL = `http://localhost:${PORT}`;
const BROWSER_WIDTH = 1280;
const BROWSER_HEIGHT = 800;

async function isServerReady(url) {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch { /* not ready yet */ }
    await new Promise(r => setTimeout(r, 500));
  }
  return false;
}

async function main() {
  // Start dev server using npm exec (cross-platform)
  console.log(`Starting Vite dev server on port ${PORT}...`);
  const server = spawn('npm', ['exec', 'vite', '--', '--host', '0.0.0.0', '--port', String(PORT)], {
    stdio: 'pipe',
    cwd: process.cwd(),
    shell: true,
  });

  server.stdout.on('data', d => process.stdout.write(d));
  server.stderr.on('data', d => process.stderr.write(d));

  if (!(await isServerReady(BASE_URL))) {
    console.error('Dev server failed to start');
    server.kill();
    process.exit(1);
  }
  console.log(`Dev server ready at ${BASE_URL}`);

  // Launch browser
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: BROWSER_WIDTH, height: BROWSER_HEIGHT } });
  const page = await context.newPage();

  // Navigate
  console.log(`Navigating to ${BASE_URL}...`);
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');

  // Wait for the app to render
  await page.waitForSelector('#root', { timeout: 10000 });
  await page.waitForTimeout(1000);

  // Take screenshot
  const screenshotPath = path.join(__dirname, 'screenshot.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`Screenshot saved to ${screenshotPath}`);

  // Check for console errors
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // Try navigating to a few pages
  const links = await page.$$eval('a[href]', els => els.map(e => e.href));
  console.log(`Found ${links.length} links on the page`);

  // Navigate to Watchlists page
  const watchlistsLink = links.find(h => h.includes('/watchlists'));
  if (watchlistsLink) {
    await page.goto(watchlistsLink);
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(__dirname, 'screenshot-watchlists.png'), fullPage: true });
    console.log('Screenshot of Watchlists page saved');
  }

  // Navigate to Stock page
  const stockLink = links.find(h => h.includes('/stock/'));
  if (stockLink) {
    await page.goto(stockLink);
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(__dirname, 'screenshot-stock.png'), fullPage: true });
    console.log('Screenshot of Stock page saved');
  }

  if (errors.length > 0) {
    console.log(`Console errors: ${errors.length}`);
    errors.slice(0, 5).forEach(e => console.log(`  - ${e}`));
  } else {
    console.log('No console errors');
  }

  // Cleanup
  await browser.close();
  server.kill();
  console.log('Done.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
