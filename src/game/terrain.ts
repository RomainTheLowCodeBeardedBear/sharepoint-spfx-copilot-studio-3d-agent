import * as THREE from 'three';
import { clamp, lerp, smoothstep } from './toon';

export type ZoneId = 'camp' | 'career' | 'benefits' | 'compensation' | 'culture' | 'safety' | 'summit';

export interface Zone {
  id: ZoneId;
  x: number;
  z: number;
  r: number;
  h: number;
}

/** North is -z: the summit stands right behind the camp, visible from the first second. */
export const ZONES: Zone[] = [
  { id: 'camp', x: 0, z: 0, r: 20, h: 0 },
  { id: 'career', x: -34, z: -42, r: 9, h: 4 },
  { id: 'benefits', x: 72, z: -18, r: 15, h: 3 },
  { id: 'compensation', x: 62, z: 46, r: 14, h: 1.5 },
  { id: 'culture', x: -22, z: 66, r: 13, h: 0.5 },
  { id: 'safety', x: -76, z: 6, r: 10, h: 9 },
  { id: 'summit', x: 0, z: -92, r: 6, h: 43 }
];

export const LAKE = { x: 28, z: 36, r: 15, level: -1.2 };
export const WORLD_RADIUS = 122;

const SUMMIT = ZONES[6];
const SUMMIT_BASE = 72;

const mountain = (x: number, z: number): number =>
  44 * smoothstep(0, 1, 1 - Math.hypot(x - SUMMIT.x, z - SUMMIT.z) / SUMMIT_BASE);

/** Day 30, day 60 and day 90 shelters, on the way up. */
export const SHELTERS = [[-46, -64], [-29, -84], [-15, -74]].map(([x, z]) => ({ x, z, r: 4.5, h: mountain(x, z) }));

const trail = (...points: [number, number][]): THREE.Vector2[] =>
  new THREE.SplineCurve(points.map(p => new THREE.Vector2(...p))).getPoints(36);

/** Every trail starts at the camp. */
export const TRAILS = [
  trail([0, 4], [-16, -20], [-34, -42], [-46, -64], [-29, -84], [-15, -74], [0, -92]),
  trail([0, 0], [36, -8], [72, -18]),
  trail([0, 0], [30, 10], [54, 22], [62, 46]),
  trail([0, 0], [-6, 32], [-22, 66]),
  trail([0, 0], [-38, 12], [-76, 6])
];

export function trailDistance(x: number, z: number): number {
  let best = Infinity;
  for (const points of TRAILS) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const dx = b.x - a.x;
      const dz = b.y - a.y;
      const t = clamp(((x - a.x) * dx + (z - a.y) * dz) / (dx * dx + dz * dz));
      best = Math.min(best, Math.hypot(x - a.x - dx * t, z - a.y - dz * t));
    }
  }
  return best;
}

function hash(x: number, z: number): number {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function noise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const u = smoothstep(0, 1, x - ix);
  const v = smoothstep(0, 1, z - iz);
  return lerp(lerp(hash(ix, iz), hash(ix + 1, iz), u), lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), u), v);
}

function designHeight(x: number, z: number): number {
  const relief = noise(x * 0.035, z * 0.035) * 0.65 + noise(x * 0.09, z * 0.09) * 0.25 + noise(x * 0.2, z * 0.2) * 0.1;
  let h = (relief - 0.45) * 9;
  const climb = mountain(x, z);
  h = h * (1 - climb / 60) + climb;
  h += smoothstep(116, 152, Math.hypot(x, z)) * (14 + noise(x * 0.06, z * 0.06) * 24);
  for (const area of [...ZONES, ...SHELTERS]) {
    h = lerp(area.h, h, smoothstep(area.r * 0.75, area.r * 1.7, Math.hypot(x - area.x, z - area.z)));
  }
  const shore = Math.hypot(x - LAKE.x, z - LAKE.z);
  h = lerp(0, h, smoothstep(LAKE.r, LAKE.r * 1.7, shore));
  return lerp(-3.2, h, smoothstep(LAKE.r * 0.55, LAKE.r * 1.05, shore));
}

