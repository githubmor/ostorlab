
import {
  toGregorian,
  toJalaali,
  jalaaliMonthLength,
} from 'jalaali-js';

export const weekDays = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
];

export const persianMonths = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

export function getTehranToday() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date());

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);

  return toJalaali(get('year'), get('month'), get('day'));
}

export function getMonthDays(year: number, month: number) {
  const daysCount = jalaaliMonthLength(year, month);

  return Array.from({ length: daysCount }, (_, index) => {
    const day = index + 1;
    const { gy, gm, gd } = toGregorian(year, month, day);

    // Saturday = 0 ... Friday = 6
    const weekday = (new Date(Date.UTC(gy, gm - 1, gd)).getUTCDay() + 1) % 7;

    return {
      day,
      gy,
      gm,
      gd,
      weekday,
    };
  });
}
