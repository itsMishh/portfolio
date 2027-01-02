/**
 * The three.js half of the architecture model. Loaded on demand by `index.ts`.
 *
 * The ink look: solids are filled with flat paper tones that hide whatever is
 * behind them, and their edges are drawn as wobbly pen lines. Each outline is
 * drawn a few times over and the copies are swapped, like frames of a
 * hand-drawn animation.
 */
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { approach, layerHeights, stagger } from './layout';
import { arc, boxOutline, dashes, drumOutline, drumSides, type Box, type Solid } from './shapes';
import { sketch, type Point, type Polyline } from './sketch';

const PAPER = new Color('#f5f0e8');
const INK = new Color('#1a1916');
const PENCIL = new Color('#8c8a86');
const TONES = { top: new Color('#fcf9f3'), left: new Color('#ddd5c7'), right: new Color('#eae4d9') };

const SLAB: Box = { kind: 'box', size: [3, 0.16, 2.2], at: [0, -0.16, 0] };
const FRAMES = 3;
const FRAME_SECONDS = 0.24;
const REST_YAW = -0.62;
const REST_PITCH = 0.44;
const INTRO = { delay: 0.22, duration: 1.1 };
const PACKET_SECONDS = 7;
const LANES: readonly Point[] = [[-1.32, 0, 0.92], [1.32, 0, 0.92]];

interface LayerDrawing {
  solids: readonly Solid[];
  details: readonly Polyline[];
}

/** One entry per layer, top first, matching `architecture` in content.ts. */
const DRAWINGS: readonly LayerDrawing[] = [
  {
    // A browser window standing on the slab.
    solids: [{ kind: 'box', size: [1.9, 1.15, 0.1], at: [0, 0, -0.2] }],
    details: [
      [[-0.95, 0.93, -0.14], [0.95, 0.93, -0.14]],
      [[-0.84, 1.04, -0.14], [-0.76, 1.04, -0.14]],
      [[-0.68, 1.04, -0.14], [-0.6, 1.04, -0.14]],
      [[-0.8, 0.74, -0.14], [0.1, 0.74, -0.14]],
      [[-0.8, 0.58, -0.14], [-0.15, 0.58, -0.14]],
      [[-0.8, 0.44, -0.14], [-0.05, 0.44, -0.14]],
      [[-0.8, 0.3, -0.14], [-0.3, 0.3, -0.14]],
      [[0.3, 0.74, -0.14], [0.8, 0.74, -0.14], [0.8, 0.3, -0.14], [0.3, 0.3, -0.14], [0.3, 0.74, -0.14]],
    ],
  },
  {
    // A hub cabled to the systems it connects.
    solids: [
      { kind: 'drum', radius: 0.34, height: 0.3, at: [0, 0, 0] },
      { kind: 'box', size: [0.42, 0.3, 0.42], at: [-1, 0, -0.55] },
      { kind: 'box', size: [0.42, 0.3, 0.42], at: [1, 0, -0.55] },
      { kind: 'box', size: [0.42, 0.3, 0.42], at: [0.75, 0, 0.65] },
    ],
    details: [
      arc([-0.12, 0.3, 0], [-1, 0.3, -0.55], 0.26),
      arc([0.12, 0.3, 0], [1, 0.3, -0.55], 0.26),
      arc([0, 0.3, 0.1], [0.75, 0.3, 0.65], 0.24),
    ],
  },
  {
    // Clean Architecture's concentric rings, stepped up towards the core.
    solids: [
      { kind: 'drum', radius: 0.98, height: 0.14, at: [0, 0, 0] },
      { kind: 'drum', radius: 0.66, height: 0.16, at: [0, 0.14, 0] },
      { kind: 'drum', radius: 0.32, height: 0.2, at: [0, 0.3, 0] },
    ],
    details: [],
  },
  {
    solids: [
      { kind: 'drum', radius: 0.5, height: 0.66, at: [-0.5, 0, 0], bands: 2 },
      { kind: 'drum', radius: 0.36, height: 0.44, at: [0.72, 0, 0.1], bands: 1 },
    ],
    details: [],
  },
];

