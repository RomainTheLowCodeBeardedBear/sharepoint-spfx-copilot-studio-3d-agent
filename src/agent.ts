import type { AccountInfo, PublicClientApplication } from '@azure/msal-browser';
import type { CopilotStudioClient } from '@microsoft/agents-copilotstudio-client';

/** Identifiers of the Copilot Studio agent and of the app registration used to reach it. None of them is a secret. */
export interface AgentConfig {
  tenantId: string;
  clientId: string;
  environmentId: string;
  schemaName: string;
  /** Sign-in name of the current user, to reuse the session without a prompt. */
  loginHint?: string;
}

export interface BearAgent {
  /** Signs in silently and opens the conversation. Rejects with SignInRequired when a click is needed. */
  connect(): Promise<void>;
  /** Opens a sign-in window. Call it straight from a click, or the browser blocks the window. */
  signIn(): Promise<void>;
  /** Resolves with the final answer. `onUpdate` receives the text as it comes in. */
  ask(message: string, onUpdate: (text: string) => void): Promise<string>;
}

export class SignInRequired extends Error {}

const SCOPES = ['https://api.powerplatform.com/CopilotStudio.Copilots.Invoke'];
type Question = Parameters<CopilotStudioClient['executeStreaming']>[0];

const ANSWER_TIMEOUT = 60_000;

function withTimeout<T>(work: Promise<T>, delay: number): Promise<T> {
  let timer = 0;
  const limit = new Promise<never>((_resolve, reject) => {
    timer = window.setTimeout(() => reject(new Error('The agent took too long to answer.')), delay);
  });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}

export function createAgent(config: AgentConfig): BearAgent {
  let ready: Promise<PublicClientApplication> | undefined;
  let account: AccountInfo | undefined;
  let conversation: Promise<string> | undefined;

  const remember = (known: AccountInfo): void => { account = known; };

  // Loaded on demand: the park must not wait for the chat libraries.
  const start = async (): Promise<PublicClientApplication> => {
    const { PublicClientApplication } = await import(/* webpackChunkName: 'sign-in' */ '@azure/msal-browser');
    const msal = new PublicClientApplication({
      auth: {
        clientId: config.clientId,
        authority: `https://login.microsoftonline.com/${config.tenantId}`,
        redirectUri: window.location.origin
      },
      cache: { cacheLocation: 'sessionStorage' }
    });
    await msal.initialize();
    return msal;
  };
  const load = (): Promise<PublicClientApplication> => {
    ready ??= start().catch(error => {
      ready = undefined;
      throw error;
    });
    return ready;
  };

  const token = async (): Promise<string> => {
    const msal = await load();
    const hint = config.loginHint?.toLowerCase();
    const known = account ?? msal.getAllAccounts().find(({ username }) => !hint || username.toLowerCase() === hint);
    try {
      const result = known
        ? await msal.acquireTokenSilent({ scopes: SCOPES, account: known })
        : await msal.ssoSilent({ scopes: SCOPES, loginHint: config.loginHint });
      remember(result.account);
      return result.accessToken;
    } catch (error) {
      console.warn('Silent sign-in failed.', error);
      throw new SignInRequired('Sign-in required.');
    }
  };

  const client = async (): Promise<CopilotStudioClient> => {
    const [accessToken, { ConnectionSettings, CopilotStudioClient }] = await Promise.all([token(), import(/* webpackChunkName: 'agent-client' */ '@microsoft/agents-copilotstudio-client')]);
    return new CopilotStudioClient(new ConnectionSettings({ environmentId: config.environmentId, schemaName: config.schemaName }), accessToken);
  };

  const open = (): Promise<string> => {
    if (conversation) return conversation;
    const opening = withTimeout(client().then(async c => (await c.startConversationWithResponse(false)).conversationId), ANSWER_TIMEOUT);
    conversation = opening;
    opening.catch(() => { if (conversation === opening) conversation = undefined; });
    return opening;
  };

  return {
    async connect() {
      await open();
    },

    async signIn() {
      const msal = await load();
      remember((await msal.loginPopup({ scopes: SCOPES, loginHint: config.loginHint })).account);
    },

    async ask(message, onUpdate) {
      const conversationId = await open();
      let expired = false;
      const answer = async (): Promise<string> => {
        const c = await client();
        const question = { type: 'message', text: message, conversation: { id: conversationId } } as Question;
        let last = '';
        // The first message may only announce a search: the last one is the answer.
        for await (const reply of c.executeStreaming(question, conversationId)) {
          if (expired) break;
          if (!reply.text) continue;
          const partial = reply.type === 'typing' && [reply.channelData, ...(reply.entities ?? [])].some(info => info?.streamType === 'streaming');
          if (reply.type === 'message') last = reply.text;
          if (partial || reply.type === 'message') onUpdate(reply.text);
        }
        if (!last) throw new Error('The agent sent no answer.');
        return last;
      };
      try {
        return await withTimeout(answer(), ANSWER_TIMEOUT);
      } catch (error) {
        expired = true;
        conversation = undefined;
        throw error;
      }
    }
  };
}
