// Offline test of app\offline\xustho-offline.html: network off, every non-file request aborted.
import { chromium } from 'playwright-core';

const FILE = 'file:///C:/Users/singularity/Desktop/xustho/app/offline/xustho-offline.html';
const SHOTS = 'C:/Users/singularity/Desktop/xustho/app/u4-shots/';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, offline: true });
const blocked = [];
await ctx.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : (blocked.push(r.request().url()), r.abort())));
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(FILE);
const stage = () => page.locator('.strip-stage').textContent();
const log = [];

// TP27: tap through every screen to the plan.
await page.getByRole('button', { name: /^TP27/ }).click();
for (let i = 0; i < 45; i++) {
  const st = await stage();
  if (st === 'Result' || st === 'Stop') break;
  const primary = page.locator('.screen .primary');
  if (await primary.count()) await primary.first().click();
  else await page.locator('.screen .answer.selected').first().click();
}
log.push(`TP27 after tap-through: ${await stage()}`);
log.push('TP27 result: ' + (await page.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 300));
await page.waitForTimeout(400); await page.screenshot({ path: SHOTS + 'offline-01-TP27-result-1280.png' });
await page.getByRole('button', { name: 'Go to plan' }).click();
await page.getByRole('button', { name: 'Approve' }).click();
log.push('TP27 after approve: ' + (await page.locator('.bottom .body-2').innerText()));
await page.waitForTimeout(400); await page.screenshot({ path: SHOTS + 'offline-02-TP27-approved-1280.png' });
await page.getByRole('button', { name: /Print/ }).first().click();
log.push(`TP27 print: ${await stage()} lines=${await page.locator('.print-page li').count()}`);
await page.emulateMedia({ media: 'print' });
await page.waitForTimeout(400); await page.screenshot({ path: SHOTS + 'offline-03-TP27-print-media.png', fullPage: true });
await page.emulateMedia({ media: 'screen' });

// TP03: emergency stop at the first safety screen.
await page.getByRole('button', { name: 'New patient' }).click();
await page.locator('.strip-back').click();
await page.getByRole('button', { name: /^TP03/ }).click();
await page.locator('.screen .primary').click();
await page.locator('.screen .primary').click();
log.push(`TP03: ${await stage()} | ` + (await page.locator('.stop-band').innerText()) + ' | ' + (await page.locator('.fired').innerText()).replace(/\n+/g, ' '));
await page.waitForTimeout(400); await page.screenshot({ path: SHOTS + 'offline-04-TP03-stop-1280.png' });
await page.getByRole('button', { name: /Print referral/ }).click();
log.push(`TP03 referral: ${await stage()}`);

console.log(log.join('\n'));
console.log('page errors:', errors.length ? errors : 'none');
console.log('blocked non-file requests:', blocked.length ? blocked : 'none');
await browser.close();

