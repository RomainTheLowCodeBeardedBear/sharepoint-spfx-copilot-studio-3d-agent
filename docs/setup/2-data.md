# 2. Data

## Player progress

Create a list named `OnboardingProgress`, so that its address ends with `/Lists/OnboardingProgress`. You can rename it **Onboarding Progress** afterwards. Create each column with its internal name, then change the display name.

| Internal name | Display name | Type | Settings |
| --- | --- | --- | --- |
| `Player` | Player | Person | Required, indexed, people only |
| `OnboardingStatus` | Status | Choice | `In progress` (default), `Completed` |
| `QuestsCompleted` | Quests completed | Number | 0 decimals, minimum 0, default 0 |
| `ZonesDiscovered` | Zones discovered | Number | 0 decimals, minimum 0, default 0 |
| `BeardLevel` | Beard | Number | Percentage, from 0 to 1, default 0 |
| `GameState` | Game state | Multiple lines | Plain text |

The game writes one row per player, with the player's name as the title. It does not fill in `OnboardingStatus`: that column is there for your own follow-up.

In **List settings**, **Advanced settings**:

- Read access: items that were created by the user
- Create and edit access: items that were created by the user
- Attachments: disabled

Players need permission to add and edit items in this list. Visitors of the site only have read access by default, so grant it on the list.

Do not require unique values on `Player`: SharePoint does not allow it on a list where people only see their own items. Scores are computed in the browser, so they are not proof of training.

## HR pages

The agent uses these pages to answer HR questions, and the signs in the park name them. The company is fictional. Create one page per file in [pages](pages), with the same title, or use your own content.

| Place in the park | Pages |
| --- | --- |
| Base camp | [New employees](pages/New-employees.md), [Contact HR](pages/Contact-HR.md), [HR FAQ](pages/HR-FAQ.md), [Managing time off](pages/Managing-time-off.md) |
| Career trail | [Learning and development](pages/Learning-and-development.md), [Mentoring](pages/Mentoring.md), [Careers and internal mobility](pages/Careers-and-internal-mobility.md), [Interviewing guide](pages/Interviewing-guide.md) |
| Hot springs | [Health and insurance](pages/Health-and-insurance.md), [Wellbeing at work](pages/Wellbeing-at-work.md) |
| Honey reserve | [Pay and payslips](pages/Pay-and-payslips.md), [Rewards and stock](pages/Rewards-and-stock.md), [Financial wellness and retirement](pages/Financial-wellness-and-retirement.md) |
| Campfire | [Our values](pages/Our-values.md), [Innovation and collaboration](pages/Innovation-and-collaboration.md), [Volunteering](pages/Volunteering.md), [Celebrating our people](pages/Celebrating-our-people.md) |
| Watchtower | [Policies and procedures](pages/Policies-and-procedures.md), [Raising a concern](pages/Raising-a-concern.md) |

To use other pages, change their names in `ZONE_INFO`, in `src/content.ts`.

## Park guide

[Guide-du-parc.docx](../Guide-du-parc.docx) tells the agent about the game: places, quests, controls and hints. Put it in its own document library. Update it with each new version of the game.

## Make sure the agent can find it all

If the site shows a **Restricted** tag next to its name, Restricted Content Discovery hides it from Copilot and from tenant-wide search. In our tests, the agent found nothing while it was on. A SharePoint administrator can turn it off:

```powershell
Set-SPOSite -Identity https://contoso.sharepoint.com/sites/intranet -RestrictContentOrgWideSearch $false
```

The change takes time to reach the search index. To check, search for `path:"https://contoso.sharepoint.com/sites/intranet"`: it should return pages.
