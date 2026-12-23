import * as THREE from 'three';
import { box, build, clamp, cone, cylinder, lerp, outlineMaterial, part, smoothstep, sphere, toonMaterial } from './toon';

export interface BearLook {
  fur: number;
  furLight: number;
  muzzle: number;
  earInner: number;
  beard: number;
  hoodie: number;
  hoodieDark: number;
  glasses: boolean;
}

export const HERO: BearLook = {
  fur: 0xf08a24, furLight: 0xffa53d, muzzle: 0xffcf85, earInner: 0x8f3f1b,
  beard: 0x4a2413, hoodie: 0x4b2a78, hoodieDark: 0x33195a, glasses: true
};

export const VETERAN: BearLook = {
  fur: 0x8d7f86, furLight: 0xa3959b, muzzle: 0xe6d8cf, earInner: 0x5d4a55,
  beard: 0xf4eef5, hoodie: 0x1f8a8f, hoodieDark: 0x14666c, glasses: true
};

export interface BearMotion {
  /** Ground speed in metres per second. */
  speed: number;
  airborne: boolean;
  swimming: boolean;
}

interface Tuft {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  width: number;
  length: number;
  delay: number;
}

/** Chin first, then the cheeks: the beard spreads the way a real one does. */
function beardTufts(): Tuft[] {
  const tufts: Tuft[] = [];
  const rows = [15, 13, 11, 7];
  rows.forEach((count, row) => {
    const spread = 1.42 - row * 0.2;
    for (let i = 0; i < count; i++) {
      const a = (i / (count - 1) - 0.5) * 2 * spread;
      const side = Math.abs(a) / 1.42;
      const front = 1 - smoothstep(0.2, 0.75, Math.abs(a));
      tufts.push({
        position: new THREE.Vector3(
          Math.sin(a) * (0.6 - row * 0.05),
          0.17 - row * 0.06 + side * side * 0.26 - front * 0.06,
          Math.cos(a) * (0.5 - row * 0.05) + front * 0.13
        ),
        rotation: new THREE.Euler(-0.42 * Math.cos(a) + row * 0.12, 0, 0.42 * Math.sin(a)),
        width: 1.2 + front * 0.2,
        length: 0.55 + (1 - side) * 0.38 + row * 0.1,
        delay: side * 0.45 + row * 0.05
      });
    }
  });
  return tufts;
}

function glassesFrame(): THREE.BufferGeometry {
  const rounded = (path: THREE.Path, w: number, h: number, r: number): void => {
    path.moveTo(-w + r, -h);
    path.lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r);
    path.lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h);
    path.lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r);
    path.lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h);
  };
  const shape = new THREE.Shape();
  rounded(shape, 0.215, 0.165, 0.07);
  const hole = new THREE.Path();
  rounded(hole, 0.175, 0.125, 0.05);
  shape.holes.push(hole);
  return new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: false, curveSegments: 5 });
}

export class Bear {
  readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly eyes = new THREE.Group();
  private readonly arms: THREE.Group[] = [];
  private readonly legs: THREE.Group[] = [];
  private readonly beard: THREE.InstancedMesh[] = [];
  private readonly moustache: THREE.Group;
  private readonly stubble: THREE.Group;
  private readonly badge: THREE.Group;
  private readonly tufts = beardTufts();
  private phase = 0;
  private time = Math.random() * 10;
  private cheer = 0;
  private stride = 0;

