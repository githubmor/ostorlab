import type { AstronomySnapshot } from './astronomy';

type Props = {
  snapshot: AstronomySnapshot;
};

const W = 720;
const H = 560;
const CX = W / 2;
const HORIZON = 285;

const RADIUS_X = 290;
const RADIUS_Y = 220;

function getPoint(azimuth: number, altitude: number) {
  const azimuthRad = (azimuth * Math.PI) / 180;
  const altitudeRad = (altitude * Math.PI) / 180;

  return {
    x: CX - RADIUS_X * Math.sin(azimuthRad) * Math.cos(altitudeRad),
    y: HORIZON - RADIUS_Y * Math.sin(altitudeRad)
  };
}

function Moon({
  phase,
  brightLimbAngle,
  isAboveHorizon
}: {
  phase: number;
  brightLimbAngle: number;
  isAboveHorizon: boolean;
}) {
  const r = 17;
  const moonColor = isAboveHorizon ? '#F5E9B5' : '#64748B';
  const darkColor = isAboveHorizon ? '#64748B' : '#334155';
  const normalizedPhase = ((phase % 360) + 360) % 360;
  const illumination = (1 - Math.cos((normalizedPhase * Math.PI) / 180)) / 2;

  const terminatorX = r * Math.cos((normalizedPhase * Math.PI) / 180);

  const innerSweep = terminatorX < 0 ? 1 : 0;

  const id = 'moon-illumination-clip';

  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle r={r} />
        </clipPath>
      </defs>

      <circle r={r} fill={darkColor} />

      {illumination > 0.001 && (
        <g clipPath={`url(#${id})`}>
          <g transform={`rotate(${brightLimbAngle})`}>
            <path
              d={`
          M 0 ${-r}
          A ${r} ${r} 0 0 0 0 ${r}
          A ${Math.abs(terminatorX)} ${r} 0 0 ${1 - innerSweep} 0 ${-r}
          Z
        `}
              fill={moonColor}
            />
          </g>
        </g>
      )}

      <circle r={r} fill="none" stroke={isAboveHorizon ? '#fff' : '#CBD5E1'} strokeOpacity=".8" />
    </g>
  );
}

export default function SkyDiagram({ snapshot }: Props) {
  const moon = getPoint(snapshot.moon.azimuth, snapshot.moon.altitude);
  const sun = getPoint(snapshot.sun.azimuth, snapshot.sun.altitude);

  const skyColors = {
    day: ['#60A5FA', '#BFDBFE'],
    twilight: ['#F59E0B', '#64748B'],
    night: ['#0F172A', '#1E293B']
  };

  const [topColor, bottomColor] = skyColors[snapshot.sky];
  const brightLimbAngle = getBrightLimbAngle(moon, sun) + 180;

  return (
    <div className="w-full h-full overflow-hidden">
      <svg
        viewBox={`0 0 ${W} ${HORIZON + (H - HORIZON) * 0.6}`}
        className="mx-auto mt-3 block w-full max-h-96 overflow-visible"
        role="img"
        aria-label="نمودار نمادین موقعیت ماه و خورشید در آسمان تهران"
      >
        <defs>
          <linearGradient id="moon-sky-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={topColor} />
            <stop offset="100%" stopColor={bottomColor} />
          </linearGradient>
        </defs>

        <rect width={W} height={HORIZON} fill="url(#moon-sky-gradient)" />

        {snapshot.sky === 'night' && (
          <g fill="#fff" opacity=".7">
            {Array.from({ length: 28 }, (_, i) => (
              <circle key={i} cx={(i * 137 + 37) % W} cy={(i * 67 + 19) % 220} r={i % 3 === 0 ? 1.7 : 1} />
            ))}
          </g>
        )}

        {/* Visible sky trajectory */}
        <path
          d={`M ${CX - RADIUS_X} ${HORIZON}
             A ${RADIUS_X} ${RADIUS_Y} 0 0 1 ${CX + RADIUS_X} ${HORIZON}`}
          fill="none"
          stroke="#F5E9B5"
          strokeWidth="2"
          strokeDasharray="5 6"
          opacity=".75"
        />

        {/* Below horizon trajectory */}
        <path
          d={`M ${CX + RADIUS_X} ${HORIZON}
            A ${RADIUS_X} ${RADIUS_Y} 0 0 1 ${CX - RADIUS_X} ${HORIZON}`}
          fill="none"
          stroke="#94A3B8"
          strokeWidth="2"
          strokeDasharray="4 7"
          opacity=".3"
        />

        {/* Sun */}
        <g transform={`translate(${sun.x} ${sun.y})`} opacity={snapshot.sun.isAboveHorizon ? 1 : 0.3}>
          <circle r="22" fill="#FBBF24" opacity=".2" />
          <circle r="13" fill="#FBBF24" />
          <circle r="7" fill="#FEF3C7" />
        </g>

        {/* Moon */}
        <g transform={`translate(${moon.x} ${moon.y})`} opacity={snapshot.moon.isAboveHorizon ? 1 : 0.3}>
          <circle r="24" fill="#F5E9B5" opacity=".16" />

          <Moon
            phase={snapshot.moonPhase}
            brightLimbAngle={brightLimbAngle}
            isAboveHorizon={snapshot.moon.isAboveHorizon}
          />
        </g>

        {/* Horizon */}
        <path d={`M 0 ${HORIZON} H ${W}`} stroke="#94A3B8" strokeWidth="2" />

        {/* Observer */}
        <g transform={`translate(${CX} ${HORIZON})`}>
          <circle cy="-38" r="11" fill="#F8FAFC" />

          <path
            d="M 0 -25 L 0 0 M 0 -18 L -13 -5 M 0 -18 L 13 -5 M 0 0 L -11 18 M 0 0 L 11 18"
            stroke="#F8FAFC"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Directions */}
        <g fill="currentColor" fontSize="13" textAnchor="middle" className="select-none">
          <text x="25" y={HORIZON - 12}>
            شرق
          </text>
          <text x={W - 25} y={HORIZON - 12}>
            غرب
          </text>
        </g>
      </svg>
    </div>
  );
}

function getBrightLimbAngle(moon: { x: number; y: number }, sun: { x: number; y: number }) {
  const dx = sun.x - moon.x;
  const dy = sun.y - moon.y;

  return Math.atan2(dy, dx) * (180 / Math.PI);
}
