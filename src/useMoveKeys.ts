import { useEffect, useState } from 'react';
import type { Language } from './content';

interface KeyboardLayout {
  keyboard?: { getLayoutMap(): Promise<ReadonlyMap<string, string>> };
}

/**
 * The game reads key positions, so it works on every layout. This only finds what is printed on those keys:
 * ZQSD on AZERTY, WASD on QWERTY. Browsers that cannot tell fall back on the language.
 */
export function useMoveKeys(language: Language): string {
  const [printed, setPrinted] = useState('');
  useEffect(() => {
    (navigator as KeyboardLayout).keyboard?.getLayoutMap().then(
      map => setPrinted(['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(code => map.get(code) ?? '').join('').toUpperCase()),
      () => undefined
    );
  }, []);
  return printed.length === 4 ? printed : language === 'fr' ? 'ZQSD' : 'WASD';
}
