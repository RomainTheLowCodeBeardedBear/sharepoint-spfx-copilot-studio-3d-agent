# 3. Install the game

**Goal:** the game runs on a page of your site.

## 1. Find your app catalog

Ask your SharePoint administrator which case applies.

- **Your site has its own app catalog.** Open `https://contoso.sharepoint.com/sites/your-site/AppCatalog`. This is the best choice for a test: the game stays on this site.
- **Only the company has one.** The administrator installs the package there.
- **You want one for your site.** The administrator creates it with the SharePoint Online Management Shell:

```powershell
Connect-SPOService -Url https://contoso-admin.sharepoint.com
Add-SPOSiteCollectionAppCatalog -Site https://contoso.sharepoint.com/sites/your-site
```

The company must already have a tenant app catalog, otherwise the second command fails.

## 2. Upload the package

1. Open the app catalog.
2. Select **Upload** and choose `bearded-bear-park.sppkg`. Use the button rather than drag and drop: it opens the next window.
3. A window asks whether you trust the package. Leave the option to share it with all sites unticked, then select **Deploy**.

**You should see** the package in the list, deployed, with no error message.

> **No trust window?** The package is uploaded but not active. Delete it from the app catalog, then upload it again with the button.

## 3. Add the app to the site

1. Select the gear, then **Site contents**.
2. Select **New**, then **App**.
3. Find **Low Code Bearded Bear Park** and select **Add**.

**You should see** the game in the site contents, with the type **App** (*Application* in French):

![Low Code Bearded Bear Park in the site contents](images/sp-contents.png)

## 4. Create the page

1. On the home page of the site, select **New**, then **Page**.
2. Look for the **Apps** templates and choose **Low Code Bearded Bear Park**. The game then fills the whole page.
3. Give the page a title and publish it.

**No Apps templates?** Create a blank page, add the **Low Code Bearded Bear Park** web part to it, and publish.

## 5. Play

1. Open the page. The title screen greets you by your first name, in French. Use **FR | EN** at the top right to switch.
2. Enter the park, walk a little, then reload the page.
3. The title screen now offers to continue the adventure.

| Key | Action |
|---|---|
| WASD, ZQSD or arrows | Move |
| Shift | Run |
| Space | Jump |
| E | Talk, read |
| Mouse | Look around |

![The title screen of the game](images/title.jpg)

## Check

- [ ] The game opens and knows your name.
- [ ] After a reload, it offers to continue.
- [ ] A row with your name exists in the `OnboardingProgress` list.

![The progress list, with one row for the player](images/sp-list.png)

*The Status column is an optional extra: the game does not use it.*

**The game works.** The bears chat with each other, but you cannot ask them anything yet. The next three guides add that.

> A message says that progress is not being saved? Go back to [guide 2](02-create-the-progress-list.md): the list address, a column name or a permission is wrong.

---

[← Create the progress list](02-create-the-progress-list.md) · [All guides](../README.md#follow-the-tutorial) · [Create the agent in Copilot Studio →](04-create-the-agent.md)
