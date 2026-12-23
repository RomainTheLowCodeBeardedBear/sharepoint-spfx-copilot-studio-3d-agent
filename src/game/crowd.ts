import * as THREE from 'three';
import { Bear, type BearLook } from './bear';
import { drawBubble, scaleBubble } from './bubble';
import type { Actor } from './escort';
import { heightAt } from './terrain';
import type { Collider } from './world';

export type CrowdId = 'table' | 'tents' | 'career' | 'benefits' | 'compensation' | 'culture' | 'safety' | 'summit' | 'fireWalker' | 'springsWalker';

/** One bear of the crowd. */
export interface Regular {
  crowd: CrowdId;
  index: number;
}

/** Who speaks (index in the group) and what the bubble says. */
export type Line = [speaker: number, text: string];
export type Scripts = Record<CrowdId, Line[][]>;

interface Place {
  spots: [number, number][];
  /** Walkers go back and forth along this path. */
  path?: [number, number][];
}

const PLACES: Record<CrowdId, Place> = {
  table: { spots: [[5, 6.2], [6.7, 5.5]] },
  tents: { spots: [[-7, 5.6], [-8.7, 6.6]] },
  career: { spots: [[-37.5, -38], [-38.9, -39.2]] },
  benefits: { spots: [[69, -17.3], [70.5, -16.3]] },
  compensation: { spots: [[60, 44], [61.6, 45]] },
  culture: { spots: [[-19.2, 64.4], [-24.7, 64.6], [-22, 69.2]] },
  safety: { spots: [[-71, 3.6], [-69.9, 2]] },
  summit: { spots: [[-3, -89]] },
  fireWalker: { spots: [[-1, 15]], path: [[-1, 15], [-5, 30], [-12, 46]] },
  springsWalker: { spots: [[16, -4]], path: [[16, -4], [36, -8], [56, -13]] }
};

const FURS: Pick<BearLook, 'fur' | 'furLight' | 'muzzle' | 'earInner' | 'beard'>[] = [
  { fur: 0x9a5a32, furLight: 0xb8733f, muzzle: 0xeec08a, earInner: 0x5e3119, beard: 0x3a1d0f },
  { fur: 0xf3e6d2, furLight: 0xfff6e8, muzzle: 0xffffff, earInner: 0xd9a58f, beard: 0xb98a5a },
  { fur: 0x5b4048, furLight: 0x745560, muzzle: 0xcfa793, earInner: 0x352228, beard: 0x241418 },
  { fur: 0xd9a441, furLight: 0xefc063, muzzle: 0xffe9b8, earInner: 0x8a5a1c, beard: 0x7a4a18 },
  { fur: 0xb5523b, furLight: 0xd06c50, muzzle: 0xf6c6a5, earInner: 0x6b2a1c, beard: 0x4d1c12 }
];
const HOODIES: [number, number][] = [[0xffc928, 0xd99a10], [0xe64c8d, 0xb02f68], [0x2f9e6e, 0x1f7350], [0x2b8fd6, 0x1c69a3], [0xff7a3d, 0xc95421], [0xece6f5, 0xb9aecb]];
const BEARDS = [0.12, 0.7, 0, 0.45, 0.9, 0.25, 0];

const HEARING = 16;
const SIGHT = 70;
const STROLL = 1.7;
const STILL = { speed: 0, airborne: false, swimming: false };