interface Outline {
  object: Group;
  /** `reveal` is how much of the drawing the pen has finished, 0 to 1. */
  show: (frame: number, reveal: number) => void;
}

function createOutline(lines: readonly Polyline[], material: LineMaterial, seed: number): Outline {
  const object = new Group();
  const frames = Array.from({ length: FRAMES }, (_, i) => {
    const geometry = new LineSegmentsGeometry();
    const positions = sketch(lines, { seed: seed * 31 + i });
    geometry.setPositions(positions);
    const mesh = new LineSegments2(geometry, material);
    // Layers move apart and the group turns; culling by stale bounds clips them.
    mesh.frustumCulled = false;
    object.add(mesh);
    return { mesh, geometry, segments: positions.length / 6 };
  });
  return {
    object,
    show(frame, reveal) {
      frames.forEach(({ mesh, geometry, segments }, i) => {
        mesh.visible = i === frame && reveal > 0;
        geometry.instanceCount = Math.ceil(segments * reveal);
      });
    },
  };
}

const ink = (width: number, color = INK) =>
  new LineMaterial({ color: color.getHex(), linewidth: width });

/** Pushed back in depth so the pen lines on its edges always win. */
const fill = () =>
  new MeshBasicMaterial({ color: PAPER, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });

function createLayer(drawing: LayerDrawing, index: number) {
  const group = new Group();
  const tones = { top: fill(), left: fill(), right: fill() };
  const line = ink(1.7);
  const solids: Solid[] = [SLAB, ...drawing.solids];

  const meshes = solids.map((solid) => {
    const [x, y, z] = solid.at;
    const mesh =
      solid.kind === 'box'
        ? new Mesh(new BoxGeometry(...solid.size), [
            tones.right, tones.left, tones.top, tones.left, tones.left, tones.right,
          ])
        : new Mesh(new CylinderGeometry(solid.radius, solid.radius, solid.height, 48), [
            tones.right, tones.top, tones.top,
          ]);
    mesh.position.set(x, y + (solid.kind === 'box' ? solid.size[1] : solid.height) / 2, z);
    mesh.userData.layer = index;
    return mesh;
  });

  const edges = solids.flatMap((s) => (s.kind === 'box' ? boxOutline(s) : drumOutline(s)));
  const body = createOutline([...edges, ...drawing.details], line, index + 1);

  // Each drum's upright edges live in a group that turns to keep facing us.
  const sides = solids.flatMap((solid, i) => {
    if (solid.kind !== 'drum') return [];
    const outline = createOutline(drumSides(solid), line, 100 + index * 10 + i);
    outline.object.position.set(...(solid.at as [number, number, number]));
    return [outline];
  });

  group.add(...meshes, body.object, ...sides.map((s) => s.object));

  return {
    group,
    meshes,
    /** `highlight` inverts the layer to solid ink, like a pressed skill chip. */
    paint(reveal: number, highlight: number) {
      for (const key of ['top', 'left', 'right'] as const) {
        tones[key].color.copy(PAPER).lerp(TONES[key], reveal).lerp(INK, highlight);
      }
      line.color.copy(INK).lerp(PAPER, highlight);
    },
    show(frame: number, reveal: number) {
      for (const outline of [body, ...sides]) outline.show(frame, reveal);
    },
    faceCamera(yaw: number) {
      for (const side of sides) side.object.rotation.y = -yaw;
    },
  };
}

export interface ModelOptions {
  canvas: HTMLCanvasElement;
  reducedMotion: boolean;
  onPick: (layer: number) => void;
  /** Vertical position of each layer in CSS pixels, for the HTML labels. */
  onLayout: (tops: number[]) => void;
}

