/**
 * Shared SVG definitions: the `#ink` filter that makes stamps look pressed by hand,
 * and the `#plane` symbol used on the boarding pass and the flight path.
 */
export default function InkDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.75" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" result="c" />
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={1} seed={9} result="w" />
          <feDisplacementMap in="c" in2="w" scale={3} />
        </filter>
        <symbol id="plane" viewBox="0 0 24 24">
          <path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5v5.5l-2 1.5V22l3.5-1 3.5 1v-1.5l-2-1.5V13z" />
        </symbol>
      </defs>
    </svg>
  );
}
