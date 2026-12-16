// Bedienung: Liste, Schnelleingabe, Bearbeiten, Wischen, Filter, Design
import { test, expect } from '@playwright/test';
import { openApp, task } from './helpers/app.mjs';

const NOW = new Date('2026-10-28T10:00:00+01:00');   // Mittwoch
const DATA = { projects: [], tags: ['büro', 'haus', 'wichtig', 'telefon'], tasks: [
  task('o1', 'Rechnung bezahlen', { due: '2026-10-26', prio: 'Hoch', tags: ['büro', 'wichtig'] }),
  task('t1', 'Bier austrinken', { due: '2026-10-28', note: 'Kühlschrank unten' }),
  task('t2', 'Zahnarzt anrufen', { due: '2026-10-28', prio: 'Hoch', tags: ['haus', 'telefon'] }),
  task('w1', 'Rasen mähen', { due: '2026-11-01', prio: 'Niedrig', tags: ['haus'] }),
  task('n1', 'Buch lesen', { prio: 'Niedrig' }),
  task('d1', 'Steuer', { tags: ['büro'], done: true, doneAt: 1 }),
] };
const open = (browser, o = {}) => openApp(browser, { data: DATA, now: NOW, ...o });
const taskNames = page => page.locator('.tname').allTextContents();

test('Liste nach Fälligkeit gruppiert, bei gleichem Datum wichtigere zuerst', async ({ browser }) => {
  const { page, errors } = await open(browser);
  await expect(page.locator('.group-h')).toHaveText([/^Überfällig 1/, 'Heute 2', 'Nächste 7 Tage 1', 'Ohne Datum 1']);
  await expect(page.locator('.group-h.overdue .gh-btn')).toHaveText('Alle auf heute');
  expect(await taskNames(page)).toEqual(['Rechnung bezahlen', 'Zahnarzt anrufen', 'Bier austrinken', 'Rasen mähen', 'Buch lesen']);
  await expect(page.locator('.badge.due')).toHaveText(['📅 seit 2 Tagen', '📅 heute', '📅 heute', '📅 So., 01.11.']);
  await expect(page.locator('#cntActive')).toHaveText('5');
  await expect(page.locator('#cntArchive')).toHaveText('1');
  await expect(page.locator('.tnote')).toHaveText('Kühlschrank unten');
  expect(errors).toEqual([]);
});

test('Schnelleingabe erkennt Tags, Priorität, Wiederholung und Datumsangaben', async ({ browser }) => {
  const { page } = await open(browser);
  const cases = {
    'Steuer machen #büro @wichtig freitag (A)': { name: 'Steuer machen', due: '2026-10-30', prio: 'Hoch', tags: ['büro', 'wichtig'] },
    'Farbe kaufen +Garten #einkaufen': { name: 'Farbe kaufen', tags: ['Garten', 'einkaufen'] },      // +Projekt ist jetzt ein Tag
    'Geschenk kaufen #familie 24.12.': { name: 'Geschenk kaufen', due: '2026-12-24', tags: ['familie'] },
    'Termin +3t': { name: 'Termin', due: '2026-10-31' },
    'Reifen wechseln +2w +Auto': { name: 'Reifen wechseln', due: '2026-11-11', tags: ['Auto'] },
    'Abo kündigen +1m': { name: 'Abo kündigen', due: '2026-11-28' },
    'Heute Abend kochen': { name: 'Abend kochen', due: '2026-10-28' },
    'Arzt übermorgen': { name: 'Arzt', due: '2026-10-30' },
    'Team mittwoch': { name: 'Team', due: '2026-11-04' },                  // gleicher Wochentag → nächste Woche
    'Urlaub 15.03.27': { name: 'Urlaub', due: '2027-03-15' },
    'Frühjahrsputz 01.03.': { name: 'Frühjahrsputz', due: '2027-03-01' },  // ohne Jahr: nächstes Vorkommen
    'Version 31.02. prüfen': { name: 'Version 31.02. prüfen' },            // ungültiges Datum bleibt im Namen
    'ISO 2026-12-24 (C)': { name: 'ISO', due: '2026-12-24', prio: 'Niedrig' },
    'Müll rausbringen wöchentlich freitag': { name: 'Müll rausbringen', due: '2026-10-30', rec: '+1w' },
    'Filter wechseln rec:3m': { name: 'Filter wechseln', rec: '3m' },
    'Miete monatlich 01.11.': { name: 'Miete', due: '2026-11-01', rec: '+1m' },
  };
  for (const [input, want] of Object.entries(cases)) {
    const got = await page.evaluate(i => parseQuick(i), input);
    expect(got, input).toEqual({ name: want.name, due: want.due || null, prio: want.prio || null,
      tags: want.tags || [], rec: want.rec || null });
  }
});

