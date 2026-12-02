# Interface Tweaks

An Obsidian plugin that gathers small interface tweaks for one study vault, each behind its own toggle in Settings > Interface Tweaks, one tab per group. Turning a toggle off undoes its tweak at once; disabling the plugin undoes them all.

The plugin is written for a specific vault. The general settings tabs come first and work in any vault; the last three (Figures and MOCs, Progress, Tickets) rely on this vault's layout (the ticket board opens `sire/tickets/ticket-queue.md`, exercise checks work in folders named `exercitii/` or `exercises/`, MOC notes carry the tag `moc`). Hyphenation is general, but its two folder lists start with this vault's folders.

## What it does

| Group | Tweaks |
|---|---|
| Text | Wider text, text alignment, compact prose and math spacing, hyphenation (Romanian and English, by folder lists), subtle callouts |
| Note tools | A minimap beside every note, left or right (click, drag or wheel to scroll, heading label on hover, a header button hides it per note, remembered; the Reading view tracking slider trades exactness for less work); faint paragraph numbers outside the text (off in every note, a header button turns them on per note, remembered); the Editing Toolbar kept when the window loses focus |
| Sidebars | Hide the help button and the backlinks, properties and outgoing links tabs; a ribbon button that opens these settings |
| Status bar | Hide the backlinks and properties counts, the sync icon, the Editing Toolbar button and the Git status icon; font size button; zoom button; word count details on hover (words, characters, lines and paragraphs in Reading and Source view, the note's figures and links); Git menu on the Git plugin's branch name |
| PDF | A marker in the thumbnail sidebar showing the part of each page the main view shows (frame or bar, adjustable strength) |
| This vault: Figures and MOCs | Side figures (`![[fig\|left]]`, `![[fig\|right]]`) and keeping their notes fully rendered, left-aligned MOC notes, hidden `img` folders |
| This vault: Progress | Done marks in the file explorer, exercise checks, exercise counts |
| This vault: Tickets | Ticket board button, read-only ticket board, compact Kanban lane headers |

Each setting shows a one-line summary; holding the pointer on the info button beside it for half a second shows the full explanation, and a search shows the full text of every match.

A tweak that needs something outside the plugin (another plugin, a core plugin or a file) lists it in its info tooltip, under Requires (or Optional, as "docx with the Docxer plugin"), with a green check when it is present and a red x when it is not. While a required one is missing, the tweak is grayed out and its toggle is locked; without an optional one it still works, only not for that file type.

The buttons have command palette entries too (Interface Tweaks: Toggle minimap, Toggle paragraph numbers, Increase/Decrease/Reset font size, Zoom in/out, Reset zoom, Fit to page, Toggle done, Open the ticket board), so each can get a hotkey.

How each tweak works, and which Obsidian internals it relies on, is explained in the header comment of `main.js` and above each class.

## Install

1. Copy `main.js` and `manifest.json` into `<vault>/.obsidian/plugins/interface-tweaks/`.
2. In Obsidian, open Settings > Community plugins and enable Interface Tweaks.

The plugin has no build step: `main.js` is the source. Settings are saved by Obsidian in `data.json` next to it, which this repository does not track.

## Where it is developed

The plugin is developed inside the vault, in `.obsidian/plugins/interface-tweaks/`. This repository is a copy synced from there; changes made here directly are overwritten by the next sync.
