import { useId } from "react";

const TILE = 288;
const STEP = 8;
const VIEW_BOX = "0 0 8192 96";

/** A sine path across one tile; whole cycles make the tile repeat without a seam. */
function waveY(x: number, base: number, amp: number, cycles: number, phase: number) {
  return base + amp * Math.sin((2 * Math.PI * cycles * x) / TILE + phase);
}

function wavePoints(base: number, amp: number, cycles: number, phase: number) {
  const points: Array<readonly [number, number]> = [];
  for (let x = 0; x <= TILE; x += STEP) points.push([x, waveY(x, base, amp, cycles, phase)]);
  return points;
}

function line(points: ReadonlyArray<readonly [number, number]>) {
  return points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`).join("");
}

function ridge(base: number, amp: number, cycles: number, phase: number) {
  return `${line(wavePoints(base, amp, cycles, phase))}V96H0Z`;
}

function band(base: number, amp: number, cycles: number, phase: number, height: number) {
  const top = wavePoints(base, amp, cycles, phase);
  const bottom = top.map(([x, y]) => [x, y + height * (0.75 + 0.25 * Math.sin(x / 31))] as const);
  return `${line(top)}${bottom
    .toReversed()
    .map(([x, y]) => `L${x} ${y.toFixed(1)}`)
    .join("")}Z`;
}

const STARS: ReadonlyArray<readonly [number, number, number]> = [
  [14, 10, 0.6],
  [46, 22, 0.4],
  [74, 8, 0.5],
  [106, 17, 0.4],
  [132, 7, 0.6],
  [158, 21, 0.4],
  [184, 11, 0.5],
  [246, 9, 0.6],
  [268, 22, 0.4],
  [30, 34, 0.4],
  [120, 32, 0.4],
  [270, 36, 0.4],
];

const MOON_CX = 214;
const MOON_CY = 30;

const MOON_RIDGES = [
  { path: ridge(76, 5, 2, 0.6), fill: "var(--stage-night-tertiary)", opacity: 0.4 },
  { path: ridge(85, 4, 3, 2.1), fill: "var(--stage-night-bottom)", opacity: 0.78 },
] as const;

const CONTOUR_LINES = Array.from({ length: 9 }, (_, index) =>
  line(wavePoints(7 + index * 10.5, 3 + (index % 3) * 1.4, 1 + (index % 2), index * 0.8)),
);

const AURORA_BANDS = [
  { path: band(18, 9, 2, 0.4, 34), color: "var(--stage-art-celeste-highlight)", opacity: 0.55 },
  { path: band(30, 7, 3, 2.3, 30), color: "var(--stage-art-violet-highlight)", opacity: 0.42 },
  { path: band(12, 6, 1, 4.1, 26), color: "var(--stage-art-secondary)", opacity: 0.4 },
] as const;

function useArtId(name: string) {
  const prefix = useId().replaceAll(":", "");
  return (suffix: string) => `${prefix}-stage-${name}-${suffix}`;
}

function Stars({ id, color }: { id: string; color: string }) {
  return (
    <pattern id={id} width={TILE} height="96" patternUnits="userSpaceOnUse">
      <g style={{ fill: color }}>
        {STARS.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fillOpacity={0.35 + r} />
        ))}
      </g>
    </pattern>
  );
}

export function NightlyArt() {
  const id = useArtId("nightly");
  return (
    <svg
      data-stage-art="nightly"
      className="h-full w-full"
      fill="none"
      preserveAspectRatio="xMinYMin slice"
      viewBox={VIEW_BOX}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={id("sky")} x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
          <stop style={{ stopColor: "var(--stage-night-top)" }} />
          <stop offset="0.6" style={{ stopColor: "var(--stage-night-mid)" }} />
          <stop offset="1" style={{ stopColor: "var(--stage-night-bottom)" }} />
        </linearGradient>
        <radialGradient
          id={id("halo")}
          cx={MOON_CX}
          cy={MOON_CY}
          r="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={{ stopColor: "var(--stage-night-glow-highlight)" }} stopOpacity="0.5" />
          <stop
            offset="0.45"
            style={{ stopColor: "var(--stage-night-glow-secondary)" }}
            stopOpacity="0.16"
          />
          <stop offset="1" style={{ stopColor: "var(--stage-night-bottom)" }} stopOpacity="0" />
        </radialGradient>
        <mask id={id("crescent")} maskUnits="userSpaceOnUse" x="180" y="0" width="68" height="64">
          <rect x="180" y="0" width="68" height="64" fill="var(--color-white)" />
          <circle cx={MOON_CX + 7} cy={MOON_CY - 3} r="10" fill="var(--color-black)" />
        </mask>
        <Stars id={id("stars")} color="var(--stage-night-line)" />
        <pattern id={id("land")} width={TILE} height="96" patternUnits="userSpaceOnUse">
          {MOON_RIDGES.map((layer) => (
            <path key={layer.path} d={layer.path} fill={layer.fill} fillOpacity={layer.opacity} />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="96" fill={`url(#${id("sky")})`} />
      <rect width="100%" height="96" fill={`url(#${id("stars")})`} />
      <circle cx={MOON_CX} cy={MOON_CY} r="64" fill={`url(#${id("halo")})`} />
      <circle
        cx={MOON_CX}
        cy={MOON_CY}
        r="11"
        mask={`url(#${id("crescent")})`}
        style={{ fill: "var(--stage-night-highlight)" }}
      />
      <rect width="100%" height="96" fill={`url(#${id("land")})`} />
    </svg>
  );
}

