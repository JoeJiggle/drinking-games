import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(15000);
  const ready = () => page.waitForSelector('.game-card');
  await page.goto('http://127.0.0.1:8049/');
  await ready();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  assert.equal((await page.reload()).status(), 200);
  await ready();
  await page.click('[data-tab=players]');
  await page.check('#temporary-players');
  await page.fill('#pname', 'Test');
  await page.click('[data-g=f]');
  assert.equal(await page.locator('.pn').count(), 1);
  await page.reload();
  await page.click('[data-tab=players]');
  assert.equal(await page.locator('.pn').count(), 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
