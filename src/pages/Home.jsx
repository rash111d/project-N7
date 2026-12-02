import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataGate from '../components/Loader.jsx';
import CountryPicker from '../components/CountryPicker.jsx';
import { useCountries } from '../context/CountriesContext.jsx';
import { countryName } from '../lib/borders.js';
import { dailyTarget, todayISO } from '../lib/extras.js';
import { getSavedGame } from '../lib/storage.js';
import { variantInfo } from '../lib/variant.js';
import { VARIANT_NUMBER } from '../config.js';

const REGIONS = [
  ['', 'Весь мир'],
  ['Africa', 'Африка'],
  ['Americas', 'Америка'],
  ['Asia', 'Азия'],
  ['Europe', 'Европа'],
  ['Oceania', 'Океания'],
  ['Antarctic', 'Антарктика'],
];

const info = variantInfo(VARIANT_NUMBER);

function NewGame() {
  const { countries, byCode, graph } = useCountries();
  const navigate = useNavigate();
  const [from, setFrom] = useState(byCode.has(info.start) ? info.start : '');
  const [to, setTo] = useState('');
  const [region, setRegion] = useState('');
  const saved = getSavedGame();

  const filtered = useMemo(
    () => (region ? countries.filter((c) => c.region === region || c.cca3 === from || c.cca3 === to) : countries),
    [countries, region, from, to],
  );

  const today = todayISO();
  const daily = useMemo(() => dailyTarget(graph, info.start, today), [graph, today]);

  const play = (a, b) => navigate(`/play?from=${a}&to=${b}&n=${Date.now()}`);

  return (
    <section>
      <h1>Новая игра</h1>
      <p>Дойдите из одной страны в другую, переходя каждый ход в соседнюю по суше.</p>

      {saved && (
        <p className="card">
          Есть незавершённая игра: {saved.from} → {saved.to}.{' '}
          <button onClick={() => navigate('/play')}>Продолжить</button>
        </p>
      )}

      {info.task === 'region' && (
        <label className="row">
          Часть света:{' '}
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            {REGIONS.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      )}

      <div className="pickers">
        <CountryPicker label="Откуда" value={from} onChange={setFrom} countries={filtered} />
        <CountryPicker label="Куда" value={to} onChange={setTo} countries={filtered} />
      </div>

      {from && to && from === to && <p className="note error">Выберите две разные страны.</p>}
      <button disabled={!from || !to || from === to} onClick={() => play(from, to)}>
        Начать игру
      </button>

      <h2>Задание дня</h2>
      {daily ? (
        <button onClick={() => play(info.start, daily)}>
          {countryName(byCode.get(info.start))} → {countryName(byCode.get(daily))}
        </button>
      ) : (
        <p className="note">Для стартовой страны задание дня недоступно.</p>
      )}
    </section>
  );
}

export default function Home() {
  return (
    <DataGate>
      <NewGame />
    </DataGate>
  );
}
