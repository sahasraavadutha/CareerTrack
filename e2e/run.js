// Browser test of the main workflows. Start MongoDB, the API and the client first.
// It creates a new account on every run, and saves screenshots for the README.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.APP_URL || 'http://localhost:5173';
const SHOTS = new URL('../docs/screenshots/', import.meta.url).pathname;
const email = `demo+${Date.now()}@example.com`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const crashes = [];
page.on('pageerror', (error) => crashes.push(error.message));

const see = (text) => page.getByText(text, { exact: false }).first().waitFor();
const click = (name) => page.getByRole('button', { name, exact: true }).click();
const rows = () => page.locator('main ul li');
const waitRows = (count) =>
  page.waitForFunction((n) => document.querySelectorAll('main ul li').length === n, count);
const step = (name) => console.log(`✓ ${name}`);
const shot = (name, options) => page.screenshot({ path: `${SHOTS}${name}.png`, ...options });

await page.goto(`${BASE}/applications`);
await page.waitForURL(`${BASE}/login`);
step('signed-out visitors are sent to login');

await page.getByRole('link', { name: 'Create an account' }).click();
await page.getByLabel('Name').fill('Demo User');
await page.getByLabel('Email').fill(email);
await page.getByLabel('Password').fill('password123');
await click('Sign up');
await page.waitForURL(`${BASE}/applications`);
step('registration returns to the requested page');

await see('No applications here');
step('empty state');

async function add({ company, role, location, status, type }) {
  await page.goto(`${BASE}/applications/new`);
  await page.getByLabel('Company name').fill(company);
  await page.getByLabel('Job role').fill(role);
  await page.getByLabel('Job location').fill(location);
  await page.getByLabel('Job type').selectOption(type);
  await page.getByLabel('Status').selectOption(status);
  await click('Add application');
  await page.getByRole('heading', { name: role }).waitFor();
}

await page.goto(`${BASE}/applications/new`);
await page.getByLabel('Company name').fill('   ');
await page.getByLabel('Job role').fill('Developer');
await page.getByLabel('Job location').fill('Pune');
await click('Add application');
await see('Company name is required');
step('server validation is shown next to the field');

await add({ company: 'Northwind Labs', role: 'Frontend Developer', location: 'Pune', status: 'Applied', type: 'Full-time' });
await see('Application added');
await add({ company: 'Bluepeak', role: 'Backend Intern', location: 'Bengaluru', status: 'Rejected', type: 'Internship' });
await add({ company: 'Orbit Systems', role: 'MERN Developer', location: 'Remote', status: 'Selected', type: 'Remote' });
await add({ company: 'Cloudnine', role: 'DevOps Trainee', location: 'Jaipur', status: 'Applied', type: 'Full-time' });
step('create applications');

await click('Edit').catch(() => page.getByRole('link', { name: 'Edit' }).click());
await page.getByLabel('Status').selectOption('Interview Scheduled');
await page.getByLabel('Interview date').fill(new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10));
await page.getByLabel('Notes').fill('Revise Docker basics before the call.');
await click('Save changes');
await see('Application updated');
await see('Revise Docker basics');
step('edit application');

const detailsUrl = page.url();
await page.reload();
await see('Revise Docker basics');
step('refresh on a details page keeps the session and data');
await shot('details');

await page.goto(BASE);
await see('Status distribution');
await page.locator('.recharts-sector').first().waitFor();
const card = (label) => page.locator('main a.card', { hasText: label }).first().locator('p').last();
assert.equal(await card('Total').innerText(), '4');
assert.equal(await card('Interview Scheduled').innerText(), '1');
assert.equal(await card('Applied').innerText(), '1');
await page.waitForTimeout(1800); // let the chart animation finish
await shot('dashboard', { fullPage: true });
step('dashboard counts and chart');

await page.goto(`${BASE}/applications`);
await waitRows(4);
await shot('applications');
await page.getByLabel('Search').fill('orbit');
await waitRows(1);
await page.reload();
await waitRows(1);
assert.equal(await page.getByLabel('Search').inputValue(), 'orbit');
step('search, and it survives refresh');

await page.getByRole('link', { name: 'Applications', exact: true }).click();
await waitRows(4);
assert.equal(await page.getByLabel('Search').inputValue(), '');
step('sidebar link clears the search box');

await page.getByLabel('Filter by status').selectOption('Rejected');
await waitRows(1);
await page.getByLabel('Filter by status').selectOption('');
await waitRows(4);
const newest = await rows().first().innerText();
await page.getByLabel('Sort by date').selectOption('oldest');
await page.waitForFunction((text) => document.querySelector('main ul li')?.innerText !== text, newest);
step('filter and sort');

await page.goto(detailsUrl);
await click('Delete');
await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
await click('Delete');
await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
await see('Application deleted');
await waitRows(3);
await page.goto(detailsUrl);
await see('Application not found');
step('delete with confirmation');

await page.setViewportSize({ width: 375, height: 740 });
for (const path of ['/', '/applications', '/applications/new']) {
  await page.goto(BASE + path);
  await page.locator('main h1').waitFor();
  await page.waitForTimeout(500);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert.equal(overflow, false, `horizontal scroll on ${path}`);
}
await page.goto(BASE);
await see('Recent applications');
await page.waitForTimeout(1800);
await shot('mobile');
await click('Menu');
await click('Log out');
await page.waitForURL(`${BASE}/login`);
step('mobile layout, menu and logout');

await page.getByLabel('Email').fill(email);
await page.getByLabel('Password').fill('wrong-password');
await click('Log in');
await see('Incorrect email or password');
await page.getByLabel('Password').fill('password123');
await click('Log in');
await page.getByRole('heading', { name: 'Dashboard' }).waitFor();
step('wrong password rejected, correct password accepted');

await page.evaluate(() => localStorage.setItem('careertrack_token', 'broken'));
await page.reload();
await page.waitForURL(`${BASE}/login`);
step('invalid session returns to login');

await page.getByLabel('Email').fill(email);
await page.getByLabel('Password').fill('password123');
await click('Log in');
await page.getByRole('heading', { name: 'Dashboard' }).waitFor();
await page.route('**/api/**', (route) => route.abort());
await page.getByRole('button', { name: 'Menu' }).click();
await page.getByRole('link', { name: 'Applications', exact: true }).click();
await see('Cannot reach the server');
step('unreachable API shows an error with retry');
await page.unroute('**/api/**');
await click('Try again');
await waitRows(3);
step('retry recovers');

assert.deepEqual(crashes, []);
console.log('All browser checks passed');
await browser.close();
