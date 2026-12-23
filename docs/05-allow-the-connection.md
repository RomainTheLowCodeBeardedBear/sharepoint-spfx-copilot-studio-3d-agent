# 5. Allow the game to call the agent

**Goal:** an app registration, so that Microsoft lets the game call the agent on behalf of the player.

## Is it safe?

The game runs in the browser, so it cannot keep a secret. It does not need one:

- Each player signs in with their own work account.
- Someone without an account in your company is refused.
- The client ID is not a password. On its own, it opens nothing.

**Never create a client secret for this project.**

## 1. Create the registration

1. Open the [Microsoft Entra admin center](https://entra.microsoft.com).
2. Go to **App registrations** and select **New registration**.
3. Name it `Bearded Bear Park`.
4. Under supported account types, choose the **single tenant** option: only accounts from your company.
5. Under **Redirect URI**, choose **Single-page application (SPA)** in the list, then enter the root of your SharePoint, with nothing after `.com`:

   ```text
   https://contoso.sharepoint.com
   ```

6. Select **Register**.

> **The classic mistake: choosing Web instead of Single-page application.** Sign-in then fails with error `AADSTS9002326`. To fix it, open **Authentication**, remove the Web entry and add the same address as a single-page application.

![The Authentication page, with the address listed as a single-page application](images/entra-authentication.png)

*The `localhost` address is only for developers, see [guide 10](10-change-the-game.md).*

## 2. Note the client ID

On the **Overview** page, copy the **Application (client) ID** into your note. Do not confuse it with the object ID just below.

![The Overview page, with the Application (client) ID](images/entra-overview.png)

## 3. Add the permission

1. Open **API permissions** and select **Add a permission**.
2. Open **APIs my organization uses** and search for `Power Platform API`.
3. Choose **Delegated permissions**.
4. Under **CopilotStudio**, tick **CopilotStudio.Copilots.Invoke**.
5. Select **Add permissions**.

*Delegated* means "in the name of the signed-in player". The other type, *Application*, is for servers and needs a secret.

**Power Platform API is not in the list?** An administrator can add it to your tenant by following [Microsoft's instructions](https://learn.microsoft.com/power-platform/admin/programmability-authentication-v2).

## 4. Have it approved

An administrator selects **Grant admin consent** on the same page. Without it, each player may be asked for permission, or blocked.

If an administrator approved the game from the sign-in window instead, the permission appears lower on the page, under **Other permissions granted**. That works too.

## Check

- [ ] The address is listed under **Single-page application**, not Web.
- [ ] `CopilotStudio.Copilots.Invoke` is listed as **Delegated**, and consent is granted.
- [ ] There is no client secret.
- [ ] You wrote down the client ID.

---

[← Create the agent in Copilot Studio](04-create-the-agent.md) · [All guides](../README.md#follow-the-tutorial) · [Connect the agent to the game →](06-connect-the-agent.md)
