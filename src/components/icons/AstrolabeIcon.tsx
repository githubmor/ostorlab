
type AstrolabeIconProps = {
  size?: number;
  className?: string;
};

export default function AstrolabeIcon({
  size = 24,
  className,
}: AstrolabeIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="32" cy="34" r="25" />
      <circle cx="32" cy="34" r="18" />
      <circle cx="32" cy="34" r="4" />
      <path d="M32 9V59M7 34H57M15 17L49 51M32 34L43 17" />
      <path d="M27 5a5 5 0 0 1 10 0M32 9V5" />
      <path d="M32 13V17M32 51V55M11 34H15M49 34H53" />
      <path d="M18 20L21 23M43 45L46 48" />
      <path
        d="M43 13L44.8 17.2L49 19L44.8 20.8L43 25L41.2 20.8L37 19L41.2 17.2Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}
