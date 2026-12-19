export function Mascot({ size = 72 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="drop-shadow-sm"
    >
      <circle cx="60" cy="64" r="40" fill="#FFD56A" />
      <circle cx="60" cy="64" r="34" fill="#FFE59A" />
      <circle cx="46" cy="60" r="6" fill="#243047" />
      <circle cx="74" cy="60" r="6" fill="#243047" />
      <circle cx="48" cy="58" r="2" fill="#fff" />
      <circle cx="76" cy="58" r="2" fill="#fff" />
      <path
        d="M46 76c6 8 22 8 28 0"
        fill="none"
        stroke="#243047"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="38" cy="70" r="5" fill="#FF8A8A" opacity="0.8" />
      <circle cx="82" cy="70" r="5" fill="#FF8A8A" opacity="0.8" />
      <path d="M60 18l8 16h-16z" fill="#4EA8FF" />
      <circle cx="60" cy="16" r="6" fill="#FF6B6B" />
    </svg>
  );
}
