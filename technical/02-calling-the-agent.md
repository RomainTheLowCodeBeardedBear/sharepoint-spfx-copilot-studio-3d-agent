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

Creating a conversation takes about 2 seconds. The chat calls `connect()` as soon as it opens, while the player types. The promise is stored, so a question sent early waits for the same conversation instead of opening another one.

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

Measured in the browser on 23 December 2026: 10 new conversations with 2 questions each, a model on its lowest reasoning level, an agent hosted in the United States and called from France.

| Median (min to max) | First question | Second question |
|---|---|---|
| Until the first search starts | 8.5 s (6.4 to 14.3) | 3.8 s (3.3 to 5.3) |
| SharePoint search | 1.0 s (0.8 to 2.4) | 1.0 s (0.5 to 2.5) |
| From the search to the first word | 1.5 s (1.4 to 3.7) | 1.6 s (1.4 to 2.9) |
| **First word visible** | **11.1 s (8.6 to 17.4)** | **6.7 s (5.6 to 8.2)** |

Opening the conversation takes 1.8 s more, usually while the player types.

What this shows:

- **The search is short.** Most of the wait comes before it.
- **Streaming does not shorten the wait here.** The answer arrives in 25 to 52 pieces, but all within about 0.06 s, at the end.
- **The agent searched every time**, even for "where" questions that its instructions already answer.

This is one agent, one tenant and one moment, and the second question was always the same one. Do not read it as a general benchmark.

What helped: a lower reasoning level (an early test on High took more than 26 s), narrower knowledge, and handling walks in the game. What makes the wait bearable: a bear "scratching their beard".

---

[← Architecture](01-architecture.md) · [Technical guide](README.md) · [Giving the agent context →](03-agent-context.md)
