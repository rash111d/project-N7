import { useCountries } from '../context/CountriesContext.jsx';

// Показывает состояния загрузки/ошибки, а когда данные готовы — детей.
export default function DataGate({ children }) {
  const { status, error, retry } = useCountries();
  if (status === 'loading') return <p className="note">Загружаем страны…</p>;
  if (status === 'error') {
    return (
      <div className="note error">
        <p>Не получилось загрузить данные: {error}</p>
        <button onClick={retry}>Повторить</button>
      </div>
    );
  }
  return children;
}
