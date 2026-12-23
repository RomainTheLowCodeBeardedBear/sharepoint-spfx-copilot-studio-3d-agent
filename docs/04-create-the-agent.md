# 4. Create the agent in Copilot Studio

**Goal:** a published agent that speaks like a bear, knows the park and can read the HR pages.

One agent plays every bear. With each question, the game tells it which bear it is, where the player stands and how the quest is going.

> **Your screens look a little different?** The screenshots were taken in December 2026 in an *early access* environment, where new features arrive first. The steps are the same in a regular environment.
>
> To get early access too, a Power Platform administrator creates an environment in the [admin center](https://admin.powerplatform.microsoft.com), chooses the **United States** region and ticks the early access option. Its data is then stored in the United States: use it for tests, not for real HR content.

## 1. Create it

1. Open [Copilot Studio](https://copilotstudio.microsoft.com).
2. At the bottom left, check the **environment**. The agent and its credits live there.
3. On the home page, select the **Agent** tile. This creates an agent on the **Microsoft Copilot harness**.
4. Name it, for example `Bearded Bear Park Agent`.
5. Save.

> The name you type before the first save becomes part of the **schema name**, which can never change. Avoid "test".

## 2. Give it a personality

1. Open [agent-instructions.txt](../kit/agent-instructions.txt) and copy everything.
2. Paste it into **Instructions**, on the **Build** tab. Save.

![The Build tab, with the instructions on the left and the settings on the right](images/agent-build.png)

The instructions are in French. The game also tells the agent which language to answer in, so English works too.

Why they are written this way:

| The instructions | So that |
|---|---|
| Give a role and a tone, not ready-made answers | The agent makes its own links. "I'm tired" can lead to the hot springs |
| Ask for the start of an answer, then a place | The chat sends people to play. It does not replace the game |
| List the places and their direction | "Where do I learn about X?" needs no search |
| Forbid inventing rules or numbers | A wrong HR answer is worse than "I don't know" |
| Separate a bad day from real distress | A tired player is not sent to an emergency number |

## 3. Add the knowledge

On the **Build** tab, select **+** next to **Knowledge**, then **SharePoint**.

![The Add knowledge window, with SharePoint in the featured sources](images/agent-knowledge.png)

Add two sources:

| Address | Name | Description |
|---|---|---|
| Your `Park guide` library | Park and game guide | Places, quests, controls and hints of the game |
| `https://contoso.sharepoint.com/sites/your-site/SitePages` | Onboarding and intranet | HR rules, benefits, pay, time off and contacts |

**Do not add the whole site.** Its documents may include drafts or old policies, and the agent would quote them.

The agent reads SharePoint with the player's own rights. It does not use a page that the player cannot open.

## 4. Change three settings

| Setting | Do this | Why |
|---|---|---|
| **Work IQ**, in the tools | Remove it | It can bring in content from other sites the user has access to |
| **Memory** | Turn it off | The game already sends the context each time |
| **Model**, then the slider | Move it towards **Faster** (Low or Medium) | With High, answers took more than 25 seconds. Higher levels also use more credits |

![The model menu, with the slider set to the fastest level](images/agent-model.png)

*Taken before Memory was turned off: yours should say **Off**.*

## 5. Try it here first

Open the **Preview** tab and ask:

> Comment je me renseigne sur la mutuelle ?

**You should get** a short answer that sends you to the hot springs (*sources chaudes*), to the east.

Then ask something that is only in the HR pages:

> Combien de jours pour un déménagement ?

**You should get** one working day per year, with proof of address. The search steps appear above the answer, and the credits used at the top.

![The agent searches SharePoint, then answers in one sentence](images/agent-preview.png)

In the preview, the agent does not know which bear it plays or where you are. That is normal: the game sends it.

## 6. Publish it and note its identifiers

1. Select **Publish**.
2. On the **Build** tab, select **+** next to **Triggers**. Scroll down and choose **Microsoft 365 Agents SDK**. Some versions of Copilot Studio show it under **Channels**, then **App**.

   ![The Add a trigger window](images/agent-triggers.png)

3. Under **Configuration**, open the **Node.js** tab. Copy `environmentId` and `schemaName` into your note, without the quotes.

   ![The Node.js configuration shows the environment ID and the schema name](images/agent-sdk.png)

4. Select **Done**. There is nothing else to configure here.

You do not need the connection string. If this screen is empty, save, publish and open it again.

> **Publish after every change.** The game always talks to the published version, never to your draft.

## Check

- [ ] The preview sends you to the hot springs and knows the rule for moving house.
- [ ] Only two knowledge sources are attached, and Work IQ is gone.
- [ ] The agent is published.
- [ ] You wrote down the environment ID and the schema name.

---

[← Install the game](03-install-the-game.md) · [All guides](../README.md#follow-the-tutorial) · [Allow the game to call the agent →](05-allow-the-connection.md)
