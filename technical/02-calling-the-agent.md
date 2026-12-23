# 2. Calling the agent from the browser

The interesting part of the project: a web page talks to an agent on the **Microsoft Copilot harness**, in the player's name, with no server and no secret. All the code is in [src/agent.ts](../src/agent.ts), about 130 lines.

## What is needed

| Ingredient | Value |
|---|---|
| Client | `@microsoft/agents-copilotstudio-client` (Microsoft 365 Agents SDK) |
| Sign-in | `@azure/msal-browser`, with a single-tenant app registration |
| Platform | Single-page application, redirect URI set to the SharePoint root |
| Permission | `CopilotStudio.Copilots.Invoke`, **delegated** |
| Agent identity | Environment ID and schema name |

```ts
const SCOPES = ['https://api.powerplatform.com/CopilotStudio.Copilots.Invoke'];
```

The client builds the endpoint from the environment ID and the schema name. No connection string is needed.

## Why not the SPFx token provider?

SPFx has its own way to get tokens, with `AadHttpClient`. It did not fit:

- Microsoft Entra refuses this scope to the shared SharePoint application (error `AADSTS65002`).
- Even if it worked, the permission would be granted to a principal **shared by every SPFx component** of the tenant. A dedicated app registration keeps it separate.

The price is a second sign-in library: about 260 KB, loaded only when someone opens a chat.

## Signing in without a window

The player is already signed in to SharePoint. The code tries to reuse that session, from the most discreet way to the most visible:

1. `acquireTokenSilent`, if MSAL already knows the account.
2. `ssoSilent`, with the SharePoint login name as a hint.
3. A **Se connecter** button, which opens a window.

```ts
      const result = known
        ? await msal.acquireTokenSilent({ scopes: SCOPES, account: known })
        : await msal.ssoSilent({ scopes: SCOPES, loginHint: config.loginHint });
```

Step 3 must start from a click, otherwise the browser blocks the window. So a silent failure throws `SignInRequired`, and the chat shows the button instead of an error. The question being typed is kept.

## Opening the conversation early

Creating a conversation took about 5 seconds in one early test. The chat calls `connect()` as soon as it opens, while the player types. The promise is stored, so a question sent early waits for the same conversation instead of opening another one.

## Reading the stream

The agent sends **activities**, not one answer. Three kinds matter:

| Activity | Meaning | What the game does |
|---|---|---|
| `typing` without stream information | Status, such as "Calling retrieve..." | Ignores it |
| `typing` marked `streaming` | The answer so far | Shows it in the bubble |
| `message` | A complete message | Shows it, and keeps the last one |

```ts
          if (reply.type === 'message') last = reply.text;
```

> **The trap:** an agent can send a first `message` to announce a search, then another one with the answer. Taking the first one gives an answer such as "Let me check". **The last message is the answer.**

## When it fails

- **Timeout:** 60 seconds, for opening and for each answer.
- **After an error**, the conversation is dropped and the next question opens a new one.
- **The player sees a sentence in character**, never a technical message. The details go to the console.

## Speed

Measured on this project, by hand and on a few questions only:

| Situation | Time |
|---|---|
| First question of a conversation | 14 to 16 s |
| Next questions | 7 to 9 s |
| High reasoning level, broad sources | More than 26 s |

What helped: a lower reasoning level, narrower knowledge, instructions that answer "where" questions without a search, and handling walks in the game. What makes the wait bearable: a bear "scratching their beard".

---

[← Architecture](01-architecture.md) · [Technical guide](README.md) · [Giving the agent context →](03-agent-context.md)
