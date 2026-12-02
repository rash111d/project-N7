import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section>
      <h1>404 — страница не найдена</h1>
      <p><Link to="/">Вернуться к игре</Link></p>
    </section>
  );
}
