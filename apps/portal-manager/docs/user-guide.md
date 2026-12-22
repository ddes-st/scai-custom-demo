# User guide

For authors in the SitecoreAI Page builder. Portal Manager also has setup (`/setup`) and the Page builder panel (`/panel`).

## Open the picker

1. Select a component that shows feed items, e.g. *Featured products*.
2. In the right panel, find the **Picks** field and click **Open app**.
3. The **Items** picker opens. The feed it reads is in the top-right corner.

![The picker](screenshots/picker.png)

## Choose items

| To | Do this |
|---|---|
| Change what you pick | Click a type chip: Products, Product families, Brands, Images and files… More types are under **Other types**. If items are selected, the picker asks first: **Switch and clear** or keep them |
| Find an item | Type in the search box: name, SKU, description or id. Every word must match |
| Narrow the list | Use the filters under the search box (for example **Brand**, **Product family**). The number after each value is how many items match. **+N filters** shows more; **Clear filters** resets them |
| Sort | Name A–Z, Name Z–A, Recently updated, Least recently updated |
| See more at once | Switch between **list** and **grid** (grid is the default for images) |
| Look closer | Click the **magnifier** beside an item. From the preview you can add or remove it |
| Work in a larger window | Click **Open larger**. Save there; the picks come back to the field |
| Pick | Click the item. A ✓ shows it's selected; click again to remove it |
| See more results | **Load 60 more** at the end of the list |

The **Selected** column on the right shows your picks in order. Use **↑ ↓** to change the order and **✕** to remove one. A field can hold up to 24 items; a one-image field holds one.

## Save

Click **Save picks**. The modal closes and the component shows your items in the chosen order. **Cancel** closes without changing the field.

Only the item ids (and their names at the time you picked them) are stored on the page. Names, descriptions and images always come live from the feed, so an update there shows on the page without editing it again.

## Setup

Open Portal Manager's setup screen from SitecoreAI (`/setup`). Choose the environment and the site. In hub mode, **Portal deployment** is the portal that serves that site. It is filled from Portal Settings. Change it when the site moves to another portal deployment, then run setup. The checks and the Content Hub data come from that deployment.

## Panel

The Page builder context panel (`/panel`) has two tabs:

- **Theme** changes colours, fonts, and radius on the canvas as you edit, then saves them to Portal Settings.
- **Content Hub** lists the feed items on the open page.

## Outside SitecoreAI

Opened directly in a browser, the picker works the same, but **Save picks** becomes **Add Items**. Paste the JSON into the field in the Content Editor.
