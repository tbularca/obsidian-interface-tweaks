# Interface Tweaks

An Obsidian plugin that gathers small interface tweaks, each behind its own toggle in Settings > Interface Tweaks, one tab per group. Turning a toggle off undoes its tweak at once; disabling the plugin undoes them all.

Until 2.10.3 this plugin also held the note minimap and the tweaks built on one study vault's layout. Version 3.0.0 split them off: the minimap is now [Markdown Minimap](../obsidian-md-minimap) and the vault tweaks are [Vault Tweaks](../obsidian-vault-tweaks). Version 3.6.0 moved the graph view tweak to [3D Graph](../obsidian-3d-graph). Each of the four works alone. Hyphenation starts in English for every note, with both folder lists empty. Text alignment and hyphenation work in Reading view only; to open notes in it, set Settings > Editor > Default view for new tabs.

## What it does

| Group | Tweaks |
|---|---|
| Text | Wider text, text alignment (Reading view only), compact prose and math spacing, hyphenation (Reading view only; Romanian and English, by folder lists), subtle callouts, callouts without scrollbars |
| Code colors | Code blocks in VS Code's One Dark palette, warmed (text colors only, in Reading view and the editor), one toggle per language: C/C++, Python, Java, JavaScript/TypeScript, LaTeX, Bash/shell, HTML/XML, CSS, PHP, SQL, JSON/YAML/config, Docker/CMake/nginx; custom colors per role, each field resetting to the theme's color |
| Note tools | Faint paragraph numbers outside the text (off in every note, a header button turns them on per note, remembered); the Editing Toolbar kept when the window loses focus; properties named in a comma-separated list hidden from the Properties block (they stay in the file); every note opens with its Properties block collapsed |
| Sidebars | Hide the help button and the backlinks, properties and outgoing links tabs; color files and folders in the file explorer, by tag, folder or file, from the right-click menu or a list of rules (empty at first) |
| Status bar | Hide the backlinks and properties counts, the sync icon, the Editing Toolbar button and the Git status icon; the status bar shown on Android, above the bottom navigation bar; font size button; zoom button; word count details on hover (words, characters, lines and paragraphs in Reading and Source view, the note's figures and links); Git menu on the Git plugin's branch name |
| PDF | A marker in the thumbnail sidebar showing the part of each page the main view shows (frame or bar, adjustable strength) |

Each setting shows a one-line summary; holding the pointer on the info button beside it for half a second shows the full explanation, and a search shows the full text of every match.

A tweak that needs something outside the plugin (another plugin or a core plugin) lists it in its info tooltip, under Requires (or Optional, as "docx with the Docxer plugin"), with a green check when it is present and a red x when it is not. While a required one is missing, the tweak is grayed out and its toggle is locked; without an optional one it still works, only not for that file type.

The buttons have command palette entries too (Interface Tweaks: Toggle paragraph numbers, Increase/Decrease/Reset font size, Zoom in/out, Reset zoom, Fit to page), so each can get a hotkey.

How each tweak works, and which Obsidian internals it relies on, is explained in the header comment of `main.js` and above each class. Code the four plugins share sits between `// ---- shared: <name>` marker comments and is kept identical in every plugin that uses it.

## Install

1. Copy `main.js` and `manifest.json` into `<vault>/.obsidian/plugins/obsidian-interface-tweaks/`.
2. In Obsidian, open Settings > Community plugins and enable Interface Tweaks.

The plugin has no build step: `main.js` is the source. Settings are saved by Obsidian in `data.json` next to it, which this repository does not track.

## Where it is developed

The plugin is developed inside the vault, in `.obsidian/plugins/obsidian-interface-tweaks/`. This repository is a copy synced from there; changes made here directly are overwritten by the next sync.
