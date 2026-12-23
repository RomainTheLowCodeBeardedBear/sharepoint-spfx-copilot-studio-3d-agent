# 1. Prepare the site

**Goal:** a site with HR pages for the agent to read, and the park guide in its own library.

If you only want to play, without the agent, choose a site (step 1) and go to [guide 2](02-create-the-progress-list.md).

## 1. Choose the site

Use a communication site. To create one, open SharePoint, select **Create site**, then **Communication site**. Write its address in your note.

## 2. Create the HR pages

The fictional company in this demo has 19 HR pages. Start with these four: they are enough for the tests in guide 7.

- [HR FAQ](../kit/hr-pages/HR-FAQ.md)
- [Managing time off](../kit/hr-pages/Managing-time-off.md)
- [Health and insurance](../kit/hr-pages/Health-and-insurance.md)
- [New employees](../kit/hr-pages/New-employees.md)

For each one:

1. On your site, select **New**, then **Page**. Choose a blank page.
2. Type the title exactly as it appears in the file.
3. Add a **Text** web part and paste the content.
4. Select **Publish**. A draft is invisible to other people and to the agent.

![A published HR page, with questions as headings and short answers](images/sp-hr-page.png)

Add the [other pages](../kit/hr-pages) later. The signs in the park name them:

| Place in the park | Pages |
|---|---|
| Base camp | New employees, Contact HR, HR FAQ, Managing time off |
| Career trail | Learning and development, Mentoring, Careers and internal mobility, Interviewing guide |
| Hot springs | Health and insurance, Wellbeing at work |
| Honey reserve | Pay and payslips, Rewards and stock, Financial wellness and retirement |
| Campfire | Our values, Innovation and collaboration, Volunteering, Celebrating our people |
| Watchtower | Policies and procedures, Raising a concern |

You can use your own HR pages instead. To change the names on the signs, see [guide 10](10-change-the-game.md).

## 3. Store the park guide

HR pages do not say where the hot springs are. The agent finds that in a separate document.

1. Select **New**, then **Document library**. Name it `Park guide`.
2. Upload `Guide-du-parc.docx` from the `kit` folder.

Keep it in its own library, so that you can give the agent this library and nothing else.

## 4. Check that Copilot can see the site

Look next to the site name, at the top of the page.

- **No "Restricted" tag:** continue.
- **"Restricted" tag:** the site is hidden from Copilot and from company-wide search. The agent may answer that it finds nothing, even though the page is there.

To remove it, a SharePoint administrator:

1. Opens the SharePoint admin center, then **Sites** and **Active sites**.
2. Selects the site and opens the **Settings** tab.
3. Turns off **Restrict content from Microsoft Copilot** and saves.

The tag disappears before search has caught up. Microsoft gives no fixed delay, so do this early.

> Someone may have set this on purpose. Ask before you turn it off.

## Check

- [ ] The four pages open and are published.
- [ ] The park guide is alone in its library.
- [ ] The site has no **Restricted** tag.

---

[← Before you start](00-before-you-start.md) · [All guides](../README.md#follow-the-tutorial) · [Create the progress list →](02-create-the-progress-list.md)
