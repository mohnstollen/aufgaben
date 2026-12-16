// Sichtbar ab („Später“), Festtage, Heute-Ansicht mit Wochenleiste, untere Tab-Leiste
import { test, expect } from '@playwright/test';
import { openApp, task } from './helpers/app.mjs';

const NOW = new Date('2026-12-16T09:00:00+01:00');   // Mittwoch
const DATA = { projects: [], tags: [], tasks: [
  task('o1', 'Rechnung bezahlen', { due: '2026-12-14' }),
  task('h1', 'Zahnarzt anrufen', { due: '2026-12-16' }),
  task('f1', 'Wäsche', { due: '2026-12-18' }),
  task('n1', 'Buch lesen'),
  task('s1', 'Fahrradcomputer bauen', { start: '2027-03-01' }),
  task('s2', 'Ostergeschenke kaufen', { start: '2027-03-07', due: '2027-03-21' }),
  task('s3', 'Steuer', { start: '2027-01-10', due: '2026-12-16' }),       // heute fällig → nie versteckt
  task('d1', 'Altes', { done: true, doneAt: NOW.getTime() - 3600e3 }),
] };
const open = (browser, o = {}) => openApp(browser, { data: DATA, now: NOW, ...o });
const taskNames = page => page.locator('.tname').allTextContents();

test('Festtage werden richtig berechnet', async ({ browser }) => {
  const { page } = await open(browser);
  const got = await page.evaluate(() => [easterDate(2026), easterDate(2027), easterDate(2028), feastDate('pfingsten', 2027),
    feastDate('advent', 2026), feastDate('advent', 2027), feastDate('advent', 2023), feastDate('muttertag', 2027), feastDate('karfreitag', 2027)]);
  expect(got).toEqual(['2026-04-05', '2027-03-28', '2028-04-16', '2027-05-16',
    '2026-11-29', '2027-11-28', '2023-12-03', '2027-05-09', '2027-03-26']);
});

test('Schnelleingabe: ab/bis, Feste mit Abstand, Fest allein bleibt im Namen', async ({ browser }) => {
  const { page } = await open(browser);
  const parse = i => page.evaluate(i => parseQuick(i), i);
  expect(await parse('Ostergeschenke kaufen ab ostern-3w')).toEqual({ name: 'Ostergeschenke kaufen', due: null, prio: null, tags: [], rec: null,
    start: '2027-03-07', anchor: { fest: 'ostern', start: -21 } });
  expect(await parse('Geschenke ab ostern-3w bis ostern-1w jährlich')).toMatchObject({ name: 'Geschenke', start: '2027-03-07', due: '2027-03-21',
    rec: '+1y', anchor: { fest: 'ostern', start: -21, due: -7 } });
  expect(await parse('Urlaub über Ostern planen')).toEqual({ name: 'Urlaub über Ostern planen', due: null, prio: null, tags: [], rec: null });
  expect(await parse('Urlaub buchen ab:+1m bis ostern')).toMatchObject({ name: 'Urlaub buchen', start: '2027-01-16', due: '2027-03-28' });
  expect(await parse('Fahrradcomputer ab 01.03.')).toMatchObject({ name: 'Fahrradcomputer', start: '2027-03-01', due: null });
  expect(await parse('Steuer bis 31.05.')).toMatchObject({ name: 'Steuer', due: '2027-05-31' });
  expect(await parse('Abholen ab Bahnhof')).toEqual({ name: 'Abholen ab Bahnhof', due: null, prio: null, tags: [], rec: null });
  expect(await parse('Plätzchen backen advent-1w')).toMatchObject({ name: 'Plätzchen backen', due: '2027-11-21' });   // 1. Advent 2026 war schon
});

test('Zurückgestelltes steht unter „Später“, nicht in Aufgaben – Fälliges bleibt sichtbar', async ({ browser }) => {
  const { page, errors } = await open(browser);
  expect(await taskNames(page)).not.toContain('Fahrradcomputer bauen');
  expect(await taskNames(page)).toContain('Steuer');
  await expect(page.locator('#cntActive')).toHaveText('5');
  await expect(page.locator('#cntLater')).toHaveText('2');
  await page.click('#tabLater');
  await expect(page.locator('.group-h')).toHaveText(['ab März 2027 2']);
  expect(await taskNames(page)).toEqual(['Fahrradcomputer bauen', 'Ostergeschenke kaufen']);
  await expect(page.locator('.badge.start')).toHaveText(['👁 ab 01.03.2027', '👁 ab 07.03.2027']);
  await expect(page.locator('#quickAddBox')).toBeHidden();
  // Suche in „Aufgaben“ findet auch Zurückgestelltes
  await page.click('#tabActive');
  await page.click('#searchBtn');
  await page.fill('#search', 'fahrrad');
  expect(await taskNames(page)).toEqual(['Fahrradcomputer bauen']);
  expect(errors).toEqual([]);
});

