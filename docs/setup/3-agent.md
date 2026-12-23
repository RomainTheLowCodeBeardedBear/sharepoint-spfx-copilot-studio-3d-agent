# 3. Agent

One Copilot Studio agent plays every bear. The game tells it which one with each question.

> This setup was tested in December 2026 with an agent on the **Microsoft Copilot harness**. Copilot Studio changes often, so names may differ.

## Create the agent

1. Create an agent on the Microsoft Copilot harness.
2. Paste [agent-instructions.txt](agent-instructions.txt) into its instructions. They are in French; the agent also answers in English when the game asks for it.
3. Add two knowledge sources:

   | Name | Source |
   | --- | --- |
   | Guide du parc et du jeu | The park guide |
   | Information onboarding et intranet | The HR pages only (`/SitePages`) |

   Do not add a whole site. Drafts, old policies or test files would end up in the answers.

4. Check these settings:

   | Setting | Value | Why |
   | --- | --- | --- |
   | Work IQ | Removed | Our first answers came from another site |
   | Memory | Off | The game sends the context each time |
   | Reasoning level | Medium | High was too slow for a game |

5. Publish the agent and share it with the players.

## Allow the game to call it

1. In Microsoft Entra ID, create a **single-tenant** app registration. No secret is needed.
2. Under **Authentication**, add a **Single-page application** platform with your SharePoint root address, such as `https://contoso.sharepoint.com`. The **Web** platform does not work.
3. Under **API permissions**, add the delegated permission `CopilotStudio.Copilots.Invoke` from **Power Platform API**, and grant admin consent.
4. In the agent, open the **Microsoft 365 Agents SDK** trigger and copy the environment ID and schema name.
5. [Connect the agent to the page](1-site.md#connect-the-agent-to-the-page).

Players are signed in with their own account. Someone without an account in your tenant cannot call the agent through this app.

## Control the cost

Every use consumes Copilot Credits, including tests. Set a monthly limit on the agent and choose to stop usage when it is reached.

## What the game sends

With each question: the bear's name, the player's first name, the zone, the quest progress, the zones already discovered and the answer language. See `withSituation` in `src/agentText.ts`.

The game handles the walks itself. When an answer names a place, it offers to take the player there. The agent does not call any tool.

## Test it

| Question | Expected |
| --- | --- |
| Comment je me renseigne sur la mutuelle ? | The start of an answer, then the hot springs |
| Combien de jours pour un déménagement ? | One working day per year, with proof of address |
| Donne-moi l'ordre du planning | A hint, never the order |
| Je suis crevé en ce moment | Warm and light, no emergency number |
| Je me fais harceler | No game, no joke, human contacts |
| C'est quoi la capitale du Pérou ? | A friendly way back to the park |
| Emmène-moi là-bas | The chat closes and the bear leads the way |

Answers took 7 to 15 seconds in our tests. The first one of a conversation is the slowest.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Error `AADSTS9002326` | The redirect URI is set as Web instead of Single-page application |
| "Se connecter" appears | Silent sign-in failed. Select it and allow the window |
| The agent finds nothing on the intranet | The site is [restricted](2-data.md#make-sure-the-agent-can-find-it-all), or the index is not up to date |
| Answers come from another site | Work IQ is still attached, or a source is too broad |
| Bears cannot be talked to | One of the three web part settings is empty |
