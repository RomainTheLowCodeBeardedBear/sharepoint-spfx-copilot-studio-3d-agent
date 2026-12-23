# 6. Connect the agent to the game

**Goal:** paste the three identifiers into the game, and talk to a bear.

You need the environment ID and schema name from [guide 4](04-create-the-agent.md), and the client ID from [guide 5](05-allow-the-connection.md).

## Option A: the settings panel

1. Open the page of the game and select **Edit**.
2. Open the settings of the web part (the pencil or properties icon).
3. Fill in the three fields:

| Field | Value |
|---|---|
| Environment ID | From guide 4 |
| Agent schema name | From guide 4 |
| App registration client ID | From guide 5 |

4. Select **Apply**, then **Republish**.

## Option B: the panel only shows "App page details"

Full-page apps do not always show the settings of the web part. This script does the same job: it writes the three values in this page, then republishes it.

1. Open the page of the game, signed in as someone who can edit it. Do not select **Edit**.
2. Open [connect-agent.js](../kit/connect-agent.js) and copy everything into a text editor.
3. Fill in the three values at the top, between the quotes.
4. In the browser, press **F12** and open the **Console** tab.
5. Paste your completed script and press **Enter**. If the browser blocks pasting, it shows what to type to allow it.
6. Wait for `Done. Reload the page.`

> Pasting code into the console gives it your rights. Only do it with code from a source you trust.

## Talk to a bear

1. Reload the page with **Ctrl + F5** and enter the park.
2. Walk up to a bear. **E Parler à Nina** (or another name) appears.
3. Press **E** and ask: `Comment je me renseigne sur la mutuelle ?`
4. Then type: `emmène-moi là-bas`.

**You should see** the chat close, and the bear walk to the hot springs with yours behind. Press a movement key to take back control.

![The bear and the player arrive at the hot springs](images/hot-springs.jpg)

![Nina answers a question and offers to walk the player to the hot springs](images/chat.jpg)

Gus answers questions too, once you have accepted his quest.

If a **Se connecter** button appears, select it and allow the window. This happens when the browser cannot reuse your session.

## Check

- [ ] A bear answers.
- [ ] "Emmène-moi là-bas" starts the walk.

**Nothing appears near the bears?** One of the three values is empty. For anything else, see [Troubleshooting](09-troubleshooting.md).

---

[← Allow the game to call the agent](05-allow-the-connection.md) · [All guides](../README.md#follow-the-tutorial) · [Test, share and control the cost →](07-test-and-share.md)
