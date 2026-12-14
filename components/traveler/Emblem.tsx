import { NF_PATH } from "./nfPath";

/** The FareesLab NF seal in gold foil: two rings around the monogram. */
export default function Emblem({ className = "emblem", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="-80 -80 160 160" aria-hidden="true">
      <circle r="72" fill="none" stroke="#D9BE7A" strokeWidth="2.4" />
      <circle r="63" fill="none" stroke="#D9BE7A" strokeWidth="1.1" />
      <path className="emblem-nf" d={NF_PATH} fill="#D9BE7A" />
    </svg>
  );
}
