# Interface Tweaks

An Obsidian plugin that gathers small interface tweaks for one study vault, each behind its own toggle in Settings > Interface Tweaks, one tab per group. Turning a toggle off undoes its tweak at once; disabling the plugin undoes them all.

The plugin is written for a specific vault. Some tweaks assume its layout: the ticket board opens `sire/tickets/ticket-queue.md`, exercise checks work in folders named `exercitii/` or `exercises/`, and hyphenation picks Romanian or English by two folder lists (notes in neither follow a setting).

## What it does

| Group | Tweaks |
|---|---|
| Reading view | Side figures (`![[fig\|left]]`, `![[fig\|right]]`) and keeping their notes fully rendered, compact math and prose spacing, text alignment, hyphenation (Romanian and English), left-aligned MOC notes |
| Editor and Reading view | Wider text, subtle callouts, the Editing Toolbar kept when the window loses focus, a minimap beside every note, left or right (click or drag to scroll, a header button hides it per tab), faint paragraph numbers outside the text (off in every note, a header button turns them on per note) |
| Left and right sidebar | Hide the help button and the backlinks, properties and outgoing links tabs; a ribbon button that opens these settings |
| Status bar | Hide the backlinks and properties counts, the sync icon, the Editing Toolbar button and the Git status icon; font size button; zoom button; character count moved to a tooltip on the word count, with words, characters, lines and paragraphs in Reading and Source view and the note's figures and links; Git menu on the Git plugin's branch name |
| PDF | A marker in the thumbnail sidebar showing the part of each page the main view shows (frame or bar, adjustable strength) |
| Progress | Done marks in the file explorer, exercise checks, exercise counts |
| Tickets | Ticket board button, read-only ticket board, compact Kanban lane headers |

A tweak that needs something outside the plugin (another plugin, a core plugin or a file) lists it at the end of its title in the settings, with a check mark when it is present and an x when it is not. While a requirement is missing, the tweak is grayed out and its toggle is locked.

How each tweak works, and which Obsidian internals it relies on, is explained in the header comment of `main.js` and above each class.

## Install

1. Copy `main.js` and `manifest.json` into `<vault>/.obsidian/plugins/interface-tweaks/`.
2. In Obsidian, open Settings > Community plugins and enable Interface Tweaks.

The plugin has no build step: `main.js` is the source. Settings are saved by Obsidian in `data.json` next to it, which this repository does not track.

## Where it is developed

The plugin is developed inside the vault, in `.obsidian/plugins/interface-tweaks/`. This repository is a copy synced from there; changes made here directly are overwritten by the next sync.
