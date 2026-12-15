import * as Astronomy from 'astronomy-engine';
import { useMemo, useState } from 'react';

type EclipseType = 'solar' | 'lunar';
type Period = 'future' | 'past';

type EclipseItem = {
  id: string;
  type: EclipseType;
  kind: string;
  peak: Date;
  start?: Date;
  end?: Date;
  totalStart?: Date;
  total_end?: Date;
  obscuration?: number;
  duration?: number;
  visible: boolean;
  altitude?: number;
  visibilityNote?: string;
};

const TEHRAN = new Astronomy.Observer(35.6892, 51.389, 0);

const TIME_ZONE = 'Asia/Tehran';

const PAGE_SIZES = [5, 10, 20];

const RANGE_OPTIONS = [
  { value: 1, label: '۱ سال' },
  { value: 3, label: '۳ سال' },
  { value: 5, label: '۵ سال' },
  { value: 10, label: '۱۰ سال' },
  { value: 20, label: '۲۰ سال' },
  { value: 50, label: '۵۰ سال' }
];

const persianNumber = (value: number) => new Intl.NumberFormat('fa-IR').format(value);

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('fa-IR', {
    calendar: 'persian',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: TIME_ZONE
  }).format(date);
}

function formatTime(date?: Date) {
  if (!date) return '—';

  return new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: TIME_ZONE
  }).format(date);
}

function getJalaliPath(date: Date) {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: TIME_ZONE
  }).formatToParts(date);

  const get = (type: string) => parts.find((item) => item.type === type)?.value ?? '';

  return `${get('year')}-${get('month')}-${get('day')}`;
}

function getSolarKind(kind: Astronomy.EclipseKind) {
  switch (kind) {
    case Astronomy.EclipseKind.Total:
      return 'کلی';

    case Astronomy.EclipseKind.Annular:
      return 'حلقوی';

    default:
      return 'جزئی';
  }
}

function getLunarKind(kind: Astronomy.EclipseKind) {
  switch (kind) {
    case Astronomy.EclipseKind.Total:
      return 'کلی';

    case Astronomy.EclipseKind.Partial:
      return 'جزئی';

    default:
      return 'نیم‌سایه‌ای';
  }
}

function getEventDate(event: { time: Astronomy.AstroTime } | undefined) {
  return event?.time?.date;
}

function getMoonAltitude(date: Date) {
  const equatorial = Astronomy.Equator(Astronomy.Body.Moon, date, TEHRAN, true, true);

  const horizontal = Astronomy.Horizon(date, TEHRAN, equatorial.ra, equatorial.dec, 'normal');

  return horizontal.altitude;
}

function getSolarEclipses(startDate: Date, endDate: Date): EclipseItem[] {
  const items: EclipseItem[] = [];

  let eclipse = Astronomy.SearchLocalSolarEclipse(startDate, TEHRAN);

  for (let i = 0; i < 100; i++) {
    const peak = getEventDate(eclipse.peak);

    if (!peak || peak > endDate) break;

    const start = getEventDate(eclipse.partial_begin);
    const end = getEventDate(eclipse.partial_end);

    const altitudes = [
      eclipse.partial_begin?.altitude,
      eclipse.peak?.altitude,
      eclipse.partial_end?.altitude,
      eclipse.total_begin?.altitude,
      eclipse.total_end?.altitude
    ].filter((value): value is number => typeof value === 'number' && Number.isFinite(value));

    const maxAltitude = altitudes.length ? Math.max(...altitudes) : undefined;

    // دست‌کم بخشی از گرفت باید هنگام بالای افق بودن خورشید رخ دهد.
    const visible = maxAltitude !== undefined && maxAltitude > 0;

    if (visible) {
      items.push({
        id: `solar-${peak.toISOString()}`,
        type: 'solar',
        kind: getSolarKind(eclipse.kind),
        peak,
        start,
        end,
        totalStart: getEventDate(eclipse.total_begin),
        total_end: getEventDate(eclipse.total_end),
        obscuration: eclipse.obscuration,
        duration: start && end ? (end.getTime() - start.getTime()) / 60000 : undefined,
        visible: true,
        altitude: eclipse.peak?.altitude,
        visibilityNote: 'قابل مشاهده از تهران'
      });
    }

    eclipse = Astronomy.NextLocalSolarEclipse(eclipse.peak.time, TEHRAN);
  }

  return items;
}

