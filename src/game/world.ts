import * as THREE from 'three';
import type { Actor } from './escort';
import { Bear, VETERAN } from './bear';
import { createTerrain, heightAt, LAKE, noise, SHELTERS, trailDistance, WORLD_RADIUS, ZONES, type ZoneId } from './terrain';
import { box, build, cone, cylinder, merge, outlineMaterial, part, random, sceneryMaterial, sphere, toonMaterial } from './toon';

export interface Collider {
  x: number;
  z: number;
  r: number;
  /** Radius of whatever can hide the bear from the camera: foliage, walls. */
  hides?: number;
}

/** The five loose pages of Gus's first-day schedule. */
export const PAGE_SPOTS: [number, number][] = [[-15, -13], [19, -14], [15, 24], [-23, -27], [-24, 16]];

const WOOD = 0xb06a3b;
const DARK_WOOD = 0x7a4327;
const VIOLET = 0x5b21a6;
const YELLOW = 0xffe100;
const CYAN = 0x2fdcec;
const CREAM = 0xfff1d6;

function gable(width: number, height: number, depth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape([new THREE.Vector2(-width / 2, 0), new THREE.Vector2(width / 2, 0), new THREE.Vector2(0, height)]);
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
}

function house(w: number, h: number, d: number, wall: number, roof: number): THREE.BufferGeometry[] {
  const rise = w * 0.42;
  const pitch = Math.atan2(rise, w / 2);
  const slab = Math.hypot(rise, w / 2) + 0.7;
  const parts = [
    part(box, wall, { p: [0, h / 2, 0], s: [w, h, d] }),
    part(gable(w, rise, d), wall, { p: [0, h, 0] }),
    part(box, DARK_WOOD, { p: [0, 0.95, d / 2 + 0.03], s: [1.3, 1.9, 0.12] }),
    part(sphere, YELLOW, { p: [0.42, 0.95, d / 2 + 0.13], s: 0.07 })
  ];
  for (const side of [-1, 1]) {
    parts.push(
      part(box, roof, { p: [side * (w / 4 + 0.14), h + rise / 2 + 0.02, 0], r: [0, 0, -side * pitch], s: [slab, 0.22, d + 1] }),
      part(box, 0xffe9a3, { p: [side * w * 0.33, h * 0.58, d / 2 + 0.03], s: [0.8, 0.8, 0.1] }),
      part(box, DARK_WOOD, { p: [side * w * 0.33, h * 0.58, d / 2 + 0.08], s: [0.8, 0.07, 0.06] })
    );
  }
  for (let y = 0.35; y < h; y += 0.5) parts.push(part(box, DARK_WOOD, { p: [0, y, 0], s: [w + 0.05, 0.05, d + 0.05] }));
  return parts;
}

function flag(x: number, height: number, color: number): THREE.BufferGeometry[] {
  return [
    part(cylinder, 0xe9e2f2, { p: [x, height / 2, 0], s: [0.07, height, 0.07] }),
    part(sphere, YELLOW, { p: [x, height, 0], s: 0.14 }),
    part(box, color, { p: [x + 0.85, height - 0.62, 0], r: [0, 0.12, 0], s: [1.6, 0.95, 0.06] }),
    part(sphere, YELLOW, { p: [x + 0.85, height - 0.62, 0.04], s: [0.24, 0.24, 0.04] })
  ];
}

function tent(color: number): THREE.BufferGeometry[] {
  return [
    part(gable(3.4, 2.4, 3.6), color),
    part(gable(1.4, 1.7, 0.1), 0x2a1640, { p: [0, 0, 1.82] }),
    part(cylinder, DARK_WOOD, { p: [0, 1.25, 1.95], s: [0.06, 2.6, 0.06] })
  ];
}

function signpost(): THREE.BufferGeometry[] {
  return [
    part(cylinder, DARK_WOOD, { p: [0, 1, 0], s: [0.1, 2, 0.1] }),
    part(box, WOOD, { p: [0.1, 1.75, 0.06], r: [0, 0, 0.05], s: [1.5, 0.5, 0.12] }),
    part(box, YELLOW, { p: [0.1, 1.75, 0.13], r: [0, 0, 0.05], s: [1.2, 0.22, 0.03] })
  ];
}

