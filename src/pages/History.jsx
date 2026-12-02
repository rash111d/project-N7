import { Link } from 'react-router-dom';
import { useCountries } from '../context/CountriesContext.jsx';
import { countryName } from '../lib/borders.js';
import { getBest, getHistory } from '../lib/storage.js';

const STATUS = { won: 'дошёл', gaveup: 'сдался' };

export default function History() {
  const { byCode } = useCountries();
  const history = getHistory();
  const best = getBest();
  const name = (code) => countryName(byCode.get(code)) || code;
  const line = (g) => `${name(g.from)} → ${name(g.to)}: ${g.steps} из ${g.optimal}, ${g.score} очков`;

  return (
    <section>
      <h1>История</h1>
      {best && (
        <p className="card">
          Лучший результат: <strong>{best.score}</strong> — {line(best)}
        </p>
      )}
      {history.length === 0 ? (
        <p className="note">Пока нет сыгранных игр. <Link to="/">Начать</Link></p>
      ) : (
        <ol className="history">
          {history.map((g) => (
            <li key={g.id}>
              <span>{new Date(g.date).toLocaleString('ru')}</span>
              <br />
              {line(g)} ({STATUS[g.status] || g.status}, подсказок: {g.hints})
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
