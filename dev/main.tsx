import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { createAgent } from '../src/agent';
import { App } from '../src/App';
import type { Game } from '../src/game/Game';
import { localStore } from '../src/progress';

const env = (import.meta as unknown as { env: Record<string, string> }).env;
/** Set the four values in dev/.env.local to chat with the bears locally. */
const agent = env.VITE_CLIENT_ID ? createAgent({
  tenantId: env.VITE_TENANT_ID, clientId: env.VITE_CLIENT_ID, environmentId: env.VITE_ENVIRONMENT_ID, schemaName: env.VITE_AGENT_SCHEMA
}) : undefined;
const query = new URLSearchParams(location.search);

/** ?beard=1 previews the final beard, ?debug exposes the game to the console. */
function ready(game: Game): void {
  if (query.has('debug')) Object.assign(window, { game });
  if (query.has('beard')) {
    game.setBeard(Number(query.get('beard')));
    game.setBeard = () => undefined;
  }
}

createRoot(document.getElementById('root')!).render(
  <App store={localStore} agent={agent} onReady={ready} />
);