export interface Model {
  select: (layer: number | null) => void;
  hover: (layer: number | null) => void;
  setPlaying: (playing: boolean) => void;
  setVisible: (visible: boolean) => void;
}

export function createModel({ canvas, reducedMotion, onPick, onLayout }: ModelOptions): Model {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 60);
  const root = new Group();
  scene.add(root);

  const layers = DRAWINGS.map(createLayer);
  root.add(...layers.map((l) => l.group));

  const wire = ink(1.3, PENCIL);
  const lanes = LANES.map(([x, , z], i) => {
    const outline = createOutline(dashes([x, 1, z], [x, 0, z], 26), wire, 200 + i);
    root.add(outline.object);
    return outline;
  });

  const shadowLines = Array.from({ length: 13 }, (_, i): Polyline => {
    const x = -1.5 + i * 0.27;
    return [[x - 0.25, 0, 1.25], [x + 0.35, 0, -1.25]];
  });
  const shadow = createOutline(shadowLines, ink(1, new Color('#c4c2be')), 300);
  root.add(shadow.object);

  const packetFill = new MeshBasicMaterial({ color: INK });
  const packets = Array.from({ length: 4 }, () => {
    const mesh = new Mesh(new BoxGeometry(0.13, 0.13, 0.13), packetFill);
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  });

  // --- State ---------------------------------------------------------------
  let selected: number | null = null;
  let hovered: number | null = null;
  let playing = !reducedMotion;
  let visible = false;
  let request = 0;
  let last = 0;
  let clock = reducedMotion ? 1000 : 0;
  let heights = layerHeights(layers.length, null);
  let highlights = layers.map(() => 0);
  let drag: { id: number; x: number; startX: number; startY: number } | null = null;
  let spin = 0;
  const yaw = { value: REST_YAW, target: REST_YAW };
  const lean = { x: 0, y: 0, targetX: 0, targetY: 0 };

  const introDone = () => clock > INTRO.delay * layers.length + INTRO.duration;

  // --- Drawing -------------------------------------------------------------
  function update(seconds: number): boolean {
    const ease = (from: number, to: number, rate: number) =>
      reducedMotion ? to : approach(from, to, rate, seconds);

    if (playing || !introDone()) clock += seconds;
    if (!drag) {
      yaw.target += spin * seconds;
      spin = ease(spin, 0, 3);
    }
    yaw.value = ease(yaw.value, yaw.target, 10);
    lean.x = ease(lean.x, lean.targetX, 4);
    lean.y = ease(lean.y, lean.targetY, 4);

    const targets = layerHeights(layers.length, selected);
    heights = heights.map((h, i) => ease(h, targets[i], 7));
    const wanted = layers.map((_, i) => (i === selected ? 1 : i === hovered ? 0.12 : 0));
    highlights = highlights.map((h, i) => ease(h, wanted[i], 10));

    const turn = yaw.value + lean.x;
    root.rotation.set(REST_PITCH + lean.y, turn, 0);

    const frame = playing ? Math.floor(clock / FRAME_SECONDS) % FRAMES : 0;
    layers.forEach((layer, i) => {
      // Built from the database up, so the last layer starts first.
      const reveal = stagger(clock, layers.length - 1 - i, INTRO.delay, INTRO.duration);
      layer.group.position.y = heights[i] + (1 - reveal) * 0.5;
      layer.paint(reveal, highlights[i]);
      layer.show(frame, reveal);
      layer.faceCamera(turn);
    });

    const top = heights[0];
    const bottom = heights[heights.length - 1];
    const wiring = stagger(clock, layers.length, INTRO.delay, INTRO.duration);
    for (const lane of lanes) {
      lane.object.position.y = bottom;
      lane.object.scale.y = top - bottom;
      lane.show(frame, wiring);
    }
    shadow.object.position.y = bottom - 0.5;
    shadow.show(frame, wiring);

    // Requests go down one lane, responses come back up the other.
    packets.forEach((packet, i) => {
      const t = (clock / PACKET_SECONDS + i / packets.length) % 1;
      const down = t < 0.5;
      const travel = down ? t * 2 : 2 - t * 2;
      const [x, , z] = LANES[down ? 0 : 1];
      packet.visible = wiring === 1;
      packet.position.set(x, top + (bottom - top) * travel, z);
    });

    return (
      playing ||
      !introDone() ||
      drag !== null ||
      spin !== 0 ||
      yaw.value !== yaw.target ||
      lean.x !== lean.targetX ||
      lean.y !== lean.targetY ||
      heights.some((h, i) => h !== targets[i]) ||
      highlights.some((h, i) => h !== wanted[i])
    );
  }

  const probe = new Vector3();
  function reportLayout() {
    onLayout(
      layers.map((layer) => {
        probe.set(0, layer.group.position.y, 0).applyEuler(root.rotation).project(camera);
        return ((1 - probe.y) / 2) * canvas.clientHeight;
      }),
    );
  }

  function tick(now: number) {
    request = 0;
    // A long gap means the tab was away; do not fast-forward through it.
    const seconds = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    const moving = update(seconds);
    renderer.render(scene, camera);
    reportLayout();
    if (moving && visible) request = requestAnimationFrame(tick);
    else last = 0;
  }

  function wake() {
    if (!request && visible) request = requestAnimationFrame(tick);
  }

  // --- Size ----------------------------------------------------------------
  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Fit the model's height, or its diagonal when the canvas is narrow. The
    // shift leaves the right-hand side free for the labels.
    const halfTan = Math.tan((camera.fov * Math.PI) / 360);
    camera.position.set(0, 0.1, Math.max(3.35 / halfTan, 2.5 / (halfTan * camera.aspect)));
    camera.setViewOffset(width, height, Math.min(60, width * 0.12), 0, width, height);
    wake();
  }).observe(canvas);

  // --- Pointer -------------------------------------------------------------
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const targets = layers.flatMap((l) => l.meshes);

  function layerAt(event: PointerEvent): number | null {
    const box = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    raycaster.setFromCamera(pointer, camera);
    return (raycaster.intersectObjects(targets, false)[0]?.object.userData.layer as number) ?? null;
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || drag) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, startX: event.clientX, startY: event.clientY };
    spin = 0;
    wake();
  });

  canvas.addEventListener('pointermove', (event) => {
    if (drag) {
      if (event.pointerId !== drag.id) return;
      const moved = (event.clientX - drag.x) * 0.009;
      yaw.target += moved;
      if (!reducedMotion) spin = moved * 18;
      drag = { ...drag, x: event.clientX };
    } else {
      hovered = layerAt(event);
      canvas.style.cursor = hovered === null ? 'grab' : 'pointer';
    }
    wake();
  });

  canvas.addEventListener('pointerup', (event) => {
    if (event.pointerId !== drag?.id) return;
    const isClick = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6;
    drag = null;
    if (isClick) {
      spin = 0;
      const layer = layerAt(event);
      if (layer !== null) onPick(layer);
    }
    wake();
  });

  canvas.addEventListener('pointercancel', () => {
    drag = null;
    wake();
  });

  canvas.addEventListener('pointerleave', () => {
    hovered = null;
    wake();
  });

  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (event) => {
        if (!playing) return;
        lean.targetX = (event.clientX / window.innerWidth - 0.5) * 0.3;
        lean.targetY = (event.clientY / window.innerHeight - 0.5) * 0.12;
        wake();
      },
      { passive: true },
    );
  }

  return {
    select(layer) {
      selected = layer;
      wake();
    },
    hover(layer) {
      hovered = layer;
      wake();
    },
    setPlaying(next) {
      playing = next;
      wake();
    },
    setVisible(next) {
      visible = next;
      if (next) wake();
      else if (request) {
        cancelAnimationFrame(request);
        request = 0;
        last = 0;
      }
    },
  };
}
