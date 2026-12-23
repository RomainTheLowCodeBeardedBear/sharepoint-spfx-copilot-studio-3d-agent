import * as THREE from 'three';
import { Bear, HERO } from './bear';
import { Crowd, type Regular, type Scripts } from './crowd';
import { Escort, pushOut, RouteWalker, routeTo } from './escort';
import { groundColor, heightAt, LAKE, WORLD_RADIUS, ZONES, type ZoneId } from './terrain';
import { clamp, lerp, sightTarget, smoothstep } from './toon';
import { PAGE_SPOTS, World } from './world';

export type Target = { kind: 'gus' } | { kind: 'board'; zone: ZoneId } | ({ kind: 'bear' } & Regular);

export interface GameEvents {
  onTarget(target: Target | null): void;
  onInteract(target: Target): void;
  onPage(index: number): void;
  onZone(zone: ZoneId): void;
  /** `auto`: the player follows on its own. `free`: the player took back control. `null`: the walk is over. */
  onEscort(state: 'auto' | 'free' | null): void;
}

const WALK = 6;
const RUN = 11.5;
const GRAVITY = 26;
const JUMP = 9.5;
const REACH = 3.2;

const MOVES: Record<string, [number, number]> = {
  KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]
};

function createSky(): THREE.Mesh {
  return new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: 'varying vec3 dir; void main() { dir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 dir;
      void main() {
        float h = max(normalize(dir).y, 0.0);
        vec3 color = mix(vec3(1.0, 0.80, 0.52), vec3(0.95, 0.47, 0.62), smoothstep(0.0, 0.2, h));
        color = mix(color, vec3(0.36, 0.15, 0.68), smoothstep(0.14, 0.62, h));
        float sun = dot(normalize(dir), normalize(vec3(-0.62, 0.30, -0.42)));
        color = mix(color, vec3(1.0, 0.93, 0.62), smoothstep(0.93, 1.0, sun) * 0.6);
        color = mix(color, vec3(1.0, 0.97, 0.80), smoothstep(0.9945, 0.9955, sun));
        gl_FragColor = vec4(color, 1.0);
      }`
  }));
}

export class Game {
  readonly player = new THREE.Vector3(0, 0, 9);
  heading = Math.PI;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(52, 1, 0.1, 700);
  private readonly sun = new THREE.DirectionalLight(0xfff0d0, 2.5);
  private readonly sky = createSky();
  private readonly world = new World();
  private readonly crowd = new Crowd(this.world.colliders);
  private readonly bear = new Bear(HERO);
  private readonly escort = new Escort(this.crowd.root, this.world.colliders, arrived => {
    if (!arrived) this.autopilot = null;
    this.events.onEscort(null);
  });
  private autopilot: RouteWalker | null = null;
  private readonly velocity = new THREE.Vector3();
  private readonly keys = new Set<string>();
  private readonly look = new THREE.Vector3(0, 2, 9);
  private readonly confetti: THREE.InstancedMesh;
  private readonly flakes: { p: THREE.Vector3; v: THREE.Vector3; spin: number }[] = [];
  private readonly dust: THREE.InstancedMesh;
  private readonly puffs = Array.from({ length: 24 }, () => ({ p: new THREE.Vector3(), life: 0 }));
  private readonly observer: ResizeObserver;
  private readonly abort = new AbortController();
  private grounded = true;
  private yaw = 0;
  private pitch = 0.24;
  private distance = 8;
  private clearDistance = 8;
  private dragging = false;
  private lastDrag = -10;
  private portrait = 1;
  private portraitGoal = 1;
  private shift = 0;
  private shiftGoal = 0;
  private turnGoal: number | null = null;
  private beard = 0;
  private beardGoal = 0;
  private paused = false;
  private target: Target | null = null;
  private zone: ZoneId | null = null;
  private puffTimer = 0;
  private puffIndex = 0;
  private confettiLife = 0;
  private time = 0;
  private last = 0;
  private slowFrames = 0;
  private quietUntil = 0;
  private sociable = false;
  private ratio = Math.min(window.devicePixelRatio, 1.75);

  constructor(private readonly host: HTMLElement, private readonly events: GameEvents) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.domElement.style.display = 'block';
    host.appendChild(this.renderer.domElement);

    this.scene.fog = new THREE.Fog(0xf0b2b4, 85, 300);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.05;
    Object.assign(this.sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 160 });
    this.scene.add(this.sky, this.world.group, this.crowd.root, this.bear.root, this.sun, this.sun.target, new THREE.HemisphereLight(0xe6d2ff, 0xb98a78, 1.7));

    this.confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 140);
    const colors = [0xffe100, 0x2fdcec, 0x9b3dff, 0xff8a3d, 0xffffff];
    for (let i = 0; i < 140; i++) this.confetti.setColorAt(i, new THREE.Color(colors[i % colors.length]));
    this.confetti.visible = false;
    this.confetti.frustumCulled = false;
    this.dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 0), new THREE.MeshBasicMaterial({ color: 0xffeccb, transparent: true, opacity: 0.7 }), this.puffs.length);
    this.dust.frustumCulled = false;
    this.scene.add(this.confetti, this.dust);

    this.player.y = heightAt(this.player.x, this.player.z);
    this.listen();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
    this.renderer.setAnimationLoop(now => this.frame(now));
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.keys.clear();
  }

  setLabels(names: Record<ZoneId, string>): void {
    this.world.setLabels(names);
  }

  /** Keeps bubbles away for a moment, for instance while a banner is on screen. */
  hushCrowd(seconds: number): void {
    this.quietUntil = this.time + seconds;
  }

  /** Lets the player talk to every bear, not only Gus. */
  setSociable(sociable: boolean): void {
    this.sociable = sociable;
  }

  get currentZone(): ZoneId | null {
    return this.zone;
  }

  /** Makes the player and the other bear face each other. Call it after setPortrait. */
  faceTarget(target: Target | null): void {
    const other = this.crowd.setPartner(target?.kind === 'bear' ? target : null) ?? (target?.kind === 'gus' ? this.world.gusPosition : null);
    if (other) this.turnGoal = Math.atan2(other.x - this.player.x, other.z - this.player.z);
  }

  /** A bear shows the way to a sign and the player follows, until a movement key is pressed. */
  follow(guide: Exclude<Target, { kind: 'board' }>, zone: ZoneId, hello: string, farewell: string): void {
    const actor = guide.kind === 'gus' ? this.world.gusActor : this.crowd.actor(guide);
    const board = this.world.boards.get(zone)!;
    this.escort.start(actor, board, hello, farewell);
    this.autopilot = new RouteWalker(routeTo(this.player, board, -0.5, this.world.colliders, actor.collider));
    this.events.onEscort('auto');
  }

  setScripts(scripts: Scripts): void {
    this.crowd.setScripts(scripts);
  }

  showQuest(marker: boolean, pagesVisible: boolean, collected: number[]): void {
    this.world.showMarker(marker);
    this.world.showPages(pagesVisible, collected);
  }

  setBeard(level: number, animate = false): void {
    this.beardGoal = level;
    if (!animate) {
      this.beard = level;
      this.bear.setBeard(level);
    }
  }

  showBadge(visible: boolean): void {
    this.bear.showBadge(visible);
  }

  /** Swings the camera in front of the bear. `shift` slides it sideways, clear of the panel: -1 for left, 1 for right. */
  setPortrait(on: boolean, shift = 0): void {
    this.portraitGoal = on ? 1 : 0;
    this.shiftGoal = on ? shift : 0;
    const gus = this.world.gusPosition;
    // Facing away from Gus keeps him in the background instead of in front of the lens.
    this.turnGoal = on && this.player.distanceTo(gus) < 7 ? Math.atan2(this.player.x - gus.x, this.player.z - gus.z) : null;
  }

  celebrate(): void {
    this.bear.celebrate(3.2);
    this.confettiLife = 4;
    this.confetti.visible = true;
    this.flakes.length = 0;
    for (let i = 0; i < this.confetti.count; i++) {
      this.flakes.push({
        p: this.player.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 2.6, (Math.random() - 0.5) * 2)),
        v: new THREE.Vector3((Math.random() - 0.5) * 7, 4 + Math.random() * 6, (Math.random() - 0.5) * 7),
        spin: Math.random() * 9
      });
    }
  }

  interact(): void {
    if (!this.paused && this.target) this.events.onInteract(this.target);
  }

  drawMap(canvas: HTMLCanvasElement): void {
    const context = canvas.getContext('2d')!;
    const image = context.createImageData(canvas.width, canvas.height);
    const color = new THREE.Color();
    for (let py = 0; py < canvas.height; py++) {
      for (let px = 0; px < canvas.width; px++) {
        const x = (px / canvas.width - 0.5) * WORLD_RADIUS * 2;
        const z = (py / canvas.height - 0.5) * WORLD_RADIUS * 2;
        const h = heightAt(x, z);
        const slope = h - heightAt(x + 2, z + 2);
        groundColor(x, z, h, Math.abs(slope) / 2, color).multiplyScalar(1 + clamp(slope * 0.12, -0.35, 0.35));
        if (h < LAKE.level && Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r * 1.1) color.set(0x35bfe0);
        color.convertLinearToSRGB();
        image.data.set([color.r * 255, color.g * 255, color.b * 255, 255], (py * canvas.width + px) * 4);
      }
    }
    context.putImageData(image, 0, 0);
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null);
    this.abort.abort();
    this.observer.disconnect();
    this.scene.traverse(object => {
      if (object instanceof THREE.Sprite) object.material.map?.dispose();
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private listen(): void {
    const options = { signal: this.abort.signal };
    const canvas = this.renderer.domElement;
    this.host.addEventListener('keydown', event => {
      if (this.paused || event.ctrlKey || event.metaKey || event.altKey) return;
      // Without this, the E that opens a chat is also typed in its text box.
      if (event.code in MOVES || event.code === 'Space' || event.code === 'KeyE') event.preventDefault();
      if (!event.repeat && event.code === 'KeyE') this.interact();
      if (event.code in MOVES && this.autopilot) {
        this.autopilot = null;
        if (this.escort.active) this.events.onEscort('free');
      }
      this.keys.add(event.code);
    }, options);
    window.addEventListener('keyup', event => this.keys.delete(event.code), options);
    window.addEventListener('blur', () => this.keys.clear(), options);
    canvas.addEventListener('pointerdown', event => {
      this.dragging = true;
      canvas.setPointerCapture(event.pointerId);
      this.host.focus({ preventScroll: true });
    }, options);
    canvas.addEventListener('pointermove', event => {
      if (!this.dragging) return;
      this.yaw -= event.movementX * 0.005;
      this.pitch = clamp(this.pitch + event.movementY * 0.004, -0.15, 1.2);
      this.lastDrag = this.time;
    }, options);
    for (const name of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(name, () => { this.dragging = false; }, options);
    canvas.addEventListener('wheel', event => {
      event.preventDefault();
      this.distance = clamp(this.distance + event.deltaY * 0.008, 4, 16);
    }, { ...options, passive: false });
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.host;
    if (!width || !height) return;
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  private frame(now: number): void {
    const elapsed = (now - this.last) / 1000;
    this.last = now;
    const dt = Math.min(elapsed, 0.05);
    this.time += dt;
    this.adaptQuality(elapsed);
    this.move(dt);
    this.sense();
    this.world.update(this.time, dt, this.player);
    this.animateEffects(dt);
    this.moveCamera(dt);
    this.escort.update(dt, this.player, this.camera, this.paused);
    this.crowd.update(dt, this.player, this.camera, this.paused || this.time < this.quietUntil);
    this.renderer.render(this.scene, this.camera);
  }

  /** Trades sharpness for smoothness on weak graphics hardware and virtual desktops. */
  private adaptQuality(elapsed: number): void {
    if (elapsed > 0.5 || this.time < 2) return;
    this.slowFrames = clamp(this.slowFrames + (elapsed > 0.038 ? 1 : -0.5), 0, 60);
    if (this.slowFrames < 60 || this.ratio <= 0.7) return;
    this.slowFrames = 0;
    this.ratio = Math.max(0.7, this.ratio * 0.8);
    this.renderer.setPixelRatio(this.ratio);
  }

  private move(dt: number): void {
    let x = 0;
    let z = 0;
    if (!this.paused) {
      for (const key of this.keys) {
        const move = MOVES[key];
        if (move) { x += move[0]; z += move[1]; }
      }
    }
    if (this.turnGoal !== null) this.heading += Math.atan2(Math.sin(this.turnGoal - this.heading), Math.cos(this.turnGoal - this.heading)) * (1 - Math.exp(-dt * 6));
    let auto: number | null = null;
    let autoSpeed = RUN;
    if (this.autopilot && !this.paused) {
      // Stays a few steps behind the guide.
      const gap = this.escort.active ? this.escort.gapTo(this.player) : Infinity;
      autoSpeed = gap < 2.4 || this.escort.isBehind(this.player) ? 0 : gap < 5 ? WALK * 1.3 : RUN;
      if (!autoSpeed) this.autopilot.rest();
      auto = this.autopilot.next(dt, this.player);
      if (auto === null) this.autopilot = null;
      else if (!autoSpeed) auto = null;
    }
    const moving = auto !== null || x !== 0 || z !== 0;
    const water = Math.hypot(this.player.x - LAKE.x, this.player.z - LAKE.z) < LAKE.r * 1.05;
    const swimming = water && heightAt(this.player.x, this.player.z) < LAKE.level - 0.8;
    const top = swimming ? 4 : auto !== null ? autoSpeed : this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? RUN : WALK;

    let goalX = 0;
    let goalZ = 0;
    if (moving) {
      const angle = auto ?? this.yaw + Math.PI + Math.atan2(-x, z);
      goalX = Math.sin(angle) * top;
      goalZ = Math.cos(angle) * top;
      const turn = Math.atan2(Math.sin(angle - this.heading), Math.cos(angle - this.heading));
      this.heading += turn * (1 - Math.exp(-dt * 11));
      if (!this.dragging && this.time - this.lastDrag > 1.2 && z >= 0) this.yaw += Math.sin(angle - Math.PI - this.yaw) * dt * 1.1;
    }
    const grip = 1 - Math.exp(-dt * (this.grounded ? 10 : 3));
    this.velocity.x = lerp(this.velocity.x, goalX, grip);
    this.velocity.z = lerp(this.velocity.z, goalZ, grip);

    const before = heightAt(this.player.x, this.player.z);
    const ahead = heightAt(this.player.x + this.velocity.x * 0.1, this.player.z + this.velocity.z * 0.1);
    const speed = Math.hypot(this.velocity.x, this.velocity.z);
    const slope = speed > 0.5 ? (ahead - before) / (speed * 0.1) : 0;
    const pace = 1 - clamp(slope, 0, 1.4) * 0.38;
    this.player.x += this.velocity.x * pace * dt;
    this.player.z += this.velocity.z * pace * dt;
    this.collide();

    const ground = heightAt(this.player.x, this.player.z);
    const floor = water ? Math.max(ground, LAKE.level - 1.15) : ground;
    if (this.grounded && !this.paused && this.keys.has('Space')) {
      this.velocity.y = JUMP;
      this.grounded = false;
    }
    if (this.grounded) {
      this.player.y = lerp(this.player.y, floor, 1 - Math.exp(-dt * 22));
    } else {
      this.velocity.y -= GRAVITY * dt;
      this.player.y += this.velocity.y * dt;
      if (this.player.y <= floor) {
        this.player.y = floor;
        this.velocity.y = 0;
        this.grounded = true;
        for (let i = 0; i < 5; i++) this.puff(0.5);
      }
    }

    this.puffTimer -= dt * speed;
    if (this.grounded && speed > 3 && this.puffTimer < 0) {
      this.puffTimer = 2.4;
      this.puff(0.2);
    }
    this.bear.root.position.copy(this.player);
    this.bear.root.rotation.y = this.heading;
    this.bear.update(dt, { speed: speed * pace, airborne: !this.grounded, swimming });
  }

  private collide(): void {
    pushOut(this.player, 0.5, this.world.colliders);
    const r = Math.hypot(this.player.x, this.player.z);
    if (r > WORLD_RADIUS) {
      this.player.x *= WORLD_RADIUS / r;
      this.player.z *= WORLD_RADIUS / r;
    }
  }

  private sense(): void {
    PAGE_SPOTS.forEach(([x, z], i) => {
      if (this.world.isPageVisible(i) && Math.hypot(this.player.x - x, this.player.z - z) < 1.7) this.events.onPage(i);
    });

    let target: Target | null = null;
    let nearest = REACH;
    const consider = (distance: number, candidate: Target): void => {
      if (distance >= nearest) return;
      nearest = distance;
      target = candidate;
    };
    if (!this.escort.active) consider(this.player.distanceTo(this.world.gusPosition), { kind: 'gus' });
    this.world.boards.forEach((position, zone) => consider(this.player.distanceTo(position), { kind: 'board', zone }));
    if (this.sociable && !this.escort.active) {
      const { distance, crowd, index } = this.crowd.nearest(this.player);
      consider(distance, { kind: 'bear', crowd, index });
    }
    const key = (t: Target | null): string => t ? Object.values(t).join() : '';
    if (key(target) !== key(this.target)) {
      this.target = target;
      this.events.onTarget(target);
    }

    const zone = ZONES.find(z => Math.hypot(this.player.x - z.x, this.player.z - z.z) < z.r)?.id ?? null;
    if (zone !== this.zone) {
      this.zone = zone;
      if (zone) this.events.onZone(zone);
    }
  }

  private puff(spread: number): void {
    const puff = this.puffs[this.puffIndex++ % this.puffs.length];
    puff.p.set(this.player.x + (Math.random() - 0.5) * spread * 2, this.player.y + 0.1, this.player.z + (Math.random() - 0.5) * spread * 2);
    puff.life = 1;
  }

  private animateEffects(dt: number): void {
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    this.puffs.forEach((puff, i) => {
      puff.life = Math.max(0, puff.life - dt * 2.2);
      puff.p.y += dt * 0.7;
      this.dust.setMatrixAt(i, matrix.compose(puff.p, rotation, scale.setScalar(Math.sin(puff.life * Math.PI) * 0.95)));
    });
    this.dust.instanceMatrix.needsUpdate = true;

    if (this.confettiLife > 0) {
      this.confettiLife -= dt;
      this.flakes.forEach((flake, i) => {
        flake.v.y -= 7 * dt;
        flake.v.multiplyScalar(1 - dt * 1.1);
        flake.p.addScaledVector(flake.v, dt);
        rotation.setFromEuler(new THREE.Euler(this.time * flake.spin, flake.spin, this.time * 3));
        this.confetti.setMatrixAt(i, matrix.compose(flake.p, rotation, scale.setScalar(clamp(this.confettiLife))));
      });
      this.confetti.instanceMatrix.needsUpdate = true;
      this.confetti.visible = this.confettiLife > 0;
    }

    if (this.beard !== this.beardGoal) {
      const step = dt * 0.12;
      this.beard = Math.abs(this.beardGoal - this.beard) < step ? this.beardGoal : this.beard + Math.sign(this.beardGoal - this.beard) * step;
      this.bear.setBeard(this.beard);
    }
  }

  /** Longest camera distance with no cabin or tent between the lens and the bear. */
  private clearView(yaw: number): number {
    const dx = Math.sin(yaw);
    const dz = Math.cos(yaw);
    let clear = this.distance;
    for (const c of this.world.colliders) {
      if (!c.hides) continue;
      const along = (c.x - this.player.x) * dx + (c.z - this.player.z) * dz;
      if (along < 0 || along - c.hides > clear) continue;
      const across = Math.abs((c.x - this.player.x) * dz - (c.z - this.player.z) * dx);
      if (across < c.hides + 0.3) clear = Math.min(clear, along - Math.sqrt(Math.max(0, c.hides ** 2 - across ** 2)) - 0.4);
    }
    return Math.max(clear, Math.min(this.distance, 3));
  }

  private moveCamera(dt: number): void {
    this.portrait = lerp(this.portrait, this.portraitGoal, 1 - Math.exp(-dt * 3.5));
    const t = smoothstep(0, 1, this.portrait);
    const front = this.heading + 0.35;
    const yaw = this.yaw + Math.atan2(Math.sin(front - this.yaw), Math.cos(front - this.yaw)) * t;
    const pitch = lerp(this.pitch, 0.04, t);
    const clear = this.clearView(yaw);
    this.clearDistance = lerp(this.clearDistance, clear, 1 - Math.exp(-dt * (clear < this.clearDistance ? 9 : 2.5)));
    const distance = lerp(this.clearDistance, 4.3, t);

    const focus = new THREE.Vector3(this.player.x, this.player.y + lerp(1.9, 1.75, t), this.player.z);
    this.look.x = lerp(this.look.x, focus.x, 1 - Math.exp(-dt * 14));
    this.look.y = lerp(this.look.y, focus.y, 1 - Math.exp(-dt * 7));
    this.look.z = lerp(this.look.z, focus.z, 1 - Math.exp(-dt * 14));
    this.camera.position.set(
      this.look.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      this.look.y + Math.sin(pitch) * distance,
      this.look.z + Math.cos(yaw) * Math.cos(pitch) * distance
    );
    const floor = heightAt(this.camera.position.x, this.camera.position.z) + 0.6;
    this.camera.position.y = Math.max(this.camera.position.y, floor);
    this.camera.lookAt(this.look);
    sightTarget.value.copy(this.player);

    const { clientWidth: width, clientHeight: height } = this.host;
    this.shift = lerp(this.shift, this.shiftGoal, 1 - Math.exp(-dt * 3.5));
    // On narrow screens the panel sits at the bottom, so the bear moves up instead of sideways.
    if (width > 760) this.camera.setViewOffset(width, height, -this.shift * width * 0.18, 0, width, height);
    else if (width && height) this.camera.setViewOffset(width, height, 0, Math.max(0, -this.shift) * height * 0.24, width, height);

    this.sky.position.copy(this.camera.position);
    this.sun.position.set(this.player.x - 42, this.player.y + 52, this.player.z + 34);
    this.sun.target.position.copy(this.player);
  }
}
