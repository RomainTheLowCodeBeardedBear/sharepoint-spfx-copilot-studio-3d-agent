# 3. Giving the agent context

One agent plays 19 bears, knows where the player stands and can start a walk. It has no tool, no topic and no variable for that. Everything goes through text. The code is in [src/agentText.ts](../src/agentText.ts).

## The context travels with each question

The agent never asks the game anything. The game puts a short block in front of every question:

```text
[Contexte du jeu]
Ours joué : Nina
Joueur : Alex
Zone : Camp de base
Quête « Ta première journée » : cherche les pages du planning, 2/5 trouvées
Zones découvertes : Camp de base
Accompagnement : tu peux conduire le joueur jusqu’à un lieu du parc. S’il veut y aller, nomme le lieu, le jeu s’occupe du trajet.
Langue de réponse : français

[Question du joueur]
Je suis bloqué
```

**Why with each question?** The player moves, changes language and talks to another bear in the same conversation. Context sent only once would soon be wrong.

**What is left out:** the solution of the puzzle. The agent cannot reveal through this block what it never received. Its instructions also forbid giving the answer.

**What this is not:** a security boundary. A player can type anything, including a fake context block. So the agent decides nothing that matters: it validates no quest and changes no data.

## Three layers of knowledge

| Layer | Holds | Changes |
|---|---|---|
| [Instructions](../kit/agent-instructions.txt) | Role, tone, map of the park, limits | Rarely |
| Knowledge | HR pages, park guide | When the content changes |
| Context block | Bear, zone, quest, language | Every question |

The map is in the instructions on purpose. "Where do I learn about X?" is the most common question, and the answer should not depend on a search. In our measurements the agent searched anyway, so this makes the answer reliable, not faster.

## Instructions: less script, more judgement

A first version listed a ready-made answer for each HR subject. It was fast and safe, but it was a FAQ with a costume. The current version gives a role, a tone, a map and a few firm limits, then lets the agent make the links. "I'm exhausted" can lead to the hot springs, although no rule says so.

One lesson from testing: a broad safety rule made the agent answer "I'm tired" with an emergency number. The rule now separates a bad day from real distress.

## From words to action

"Take me there" closes the chat and makes two bears walk. The agent does not call a function. **The game reads the text**, in both directions:

| Function | Reads | Finds |
|---|---|---|
| `wantsGuide` | The player | "emmène-moi", "take me there" |
| `acceptsGuide` | The bear, then the player | An offer, followed by a simple "yes" |
| `placeIn` | Both | The place to go to |

```ts
    const asked = wantsGuide(question) || acceptsGuide(lastAnswer, question);
```

If the place is already known, the walk starts at once, without calling the agent. It is faster and costs nothing.

Text is simplified first: lower case, no accents. "emmene moi" works as well as "emmène-moi". The camp is searched last, because directions often start from it: "from base camp, go to the hot springs" means the hot springs.

### Why not a tool in the agent?

A tool would be cleaner for complex actions. Here, there are seven places and one action. Reading the text needs no extra setup, works with any agent and can be tested without credits. The limit is clear too: an unexpected phrase is not understood, and the player uses the button. For more actions, or actions that change data, use a real tool.

## Cleaning the answer

Bubbles show plain text. `plainText` removes bold, headings, links and source marks, even though the instructions already ask for none. **Instructions guide a model, code guarantees a result.**

## Tests

[src/agentText.test.ts](../src/agentText.test.ts) checks the phrases, the places, the cleaning and the context with 17 tests, without calling the agent.

---

[← Calling the agent from the browser](02-calling-the-agent.md) · [Technical guide](README.md) · [The 3D world →](04-3d-world.md)