  constructor(look: BearLook) {
    const ink = 0x1d1220;
    this.root.add(this.body);
    this.body.position.y = 0.62;

    const drawstring = new THREE.CapsuleGeometry(0.022, 0.24, 3, 6);
    this.body.add(build([
      part(sphere, look.hoodie, { p: [0, 0.36, 0], s: [0.6, 0.58, 0.5] }),
      part(cylinder, look.hoodieDark, { p: [0, -0.1, 0], s: [0.5, 0.13, 0.43] }),
      part(new THREE.TorusGeometry(0.34, 0.12, 8, 20), look.hoodieDark, { p: [0, 0.82, -0.03], r: [Math.PI / 2 - 0.12, 0, 0], s: [1.1, 0.95, 1] }),
      part(sphere, look.hoodieDark, { p: [0, 0.7, -0.4], s: [0.36, 0.26, 0.2] }),
      part(sphere, look.hoodieDark, { p: [0, 0.15, 0.34], s: [0.34, 0.17, 0.17] }),
      part(sphere, look.fur, { p: [0, -0.02, -0.5], s: 0.14 })
    ]));
    this.body.add(build([
      part(drawstring, 0xffffff, { p: [-0.13, 0.56, 0.49], r: [-0.3, 0, -0.08] }),
      part(drawstring, 0xffffff, { p: [0.13, 0.56, 0.49], r: [-0.3, 0, 0.08] })
    ], 0.012));

    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.5, 0.62, 0);
      arm.add(build([
        part(new THREE.CapsuleGeometry(0.17, 0.3, 4, 12), look.hoodie, { p: [side * 0.06, -0.2, 0], r: [0, 0, side * 0.2] }),
        part(cylinder, look.hoodieDark, { p: [side * 0.115, -0.44, 0], r: [0, 0, side * 0.2], s: [0.165, 0.09, 0.165] }),
        part(sphere, look.fur, { p: [side * 0.14, -0.57, 0.01], s: [0.16, 0.16, 0.17] })
      ]));
      this.arms.push(arm);
      this.body.add(arm);

