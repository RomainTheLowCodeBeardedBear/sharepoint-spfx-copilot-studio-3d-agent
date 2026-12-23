# 6. Choices and limits

## What was rejected

| Option | Why not |
|---|---|
| Web chat in an iframe | The game could not style it, read the answers or send the context |
| A server between the game and the agent | One more thing to host, secure and pay for. Delegated sign-in makes it unnecessary here |
| Standard harness with topics | The bears must improvise, not follow a script |
| Customer Conversation harness | In December 2026, its **Custom app** channel is marked "Coming soon". Its documented voice channels are phone and contact centers |
| One agent per bear | 19 agents to maintain for a change of name and tone |
| React Three Fiber | Current versions need React 19. SPFx 1.24 uses React 18 |
| 3D model files | Licences, downloads and a second tool to learn |

## Security

**What protects the project**

- The player signs in with their own account. The agent reads SharePoint with the player's rights.
- The app registration is single-tenant, has no secret and one delegated permission.
- The agent has no tool that changes data.

**What to know before using it for real**

- **Tokens are in `sessionStorage`, on the SharePoint domain.** Another script running on the same page could read them. Every SPFx solution on the site shares that domain, so its safety depends on all the others. See [page 7](07-spfx-or-cmr.md).
- The web part settings, including the agent identifiers, are readable by anyone who can open the page. They are not secrets, but they should not be published.
- A player can try to bend the agent with clever text. The damage is limited to a strange answer, because the agent cannot act.
- The questions go to the agent with a first name and the quest progress. Tell the players.

## Limits

- **Speed.** 6 to 17 seconds per answer is long for a game. See the [measurements](02-calling-the-agent.md#speed).
- **One quest.** The other places have a sign and bears to talk to.
- **Language.** The choice of English is not remembered. The instructions, park guide and context block are in French.
- **Accessibility.** Windows and the chat work with the keyboard and announce changes. The 3D world itself is not usable without sight.
- **Phones.** The layout adapts, but there are no touch controls to walk.
- **Tests.** Only the text functions have tests in the repository. The walk and camera checks were run by hand.

## Not tested

- A complete installation on an empty site, by someone else.
- A regular account, with no administrator role.
- Many players at the same time.
- The game on Copilot Managed Runtime.

---

[← SharePoint and SPFx](05-sharepoint-and-spfx.md) · [Technical guide](README.md) · [SPFx or Copilot Managed Runtime? →](07-spfx-or-cmr.md)
