# Interface Tweaks

An Obsidian plugin with small changes to Obsidian's interface. Each one has its own switch in Settings > Interface Tweaks, so you use only the ones you want. Switching one off undoes it at once; disabling the plugin undoes them all.

After the install everything is on, except the code colors, Hide outgoing links tab and Hide Git status icon.

## What it does

The headings below are the tabs of the settings page.

### Text

| Tweak | What it does |
|---|---|
| Wider text | Sets the width of the text column and its side margins |
| Text alignment | Justifies the text, so both edges are straight, as in a book, or leaves the right edge ragged (Reading view only) |
| Compact prose spacing | Puts less space between paragraphs |
| Compact math spacing | Puts less space around formulas |
| Hyphenation | Splits long words at the end of a line, in English or Romanian (Reading view only) |
| Subtle callouts | Gives callouts paler colors |
| Callouts without scrollbars | Lets a callout grow as tall as its content |

Hyphenation uses English for every note. To use Romanian for some folders, list them in its settings. To open notes in Reading view, set Settings > Editor > Default view for new tabs.

### Code colors

| Tweak | What it does |
|---|---|
| One switch per language | Colors the text of code blocks in a warm palette, in Reading view and in the editor |
| Custom colors | Lets you choose your own color for keywords, strings, comments and the rest |

Languages: C/C++, Python, Java, JavaScript/TypeScript, LaTeX, Bash/shell, HTML/XML, CSS, PHP, SQL, JSON/YAML/config and Docker/CMake/nginx.

### Note tools

| Tweak | What it does |
|---|---|
| Paragraph numbers | Shows a faint number beside each paragraph; you turn it on per note, with a button in the tab header |
| Hide chosen properties | Hides the properties you list from the top of every note; they stay in the file |
| Collapse properties | Opens every note with its Properties block folded |
| Keep the Editing Toolbar when the window loses focus | Stops the Editing Toolbar plugin from hiding its bar when you switch to another window |

### Sidebars

| Tweak | What it does |
|---|---|
| File colors | Colors files and folders in the file explorer; right-click one and choose Set color |
| Hide help button | Hides the question mark next to the settings gear |
| Hide backlinks tab, Hide properties tabs, Hide outgoing links tab | Hide these tab icons, each with its own switch |

File colors can also follow rules, by tag, folder or file, such as `#moc = teal; projects/ = #d8cc96`.

### Status bar

| Tweak | What it does |
|---|---|
| Font size button | Changes the font size from the status bar |
| Zoom button | Zooms the current tab: a note, a PDF, a picture or another file |
| Word count details on hover | Shows words, characters, lines, paragraphs, figures and links when you point at the word count |
| Git menu | Opens a menu when you click the Git plugin's branch name: commit, sync, pull, push, branches, history |
| Status bar on Android | Shows the status bar on Android, where Obsidian hides it |
| Hide backlinks count, Hide properties count, Hide sync icon, Hide Editing Toolbar button, Hide Git status icon | Hide these items, each with its own switch |

Outside notes, Ctrl + wheel zooms too, and a picture larger than its tab can be dragged.

### PDF

| Tweak | What it does |
|---|---|
| Viewport marker in PDF thumbnails | Marks on the thumbnails the part of the page you are looking at |

## The settings page

Each tweak has a one-line summary. Hold the pointer on the info button beside it for the full explanation.

Some tweaks need another plugin, or one of Obsidian's core plugins. The info button lists it under Requires, with a green check if you have it and a red x if you do not. Without it, the tweak is grayed out and cannot be switched on. One listed under Optional is needed only for some file types: Zoom, for example, needs the Docxer plugin only for docx files.

## Keyboard shortcuts

These commands are in the command palette, so each can get a hotkey: Toggle paragraph numbers, Increase, Decrease and Reset font size, Zoom in, Zoom out, Reset zoom and Fit to page.

## Install

1. Copy `main.js` and `manifest.json` into `<vault>/.obsidian/plugins/obsidian-interface-tweaks/`.
2. In Obsidian, open Settings > Community plugins and enable Interface Tweaks.

The plugin has no build step: `main.js` is the source. Its header comment and the comment above each class explain how each tweak works. Settings are saved by Obsidian in `data.json` next to it, which this repository does not track.

## Where it is developed

The plugin is developed inside the vault, in `.obsidian/plugins/obsidian-interface-tweaks/`. This repository is a copy synced from there; changes made here directly are overwritten by the next sync.
