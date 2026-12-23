# Low Code Bearded Bear Park

A 3D onboarding adventure: explore a national park, complete quests, and watch your bear's beard grow from three chin hairs to legendary.

**Status: first SharePoint version.** One quest, seven zones to discover. It runs as an SPFx 1.24 web part and also locally, without SharePoint.

To rebuild everything in your own tenant (site, lists, HR pages and agent), follow the [setup guide](docs/setup/README.md).

## Run it locally

Requires Node.js 22.14, 24 or 26.

```
npm install
npm run dev
```

Useful addresses while developing:

- `/?beard=1` previews the final beard (any value from 0 to 1)
- `/?debug` exposes the game as `window.game`

## Deploy it to SharePoint

1. Run `npm run build`. The package is created in `sharepoint/solution/bearded-bear-park.sppkg`.
2. Upload it to an app catalog (tenant or site) and deploy it.
3. Create the list below, then add the web part to a page. It also works as a full-page app.

The game signs players in with their SharePoint session and saves their progress in a list at `Lists/OnboardingProgress`:

| Internal name | Type |
| --- | --- |
| `Player` | Person, indexed |
| `QuestsCompleted`, `ZonesDiscovered` | Number |
| `BeardLevel` | Number, percentage |
| `GameState` | Multiple lines, plain text |

Players need permission to add and edit items. In the list's advanced settings, limit reading and editing to items created by the user. Scores are computed in the browser, so do not use them as proof of training.

## Let the bears answer questions (optional)

Every bear can chat through a Copilot Studio agent. Without this setup, the game keeps its scripted dialogues.

1. In Copilot Studio, publish an agent and share it with the players. Its Microsoft 365 Agents SDK page shows the environment ID and schema name.
2. In Microsoft Entra ID, create a single-tenant app registration with no secret. Add your SharePoint root address, such as `https://contoso.sharepoint.com`, as a **Single-page application** redirect URI.
3. Give it the delegated permission `CopilotStudio.Copilots.Invoke` from the Power Platform API, and grant admin consent.
4. Edit the web part and fill in the environment ID, schema name and client ID.

To chat in the local preview, also add the `http://localhost:5180` redirect URI and create `dev/.env.local` with `VITE_TENANT_ID`, `VITE_CLIENT_ID`, `VITE_ENVIRONMENT_ID` and `VITE_AGENT_SCHEMA`. Open the preview with `localhost`, not `127.0.0.1`.

Ask a bear to take you somewhere (“take me there”, “emmène-moi”) and it shows the way while your bear follows. Press a movement key to take back control.

Each question sends the player's first name, zone and quest progress to the agent, and may consume Copilot credits. Set a monthly limit on the agent.

The game starts in French. Players switch to English with the FR/EN button.

## Controls

| Key | Action |
| --- | --- |
| WASD, ZQSD or arrows | Move |
| Shift | Run |
| Space | Jump |
| E | Talk, read |
| Mouse drag, wheel | Look around, zoom |

## How it is organised

- `src/game/` is the 3D engine (Three.js). It knows nothing about React or SharePoint.
- `src/App.tsx` holds the interface: dialogues, puzzle, map.
- `src/agent.ts` signs in and talks to the agent. `src/agentText.ts` prepares questions and cleans up answers. `src/Chat.tsx` is the chat window.
- `src/content.ts` holds the texts, in French and English. `src/chatter.ts` holds what park regulars say in their bubbles.
- `src/progress.ts` holds the quest rules and the `ProgressStore` contract. `src/sharePointStore.ts` implements it for SharePoint; the local preview uses the browser.
- `src/webparts/` is the SPFx wrapper, `dev/` is the local preview.
- `docs/setup/` explains how to set up the site, the data and the agent. It includes the agent instructions and the HR pages.

Every 3D model is built in code: no external models, textures, sounds or fonts. The company and its people are fictional.
