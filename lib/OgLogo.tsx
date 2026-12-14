import { NF_PATH } from "@/components/traveler/nfPath";

/** The FareesLab seal (maroon disc, gold NF) for generated OG images. */
export default function OgLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="-80 -80 160 160">
      <circle r="80" fill="#561020" />
      <path d={NF_PATH} transform="scale(1.08)" fill="#C9A961" />
    </svg>
  );
}