const SIZE = 320;
const CELLS = 220;
const STEP = SIZE / CELLS;
const heights = new Float32Array((CELLS + 1) ** 2);
for (let j = 0; j <= CELLS; j++) {
  for (let i = 0; i <= CELLS; i++) heights[j * (CELLS + 1) + i] = designHeight(i * STEP - SIZE / 2, j * STEP - SIZE / 2);
}
const vertex = (i: number, j: number): number => heights[j * (CELLS + 1) + i];

/** Height of the visible triangle under a point, so that feet never sink or float. */
export function heightAt(x: number, z: number): number {
  const gx = clamp((x + SIZE / 2) / STEP, 0, CELLS - 0.001);
  const gz = clamp((z + SIZE / 2) / STEP, 0, CELLS - 0.001);
  const i = Math.floor(gx);
  const j = Math.floor(gz);
  const u = gx - i;
  const v = gz - j;
  const b = vertex(i + 1, j);
  const c = vertex(i, j + 1);
  if (u + v <= 1) {
    const a = vertex(i, j);
    return a + (b - a) * u + (c - a) * v;
  }
  const d = vertex(i + 1, j + 1);
  return d + (c - d) * (1 - u) + (b - d) * (1 - v);
}

const palette = {
  grass: new THREE.Color(0x7fc45a),
  meadow: new THREE.Color(0xb5d65c),
  forest: new THREE.Color(0x4f9f5c),
  trail: new THREE.Color(0xe7bd7c),
  sand: new THREE.Color(0xf2d79a),
  rock: new THREE.Color(0x8b7bb0),
  darkRock: new THREE.Color(0x6a5a94),
  snow: new THREE.Color(0xfdf6ff)
};

export function groundColor(x: number, z: number, h: number, slope: number, out: THREE.Color): THREE.Color {
  const n = noise(x * 0.07 + 40, z * 0.07);
  const grain = noise(x * 0.9, z * 0.9);
  out.copy(palette.grass).lerp(n > 0.5 ? palette.meadow : palette.forest, Math.abs(n - 0.5) * 1.5);
  const rocky = Math.max(smoothstep(12, 20, h + grain * 5), smoothstep(0.75, 1.05, slope));
  out.lerp(grain > 0.5 ? palette.rock : palette.darkRock, rocky);
  if (h + grain * 5 > 33) out.copy(palette.snow);
  const shore = Math.hypot(x - LAKE.x, z - LAKE.z);
  if (shore < LAKE.r * 1.12 + grain * 1.5) out.copy(palette.sand);
  if (trailDistance(x, z) + grain * 0.8 < 2) out.copy(palette.trail);
  const camp = Math.hypot(x, z);
  if (camp < 11) out.lerp(palette.trail, smoothstep(11, 7, camp + grain * 3) * 0.8);
  return out.multiplyScalar(0.94 + grain * 0.1);
}

export function createTerrain(): THREE.Mesh {
  const positions = new Float32Array(CELLS * CELLS * 18);
  const colors = new Float32Array(CELLS * CELLS * 18);
  const color = new THREE.Color();
  let o = 0;
  const triangle = (...points: [number, number][]): void => {
    const p = points.map(([i, j]) => [i * STEP - SIZE / 2, vertex(i, j), j * STEP - SIZE / 2]);
    const x = (p[0][0] + p[1][0] + p[2][0]) / 3;
    const y = (p[0][1] + p[1][1] + p[2][1]) / 3;
    const z = (p[0][2] + p[1][2] + p[2][2]) / 3;
    const slope = (Math.max(p[0][1], p[1][1], p[2][1]) - Math.min(p[0][1], p[1][1], p[2][1])) / STEP;
    // One flat colour per facet on the mountains, blended colours below so that trails keep soft edges.
    const faceted = y > 14;
    if (faceted) groundColor(x, z, y, slope, color);
    for (const point of p) {
      if (!faceted) groundColor(point[0], point[2], point[1], slope, color);
      positions.set(point, o);
      color.toArray(colors, o);
      o += 3;
    }
  };
  for (let j = 0; j < CELLS; j++) {
    for (let i = 0; i < CELLS; i++) {
      triangle([i, j], [i, j + 1], [i + 1, j]);
      triangle([i + 1, j], [i, j + 1], [i + 1, j + 1]);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.receiveShadow = true;
  return mesh;
}
