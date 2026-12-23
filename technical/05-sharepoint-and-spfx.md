# 5. SharePoint and SPFx

## The web part is a thin shell

[BeardedBearParkWebPart.ts](../src/webparts/beardedBearPark/BeardedBearParkWebPart.ts) does four things: it gives the game the user's name, creates the store, creates the agent if its three settings are filled in, and sizes the game to the window.

`supportedHosts` includes `SharePointFullPage`, so the game can fill a page on its own. The drawback: such a page may not show the web part settings. The [connect-agent.js](../kit/connect-agent.js) script writes them instead.

## Saving progress

[sharePointStore.ts](../src/sharePointStore.ts) keeps one row per player, written with the player's own permissions. Three rules protect the data:

**Never save before a successful load.** If reading fails, the game starts from zero. Saving at that moment would erase real progress.

```ts
    if (!this.loaded) throw new Error('Progress was never loaded');
```

**One save at a time.** Saves go through a queue. Without it, two quick events could create two rows for the same player.

**Skip useless writes.** Nothing is sent when the state has not changed.

The full state is JSON in `GameState`. The other columns are copies for people who read the list. This way, a new quest needs no new column.

### Privacy and trust

The list only shows people the items they created. It is a list setting, not something the game enforces. People who manage the list can still see every row.

Scores are computed in the browser, so a curious player can edit their own row. This is acceptable for a game. It is not acceptable for mandatory training.

## Loading the chat only when needed

| File | Size before compression | Loaded |
|---|---|---|
| Game | 707 KB | With the page |
| Agent client | 627 KB | At the first chat |
| Sign-in | 264 KB | At the first chat |

The split comes from `import()` with a chunk name. A player who never talks to a bear never downloads the chat libraries.

## Two packaging problems

**A Microsoft package broke the build.** `@microsoft/agents-activity` points webpack to a TypeScript file it cannot read. The fix was to not import it at all: the client package ships a ready-made browser bundle, and a plain object typed from its own method is enough.

```ts
type Question = Parameters<CopilotStudioClient['executeStreaming']>[0];
```

**Licence notices ended up in separate files.** The SPFx build moves third-party notices to `.LICENSE.txt` files. [keep-license-in-bundle.js](../config/keep-license-in-bundle.js) puts them back at the top of each script, so the package only contains JavaScript and keeps its notices.

## Installing an update

Uploading, deploying and upgrading are **three** separate operations. A package can be uploaded and valid while the site still runs the old version. [update-app.js](../kit/update-app.js) does the last two and reports the installed version.

---

[← The 3D world](04-3d-world.md) · [Technical guide](README.md) · [Choices and limits →](06-choices-and-limits.md)