function softDot(color: string): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(32, 32, 2, 32, 32, 32);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

/** Slanted yellow banner, straight from the Low Code Bearded Bear visual identity. */
function drawLabel(sprite: THREE.Sprite, text: string): void {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  const font = '800 60px "Segoe UI", system-ui, sans-serif';
  context.font = font;
  canvas.width = Math.ceil(context.measureText(text).width) + 110;
  canvas.height = 108;
  const w = canvas.width;
  context.fillStyle = '#1b0f26';
  context.beginPath();
  context.moveTo(20, 0); context.lineTo(w, 0); context.lineTo(w - 20, 108); context.lineTo(0, 108);
  context.fill();
  context.fillStyle = '#ffe100';
  context.beginPath();
  context.moveTo(27, 8); context.lineTo(w - 10, 8); context.lineTo(w - 27, 100); context.lineTo(10, 100);
  context.fill();
  context.fillStyle = '#2a1050';
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, w / 2, 57);
  sprite.material.map?.dispose();
  sprite.material.map = new THREE.CanvasTexture(canvas);
  sprite.material.map.colorSpace = THREE.SRGBColorSpace;
  sprite.material.needsUpdate = true;
}

/** Widest branches of a tree, before scaling. */
const TREE_FOOTPRINT = 1.65;

export class World {
  readonly group = new THREE.Group();
  readonly colliders: Collider[] = [];
  readonly gus = new Bear(VETERAN);
  readonly gusActor: Actor = { bear: this.gus, collider: { x: 3.2, z: -1.5, r: 0.7 }, away: false };
  /** Follows Gus when he shows the way. */
  readonly gusPosition = this.gus.root.position.set(3.2, 0, -1.5);
  readonly boards = new Map<ZoneId, THREE.Vector3>();
  private readonly marker: THREE.Group;
  private readonly pages: THREE.Group[] = [];
  private readonly labels = new Map<ZoneId, THREE.Sprite>();
  private readonly flames: THREE.Mesh[] = [];
  private readonly steam: { sprite: THREE.Sprite; origin: THREE.Vector3; offset: number }[] = [];
  private readonly clouds: THREE.Object3D[] = [];
  private readonly water: THREE.Mesh;
  private readonly rng = random(7);

  constructor() {
    this.group.add(createTerrain());

    this.water = new THREE.Mesh(
      new THREE.CircleGeometry(LAKE.r * 1.05, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x35bfe0, transparent: true, opacity: 0.82 })
    );
    this.water.position.set(LAKE.x, LAKE.level, LAKE.z);
    this.group.add(this.water);

    this.buildCamp();
    this.buildCareer();
    this.buildBenefits();
    this.buildCompensation();
    this.buildCulture();
    this.buildSafety();
    this.buildSummit();
    this.buildForest();
    this.buildClouds();