function getLunarEclipses(startDate: Date, endDate: Date): EclipseItem[] {
  const items: EclipseItem[] = [];

  let eclipse = Astronomy.SearchLunarEclipse(startDate);

  for (let i = 0; i < 100; i++) {
    const peak = eclipse.peak.date;

    if (!peak || peak > endDate) break;

    const altitude = getMoonAltitude(peak);
    const visible = altitude > 0;

    if (visible) {
      const duration = eclipse.sd_penum * 2;

      items.push({
        id: `lunar-${peak.toISOString()}`,
        type: 'lunar',
        kind: getLunarKind(eclipse.kind),
        peak,
        obscuration: eclipse.obscuration,
        duration,
        visible: true,
        altitude,
        visibilityNote: 'ماه هنگام اوج گرفت بالای افق است'
      });
    }

    eclipse = Astronomy.NextLunarEclipse(eclipse.peak);
  }

  return items;
}

function getEclipses(type: EclipseType, start: Date, end: Date) {
  return type === 'solar' ? getSolarEclipses(start, end) : getLunarEclipses(start, end);
}

function getEclipseDescription(item: EclipseItem) {
  if (item.type === 'solar') {
    return `خورشیدگرفتگی ${item.kind}`;
  }

  return `ماه‌گرفتگی ${item.kind}`;
}

function getEclipseIcon(item: EclipseItem) {
  return item.type === 'solar' ? '☀️' : '🌕';
}

function getDurationText(minutes?: number) {
  if (!minutes || !Number.isFinite(minutes)) return 'نامشخص';

  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const remaining = total % 60;

  if (hours === 0) {
    return `${persianNumber(remaining)} دقیقه`;
  }

  return `${persianNumber(hours)} ساعت و ${persianNumber(remaining)} دقیقه`;
}

