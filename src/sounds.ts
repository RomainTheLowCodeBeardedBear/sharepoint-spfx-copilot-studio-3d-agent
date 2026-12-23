let context: AudioContext | undefined;
let muted = false;

export const setMuted = (value: boolean): void => { muted = value; };

function note(frequency: number, delay: number, length: number, type: OscillatorType = 'triangle', volume = 0.12): void {
  if (muted) return;
  context ??= new AudioContext();
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length);
}

export const sounds = {
  page: (): void => [660, 880, 1320].forEach((f, i) => note(f, i * 0.07, 0.25)),
  zone: (): void => [392, 523, 659].forEach((f, i) => note(f, i * 0.12, 0.5, 'sine')),
  talk: (): void => [150, 180, 140].forEach((f, i) => note(f, i * 0.08, 0.1, 'square', 0.035)),
  wrong: (): void => [220, 175].forEach((f, i) => note(f, i * 0.15, 0.25)),
  win: (): void => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * 0.13, 0.45))
};
