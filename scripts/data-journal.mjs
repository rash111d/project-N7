// Журнал данных (правило 2). Запуск:  npm run journal
// Ищет на НАСТОЯЩИХ данных: (а) несимметричные границы, (б) страны с не одной столицей,
// (в) страны маршрута «задания дня», для которых Википедия вернула другое название или неоднозначность.
// Для проверки без сети: node scripts/data-journal.mjs --file путь/к/countries.json --skip-wiki
import { readFileSync } from 'node:fs';
import { buildGraph, countryName, shortestPath } from '../src/lib/borders.js';
import { dailyTarget, todayISO } from '../src/lib/extras.js';
import { variantInfo } from '../src/lib/variant.js';
import { VARIANT_NUMBER } from '../src/config.js';

const URL_COUNTRIES = 'https://cdn.jsdelivr.net/npm/world-countries@5.1.0/countries.json';
const args = process.argv.slice(2);
const fileIdx = args.indexOf('--file');
const skipWiki = args.includes('--skip-wiki');

const countries =
  fileIdx >= 0
    ? JSON.parse(readFileSync(args[fileIdx + 1], 'utf8'))
    : await (await fetch(URL_COUNTRIES)).json();

const byCode = new Map(countries.map((c) => [c.cca3, c]));
const name = (code) => `${countryName(byCode.get(code))} (${code})`;

// (а) несимметричные границы: у A сосед B записан, а у B соседа A нет
console.log('## (а) Несимметричные границы\n');
const asym = [];
for (const a of countries) {
  for (const b of a.borders || []) {
    const other = byCode.get(b);
    if (other && !(other.borders || []).includes(a.cca3)) asym.push(`${a.cca3} → ${b}`);
  }
}
console.log(asym.length ? asym.map((x) => `- ${x}: обратной записи нет`).join('\n') : 'Не найдено.');

// (б) не одна столица
console.log('\n## (б) Страны, у которых в capital не одна столица\n');
const caps = countries.filter((c) => !Array.isArray(c.capital) || c.capital.length !== 1);
console.log(
  caps.length
    ? caps
        .map((c) => `- ${c.cca3} ${countryName(c)}: ${JSON.stringify(c.capital)}`)
        .join('\n')
    : 'Не найдено.',
);

// (в) страны маршрута «задания дня» и Википедия
console.log('\n## (в) Задание дня и Википедия\n');
const { start } = variantInfo(VARIANT_NUMBER);
const graph = buildGraph(countries);
const today = todayISO();
const target = dailyTarget(graph, start, today);
const path = target ? shortestPath(graph, start, target) : null;
console.log(`Дата: ${today}. Вариант ${VARIANT_NUMBER}, старт ${start}, цель ${target}.`);
console.log(`Маршрут: ${path ? path.map(name).join(' → ') : '—'}\n`);

if (skipWiki || !path) {
  console.log('(Википедия пропущена)');
} else {
  for (const code of path) {
    const title = countryName(byCode.get(code));
    const url = `https://ru.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    try {
      const res = await fetch(url, { headers: { 'Api-User-Agent': 'borders-mp7-student-project' } });
      if (res.status === 404) {
        console.log(`- ${code}: запрос «${title}» → 404, статьи нет`);
        continue;
      }
      const data = await res.json();
      const issues = [];
      if (data.type === 'disambiguation') issues.push('страница неоднозначности');
      if (data.title !== title) issues.push(`название статьи «${data.title}» ≠ запрошенного «${title}»`);
      console.log(`- ${code}: ${issues.length ? issues.join('; ') : 'ок'}`);
    } catch (e) {
      console.log(`- ${code}: ошибка запроса (${e.message})`);
    }
  }
  console.log(
    '\nЕсли везде «ок» — так и напишите в README и опишите, как проверяли (этот скрипт + дата запуска).',
  );
}