test('Am Startdatum taucht die Aufgabe von selbst auf', async ({ browser }) => {
  const { page } = await open(browser, { now: new Date('2027-03-07T08:00:00+01:00') });
  expect(await taskNames(page)).toEqual(expect.arrayContaining(['Fahrradcomputer bauen', 'Ostergeschenke kaufen']));
  await expect(page.locator('#cntLater')).toHaveText('');
  await expect(page.locator('.badge.start')).toHaveCount(0);
});

test('Im Dialog „Sichtbar ab“ setzen verschiebt nach „Später“', async ({ browser }) => {
  const { page } = await open(browser);
  await page.locator('.tname', { hasText: 'Buch lesen' }).click();
  await page.click('#startQuick [data-m="3"]');
  await expect(page.locator('#fStart')).toHaveValue('2027-03-16');
  await page.click('#saveTask');
  expect(await taskNames(page)).not.toContain('Buch lesen');
  await expect(page.locator('#cntLater')).toHaveText('3');
  // neu über die Eingabezeile
  await page.fill('#quickAdd', 'Pfeilnavi löten ab +2w');
  await page.press('#quickAdd', 'Enter');
  await expect(page.locator('#toastMsg')).toHaveText('„Pfeilnavi löten" liegt unter „Später“ – sichtbar ab 30.12.2026');
  await expect(page.locator('#cntLater')).toHaveText('4');
});

test('Jährlich am Fest verankert: nächstes Jahr wieder 3 Wochen vor Ostern', async ({ browser }) => {
  const { page } = await open(browser, { now: new Date('2027-03-20T10:00:00+01:00') });
  await page.evaluate(() => { addFromText('Ostergeschenke ab ostern-3w bis ostern-1w jährlich'); });
  const card = page.locator('.task', { hasText: 'Ostergeschenke' }).first();
  await expect(card.locator('.badge.rec')).toHaveText('🔁 jährlich · 1 Woche vor Ostern');
  await card.locator('.check').click();
  await expect(page.locator('#toastMsg')).toHaveText('Erledigt ✓ – nächstes Mal 09.04.2028');
  const next = await page.evaluate(() => data.tasks.filter(t => t.name === 'Ostergeschenke' && !t.done).map(t => [t.start, t.due, t.anchor]));
  expect(next).toEqual([['2028-03-26', '2028-04-09', { fest: 'ostern', start: -21, due: -7 }]]);
  // von Hand umgestellt → kein Fest-Bezug mehr, wandert normal ein Jahr weiter
  await page.evaluate(() => { const t = data.tasks.find(t => t.name === 'Ostergeschenke' && !t.done); t.due = '2028-04-10'; });
  expect(await page.evaluate(() => anchorFits(data.tasks.find(t => t.name === 'Ostergeschenke' && !t.done)))).toBe(false);
});

test('Wiederholung ohne Fest: Startdatum behält seinen Abstand', async ({ browser }) => {
  const { page } = await open(browser);
  const r = await page.evaluate(() => {
    const t = { id: 'x', name: 'Reifen', due: '2026-12-16', start: '2026-12-01', rec: '+1y', done: false, prio: 'Mittel', tags: [] };
    data.tasks.push(t); setDone(t, true);
    const only = { id: 'y', name: 'Idee prüfen', start: '2026-12-16', rec: '+3m', done: false, due: null, prio: 'Mittel', tags: [] };
    data.tasks.push(only); setDone(only, true);
    return data.tasks.filter(x => ['x~2027-12-16', 'y~2027-03-16'].includes(x.id)).map(x => [x.id, x.start, x.due]);
  });
  expect(r).toEqual([['x~2027-12-16', '2027-12-01', '2027-12-16'], ['y~2027-03-16', '2027-03-16', null]]);
});