function EclipseCard({ item, period }: { item: EclipseItem; period: Period }) {
  const isSolar = item.type === 'solar';

  const targetDate = getJalaliPath(item.peak);
  const targetTime = formatTime(item.peak);

  const symbolicUrl = `/moon-position/${targetDate}?time=${encodeURIComponent(targetTime)}&body=${item.type === 'solar' ? 'sun' : 'moon'}`;

  return (
    <a
      href={symbolicUrl}
      className={`
        group block rounded-2xl border p-4 sm:p-5
        transition-all duration-200
        ${
          period === 'future'
            ? 'border-slate-200 bg-white hover:border-sky-300 hover:shadow-lg hover:shadow-sky-950/5'
            : 'border-slate-200/70 bg-slate-50/80 hover:border-slate-300 hover:bg-slate-100'
        }
      `}
    >
      <div className="flex items-start gap-3">
        <div
          className={`
            flex size-12 shrink-0 items-center justify-center
            rounded-xl text-2xl
            ${isSolar ? 'bg-amber-50' : 'bg-indigo-50'}
            ${period === 'past' ? 'grayscale opacity-70' : ''}
          `}
        >
          {getEclipseIcon(item)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-slate-800">{getEclipseDescription(item)}</h3>

            <span
              className={`
                rounded-full px-2.5 py-1 text-xs font-medium
                ${period === 'future' ? 'bg-sky-50 text-sky-700' : 'bg-slate-200 text-slate-600'}
              `}
            >
              {period === 'future' ? 'پیش رو' : 'گذشته'}
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">{formatDate(item.peak)}</p>
        </div>

        <span className="hidden text-slate-400 transition group-hover:-translate-x-1 sm:block">←</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-100/80 p-3">
          <p className="text-xs text-slate-500">اوج گرفت</p>
          <p className="mt-1 font-semibold text-slate-800" dir="ltr">
            {targetTime}
          </p>
        </div>

        <div className="rounded-xl bg-slate-100/80 p-3">
          <p className="text-xs text-slate-500">میزان پوشیدگی</p>
          <p className="mt-1 font-semibold text-slate-800">
            {item.obscuration !== undefined ? `${persianNumber(Math.round(item.obscuration * 100))}٪` : '—'}
          </p>
        </div>

        <div className="rounded-xl bg-slate-100/80 p-3 col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500">مدت زمان</p>
          <p className="mt-1 font-semibold text-slate-800">{getDurationText(item.duration)}</p>
        </div>
      </div>

      {isSolar && (
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
          <span>شروع: {formatTime(item.start)}</span>

          <span>پایان: {formatTime(item.end)}</span>
        </div>
      )}

      {isSolar && item.totalStart && (
        <div className="mt-2 text-sm text-slate-600">شروع مرحله کلی/حلقوی: {formatTime(item.totalStart)}</div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
        <span className="flex items-center gap-1.5 text-xs text-emerald-700">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          {item.visibilityNote}
        </span>

        <span className="text-xs font-medium text-sky-700">مشاهده نمای نمادین ←</span>
      </div>
    </a>
  );
}

export default function EclipsesPage() {
  const [type, setType] = useState<EclipseType>('solar');
  const [period, setPeriod] = useState<Period>('future');
  const [range, setRange] = useState(10);
  const [pageSize, setPageSize] = useState(5);
  const [page, setPage] = useState(1);

  const today = useMemo(() => new Date(), []);

  const events = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);

    if (period === 'future') {
      end.setUTCFullYear(end.getUTCFullYear() + range);
    } else {
      start.setUTCFullYear(start.getUTCFullYear() - range);
    }

    const results = getEclipses(type, start, end);

    return results
      .filter((item) => (period === 'future' ? item.peak >= now : item.peak < now))
      .sort((a, b) =>
        period === 'future' ? a.peak.getTime() - b.peak.getTime() : b.peak.getTime() - a.peak.getTime()
      );
  }, [type, period, range]);

  const totalPages = Math.max(1, Math.ceil(events.length / pageSize));

  const currentPage = Math.min(page, totalPages);

  const visibleEvents = events.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const changeType = (value: EclipseType) => {
    setType(value);
    setPage(1);
  };

  const changePeriod = (value: Period) => {
    setPeriod(value);
    setPage(1);
  };

  const changeRange = (value: number) => {
    setRange(value);
    setPage(1);
  };

  const changePageSize = (value: number) => {
    setPageSize(value);
    setPage(1);
  };

  const formatRange = (date: Date) => formatDate(date);

  const rangeStartDate = useMemo(() => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - range);
    return date;
  }, [range]);

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-3 py-6 text-slate-800 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <header className="mb-7">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-100 text-2xl">
              🌘
            </div>

            <div>
              <h1 className="text-2xl font-black sm:text-3xl">تقویم گرفت‌های آسمانی</h1>

              <p className="mt-1 text-sm text-slate-500">خورشیدگرفتگی و ماه‌گرفتگی از نگاه ناظر زمینی</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="rounded-lg bg-white px-3 py-2">موقعیت مرجع: تهران</span>

            <span className="rounded-lg bg-white px-3 py-2">امروز: {formatDate(today)}</span>
          </div>
        </header>

        {/* Eclipse type selector */}
        <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => changeType('solar')}
              className={`
                flex items-center justify-center gap-2 rounded-xl py-3
                text-sm font-bold transition
                ${
                  type === 'solar'
                    ? 'bg-amber-100 text-amber-900 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50'
                }
              `}
            >
              <span className="text-xl">☀️</span>
              خورشیدگرفتگی
            </button>

            <button
              onClick={() => changeType('lunar')}
              className={`
                flex items-center justify-center gap-2 rounded-xl py-3
                text-sm font-bold transition
                ${
                  type === 'lunar'
                    ? 'bg-indigo-100 text-indigo-900 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50'
                }
              `}
            >
              <span className="text-xl">🌕</span>
              ماه‌گرفتگی
            </button>
          </div>
        </section>

        {/* Period selector */}
        <section className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => changePeriod('future')}
              className={`
                rounded-xl px-5 py-2.5 text-sm font-bold transition
                ${
                  period === 'future'
                    ? 'bg-sky-700 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600'
                }
              `}
            >
              رویدادهای آینده
            </button>

            <button
              onClick={() => changePeriod('past')}
              className={`
                rounded-xl px-5 py-2.5 text-sm font-bold transition
                ${
                  period === 'past'
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600'
                }
              `}
            >
              رویدادهای گذشته
            </button>
          </div>

          <span className="text-xs text-slate-400">{persianNumber(events.length)} رویداد</span>
        </section>

        {/* Filters */}
        <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-500">بازه زمانی</label>

              <select
                value={range}
                onChange={(event) => changeRange(Number(event.target.value))}
                className="select select-bordered w-full bg-white text-sm"
              >
                {RANGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-500">تعداد در هر صفحه</label>

              <select
                value={pageSize}
                onChange={(event) => changePageSize(Number(event.target.value))}
                className="select select-bordered w-full bg-white text-sm"
              >
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {persianNumber(size)} رویداد
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2 flex items-end sm:col-span-1">
              <div className="w-full rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                {period === 'future'
                  ? `از امروز تا ${persianNumber(range)} سال آینده`
                  : `از ${formatRange(rangeStartDate)} تا امروز`}
              </div>
            </div>
          </div>
        </section>

        {/* Results */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">
              {period === 'future' ? 'نزدیک‌ترین گرفت‌های پیش رو' : 'گرفت‌های رخ داده'}
            </h2>

            <span className="text-xs text-slate-400">
              صفحه {persianNumber(currentPage)} از {persianNumber(totalPages)}
            </span>
          </div>

          {visibleEvents.length > 0 ? (
            <div className="space-y-3">
              {visibleEvents.map((item) => (
                <EclipseCard key={item.id} item={item} period={period} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <div className="mb-3 text-4xl">{type === 'solar' ? '🌤️' : '🌕'}</div>

              <p className="font-bold text-slate-700">رویدادی پیدا نشد</p>

              <p className="mt-2 text-sm text-slate-500">
                در بازه زمانی انتخاب‌شده گرفت قابل مشاهده‌ای از تهران پیدا نشد.
              </p>
            </div>
          )}

          {/* Pagination */}
          {events.length > pageSize && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                disabled={currentPage <= 1}
                onClick={() => setPage((value) => value - 1)}
                className="btn btn-outline btn-sm"
              >
                صفحه قبل
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .filter(
                    (number) => Math.abs(number - currentPage) <= 2 || number === 1 || number === totalPages
                  )
                  .map((number, index, array) => (
                    <span key={number} className="contents">
                      {index > 0 && number - array[index - 1] > 1 && (
                        <span className="px-1 text-slate-400">...</span>
                      )}

                      <button
                        onClick={() => setPage(number)}
                        className={`
                          flex size-9 items-center justify-center rounded-lg
                          text-sm font-semibold
                          ${
                            currentPage === number
                              ? 'bg-sky-700 text-white'
                              : 'bg-white text-slate-600 hover:bg-slate-100'
                          }
                        `}
                      >
                        {persianNumber(number)}
                      </button>
                    </span>
                  ))}
              </div>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setPage((value) => value + 1)}
                className="btn btn-outline btn-sm"
              >
                صفحه بعد
              </button>
            </div>
          )}
        </section>

        {/* Footer note */}
        <footer className="mt-10 rounded-2xl bg-slate-100 p-4 text-xs leading-7 text-slate-500">
          <p className="font-semibold text-slate-600">درباره اطلاعات نمایش داده‌شده</p>

          <p>
            محاسبات بر اساس موقعیت جغرافیایی تهران و کتابخانه Astronomy Engine انجام می‌شود. زمان‌ها به وقت
            ایران نمایش داده می‌شوند. قابل مشاهده بودن یک رویداد به معنای تضمین شرایط مناسب رصد نیست؛ وضعیت
            آب‌وهوا، موانع افق و آلودگی نوری در نظر گرفته نشده‌اند.
          </p>
        </footer>
      </div>
    </main>
  );
}
