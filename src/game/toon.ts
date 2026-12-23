import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const steps = [120, 185, 255];
const ramp = new THREE.DataTexture(
  new Uint8Array(steps.flatMap(v => [v, v, v, 255])), steps.length, 1
);
ramp.needsUpdate = true;

export const toonMaterial = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });

/** What the camera looks at. Scenery standing in between fades out. */
export const sightTarget = { value: new THREE.Vector3() };

type Shader = Parameters<THREE.Material['onBeforeCompile']>[0];

/** Dissolves the whole object when its footprint (`radius`, before scaling) crosses the line from the camera to the player. */
function fadeInSight(shader: Shader, radius: number): void {
  shader.uniforms.sightTarget = sightTarget;
  shader.vertexShader = `uniform vec3 sightTarget;\nvarying float vSight;\n${shader.vertexShader}`.replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
    mat4 placed = modelMatrix;
    #ifdef USE_INSTANCING
      placed = modelMatrix * instanceMatrix;
    #endif
    float footprint = ${radius.toFixed(3)} * length(placed[0].xyz);
    vec2 sight = cameraPosition.xz - sightTarget.xz;
    float reach = max(length(sight), 0.001);
    // Stops short of the player, so that trees standing beside them stay visible.
    vec2 from = sightTarget.xz + sight / reach * min(2.0, reach * 0.6);
    vec2 line = cameraPosition.xz - from;
    float along = clamp(dot(placed[3].xz - from, line) / max(dot(line, line), 0.001), 0.0, 1.0);
    vSight = smoothstep(footprint + 0.5, footprint + 1.3, distance(placed[3].xz, from + line * along));`
  );
  shader.fragmentShader = `varying float vSight;\n${shader.fragmentShader}`.replace(
    'void main() {',
    `void main() {
    if (vSight < 0.99 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= vSight) discard;`
  );
}

const sceneries = new Map<number, THREE.MeshToonMaterial>();

/** Same look as `toonMaterial`, for objects big enough to hide the player. */
export function sceneryMaterial(radius: number): THREE.MeshToonMaterial {
  let material = sceneries.get(radius);
  if (!material) {
    material = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
    material.onBeforeCompile = shader => fadeInSight(shader, radius);
    material.customProgramCacheKey = () => `scenery-${radius}`;
    sceneries.set(radius, material);
  }
  return material;
}

const outlines = new Map<string, THREE.MeshBasicMaterial>();

/** Comic-book ink line: the same mesh, inflated along its normals and drawn from the inside. */
export function outlineMaterial(thickness: number, radius = 0): THREE.MeshBasicMaterial {
  const key = `outline-${thickness}-${radius}`;
  let material = outlines.get(key);
  if (!material) {
    material = new THREE.MeshBasicMaterial({ color: 0x1b0f26, side: THREE.BackSide });
    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\ntransformed += normalize(normal) * ${thickness.toFixed(4)};`
      );
      if (radius) fadeInSight(shader, radius);
    };
    material.customProgramCacheKey = () => key;
    material.userData.thickness = thickness;
    outlines.set(key, material);
  }
  return material;
}

type Vec3 = [number, number, number];

export interface Placement {
  p?: Vec3;
  r?: Vec3;
  s?: Vec3 | number;
}

/** Bakes a colour and a transform into a geometry so that many parts can share one draw call. */
export function part(source: THREE.BufferGeometry, color: THREE.ColorRepresentation, at: Placement = {}): THREE.BufferGeometry {
  const geometry = source.index ? source.toNonIndexed() : source.clone();
  for (const name of Object.keys(geometry.attributes)) {
    if (name !== 'position' && name !== 'normal') geometry.deleteAttribute(name);
  }
  const scale: Vec3 = typeof at.s === 'number' ? [at.s, at.s, at.s] : at.s ?? [1, 1, 1];
  geometry.applyMatrix4(new THREE.Matrix4().compose(
    new THREE.Vector3(...(at.p ?? [0, 0, 0])),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...(at.r ?? [0, 0, 0]))),
    new THREE.Vector3(...scale)
  ));
  const c = new THREE.Color(color);
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) c.toArray(colors, i * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts);
  if (!merged) throw new Error('Incompatible geometries');
  parts.forEach(p => p.dispose());
  return merged;
}

export function build(parts: THREE.BufferGeometry[], outline = 0.03): THREE.Group {
  const geometry = merge(parts);
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(geometry, toonMaterial);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  if (outline > 0) group.add(new THREE.Mesh(geometry, outlineMaterial(outline)));
  return group;
}

export const sphere = new THREE.SphereGeometry(1, 20, 14);
export const box = new THREE.BoxGeometry(1, 1, 1);
export const cylinder = new THREE.CylinderGeometry(1, 1, 1, 10);
export const cone = new THREE.ConeGeometry(1, 1, 8);

export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smoothstep = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
