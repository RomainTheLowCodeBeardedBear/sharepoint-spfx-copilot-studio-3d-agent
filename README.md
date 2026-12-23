# Low Code Bearded Bear Park

**What if onboarding was a place you explore, instead of a list of pages to read?**

Low Code Bearded Bear Park is a 3D adventure game for new employees that runs inside a SharePoint intranet. You are a young bear on your first day in a national park. You have 90 days to go from new recruit to bearded legend.

**It is also a technology demo: a live Copilot Studio agent, on the Microsoft Copilot harness, inside a 3D application that runs in an SPFx web part in SharePoint.**

```mermaid
flowchart LR
  subgraph SP[SharePoint page]
    subgraph WP[SPFx web part]
      G[3D game<br/>Three.js + React] <--> C[Chat with the bears]
    end
  end
  C <-->|Microsoft 365 Agents SDK<br/>signed in as the player| A[Copilot Studio agent<br/>Microsoft Copilot harness]
  A --> K[HR pages and park guide]
  G <--> L[(SharePoint list<br/>player progress)]
```

- **No chat iframe:** the bears speak in the game's own interface.
- **No middle server:** the browser talks to the agent directly, with the player's own account and no secret in the code.
- **The agent knows the game:** each question carries the bear, the place and the quest progress.
- **The game reacts to the agent:** when an answer names a place, the bear can walk you there.

![Title screen: an orange bear in a purple hoodie, in front of mountains](docs/images/title.jpg)

## The idea

New employees usually get the same welcome: an intranet full of useful pages that nobody has time to read. Benefits, pay, training, remote work, who to call: it is all there, and it is hard to know where to start.

This project turns that intranet into a park. **Each HR topic becomes a place to visit:**

| Place | What you learn there |
| --- | --- |
| Base camp | First day, contacts, time off |
| Career trail | Training, mentoring, internal moves |
| Hot springs | Health cover and wellbeing |
| Honey reserve | Pay, bonuses, retirement |
| Campfire | Values and team life |
| Watchtower | Company rules and safety |
| Day 90 summit | The end of the trail |

You walk around, help the bears who live there and complete quests. The more you learn, the longer your beard grows.

## What it feels like

**You get lost? Ask a bear.** All 19 of them can chat. Behind them is a Copilot Studio agent that knows the park and can look things up in the HR pages. It gives you the start of an answer, then points you to the right place.

![Nina the bear answers a question about health insurance and offers to walk the player there](docs/images/chat.jpg)

**You don't know the way? The bear takes you there.** Say "take me there" and it leads the way while your bear follows.

![The two bears arrive at the hot springs, next to a sign](docs/images/hot-springs.jpg)

And while you wander, you overhear the locals. Their gossip hints at places worth a visit.

## Where the project stands

It is a working demo, not a finished product.

- **Ready:** the whole park, the first quest ("Your first day"), the chat, the guided walks, saved progress, French and English.
- **Next:** quests for the other places. For now, they have a sign to read and bears to talk to.

The company, its people and its HR rules are fictional.

## What it is made of

- **SharePoint** hosts the game, signs players in and saves their progress in a list.
- **SPFx** packages the game as a web part, so there is no server to run.
- **Three.js** draws the park. Every model is built in code: no external models, textures, sounds or fonts.
- **Copilot Studio** gives the bears their answers, through an agent on the Microsoft Copilot harness. It is optional: without it, the game keeps its scripted dialogues.

## Try it

**On your computer**, without SharePoint. Requires Node.js 22.14, 24 or 26:

```
npm install
npm run dev
```

Then open `http://localhost:5180`. The game starts in French; the FR/EN button switches to English.

**In your own SharePoint**, follow the [setup guide](docs/setup/README.md). It covers the site, the data and the agent, with the agent instructions and the HR pages ready to copy. The package is in the [releases](../../releases).

## Controls

| Key | Action |
| --- | --- |
| WASD, ZQSD or arrows | Move |
| Shift | Run |
| Space | Jump |
| E | Talk, read |
| Mouse drag, wheel | Look around, zoom |

## For developers

`npm run build` runs the checks and creates the package in `sharepoint/solution/bearded-bear-park.sppkg`.

While developing, `/?beard=1` previews the final beard (any value from 0 to 1) and `/?debug` exposes the game as `window.game`.

To chat with the bears locally, add `http://localhost:5180` as a redirect URI of the app registration. Then create `dev/.env.local` with `VITE_TENANT_ID`, `VITE_CLIENT_ID`, `VITE_ENVIRONMENT_ID` and `VITE_AGENT_SCHEMA`. Open the preview with `localhost`, not `127.0.0.1`.

### How the code is organised

- `src/game/` is the 3D engine (Three.js). It knows nothing about React or SharePoint.
- `src/App.tsx` holds the interface: dialogues, puzzle, map.
- `src/agent.ts` signs in and talks to the agent. `src/agentText.ts` prepares questions and cleans up answers. `src/Chat.tsx` is the chat window.
- `src/content.ts` holds the texts, in French and English. `src/chatter.ts` holds what park regulars say in their bubbles.
- `src/progress.ts` holds the quest rules and the `ProgressStore` contract. `src/sharePointStore.ts` implements it for SharePoint; the local preview uses the browser.
- `src/webparts/` is the SPFx wrapper, `dev/` is the local preview.
- `docs/setup/` explains how to set up the site, the data and the agent. It includes the agent instructions and the HR pages.
