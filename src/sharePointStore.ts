import { SPHttpClient, type SPHttpClientResponse } from '@microsoft/sp-http';
import { beardLevel, newProgress, parseProgress, type Progress, type ProgressStore } from './progress';

export interface SharePointStoreOptions {
  client: SPHttpClient;
  webUrl: string;
  webPath: string;
  playerName: string;
}

const LIST = '/Lists/OnboardingProgress';

/** Keeps one row per player in the "Onboarding Progress" list, using the player's own permissions. */
export class SharePointStore implements ProgressStore {
  private playerId = 0;
  private itemId = 0;
  private loaded = false;
  private saved = '';
  private pending: Progress | undefined;
  private queue: Promise<void> = Promise.resolve();

  public constructor(private readonly options: SharePointStoreOptions) {}

  public async load(): Promise<Progress> {
    const me = await this.read<{ Id: number }>(`${this.options.webUrl}/_api/web/currentuser?$select=Id`);
    const rows = await this.read<{ value: { Id: number; GameState: string | null }[] }>(
      this.items('', `$select=Id,GameState&$filter=PlayerId eq ${me.Id}&$orderby=Modified desc&$top=1`)
    );
    const row = rows.value[0];
    const progress = row ? parseProgress(row.GameState) : newProgress();
    this.playerId = me.Id;
    this.itemId = row ? row.Id : 0;
    this.saved = JSON.stringify(progress);
    this.loaded = true;
    return progress;
  }

  /** Saves run one after the other, so that a fast player never creates two rows. */
  public save(progress: Progress): Promise<void> {
    this.pending = progress;
    this.queue = this.queue.catch(() => undefined).then(() => this.flush());
    return this.queue;
  }

  private async flush(): Promise<void> {
    const progress = this.pending;
    this.pending = undefined;
    if (!progress) return;
    // Without a successful load, saving could overwrite progress that we failed to read.
    if (!this.loaded) throw new Error('Progress was never loaded');
    const state = JSON.stringify(progress);
    if (state === this.saved) return;

    const fields = {
      Title: this.options.playerName,
      QuestsCompleted: progress.stage === 'done' ? 1 : 0,
      ZonesDiscovered: progress.zones.length,
      BeardLevel: beardLevel(progress),
      GameState: state
    };
    if (this.itemId) {
      const response = await this.write(this.items(`(${this.itemId})`), fields, { 'X-HTTP-Method': 'MERGE', 'IF-MATCH': '*' });
      if (response.status === 404) this.itemId = 0;
      else this.check(response);
    }
    if (!this.itemId) {
      const response = this.check(await this.write(this.items(), { ...fields, PlayerId: this.playerId }));
      this.itemId = (await response.json()).Id;
    }
    this.saved = state;
  }

  private items(suffix: string = '', query: string = ''): string {
    const path = encodeURIComponent(`'${(this.options.webPath.replace(/\/$/, '') + LIST).replace(/'/g, "''")}'`);
    return `${this.options.webUrl}/_api/web/GetList(@list)/items${suffix}?@list=${path}${query && `&${query}`}`;
  }

  private async read<T>(url: string): Promise<T> {
    return this.check(await this.options.client.get(url, SPHttpClient.configurations.v1, {
      headers: { Accept: 'application/json;odata=nometadata' }
    })).json();
  }

  private write(url: string, body: object, headers: Record<string, string> = {}): Promise<SPHttpClientResponse> {
    return this.options.client.post(url, SPHttpClient.configurations.v1, {
      headers: { Accept: 'application/json;odata=nometadata', 'Content-Type': 'application/json;odata=nometadata', 'odata-version': '', ...headers },
      body: JSON.stringify(body)
    });
  }

  private check(response: SPHttpClientResponse): SPHttpClientResponse {
    if (!response.ok) throw new Error(`SharePoint answered ${response.status}`);
    return response;
  }
}
