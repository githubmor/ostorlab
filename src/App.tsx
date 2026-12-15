
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { isValidJalaaliDate } from 'jalaali-js';

import Calendar from './components/Calendar';
import MoonObserver from './components/moon-observer/MoonObserver';
import EclipsesPage from './components/EclipsesPage';

function MoonPositionRoute() {
  const { date } = useParams<{ date: string }>();

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return <Navigate to="/" replace />;
  }

  const [year, month, day] = date.split('-').map(Number);

  if (!isValidJalaaliDate(year, month, day)) {
    return <Navigate to="/" replace />;
  }

  return <MoonObserver initialDate={date} />;
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Routes>
        <Route path="/" element={<Calendar />} />
        <Route
          path="/moon-position/:date"
          element={<MoonPositionRoute />}
        />
        <Route path="/moon-position" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/eclipses" element={<EclipsesPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
