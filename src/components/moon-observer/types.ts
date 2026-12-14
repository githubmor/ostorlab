import type { AstronomySnapshot } from './astronomy';

export type MoonObserverProps = {
  latitude?: number;
  longitude?: number;
};

export type SkyDiagramProps = {
  snapshot: AstronomySnapshot;
};

export type SkyMode = 'day' | 'twilight' | 'night';
