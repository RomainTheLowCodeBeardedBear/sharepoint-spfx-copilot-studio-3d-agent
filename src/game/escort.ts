import * as THREE from 'three';
import type { Bear } from './bear';
import { drawBubble, scaleBubble } from './bubble';
import { heightAt, LAKE, TRAILS } from './terrain';
import type { Collider } from './world';

/** A bear that can leave its spot to show the way. */
export interface Actor {
  bear: Bear;
  collider: Collider;
  /** While away, the usual owner of the bear stops animating it. */
  away: boolean;
}

const GUIDE_SPEED = 8.5;
/** The guide waits beyond this gap, and gives up beyond the second one. */
const WAIT = 9;
const LOST = 45;
const GO_HOME = 32;
const STEP_REACHED = 1.6;
const STUCK_SECONDS = 1.2;
const CLEARANCE = 1.1;

const nearestIndex = (points: THREE.Vector2[], x: number, z: number): number =>
  points.reduce((best, p, i) => Math.hypot(p.x - x, p.y - z) < Math.hypot(points[best].x - x, points[best].y - z) ? i : best, 0);

const gapAt = (points: THREE.Vector2[], x: number, z: number): number => {
  const p = points[nearestIndex(points, x, z)];
  return Math.hypot(p.x - x, p.y - z);
};

const nearestTrail = (x: number, z: number): THREE.Vector2[] =>
  TRAILS.reduce((best, points) => gapAt(points, x, z) < gapAt(best, x, z) ? points : best);

/** Moves a point out of the way of cabins, tents and trees. */
export function pushOut(point: { x: number; z: number }, margin: number, colliders: Collider[], ignore?: Collider): void {
  for (const c of colliders) {
    if (c === ignore) continue;
    const dx = point.x - c.x;
    const dz = point.z - c.z;
    const d = Math.hypot(dx, dz);
    const gap = c.r + margin;
    if (d < gap && d > 0.001) {
      point.x = c.x + (dx / d) * gap;
      point.z = c.z + (dz / d) * gap;
    }
  }
}

/** Follows the trails, which all meet at the camp, then ends next to the sign. `side` keeps two bears apart. */
export function routeTo(from: THREE.Vector3, board: THREE.Vector3, side: number, colliders: Collider[], ignore?: Collider): THREE.Vector2[] {
  const start = nearestTrail(from.x, from.z);
  const end = nearestTrail(board.x, board.z);
  const i = nearestIndex(start, from.x, from.z);
  const j = nearestIndex(end, board.x, board.z);
  const path = start === end
    ? (i <= j ? start.slice(i, j + 1) : start.slice(j, i + 1).reverse())
    : [...start.slice(0, i + 1).reverse(), ...end.slice(0, j + 1)];

  const last = end[j];
  const angle = Math.atan2(last.y - board.z, last.x - board.x) + side;
  const steps = [...path, new THREE.Vector2(board.x + Math.cos(angle) * 2, board.z + Math.sin(angle) * 2)];
  return steps.map(step => {
    const point = { x: step.x, z: step.y };
    pushOut(point, CLEARANCE, colliders, ignore);
    return new THREE.Vector2(point.x, point.z);
  });
}

/** Walks along a route and skips a step it cannot reach. */
export class RouteWalker {
  private index = 0;
  private best = Infinity;
  private stuck = 0;

  constructor(private readonly route: THREE.Vector2[]) {}

  /** Heading to follow, or null at the end of the route. */
  next(dt: number, position: THREE.Vector3): number | null {
    while (this.index < this.route.length) {
      const step = this.route[this.index];
      const dx = step.x - position.x;
      const dz = step.y - position.z;
      const left = Math.hypot(dx, dz);
      this.stuck = left < this.best - 0.05 ? 0 : this.stuck + dt;
      this.best = Math.min(this.best, left);
      const reached = left < (this.index === this.route.length - 1 ? 0.5 : STEP_REACHED);
      if (!reached && this.stuck < STUCK_SECONDS) return Math.atan2(dx, dz);
      this.index++;
      this.best = Infinity;
      this.stuck = 0;
    }
    return null;
  }

  /** True when a position is further along the route than this walker. */
  isBehind(position: THREE.Vector3): boolean {
    return nearestIndex(this.route, position.x, position.z) > this.index;
  }

  /** Waiting on purpose is not being stuck. */
  rest(): void {
    this.stuck = 0;
  }
}

