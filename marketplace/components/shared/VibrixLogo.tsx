interface VibrixLogoProps {
  /** Icon size in px — wordmark scales proportionally */
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export default function VibrixLogo({
  size = 28,
  showWordmark = true,
  className = "",
}: VibrixLogoProps) {
  const wordmarkSize = Math.round(size * 0.5);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* ── Icon mark ── */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="vibrix-grad"
            x1="0"
            y1="0"
            x2="32"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#5b21b6" />
          </linearGradient>
          <linearGradient
            id="vibrix-glow"
            x1="0"
            y1="0"
            x2="32"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Rounded-square background */}
        <rect width="32" height="32" rx="8" fill="url(#vibrix-grad)" />

        {/* Subtle inner glow overlay */}
        <rect width="32" height="32" rx="8" fill="url(#vibrix-glow)" />

        {/* Outer V — full brightness */}
        <path
          d="M7.5 10.5 L16 22 L24.5 10.5"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Inner V — dimmed, creates the "signal / frequency" layer */}
        <path
          d="M11 10.5 L16 18 L21 10.5"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.38"
        />
      </svg>

      {/* ── Wordmark ── */}
      {showWordmark && (
        <span
          className="font-bold text-white select-none"
          style={{
            fontSize: `${wordmarkSize}px`,
            letterSpacing: "-0.025em",
            lineHeight: 1,
          }}
        >
          Vibrix
        </span>
      )}
    </div>
  );
}
