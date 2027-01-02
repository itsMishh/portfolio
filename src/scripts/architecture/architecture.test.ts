import assert from 'node:assert/strict';
import { test } from 'node:test';
import { architecture, experience, projects, skills } from '../../data/content.ts';
import { approach, LAYER_GAP, layerHeights, SELECTED_SPREAD, stagger } from './layout.ts';
import { arc, boxOutline, circle, dashes, drumOutline, drumSides } from './shapes.ts';
import { sketch, subdivide, type Polyline } from './sketch.ts';

const line: Polyline = [[0, 0, 0], [1, 0, 0]];

test('sketch repeats for a seed and differs between seeds', () => {
  assert.deepEqual(sketch([line], { seed: 1 }), sketch([line], { seed: 1 }));
  assert.notDeepEqual(sketch([line], { seed: 1 }), sketch([line], { seed: 2 }));
});

test('sketch emits joined segment pairs that stay within the wobble', () => {
  const out = sketch([line], { seed: 3, wobble: 0.02, step: 0.25 });
  assert.equal(out.length, 4 * 6);
  assert.deepEqual(out.slice(3, 6), out.slice(6, 9));
  for (let i = 0; i < out.length; i += 3) {
    assert.ok(Math.abs(out[i + 1]) <= 0.02 && Math.abs(out[i + 2]) <= 0.02);
  }
});

test('subdivide keeps endpoints and leaves a lone point alone', () => {
  const points = subdivide(line, 0.3);
  assert.equal(points.length, 5);
  assert.deepEqual([points[0], points.at(-1)], [line[0], line[1]]);
  assert.deepEqual(subdivide([[1, 2, 3]], 0.3), [[1, 2, 3]]);
});

test('outlines match the solids they describe', () => {
  const box = boxOutline({ kind: 'box', size: [2, 1, 4], at: [0, 3, 0] }).flat();
  assert.deepEqual([Math.min(...box.map((p) => p[1])), Math.max(...box.map((p) => p[1]))], [3, 4]);
  assert.equal(Math.max(...box.map((p) => p[0])), 1);

  const drum = { kind: 'drum', radius: 0.5, height: 1, at: [0, 0, 0], bands: 2 } as const;
  assert.equal(drumOutline(drum).length, 4);
  assert.equal(drumOutline(drum)[0][0][1], 1);
  assert.equal(drumSides(drum)[1][0][0], 0.5);
  for (const [x, , z] of circle(2, [0, 0, 0])) assert.ok(Math.abs(Math.hypot(x, z) - 2) < 1e-9);
});

test('arc lifts its middle and dashes leave gaps', () => {
  const cable = arc([0, 0, 0], [1, 0, 0], 0.5, 2);
  assert.equal(cable[1][1], 0.5);
  const parts = dashes([0, 0, 0], [0, 1, 0], 4);
  assert.equal(parts.length, 4);
  assert.ok(parts[0][1][1] < parts[1][0][1]);
});

test('layers are centred, and selecting one opens space around it', () => {
  const rest = layerHeights(4, null);
  assert.ok(Math.abs(rest.reduce((a, b) => a + b, 0)) < 1e-9);
  const open = layerHeights(4, 1);
  assert.equal(open[1], rest[1]);
  assert.ok(Math.abs(open[0] - open[1] - (LAYER_GAP + SELECTED_SPREAD)) < 1e-9);
  assert.ok(Math.abs(open[1] - open[2] - (LAYER_GAP + SELECTED_SPREAD)) < 1e-9);
});

test('approach settles exactly and does not depend on frame rate', () => {
  const twoSteps = approach(approach(0, 1, 5, 0.1), 1, 5, 0.1);
  assert.ok(Math.abs(twoSteps - approach(0, 1, 5, 0.2)) < 1e-9);
  assert.equal(approach(0.9999, 1, 5, 0.1), 1);
});

test('stagger clamps and starts later items later', () => {
  assert.equal(stagger(0, 1, 0.2, 1), 0);
  assert.equal(stagger(9, 3, 0.2, 1), 1);
  assert.ok(stagger(0.5, 0, 0.2, 1) > stagger(0.5, 1, 0.2, 1));
});

test('every layer names a real skill chip that highlights something', () => {
  const chips = Object.values(skills).flat();
  const tags = [...experience.flatMap((job) => job.bullets), ...projects].flatMap((item) => item.tags);
  for (const { label, skill } of architecture) {
    assert.ok(chips.includes(skill), `${label}: no chip called ${skill}`);
    assert.ok(tags.includes(skill), `${label}: nothing tagged ${skill}`);
  }
});
