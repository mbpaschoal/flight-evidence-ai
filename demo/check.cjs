const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const { chromium } = require('playwright');

const target = process.argv[2];
if (!target) throw new Error('Usage: node demo/check.cjs <demo URL>');
const location = new URL(target);
const control = (page, id) => page.locator(`[data-id="${id}"]`);
const click = (page, id) => control(page, id).click();
const date = (page, value) => control(page, 'date').selectOption(value);
const input = (page, index) => page.locator('.cost input').nth(index);

async function exportReport(page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    click(page, 'export'),
  ]);
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function getCases(report) {
  assert.equal(report.version, 'DEMO-01');
  assert.equal(report.cases.length, 2);
  const byId = new Map(report.cases.map((item) => [String(item.id), item]));
  assert.deepEqual([...byId.keys()].sort(), ['1', '2']);
  return [byId.get('1'), byId.get('2')];
}

function closeTo(actual, expected) {
  assert.equal(typeof actual, 'number');
  assert.ok(Math.abs(actual - expected) < 1e-6, `Expected ${expected}, got ${actual}`);
}

async function assertNoExpansion(page) {
  assert.ok(await control(page, 'expand').isDisabled());
  const report = await exportReport(page);
  assert.equal(report.eligible, false);
  assert.equal(report.decision, null);
  return report;
}

