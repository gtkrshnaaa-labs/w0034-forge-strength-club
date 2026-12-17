const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const ROOT = path.resolve(__dirname, '../..');

async function imagesLoaded(page) {
  await page.evaluate(() => { document.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; }); });
  await expect.poll(() => page.$$eval('img', (imgs) => imgs.every((i) => i.complete && i.naturalWidth > 0)), { timeout: 7000 }).toBe(true);
}

test('home renders hero, stats, programs, rhythm, and coach strip', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Strong is a');
  await expect(page.locator('.fg-stats div')).toHaveCount(4);
  await expect(page.locator('.program-card')).toHaveCount(4);
  await expect(page.locator('.rhythm-list li')).toHaveCount(4);
  await expect(page.locator('.coach-chip')).toHaveCount(3);
  await imagesLoaded(page);
  expect(errors).toEqual([]);
});

test('timetable day tabs switch the visible schedule', async ({ page }) => {
  await page.goto('/pages/timetable.html');
  await expect(page.locator('#day-mon')).toBeVisible();
  await expect(page.locator('#day-tue')).toBeHidden();
  await page.locator('[data-day-tab="tue"]').click();
  await expect(page.locator('#day-tue')).toBeVisible();
  await expect(page.locator('#day-mon')).toBeHidden();
  await expect(page.locator('[data-day-tab="tue"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#day-tue .slot')).toHaveCount(4);
  await page.locator('[data-day-tab="sat"]').click();
  await expect(page.locator('#day-sat .slot')).toHaveCount(3);
});

test('booking a class updates spots, My week, and persists after reload', async ({ page }) => {
  await page.goto('/pages/timetable.html');
  await page.locator('[data-day-tab="tue"]').click();
  const slot = page.locator('.slot[data-slot="tue-1730"]');
  await expect(slot.locator('.slot-spots')).toHaveText('2 of 10 spots left');
  await slot.locator('[data-book]').click();
  await expect(slot.locator('.slot-spots')).toHaveText('1 of 10 spots left');
  await expect(slot.locator('[data-book]')).toHaveText('Booked / cancel');
  await expect(page.locator('#booked-count')).toHaveText('1 session booked');
  await expect(page.locator('#booked-list')).toContainText('Boxing Fundamentals');
  await expect(page.locator('#booked-list')).toContainText('Tuesday / 17:30');
  await page.reload();
  await expect(page.locator('#booked-count')).toHaveText('1 session booked');
  await page.locator('[data-day-tab="tue"]').click();
  await expect(page.locator('.slot[data-slot="tue-1730"] .slot-spots')).toHaveText('1 of 10 spots left');
});

test('cancelling from My week frees the spot again', async ({ page }) => {
  await page.goto('/pages/timetable.html');
  await page.locator('[data-day-tab="mon"]').click();
  await page.locator('[data-book="mon-0615"]').click();
  await expect(page.locator('#booked-count')).toHaveText('1 session booked');
  await page.locator('[data-day-tab="wed"]').click();
  await page.locator('[data-book="wed-1730"]').click();
  await expect(page.locator('#booked-count')).toHaveText('2 sessions booked');
  await page.locator('#booked-list [data-remove-booking="mon-0615"]').click();
  await expect(page.locator('#booked-count')).toHaveText('1 session booked');
  await expect(page.locator('#booked-list')).not.toContainText('Barbell Club');
  await page.locator('#clear-bookings').click();
  await expect(page.locator('#booked-count')).toHaveText('0 sessions booked');
  await expect(page.locator('#booked-empty')).toBeVisible();
});

test('class library filters by type and resets', async ({ page }) => {
  await page.goto('/pages/classes.html');
  await expect(page.locator('.class-card')).toHaveCount(6);
  await page.locator('[data-class-filter="Strength"]').click();
  await expect(page.locator('.class-card:not([hidden])')).toHaveCount(2);
  await expect(page.locator('#class-count')).toHaveText('Showing 2 of 6 classes');
  await page.locator('[data-class-filter="Boxing"]').click();
  await expect(page.locator('.class-card:not([hidden])')).toHaveCount(1);
  await page.locator('[data-class-filter="All"]').click();
  await expect(page.locator('.class-card:not([hidden])')).toHaveCount(6);
});