/** The bear who shows the way, and those who have not gone back to their spot yet. */
export class Escort {
  private leader: { actor: Actor; walker: RouteWalker; farewell: string } | null = null;
  private readonly homes = new Map<Actor, { x: number; z: number; turn: number }>();
  private readonly bubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false }));
  private speaker: Actor | null = null;
  private speech = 0;

  constructor(parent: THREE.Object3D, private readonly colliders: Collider[], private readonly onEnd: (arrived: boolean) => void) {
    this.bubble.center.set(0.5, 0);
    this.bubble.renderOrder = 11;
    this.bubble.visible = false;
    parent.add(this.bubble);
  }

  get active(): boolean {
    return this.leader !== null;
  }

  start(actor: Actor, board: THREE.Vector3, hello: string, farewell: string): void {
    const { root } = actor.bear;
    if (!this.homes.has(actor)) this.homes.set(actor, { x: root.position.x, z: root.position.z, turn: root.rotation.y });
    actor.away = true;
    this.leader = { actor, walker: new RouteWalker(routeTo(root.position, board, 0.9, this.colliders, actor.collider)), farewell };
    this.say(actor, hello);
  }

  gapTo(player: THREE.Vector3): number {
    return this.leader ? this.leader.actor.bear.root.position.distanceTo(player) : 0;
  }

  /** True when the player got ahead of the guide. */
  isBehind(player: THREE.Vector3): boolean {
    return this.leader?.walker.isBehind(player) ?? false;
  }

  update(dt: number, player: THREE.Vector3, camera: THREE.Camera, paused: boolean): void {
    for (const actor of this.homes.keys()) {
      const speed = actor === this.leader?.actor && !paused ? this.lead(dt, player) : 0;
      const { root } = actor.bear;
      const away = root.position.distanceTo(player);
      root.visible = away < 70;
      if (!speed && away < WAIT * 2) this.turn(root, Math.atan2(player.x - root.position.x, player.z - root.position.z), dt);
      actor.bear.update(dt, { speed, airborne: false, swimming: false });
      if (actor !== this.leader?.actor && away > GO_HOME) this.sendHome(actor);
    }

    this.speech -= dt;
    this.bubble.visible = this.speaker !== null && this.speech > 0 && !paused;
    if (this.speaker && this.bubble.visible) scaleBubble(this.bubble, this.speaker.bear.root, camera);
  }

  private lead(dt: number, player: THREE.Vector3): number {
    const { actor, walker, farewell } = this.leader!;
    const { root } = actor.bear;
    const gap = this.gapTo(player);
    if (gap > LOST) {
      this.leader = null;
      this.onEnd(false);
      return 0;
    }
    if (gap > WAIT && !walker.isBehind(player)) {
      walker.rest();
      return 0;
    }
    const heading = walker.next(dt, root.position);
    if (heading === null) {
      this.leader = null;
      this.say(actor, farewell);
      this.onEnd(true);
      return 0;
    }
    this.turn(root, heading, dt * 2);
    const point = { x: root.position.x + Math.sin(heading) * GUIDE_SPEED * dt, z: root.position.z + Math.cos(heading) * GUIDE_SPEED * dt };
    pushOut(point, 0.5, this.colliders, actor.collider);
    this.put(actor, point.x, point.z);
    return GUIDE_SPEED;
  }

  private put(actor: Actor, x: number, z: number): void {
    const wet = Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r * 1.05;
    actor.bear.root.position.set(x, wet ? Math.max(heightAt(x, z), LAKE.level - 1.15) : heightAt(x, z), z);
    actor.collider.x = x;
    actor.collider.z = z;
  }

  private sendHome(actor: Actor): void {
    const home = this.homes.get(actor)!;
    this.put(actor, home.x, home.z);
    actor.bear.root.rotation.y = home.turn;
    actor.away = false;
    this.homes.delete(actor);
    if (this.speaker === actor) this.speaker = null;
  }

  private say(actor: Actor, text: string): void {
    drawBubble(this.bubble, text);
    this.speaker = actor;
    this.speech = 2 + text.length * 0.06;
  }

  private turn(root: THREE.Object3D, goal: number, dt: number): void {
    const gap = Math.atan2(Math.sin(goal - root.rotation.y), Math.cos(goal - root.rotation.y));
    root.rotation.y += gap * (1 - Math.exp(-dt * 5));
  }
}
