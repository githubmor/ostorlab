
import * as SunCalc from 'suncalc';

export const moonPhases = [
  { name: 'ماه نو', icon: '🌑' },
  { name: 'هلال افزاینده', icon: '🌒' },
  { name: 'تربیع اول', icon: '🌓' },
  { name: 'کوژ افزاینده', icon: '🌔' },
  { name: 'ماه کامل', icon: '🌕' },
  { name: 'کوژ کاهنده', icon: '🌖' },
  { name: 'تربیع آخر', icon: '🌗' },
  { name: 'هلال کاهنده', icon: '🌘' },
];

export function getMoonPhase(year: number, month: number, day: number) {
  // Convert Tehran noon (UTC+03:30) to UTC.
  const date = new Date(
    Date.UTC(year, month - 1, day, 8, 30)
  );

  const illumination = SunCalc.getMoonIllumination(date);

  const index = Math.round(illumination.phase * 8) % 8;

  return {
    ...moonPhases[index],
    fraction: illumination.fraction,
    phase: illumination.phase,
    waxing: illumination.waxing,
  };
}
