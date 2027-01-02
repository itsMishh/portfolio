/**
 * Turns clean polylines into hand-drawn ones. Pure maths with no three.js, so it
 * can be tested on its own.
 */

export type Point = readonly [x: number, y: number, z: number];
export type Polyline = readonly Point[];

export interface SketchOptions {
  /** Same seed, same drawing. */
  seed: number;
  /** Furthest a point may wander from the true line on each axis, in world units. */
  wobble?: number;
  /** Longest straight run before the pen changes direction, in world units. */
  step?: number;
}

/** Small seeded generator (mulberry32) so drawings are repeatable. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Splits every run longer than `step` so there are points to wobble. */
export function subdivide(line: Polyline, step: number): Point[] {
  if (line.length < 2) return [...line];
  const inner = line.slice(1).flatMap((end, i) => {
    const start = line[i];
    const length = Math.hypot(end[0] - start[0], end[1] - start[1], end[2] - start[2]);
    const pieces = Math.max(1, Math.ceil(length / step));
    return Array.from({ length: pieces }, (_, k): Point => {
      const t = (k + 1) / pieces;
      return [
        start[0] + (end[0] - start[0]) * t,
        start[1] + (end[1] - start[1]) * t,
        start[2] + (end[2] - start[2]) * t,
      ];
    });
  });
  return [line[0], ...inner];
}

/**
 * Flat [x1,y1,z1, x2,y2,z2, ...] segment pairs, the layout LineSegmentsGeometry
 * takes. Segments stay in drawing order, so revealing them in order looks like
 * a pen moving.
 */
export function sketch(lines: readonly Polyline[], options: SketchOptions): number[] {
  const { seed, wobble = 0.012, step = 0.35 } = options;
  const random = createRandom(seed);
  const nudge = () => (random() * 2 - 1) * wobble;

  return lines.flatMap((line) => {
    const points = subdivide(line, step).map(
      ([x, y, z]): Point => [x + nudge(), y + nudge(), z + nudge()],
    );
    return points.slice(1).flatMap((end, i) => [...points[i], ...end]);
  });
}