test('Heute-Ansicht: Begrüßung, Fortschritt, Wochenleiste, Aufgabe für anderen Tag', async ({ browser }) => {
  const { page, errors } = await open(browser);
  await page.click('#tabToday');
  await expect(page.locator('#tabToday')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.tc-title')).toHaveText('Guten Morgen');
  await expect(page.locator('.tc-sub')).toHaveText('Mittwoch, 16. Dezember · 1 von 4 erledigt');
  await expect(page.locator('#cntToday')).toHaveText('3');
  await expect(page.locator('#cntToday')).toHaveClass(/hot/);                      // etwas ist überfällig
  await expect(page.locator('.group-h')).toHaveText([/^Überfällig 1/, 'Heute 2']);
  await expect(page.locator('.wd')).toHaveCount(7);
  await expect(page.locator('.wd .wd-dots')).toHaveText(['•••', '', '•', '', '', '', '']);
  // Freitag wählen
  await page.locator('.wd').nth(2).click();
  await expect(page.locator('.group-h')).toHaveText(['Freitag, 18. Dezember 1']);
  expect(await taskNames(page)).toEqual(['Wäsche']);
  await page.fill('#quickAdd', 'Bügeln');
  await page.press('#quickAdd', 'Enter');
  expect(await taskNames(page)).toEqual(['Bügeln', 'Wäsche']);
  const b = await page.evaluate(() => { const t = data.tasks.find(t => t.name === 'Bügeln'); return [t.due, !!t.quick]; });
  expect(b).toEqual(['2026-12-18', false]);
  // Abhaken zählt im Fortschritt
  await page.locator('.wd').first().click();
  await page.click('[aria-label="Als erledigt markieren: Zahnarzt anrufen"]');
  await expect(page.locator('.tc-sub')).toHaveText('Mittwoch, 16. Dezember · 2 von 4 erledigt');
  // nach dem Neuladen wieder „Heute“
  await page.click('#tabLater');
  await page.reload();
  await expect(page.locator('#todayHead .today-card')).toBeVisible();
  expect(errors).toEqual([]);
});

test('todo.txt: Startdatum als t:', async ({ browser }) => {
  const { page } = await open(browser);
  const r = await page.evaluate(() => {
    const line = taskToTodoTxt(data.tasks.find(t => t.id === 's2'));
    return [line, todoTxtToTask(line).start];
  });
  expect(r[0]).toContain('due:2027-03-21 t:2027-03-07');
  expect(r[1]).toBe('2027-03-07');
});

test('Nextcloud Tasks: Startdatum als DTSTART, Anker als eigenes Feld', async ({ browser }) => {
  const { page } = await open(browser);
  const r = await page.evaluate(() => {
    const a = { id: 'a', name: 'Geschenke', due: '2027-03-21', start: '2027-03-07', anchor: { fest: 'ostern', start: -21, due: -7 },
      rec: '+1y', prio: 'Mittel', tags: [], done: false, created: 1 };
    const ics = todoNew(a, 0);
    const back = todoFields(icsTodo(ics)).proj;
    // Start nicht vor der Fälligkeit → X-AUFGABEN-START statt DTSTART
    const b = { ...a, id: 'b', start: '2027-03-21', anchor: undefined };
    const ics2 = todoNew(b, 0);
    // alte Aufgaben ohne Start: Fingerabdruck unverändert
    const plain = projKey(calProj({ name: 'X', prio: 'Mittel', tags: [] }));
    // Start in der Nextcloud gelöscht → auch hier weg
    const t = { ...a }; todoApply(t, todoFields(icsTodo(ics.replace(/DTSTART[^\r\n]*\r\n/, ''))));
    return { ics, back, ics2, plain, t: [t.start ?? null, t.anchor] };
  });
  expect(r.ics).toContain('DTSTART;VALUE=DATE:20270307');
  expect(r.ics).toContain('X-AUFGABEN-ANCHOR:ostern;-21;-7');
  expect(r.back).toMatchObject({ start: '2027-03-07', anchor: 'ostern;-21;-7', due: '2027-03-21' });
  expect(r.ics2).toContain('X-AUFGABEN-START:2027-03-21');
  expect(r.ics2).not.toContain('DTSTART');
  expect(r.plain).toBe(JSON.stringify(['X', '', null, 'Mittel', [], false, false, '']));
  expect(r.t).toEqual([null, { fest: 'ostern', start: -21, due: -7 }]);
});

test('Android-Widget zeigt Zurückgestelltes nicht', async ({ browser }) => {
  const { page } = await open(browser, { native: {} });
  await expect.poll(() => page.evaluate(() => window.__native.widget)).toBeTruthy();
  const w = await page.evaluate(() => window.__native.widget);
  expect(w.open).toBe(5);
  expect(w.items.map(i => i.name)).not.toContain('Ostergeschenke kaufen');
  expect(w.items.map(i => i.name)).toContain('Steuer');
});

test('Heute ohne Fälliges: „nichts fällig“ und Zahl der Schnellaufgaben', async ({ browser }) => {
  const { page } = await openApp(browser, { now: NOW, data: { projects: [], tags: [], tasks: [
    task('q1', 'Milch', { quick: true }), task('q2', 'Brot', { quick: true }), task('w', 'Später', { due: '2026-12-20' })] } });
  await page.click('#tabToday');
  await expect(page.locator('.tc-sub')).toHaveText('Mittwoch, 16. Dezember · nichts fällig · 2 Schnellaufgaben');
  await expect(page.locator('.tc-bar')).toHaveCount(0);
});

test('Kopfzeile: Titel wird mit Sync-Anzeige auf dem Handy nicht abgeschnitten', async ({ browser }) => {
  const { page } = await open(browser);
  await page.evaluate(() => { setSyncCfg({ url: 'https://x', user: 'u', pass: 'p', path: 'a.json', auto: false, lastSync: Date.now() }); setSyncStatus('ok'); });
  await expect(page.locator('#syncStatus')).toHaveText(/☁️ \d/);
  const [sw, cw] = await page.locator('.head-inner h1').evaluate(e => [e.scrollWidth, e.clientWidth]);
  expect(sw).toBeLessThanOrEqual(cw);
});
