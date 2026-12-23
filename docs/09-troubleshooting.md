# 9. Troubleshooting

Find the message or the symptom, then follow the link.

## The game

| What you see | Why | What to do |
|---|---|---|
| **Access denied** when uploading a package | You do not own the site, or its app catalog was not created properly | Ask the administrator to create it again (commands below) |
| The old version is still there | The package is uploaded, not deployed | [Guide 8](08-update-the-game.md) |
| The game is not in the page templates | The app is not added to the site | [Guide 3](03-install-the-game.md), step 3 |
| "Your progress is not being saved" | List address, column name or permission | [Guide 2](02-create-the-progress-list.md) |
| It saves for you, not for others | Players cannot write in the list | [Guide 2](02-create-the-progress-list.md), step 5 |
| "This browser cannot display 3D" | WebGL is not available, which can happen on virtual desktops | Try another browser or computer |
| Slow or blurry | The game lowers the quality to stay smooth | Close heavy apps, then reload |

To create the app catalog of a site again. **Check what it contains first**, because you will need to upload its packages again:

```powershell
Connect-SPOService -Url https://contoso-admin.sharepoint.com
Remove-SPOSiteCollectionAppCatalog -Site https://contoso.sharepoint.com/sites/your-site
Add-SPOSiteCollectionAppCatalog -Site https://contoso.sharepoint.com/sites/your-site
```

You do **not** need to allow custom scripts on the site for this game.

## Signing in to the agent

| What you see | Why | What to do |
|---|---|---|
| `AADSTS9002326` | The address is registered as **Web** | [Guide 5](05-allow-the-connection.md), step 1 |
| `AADSTS50011` | The address does not match exactly | Use the SharePoint root, with nothing after `.com` |
| `AADSTS65001`, or an approval request | Consent is missing | [Guide 5](05-allow-the-connection.md), step 4 |
| **Se connecter** appears | The browser could not reuse the session | Select it and allow the window |

## The bears

| What you see | Why | What to do |
|---|---|---|
| Nothing appears near a bear | One of the three identifiers is empty | [Guide 6](06-connect-the-agent.md) |
| "Oups, j'ai perdu le fil…" every time | Wrong identifier, agent not published or not shared, or limit reached | Check in that order |
| Your changes do nothing | The game uses the published version | **Publish** the agent |
| Answers quote another site | Work IQ is attached, or a source is too broad | [Guide 4](04-create-the-agent.md), steps 3 and 4 |
| Very slow answers | The model is set to a high level | Move the slider towards **Faster**, then publish |

### The agent does not find the HR pages

Check in this order:

1. The page is **published**, not a draft.
2. The site has no **Restricted** tag ([guide 1](01-prepare-the-site.md), step 4).
3. Search has caught up. In SharePoint search, look for `path:"https://contoso.sharepoint.com/sites/your-site"`. No result means that the pages are not visible yet: wait and try again.
4. The knowledge source points to `/SitePages`.
5. The person asking can open the page.

In the **Preview** tab of Copilot Studio, open the search step above the answer to see what the agent searched.

## Still stuck?

Press **F12**, open the **Console** tab and do it again. Red lines often name the cause. If you open an issue, hide your identifiers and your company's name first.

---

[← Update the game](08-update-the-game.md) · [All guides](../README.md#follow-the-tutorial) · [Change the game yourself →](10-change-the-game.md)
