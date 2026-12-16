// the gradients and grain the figures' CSS points at, as the nav's industry
// drawings define them (IndustryGraphic); drawn once for the whole section
export function WsDefs() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs>
        <linearGradient id="wsg-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3e7ef" />
        </linearGradient>
        <linearGradient id="wsg-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9dee8" />
          <stop offset="1" stopColor="#b9c0cd" />
        </linearGradient>
        <linearGradient id="wsg-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fd8ff" />
          <stop offset="0.55" stopColor="#3a9ff0" />
          <stop offset="1" stopColor="#2070d8" />
        </linearGradient>
        <linearGradient id="wsg-sky-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c4ebff" />
          <stop offset="1" stopColor="#6ab8f5" />
        </linearGradient>
        <filter id="wsg-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 -0.75" result="speck" />
          <feComposite in="speck" in2="SourceAlpha" operator="in" result="g" />
          <feComponentTransfer in="g" result="gs">
            <feFuncA type="linear" slope="0.22" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="gs" />
          </feMerge>
        </filter>
        <radialGradient id="wsg-fade" cx="50%" cy="55%" r="62%">
          <stop offset="0.4" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="wsg-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="320">
          <rect width="400" height="320" fill="url(#wsg-fade)" />
        </mask>
      </defs>
    </svg>
  );
}
