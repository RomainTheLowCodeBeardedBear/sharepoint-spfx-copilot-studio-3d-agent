# Set everything up

This guide rebuilds the whole project in your own Microsoft 365 tenant: the site, the data and the agent.

| Step | What you get | Needed for |
| --- | --- | --- |
| [1. Site](1-site.md) | The game on a SharePoint page | Playing |
| [2. Data](2-data.md) | The progress list, the HR pages and the park guide | Saving progress, grounding the agent |
| [3. Agent](3-agent.md) | Bears that answer questions | Chat (optional) |

Create the progress list (step 2) before you open the game for the first time, otherwise progress is not saved.

## Who you need

- A **site owner** for the pages, the list and the app.
- A **SharePoint administrator** to create a site app catalog, if there is none.
- An **Entra ID administrator** to grant consent to the app registration.
- A **Copilot Studio maker** in an environment with Copilot Credits.

## Values to write down

Keep these out of the repository. They are not secrets, but they identify your tenant.

| Value | Where to find it | Where it goes |
| --- | --- | --- |
| Environment ID | Copilot Studio, Microsoft 365 Agents SDK trigger | Web part settings |
| Agent schema name | Same place | Web part settings |
| Client ID | Entra ID, app registration | Web part settings |
| Tenant ID | Entra ID, app registration | Local preview only |

## Final check

Test with a **regular account**, not an administrator:

- [ ] The game opens in French and greets the player by first name.
- [ ] After a reload, the title screen offers to continue the adventure.
- [ ] Near a bear, the prompt "E Parler à…" appears.
- [ ] The bear answers a question.
- [ ] "Emmène-moi là-bas" closes the chat and the bear shows the way.
