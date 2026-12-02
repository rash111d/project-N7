import { NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Play from './pages/Play.jsx';
import History from './pages/History.jsx';
import Country from './pages/Country.jsx';
import Nearby from './pages/Nearby.jsx';
import Farthest from './pages/Farthest.jsx';
import NotFound from './pages/NotFound.jsx';
import { variantInfo } from './lib/variant.js';
import { VARIANT_NUMBER } from './config.js';

const { task } = variantInfo(VARIANT_NUMBER);

export default function App() {
  return (
    <div className="app">
      <header className="top">
        <strong className="brand">Через границы</strong>
        <nav>
          <NavLink to="/" end>Новая игра</NavLink>
          <NavLink to="/history">История</NavLink>
          {task === 'nearby' && <NavLink to="/nearby">Рядом</NavLink>}
          {task === 'farthest' && <NavLink to="/farthest">Самая далёкая</NavLink>}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={<Play />} />
          <Route path="/history" element={<History />} />
          <Route path="/country/:code" element={<Country />} />
          {task === 'nearby' && <Route path="/nearby" element={<Nearby />} />}
          {task === 'farthest' && <Route path="/farthest" element={<Farthest />} />}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}