export function AuroraArt() {
  const id = useArtId("aurora");
  return (
    <svg
      data-stage-art="aurora"
      className="h-full w-full"
      fill="none"
      preserveAspectRatio="xMinYMin slice"
      viewBox={VIEW_BOX}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={id("sky")} x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
          <stop style={{ stopColor: "var(--stage-art-bottom)" }} />
          <stop offset="1" style={{ stopColor: "var(--stage-art-mid)" }} />
        </linearGradient>
        {AURORA_BANDS.map((layer, index) => (
          <linearGradient key={layer.path} id={id(`curtain-${index}`)} x1="0" y1="0" x2="0" y2="1">
            <stop style={{ stopColor: layer.color }} stopOpacity={layer.opacity} />
            <stop offset="1" style={{ stopColor: layer.color }} stopOpacity="0" />
          </linearGradient>
        ))}
        <Stars id={id("stars")} color="var(--stage-art-line)" />
        <pattern id={id("curtains")} width={TILE} height="96" patternUnits="userSpaceOnUse">
          {AURORA_BANDS.map((layer, index) => (
            <path key={layer.path} d={layer.path} fill={`url(#${id(`curtain-${index}`)})`} />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="96" fill={`url(#${id("sky")})`} />
      <rect width="100%" height="96" fill={`url(#${id("stars")})`} />
      <rect width="100%" height="96" fill={`url(#${id("curtains")})`} />
    </svg>
  );
}

export function ContoursArt() {
  const id = useArtId("contours");
  return (
    <svg
      data-stage-art="contours"
      className="h-full w-full"
      fill="none"
      preserveAspectRatio="xMinYMin slice"
      viewBox={VIEW_BOX}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id={id("sky")}
          x1="40"
          y1="0"
          x2="230"
          y2="96"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={{ stopColor: "var(--stage-night-bottom)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--stage-night-mid)" }} />
          <stop offset="1" style={{ stopColor: "var(--stage-night-top)" }} />
        </linearGradient>
        <radialGradient
          id={id("glow")}
          cx="0"
          cy="0"
          r="1"
          gradientTransform="translate(216 20) rotate(137) scale(120 84)"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={{ stopColor: "var(--stage-night-glow-highlight)" }} stopOpacity="0.36" />
          <stop offset="1" style={{ stopColor: "var(--stage-night-bottom)" }} stopOpacity="0" />
        </radialGradient>
        <pattern id={id("lines")} width={TILE} height="96" patternUnits="userSpaceOnUse">
          <g
            style={{ stroke: "var(--stage-night-line)" }}
            strokeLinejoin="round"
            strokeOpacity="0.28"
            strokeWidth="0.6"
          >
            {CONTOUR_LINES.map((path) => (
              <path key={path} d={path} />
            ))}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="96" fill={`url(#${id("sky")})`} />
      <rect width="100%" height="96" fill={`url(#${id("glow")})`} />
      <rect width="100%" height="96" fill={`url(#${id("lines")})`} />
    </svg>
  );
}
