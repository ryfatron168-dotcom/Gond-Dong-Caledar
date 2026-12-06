# Export the calendar to Figma

The local Figma plugin turns a compatible JSON snapshot into editable desktop and mobile frames; the plugin does not upload data to a server. The web app does not currently provide a snapshot download button.

## Set up the local plugin once

1. In Figma Desktop, choose **Plugins → Development → New Plugin** and create a Figma design plugin. Copy the plugin ID Figma assigns.
2. Replace `REPLACE_WITH_FIGMA_PLUGIN_ID` in this folder's `manifest.json` with that ID.
3. In Figma Desktop, choose **Plugins → Development → Import plugin from manifest...** and select this folder's `manifest.json`.

## Export and import a design

1. Prepare a compatible JSON snapshot using the `dong-gong-calendar-figma` format (version `1`).
2. In Figma Desktop, run **Dong Gong Calendar Importer**, select the JSON snapshot, then click **Import editable frames**.
3. The plugin adds editable desktop and mobile frames to the current page. Use Figma's **File → Save local copy** to save a `.fig` file.

The plugin needs only local file access supplied by its UI and declares no network access. Figma must have a Khmer system font installed to display Khmer text in editable text layers. Install **Battambang** or **Noto Sans Khmer** on the computer running Figma, restart Figma, and run the importer again. The importer will report an error rather than silently substitute a font that cannot show Khmer characters.

The export represents the selected view and current open/closed state of the date picker, saved-date panel, and mobile meaning sheet. It creates editable Figma layers, so it is designed for editing rather than being a pixel-perfect screenshot of the running website.