async function assertNoHorizontalOverflow(page, maximumWidth) {
  const { content, viewport } = await page.evaluate(() => ({
    content: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  assert.ok(content <= viewport, `Horizontal overflow: ${content}px > ${viewport}px`);
  assert.ok(viewport <= maximumWidth, `Viewport is ${viewport}px, expected at most ${maximumWidth}px`);
}

async function assertNoPersistence(page) {
  assert.deepEqual(await page.context().cookies(), []);
  const storage = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    databases: (await indexedDB.databases()).length,
    caches: (await window.caches.keys()).length,
    workers: (await navigator.serviceWorker.getRegistrations()).length,
  }));
  assert.deepEqual(storage, { local: 0, session: 0, databases: 0, caches: 0, workers: 0 });
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  const contexts = [];
  try {
    const network = [];
    const errors = [];
    async function setup(options) {
      const context = await browser.newContext({ acceptDownloads: true, ...options });
      contexts.push(context);
      context.on('request', (request) => network.push({
        url: request.url(), method: request.method(), type: request.resourceType(), body: request.postData(),
      }));
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('websocket', (socket) => errors.push(`Unexpected web socket: ${socket.url()}`));
      await page.goto(location.href, { waitUntil: 'load' });
      return page;
    }

    const page = await setup({ viewport: { width: 1360, height: 900 } });
    const start = performance.now();
    await click(page, 'insurer');
    await click(page, 'pause');
    assert.match(await page.getByRole('alert').textContent(), /Fonte suspensa.*manualmente/);
    await click(page, 'process');
    assert.match(await page.getByRole('status').textContent(), /Sem fonte.*fila manual/);
    await click(page, 'lawyer');
    await click(page, 'impact');
    const duringOutage = await assertNoExpansion(page);
    assert.equal(duringOutage.profile, 'insurer');
    assert.deepEqual(duringOutage.indicators, { total: 2, linked: 0, reviewed: 0, held: 2, ready: 0 });
    assert.deepEqual(duringOutage.events.map((event) => event.type), ['start', 'suspend', 'blocked']);
    for (const item of getCases(duringOutage)) {
      assert.equal(item.status, 'held');
      assert.equal(item.evidence, null);
    }
    await click(page, 'analyst');
    await click(page, 'queue');
    await click(page, 'pause');
    assert.match(await page.getByRole('status').textContent(), /Fonte restaurada.*Reprocesse/);
    await click(page, 'process');
    await click(page, 'case1');

    for (const wrongDate of ['', '2025-07-02']) {
      await date(page, wrongDate);
      await control(page, 'reason').selectOption('ticket');
      assert.ok(await control(page, 'correct').isDisabled());
      assert.match(await page.getByRole('alert').textContent(),
                   wrongDate ? /Sem voo nessa data/ : /Selecione uma data/);
      await click(page, 'process');
      await click(page, 'lawyer');
      assert.ok(await control(page, 'review').isDisabled());
      await click(page, 'impact');
      const invalid = await assertNoExpansion(page);
      const [wrong, other] = getCases(invalid);
      assert.deepEqual([wrong.status, wrong.delay, wrong.evidence], ['held', null, null]);
      assert.deepEqual([other.status, other.delay, other.evidence.ref], ['ready', null, 12]);
      await click(page, 'analyst');
      await click(page, 'queue');
      await click(page, 'case1');
    }

    await date(page, '2025-06-30');
    await control(page, 'reason').selectOption('ticket');
    await click(page, 'correct');
    assert.match(await page.getByRole('status').textContent(), /Vínculo corrigido pelo bilhete/);
    await click(page, 'process');
    await click(page, 'process');
    assert.match(await page.getByRole('status').textContent(), /Mesmos dois IDs, sem duplicação/);
    assert.ok(await control(page, 'review').isDisabled());
    await click(page, 'impact');
    for (const id of ['expand', 'adjust', 'stop']) assert.ok(await control(page, id).isDisabled());
    assert.equal(getCases(await exportReport(page))[0].status, 'ready');
    await click(page, 'queue');
    await click(page, 'lawyer');
    await click(page, 'case1');
    await click(page, 'review');
    await click(page, 'case2');
    await click(page, 'review');
    await click(page, 'impact');
    await input(page, 0).fill('400');
    await input(page, 1).fill('75');
    await input(page, 2).fill('8');
    await input(page, 3).fill('7200');
    await input(page, 4).fill('450');
    const eligible = await exportReport(page);
    assert.equal(eligible.eligible, true);
    assert.equal(eligible.decision, null);
    await click(page, 'expand');

    const report = await exportReport(page);
    assert.equal(report.profile, 'insurer');
    assert.equal(report.decision, 'expand');
    const [delay, cancellation] = getCases(report);
    for (const item of [delay, cancellation]) {
      assert.equal(item.status, 'reviewed');
      assert.equal(item.cause, 'unknown');
      assert.equal(item.rotation, null);
      assert.equal(typeof item.evidence.ref, 'number');
    }
    assert.deepEqual([delay.date, delay.delay, delay.evidence.ref], ['2025-06-30', 71, 11]);
    assert.deepEqual([cancellation.date, cancellation.delay], ['2025-07-01', null]);
    assert.equal(cancellation.evidence.ref, 12);
    assert.deepEqual(report.events.filter(({ type }) => type === 'review').map(({ caseId, role }) => (
      [caseId, role]
    )), [['1', 'lawyer'], ['2', 'lawyer']]);
    assert.deepEqual(report.events.filter(({ type }) => type === 'correct').map(({ caseId, detail, role }) => (
      [caseId, detail, role]
    )), [['1', 'T-801', 'analyst']]);
    assert.deepEqual(report.indicators, { total: 2, linked: 2, reviewed: 2, held: 0, ready: 0 });
    closeTo(report.economics.hours, 480);
    closeTo(report.economics.benefit, 21600);
    closeTo(report.economics.total, 12600);
    closeTo(report.economics.net, 9000);
    closeTo(report.economics.roi, 5 / 7);
    const elapsedMs = performance.now() - start;

    await click(page, 'queue');
    await click(page, 'analyst');
    await click(page, 'pause');
    await click(page, 'process');
    await click(page, 'lawyer');
    await click(page, 'impact');
    const suspendedAfterExpansion = await assertNoExpansion(page);
    assert.equal(suspendedAfterExpansion.source.online, false);
    closeTo(suspendedAfterExpansion.economics.net, 9000);
    for (const item of getCases(suspendedAfterExpansion)) {
      assert.deepEqual([item.status, item.evidence], ['held', null]);
    }
    assert.deepEqual(suspendedAfterExpansion.events.slice(-4).map(({ type }) => type),
                     ['expand', 'invalidate', 'suspend', 'blocked']);
    assert.equal(suspendedAfterExpansion.events.at(-3).detail, 'expand');
    await click(page, 'queue');
    await click(page, 'analyst');
    await click(page, 'pause');
    await click(page, 'process');
    await click(page, 'process');
    await click(page, 'lawyer');
    await click(page, 'impact');
    const recovered = await exportReport(page);
    assert.deepEqual(getCases(recovered), getCases(report));
    assert.deepEqual(recovered.indicators, report.indicators);
    assert.deepEqual(recovered.events.slice(-3).map(({ type }) => type), ['restore', 'process', 'resend']);
    assert.equal(recovered.eligible, true);
    assert.equal(recovered.decision, null);

    await input(page, 1).fill('101');
    const invalidCost = await assertNoExpansion(page);
    assert.equal(await input(page, 1).getAttribute('aria-invalid'), 'true');
    const fieldHelp = await input(page, 1).getAttribute('aria-describedby');
    assert.match(await page.locator(`[id="${fieldHelp}"]`).textContent(), /Informe um valor/);
    assert.equal(invalidCost.economics, null);
    await input(page, 1).fill('75');
    for (const [index, invalidValue, fallbackValue] of [[0, '', '400'], [3, '-1', '7200'], [4, 'Infinity', '450']]) {
      await input(page, index).fill(invalidValue);
      assert.equal(await input(page, index).getAttribute('aria-invalid'), 'true');
      assert.equal((await assertNoExpansion(page)).economics, null);
      await input(page, index).fill(fallbackValue);
    }
    await input(page, 1).fill('50');
    await input(page, 2).fill('4');
    const base = await assertNoExpansion(page);
    closeTo(base.economics.hours, 160);
    closeTo(base.economics.net, -5400);
    await click(page, 'adjust');
    assert.equal((await exportReport(page)).decision, 'adjust');
    await input(page, 2).fill('8');
    await input(page, 1).fill('0');
    const noAdoption = await assertNoExpansion(page);
    closeTo(noAdoption.economics.hours, 0);
    closeTo(noAdoption.economics.net, -12600);
    await input(page, 1).fill('75');
    await input(page, 2).fill('-2');
    const extraWork = await assertNoExpansion(page);
    assert.ok(extraWork.economics.hours < 0);
    assert.ok(extraWork.economics.net < -12600);
    await input(page, 2).fill('8');
    await input(page, 3).fill('0');
    await input(page, 4).fill('0');
    const free = await exportReport(page);
    closeTo(free.economics.total, 0);
    assert.equal(free.economics.roi, null);
    await click(page, 'stop');
    assert.equal((await exportReport(page)).decision, 'stop');

    const mobile = await setup({
      viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true,
    });
    await control(mobile, 'desk').focus();
    assert.equal(await control(mobile, 'desk').evaluate((element) => (
      element === document.activeElement && element.matches(':focus-visible')
    )), true);
    await mobile.keyboard.press('Enter');
    await assertNoHorizontalOverflow(mobile, 320);
    const initialLanguage = await mobile.locator('html').getAttribute('lang');
    assert.match(initialLanguage, /^pt/i);
    await control(mobile, 'language').focus();
    await mobile.keyboard.press('Enter');
    assert.match(await mobile.locator('html').getAttribute('lang'), /^en/i);
    await assertNoHorizontalOverflow(mobile, 320);
    assert.equal(await control(mobile, 'queue').textContent(), 'Queue');
    await control(mobile, 'impact').tap();
    const isolated = await exportReport(mobile);
    assert.equal(isolated.profile, 'desk');
    assert.equal(isolated.decision, null);
    assert.deepEqual(isolated.events.map(({ type }) => type), ['start']);
    assert.ok(getCases(isolated).every((item) => item.status !== 'reviewed'));
    await click(page, 'reset');
    if (await control(page, 'insurer').isVisible()) await click(page, 'insurer');
    await click(page, 'impact');
    const reset = await exportReport(page);
    assert.equal(reset.decision, null);
    assert.ok(getCases(reset).every((item) => item.status !== 'reviewed'));
    assert.deepEqual(reset.events.map(({ type }) => type), ['start']);
    await assertNoHorizontalOverflow(page, 1360);
    await assertNoPersistence(page);
    await assertNoPersistence(mobile);

    await page.reload({ waitUntil: 'load' });
    assert.ok(await control(page, 'insurer').isVisible());
    await click(page, 'insurer');
    await click(page, 'impact');
    const afterReload = await exportReport(page);
    assert.deepEqual(getCases(afterReload), getCases(reset));
    assert.deepEqual(afterReload.events, reset.events);
    assert.equal(afterReload.decision, null);
    await assertNoPersistence(page);

    assert.deepEqual(errors, []);
    const accepted = new Map([
      [location.href, 'document'],
      [new URL('demo.js', location).href, 'script'],
      [new URL('demo.css', location).href, 'stylesheet'],
      [new URL('public.woff2', location).href, 'font'],
      [new URL('mark.svg', location).href, 'image'],
    ]);
    const seen = new Set();
    for (const request of network) {
      assert.equal(request.type, accepted.get(request.url), `Unexpected request: ${request.url}`);
      assert.equal(request.method, 'GET', `Unexpected request method: ${request.method}`);
      assert.equal(request.body, null);
      seen.add(request.type);
    }
    for (const type of ['document', 'script', 'stylesheet', 'font']) assert.ok(seen.has(type), type);
    console.log(`DEMO-01 browser checks passed. Automated journey: ${Math.round(elapsedMs)} ms.`);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
