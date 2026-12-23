import { PublicClientApplication, type AccountInfo } from '@azure/msal-browser';
import { Activity } from '@microsoft/agents-activity';
import { ConnectionSettings, CopilotStudioClient } from '@microsoft/agents-copilotstudio-client';

const env = (import.meta as unknown as { env: Record<string, string> }).env;
const scopes = ['https://api.powerplatform.com/CopilotStudio.Copilots.Invoke'];
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

const msal = new PublicClientApplication({
  auth: {
    clientId: env.VITE_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${env.VITE_TENANT_ID}`,
    redirectUri: 'http://localhost:5180'
  },
  cache: { cacheLocation: 'sessionStorage' }
});

let account: AccountInfo | undefined;
let conversationId = '';

const log = (text: string): void => { $('log').textContent += `${text}\n`; };
const seconds = (since: number): string => `${((performance.now() - since) / 1000).toFixed(1)} s`;

async function ask(question: string): Promise<void> {
  const start = performance.now();
  const { accessToken } = await msal.acquireTokenSilent({ scopes, account });
  log(`Jeton obtenu : ${seconds(start)}`);
  const client = new CopilotStudioClient(
    new ConnectionSettings({ environmentId: env.VITE_ENVIRONMENT_ID, schemaName: env.VITE_AGENT_SCHEMA }),
    accessToken
  );
  if (!conversationId) {
    conversationId = (await client.startConversationWithResponse(false)).conversationId;
    log(`Conversation ouverte : ${seconds(start)}`);
  }
  const activity = Activity.fromObject({ type: 'message', text: question, conversation: { id: conversationId } });
  for await (const reply of client.executeStreaming(activity, conversationId)) {
    log(`${seconds(start)}  ${reply.type}${reply.name ? ` ${reply.name}` : ''}  ${(reply.text ?? '').slice(0, 90)}`);
    if (reply.type === 'message' && reply.text) $('answer').textContent += `${reply.text}\n`;
  }
  log(`Terminé : ${seconds(start)}\n`);
}

function fail(error: unknown): void {
  console.error(error);
  log(`ERREUR : ${error instanceof Error ? error.message : String(error)}\n`);
}

$('login').addEventListener('click', () => {
  msal.loginPopup({ scopes, prompt: 'select_account' }).then(result => {
    account = result.account;
    conversationId = '';
    $('account').textContent = result.account.username;
    $<HTMLButtonElement>('send').disabled = false;
  }).catch(fail);
});

$('ask').addEventListener('submit', event => {
  event.preventDefault();
  const send = $<HTMLButtonElement>('send');
  send.disabled = true;
  $('answer').textContent = '';
  ask($<HTMLInputElement>('question').value).catch(fail).finally(() => { send.disabled = false; });
});

msal.initialize().then(() => log('Page prête.'), fail);
