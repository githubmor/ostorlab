import * as Astronomy from 'astronomy-engine';

export const TEHRAN = {
  latitude: 35.6892,
  longitude: 51.389,
  elevation: 1200,
  utcOffsetMinutes: 210
};

export type CelestialPosition = {
  azimuth: number;
  altitude: number;
  isAboveHorizon: boolean;
};

export type AstronomySnapshot = {
  moon: CelestialPosition;
  sun: CelestialPosition;
  moonPhase: number;
  moonIllumination: number;
  sky: 'day' | 'twilight' | 'night';
};

export function tehranDateToUTC(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number
): Date {
  // month is 1-based Gregorian month
  return new Date(Date.UTC(year, month - 1, day, hour, minute) - TEHRAN.utcOffsetMinutes * 60_000);
}

function getPosition(body: Astronomy.Body, date: Date): CelestialPosition {
  const observer = new Astronomy.Observer(TEHRAN.latitude, TEHRAN.longitude, TEHRAN.elevation);

  const equatorial = Astronomy.Equator(body, date, observer, true, true);

  const horizontal = Astronomy.Horizon(date, observer, equatorial.ra, equatorial.dec, 'normal');

  return {
    azimuth: horizontal.azimuth,
    altitude: horizontal.altitude,
    isAboveHorizon: horizontal.altitude > 0
  };
}

export function getAstronomySnapshot(date: Date): AstronomySnapshot {
  const moon = getPosition(Astronomy.Body.Moon, date);
  const sun = getPosition(Astronomy.Body.Sun, date);

  const phase = Astronomy.MoonPhase(date);
  const illumination = (1 - Math.cos((phase * Math.PI) / 180)) / 2;

  let sky: AstronomySnapshot['sky'] = 'night';

  if (sun.altitude >= 0) {
    sky = 'day';
  } else if (sun.altitude >= -6) {
    sky = 'twilight';
  }

  return {
    moon,
    sun,
    moonPhase: phase,
    moonIllumination: illumination,
    sky
  };
}
