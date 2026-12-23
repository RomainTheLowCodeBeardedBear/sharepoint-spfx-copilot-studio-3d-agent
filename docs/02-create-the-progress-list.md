# 2. Create the progress list

**Goal:** a SharePoint list where the game saves each player's progress.

Do this **before** you open the game for the first time.

## 1. Create the list

1. On your site, select **New**, then **List**, then **Blank list**.
2. Name it exactly `OnboardingProgress`, in one word, and create it.

The address of the list must end with `/Lists/OnboardingProgress`. The game looks for that address. You can change the displayed name later; the address stays the same.

## 2. Add the columns

SharePoint keeps the **first** name you give a column as its internal name, and the game uses that one. Type each name exactly, without spaces.

Select **Add column**, choose the type, then enter the name:

| Name to type | Type | Settings |
|---|---|---|
| `Player` | Person | Required |
| `QuestsCompleted` | Number | 0 decimals, default 0 |
| `ZonesDiscovered` | Number | 0 decimals, default 0 |
| `BeardLevel` | Number | Show as percentage, default 0 |
| `GameState` | Multiple lines of text | Plain text: turn off enhanced rich text |

Once a column exists, you can rename it to something friendlier, such as "Quests completed".

> **Typed a name wrong?** Renaming does not fix the internal name. Delete the column and create it again.

## 3. Index the Player column

1. Open the list, select the gear, then **List settings**.
2. Select **Indexed columns**, then **Create a new index**.
3. Choose **Player** and confirm.

## 4. Let players see only their own row

1. In **List settings**, open **Advanced settings**.
2. Under **Read access**, choose **Read items that were created by the user**.
3. Under **Create and Edit access**, choose **Create items and edit items that were created by the user**.
4. Set **Attachments** to **Disabled**, then select **OK**.

![Item-level permissions: read and edit limited to items created by the user](images/sp-advanced.png)

*Shown in French. In each block, it is the second option.*

## 5. Let players write in the list

Visitors of a site can only read. Without this step, the game works for you but does not save for them.

1. In **List settings**, open **Permissions for this list**.
2. Select **Stop Inheriting Permissions** and confirm.
3. Tick the group that contains your players, usually **Visitors**.
4. Select **Edit User Permissions**, choose **Contribute** and confirm.

This changes the list only. Visitors still cannot edit the site.

## Check

- [ ] The address ends with `/Lists/OnboardingProgress`.
- [ ] The five columns exist, with the exact names above.
- [ ] Read and edit access are limited to the user's own items.
- [ ] The players' group has **Contribute** on this list.

Scores are computed in the player's browser. They are fun to look at, but they are not proof of training.

---

[← Prepare the site](01-prepare-the-site.md) · [All guides](../README.md#follow-the-tutorial) · [Install the game →](03-install-the-game.md)
