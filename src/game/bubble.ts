import * as THREE from 'three';

/** Comic bubble with a tail, wrapped on short lines. */
export function drawBubble(sprite: THREE.Sprite, text: string): void {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  const font = '700 44px "Segoe UI", system-ui, sans-serif';
  context.font = font;
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && context.measureText(`${last} ${word}`).width <= 430) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  const width = Math.ceil(Math.max(...lines.map(line => context.measureText(line).width))) + 64;
  const body = lines.length * 52 + 34;
  canvas.width = width + 12;
  canvas.height = body + 38;
  context.translate(6, 6);
  context.beginPath();
  context.roundRect(0, 0, width, body, 30);
  context.moveTo(width / 2 - 18, body - 2);
  context.lineTo(width / 2 - 4, body + 26);
  context.lineTo(width / 2 + 18, body - 2);
  context.fillStyle = '#fff';
  context.strokeStyle = '#1b0f26';
  context.lineWidth = 9;
  context.lineJoin = 'round';
  context.stroke();
  context.fill();
  context.font = font;
  context.fillStyle = '#2a1050';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  lines.forEach((line, i) => context.fillText(line, width / 2, 44 + i * 52));

  sprite.material.map?.dispose();
  sprite.material.map = new THREE.CanvasTexture(canvas);
  sprite.material.map.colorSpace = THREE.SRGBColorSpace;
  sprite.material.needsUpdate = true;
  sprite.userData = { width: canvas.width / 1000, height: canvas.height / 1000 };
}

/** Places the bubble above a bear and keeps the text the same size on screen, whatever the distance. */
export function scaleBubble(sprite: THREE.Sprite, bear: THREE.Object3D, camera: THREE.Camera): void {
  sprite.position.copy(bear.position);
  sprite.position.y += 2.72 * bear.scale.y;
  const scale = sprite.position.distanceTo(camera.position) * 0.78;
  sprite.scale.set(sprite.userData.width * scale, sprite.userData.height * scale, 1);
}