test('membership billing toggle updates all plan prices and labels', async ({ page }) => {
  await page.goto('/pages/membership.html');
  await expect(page.locator('[data-plan-card="unlimited"] [data-price-monthly]')).toHaveText('49');
  await page.locator('[data-billing="annual"]').click();
  await expect(page.locator('[data-plan-card="off-peak"] [data-price-monthly]')).toHaveText('25');
  await expect(page.locator('[data-plan-card="unlimited"] [data-price-monthly]')).toHaveText('42');
  await expect(page.locator('[data-plan-card="coaching-plus"] [data-price-monthly]')).toHaveText('67');
  await expect(page.locator('#billing-status')).toContainText('annual');
  await expect(page.locator('[data-plan-card="unlimited"] [data-billing-note]')).toContainText('annual payment');
  await page.locator('[data-billing="monthly"]').click();
  await expect(page.locator('[data-plan-card="unlimited"] [data-price-monthly]')).toHaveText('49');
});

test('choosing a plan syncs form and join confirmation persists', async ({ page }) => {
  await page.goto('/pages/membership.html');
  await page.locator('[data-choose-plan="coaching-plus"]').click();
  await expect(page.locator('#join-plan')).toHaveValue('coaching-plus');
  await expect(page.locator('#join-summary-text')).toContainText('Coaching+ / $79');
  await page.locator('[data-billing="annual"]').click();
  await expect(page.locator('#join-summary-text')).toContainText('$67 per week, billed annually');
  await page.locator('.join-form button[type="submit"]').click();
  await expect(page.locator('#join-result')).toBeHidden();
  await expect(page.locator('#join-status')).toContainText('name and a valid email');
  await page.locator('#join-name').fill('Mara Holt');
  await page.locator('#join-email').fill('mara@example.com');
  await page.locator('.join-form button[type="submit"]').click();
  await expect(page.locator('#join-result')).toBeVisible();
  await expect(page.locator('#join-result')).toContainText('Mara Holt');
  await expect(page.locator('#join-result')).toContainText('Coaching+');
  await expect(page.locator('#join-result')).toContainText('$67 per week');
  await expect(page.locator('#join-result')).toContainText('FG-');
  await page.reload();
  await expect(page.locator('#join-result')).toBeVisible();
  await expect(page.locator('#join-result')).toContainText('Mara Holt');
});

test('coaches page lists four profiles, rules, hours, and contact', async ({ page }) => {
  await page.goto('/pages/coaches.html');
  await expect(page.locator('.coach-profile')).toHaveCount(4);
  await expect(page.locator('.rules-list li')).toHaveCount(4);
  await expect(page.locator('.hours-list div')).toHaveCount(4);
  await expect(page.locator('a[href^="mailto:"]').first()).toBeVisible();
});

test('all routes render and internal links resolve', async ({ page }) => {
  const routes = ['index.html', 'pages/timetable.html', 'pages/classes.html', 'pages/membership.html', 'pages/coaches.html'];
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const route of routes) {
    await page.goto('/' + (route === 'index.html' ? '' : route));
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.title()).not.toBe('');
    await expect(page.locator('.site-footer a[href="https://github.com/gtkrshnaaa"]')).toBeVisible();
    const links = await page.$$eval('a[href]', (nodes) => nodes.map((n) => ({ raw: n.getAttribute('href'), absolute: n.href })));
    for (const link of links) {
      if (!link.raw || link.raw.startsWith('#') || link.raw.startsWith('mailto:')) continue;
      const resolved = new URL(link.absolute);
      if (resolved.origin !== new URL(page.url()).origin) continue;
      const local = path.join(ROOT, decodeURIComponent(resolved.pathname));
      expect(fs.existsSync(local), `broken link ${link.raw} on ${route}`).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});

test('responsive layouts avoid overflow and axe checks pass', async ({ page }) => {
  test.setTimeout(60000);
  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    for (const route of ['/', '/pages/timetable.html', '/pages/classes.html', '/pages/membership.html']) {
      await page.goto(route);
      await imagesLoaded(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `overflow on ${route} at ${viewport.width}px`).toBeLessThanOrEqual(1);
    }
  }
  const routes = ['/', '/pages/timetable.html', '/pages/classes.html', '/pages/membership.html', '/pages/coaches.html'];
  for (const route of routes) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    expect(results.violations, `axe violations on ${route}: ${JSON.stringify(results.violations.map((v) => v.id))}`).toEqual([]);
  }
  await page.goto('/pages/timetable.html');
  await page.locator('[data-day-tab="tue"]').click();
  await page.locator('[data-book="tue-1730"]').click();
  let results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  expect(results.violations, `axe booked state: ${JSON.stringify(results.violations.map((v) => v.id))}`).toEqual([]);
  await page.goto('/pages/membership.html');
  await page.locator('#join-name').fill('Mara Holt');
  await page.locator('#join-email').fill('mara@example.com');
  await page.locator('.join-form button[type="submit"]').click();
  results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  expect(results.violations, `axe join confirmation: ${JSON.stringify(results.violations.map((v) => v.id))}`).toEqual([]);
});
