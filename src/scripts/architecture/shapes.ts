/** Outlines of the solids in the model, as polylines for `sketch`. */
import type { Point, Polyline } from './sketch';

export interface Box {
  kind: 'box';
  size: Point;
  /** Centre of the base, relative to the top face of the layer's slab. */
  at: Point;
}

export interface Drum {
  kind: 'drum';
  radius: number;
  height: number;
  at: Point;
  /** Extra rings around the side, as on a database symbol. */
  bands?: number;
}

export type Solid = Box | Drum;

export function boxOutline({ size: [w, h, d], at: [x, y, z] }: Box): Polyline[] {
  const corner = (sx: number, level: number, sz: number): Point => [
    x + (sx * w) / 2,
    y + level * h,
    z + (sz * d) / 2,
  ];
  const ring = (level: number): Polyline => [
    corner(-1, level, 1),
    corner(1, level, 1),
    corner(1, level, -1),
    corner(-1, level, -1),
    corner(-1, level, 1),
  ];
  const post = (sx: number, sz: number): Polyline => [corner(sx, 0, sz), corner(sx, 1, sz)];
  return [ring(1), post(-1, 1), post(1, 1), post(1, -1), post(-1, -1), ring(0)];
}

export function circle(radius: number, [x, y, z]: Point, sides = 28): Polyline {
  return Array.from({ length: sides + 1 }, (_, i): Point => {
    const angle = (i / sides) * Math.PI * 2;
    return [x + Math.cos(angle) * radius, y, z + Math.sin(angle) * radius];
  });
}

/** Rings are drawn just outside the solid, or its curve would swallow the wobble. */
const RING_CLEARANCE = 0.02;

/** Rings only: a drum's upright edges depend on the viewing angle. */
export function drumOutline({ radius, height, at: [x, y, z], bands = 0 }: Drum): Polyline[] {
  return Array.from({ length: bands + 2 }, (_, i) =>
    circle(radius + RING_CLEARANCE, [x, y + (height * i) / (bands + 1), z]),
  ).reverse();
}

/** The two upright edges of a drum as seen from +z, relative to its own axis. */
export function drumSides({ radius, height }: Drum): Polyline[] {
  return [
    [[-radius, 0, 0], [-radius, height, 0]],
    [[radius, 0, 0], [radius, height, 0]],
  ];
}

/** A cable sagging upwards between two points. */
export function arc(from: Point, to: Point, lift: number, pieces = 12): Polyline {
  return Array.from({ length: pieces + 1 }, (_, i): Point => {
    const t = i / pieces;
    return [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * lift,
      from[2] + (to[2] - from[2]) * t,
    ];
  });
}

/** A straight line broken into `count` dashes. */
export function dashes(from: Point, to: Point, count: number, fill = 0.55): Polyline[] {
  const at = (t: number): Point => [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t,
  ];
  return Array.from({ length: count }, (_, i) => [at(i / count), at((i + fill) / count)]);
}
