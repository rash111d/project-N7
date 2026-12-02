import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DataGate from '../components/Loader.jsx';
import Flag from '../components/Flag.jsx';
import { useCountries } from '../context/CountriesContext.jsx';
import { getSummary } from '../api/data.js';
import { countryName } from '../lib/borders.js';

function Summary({ title }) {
  const [state, setState] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, data: null, error: null });
    getSummary(title)
      .then((data) => !cancelled && setState({ loading: false, data, error: null }))
      .catch((err) => !cancelled && setState({ loading: false, data: null, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [title]);

  if (state.loading) return <p className="note">Загружаем справку из Википедии…</p>;
  if (state.error) return <p className="note error">Справка недоступна: {state.error}</p>;

  const d = state.data;
  if (d.status === 'notfound') return <p className="note">В Википедии нет статьи «{title}».</p>;
  if (d.status === 'disambiguation') {
    return (
      <p className="note">
        «{title}» — страница неоднозначности в Википедии.{' '}
        {d.url && <a href={d.url} target="_blank" rel="noreferrer">Открыть</a>}
      </p>
    );
  }
  return (
    <div className="card">
      {d.thumbnail && <img className="thumb" src={d.thumbnail} alt="" />}
      <p>{d.extract}</p>
      {d.url && <a href={d.url} target="_blank" rel="noreferrer">Статья в Википедии</a>}
    </div>
  );
}

function CountryView() {
  const { code } = useParams();
  const { byCode, graph } = useCountries();
  const country = byCode.get(String(code).toUpperCase());

  if (!country) {
    return (
      <section>
        <h1>Страна не найдена</h1>
        <p className="note error">Кода «{code}» нет в наборе данных.</p>
        <Link to="/">На главную</Link>
      </section>
    );
  }

  const neighbors = graph.get(country.cca3) || [];
  const capitals = (country.capital || []).join(', ');

  return (
    <section>
      <h1>
        <Flag country={country} size={48} /> {countryName(country)}
      </h1>
      <ul>
        <li>Столица: {capitals || '—'}</li>
        <li>Часть света: {country.region || '—'}</li>
        <li>Площадь: {country.area != null ? `${Number(country.area).toLocaleString('ru')} км²` : '—'}</li>
        <li>Выход к морю: {country.landlocked ? 'нет' : 'есть'}</li>
        <li>
          Соседи:{' '}
          {neighbors.length === 0
            ? 'нет сухопутных границ'
            : neighbors.map((n, i) => (
                <span key={n}>
                  {i > 0 && ', '}
                  <Link to={`/country/${n}`}>{countryName(byCode.get(n))}</Link>
                </span>
              ))}
        </li>
      </ul>
      <Summary title={countryName(country)} />
    </section>
  );
}

export default function Country() {
  return (
    <DataGate>
      <CountryView />
    </DataGate>
  );
}