test('Neue Aufgabe per Schnelleingabe und Enter', async ({ browser }) => {
  const { page } = await open(browser);
  await page.click('#fab');
  await page.fill('#fQuick', 'Laub rechen #garten @draußen morgen (B)');
  await expect(page.locator('#quickPreview')).toContainText('morgen');
  await page.press('#fQuick', 'Enter');
  const t = await page.evaluate(() => data.tasks.find(x => x.name === 'Laub rechen'));
  expect(t).toMatchObject({ due: '2026-10-29', prio: 'Mittel', tags: ['garten', 'draußen'] });
  await expect(page.locator('.group-h.tomorrow')).toHaveText('Morgen 1');
});

test('Antippen öffnet Bearbeiten: Notiz und Tags', async ({ browser }) => {
  const { page } = await open(browser);
  await page.click('text=Rasen mähen');
  await expect(page.locator('#taskModalTitle')).toHaveText('Aufgabe bearbeiten');
  await page.fill('#fNote', 'Benzin kaufen');
  await page.fill('#fTags', 'haus, einkaufen');
  await page.click('#saveTask');
  const t = await page.evaluate(() => data.tasks.find(x => x.id === 'w1'));
  expect(t).toMatchObject({ note: 'Benzin kaufen', tags: ['haus', 'einkaufen'] });
  await page.click('#filterBtn');
  await expect(page.locator('.chip:has-text("#einkaufen")')).toBeVisible();     // neuer Tag erscheint als Filter
  await page.click('#searchBtn');
  await expect(page.locator('#search')).toBeFocused();
  await page.fill('#search', 'benzin');
  expect(await taskNames(page)).toEqual(['Rasen mähen']);
});

test('Löschen und Abhaken lassen sich rückgängig machen', async ({ browser }) => {
  const { page } = await open(browser);
  await page.click('[aria-label="Löschen: Rasen mähen"]');
  await expect(page.locator('#toastMsg')).toHaveText('„Rasen mähen" gelöscht');
  expect(await taskNames(page)).not.toContain('Rasen mähen');
  await page.click('#toastAction');
  expect(await taskNames(page)).toContain('Rasen mähen');

  await page.click('[aria-label="Als erledigt markieren: Buch lesen"]');
  expect(await page.evaluate(() => data.tasks.find(t => t.id === 'n1').done)).toBe(true);
  await page.click('#toastAction');
  expect(await page.evaluate(() => data.tasks.find(t => t.id === 'n1').done)).toBe(false);
});

test('Wischen: nach rechts erledigt, nach links gelöscht', async ({ browser }) => {
  const { page } = await open(browser);
  const swipe = (name, dir) => page.evaluate(([name, dir]) => {
    const el = [...document.querySelectorAll('.task')].find(e => e.textContent.includes(name));
    const r = el.getBoundingClientRect(), y = r.top + r.height / 2, x0 = r.left + r.width / 2;
    const ev = (type, x) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, isPrimary: true }));
    ev('pointerdown', x0);
    for (let i = 1; i <= 10; i++) ev('pointermove', x0 + dir * i * r.width * 0.05);
    ev('pointerup', x0 + dir * r.width * 0.5);
  }, [name, dir]);
  await swipe('Zahnarzt anrufen', 1);
  await expect.poll(() => page.evaluate(() => data.tasks.find(t => t.id === 't2').done)).toBe(true);
  await swipe('Bier austrinken', -1);
  await expect.poll(() => page.evaluate(() => data.tasks.some(t => t.id === 't1'))).toBe(false);
  await swipe('Rasen mähen', 0.2);                                             // zu kurz → nichts passiert
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => data.tasks.find(t => t.id === 'w1').done)).toBe(false);
});

