/** The "NF" seal: guilloche rings (a static file) around a wine-red centre. */
export default function Emblem({ className = "emblem", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 240 240" aria-hidden="true">
      <image href="/image/traveler/emblem-rings.svg" width="240" height="240" />
      <circle cx="120" cy="120" r="34" fill="#561020" stroke="#C9A961" strokeWidth="1.4" />
      <text className="emblem-nf" x="120" y="133" textAnchor="middle" fontSize="36" fill="#D9BE7A">NF</text>
    </svg>
  );
}
