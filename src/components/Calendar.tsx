
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiCalendar } from 'react-icons/fi';

import { getMoonPhase } from '../utils/moon';
import {
  getMonthDays,
  getTehranToday,
  persianMonths,
  weekDays,
} from '../utils/calendar';

import AppFooter from './AppFooter';

const today = getTehranToday();

const faNumber = (value: number) =>
  value.toLocaleString('fa');

export default function Calendar() {
  const navigate = useNavigate();

  const [year, setYear] = useState(today.jy);
  const [month, setMonth] = useState(today.jm);

  const days = getMonthDays(year, month);
  const firstDay = days[0]?.weekday ?? 0;

  const goToPreviousMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((value) => value - 1);
    } else {
      setMonth((value) => value - 1);
    }
  };

  const goToNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((value) => value + 1);
    } else {
      setMonth((value) => value + 1);
    }
  };

  const openMoonPosition = (day: number) => {
    const date = [
      year,
      String(month).padStart(2, '0'),
      String(day).padStart(2, '0'),
    ].join('-');

    navigate(`/moon-position/${date}`);
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 text-center">
          <div className="mb-3 flex justify-center">
            <div className="rounded-2xl bg-indigo-500/10 p-4 text-indigo-400">
              <FiCalendar size={32} />
            </div>
          </div>

          <h1 className="text-3xl font-bold">
            تقویم فازهای ماه
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            وضعیت ماه و فازها در تقویم شمسی
          </p>

          <p className="mt-2 text-xs text-indigo-400/80">
            برای مشاهده موقعیت ماه در آسمان، روی یک روز دابل‌کلیک کنید.
          </p>
        </header>

        <section className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
          {/* Calendar header */}
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
            <button
              onClick={goToPreviousMonth}
              className="flex items-center gap-2 rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              aria-label="ماه قبل"
            >
              <FiChevronRight size={22} />
              <span>ماه قبل</span>
            </button>

            <div className="flex items-center gap-4 text-center">
              <p className="text-xl text-slate-400">
                {faNumber(year)}
              </p>

              <h2 className="text-xl font-bold">
                {persianMonths[month - 1]}
              </h2>
            </div>

            <button
              onClick={goToNextMonth}
              className="flex items-center gap-2 rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              aria-label="ماه بعد"
            >
              <span>ماه بعد</span>
              <FiChevronLeft size={22} />
            </button>
          </div>

          {/* Weekdays */}
          <div className="grid grid-cols-7 border-b border-slate-800 bg-slate-950/50">
            {weekDays.map((day) => (
              <div
                key={day}
                className="py-4 text-center text-xs font-semibold text-slate-400 sm:text-sm"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7">
            {Array.from({ length: firstDay }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className="min-h-24 border-b border-l border-slate-800/70 sm:min-h-28"
              />
            ))}

            {days.map((day) => {
              const moon = getMoonPhase(day.gy, day.gm, day.gd);

              const isToday =
                day.day === today.jd &&
                month === today.jm &&
                year === today.jy;

              return (
                <button
                  key={day.day}
                  type="button"
                  title={`${moon.name} - دابل‌کلیک برای مشاهده موقعیت ماه`}
                  aria-label={`${faNumber(day.day)} - ${moon.name}`}
                  onDoubleClick={() => openMoonPosition(day.day)}
                  className={`flex min-h-24 w-full cursor-pointer select-none flex-col items-center justify-center gap-2 border-b border-l border-slate-800/70 p-2 transition sm:min-h-28 ${
                    isToday
                      ? 'bg-indigo-500/10'
                      : 'hover:bg-slate-800/70'
                  }`}
                >
                  <span
                    className={`text-sm font-semibold sm:text-base ${
                      isToday
                        ? 'flex size-8 items-center justify-center rounded-full bg-indigo-500 text-white'
                        : 'text-slate-200'
                    }`}
                  >
                    {faNumber(day.day)}
                  </span>

                  <span className="text-2xl" aria-label={moon.name}>
                    {moon.icon}
                  </span>

                  <span className="hidden text-[10px] text-slate-500 sm:block">
                    {moon.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-slate-800 px-5 py-4">
            <button
              onClick={() => {
                setYear(today.jy);
                setMonth(today.jm);
              }}
              className="text-sm text-indigo-400 transition hover:text-indigo-300"
            >
              امروز
            </button>

            <span className="text-xs text-slate-500">
              محاسبات بر اساس ساعت تهران
            </span>
          </div>
        </section>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-3">
          {[
            { icon: '🌑', name: 'ماه نو' },
            { icon: '🌓', name: 'تربیع اول' },
            { icon: '🌕', name: 'ماه کامل' },
            { icon: '🌗', name: 'تربیع آخر' },
          ].map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2 text-xs text-slate-400"
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </div>
          ))}
        </div>
      </div>

      <AppFooter />
    </main>
  );
}
