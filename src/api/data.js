// Загрузка данных и справки. Всё кешируется на уровне модуля: набор стран качается 1 раз за сессию,
// справка по каждой стране — 1 раз (повторное открытие страницы = 0 запросов к Википедии).

export const COUNTRIES_URL = 'https://cdn.jsdelivr.net/npm/world-countries@5.1.0/countries.json';

let countriesPromise = null;

export function loadCountries() {
  if (!countriesPromise) {
    countriesPromise = fetch(COUNTRIES_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Не удалось загрузить страны: HTTP ${res.status}`);
        return res.json();
      })
      .catch((err) => {
        countriesPromise = null; // позволяем повторить попытку после ошибки
        throw err;
      });
  }
  return countriesPromise;
}

const summaryCache = new Map(); // title -> Promise<результат>

// Результат: { status: 'ok' | 'notfound' | 'disambiguation', title, extract, thumbnail, url }
export function getSummary(title) {
  if (summaryCache.has(title)) return summaryCache.get(title);

  const url = `https://ru.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const promise = fetch(url)
    .then(async (res) => {
      if (res.status === 404) return { status: 'notfound', title };
      if (!res.ok) throw new Error(`Википедия: HTTP ${res.status}`);
      const data = await res.json();
      const link = data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page;
      if (data.type === 'disambiguation') {
        return { status: 'disambiguation', title: data.title || title, url: link };
      }
      return {
        status: 'ok',
        title: data.title || title,
        extract: data.extract || '',
        thumbnail: data.thumbnail ? data.thumbnail.source : null,
        url: link,
      };
    })
    .catch((err) => {
      summaryCache.delete(title); // сетевую ошибку не кешируем — можно повторить
      throw err;
    });

  summaryCache.set(title, promise);
  return promise;
}