    for (const zone of ZONES) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false }));
      sprite.position.set(zone.x, heightAt(zone.x, zone.z) + (zone.id === 'safety' ? 14.5 : zone.id === 'camp' ? 9.5 : 8), zone.z);
      this.labels.set(zone.id, sprite);
      this.group.add(sprite);
    }

    this.gus.setBeard(1);
    this.gus.showBadge(true);
    this.gusPosition.y = heightAt(this.gusPosition.x, this.gusPosition.z);
    this.group.add(this.gus.root);
    this.colliders.push(this.gusActor.collider);

    this.marker = build([
      part(new THREE.CapsuleGeometry(0.13, 0.42, 4, 10), YELLOW, { p: [0, 0.35, 0] }),
      part(sphere, YELLOW, { p: [0, -0.22, 0], s: 0.15 })
    ], 0.05);
    this.group.add(this.marker);

    PAGE_SPOTS.forEach(([x, z]) => {
      const page = new THREE.Group();
      const sheet = build([
        part(box, CREAM, { s: [0.75, 1, 0.05] }),
        part(box, VIOLET, { p: [0, 0.32, 0.035], s: [0.55, 0.1, 0.02] }),
        ...[0.1, -0.06, -0.22].map(y => part(box, 0x9a86b8, { p: [0, y, 0.035], s: [0.55, 0.05, 0.02] }))
      ], 0.035);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.55, 16, 14, 1, true),
        new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false, fog: false })
      );
      beam.position.y = 7;
      page.add(sheet, beam);
      page.position.set(x, heightAt(x, z) + 1.1, z);
      page.visible = false;
      this.pages.push(page);
      this.group.add(page);
    });
  }

  private place(object: THREE.Object3D, x: number, z: number, turn = 0, radius = 0): THREE.Object3D {
    object.position.set(x, heightAt(x, z), z);
    object.rotation.y = turn;
    this.group.add(object);
    const hides = radius > 1.7 ? radius : undefined;
    if (radius) this.colliders.push({ x, z, r: radius, hides });
    if (hides) {
      const footprint = hides / object.scale.x;
      object.traverse(child => {
        if (!(child instanceof THREE.Mesh)) return;
        child.material = child.material === toonMaterial ? sceneryMaterial(footprint) : outlineMaterial(child.material.userData.thickness, footprint);
      });
    }
    return object;
  }

  private board(id: ZoneId, x: number, z: number, turn = 0): void {
    this.place(build(signpost()), x, z, turn, 0.3);
    this.boards.set(id, new THREE.Vector3(x, heightAt(x, z), z));
  }

  private buildCamp(): void {
    this.place(build(house(6.4, 2.8, 5, WOOD, VIOLET), 0.045), -9, -7, 0.55, 3.7);
    this.place(build(house(4.6, 2.4, 4, 0x8c5ac8, 0x2b1550), 0.045), 11, -8, -0.6, 2.9);
    this.place(build(tent(0xff8a3d), 0.04), 12, 4, -1.2, 2);
    this.place(build(tent(0x21b8c7), 0.04), -12, 5, 1.1, 2);
    this.place(build(flag(0, 7, VIOLET)), 0, -9, 0, 0.35);
    const table = [part(box, WOOD, { p: [0, 0.85, 0], s: [2.4, 0.14, 1.1] })];
    for (const side of [-1, 1]) {
      table.push(
        part(box, WOOD, { p: [0, 0.48, side * 0.95], s: [2.4, 0.12, 0.42] }),
        part(box, DARK_WOOD, { p: [side * 0.8, 0.42, 0], s: [0.14, 0.84, 1.9] })
      );
    }
    this.place(build(table), 7, 9, 0.5, 1.4);
    const crate = [part(box, WOOD, { p: [0, 0.45, 0], s: 0.9 }), part(box, DARK_WOOD, { p: [0, 0.45, 0], s: [0.94, 0.14, 0.94] })];
    this.place(build(crate), 7.4, -5, 0.3, 0.65);
    this.board('camp', -4.4, 1.5, 0.4);
  }

  private buildCareer(): void {
    const arch = [-2.4, 2.4].map(x => part(cylinder, DARK_WOOD, { p: [x, 2, 0], s: [0.24, 4, 0.24] }));
    arch.push(
      part(box, WOOD, { p: [0, 4, 0], s: [6, 0.8, 0.3] }),
      part(box, YELLOW, { p: [0, 4, 0.17], s: [4.6, 0.34, 0.04] })
    );
    this.place(build(arch, 0.045), -34, -42, Math.PI / 6);
    this.colliders.push({ x: -36.1, z: -40.8, r: 0.4 }, { x: -31.9, z: -43.2, r: 0.4 });
    this.board('career', -30, -38, 0.3);
    SHELTERS.forEach((shelter, i) => {
      this.place(build(house(3.2, 1.7, 2.8, WOOD, [CYAN, 0xff8a3d, VIOLET][i]), 0.04), shelter.x, shelter.z, i * 1.4 + 0.6, 2);
      this.place(build(flag(0, 4.5, [CYAN, 0xff8a3d, VIOLET][i])), shelter.x + 2.6, shelter.z + 1.2, 0.4);
    });
  }

  private buildBenefits(): void {
    const steam = softDot('rgba(255,255,255,0.75)');
    for (const [x, z, r] of [[72, -22, 4], [78, -13, 2.8], [66, -13, 2.4]]) {
      const pool = new THREE.Mesh(new THREE.CircleGeometry(r, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4fe3dc }));
      this.place(pool, x, z).position.y += 0.22;
      const stones: THREE.BufferGeometry[] = [];
      const count = Math.round(r * 5);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const s = 0.45 + this.rng() * 0.3;
        stones.push(part(new THREE.DodecahedronGeometry(1), i % 2 ? 0x8b7bb0 : 0xa79ac6, { p: [Math.cos(a) * r, 0.12, Math.sin(a) * r], r: [a, a * 2, 0], s: [s, s * 0.8, s] }));
      }
      this.place(build(stones), x, z);
      for (let i = 0; i < 5; i++) {
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: steam, transparent: true, depthWrite: false, opacity: 0.4 }));
        const a = this.rng() * Math.PI * 2;
        this.steam.push({ sprite, origin: new THREE.Vector3(x + Math.cos(a) * r * 0.6, heightAt(x, z) + 0.4, z + Math.sin(a) * r * 0.6), offset: this.rng() });
        this.group.add(sprite);
      }
    }
    this.place(build(house(5, 2.4, 4, 0xe8a06a, 0x178f9b), 0.045), 80, -23, -0.8, 3);
    this.board('benefits', 63, -18, -0.9);
  }

  private buildCompensation(): void {
    [[58, 50, 1.25], [66, 51, 1], [68, 43, 0.85]].forEach(([x, z, s]) => {
      const hive = [2.1, 1.9, 1.5, 1].map((r, i) => part(new THREE.TorusGeometry(r * 0.62, 0.52, 8, 18), i % 2 ? 0xffc23d : 0xffae1f, { p: [0, 0.5 + i * 0.86, 0], r: [Math.PI / 2, 0, 0] }));
      hive.push(
        part(sphere, 0xffc23d, { p: [0, 3.65, 0], s: [0.75, 0.5, 0.75] }),
        part(sphere, 0x3a1b0e, { p: [0, 0.95, 1.62], s: [0.42, 0.5, 0.2] })
      );
      const object = build(hive, 0.045);
      object.scale.setScalar(s);
      this.place(object, x, z, -2.4, 2 * s);
    });
    for (const [x, z] of [[57, 42], [55.6, 44], [58.6, 40.6]]) {
      this.place(build([
        part(cylinder, 0xf39a1d, { p: [0, 0.55, 0], s: [0.55, 1.1, 0.55] }),
        part(cylinder, CREAM, { p: [0, 1.14, 0], s: [0.6, 0.16, 0.6] }),
        part(box, CREAM, { p: [0, 0.55, 0.5], s: [0.6, 0.4, 0.14] })
      ]), x, z, -2.2, 0.7);
    }
    this.board('compensation', 54, 37, -2.4);
  }

  private buildCulture(): void {
    const [x, z] = [-22, 66];
    const fire: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      fire.push(part(sphere, 0x8b7bb0, { p: [Math.cos(a) * 1.3, 0.12, Math.sin(a) * 1.3], s: [0.34, 0.27, 0.34] }));
      if (i < 5) fire.push(part(cylinder, DARK_WOOD, { p: [Math.cos(a) * 0.4, 0.42, Math.sin(a) * 0.4], r: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], s: [0.13, 1.3, 0.13] }));
    }
    this.place(build(fire), x, z, 0, 1.6);
    for (const [color, r, h] of [[0xff5a1f, 0.62, 1.9], [0xffa51f, 0.44, 1.4], [0xfff07a, 0.24, 0.85]]) {
      const flame = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color, fog: false }));
      flame.position.set(x, heightAt(x, z) + 0.3, z);
      this.flames.push(flame);
      this.group.add(flame);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      this.place(build([
        part(cylinder, WOOD, { p: [0, 0.4, 0], r: [0, 0, Math.PI / 2], s: [0.4, 2.4, 0.4] }),
        part(cylinder, CREAM, { p: [0, 0.4, 0], r: [0, 0, Math.PI / 2], s: [0.32, 2.46, 0.32] })
      ]), x + Math.cos(a) * 4.4, z + Math.sin(a) * 4.4, -a + Math.PI / 2, 0.9);
    }
    this.place(build(tent(0xe64c8d), 0.04), -31, 70, 1.4, 2);
    this.place(build(tent(YELLOW), 0.04), -17, 75, 3.4, 2);
    this.board('culture', -17, 58, 0.2);
  }

  private buildSafety(): void {
    const tower: THREE.BufferGeometry[] = [];
    for (const [x, z] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) {
      tower.push(part(cylinder, DARK_WOOD, { p: [x * 1.1, 3.6, z * 1.1], r: [-z * 0.035, 0, x * 0.035], s: [0.2, 7.4, 0.2] }));
    }
    for (const y of [2, 4.4]) {
      for (const side of [-1, 1]) {
        tower.push(
          part(box, WOOD, { p: [0, y, side * 1.9], r: [0, 0, side * 0.5], s: [4.2, 0.18, 0.12] }),
          part(box, WOOD, { p: [side * 1.9, y, 0], r: [side * 0.5, 0, 0], s: [0.12, 0.18, 4.2] })
        );
      }
    }
    tower.push(
      part(box, WOOD, { p: [0, 7.3, 0], s: [5.2, 0.3, 5.2] }),
      part(box, 0xffe9a3, { p: [0, 8.8, 0], s: [3.3, 1.2, 3.3] }),
      part(box, WOOD, { p: [0, 7.9, 0], s: [3.5, 1, 3.5] }),
      part(new THREE.ConeGeometry(1, 1, 4), VIOLET, { p: [0, 10.3, 0], r: [0, Math.PI / 4, 0], s: [3.7, 1.9, 3.7] })
    );
    for (const side of [-1, 1]) {
      tower.push(
        part(box, DARK_WOOD, { p: [0, 8.1, side * 2.5], s: [5.1, 0.12, 0.1] }),
        part(box, DARK_WOOD, { p: [side * 2.5, 8.1, 0], s: [0.1, 0.12, 5.1] })
      );
    }
    for (let y = 0.4; y < 7.2; y += 0.5) tower.push(part(box, CREAM, { p: [0, y, 2.25], s: [0.8, 0.08, 0.08] }));
    this.place(build(tower, 0.05), -76, 6, Math.PI / 2, 2.6);
    this.board('safety', -69, 10, 1);
  }

  private buildSummit(): void {
    this.place(build(flag(0, 9, YELLOW).concat([
      part(new THREE.DodecahedronGeometry(1), 0x8b7bb0, { p: [0, 0.3, 0], s: [1.5, 0.7, 1.3] }),
      part(new THREE.DodecahedronGeometry(1), 0xa79ac6, { p: [0.1, 0.9, 0], s: [1, 0.5, 0.9] })
    ]), 0.05), 0, -93.5, 0, 1.5);
    this.board('summit', 3, -89, -0.4);
  }

  private free(x: number, z: number, margin: number): boolean {
    if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 3) return false;
    if (ZONES.some(zone => Math.hypot(x - zone.x, z - zone.z) < zone.r * 0.92 + margin)) return false;
    if (SHELTERS.some(s => Math.hypot(x - s.x, z - s.z) < s.r + 1)) return false;
    if (PAGE_SPOTS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3)) return false;
    return trailDistance(x, z) > 2.4 + margin;
  }

  private scatter(parts: THREE.BufferGeometry[], spots: { x: number; z: number; s: number }[], outline: number, tints?: number[], footprint = 0): void {
    const geometry = merge(parts);
    const matrix = new THREE.Matrix4();
    const up = new THREE.Vector3(0, 1, 0);
    const fill = footprint ? sceneryMaterial(footprint) : toonMaterial;
    const materials = outline ? [fill, outlineMaterial(outline, footprint)] : [fill];
    materials.forEach((material, layer) => {
      const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
      spots.forEach(({ x, z, s }, i) => {
        matrix.compose(new THREE.Vector3(x, heightAt(x, z) - 0.08, z), new THREE.Quaternion().setFromAxisAngle(up, x * 3 + z), new THREE.Vector3(s, s, s));
        mesh.setMatrixAt(i, matrix);
        if (!layer && tints) mesh.setColorAt(i, new THREE.Color(tints[i % tints.length]));
      });
      mesh.castShadow = !layer && outline > 0;
      this.group.add(mesh);
    });
  }

  private buildForest(): void {
    const pines: { x: number; z: number; s: number }[] = [];
    const rounds: typeof pines = [];
    const rocks: typeof pines = [];
    const flowers: typeof pines = [];
    const grass: typeof pines = [];
    const pick = (): [number, number] => {
      const a = this.rng() * Math.PI * 2;
      const r = Math.sqrt(this.rng()) * (WORLD_RADIUS + 8);
      return [Math.cos(a) * r, Math.sin(a) * r];
    };
    for (let i = 0; i < 2600 && pines.length + rounds.length < 620; i++) {
      const [x, z] = pick();
      const h = heightAt(x, z);
      if (h > 26 || noise(x * 0.05 + 9, z * 0.05) < 0.34 + h * 0.008 || !this.free(x, z, 1)) continue;
      const s = 0.8 + this.rng() * 0.7;
      const pine = h > 8 || noise(x * 0.04, z * 0.04 + 30) > 0.45;
      (pine ? pines : rounds).push({ x, z, s });
      this.colliders.push({ x, z, r: 0.45 * s });
    }
    for (let i = 0; i < 150; i++) {
      const [x, z] = pick();
      if (!this.free(x, z, 0.5)) continue;
      const s = 0.35 + this.rng() ** 2 * 1.3;
      rocks.push({ x, z, s });
      if (s > 0.6) this.colliders.push({ x, z, r: s * 0.95 });
    }
    for (let i = 0; i < 3400; i++) {
      const [x, z] = pick();
      const h = heightAt(x, z);
      if (h > 13 || h < LAKE.level + 0.4 || trailDistance(x, z) < 2.2 || Math.hypot(x, z) < 11) continue;
      if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r * 1.25) continue;
      (i % 4 ? grass : flowers).push({ x, z, s: 0.7 + this.rng() * 0.6 });
    }

    this.scatter([
      part(cylinder, 0x8a5230, { p: [0, 0.7, 0], s: [0.24, 1.6, 0.24] }),
      part(cone, 0x2f8f6b, { p: [0, 2.2, 0], s: [1.55, 2.2, 1.55] }),
      part(cone, 0x38a274, { p: [0, 3.4, 0], s: [1.2, 1.9, 1.2] }),
      part(cone, 0x49b87f, { p: [0, 4.5, 0], s: [0.8, 1.6, 0.8] })
    ], pines, 0.05, [0xffffff, 0xd8f0e0, 0xeaffd0, 0xc9dcf5], TREE_FOOTPRINT);
    this.scatter([
      part(cylinder, 0x8a5230, { p: [0, 0.9, 0], s: [0.24, 2, 0.24] }),
      part(new THREE.IcosahedronGeometry(1, 1), 0xffffff, { p: [0, 2.8, 0], s: [1.45, 1.3, 1.45] }),
      part(new THREE.IcosahedronGeometry(1, 1), 0xf0f0f0, { p: [0.8, 2.2, 0.3], s: 0.8 }),
      part(new THREE.IcosahedronGeometry(1, 1), 0xf0f0f0, { p: [-0.75, 2.35, -0.2], s: 0.85 })
    ], rounds, 0.05, [0xffa23a, 0x8ccf4d, 0xff7a4a, 0xffc53d, 0xb56be0], TREE_FOOTPRINT);
    this.scatter([part(new THREE.DodecahedronGeometry(1), 0x9c8fc0, { p: [0, 0.35, 0], s: [1, 0.75, 0.9] })], rocks, 0.045, undefined, 1);
    this.scatter([
      part(cylinder, 0x4f9f5c, { p: [0, 0.18, 0], s: [0.025, 0.4, 0.025] }),
      part(new THREE.IcosahedronGeometry(1, 0), 0xffffff, { p: [0, 0.42, 0], s: [0.14, 0.09, 0.14] })
    ], flowers, 0, [0xffe100, 0x9ff3ff, 0xd9a3ff, 0xffffff]);
    this.scatter([-0.14, 0, 0.15].map((x, i) =>
      part(new THREE.ConeGeometry(0.06, 0.45, 3), 0x5fae55, { p: [x, 0.2, i * 0.06], r: [0, i, -x * 1.6] })), grass, 0);
  }

  private buildClouds(): void {
    for (let i = 0; i < 9; i++) {
      const puffs = [0, 1, 2, 3].map(j => part(new THREE.IcosahedronGeometry(1, 1), j % 2 ? 0xffffff : 0xffe6f3, {
        p: [(j - 1.5) * 4.2, this.rng() * 1.6, this.rng() * 3], s: [4 + this.rng() * 2, 2 + this.rng() * 1.2, 3 + this.rng()]
      }));
      const cloud = new THREE.Mesh(merge(puffs), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: 0.88 }));
      const a = (i / 9) * Math.PI * 2;
      cloud.position.set(Math.cos(a) * (70 + this.rng() * 70), 50 + this.rng() * 20, Math.sin(a) * (70 + this.rng() * 70));
      this.clouds.push(cloud);
      this.group.add(cloud);
    }
  }

  setLabels(names: Record<ZoneId, string>): void {
    this.labels.forEach((sprite, id) => drawLabel(sprite, names[id]));
  }

  showPages(visible: boolean, collected: number[]): void {
    this.pages.forEach((page, i) => { page.visible = visible && !collected.includes(i); });
  }

  isPageVisible(index: number): boolean {
    return this.pages[index].visible;
  }

  showMarker(visible: boolean): void {
    this.marker.visible = visible;
  }

  update(time: number, dt: number, player: THREE.Vector3): void {
    if (!this.gusActor.away) {
      this.gus.update(dt, { speed: 0, airborne: false, swimming: false });
      const near = player.distanceTo(this.gusPosition) < 14;
      const target = near ? Math.atan2(player.x - this.gusPosition.x, player.z - this.gusPosition.z) : 0;
      const turn = Math.atan2(Math.sin(target - this.gus.root.rotation.y), Math.cos(target - this.gus.root.rotation.y));
      this.gus.root.rotation.y += turn * (1 - Math.exp(-dt * 5));
    }

    this.marker.position.set(this.gusPosition.x, this.gusPosition.y + 3.35 + Math.sin(time * 3) * 0.12, this.gusPosition.z);
    this.marker.rotation.y = time * 1.6;
    this.pages.forEach((page, i) => {
      page.children[0].position.y = Math.sin(time * 2 + i) * 0.14;
      page.children[0].rotation.y = time * 1.3 + i;
    });
    this.flames.forEach((flame, i) => {
      flame.scale.set(1 + Math.sin(time * 9 + i * 2) * 0.08, 1 + Math.sin(time * 13 + i) * 0.17, 1 + Math.cos(time * 8 + i) * 0.08);
      flame.rotation.y = time * (i + 1);
    });
    for (const { sprite, origin, offset } of this.steam) {
      const life = (time * 0.22 + offset) % 1;
      sprite.position.set(origin.x + Math.sin(time + offset * 9) * 0.3, origin.y + life * 3.4, origin.z);
      sprite.scale.setScalar(1 + life * 2.6);
      sprite.material.opacity = Math.sin(life * Math.PI) * 0.5;
    }
    this.clouds.forEach((cloud, i) => {
      cloud.position.x += dt * (0.8 + i * 0.07);
      if (cloud.position.x > 170) cloud.position.x = -170;
    });
    this.water.position.y = LAKE.level + Math.sin(time * 0.9) * 0.04;
    this.labels.forEach(sprite => {
      const distance = Math.hypot(player.x - sprite.position.x, player.z - sprite.position.z);
      const size = 1 + Math.min(distance, 150) / 42;
      const image = sprite.material.map?.image as HTMLCanvasElement | undefined;
      if (image) sprite.scale.set((image.width / image.height) * 1.05 * size, 1.05 * size, 1);
    });
  }
}
