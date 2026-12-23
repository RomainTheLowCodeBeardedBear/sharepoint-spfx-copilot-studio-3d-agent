# 7. SPFx or Copilot Managed Runtime?

This demo uses SPFx. That does not make SPFx the right answer for every app. **Copilot Managed Runtime (CMR)** hosts line-of-business apps in a Microsoft environment, with governance applied from the start.

> **In one sentence:** SPFx looks free because the bill arrives later, in reviews, maintenance and risk. With CMR, you pay a little on every call, and governance is part of the platform.

*Prices and rules checked on 23 December 2026. See the sources below.*

## What you pay

| | SPFx | CMR |
|---|---|---|
| The agent | Copilot Credits | Copilot Credits |
| Running the app | Nothing | 0.1 credit per API call, or a Power Apps Premium license |
| SharePoint data | Nothing more | 0.1 credit per call |
| Dataverse data | A license, most likely* | 0.1 credit per call. No Premium license required |
| Loading the app | Nothing | Each file loaded at launch counts as a call |

\* *We found no Microsoft page about Dataverse called from SPFx specifically. The general licensing rules point to a license for each user. Check with your licensing contact.*

With a Power Apps Premium license, normal use of a CMR app consumes no credits.

### How much is it really?

Microsoft gives this example: a department app, 300 people, one launch a day and 8 data calls each. The cost is **US$59.40 a month**, about 20 cents per person.

For comparison, one HR question to our agent used about 3 credits in a single test. That is the price of 30 API calls. **In an app like this one, the AI costs more than the hosting.**

So the saving with SPFx is real, but often small. One day of a developer repairing an old web part can cost more than months of CMR.

## What you control

| Question | SPFx | CMR |
|---|---|---|
| Who checks the app before it runs? | An administrator approves a package | Tenant rules apply from creation |
| Which data can it reach? | Whatever the user and the granted permissions allow | Approved connectors |
| Which external content can it load? | SharePoint's own policy, and your review | A content security policy by default |
| Who can it be shared with? | Site permissions | Sharing rules |
| Who owns it, and who uses it? | You keep the inventory | Visible in the Microsoft 365 admin center |
| How do you stop it? | Remove or disable the package | Block the app |

## The weak points of SPFx

SPFx is supported and widely used. It is not "without governance". But a large part of that governance is a promise made by people:

- **Approval is trust, not proof.** Microsoft says so: an app catalog approval is a decision to trust the code, not a guarantee that it is safe.
- **The code runs in the page, as the current user.** It can do what that user can do in SharePoint.
- **API permissions are shared.** A permission approved for one solution goes to a common principal that other components can use. Isolated web parts, which avoided this, were retired in April 2026.
- **It ages.** Someone must update the libraries, follow SPFx versions and still be there in three years.

These are the old problems of custom web parts, in a modern package.

**Our own game is an example.** It uses its own app registration, so its permission is not shared. But its tokens stay in the tab, on the SharePoint domain, where another script on the page could read them.

## What CMR does not solve

CMR frames the app. It does not correct bad code, data shared too widely, or an agent with the wrong sources. It also has its own cost to watch, and people need a license or a spending policy to open an app.

## Which one?

| Your case | Choose |
|---|---|
| The experience must live inside a SharePoint page | SPFx |
| A demo, an event, content with low sensitivity | SPFx |
| Dataverse, or sensitive data | CMR |
| A business app that people depend on | CMR |
| Many makers, many apps, a small IT team | CMR |
| Nobody to maintain the code | Not SPFx |
| SPFx with Dataverse | Think twice: you may pay for licenses **and** build the governance yourself |

## Our recommendation

**SPFx is attractive, but it leaves you with governance and security work. CMR looks more expensive, but it gives business apps a dedicated and governed foundation.**

- For a **line-of-business app**, start with CMR. Choose SPFx only for a reason you can write down.
- For an **experience inside the intranet**, SPFx is still a good choice, with a named owner, a code review and an update plan.

This game belongs to the second case. Treat it as a technology demo, not as a model for every app. A version for CMR should be possible, because CMR accepts code-first apps, but we have not tried it.

### If you choose SPFx anyway

- [ ] A named technical owner, and a second person who can build the package.
- [ ] An inventory: version, permissions, data, contact.
- [ ] A code and dependency review before each deployment.
- [ ] A site app catalog, to limit where it can be installed.
- [ ] The smallest possible permissions, and no secret in the code.
- [ ] A date to review it, and a plan to remove it.

## Sources

- [What is Microsoft Copilot Managed Runtime](https://learn.microsoft.com/copilot/managed-runtime/overview)
- [CMR overview for administrators](https://learn.microsoft.com/copilot/managed-runtime/admin/apps/)
- [CMR licensing and Copilot Credits](https://learn.microsoft.com/copilot/managed-runtime/admin/apps/licensing-credits)
- [SharePoint Framework enterprise guidance](https://learn.microsoft.com/sharepoint/dev/spfx/enterprise-guidance)
- [Isolated web parts (retired)](https://learn.microsoft.com/sharepoint/dev/spfx/web-parts/isolated-web-parts)

The recommendation is ours, not Microsoft's.

---

[← Choices and limits](06-choices-and-limits.md) · [Technical guide](README.md)