test('Filter und Sortierung bleiben nach Neuladen erhalten, gestartet wird mit „Heute“', async ({ browser }) => {
  const { page } = await open(browser);
  await expect(page.locator('#filters')).toBeHidden();                       // Tags stecken hinter dem Filter-Symbol
  await page.click('#filterBtn');
  await page.click('.chip:has-text("#haus")');
  await expect(page.locator('#filterCount')).toHaveText('1');
  expect(await taskNames(page)).toEqual(['Zahnarzt anrufen', 'Rasen mähen']);
  await page.selectOption('#sort', 'prio');
  await page.reload();
  await expect(page.locator('#tabToday')).toHaveAttribute('aria-selected', 'true');
  await page.click('#tabActive');
  await expect(page.locator('#filterCount')).toHaveText('1');               // aktiver Filter bleibt am Symbol sichtbar
  await page.click('#filterBtn');
  await expect(page.locator('.chip.active')).toHaveText(['#haus']);
  await expect(page.locator('#sort')).toHaveValue('prio');
  await page.click('.chip.reset');
  await expect(page.locator('.chip.active')).toHaveCount(0);
  await expect(page.locator('#filterCount')).toBeHidden();
  expect((await taskNames(page)).length).toBe(5);
});

test('Zurück-Taste im Browser schließt den Dialog statt die Seite zu verlassen', async ({ browser }) => {
  const { page } = await open(browser);
  await page.click('#fab');
  await expect(page.locator('#taskOverlay')).toHaveClass(/show/);
  await page.goBack();
  await expect(page.locator('#taskOverlay')).not.toHaveClass(/show/);
  expect(page.url()).toContain('/index.html');
  await page.click('#settingsBtn'); await page.click('#manageBtn');        // Wechsel von Dialog zu Dialog
  await page.goBack();
  await expect(page.locator('.overlay.show')).toHaveCount(0);
});

