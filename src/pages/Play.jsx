import { useEffect, useReducer, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import DataGate from '../components/Loader.jsx';
import Flag from '../components/Flag.jsx';
import { useCountries } from '../context/CountriesContext.jsx';
import {
  countryName, crossings, gameReducer, initialGame, scoreGame, shortestPath,
} from '../lib/borders.js';
import { shareText, warmCold } from '../lib/extras.js';
import { addHistory, clearSavedGame, getSavedGame, saveGame } from '../lib/storage.js';
import { variantInfo } from '../lib/variant.js';
import { VARIANT_NUMBER } from '../config.js';

const { task } = variantInfo(VARIANT_NUMBER);

function PlayGame({ initial }) {
  const { graph, byCode } = useCountries();
  const navigate = useNavigate();
  const [state, dispatch] = useReducer((s, a) => gameReducer(s, a, graph), initial);
  const [hint, setHint] = useState(null); // { at, code }
  const [copied, setCopied] = useState('');
  const recorded = useRef(false);

  const name = (code) => countryName(byCode.get(code)) || code;
  const current = state.path[state.path.length - 1];
  const steps = state.path.length - 1;
  const optimalPath = shortestPath(graph, state.from, state.to);
  const optimal = optimalPath.length - 1;
  const finished = state.status === 'won';
  const over = state.status === 'won' || state.status === 'gaveup';
  const score = scoreGame({ finished, steps, optimal, hints: state.hints });

  // сохранение для продолжения и запись результата в историю
  useEffect(() => {
    if (state.status === 'playing') {
      saveGame(state);
    } else if (over && !recorded.current) {
      recorded.current = true;
      clearSavedGame();
      addHistory({
        id: Date.now(),
        date: new Date().toISOString(),
        from: state.from,
        to: state.to,
        status: state.status,
        steps,
        optimal,
        hints: state.hints,
        score,
        path: state.path,
      });
    }
  }, [state, over, steps, optimal, score]);

  const askHint = () => {
    const next = shortestPath(graph, current, state.to)[1];
    dispatch({ type: 'HINT' });
    setHint({ at: state.path.length, code: next });
  };

  const share = () => {
    const text = shareText({ from: state.from, to: state.to, steps, optimal, score });
    const done = () => setCopied('Скопировано: ' + text);
    const fail = () => setCopied('Не удалось скопировать. Текст: ' + text);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else {
      fail();
    }
  };

  let temperature = null;
  if (task === 'warmcold' && state.path.length > 1 && state.status === 'playing') {
    const before = crossings(graph, state.path[state.path.length - 2], state.to);
    const after = crossings(graph, current, state.to);
    temperature = warmCold(before, after);
  }

  return (
    <section>
      <h1>
        <Flag country={byCode.get(state.from)} size={32} /> {name(state.from)} →{' '}
        <Flag country={byCode.get(state.to)} size={32} /> {name(state.to)}
      </h1>
      <p>
        Ходов: <strong>{steps}</strong> · подсказок: <strong>{state.hints}</strong>
      </p>

      <p>
        Путь:{' '}
        {state.path.map((code, i) => (
          <span key={i}>
            {i > 0 && ' → '}
            <Link to={`/country/${code}`}>{name(code)}</Link>
          </span>
        ))}
      </p>

      {!over && (
        <>
          <h2>
            Сейчас: <Flag country={byCode.get(current)} size={32} /> {name(current)}
          </h2>

          {temperature && (
            <p className={`note temp-${temperature}`}>
              {temperature === 'warm' && 'Тепло: до цели стало меньше границ.'}
              {temperature === 'cold' && 'Холодно: до цели стало больше границ.'}
              {temperature === 'same' && 'Без изменений: число границ до цели то же.'}
            </p>
          )}

          <p>В какую соседнюю страну перейти?</p>
          <div className="neighbors">
            {(graph.get(current) || []).map((code) => (
              <button key={code} onClick={() => dispatch({ type: 'MOVE', to: code })}>
                <Flag country={byCode.get(code)} size={24} /> {name(code)}
              </button>
            ))}
          </div>

          <div className="actions">
            <button onClick={() => dispatch({ type: 'UNDO' })} disabled={state.path.length <= 1}>
              Отменить ход
            </button>
            <button onClick={askHint}>Подсказка (−100)</button>
            <button onClick={() => dispatch({ type: 'GIVE_UP' })}>Сдаться</button>
          </div>
          {hint && hint.at === state.path.length && (
            <p className="note">Следующая страна на кратчайшем пути: <strong>{name(hint.code)}</strong></p>
          )}
        </>
      )}

      {over && (
        <div className="card">
          <h2>{finished ? 'Вы дошли!' : 'Вы сдались'}</h2>
          <p>
            Очки: <strong>{score}</strong>. Ваш путь: {steps} границ, кратчайший: {optimal}.
          </p>
          <p>Ваш путь: {state.path.map(name).join(' → ')}</p>
          <p>Кратчайший: {optimalPath.map(name).join(' → ')}</p>
          <div className="actions">
            {finished && <button onClick={share}>Поделиться результатом</button>}
            <button onClick={() => navigate(`/play?from=${state.from}&to=${state.to}&n=${Date.now()}`)}>
              Сыграть эту пару ещё раз
            </button>
            <Link to="/" className="button">Новая игра</Link>
          </div>
          {copied && <p className="note">{copied}</p>}
        </div>
      )}
    </section>
  );
}

function PlayLoader() {
  const { graph } = useCountries();
  const [params] = useSearchParams();
  const from = (params.get('from') || '').toUpperCase();
  const to = (params.get('to') || '').toUpperCase();

  let initial = null;
  if (from && to) {
    initial = gameReducer(initialGame, { type: 'START', from, to }, graph);
  } else {
    const saved = getSavedGame();
    if (saved && graph.has(saved.from) && graph.has(saved.to)) initial = saved;
  }

  if (!initial || initial.status !== 'playing') {
    return (
      <section>
        <h1>Игра</h1>
        <p className="note error">
          {from && to ? 'Не получилось начать: проверьте, что страны разные и существуют.' : 'Нет начатой игры.'}
        </p>
        <Link to="/" className="button">Выбрать страны</Link>
      </section>
    );
  }

  // До начала игры сообщаем, что по суше не добраться
  if (!shortestPath(graph, initial.from, initial.to)) {
    return (
      <section>
        <h1>По суше не добраться</h1>
        <p className="note error">
          Из {initial.from} в {initial.to} нет сухопутного маршрута: одна из стран — остров или они на разных материках.
        </p>
        <Link to="/" className="button">Выбрать другую пару</Link>
      </section>
    );
  }

  // key заставляет React создать новую игру при смене пары / кнопке «ещё раз»
  return <PlayGame key={`${from}-${to}-${params.get('n') || 'saved'}`} initial={initial} />;
}

export default function Play() {
  return (
    <DataGate>
      <PlayLoader />
    </DataGate>
  );
}
