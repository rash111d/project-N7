// Задача варианта: «Самая далёкая страна» от стартовой по числу границ.
import { Link } from 'react-router-dom';
import DataGate from '../components/Loader.jsx';
import Flag from '../components/Flag.jsx';
import { useCountries } from '../context/CountriesContext.jsx';
import { countryName, shortestPath } from '../lib/borders.js';
import { farthestCountry } from '../lib/extras.js';
import { variantInfo } from '../lib/variant.js';
import { VARIANT_NUMBER } from '../config.js';

const { start } = variantInfo(VARIANT_NUMBER);

function FarthestView() {
  const { graph, byCode } = useCountries();
  const far = farthestCountry(graph, start);
  const name = (code) => countryName(byCode.get(code)) || code;

  if (!far) {
    return (
      <section>
        <h1>Самая далёкая страна</h1>
        <p className="note">У страны {name(start)} нет сухопутных соседей.</p>
      </section>
    );
  }

  const path = shortestPath(graph, start, far.code);
  return (
    <section>
      <h1>Самая далёкая страна от {name(start)}</h1>
      <p className="card">
        <Flag country={byCode.get(far.code)} size={40} />{' '}
        <Link to={`/country/${far.code}`}>{name(far.code)}</Link> — {far.crossings} границ(ы)
      </p>
      <p>Маршрут: {path.map(name).join(' → ')}</p>
      <Link className="button" to={`/play?from=${start}&to=${far.code}&n=${Date.now()}`}>
        Пройти этот маршрут
      </Link>
    </section>
  );
}

export default function Farthest() {
  return (
    <DataGate>
      <FarthestView />
    </DataGate>
  );
}
