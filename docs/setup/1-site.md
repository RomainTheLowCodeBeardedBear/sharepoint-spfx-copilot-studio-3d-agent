# 1. Site

The demo uses a SharePoint communication site in English. Any modern site works.

## Install the app

1. Get `bearded-bear-park.sppkg` from the release, or build it with `npm run build`.
2. Open an app catalog. To limit the app to one site, a SharePoint administrator can create a site app catalog:

   ```powershell
   Connect-SPOService -Url https://contoso-admin.sharepoint.com
   Add-SPOSiteCollectionAppCatalog -Site https://contoso.sharepoint.com/sites/intranet
   ```

3. Use the **Upload** button. In the trust window, select **Deploy**.
4. In **Site contents**, add the app to the site.

## Create the page

Create a page from the **Apps** templates and choose **Low Code Bearded Bear Park**. The game then fills the whole page. It also works as a web part on a regular page.

## Update to a new version

1. Upload the new package over the old one and select **Deploy**.
2. In **Site contents**, open the details of the app and update it.
3. Reload the page with Ctrl + F5.

If the old version stays, the package was probably uploaded but not deployed. Select it in the app catalog and deploy it. If the trust window never opens, delete the package and upload it again.

## Connect the agent to the page

Do this after [step 3](3-agent.md). Edit the web part and fill in the environment ID, the agent schema name and the client ID, then republish.

On a full-page app, the panel may only show the page details. In that case, open the page as an editor, fill in the values at the top of [configure-app-page.js](configure-app-page.js) and run it in the browser console. It changes and republishes this page only.