class Group {
  private readonly members: (Actor & { facing: number })[];
  private readonly bubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false }));
  private readonly center = new THREE.Vector2();
  private script: Line[][] = [];
  private talk = 0;
  private line = -1;
  private timer = 0.8;
  private speaker = -1;
  private leg = 1;
  /** Bear in conversation with the player. */
  partner = -1;

  constructor(private readonly place: Place, seed: number, parent: THREE.Group, colliders: Collider[]) {
    place.spots.forEach(([x, z]) => this.center.add(new THREE.Vector2(x, z).divideScalar(place.spots.length)));
    this.members = place.spots.map(([x, z], i) => {
      const [hoodie, hoodieDark] = HOODIES[(seed + i * 2) % HOODIES.length];
      const bear = new Bear({ ...FURS[(seed * 2 + i) % FURS.length], hoodie, hoodieDark, glasses: (seed + i * 2) % 5 === 4 });
      const size = 0.84 + ((seed * 3 + i * 5) % 7) * 0.035;
      bear.setBeard(BEARDS[(seed + i * 3) % BEARDS.length]);
      bear.root.scale.setScalar(size);
      bear.root.position.set(x, heightAt(x, z), z);
      const facing = place.spots.length > 1 ? Math.atan2(this.center.x - x, this.center.y - z) : 0;
      bear.root.rotation.y = facing;
      const collider = { x, z, r: 0.5 };
      colliders.push(collider);
      parent.add(bear.root);
      return { bear, collider, facing, away: false };
    });
    this.bubble.center.set(0.5, 0);
    this.bubble.renderOrder = 10;
    this.bubble.visible = false;
    parent.add(this.bubble);
  }

  nearest(player: THREE.Vector3): { index: number; distance: number } {
    const distances = this.members.map(({ bear }) => bear.root.position.distanceTo(player));
    const distance = Math.min(...distances);
    return { index: distances.indexOf(distance), distance };
  }

  actor(index: number): Actor {
    return this.members[index];
  }

  positionOf(index: number): THREE.Vector3 {
    return this.members[index].bear.root.position;
  }

  setScript(script: Line[][]): void {
    if (JSON.stringify(script) === JSON.stringify(this.script)) return;
    this.script = script;
    this.hush();
  }

  update(dt: number, player: THREE.Vector3, camera: THREE.Camera, quiet: boolean): void {
    const distance = Math.hypot(player.x - this.center.x, player.z - this.center.y);
    const visible = distance < SIGHT;
    this.members.forEach(({ bear, away }) => { if (!away) bear.root.visible = visible; });
    const complete = !this.members.some(member => member.away);
    const speed = this.place.path && complete ? this.stroll(dt, player, this.place.path) : 0;
    if (!visible) return;

    this.members.forEach(({ bear, facing, away }, i) => {
      if (away) return;
      const { root } = bear;
      const alone = this.members.length === 1;
      if (i === this.partner || (alone && !speed && distance < 6)) this.turn(root, Math.atan2(player.x - root.position.x, player.z - root.position.z), dt);
      else if (!alone) this.turn(root, facing, dt);
      bear.update(dt, speed ? { ...STILL, speed } : STILL);
      const hop = i === this.speaker ? Math.abs(Math.sin(performance.now() / 130)) * 0.07 : 0;
      root.position.y = heightAt(root.position.x, root.position.z) + hop;
    });

    if (quiet || !complete || distance > HEARING || !this.script.length) this.hush();
    else this.chat(dt);
    if (this.speaker >= 0) scaleBubble(this.bubble, this.members[this.speaker].bear.root, camera);
  }

  private chat(dt: number): void {
    this.timer -= dt;
    if (this.timer > 0) return;
    if (this.speaker >= 0) {
      const over = this.line === this.script[this.talk].length - 1;
      this.speaker = -1;
      this.bubble.visible = false;
      this.timer = over ? 4 : 0.35;
      if (over) {
        this.line = -1;
        this.talk = (this.talk + 1) % this.script.length;
      }
      return;
    }
    this.line++;
    const [speaker, text] = this.script[this.talk][this.line];
    this.speaker = speaker;
    this.timer = 1.5 + text.length * 0.05;
    drawBubble(this.bubble, text);
    this.bubble.visible = true;
  }

  private hush(): void {
    this.talk = this.script.length ? this.talk % this.script.length : 0;
    this.line = -1;
    this.speaker = -1;
    this.timer = 0.8;
    this.bubble.visible = false;
  }

  private stroll(dt: number, player: THREE.Vector3, path: [number, number][]): number {
    const { bear, collider } = this.members[0];
    const { position } = bear.root;
    if (Math.hypot(player.x - position.x, player.z - position.z) < 3.2) return 0;
    const goal = path[Math.abs(this.leg)];
    const dx = goal[0] - position.x;
    const dz = goal[1] - position.z;
    const left = Math.hypot(dx, dz);
    if (left < 0.4) {
      // Legs run 1, 2, … n then back through -n+1 … 0.
      const last = path.length - 1;
      this.leg = this.leg === last ? 1 - last : this.leg + 1;
      return STROLL;
    }
    position.x += (dx / left) * STROLL * dt;
    position.z += (dz / left) * STROLL * dt;
    this.turn(bear.root, Math.atan2(dx, dz), dt);
    collider.x = position.x;
    collider.z = position.z;
    this.center.set(position.x, position.z);
    return STROLL;
  }

  private turn(root: THREE.Object3D, goal: number, dt: number): void {
    const gap = Math.atan2(Math.sin(goal - root.rotation.y), Math.cos(goal - root.rotation.y));
    root.rotation.y += gap * (1 - Math.exp(-dt * 5));
  }
}

/** Park regulars who chat with each other when the player walks by. */
export class Crowd {
  readonly root = new THREE.Group();
  private readonly groups: Record<CrowdId, Group>;

  constructor(colliders: Collider[]) {
    this.groups = Object.fromEntries((Object.keys(PLACES) as CrowdId[]).map((id, i) =>
      [id, new Group(PLACES[id], i, this.root, colliders)])) as Record<CrowdId, Group>;
  }

  setScripts(scripts: Scripts): void {
    (Object.keys(this.groups) as CrowdId[]).forEach(id => this.groups[id].setScript(scripts[id]));
  }

  nearest(player: THREE.Vector3): Regular & { distance: number } {
    return (Object.keys(this.groups) as CrowdId[])
      .map(crowd => ({ crowd, ...this.groups[crowd].nearest(player) }))
      .reduce((best, next) => next.distance < best.distance ? next : best);
  }

  actor({ crowd, index }: Regular): Actor {
    return this.groups[crowd].actor(index);
  }

  /** The chosen bear turns to the player. Returns where it stands. */
  setPartner(regular: Regular | null): THREE.Vector3 | null {
    Object.values(this.groups).forEach(group => { group.partner = -1; });
    if (!regular) return null;
    const group = this.groups[regular.crowd];
    group.partner = regular.index;
    return group.positionOf(regular.index);
  }

  update(dt: number, player: THREE.Vector3, camera: THREE.Camera, quiet: boolean): void {
    Object.values(this.groups).forEach(group => group.update(dt, player, camera, quiet));
  }
}
