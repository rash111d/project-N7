import { useMemo, useState } from 'react';
import { countryName } from '../lib/borders.js';

// Поле поиска + выпадающий список. Выбранная страна всегда остаётся в списке.
export default function CountryPicker({ label, value, onChange, countries }) {
  const [query, setQuery] = useState('');

  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = countries
      .filter((c) => {
        if (c.cca3 === value) return true;
        if (!q) return true;
        return (
          countryName(c).toLowerCase().includes(q) ||
          (c.name && c.name.common.toLowerCase().includes(q)) ||
          c.cca3.toLowerCase() === q
        );
      })
      .map((c) => ({ code: c.cca3, name: countryName(c) }));
    items.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    return items;
  }, [countries, query, value]);

  return (
    <div className="picker">
      <label>
        {label}
        <input
          type="search"
          placeholder="Поиск по названию…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        <option value="" disabled>
          — выберите страну —
        </option>
        {options.map((o) => (
          <option key={o.code} value={o.code}>
            {o.name} ({o.code})
          </option>
        ))}
      </select>
    </div>
  );
}
