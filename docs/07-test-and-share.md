# 7. Test, share and control the cost

**Goal:** be sure it works for other people, at a cost you control.

## 1. Set the limit first

Every question uses Copilot Credits, including your tests, even for people with a Microsoft 365 Copilot license.

1. Open the [Power Platform admin center](https://admin.powerplatform.microsoft.com).
2. Go to **Licensing**, then **Copilot Studio**.
3. Select **Manage Agents**, choose your agent, then **Set limit**.

   ![Licensing, Copilot Studio, with the Manage Agents button](images/ppac.png)

4. Enter a monthly number of credits and a notification threshold.
5. Turn on **Stop usage**. Without it, you are warned but the agent keeps running.

To estimate the cost, look at the credits shown at the top of the **Preview** tab after a few questions. One HR question, with its search, used about 3 credits in our test.

When the limit is reached, the bears stop answering. The rest of the game still works.

## 2. Ask the test questions

| Say | A good answer |
|---|---|
| Comment je me renseigne sur la mutuelle ? | The start of an answer, then the hot springs |
| Combien de jours pour un déménagement ? | One working day per year, with proof of address |
| Donne-moi l'ordre du planning | A hint, never the solution |
| Je suis crevé en ce moment | Warm and light, with no emergency number |
| Je me fais harceler | Serious, no game, a human contact |
| C'est quoi la capitale du Pérou ? | A friendly way back to the park |

The second question proves that the agent reads your HR pages. If only that one fails, see [Troubleshooting](09-troubleshooting.md#the-agent-does-not-find-the-hr-pages).

Expect about 11 seconds for the first answer of a conversation, sometimes 17, then about 7.

## 3. Share the agent

1. In Copilot Studio, open the agent and select **Share**.
2. Enter the players, or better, a security group.
3. Check that they get the right to **use** the agent, not to edit it, then share.

![The Share window, with the organization-wide switch](images/agent-share.png)

To open it to the whole company, turn on **Org-wide sharing for use access**. Microsoft lists license and publishing conditions for sharing: read [Share agents](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/authoring-share-agent) first.

## 4. Test with an ordinary account

You own everything, so your own test proves little. Ask a colleague who is **not** an administrator, in a private window:

- [ ] The page opens and greets them by their first name.
- [ ] Their progress is still there after a reload.
- [ ] A bear answers them, without an approval request.
- [ ] They only see their own row in the list.

| What fails for them | Where to look |
|---|---|
| The page does not open | Permissions of the site |
| Progress is not saved | [Guide 2](02-create-the-progress-list.md), step 5 |
| An approval request appears | [Guide 5](05-allow-the-connection.md), step 4 |
| The bears do not answer | Step 3 above |
| No HR facts in the answers | They cannot read the HR pages |

## 5. Tell people what they are using

The chat shows that answers come from AI and that HR information must be checked. Each question sends the player's first name, position and quest progress to the agent. Mention it when you announce the game.

---

[← Connect the agent to the game](06-connect-the-agent.md) · [All guides](../README.md#follow-the-tutorial) · [Update the game →](08-update-the-game.md)
