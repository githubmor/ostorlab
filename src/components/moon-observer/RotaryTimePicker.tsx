
import { useRef, type PointerEvent } from 'react';

type Props = {
  minutes: number;
  onChangeDelta: (deltaMinutes: number) => void;
};

const SIZE = 180;
const CENTER = SIZE / 2;
const RADIUS = 68;

function getAngle(event: PointerEvent<SVGSVGElement>) {
  const rect = event.currentTarget.getBoundingClientRect();

  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2;

  return Math.atan2(y, x) * (180 / Math.PI);
}

function getShortestAngle(delta: number) {
  return ((delta + 540) % 360) - 180;
}

export default function RotaryTimePicker({
  minutes,
  onChangeDelta,
}: Props) {
  const previousAngle = useRef<number | null>(null);
  const remainder = useRef(0);

  const angle = (minutes / 1440) * 360 - 90;
  const radians = (angle * Math.PI) / 180;

  const knobX = CENTER + RADIUS * Math.cos(radians);
  const knobY = CENTER + RADIUS * Math.sin(radians);

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    previousAngle.current = getAngle(event);
    remainder.current = 0;
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (previousAngle.current === null) return;

    const currentAngle = getAngle(event);
    const deltaAngle = getShortestAngle(currentAngle - previousAngle.current);

    previousAngle.current = currentAngle;

    // هر درجه چرخش معادل ۴ دقیقه است.
    remainder.current += deltaAngle * 4;

    const deltaMinutes = Math.trunc(remainder.current);

    if (deltaMinutes !== 0) {
      remainder.current -= deltaMinutes;
      onChangeDelta(deltaMinutes);
    }
  };

  const handlePointerUp = () => {
    previousAngle.current = null;
    remainder.current = 0;
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="w-44 touch-none select-none cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="slider"
        aria-label="چرخنده تنظیم زمان"
        aria-valuemin={0}
        aria-valuemax={1439}
        aria-valuenow={minutes}
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r="76"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".12"
          strokeWidth="2"
        />

        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="#FBBF24"
          strokeOpacity=".3"
          strokeWidth="5"
        />

        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="#FBBF24"
          strokeWidth="5"
          strokeDasharray={`${(minutes / 1440) * 2 * Math.PI * RADIUS} ${2 * Math.PI * RADIUS}`}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
          strokeLinecap="round"
        />

        {[
          { label: '۰۰', x: CENTER, y: 22 },
          { label: '۰۶', x: SIZE - 20, y: CENTER + 5 },
          { label: '۱۲', x: CENTER, y: SIZE - 8 },
          { label: '۱۸', x: 20, y: CENTER + 5 },
        ].map((item) => (
          <text
            key={item.label}
            x={item.x}
            y={item.y}
            fill="currentColor"
            fontSize="11"
            textAnchor="middle"
            opacity=".65"
          >
            {item.label}
          </text>
        ))}

        <circle
          cx={CENTER}
          cy={CENTER}
          r="48"
          fill="currentColor"
          fillOpacity=".06"
        />

        <circle
          cx={knobX}
          cy={knobY}
          r="10"
          fill="#FBBF24"
          stroke="white"
          strokeWidth="3"
        />

        <circle
          cx={CENTER}
          cy={CENTER}
          r="4"
          fill="currentColor"
          opacity=".5"
        />
      </svg>

      <span className="text-[10px] opacity-60">
        برای جلو یا عقب بردن زمان، چرخنده را بکشید
      </span>
    </div>
  );
}