test('Design: folgt dem System und lässt sich fest einstellen', async ({ browser }) => {
  const { page } = await open(browser, { colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.click('#settingsBtn');
  await page.selectOption('#themeSel', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test.describe('Wiederkehrende Aufgaben', () => {
  test('Abhaken legt die nächste an; Rückgängig entfernt sie wieder', async ({ browser }) => {
    const { page } = await openApp(browser, { now: NOW, data: { projects: [], tags: [], tasks: [
      task('r1', 'Müll rausbringen', { due: '2026-10-28', rec: '+1w', tags: ['haus'] })] } });
    await expect(page.locator('.badge.rec')).toHaveText('🔁 wöchentlich');
    await page.click('[aria-label="Als erledigt markieren: Müll rausbringen"]');
    await expect(page.locator('#toastMsg')).toHaveText('Erledigt ✓ – nächstes Mal 04.11.2026');
    const after = await page.evaluate(() => data.tasks.map(t => ({ id: t.id, due: t.due, done: t.done, rec: t.rec, tags: t.tags })));
    expect(after).toEqual([
      { id: 'r1', due: '2026-10-28', done: true, rec: '+1w', tags: ['haus'] },
      { id: 'r1~2026-11-04', due: '2026-11-04', done: false, rec: '+1w', tags: ['haus'] }]);
    await page.click('#toastAction');
    expect(await page.evaluate(() => data.tasks.map(t => [t.id, t.done]))).toEqual([['r1', false]]);
  });

  test('Nächster Termin: fester Rhythmus, ab Erledigung, Monatsende, verpasste Termine', async ({ browser }) => {
    const { page } = await openApp(browser, { now: NOW });
    const next = await page.evaluate(() => [
      nextDue({ due: '2026-10-28', rec: '+1w' }),     // fester Rhythmus ab Fälligkeit
      nextDue({ due: '2026-10-20', rec: '1w' }),      // ab Erledigung (heute)
      nextDue({ due: '2026-01-31', rec: '+1m' }),     // überfällig seit Januar: nächster 31. nach heute, nicht der 28.
      nextDue({ due: null, rec: '+1m' }),             // ohne Datum: ab heute
      nextDue({ due: '2026-10-05', rec: '+2w' }),     // verpasste Termine überspringen
      addInterval('2027-01-31', 1, 'm'),              // Monatsende
      addInterval('2028-02-29', 1, 'y'),              // Schaltjahr
    ]);
    expect(next).toEqual(['2026-11-04', '2026-11-04', '2026-10-31', '2026-11-28', '2026-11-02', '2027-02-28', '2029-02-28']);
  });

  test('Wiederholung im Dialog wählen und in todo.txt exportieren', async ({ browser }) => {
    const { page } = await open(browser);
    await page.click('text=Buch lesen');
    await page.selectOption('#fRec', '+1m');
    await page.click('#saveTask');
    const line = await page.evaluate(() => taskToTodoTxt(data.tasks.find(t => t.id === 'n1')));
    expect(line).toMatch(/ rec:\+1m$/);
    const back = await page.evaluate(l => todoTxtToTask(l).rec, line);
    expect(back).toBe('+1m');
  });

  test('Zwei Geräte erledigen dieselbe Aufgabe: nach dem Sync nur eine Folgeaufgabe', async ({ browser }) => {
    const { startDav } = await import('./helpers/mock-webdav.mjs');
    const { configureSync, syncNow } = await import('./helpers/app.mjs');
    const dav = await startDav();
    const A = await openApp(browser, { now: NOW, data: { projects: [], tags: [], tasks: [task('r1', 'Müll', { due: '2026-10-28', rec: '+1w' })] } });
    const B = await openApp(browser, { now: NOW });
    await configureSync(A.page, dav); await configureSync(B.page, dav);
    await syncNow(A.page); await syncNow(B.page);
    await A.page.evaluate(() => toggleDone('r1')); await B.page.evaluate(() => toggleDone('r1'));
    await syncNow(A.page); await syncNow(B.page); await syncNow(A.page);
    const open = await B.page.evaluate(() => data.tasks.filter(t => !t.done).map(t => t.id));
    expect(open).toEqual(['r1~2026-11-04']);
    await dav.close();
  });
});

test.describe('Verschieben', () => {
  test('Datum antippen und auf morgen verschieben, mit Rückgängig', async ({ browser }) => {
    const { page } = await open(browser);
    await page.locator('.task:has-text("Rechnung bezahlen") [data-act=postpone]').click();
    await expect(page.locator('#ppTitle')).toHaveText('„Rechnung bezahlen" verschieben');
    await page.click('#ppGrid button:has-text("Morgen")');
    expect(await page.evaluate(() => data.tasks.find(t => t.id === 'o1').due)).toBe('2026-10-29');
    await expect(page.locator('#toastMsg')).toHaveText('„Rechnung bezahlen" → morgen');
    await page.click('#toastAction');
    expect(await page.evaluate(() => data.tasks.find(t => t.id === 'o1').due)).toBe('2026-10-26');
  });

  test('Nächsten Montag und eigenes Datum', async ({ browser }) => {
    const { page } = await open(browser);
    await page.locator('.task:has-text("Rasen mähen") [data-act=postpone]').click();
    await page.click('#ppGrid button:has-text("Nächsten Montag")');
    expect(await page.evaluate(() => data.tasks.find(t => t.id === 'w1').due)).toBe('2026-11-02');
    await page.locator('.task:has-text("Rasen mähen") [data-act=postpone]').click();
    await page.fill('#ppDate', '2026-12-01');
    await page.locator('#ppDate').dispatchEvent('change');
    expect(await page.evaluate(() => data.tasks.find(t => t.id === 'w1').due)).toBe('2026-12-01');
    await expect(page.locator('#postponeOverlay')).not.toHaveClass(/show/);
  });

  test('„Alle auf heute“ bei überfälligen Aufgaben', async ({ browser }) => {
    const { page } = await open(browser);
    await page.click('.group-h.overdue .gh-btn');
    await expect(page.locator('.group-h.overdue')).toHaveCount(0);
    await expect(page.locator('.group-h.today')).toHaveText(/^Heute 3/);
  });

  test('Schnellauswahl im Bearbeiten-Dialog', async ({ browser }) => {
    const { page } = await open(browser);
    await page.click('text=Buch lesen');
    await page.click('#dueQuick button:has-text("+1 Woche")');
    await expect(page.locator('#fDue')).toHaveValue('2026-11-04');
    await page.click('#dueQuick button:has-text("✕")');
    await expect(page.locator('#fDue')).toHaveValue('');
  });
});

test.describe('Schnellaufgaben', () => {
  test('Eingabezeile: reiner Text wird Schnellaufgabe oben im eigenen Abschnitt, kompakt', async ({ browser }) => {
    const { page, errors } = await open(browser);
    await page.fill('#quickAdd', 'Milch kaufen');
    await page.press('#quickAdd', 'Enter');
    await page.fill('#quickAdd', 'Paket abholen (B) dann');           // „(B)“ ist Syntax → normale Aufgabe
    await page.press('#quickAdd', 'Enter');
    await page.fill('#quickAdd', 'Schlüssel nachmachen');
    await page.click('#quickAddBtn');
    await expect(page.locator('#quickAdd')).toHaveValue('');
    await expect(page.locator('.group-h').first()).toHaveText('⚡ Schnell 2');
    expect((await taskNames(page)).slice(0, 2)).toEqual(['Milch kaufen', 'Schlüssel nachmachen']);
    await expect(page.locator('.task.is-quick .meta')).toHaveCount(0);   // nur Text, keine Badges
    const t = await page.evaluate(() => data.tasks.filter(x => x.created > 1).map(x => ({ name: x.name, quick: !!x.quick, prio: x.prio })));
    expect(t).toEqual([{ name: 'Milch kaufen', quick: true, prio: 'Mittel' },
      { name: 'Paket abholen dann', quick: false, prio: 'Mittel' }, { name: 'Schlüssel nachmachen', quick: true, prio: 'Mittel' }]);
    await expect(page.locator('#cntActive')).toHaveText('8');
    expect(errors).toEqual([]);
  });

  test('Mit Datum oder Tag entsteht eine normale Aufgabe', async ({ browser }) => {
    const { page } = await open(browser);
    await page.fill('#quickAdd', 'Zahnarzt morgen #telefon');
    await page.press('#quickAdd', 'Enter');
    await expect(page.locator('#toastMsg')).toHaveText('„Zahnarzt" angelegt · morgen');
    const t = await page.evaluate(() => data.tasks.find(x => x.name === 'Zahnarzt'));
    expect(t).toMatchObject({ due: '2026-10-29', tags: ['telefon'] });
    expect(t.quick).toBeUndefined();
    await expect(page.locator('.group-h.tomorrow')).toHaveText('Morgen 1');
    await expect(page.locator('.group-h.qsec')).toHaveCount(0);
  });

  test('Abhaken archiviert, Rückgängig holt zurück', async ({ browser }) => {
    const { page } = await open(browser);
    await page.fill('#quickAdd', 'Milch kaufen'); await page.press('#quickAdd', 'Enter');
    await page.click('[aria-label="Als erledigt markieren: Milch kaufen"]');
    await expect(page.locator('.group-h.qsec')).toHaveCount(0);
    await page.click('#tabArchive');
    await expect(page.locator('#quickAddBox')).toBeHidden();         // Eingabezeile nur bei „Offen“
    await expect(page.locator('.task.is-quick.done .tname')).toHaveText('Milch kaufen');
  });

  test('Im Dialog umwandeln: normal → Schnellaufgabe und zurück', async ({ browser }) => {
    const { page } = await open(browser);
    await page.click('text=Rasen mähen');
    await page.check('#fIsQuick');
    await expect(page.locator('#fullFields')).toBeHidden();
    await page.click('#saveTask');
    let t = await page.evaluate(() => data.tasks.find(x => x.id === 'w1'));
    expect(t).toMatchObject({ quick: true, due: null, tags: [] });
    await expect(page.locator('.task.is-quick .tname')).toHaveText('Rasen mähen');
    expect(await page.evaluate(() => taskToTodoTxt(data.tasks.find(x => x.id === 'w1')))).toMatch(/^\d{4}-\d{2}-\d{2} Rasen mähen$/);

    await page.click('text=Rasen mähen');
    await expect(page.locator('#fIsQuick')).toBeChecked();
    await page.uncheck('#fIsQuick');
    await page.fill('#fDue', '2026-11-05');
    await page.click('#saveTask');
    t = await page.evaluate(() => data.tasks.find(x => x.id === 'w1'));
    expect(t.quick).toBeUndefined();
    expect(t.due).toBe('2026-11-05');
  });
});

test.describe('Verknüpfung und Teilen (installierte Web-App)', () => {
  test('?neu fokussiert die Eingabezeile', async ({ browser }) => {
    const { page } = await open(browser);
    await page.goto(page.url() + '?neu');
    await expect(page.locator('#quickAdd')).toBeFocused();
    expect(page.url()).not.toContain('?');
  });

  test('Geteilter Text landet in der Eingabezeile', async ({ browser }) => {
    const { page } = await open(browser);
    await page.goto(page.url() + '?title=Artikel%20lesen&text=https%3A%2F%2Fexample.org%2Fa&url=https%3A%2F%2Fexample.org%2Fa');
    await expect(page.locator('#quickAdd')).toHaveValue('Artikel lesen https://example.org/a');
    await page.press('#quickAdd', 'Enter');
    expect(await page.evaluate(() => data.tasks.find(t => t.name.startsWith('Artikel'))?.quick)).toBe(true);
  });
});

test('Suche: Lupe öffnet das Suchfeld, ✕ schließt und setzt zurück', async ({ browser }) => {
  const { page } = await open(browser);
  await expect(page.locator('#searchPanel')).toBeHidden();
  await page.click('#searchBtn');
  await page.fill('#search', 'rasen');
  expect(await taskNames(page)).toEqual(['Rasen mähen']);
  await page.click('#searchClose');
  await expect(page.locator('#searchPanel')).toBeHidden();
  expect((await taskNames(page)).length).toBe(5);
});

test('Kompakte Kopfzeile: erste Aufgabe beginnt im oberen Drittel', async ({ browser }) => {
  const { page } = await open(browser);
  const top = await page.locator('.task').first().evaluate(e => e.getBoundingClientRect().top);
  expect(top).toBeLessThan(844 / 3);
});

test.describe('Android-Widget', () => {
  const widget = page => page.evaluate(() => window.__native.widget);

  test('bekommt Schnellaufgaben und Fälliges bis in 7 Tagen (Einordnung macht das Widget selbst)', async ({ browser }) => {
    const { page } = await openApp(browser, { now: NOW, native: {}, data: { projects: [], tags: [], tasks: [
      ...DATA.tasks, task('q1', 'Milch kaufen', { quick: true, created: 5 }), task('f1', 'In drei Wochen', { due: '2026-11-18' })] } });
    await expect.poll(() => widget(page)).toBeTruthy();
    const w = await widget(page);
    expect(w.open).toBe(7);
    expect(w.items.map(i => [i.name, i.quick, i.due, i.high])).toEqual([
      ['Milch kaufen', true, null, false],
      ['Rechnung bezahlen', false, '2026-10-26', true],
      ['Bier austrinken', false, '2026-10-28', false],
      ['Zahnarzt anrufen', false, '2026-10-28', true],
      ['Rasen mähen', false, '2026-11-01', false]]);                // in 4 Tagen: wird dann im Widget zu „Heute“
    // Änderung in der App → Widget wird aktualisiert
    await page.click('[aria-label="Als erledigt markieren: Bier austrinken"]');
    await expect.poll(async () => (await widget(page)).items.length).toBe(4);
  });

  test('im Widget abgehakte Aufgaben werden übernommen (inkl. Folgeaufgabe bei Wiederholung)', async ({ browser }) => {
    const { page } = await openApp(browser, { now: NOW, native: { done: ['t1', 'r1', 'gibtsnicht'] }, data: { projects: [], tags: [], tasks: [
      ...DATA.tasks, task('r1', 'Müll rausbringen', { due: '2026-10-28', rec: '+1w' })] } });
    await expect(page.locator('#toastMsg')).toHaveText('2 im Widget erledigt ✓');
    const st = await page.evaluate(() => data.tasks.filter(t => ['t1', 'r1', 'r1~2026-11-04'].includes(t.id)).map(t => [t.id, t.done]));
    expect(st).toEqual([['t1', true], ['r1', true], ['r1~2026-11-04', false]]);
  });
});
