/** "Simba" is a friendly lion cub, a nod to Sierra Leone's name (Lion Mountains). Pure SVG, so it is tiny and works offline. */
export default function Mascot({ size = 64, mood = "happy" }: { size?: number; mood?: "happy" | "cheer" | "think" }) {
  const mouth = mood === "think" ? "M26 44 q6 -2 12 0" : "M24 42 q8 9 16 0";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Simba the lion cub, your learning buddy" className={mood === "cheer" ? "bounce" : undefined}>
      <circle cx="32" cy="34" r="26" fill="#f59e0b" />
      <circle cx="32" cy="34" r="20" fill="#fcd34d" />
      <circle cx="16" cy="14" r="7" fill="#f59e0b" /><circle cx="48" cy="14" r="7" fill="#f59e0b" />
      <circle cx="16" cy="14" r="3.5" fill="#fde68a" /><circle cx="48" cy="14" r="3.5" fill="#fde68a" />
      <circle cx="25" cy="31" r="3" fill="#1f2937" /><circle cx="39" cy="31" r="3" fill="#1f2937" />
      <circle cx="26" cy="30" r="1" fill="#fff" /><circle cx="40" cy="30" r="1" fill="#fff" />
      <ellipse cx="32" cy="38" rx="3.2" ry="2.4" fill="#b45309" />
      <path d={mouth} stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
