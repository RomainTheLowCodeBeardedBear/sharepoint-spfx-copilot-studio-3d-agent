# 8. Update the game

**Goal:** install a new version without losing anyone's progress.

Progress is in the list and the agent settings are in the page. Neither is in the package, so an update does not touch them.

## 1. Replace the package

1. Download the new `.sppkg` from [Releases](../../../releases). Keep the old one.
2. Open the app catalog, select **Upload** and replace the existing file.
3. In the trust window, select **Deploy**.

> **Do not skip Deploy.** An uploaded package that is not deployed changes nothing: the site keeps the old version.

## 2. Update the app on the site

1. Open **Site contents**.
2. On **Low Code Bearded Bear Park**, select **...**, then **Details**.
3. Select the update button.

**You cannot find it?** If the package is in the site's own app catalog, a script can do it. As a site owner:

1. Open any page of the site, press **F12** and open the **Console** tab.
2. Paste [update-app.js](../kit/update-app.js) and press **Enter**.

It deploys the package, updates the app and shows the installed version.

## 3. Reload

Open the game and press **Ctrl + F5**.

## 4. Update the agent too

If the release changes the park guide or the instructions:

1. Replace `Guide-du-parc.docx` in its library.
2. Paste the new instructions into the agent.
3. **Publish** the agent.

---

[← Test, share and control the cost](07-test-and-share.md) · [All guides](../README.md#follow-the-tutorial) · [Troubleshooting →](09-troubleshooting.md)
