import 'dotenv/config';
import { chromium } from 'playwright-core';
import { PrismaClient } from '@prisma/client';

const base = 'http://localhost:7100';
const prisma = new PrismaClient();
const checks = [];
const errors = [];
const badResponses = [];
let browser;
let originalDescription;
let testRegionId;
let testTypeId;
let testPokemonId;

function assert(condition, message) {
  if (!condition) throw new Error(message);
  checks.push(message);
}

async function api(path, options) {
  const response = await fetch(`${base}/api${path}`, {
    ...options,
    headers: options?.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`${options?.method || 'GET'} ${path}: ${data.error}`);
  return data;
}

try {
  const homeHtml = await fetch(base).then((response) => response.text());
  assert(homeHtml.includes('Бульбазавр') && homeHtml.includes('Пикачу'), 'SSR: имена покемонов есть в первом HTML');

  const pikachu = await api('/pokemons/pikachu');
  originalDescription = pikachu.description;

  browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.url().startsWith(base) && response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`);
  });

  await page.goto(base, { waitUntil: 'networkidle', timeout: 60000 });
  await page.locator('.pokemon-card').first().waitFor();
  assert(await page.locator('.pokemon-card').count() === 8, 'Главная: отображены 8 начальных покемонов');
  await page.screenshot({ path: 'home-desktop.png', fullPage: true });
  await page.getByRole('link', { name: 'Редактор', exact: true }).click();
  await page.waitForURL(/\/admin$/);
  await page.getByRole('link', { name: 'Мой Pokédex — на главную' }).click();
  await page.waitForURL(`${base}/`);
  assert(true, 'Навигация: главная и редактор открываются по ссылкам');
  const resources = await page.evaluate(() => performance.getEntriesByType('resource').length);
  checks.push(`Главная: ${resources} ресурсов, счётчик получен из браузера`);

  await page.getByRole('searchbox', { name: 'Найти покемона' }).fill('pikachu');
  await page.getByRole('button', { name: 'Найти', exact: true }).click();
  await page.waitForURL(/q=pikachu/);
  await page.locator('.pokemon-card').waitFor();
  assert(await page.locator('.pokemon-card').count() === 1, 'Поиск: найден ровно один Пикачу');
  await page.locator('.pokemon-card').click();
  await page.waitForURL(/pokemon\/pikachu/);
  await page.getByRole('heading', { name: 'Пикачу', exact: true }).waitFor();
  assert((await page.locator('h1').textContent()) === 'Пикачу', 'Детальная страница Пикачу открывается');
  await page.screenshot({ path: 'detail-desktop.png', fullPage: true });

  await page.goto(`${base}/admin`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: /Типы/ }).click();
  await page.locator('input[name="color"]').waitFor();
  await page.getByRole('tab', { name: /Регионы/ }).click();
  await page.locator('textarea[name="description"]').waitFor();
  await page.getByRole('tab', { name: /Покемоны/ }).click();
  assert(true, 'Редактор: все три вкладки открывают свои формы');
  await page.locator('.record-list button').filter({ hasText: 'Пикачу' }).click();
  const testDescription = `${originalDescription} Проверка редактора.`;
  await page.locator('textarea[name="description"]').fill(testDescription);
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await page.getByText('Изменения сохранены.').waitFor();
  await page.screenshot({ path: 'admin-desktop.png', fullPage: true });
  await page.goto(`${base}/pokemon/pikachu`, { waitUntil: 'networkidle' });
  assert((await page.locator('.detail-description').textContent()) === testDescription, 'Бэкофис → API → MongoDB → SSR: правка видна на сайте');

  const mobile = await browser.newPage({ viewport: { width: 375, height: 812 } });
  mobile.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto(base, { waitUntil: 'networkidle', timeout: 60000 });
  await mobile.locator('.pokemon-card').first().waitFor();
  const hasOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  assert(!hasOverflow, 'Мобильная версия 375 px: нет горизонтального скролла');
  for (const card of await mobile.locator('.pokemon-card').all()) {
    await card.scrollIntoViewIfNeeded();
    await card.locator('img').evaluate((image) => image.complete ? undefined : new Promise((resolve) => {
      image.addEventListener('load', resolve, { once: true });
      image.addEventListener('error', resolve, { once: true });
    }));
  }
  await mobile.evaluate(() => window.scrollTo(0, 0));
  await mobile.screenshot({ path: 'home-mobile.png', fullPage: true });
  await mobile.goto(`${base}/admin`, { waitUntil: 'networkidle' });
  await mobile.locator('.editor-panel').waitFor();
  assert(!(await mobile.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)), 'Редактор на телефоне: нет горизонтального скролла');
  await mobile.screenshot({ path: 'admin-mobile.png', fullPage: true });
  for (const width of [768, 1024]) {
    await mobile.setViewportSize({ width, height: 900 });
    await mobile.goto(base, { waitUntil: 'networkidle' });
    assert(!(await mobile.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)), `Ширина ${width} px: нет горизонтального скролла`);
  }

  const invalidResponse = await fetch(`${base}/api/regions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'X' }) });
  assert(invalidResponse.status === 400, 'Валидация API: некорректная запись получает HTTP 400');

  const suffix = Date.now();
  const region = await api('/regions', { method: 'POST', body: JSON.stringify({ name: 'Тестовый регион', slug: `verify-region-${suffix}`, description: 'Временный регион для автоматической проверки API.' }) });
  testRegionId = region.id;
  await api(`/regions/${testRegionId}`, { method: 'PATCH', body: JSON.stringify({ description: 'Описание региона успешно изменено при проверке.' }) });
  assert(true, 'API регионов: создание и редактирование работают');

  const type = await api('/types', { method: 'POST', body: JSON.stringify({ name: 'Тестовый тип', slug: `verify-type-${suffix}`, color: '#527788', description: 'Временный тип для автоматической проверки API.' }) });
  testTypeId = type.id;
  await api(`/types/${testTypeId}`, { method: 'PATCH', body: JSON.stringify({ description: 'Описание типа успешно изменено при проверке.' }) });
  assert(true, 'API типов: создание и редактирование работают');

  const pokemon = await api('/pokemons', { method: 'POST', body: JSON.stringify({ number: 9999, name: 'Тестовый покемон', slug: `verify-pokemon-${suffix}`, description: 'Временный покемон для автоматической проверки API.', height: 1, weight: 10, imageUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png', regionId: testRegionId, typeIds: [testTypeId] }) });
  testPokemonId = pokemon.id;
  await api(`/pokemons/${testPokemonId}`, { method: 'PATCH', body: JSON.stringify({ description: 'Описание покемона успешно изменено при проверке.' }) });
  assert(true, 'API покемонов: создание и редактирование работают');

  assert(errors.length === 0, `Консоль браузера: 0 ошибок (${errors.length})`);
  assert(badResponses.length === 0, `Локальные HTTP-запросы: 0 ошибок 4xx/5xx (${badResponses.length})`);
  console.log(JSON.stringify({ success: true, checks, errors, badResponses }, null, 2));
} catch (error) {
  console.error(JSON.stringify({ success: false, message: error.message, checks, errors, badResponses }, null, 2));
  process.exitCode = 1;
} finally {
  if (originalDescription) {
    const current = await api('/pokemons/pikachu');
    await api(`/pokemons/${current.id}`, { method: 'PATCH', body: JSON.stringify({ description: originalDescription }) });
  }
  if (testPokemonId) await prisma.pokemon.delete({ where: { id: testPokemonId } }).catch(() => undefined);
  if (testTypeId) await prisma.pokemonType.delete({ where: { id: testTypeId } }).catch(() => undefined);
  if (testRegionId) await prisma.region.delete({ where: { id: testRegionId } }).catch(() => undefined);
  await prisma.$disconnect();
  if (browser) await browser.close();
}
