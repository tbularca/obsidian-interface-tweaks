<h1 align="center">Interface Tweaks</h1>

<p align="center">Small changes to Obsidian's interface, each with its own switch.</p>

<p align="center">
  <a href="#features">Features</a> &nbsp;·&nbsp;
  <a href="#the-settings-page">Settings</a> &nbsp;·&nbsp;
  <a href="#keyboard-shortcuts">Shortcuts</a> &nbsp;·&nbsp;
  <a href="#backup">Backup</a> &nbsp;·&nbsp;
  <a href="#install">Install</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/text-dark.gif">
    <img src="images/text-light.gif" alt="The Text page of the settings: the example follows the text width and the side figures as they change">
  </picture>
</p>

Interface Tweaks is an Obsidian plugin for the text of your notes, code blocks, properties, the sidebars, the status bar and PDFs. Every tweak has a switch in Settings > Interface Tweaks, so you use only the ones you want. Switching one off undoes it at once; disabling the plugin undoes them all.

After the install everything is on, except the code colors, Hide outgoing links tab, Hide folders, Hide files and Hide Git status icon.

## Features

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/features-dark.svg">
    <img src="images/features-light.svg" alt="Cards with examples: code colors, properties, text, side figures, font size, zoom, the PDF marker, the Git menu, the word count and callout colors">
  </picture>
</p>

Each heading below is a page of the plugin's settings.

### Text

| Tweak | What it does |
|---|---|
| Wider text | Sets the width of the text column and its side margins |
| Text alignment | Justifies the text, so both edges are straight, as in a book, or leaves the right edge ragged (Reading view only) |
| Compact prose spacing | Puts less space between paragraphs |
| Compact math spacing | Puts less space around formulas |
| Hyphenation | Splits long words at the end of a line, in English or Romanian (Reading view only) |
| Side figures | Puts a figure beside the text: `![[figure.svg\|left]]` or `![[figure.svg\|right]]`, with the caption on the next line, in the width and at the distance you choose (Reading view only; off until you turn it on) |
| Keep notes with side figures fully rendered | Keeps such a note from jumping while you scroll |
| Center all figures | Puts every figure in the middle of the text, with its caption on the next line; images inside a sentence, a list or a quote stay in place (Reading view only; off until you turn it on) |
| Center marked figures | Centers a single figure: `![[figure.svg\|center]]`, with the caption on the next line (Reading view only; off until you turn it on) |
| Subtle callouts | Gives callouts paler colors, and lets you choose the color of each type, the corner radius and the border width |
| Callouts without scrollbars | Lets a callout grow as tall as its content |

Hyphenation uses English for every note. To use Romanian for some folders, add them to the Romanian folders list in its settings. To open notes in Reading view, set Settings > Editor > Default view for new tabs.

<details>
<summary><b>Leave notes out: Not justified, Not hyphenated</b></summary>

Two pages leave notes out: one of the justification, the other of the hyphenation. You open them from the end of Word breaks, on the Text page. They do not affect each other, and their lists start empty.

| List | Which notes it leaves out |
|---|---|
| Files | Single notes |
| Folders | All notes in a folder and its subfolders |
| Tags | Notes with the tag in their properties; `book` also covers `book/novel` |
| Properties | Notes with a property, such as `status`, or with one value of it, such as `status: draft` |

An entry follows its file or folder when you rename or move it in Obsidian. Check a note, at the end of each page, says whether a note is left out, and by which entry.

</details>

### Code colors

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/code-colors-dark.gif">
    <img src="images/code-colors-light.gif" alt="Turning on the colors for C/C++ and Python changes the code in the example">
  </picture>
</p>

| Tweak | What it does |
|---|---|
| A switch for each language | Colors the text of code blocks in a warm palette, in Reading view and in the editor |
| Custom colors | Lets you choose your own color for keywords, strings, comments and the rest |

The palette has darker colors for light mode, so the code stays readable on a light background.

In Reading view, C/C++ parameters, macros, enum members and variables each get their own color.

Languages: C/C++, Python, Java, JavaScript/TypeScript, LaTeX, Bash/shell, HTML/XML, CSS, PHP, SQL, JSON/YAML/config and Docker/CMake/nginx.

### Note tools

| Tweak | What it does |
|---|---|
| Paragraph numbers | Shows a faint number beside each paragraph, in the size you choose; you turn it on per note, with a button in the tab header |
| Hide chosen properties | Hides the properties you list from the top of every note; they stay in the file |
| Collapse properties | Opens every note with its Properties block folded |
| Keep the Editing Toolbar when the window loses focus | Stops the Editing Toolbar plugin from hiding its bar when you switch to another window |

### Sidebars

| Tweak | What it does |
|---|---|
| File colors | Colors files and folders in the file explorer; right-click one and choose Set color |
| Hide folders, Hide files | Hide the folders and files you list from the file explorer, by name or by path; they stay on disk, and links to them still work |
| Hide help button | Hides the question mark next to the settings gear |
| Hide backlinks tab, Hide properties tabs, Hide outgoing links tab | Hide these tab icons, each with its own switch |

<details>
<summary><b>Rules for file colors</b></summary>

