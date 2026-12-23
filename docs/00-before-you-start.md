# 0. Before you start

This tutorial starts from nothing and ends with a 3D game in your SharePoint, where bears answer questions through a Copilot Studio agent. You do not need to write code.

## The route

![The seven steps: site, list, game, agent, permission, connection, sharing](images/route.svg)

| Part | Guides | What works at the end |
|---|---|---|
| The game | 1 to 3 | You can play, and progress is saved |
| The agent | 4 to 6 | The bears answer questions |
| Opening it to others | 7 | Your colleagues can play |

You can stop after guide 3. The game works without the agent: only the free chat is missing.

## What you need

| For | You need | If you do not have it |
|---|---|---|
| Everything | A Microsoft 365 work account and a SharePoint site you own | Ask IT for a test site |
| Guide 3 | An app catalog | A SharePoint administrator creates one |
| Guide 4 | Copilot Studio, in an environment with Copilot Credits | Ask your Power Platform administrator |
| Guide 5 | The right to create an app registration, and an administrator to approve it | Ask your Entra ID administrator |

**Use a test site first.** Nothing here deletes content, but you will change lists, pages and permissions.

> **Cost.** The Microsoft Copilot harness consumes Copilot Credits for every use: building, testing and playing. [Guide 7](07-test-and-share.md) shows how to set a limit. Do it before you invite anyone.

## Download the files

1. Open the [Releases](../../../releases) page and download `bearded-bear-park.sppkg`. This is the game, ready to install.
2. On the main page of this repository, select **Code**, then **Download ZIP**. Extract it. You will use its `kit` folder:

| File | Used in |
|---|---|
| `hr-pages` | Guide 1: the text of 19 HR pages |
| `Guide-du-parc.docx` | Guide 1: what the agent knows about the park |
| `agent-instructions.txt` | Guide 4: the personality of the bears |
| `connect-agent.js` | Guide 6: only if the settings panel is missing |
| `update-app.js` | Guide 8: only if the update button is missing |

## Values to write down

Copy this table into a note. You will fill it in along the way.

| Value | Found in | Yours |
|---|---|---|
| Site address | Guide 1 | `https://contoso.sharepoint.com/sites/...` |
| Environment ID | Guide 4 | |
| Agent schema name | Guide 4 | |
| Application (client) ID | Guide 5 | |

These are not passwords, but they identify your company. Do not post them publicly.

## Words you will meet

| Word | In plain language |
|---|---|
| **Web part** | A block you place on a SharePoint page. The game is one |
| **SPFx** | SharePoint Framework: how developers build web parts |
| **`.sppkg` file** | The package that contains the web part |
| **App catalog** | Where SharePoint stores the packages it trusts |
| **Agent** | The assistant you build in Copilot Studio |
| **Harness** | The engine that runs the agent. This project uses the **Microsoft Copilot harness** |
| **Knowledge** | The documents and pages the agent may read |
| **App registration** | An identity card for the game, so that Microsoft lets it talk to the agent |
| **Entra ID** | Where Microsoft manages accounts and app registrations (formerly Azure AD) |

Some SharePoint screenshots are in French. The text gives the English names of the buttons.

In the examples, replace `contoso` with your company's name in SharePoint addresses.

---

[All guides](../README.md#follow-the-tutorial) · [Prepare the site →](01-prepare-the-site.md)
