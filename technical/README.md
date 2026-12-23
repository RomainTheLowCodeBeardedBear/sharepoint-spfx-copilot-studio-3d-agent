# Technical guide

How the project works inside, and why it was built this way. To install it, use the [tutorial](../README.md#follow-the-tutorial) instead.

![In a SharePoint page, an SPFx web part holds the 3D game and the chat. The chat talks to a Copilot Studio agent. The game saves to a SharePoint list](../docs/images/architecture.svg)

## Pages

| | Page | Read it to learn |
|---|---|---|
| 1 | [Architecture](01-architecture.md) | Who talks to whom, and the journey of one question |
| 2 | [Calling the agent from the browser](02-calling-the-agent.md) | Sign-in, streaming and errors with the Microsoft Copilot harness |
| 3 | [Giving the agent context](03-agent-context.md) | One agent for 19 bears, and answers that trigger actions |
| 4 | [The 3D world](04-3d-world.md) | Terrain, bears, camera and guided walks, all in code |
| 5 | [SharePoint and SPFx](05-sharepoint-and-spfx.md) | Saving, lazy loading and packaging |
| 6 | [Choices and limits](06-choices-and-limits.md) | What was rejected, what is weak, what is not tested |
| 7 | [SPFx or Copilot Managed Runtime?](07-spfx-or-cmr.md) | Cost, governance and security compared |

Short on time? Read [2](02-calling-the-agent.md), [3](03-agent-context.md) and [7](07-spfx-or-cmr.md).

## For AI coding tools

- [AGENTS.md](../AGENTS.md): commands, rules and traps for working on this repository.
- [rebuild-spec.md](rebuild-spec.md): a specification to rebuild the same idea, with a test for each step. Change the theme and give it to your coding agent.

## Versions

Written in December 2026 for version 1.0.2: SPFx 1.24.2, React 18.3.1, Three.js 0.188.0, `@microsoft/agents-copilotstudio-client` 1.10.2 and `@azure/msal-browser` 4.30.0. Copilot Studio and its prices change often: check the linked Microsoft pages.
