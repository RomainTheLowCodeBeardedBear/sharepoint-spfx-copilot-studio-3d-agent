# Low Code Bearded Bear Park

**What if onboarding was a place you explore, instead of a list of pages to read?**

Low Code Bearded Bear Park is a 3D adventure game for new employees that runs inside a SharePoint intranet. You are a young bear on your first day in a national park. You have 90 days to go from new recruit to bearded legend.

**It is also a technology demo: a live Copilot Studio agent, on the Microsoft Copilot harness, inside a 3D application that runs in an SPFx web part in SharePoint.**

![Diagram: in a SharePoint page, an SPFx web part holds the 3D game and the chat. The chat talks to a Copilot Studio agent on the Microsoft Copilot harness, which reads the HR pages and the park guide. The game saves progress in a SharePoint list.](docs/images/architecture.svg)

- **No chat iframe:** the bears speak in the game's own interface.
- **No middle server:** the browser talks to the agent directly, with the player's own account and no secret in the code.
- **The agent knows the game:** each question carries the bear, the place and the quest progress.
- **The game reacts to the agent:** when an answer names a place, the bear can walk you there.

![Demo: the player asks Nina the bear about health insurance, she answers, then walks the player to the hot springs](docs/images/demo.webp)

*A real conversation with the agent, edited for length. [Download the video](../../releases/download/v1.0.2/bearded-bear-park-demo.mp4) (23 seconds, no sound).*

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

**In your own SharePoint**, follow the tutorial below. You do not need to write code.

## Follow the tutorial

Never done this before? Start at the top and go in order. Each guide says where to click, what to type and what you should see.

**[Start here](docs/00-before-you-start.md)**

| | Guide | Result |
|---|---|---|
| 0 | [Before you start](docs/00-before-you-start.md) | You have the files and the right people |
| 1 | [Prepare the site](docs/01-prepare-the-site.md) | HR pages for the agent to read |
| 2 | [Create the progress list](docs/02-create-the-progress-list.md) | A place to save progress |
| 3 | [Install the game](docs/03-install-the-game.md) | **You can play** |
| 4 | [Create the agent in Copilot Studio](docs/04-create-the-agent.md) | An agent that speaks like a bear |
| 5 | [Allow the game to call the agent](docs/05-allow-the-connection.md) | A safe connection, with no secret |
| 6 | [Connect the agent to the game](docs/06-connect-the-agent.md) | **The bears answer you** |
| 7 | [Test, share and control the cost](docs/07-test-and-share.md) | Your colleagues can play |
| 8 | [Update the game](docs/08-update-the-game.md) | A new version, progress kept |
| 9 | [Troubleshooting](docs/09-troubleshooting.md) | What each message means |
| 10 | [Change the game yourself](docs/10-change-the-game.md) | Your own version |

Only here for Copilot Studio? Read guides [4](docs/04-create-the-agent.md), [5](docs/05-allow-the-connection.md) and [6](docs/06-connect-the-agent.md).

## Understand how it works

Curious about what is under the hood? The technical guide explains how it is built, and why.

**[Open the technical guide](technical/README.md)**

| | Page | What you learn |
|---|---|---|
| 1 | [Architecture](technical/01-architecture.md) | Who talks to whom, and the journey of one question |
| 2 | [Calling the agent from the browser](technical/02-calling-the-agent.md) | **The Microsoft Copilot harness, live in a web page** |
| 3 | [Giving the agent context](technical/03-agent-context.md) | One agent for 19 bears, and answers that trigger actions |
| 4 | [The 3D world](technical/04-3d-world.md) | Terrain, bears, camera and guided walks, all in code |
| 5 | [SharePoint and SPFx](technical/05-sharepoint-and-spfx.md) | Saving, lazy loading and packaging |
| 6 | [Choices and limits](technical/06-choices-and-limits.md) | What was rejected, what is weak, what is not tested |
| 7 | [SPFx or Copilot Managed Runtime?](technical/07-spfx-or-cmr.md) | **Cost, governance and security compared** |

Working with an AI coding tool? Give it [AGENTS.md](AGENTS.md) to change this project, or the [rebuild specification](technical/rebuild-spec.md) to make your own version with another theme.

## Controls

| Key | Action |
| --- | --- |
| WASD, ZQSD or arrows | Move |
| Shift | Run |
| Space | Jump |
| E | Talk, read |
| Mouse drag, wheel | Look around, zoom |

## For developers

Setup, local chat and packaging are in [Change the game yourself](docs/10-change-the-game.md). While developing, `/?beard=1` previews the final beard and `/?debug` exposes the game as `window.game`.

### How the code is organised

- `src/game/` is the 3D engine (Three.js). It knows nothing about React or SharePoint.
- `src/App.tsx` holds the interface: dialogues, puzzle, map.
- `src/agent.ts` signs in and talks to the agent. `src/agentText.ts` prepares questions and cleans up answers. `src/Chat.tsx` is the chat window.
- `src/content.ts` holds the texts, in French and English. `src/chatter.ts` holds what park regulars say in their bubbles.
- `src/progress.ts` holds the quest rules and the `ProgressStore` contract. `src/sharePointStore.ts` implements it for SharePoint; the local preview uses the browser.
- `src/webparts/` is the SPFx wrapper, `dev/` is the local preview.
- `docs/` is the tutorial. `kit/` holds what it asks you to copy: agent instructions, HR pages, park guide and two helper scripts.

## License and spirit

This is a personal research and demo project, shared for free so that others can learn from it. It is not a product: there is no support, no guarantee and nothing to buy.

- **The code and the guides** are under the [MIT license](LICENSE). Use them, change them and share them, as long as you keep the copyright notice.
- **The name "Low Code Bearded Bear" and the bear mascot** represent the author and are not part of that license. If you publish your own version, please give it another name and another hero.
- **The libraries** it uses keep their own licenses. Microsoft product names and screenshots belong to Microsoft. This project is not affiliated with Microsoft or endorsed by it.
