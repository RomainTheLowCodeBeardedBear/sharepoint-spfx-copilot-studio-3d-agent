# 10. Change the game yourself

**Goal:** change the texts, the park or the quests, then build your own package.

You only need this guide to change the game itself.

## 1. Install the tools

| Tool | Where | Check in a terminal |
|---|---|---|
| Node.js **24** | [nodejs.org](https://nodejs.org) | `node --version` |
| Git | [git-scm.com](https://git-scm.com/downloads) | `git --version` |
| Visual Studio Code | [code.visualstudio.com](https://code.visualstudio.com) | |

Keep the default options. Node.js 22 (from 22.14) and 26 also work.

## 2. Run the game on your computer

In VS Code, open **Terminal**, then **New Terminal**:

```powershell
git clone https://github.com/RomainTheLowCodeBeardedBear/sharepoint-spfx-copilot-studio-3d-agent.git
cd sharepoint-spfx-copilot-studio-3d-agent
npm install
npm run dev
```

Open `http://localhost:5180`. The game runs without SharePoint, and progress stays in your browser. When you save a file, the page updates.

> **"Running scripts is disabled on this system"?** Type `npm.cmd` instead of `npm`.

To stop it, press **Ctrl + C** in the terminal.

## 3. Chat with the bears locally (optional)

1. In the app registration, add `http://localhost:5180` as a second **Single-page application** address.
2. Create a file named `.env.local` in the `dev` folder:

```text
VITE_TENANT_ID=your-tenant-id
VITE_CLIENT_ID=your-client-id
VITE_ENVIRONMENT_ID=your-environment-id
VITE_AGENT_SCHEMA=your-agent-schema-name
```

3. Restart `npm run dev`, and use `localhost`, not `127.0.0.1`.

Git ignores this file, so it does not go online. Remove the localhost address from the app registration when you no longer need it.

## 4. Know where things are

![The game and the chat run in the web part. The chat talks to the agent, and the game saves to the list](images/architecture.svg)

| To change | Open |
|---|---|
| Dialogues, signs, names of the bears, HR page names | `src/content.ts` |
| What bears say to each other | `src/chatter.ts` |
| Quest rules and beard growth | `src/progress.ts` |
| Trees, cabins, buildings | `src/game/world.ts` |
| Hills, trails, position of the places | `src/game/terrain.ts` |
| What the game tells the agent | `src/agentText.ts` |
| Colors and windows | `src/styles.global.css` |

Texts come in pairs, French and English. Change both.

## 5. Let an AI do the coding

This game was made by describing it to GitHub Copilot in VS Code. Good requests are small and say what must not change:

> In the chat with the bears, long answers are cut off. Fix it, test with ten messages, and do not deploy anything.

> Add an overheard conversation at the hot springs about switching off after work. Two short lines, in French and English.

Look at the result in the browser after each request, and save your work with Git before the next one. A screenshot explains a visual problem better than a paragraph.

## 6. Build your package

1. Raise the version in `package.json` (for example `1.0.3`) and in **both** places of `config/package-solution.json` (`1.0.3.0`).
2. Run:

```powershell
npm run build
```

3. The package is in `sharepoint/solution/bearded-bear-park.sppkg`. Install it with [guide 8](08-update-the-game.md).

If you changed places or quests, update the park guide and the agent instructions too. Otherwise the bears will send people to places that no longer exist.

---

[← Troubleshooting](09-troubleshooting.md) · [All guides](../README.md#follow-the-tutorial)
