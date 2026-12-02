// Задача варианта: страница «Рядом» — ползунок 1–6 и страны в пределах N границ.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DataGate from '../components/Loader.jsx';
import Flag from '../components/Flag.jsx';
import { useCountries } from '../context/CountriesContext.jsx';
import { countryName, withinCrossings } from '../lib/borders.js';
import { distancesFrom } from '../lib/extras.js';
import { variantInfo } from '../lib/variant.js';
import { VARIANT_NUMBER } from '../config.js';

const { start } = variantInfo(VARIANT_NUMBER);

function NearbyView() {
  const { graph, byCode } = useCountries();
  const [k, setK] = useState(1);
  const list = useMemo(() => withinCrossings(graph, start, k), [graph, k]);
  const dist = useMemo(() => distancesFrom(graph, start), [graph]);

  return (
    <section>
      <h1>Рядом с {countryName(byCode.get(start))}</h1>
      <label className="row">
        В пределах границ: <strong>{k}</strong>{' '}
        <input type="range" min="1" max="6" value={k} onChange={(e) => setK(Number(e.target.value))} />
      </label>
      <p>Найдено стран: {list.length}</p>
      <ul className="grid">
        {list.map((code) => (
          <li key={code}>
            <Flag country={byCode.get(code)} size={24} />{' '}
            <Link to={`/country/${code}`}>{countryName(byCode.get(code))}</Link> — {dist.get(code)}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Nearby() {
  return (
    <DataGate>
      <NearbyView />
    </DataGate>
  );
}
