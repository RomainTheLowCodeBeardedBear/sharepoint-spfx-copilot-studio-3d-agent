import type { ZoneId } from './game/terrain';

export type Stage = 'offer' | 'collect' | 'order' | 'done';

export interface Progress {
  stage: Stage;
  pages: number[];
  zones: ZoneId[];
}

export const PAGE_COUNT = 5;
/** One quest out of the eight planned for the first release. */
export const BEARD_PER_QUEST = 1 / 8;

export const newProgress = (): Progress => ({ stage: 'offer', pages: [], zones: [] });

export function collectPage(progress: Progress, page: number): Progress {
  if (progress.stage !== 'collect' || progress.pages.includes(page)) return progress;
  const pages = [...progress.pages, page];
  return { ...progress, pages, stage: pages.length === PAGE_COUNT ? 'order' : 'collect' };
}

export function discoverZone(progress: Progress, zone: ZoneId): Progress {
  return progress.zones.includes(zone) ? progress : { ...progress, zones: [...progress.zones, zone] };
}

export const beardLevel = (progress: Progress): number => progress.stage === 'done' ? BEARD_PER_QUEST : 0;

export function parseProgress(text: string | null): Progress {
  try {
    return { ...newProgress(), ...JSON.parse(text ?? '{}') };
  } catch {
    return newProgress();
  }
}

/** load and save reject when progress cannot be read or kept. */
export interface ProgressStore {
  load(): Promise<Progress>;
  save(progress: Progress): Promise<void>;
}

const KEY = 'bearded-bear-park';

/** Used by the local preview, outside SharePoint. */
export const localStore: ProgressStore = {
  async load() {
    return parseProgress(localStorage.getItem(KEY));
  },
  async save(progress) {
    localStorage.setItem(KEY, JSON.stringify(progress));
  }
};
