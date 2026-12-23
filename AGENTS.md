# Instructions for coding agents

3D onboarding game in an SPFx web part, with characters that answer through a Copilot Studio agent. Human documentation: [README.md](README.md), [technical guide](technical/README.md), [install tutorial](docs/00-before-you-start.md).

## Commands

| Task | Command |
|---|---|
| Install | `npm install` |
| Local preview | `npm run dev`, then open `http://localhost:5180` |
| Lint, tests and package | `npm run build` |

Node.js 22 (from 22.14), 24 or 26. On Windows, use `npm.cmd` if scripts are blocked. The build must finish without warnings.

`/?debug` exposes the engine as `window.game`. Use it to move the player and check a scene.

## Where to change what

| Change | File |
|---|---|
| Texts, names, HR page titles | `src/content.ts` |
| Overheard conversations | `src/chatter.ts` |
| Quest rules, saved state | `src/progress.ts` |
| Context, phrases and places read in chat | `src/agentText.ts` |
| Sign-in and streaming | `src/agent.ts` |
| 3D engine | `src/game/` |
| SharePoint saving | `src/sharePointStore.ts` |
| Web part settings | `src/webparts/` |

## Rules

- `src/game/` must not import React, SharePoint or agent code.
- The game must stay playable without an agent.
- Every text exists in French and English. French is the default.
- Bubbles and overheard lines are very short: people read them while walking.
- Put logic in pure functions and test it in `src/agentText.test.ts` or a similar file.
- Do not add models, textures, fonts or a server.
- Renaming or moving a place also changes `src/agentText.ts`, `kit/agent-instructions.txt` and `kit/Guide-du-parc.docx`.
- For a release, change the version in `package.json` and in both places of `config/package-solution.json`.

## Traps

- **React stays on 18.3.1.** SPFx 1.24 requires it.
- **Do not import `@microsoft/agents-activity`.** It breaks the webpack build.
- **Do not use the SPFx token provider for the agent.** Entra refuses the scope.
- **The last `message` is the answer**, not the first.
- **Keep the libraries of the chat behind `import()`**, with a chunk name.
- **Never save progress before a successful load.**
- **Use `localhost`, not `127.0.0.1`.** The sign-in address must match.
- A background browser tab pauses the game. Bring it to the front before testing.

## Ask first

Do not do these without a clear request: deploy a package, change a SharePoint site, a list or permissions, edit or publish the agent, change the app registration, make the repository public. Calling the agent uses Copilot Credits: test text functions offline, and call it only when needed.

## Never commit

`dev/.env.local`, tenant or agent identifiers, tokens, real company names, or screenshots that show them. Use `contoso` in examples.