File colors can also follow rules, by tag, folder or file. Add them under Color rules in the settings. The most specific rule wins: a file's own, then a tag's, then the deepest folder's. When a note has two tags with a color, the lower one in the list wins; drag a rule to move it.

</details>

### Status bar

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/panels-dark.gif">
    <img src="images/panels-light.gif" alt="The font size and zoom panels, used in the examples of the Status bar page">
  </picture>
</p>

| Tweak | What it does |
|---|---|
| Font size button | Changes the font size from the status bar, between the limits and in the steps you choose; on a phone or tablet the names on the tab and above the note keep their size |
| Zoom button | Zooms the current tab, in the steps you choose: a note, a PDF, a picture or another file |
| Zoom with Ctrl + wheel | Zooms the current tab with Ctrl + wheel, outside notes, while the Zoom button is on |
| Word count details on hover | Shows words, characters, lines, paragraphs, figures and links when you point at the word count, after a delay you choose; the tooltip is light in light mode |
| Git menu | Opens a menu when you click the Git plugin's branch name: commit, sync, pull, push, branches, history |
| Status bar on Android | Shows the status bar on Android, where Obsidian hides it, as a rounded bar at the bottom right |
| Hide backlinks count, Hide properties count, Hide sync icon, Hide Editing Toolbar button, Hide Git status icon | Hide these items, each with its own switch |

A picture larger than its tab can be dragged.

### PDF

| Tweak | What it does |
|---|---|
| Viewport marker in PDF thumbnails | Marks on the thumbnails the part of the page you are looking at, in a color you can choose |

## The settings page

A color opens a window with a live preview, in light and in dark mode. Pick one color for both modes or one for each, and its strength where that applies. Nothing changes outside the window until you save. While a typed color is not valid, Save is dimmed; pressing it takes you to the field, which says what is wrong.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/callout-color-dark.gif">
    <img src="images/callout-color-light.gif" alt="The color of note callouts is changed in the window; its preview, then the example on the page, follow">
  </picture>
</p>

At the top of each page, an example shows what the settings below it do, and follows them while you change them. On the longer pages, some settings have an example of their own right above them. While you scroll, an example stays at the top in a smaller version, until the next one takes its place or you reach settings that change nothing in it. On a phone or tablet it scrolls away and then stays in its smaller version, without the steps between. On Code colors, Not justified and Not hyphenated it scrolls away with the page. You can use the font size and zoom panels in theirs: nothing outside the example changes.

Each tweak has a one-line summary. Hold the pointer on the info button beside it for the full explanation.

A reset arrow stands on a setting only while it differs from its default. The one beside a tweak's switch puts back everything in its box, and asks first when a list or several settings would go.

<details>
<summary><b>Lists</b></summary>

A list, such as Romanian folders or Color rules, has a field that suggests entries while you type. Drag an entry by its handle to move it, or select it and press Alt + up or down arrow.

</details>

<details>
<summary><b>Tweaks that need another plugin</b></summary>

Some tweaks need another plugin, or one of Obsidian's core plugins. The info button lists it under Requires, with a green check if you have it and a red x if you do not. Without it, the tweak is grayed out and cannot be switched on. One listed under Optional is needed only for some file types: Zoom, for example, needs the Docxer plugin only for docx files.

</details>

## Keyboard shortcuts

These commands are in the command palette, so each can get a hotkey: Toggle paragraph numbers, Increase, Decrease and Reset font size, Zoom in, Zoom out, Reset zoom and Fit to page.

The page Commands and shortcuts lists them, each with its shortcut, a button that opens Obsidian's Hotkeys settings at that command, and a switch. A command switched off leaves the command palette and its shortcut does nothing; switched on again, it has its shortcut back.

## Backup

On the first page of the settings:

- **Export settings** saves all settings in a file, in a place you choose. Its lists can hold names of folders and files from your vault, so look at it before you share it.
- **Import settings** reads such a file. A window lists what will change, with the old and the new value, before anything does.
- **Restore an earlier version** offers the last 10 versions. One is saved before the first change of a day, and before every reset, import and restore. They are in `settings-backups.json`, beside `data.json`; Obsidian Sync does not copy that file.
- **Reset all settings** lists what goes back to its default and saves a version first, so you can return to it.

The notes you turned paragraph numbers on for are not settings: no export or saved version has them, and a reset, an import and a restore leave them as they are.

The buttons at the bottom of the page open an issue, the source code, the license and the releases on GitHub.

## Install

Needs Obsidian 1.13.1 or later.

1. Copy `main.js` and `manifest.json` into `<vault>/.obsidian/plugins/obsidian-interface-tweaks/`.
2. In Obsidian, open Settings > Community plugins and enable Interface Tweaks.

## Development

The plugin has no build step: `main.js` is the source. Its header comment and the comment above each class explain how each tweak works. Settings are saved by Obsidian in `data.json` next to it, which this repository does not track.

The plugin is developed inside the vault, in `.obsidian/plugins/obsidian-interface-tweaks/`. This repository is a copy synced from there; changes made here directly are overwritten by the next sync.

## Credits

The people and projects this plugin builds on are listed in [CREDITS.md](CREDITS.md).

## License

[MIT](LICENSE)
