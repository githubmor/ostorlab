
import DatePickerRaw from 'react-multi-date-picker';
import {  useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import gregorian from 'react-date-object/calendars/gregorian';

import {
  getAstronomySnapshot,
  tehranDateToUTC,
  TEHRAN,
} from './astronomy';

import SkyDiagram from './SkyDiagram';
import RotaryTimePicker from './RotaryTimePicker';

function unwrapCjsDefault<T>(mod: T | { default: T }): T {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (mod as any)?.default ?? mod;
}

const DatePicker = unwrapCjsDefault(DatePickerRaw);

interface MoonObserverProps {
  initialDate?: string;
}

const faNumber = (value: number) =>
  new Intl.NumberFormat('fa-IR').format(value);

const formatTime = (minutes: number) => {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;

  return [hour, minute]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
    .replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
};

const formatDegree = (value: number) =>
  `${faNumber(Math.round(value))}°`;

const getTehranDate = (date: Date) => {
  const localDate = new Date(
    date.getTime() + TEHRAN.utcOffsetMinutes * 60_000,
  );

  return new DateObject({
    year: localDate.getUTCFullYear(),
    month: localDate.getUTCMonth() + 1,
    day: localDate.getUTCDate(),
    calendar: gregorian,
    locale: persian_fa,
  }).convert(persian);
};

const getTehranMinutes = (date: Date) => {
  const localDate = new Date(
    date.getTime() + TEHRAN.utcOffsetMinutes * 60_000,
  );

  return localDate.getUTCHours() * 60 + localDate.getUTCMinutes();
};

const getRouteDate = (date: DateObject) => {
  const jalaliDate = date.convert(persian);

  return [
    jalaliDate.year,
    String(jalaliDate.month.number).padStart(2, '0'),
    String(jalaliDate.day).padStart(2, '0'),
  ].join('-');
};

const createDateFromRoute = (
  routeDate: string | undefined,
  minutes = 12 * 60,
) => {
  if (!routeDate) return new Date();

  const [year, month, day] = routeDate.split('-').map(Number);

  const date = new DateObject({
    year,
    month,
    day,
    calendar: persian,
    locale: persian_fa,
  }).convert(gregorian);

  return tehranDateToUTC(
    date.year,
    date.month.number,
    date.day,
    Math.floor(minutes / 60),
    minutes % 60,
  );
};

const skyStyles = {
  day: {
    background: 'linear-gradient(145deg, #dbeafe, #eff6ff)',
    text: 'text-blue-950',
    muted: 'text-blue-800/70',
    card: 'bg-white/45 border-blue-900/10',
  },
  twilight: {
    background: 'linear-gradient(145deg, #78350f, #334155)',
    text: 'text-white',
    muted: 'text-orange-100/70',
    card: 'bg-white/10 border-white/15',
  },
  night: {
    background: 'linear-gradient(145deg, #0f172a, #1e293b)',
    text: 'text-slate-50',
    muted: 'text-slate-300/70',
    card: 'bg-white/[0.06] border-white/10',
  },
};

const statusText = {
  day: 'روز',
  twilight: 'گرگ‌ومیش',
  night: 'شب',
};

export default function MoonObserver({
  initialDate,
}: MoonObserverProps) {
  const navigate = useNavigate();

  // زمان واحد و پیوسته؛ مستقل از منطقه زمانی سیستم کاربر
  const [currentDateTime, setCurrentDateTime] = useState(
    () => createDateFromRoute(initialDate),
  );

  // هماهنگ‌سازی تاریخ با تغییر پارامتر URL
 

  const selectedDate = useMemo(
    () => getTehranDate(currentDateTime),
    [currentDateTime],
  );

  const minutes = useMemo(
    () => getTehranMinutes(currentDateTime),
    [currentDateTime],
  );

  const snapshot = useMemo(
    () => getAstronomySnapshot(currentDateTime),
    [currentDateTime],
  );

  const style = skyStyles[snapshot.sky];

  const handleDateChange = (value: DateObject | null) => {
    if (!value) return;

    const date = value.convert(gregorian);

    const nextDateTime = tehranDateToUTC(
      date.year,
      date.month.number,
      date.day,
      Math.floor(minutes / 60),
      minutes % 60,
    );

    setCurrentDateTime(nextDateTime);

    navigate(
      `/moon-position/${getRouteDate(getTehranDate(nextDateTime))}`,
      { replace: true },
    );
  };

  const handleTimeDelta = (deltaMinutes: number) => {
    setCurrentDateTime((current) =>
      new Date(current.getTime() + deltaMinutes * 60_000),
    );
  };

  const handleNow = () => {
    const now = new Date();

    setCurrentDateTime(now);

    navigate(
      `/moon-position/${getRouteDate(getTehranDate(now))}`,
      { replace: true },
    );
  };

  return (
    <section
      dir="rtl"
      className={`w-full min-h-[calc(100vh-2rem)] rounded-3xl border border-white/10 p-3 transition-colors duration-500 sm:p-5 ${style.text}`}
      style={{ background: style.background }}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">

        {/* Settings sidebar */}
        <aside className={`order-2 flex flex-col gap-5 rounded-2xl border p-4 lg:order-1 ${style.card}`}>
          <header>
            <Link
              to="/"
              className={`mb-4 inline-flex items-center gap-2 text-xs font-semibold transition hover:opacity-70 ${style.muted}`}
            >
              <span>→</span>
              بازگشت به تقویم
            </Link>

            <span className={`block text-[10px] font-semibold tracking-[2px] ${style.muted}`}>
              ASTRONOMY / OBSERVER
            </span>

            <h1 className="mt-2 text-xl font-extrabold">
              موقعیت ماه در آسمان
            </h1>

            <p className={`mt-2 text-xs leading-6 ${style.muted}`}>
              تنظیم تاریخ و زمان رصد در آسمان تهران
            </p>
          </header>

          <div className="border-t border-current/10" />

          {/* Date */}
          <div>
            <label className="mb-3 block text-sm font-bold">
              تاریخ رصد
            </label>

            <DatePicker
              value={selectedDate}
              onChange={handleDateChange}
              calendar={persian}
              locale={persian_fa}
              calendarPosition="bottom-right"
              format="YYYY/MM/DD"
              inputClass="!h-11 !w-full !rounded-xl !border !border-current/15 !bg-white/10 !px-3 !text-center !font-sans !text-current !outline-none"
              containerClassName="w-full"
            />
          </div>

          {/* Now button */}
          <button
            type="button"
            onClick={handleNow}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 text-sm font-bold text-slate-950 transition hover:bg-amber-300 active:scale-[.98]"
          >
            <span>◷</span>
            اکنون
          </button>

          <div className="border-t border-current/10" />

          {/* Time */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-bold">
                ساعت رصد
              </label>

              <span className={`text-2xl font-extrabold tabular-nums ${style.text}`}>
                {formatTime(minutes)}
              </span>
            </div>

            <RotaryTimePicker
              minutes={minutes}
              onChangeDelta={handleTimeDelta}
            />

            <div className={`mt-2 rounded-lg bg-black/5 px-3 py-2 text-center text-[11px] ${style.muted}`}>
              {selectedDate.format('dddd، YYYY/MM/DD')}
            </div>
          </div>

          <div className="mt-auto border-t border-current/10 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className={style.muted}>وضعیت آسمان</span>
              <strong>{statusText[snapshot.sky]}</strong>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs">
              <span className={style.muted}>موقعیت</span>
              <strong>تهران، ایران</strong>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
          <div className={`flex items-center justify-between gap-3 rounded-2xl border p-4 ${style.card}`}>
            <div>
              <h2 className="text-base font-bold">
                نمای آسمان
              </h2>

              <p className={`mt-1 text-xs ${style.muted}`}>
                {selectedDate.format('dddd، YYYY/MM/DD')} · ساعت {formatTime(minutes)}
              </p>
            </div>

            <span className="shrink-0 rounded-full bg-black/10 px-4 py-2 text-xs font-bold">
              {statusText[snapshot.sky]}
            </span>
          </div>

          {/* Sky diagram */}
          <div className={`flex min-h-80 flex-1 flex-col justify-center overflow-hidden rounded-2xl border p-2 sm:p-4 ${style.card}`}>
            <SkyDiagram snapshot={snapshot} />

            <div className={`flex flex-wrap justify-center gap-x-6 gap-y-3 pt-3 text-[11px] ${style.muted}`}>
              <span className="flex items-center gap-2">
                <i className="size-2.5 rounded-full bg-amber-100" />
                ماه
              </span>

              <span className="flex items-center gap-2">
                <i className="size-2.5 rounded-full bg-amber-400" />
                خورشید
              </span>

              <span className="flex items-center gap-2">
                <i className="h-0.5 w-5 border-t border-dashed border-current" />
                مسیر فرضی حرکت
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <article className={`flex items-center gap-3 rounded-2xl border p-4 ${style.card}`}>
              <span className="text-3xl text-amber-200">☾</span>

              <div className="min-w-0">
                <span className={`text-[11px] ${style.muted}`}>
                  موقعیت ماه
                </span>

                <strong className="my-1 block text-sm">
                  {snapshot.moon.isAboveHorizon ? 'بالای افق' : 'زیر افق'}
                </strong>

                <small className={`block text-[10px] leading-5 ${style.muted}`}>
                  آزیموت {formatDegree(snapshot.moon.azimuth)}
                  {' · '}
                  ارتفاع {formatDegree(snapshot.moon.altitude)}
                </small>
              </div>
            </article>

            <article className={`flex items-center gap-3 rounded-2xl border p-4 ${style.card}`}>
              <span className="text-3xl text-amber-200">◐</span>

              <div className="min-w-0">
                <span className={`text-[11px] ${style.muted}`}>
                  روشنایی ماه
                </span>

                <strong className="my-1 block text-sm">
                  {faNumber(Math.round(snapshot.moonIllumination * 100))}٪
                </strong>

                <small className={`block text-[10px] ${style.muted}`}>
                  فاز {formatDegree(snapshot.moonPhase)}
                </small>
              </div>
            </article>

            <article className={`flex items-center gap-3 rounded-2xl border p-4 ${style.card}`}>
              <span className="text-3xl text-amber-400">☀</span>

              <div className="min-w-0">
                <span className={`text-[11px] ${style.muted}`}>
                  موقعیت خورشید
                </span>

                <strong className="my-1 block text-sm">
                  {snapshot.sun.isAboveHorizon ? 'بالای افق' : 'زیر افق'}
                </strong>

                <small className={`block text-[10px] leading-5 ${style.muted}`}>
                  آزیموت {formatDegree(snapshot.sun.azimuth)}
                  {' · '}
                  ارتفاع {formatDegree(snapshot.sun.altitude)}
                </small>
              </div>
            </article>
          </div>
        </main>
      </div>
    </section>
  );
}