      const leg = new THREE.Group();
      leg.position.set(side * 0.25, 0.62, 0);
      leg.add(build([
        part(new THREE.CapsuleGeometry(0.2, 0.2, 4, 12), look.fur, { p: [0, -0.22, 0] }),
        part(sphere, look.fur, { p: [0, -0.48, 0.09], s: [0.22, 0.14, 0.32] })
      ]));
      this.legs.push(leg);
      this.root.add(leg);
    }

    this.head.position.y = 0.82;
    this.body.add(this.head);
    this.head.add(build([
      part(sphere, look.fur, { p: [0, 0.42, 0], s: [0.66, 0.58, 0.56] }),
      part(sphere, look.furLight, { p: [-0.32, 0.27, 0.26], s: [0.28, 0.24, 0.27] }),
      part(sphere, look.furLight, { p: [0.32, 0.27, 0.26], s: [0.28, 0.24, 0.27] }),
      part(sphere, look.fur, { p: [-0.47, 0.92, -0.04], s: [0.22, 0.22, 0.12] }),
      part(sphere, look.fur, { p: [0.47, 0.92, -0.04], s: [0.22, 0.22, 0.12] }),
      part(cone, look.fur, { p: [0, 1.06, 0.12], r: [0.35, 0, 0.1], s: [0.1, 0.27, 0.08] }),
      part(cone, look.fur, { p: [-0.12, 1.02, 0.1], r: [0.25, 0, 0.5], s: [0.09, 0.23, 0.08] }),
      part(cone, look.fur, { p: [0.12, 1.02, 0.1], r: [0.3, 0, -0.4], s: [0.09, 0.22, 0.08] }),
      part(cone, look.furLight, { p: [-0.64, 0.24, 0.04], r: [0, 0, 1.95], s: [0.1, 0.2, 0.09] }),
      part(cone, look.furLight, { p: [0.64, 0.24, 0.04], r: [0, 0, -1.95], s: [0.1, 0.2, 0.09] })
    ]));
    this.head.add(build([
      part(sphere, look.muzzle, { p: [0, 0.25, 0.5], s: [0.29, 0.2, 0.23] }),
      part(sphere, look.earInner, { p: [-0.47, 0.91, 0.05], s: [0.13, 0.13, 0.05] }),
      part(sphere, look.earInner, { p: [0.47, 0.91, 0.05], s: [0.13, 0.13, 0.05] })
    ], 0.012));

    const smirk = new THREE.CatmullRomCurve3([[-0.17, 0.17, 0.665], [-0.03, 0.115, 0.7], [0.12, 0.14, 0.685], [0.22, 0.22, 0.62]]
      .map(p => new THREE.Vector3(...p as [number, number, number])));
    const brow = new THREE.CapsuleGeometry(0.036, 0.2, 4, 8);
    const frame = glassesFrame();
    this.head.add(build([
      part(sphere, ink, { p: [0, 0.36, 0.71], s: [0.125, 0.085, 0.08] }),
      part(sphere, 0xffffff, { p: [-0.035, 0.405, 0.775], s: [0.035, 0.016, 0.015] }),
      part(new THREE.TubeGeometry(smirk, 16, 0.014, 6), ink),
      part(brow, look.beard, { p: [-0.25, 0.755, 0.52], r: [-0.25, 0, Math.PI / 2 - 0.12] }),
      part(brow, look.beard, { p: [0.25, 0.8, 0.5], r: [-0.25, 0, Math.PI / 2 + 0.3] }),
      ...(look.glasses ? [
        part(frame, ink, { p: [-0.245, 0.54, 0.6], r: [0, -0.12, 0] }),
        part(frame, ink, { p: [0.245, 0.54, 0.6], r: [0, 0.12, 0] }),
        part(box, ink, { p: [0, 0.57, 0.63], s: [0.09, 0.04, 0.045] }),
        part(box, ink, { p: [-0.555, 0.58, 0.32], r: [0, 0.35, 0], s: [0.035, 0.045, 0.6] }),
        part(box, ink, { p: [0.555, 0.58, 0.32], r: [0, -0.35, 0], s: [0.035, 0.045, 0.6] })
      ] : [])
    ], 0));

    this.eyes.position.set(0, 0.54, 0);
    this.eyes.add(build([
      part(sphere, 0xffffff, { p: [-0.235, 0, 0.525], r: [0, -0.25, 0], s: [0.135, 0.11, 0.05] }),
      part(sphere, 0xffffff, { p: [0.235, 0, 0.525], r: [0, 0.25, 0], s: [0.135, 0.11, 0.05] }),
      part(sphere, ink, { p: [-0.2, 0, 0.572], s: [0.052, 0.068, 0.022] }),
      part(sphere, ink, { p: [0.27, 0, 0.565], s: [0.052, 0.068, 0.022] })
    ], 0));
    this.head.add(this.eyes);
    this.head.add(build([-1, 1].flatMap(side => [
      part(sphere, look.fur, { p: [side * 0.235, 0.615, 0.525], r: [0, side * 0.25, side * 0.1], s: [0.15, 0.062, 0.062] }),
      part(box, ink, { p: [side * 0.235, 0.572, 0.575], r: [0, side * 0.25, side * 0.1], s: [0.25, 0.016, 0.02] })
    ]), 0));

    const hair = new THREE.ConeGeometry(0.105, 0.3, 6).rotateX(Math.PI).translate(0, -0.12, 0);
    const hairGeometry = part(hair, look.beard);
    for (const material of [toonMaterial, outlineMaterial(0.02)]) {
      const mesh = new THREE.InstancedMesh(hairGeometry, material, this.tufts.length);
      mesh.frustumCulled = false;
      this.beard.push(mesh);
      this.head.add(mesh);
    }

    this.moustache = build([
      part(sphere, look.beard, { p: [-0.12, 0.26, 0.7], r: [0, -0.35, 0.32], s: [0.15, 0.06, 0.05] }),
      part(sphere, look.beard, { p: [0.12, 0.26, 0.7], r: [0, 0.35, -0.32], s: [0.15, 0.06, 0.05] }),
      part(cone, look.beard, { p: [-0.265, 0.205, 0.62], r: [0, -0.5, 1.95], s: [0.05, 0.14, 0.045] }),
      part(cone, look.beard, { p: [0.265, 0.205, 0.62], r: [0, 0.5, -1.95], s: [0.05, 0.14, 0.045] })
    ], 0.012);
    this.head.add(this.moustache);

    this.stubble = build([-0.07, 0.01, 0.08].map((x, i) =>
      part(cone, look.beard, { p: [x, 0.03 - i % 2 * 0.012, 0.61], r: [Math.PI - 0.25, 0, x * 3], s: [0.014, 0.1, 0.014] })), 0);
    this.head.add(this.stubble);

    this.badge = build([
      part(cylinder, 0xffe100, { r: [Math.PI / 2, 0, 0], s: [0.105, 0.03, 0.105] }),
      part(cone, 0x5a12b8, { p: [0, 0.005, 0.02], s: [0.06, 0.09, 0.012] })
    ], 0.012);
    this.badge.position.set(0.29, 0.5, 0.415);
    this.badge.rotation.set(-0.22, 0.5, 0);
    this.badge.visible = false;
    this.body.add(this.badge);

    this.setBeard(0);
  }

  /** 0 is three chin hairs, 1 is the full legendary beard. */
  setBeard(level: number): void {
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    this.tufts.forEach((tuft, i) => {
      const growth = clamp((level * 1.55 - tuft.delay) / 1.05);
      const visible = growth > 0.001 ? 1 : 0;
      const width = tuft.width * lerp(0.6, 1, growth) * visible;
      scale.set(width, tuft.length * lerp(0.25, 1.05, growth) * visible, width);
      matrix.compose(tuft.position, rotation.setFromEuler(tuft.rotation), scale);
      this.beard.forEach(mesh => mesh.setMatrixAt(i, matrix));
    });
    this.beard.forEach(mesh => { mesh.instanceMatrix.needsUpdate = true; });
    const lip = smoothstep(0.2, 0.75, level);
    this.moustache.visible = lip > 0.01;
    this.moustache.scale.set(lerp(0.75, 1, lip), 1, 1);
    this.stubble.visible = level < 0.05;
  }

  showBadge(visible: boolean): void {
    this.badge.visible = visible;
  }

  celebrate(seconds: number): void {
    this.cheer = seconds;
  }

  update(dt: number, motion: BearMotion): void {
    this.time += dt;
    this.cheer = Math.max(0, this.cheer - dt);
    this.stride = lerp(this.stride, clamp(motion.speed / 9), 1 - Math.exp(-dt * 10));
    this.phase += dt * (motion.swimming ? 6 : 4.5 + motion.speed * 1.15) * (motion.speed > 0.2 ? 1 : 0);

    const swing = Math.sin(this.phase);
    const reach = this.stride > 0.02 ? 0.35 + this.stride * 0.75 : 0;
    const breathe = Math.sin(this.time * 2.1);

    this.legs.forEach((leg, i) => {
      leg.rotation.x = motion.airborne ? (i ? -0.7 : 0.35) : (i ? swing : -swing) * reach;
      leg.position.y = 0.62 + (motion.airborne ? 0 : Math.max(0, (i ? -1 : 1) * Math.cos(this.phase)) * reach * 0.14);
    });
    this.arms.forEach((arm, i) => {
      const side = i ? 1 : -1;
      if (this.cheer > 0) {
        arm.rotation.set(-0.15, 0, side * (2.55 + Math.sin(this.time * 11) * 0.18));
      } else if (motion.airborne) {
        arm.rotation.set(-0.3, 0, side * 1.15);
      } else {
        arm.rotation.set((i ? -swing : swing) * reach * 0.95, 0, side * (0.1 + this.stride * 0.18 + breathe * 0.02));
      }
    });

    const bounce = Math.abs(Math.cos(this.phase)) * reach * 0.11;
    this.body.position.y = 0.62 + bounce + breathe * 0.008 + (this.cheer > 0 ? Math.abs(Math.sin(this.time * 7)) * 0.16 : 0);
    this.body.rotation.set(this.stride * 0.2 + (motion.swimming ? 0.35 : 0), swing * reach * 0.12, Math.sin(this.phase) * reach * 0.06);
    this.body.scale.set(1 + breathe * 0.006, 1 - breathe * 0.006, 1 + breathe * 0.006);

    const idle = 1 - clamp(this.stride * 5);
    this.head.rotation.set(
      -this.stride * 0.14 - (motion.swimming ? 0.3 : 0) + breathe * 0.015,
      -swing * reach * 0.1 + Math.sin(this.time * 0.55) * 0.22 * idle * (this.cheer > 0 ? 0 : 1),
      Math.sin(this.time * 0.8) * 0.03 * idle
    );
    this.eyes.scale.y = this.time % 3.7 < 0.13 ? 0.1 : 1;
  }
}
