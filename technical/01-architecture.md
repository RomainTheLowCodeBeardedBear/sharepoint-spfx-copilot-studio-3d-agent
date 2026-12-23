# 1. Architecture

There is no server to run. Everything the project adds is JavaScript in the player's browser. SharePoint, Entra ID and Copilot Studio do the rest.

## The parts

| Part | Where it runs | Job |
|---|---|---|
| SPFx web part | SharePoint page | Starts the game, passes the user and the settings |
| React interface | Browser | Title screen, dialogues, chat, puzzle, map |
| 3D engine | Browser | Park, bears, camera, movement |
| Agent client | Browser | Signs the player in, sends questions, streams answers |
| Copilot Studio agent | Microsoft cloud | Understands, searches, answers |
| SharePoint list | SharePoint | One row of progress per player |

## The boundaries

Each layer knows as little as possible about the others:

- **The 3D engine knows nothing about React, SharePoint or the agent.** It receives orders (`follow`, `setPaused`) and sends events (`onZone`, `onInteract`).
- **The interface does not know where progress is saved.** It uses a two-method contract, `ProgressStore`. SharePoint implements it in production, the browser's local storage in development.
- **The interface does not know which agent answers.** It uses `BearAgent`, with three methods: `connect`, `signIn` and `ask`. Without an agent, the prop is empty and the chat disappears.

This is what lets the whole game run on a laptop with `npm run dev`, without SharePoint.

```ts
export interface ProgressStore {
  load(): Promise<Progress>;
  save(progress: Progress): Promise<void>;
}
```

From [src/progress.ts](../src/progress.ts).

## The journey of one question

![Sequence: the player asks, the game adds the context, the browser gets a token, the agent searches SharePoint, the answer streams back, and the game offers a walk](images/question-journey.svg)

1. The player presses **E** near a bear. The chat opens and `connect()` starts at once: the conversation is being created while the player types.
2. If the message asks for a walk and the place is already known, the game acts immediately. **The agent is not called.**
3. Otherwise, `withSituation` puts the game context in front of the question.
4. MSAL provides a token in the player's name, usually without any window.
5. The agent decides whether to search. If it does, SharePoint only returns what the player may read.
6. The answer arrives as a stream. The chat removes Markdown and shows it.
7. If the answer names a place, a button offers to go there.

## Where the state lives

| State | Kept in | Lifetime |
|---|---|---|
| Position, camera, animation | 3D engine | Until the page closes |
| Open window, language, chat messages | React | Until the page closes |
| Quest, pages, zones | SharePoint list | Permanent |
| Conversation ID | Agent client | Until the page closes, or an error |
| Sign-in tokens | `sessionStorage` | Until the tab closes |

All bears share one conversation, so the agent can remember what was said to another bear. Each question names the bear who must answer.

---

[Technical guide](README.md) · [Calling the agent from the browser →](02-calling-the-agent.md)
