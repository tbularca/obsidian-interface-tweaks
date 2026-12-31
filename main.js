/* Interface Tweaks (2026-11-07): our own Obsidian tweaks in one plugin,
   each with a toggle in Settings > Interface Tweaks, one page per category,
   with a live example on top where the tweaks can be shown at work.
   Merged from the reading-view-tweaks plugin (2026-11-06), the CSS snippets
   compact-math and text-width (2026-11-04..07) and the hide toggles.

   How a toggle works: every tweak that has CSS owns a <style> element, present
   in the page only while its toggle is on. Some tweaks also run code
   (pdfViewportMarker, paragraphNumbers, wordCountDetails, keepEditingToolbar, fileColors, sideFiguresFullRender, centerFigures). Turning a toggle off undoes its tweak at once; disabling
   the plugin undoes all. Tweaks with numbers (widths, margins) have sliders, shown under their toggle only while it is on; the
   CSS is rebuilt from the settings on every change.

   Why the CSS lives here and not in .css files: Obsidian Sync copies only
   manifest.json, main.js, styles.css and data.json of a plugin (isPluginFile,
   Obsidian 1.15.0 app.js), so a css/ folder would not reach other devices.

   ## Code tweaks

   Font size button (2026-11-11): a status bar button that opens a slider
   and up/down arrows for Obsidian's own font size; details above class
   FontSizeButton.

   Zoom button (2026-11-13): a status bar button, shown while the active tab
   is a note or another file (PDF, image, docx, epub...; not a canvas), that
   opens up/down arrows and a zoom slider for that tab; in an image tab,
   dragging moves the picture (2026-12-27); details above class ZoomButton.

   Git menu (2026-12-01): a click on the Git plugin's branch name in the
   status bar opens a menu of its main commands; details above class GitMenu.

   Viewport marker in PDF thumbnails (2026-12-01): in the thumbnail sidebar
   of every PDF tab, a frame or a bar over each visible page's thumbnail
   shows the part of it the main view shows; details above class
   PdfViewportMarkers.

   Paragraph numbers (2026-12-01): a small faint number left of every
   paragraph in Reading view and Live Preview, outside the text column, so spacing and
   margins stay as they are. Off in every note until the button in the tab
   header turns it on for that note; details above class ParagraphNumbers.

   File colors (2026-12-26): rules by tag, folder or file color the names in
   the file explorer; details above class FileColors.

   Side figures, hidden folders and files (here since 2026-12-30):
   CSS_SIDE_FIGURES and CSS_HIDDEN_ROWS. A note with side figures is also
   kept fully rendered; details above class FullyRenderedNotes.

   Centered figures (2026-12-31): every plain figure with its caption, or
   only those written ![[figure.svg|center]]. Reading view only; details
   above FIGURE_CLASS.

   Colors and lists (2026-12-30): a color in the settings is a color value
   (above colorParts), picked in a window with a live preview; a list, such as
   the color rules or the Romanian folders, is an array with one row per entry.

   Notes left out (2026-12-30): notes chosen by file, folder, tag or property
   are not justified, or not hyphenated; details above NO_JUSTIFY_KEY and
   class NoteExclusions.

   Requirements (2026-12-01): a tweak that needs a plugin or a file lists it
   in `requires`; the settings tab marks each with a check or an x and
   grays the tweak out while one is missing (above GROUPS and
   TweaksSettingTab.markRequirements).

   Hyphenation (2026-11-07): CSS hyphens: auto cannot do it here. It splits by
   the page language, and Obsidian sets documentElement.lang to its UI
   language (1.15.0 app.js); its Electron ships no hyph-*.hyb dictionaries;
   and Google Chrome's own set (52 files on this machine) has none for
   Romanian. So the plugin hyphenates itself: a Markdown post-processor runs
   Liang's algorithm (the one TeX uses) on every word of the rendered text and
   inserts soft hyphens (U+00AD). The browser breaks at a soft hyphen only when
   the word reaches the line end; elsewhere it stays invisible. Patterns:
   Romanian from hyph-utf8 hyph-ro.tex (Adrian Rezus; 2 letters min. on each
   side), diacritics folded to plain letters because the notes are written
   without them (647 patterns -> 578, merged by the higher digit); English
   from Knuth's hyphen.tex (4447 patterns + 14 exceptions; 2 left, 3 right),
   unmodified content, whose notice allows unlimited redistribution. A note's
   language comes from the Romanian folders and English folders settings, the
   most specific folder winning; notes in neither list follow the "Language
   of other notes" setting (Romanian, English or none). Skipped:
   headings, callout titles, code, math, external links, words with a capital
   after the first letter (acronyms), Kanban boards (their cards are too
   narrow; CSS_ALIGN keeps them left-aligned too), and the notes left out on
   the page Not hyphenated.
   Changing a setting re-renders the open notes, so soft hyphens never linger.

   ## Hide selectors (Obsidian 1.15.0 app.js)

   - Help button: the vault actions box (bottom left of the sidebar) holds two
     spans, help first, settings second: .workspace-drawer-vault-actions.
   - Status bar: a core plugin's item gets the class "plugin-" + its id, so
     backlinks = .plugin-backlink, properties = .plugin-properties,
     sync = .plugin-sync.
   - Editing Toolbar (third-party plugin) adds its menu button to the status
     bar with the class editingToolbar-statusbar-button (its main.js).
   - Sidebar tabs: a tab header gets data-type = its view type (backlink,
     outgoing-link, all-properties, file-properties). Closing the tab does not
     last: the core plugins recreate their side leaf (initLeaf ->
     ensureSideLeaf), so the header is hidden instead. If the hidden tab is
     the active one, its pane stays visible until another tab is clicked.

   ## Files and checking a change

   Settings are read and written with loadData() / saveData(): the file
   data.json beside this one. The settings keys are the `key` fields of the
   GROUPS table and disabledCommands (PluginCommands). Earlier versions of
   the settings are in settings-backups.json (SettingsBackups).

   There is no node on this machine. `gjs main.js` parses the whole file
   before running it: a SyntaxError means broken code, while
   "ReferenceError: require is not defined" means the syntax is fine.
   The pure functions have gjs tests in the repository,
   obsidian-interface-tweaks/tests/ (not tracked there):
   tests/run_tests.sh [main.js] runs them, on this copy before an export.
   Every commit of the repository (the vault's .export/plugin_export.py
   makes them) raises the version in manifest.json, in "version" and at
   the end of "description", and starts its message with it (2026-12-02): the minor number when the commit adds or changes a feature
   (3.0.0 -> 3.1.0), only the patch number when it holds fixes alone
   (3.1.0 -> 3.1.1). */
const { Plugin, PluginSettingTab, Setting, MarkdownView, TFile, TFolder, Notice, debounce, setIcon, Modal, setTooltip, editorInfoField, loadPrism, Platform, getAllTags, Component, MarkdownRenderer, SettingGroup, AbstractInputSuggest, getLinkpath } = require("obsidian");
// CodeMirror 6, the editor's own copy: Obsidian 1.15.1 resolves these names for plugins (app.js module map)
const { ViewPlugin, Decoration } = require("@codemirror/view");
const { StateEffect, RangeSetBuilder } = require("@codemirror/state");
/* The editor's syntax tree, for the code colors' language lines. Obsidian
   1.15.1 maps @codemirror/language for plugins (app.js module map). Read in
   a try: if an update drops it, code lines get no language class (the
   editor keeps Obsidian's colors) and nothing else breaks. */
const syntaxTree = (() => {
  try {
    return require("@codemirror/language").syntaxTree ?? null;
  } catch (error) {
    return null;
  }
})();

// ---- shared: code-fence ----
const CODE_FENCE = /^\s*(```|~~~)/; // inside a code block, # and --- are code, not structure
// ---- end shared: code-fence ----

// CSS builder of a hide toggle: the rule that hides whatever the selector matches
const hide = (selector) => () => `${selector} { display: none !important; }`;

// ---- shared: requirements ----
/* Requirements (2026-12-01): a tweak that needs something outside
   this plugin lists it in `requires`. The settings tab ends the tweak's
   title with them in brackets, each followed by a green check when present
   or a red x when not (TweaksSettingTab.markRequirements). A missing one
   grays the row out and locks its toggle. A requirement with `part` covers
   only that part of the tweak (e.g. docx files in the zoom button): it gets
   its mark but never locks the row. Each has the text shown in the title
   and isMet(app), checked each time the settings tab is drawn. */

// A community plugin, enabled. id = its manifest id (its folder), name = its manifest name
const communityPlugin = (id, name) => ({
  id,
  text: `the ${name} plugin`,
  isMet: (app) => app.plugins.enabledPlugins.has(id),
});
// ---- end shared: requirements ----

// ---- shared: viewport-marker-look ----
/* The look of the marker over the part in view (2026-12-01). color-mix() keeps the fill a tint of the
   accent colour (Obsidian's own CSS uses color-mix).
   Strength (2026-12-01: up to 100% it was too faint): up to 100% it
   is the opacity (0 to 1, hence the division by 100); from 100% to 150%
   the opacity stays 1 and the boost (0 to 1) thickens the border and the
   bar and darkens the fill, up to the *_MAX values below. */
const VIEWPORT_MARKER_BORDER_PX = 1; // frame border at 100% and below
const VIEWPORT_MARKER_BORDER_MAX_PX = 3; // frame border at 150%
const VIEWPORT_MARKER_FILL_PCT = 10; // frame fill (share of accent colour) at 100% and below
const VIEWPORT_MARKER_FILL_MAX_PCT = 35; // frame fill at 150%
const VIEWPORT_MARKER_BAR_PX = 3; // bar width at 100% and below
const VIEWPORT_MARKER_BAR_MAX_PX = 6; // bar width at 150%
const VIEWPORT_MARKER_BOOST_SPAN = 0.5; // strength above 100% that reaches the *_MAX values (150% - 100%)

// Linear step from `low` (boost 0) to `high` (boost 1), rounded to 2 decimals so the CSS gets 1.8px, not 1.7999999999999998px
const lerp = (low, high, boost) => Math.round((low + (high - low) * boost) * 100) / 100;

/* The marker's look at a strength in % (see above): opacity, frame border
   in px, frame fill in % of the accent colour, bar width in px. Shared by
   the PDF marker and the frame of the note minimap, so both look the same. */
function viewportMarkerLook(strengthPct) {
  const strength = strengthPct / 100;
  const boost = Math.min(Math.max((strength - 1) / VIEWPORT_MARKER_BOOST_SPAN, 0), 1);
  return {
    opacity: Math.min(strength, 1),
    border: lerp(VIEWPORT_MARKER_BORDER_PX, VIEWPORT_MARKER_BORDER_MAX_PX, boost),
    fill: lerp(VIEWPORT_MARKER_FILL_PCT, VIEWPORT_MARKER_FILL_MAX_PCT, boost),
    bar: lerp(VIEWPORT_MARKER_BAR_PX, VIEWPORT_MARKER_BAR_MAX_PX, boost),
  };
}

// The frame's border, corners and fill, one declaration per line, indented for a rule body
const viewportFrameRules = ({ border, fill }) =>
  [
    `border: ${border}px solid var(--interactive-accent);`,
    "border-radius: 2px;",
    `background-color: color-mix(in srgb, var(--interactive-accent) ${fill}%, transparent);`,
  ].join("\n  ");
// ---- end shared: viewport-marker-look ----

// ---- shared: window-frames ----
/* Popout windows (2026-12-01: a note in a popout kept a blank
   minimap). A tab dragged out or opened in a new window lives in another
   window, with its own rendering: frames, ResizeObserver and computed style
   must come from that window, or they never see its elements change size.
   Obsidian gives every node its window as el.win (1.15.1 app.js: Node.win =
   this.doc.defaultView || window), and fires the workspace events
   "window-open" and "window-close" (app.js) around a popout. */
const windowOf = (el) => el.win ?? window;

/* One requestAnimationFrame per window for a set of changed items (tabs):
   each item is handled by its own window's next frame, once, however many
   times it was asked for. run(item, flag) does the work; flag is true if
   any of the requests for that item asked for it (e.g. a full repaint). */
class WindowFrames {
  constructor(run) {
    this.run = run;
    this.pending = new Map(); // window -> Map(item -> flag): what its next frame handles
    this.requests = new Map(); // window -> its pending requestAnimationFrame id
  }

  request(win, item, flag = false) {
    let items = this.pending.get(win);
    if (!items) {
      items = new Map();
      this.pending.set(win, items);
    }
    items.set(item, flag || items.get(item) === true);
    if (this.requests.has(win)) return;
    const id = win.requestAnimationFrame(() => {
      this.requests.delete(win);
      const due = this.pending.get(win) ?? new Map();
      this.pending.delete(win);
      for (const [dueItem, dueFlag] of due) this.run(dueItem, dueFlag);
    });
    this.requests.set(win, id);
  }

  /* Drop an item (its tab closed); a window left with nothing to do loses
     its request, so a closed popout is not kept alive by it */
  forget(item) {
    for (const [win, items] of [...this.pending]) {
      items.delete(item);
      if (items.size > 0) continue;
      this.pending.delete(win);
      if (this.requests.has(win)) win.cancelAnimationFrame(this.requests.get(win));
      this.requests.delete(win);
    }
  }

  cancelAll() {
    for (const [win, id] of this.requests) win.cancelAnimationFrame(id);
    this.requests.clear();
    this.pending.clear();
  }
}
// ---- end shared: window-frames ----

// ---- shared: markdown-views ----
const MARKDOWN_VIEW_TYPE = "markdown"; // MarkdownView's view type (1.15.1 app.js: var Zs="markdown")
// The CodeMirror fields (view.editor.cm) the minimap and the paragraph numbers read; missing after
// an update: the feature leaves that editor alone (the minimap shows no frame while editing)
function isUsableEditor(cm) {
  return (
    !!cm &&
    !!cm.scrollDOM &&
    !!cm.contentDOM &&
    !!cm.state?.doc &&
    typeof cm.lineBlockAtHeight === "function" &&
    typeof cm.lineBlockAt === "function"
  );
}
// ---- end shared: markdown-views ----

// ---- shared: note-flags ----
/* Per-note on/off flags kept across restarts (2026-12-02): the paths
   of the notes that have a flag, saved in data.json under
   settings[NOTE_STATE_KEY][name]. They are not settings: a reset,
   an import and a restore keep them (replaceSettings in the plugin-settings
   block), and no backup or export has them. A renamed note keeps its flag,
   a deleted one loses it. NOTE_STATE_KEY is in the settings-tab block. */
class NoteFlags {
  // name: the list's key under NOTE_STATE_KEY; onRename: called when a flagged note was renamed
  constructor(plugin, name, onRename) {
    this.plugin = plugin;
    this.name = name;
    const saved = plugin.settings[NOTE_STATE_KEY]?.[name];
    this.paths = new Set(Array.isArray(saved) ? saved : []);
    plugin.registerEvent(
      plugin.app.vault.on("rename", (file, oldPath) => {
        if (!this.paths.delete(oldPath)) return;
        this.paths.add(file.path);
        this.save();
        onRename();
      })
    );
    plugin.registerEvent(
      plugin.app.vault.on("delete", (file) => {
        if (this.paths.delete(file.path)) this.save();
      })
    );
  }

  has(path) {
    return this.paths.has(path);
  }

  // Flag the note, or take its flag away, and save
  toggle(path) {
    if (!this.paths.delete(path)) this.paths.add(path);
    this.save();
  }

  /* Written straight to data.json: plugin.save() would also apply every
     tweak again, which a note flag does not need */
  save() {
    const settings = this.plugin.settings;
    settings[NOTE_STATE_KEY] = { ...settings[NOTE_STATE_KEY], [this.name]: [...this.paths].sort() };
    this.plugin.saveData(settings).catch((error) => console.error(`${this.plugin.manifest.name}: could not save`, error));
  }
}
// ---- end shared: note-flags ----

// ---- shared: styled-tooltips ----
/* Tooltips with a layout (2026-12-02), such as
   the settings' full explanations. A tooltip's text is plain (setText,
   1.15.1 app.js), so its lines cannot be styled by CSS alone. A tooltip
   created with STYLED_TOOLTIP_CLASS (setTooltip's classes option) is
   rebuilt as one element per line: left-aligned, a block title (a line
   ending in ":") bold in the accent colour, a check or an x at a line's
   end green or red, an empty line kept one line
   tall. Obsidian adds the tooltip to document.body, or sets new text in
   the one already shown; both are childList changes, which the observers
   see as a microtask, before the next paint. Same lines and font size, so
   the tooltip keeps the size Obsidian placed it by. Inline styles, so it
   needs no tweak's CSS to be on. Always on: only body's own children are
   watched (not its subtree, which would see every change in the app).
   Settings opens in a window of its own, with its own body, which watch()
   adds (2026-12-30).
   A tooltip already rebuilt has no text left to rebuild (styleTooltip),
   so a second observer of this class leaves it alone. */
const STYLED_TOOLTIP_CLASS = "interface-tweaks-styled-tooltip";

class StyledTooltips {
  constructor(plugin) {
    this.tooltipEl = null; // the styled tooltip being watched for new text
    this.bodyObserver = new MutationObserver((mutations) => this.onBodyChange(mutations));
    this.tooltipObserver = new MutationObserver(() => this.styleTooltip(this.tooltipEl));
    this.watch(document);
    plugin.register(() => {
      this.bodyObserver.disconnect();
      this.tooltipObserver.disconnect();
    });
  }

  /* Watch a window's document too. Asked for again, it changes nothing (MDN,
     MutationObserver.observe), and a closed window is not kept alive. */
  watch(doc) {
    this.bodyObserver.observe(doc.body, { childList: true });
  }

  // A styled tooltip was added: style it and watch it for new text while it shows
  onBodyChange(mutations) {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!node.instanceOf(HTMLElement) || !node.classList.contains(STYLED_TOOLTIP_CLASS)) continue;
        this.tooltipObserver.disconnect();
        this.tooltipEl = node;
        this.styleTooltip(node);
        this.tooltipObserver.observe(node, { childList: true });
      }
    }
  }

  // Rebuild the text as lines (see above); the arrow element Obsidian adds stays last
  styleTooltip(tooltipEl) {
    if (!tooltipEl?.classList.contains(STYLED_TOOLTIP_CLASS)) return;
    const textNodes = [...tooltipEl.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE);
    if (textNodes.length === 0) return; // already rebuilt: this was our own change
    const text = textNodes.map((node) => node.textContent).join("");
    for (const node of textNodes) node.remove();
    tooltipEl.style.textAlign = "left";
    const arrowEl = tooltipEl.querySelector(".tooltip-arrow");
    for (const line of text.split("\n")) {
      // A no-break space keeps an empty line one line tall
      const lineEl = createDiv({ text: line === "" ? " " : line });
      // A requirement line ends in a check or an x (TweaksSettingTab.requirementLines): green or red
      const endMark = [MET_MARK, MISSING_MARK].find((mark) => line.endsWith(` ${mark}`));
      if (endMark) {
        lineEl.setText(line.slice(0, -endMark.length));
        const markEl = lineEl.createSpan({ text: endMark });
        markEl.style.color = endMark === MET_MARK ? "var(--text-success)" : "var(--text-error)";
      }
      if (line.endsWith(":")) {
        lineEl.style.fontWeight = "var(--font-bold)";
        lineEl.style.color = "var(--text-accent)";
      }
      tooltipEl.insertBefore(lineEl, arrowEl);
    }
  }
}
// ---- end shared: styled-tooltips ----

// ---- shared: color-value ----
/* A color in the settings (2026-12-30). A color value is:
   - a string: any CSS color, or the name of one of the plugin's presets
     (id -> { name, css }); the same in light and dark mode, at full strength;
   - or { base, light, dark, strength }: base as above; light and dark, both
     optional, replace it in that mode; strength, a whole percent, mixes the
     color with transparent.
   No value, or one with an invalid part, means the default color. */
const COLOR_FULL_STRENGTH = 100; // %

/* Whether the text is one CSS color. CSS.supports closes an open "rgb(" or
   comment by itself; in a style sheet it would swallow the rules after it.
   It also accepts nearly anything beside a var(), so only the characters of
   a color pass, and no address: the text can come from an imported file. */
function isCssColor(text) {
  const isClosed = text.split("(").length === text.split(")").length && !text.includes("/*");
  const isPlain = /^[\p{L}\w\s#%.,()+*/-]+$/u.test(text) && !/url\(/i.test(text);
  return isClosed && isPlain && CSS.supports("color", text);
}

// A color value as { base, light, dark, strength }, all four filled in; null when there is none or it is invalid
function colorParts(value, presets = {}) {
  const { base, light, dark, strength } = typeof value === "string" ? { base: value } : (value ?? {});
  const [baseText, lightText, darkText] = [base, light ?? base, dark ?? base].map((color) =>
    typeof color === "string" ? color.trim() : ""
  );
  const isColor = (text) => Object.hasOwn(presets, text) || isCssColor(text);
  if (![baseText, lightText, darkText].every(isColor)) return null;
  const percent = strength ?? COLOR_FULL_STRENGTH;
  if (!Number.isInteger(percent) || percent < 0 || percent > COLOR_FULL_STRENGTH) return null;
  return { base: baseText, light: lightText, dark: darkText, strength: percent };
}

// The parts as the shortest color value: a plain string when only one color is set
function shortColorValue({ base, light, dark, strength }) {
  // A base neither mode uses says nothing: the light color takes its place
  const usedBase = base === light || base === dark ? base : light;
  const value = { base: usedBase };
  if (light !== usedBase) value.light = light;
  if (dark !== usedBase) value.dark = dark;
  if (strength !== COLOR_FULL_STRENGTH) value.strength = strength;
  return Object.keys(value).length === 1 ? usedBase : value;
}

/* A color value as one CSS color, which follows light and dark mode by
   itself: light-dark() reads the color-scheme that .theme-light and
   .theme-dark set (1.16.2 app.css). null: no value, use the default. */
function colorCss(value, presets = {}) {
  const parts = colorParts(value, presets);
  if (parts === null) return null;
  const cssOf = (text) => (Object.hasOwn(presets, text) ? presets[text].css : text);
  const light = cssOf(parts.light);
  const dark = cssOf(parts.dark);
  const color = light === dark ? light : `light-dark(${light}, ${dark})`;
  if (parts.strength === COLOR_FULL_STRENGTH) return color;
  return `color-mix(in srgb, ${color} ${parts.strength}%, transparent)`;
}

/* The numbers behind a CSS color, for a canvas or WebGL, which know neither
   variables nor modes: { hex: "#rrggbb", alpha: 0 to 1 }, as the color looks
   inside el now; null when a variable in it is missing, or el is in no
   window. It costs a style calculation: keep the result until "css-change".
   Relative color syntax makes the browser answer in one form, color(srgb ...);
   background-color, because it is not inherited, so a missing variable gives
   no color instead of the parent's. */
const RESOLVED_COLOR = /^color\(srgb (\S+) (\S+) (\S+?)(?: \/ (\S+))?\)$/;

function resolveCssColor(el, css) {
  const probeEl = el.createSpan();
  probeEl.style.display = "none";
  probeEl.style.backgroundColor = `rgb(from ${css} r g b / alpha)`;
  const match = RESOLVED_COLOR.exec(el.win.getComputedStyle(probeEl).backgroundColor);
  probeEl.remove();
  if (match === null) return null;
  // A wide-gamut color can lie outside 0 to 1
  const toByte = (level) => Math.round(Math.min(Math.max(Number(level), 0), 1) * 255);
  const bytes = match.slice(1, 4).map(toByte);
  return {
    hex: `#${bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`,
    alpha: match[4] === undefined ? 1 : Number(match[4]),
  };
}
// ---- end shared: color-value ----

// ---- shared: settings-tab ----
/* The settings framework (2026-12-02; pages and boxes 2026-12-30): a
   page per group with an example on top, info buttons, the reset-all modal,
   requirement lines; since the same day also reset arrows only where there
   is something to reset, a page for the commands, export, import and
   earlier versions of the settings, and links to GitHub.
   Defined outside this block: GROUPS (its settings), ITEMS and DEFAULTS
   (built from GROUPS), GROUPS_HEADING (the title above the groups on the
   first page), RESET_ALL_TEXT (what the reset-all window says) and REPO_URL
   (the repository on GitHub, without a slash at the end); the tab reads plugin.settings,
   plugin.manifest, plugin.backups, plugin.pluginCommands and calls
   plugin.save() and plugin.replaceSettings(). */

/* GROUPS: every tweak, grouped as in the settings. The settings pages, the
   defaults and the <style> elements are all built from this table, so a new
   tweak is one new item there (plus its CSS builder or its code).

   A group: name, desc (one line under its name on the first page), items
   and, where the settings can be shown at work, preview: the example at the
   top of its page (SettingsPreview). A preview:
   - draw: a function (plugin, sampleEl) that fills sampleEl and returns
     { refresh, release, shrink }, all optional. refresh brings the sample
     in line with the settings; release frees what the sample holds outside
     its elements; shrink(share) is for `stays`. draw runs before the page is in
     the window, so sizes and
     computed colors are read in refresh, which runs right after;
   - isShown: a function (plugin), false while there is nothing to show;
     without it the example always shows;
   - stays: true keeps it in view while the settings under it are scrolled,
     in a small version that shrink lays out (keepInView), for a page
     longer than the window.

   An item:
   - key: its name in the settings (data.json);
   - name, desc: the texts of its row in the settings;
   - type: "dropdown" for a choice from `options` (value: label); without a
     type the item is an on/off toggle;
   - default: the dropdown's starting option; for a toggle, `false` starts it
     off (a toggle without `default` starts on);
   - heading: the title above the item's box, one to three words in sentence
     case. It names the subject of that box and of the ones after it, up to
     the next heading, and is not the name of the first row. An item with a
     heading starts a new box;
   - endsExample: true on an item with a heading, when its settings and the ones
     under it change nothing in the example above: it leaves there (`stays`);
   - css: a function (settings) => CSS text, in the page while the item is on;
   - sliders, dropdowns, colors, lists: settings shown under the toggle
     while it is on, each with its own key, name and default, and optional
     short and desc like an item's. A slider also has unit, min, max, step; a
     dropdown options.

   A color: a swatch that opens ColorWindow. Its value is a color value
   (colorParts). default: what is saved without a choice, usually nothing;
   defaultColor: the color value used then. part: the setting is an object of
   color values and this is the one under that name (key.part), there only
   while it is not on its default. presets, hasStrength, title: as in
   ColorWindow; drawPreview: as there, called with (boxEl, plugin).

   A list: an array, with a row to add an entry and a box with the entries,
   which can be dragged and deleted. It has
   - clean: a function (text, plugin) that gives the entry's text as saved,
     "" when there is nothing usable in it;
   - choices: a function (plugin), the texts offered while typing;
   - placeholder, addText (the reason shown for an empty field), emptyText
     (shown in an empty list);
   - for entries that are more than their text: textOf(entry); idOf(text),
     equal for texts that mean the same; add(text, plugin), which saves the
     new entry itself; describe(entry, plugin), a line under its name;
     drawEntry(row, entry, replace, plugin), controls on its row, where
     replace(changed) saves the entry changed; fullText(entry), all of the
     entry in words, where a change of the settings is listed. */

const MET_MARK = "✓"; // check mark
const MISSING_MARK = "✗"; // ballot x

// Key of the per-note flags in data.json (NoteFlags): not settings, so Reset all keeps them
const NOTE_STATE_KEY = "noteState";

// The settings shown under an item's toggle
const subSettings = (item) => [
  ...(item.dropdowns || []),
  ...(item.sliders || []),
  ...(item.colors || []),
  ...(item.lists || []),
];

/* A default as a new value: an array or object from DEFAULTS itself would be
   shared with the settings, and a change to one would change the other */
const freshDefault = (value) => structuredClone(value);

// The color value saved for a color setting (see GROUPS); null while it is on its default
function savedColor(settings, { key, part, default: savedDefault }) {
  const saved = part === undefined ? settings[key] : settings[key]?.[part];
  return saved === undefined || saved === savedDefault ? null : saved;
}

// What to save under the color setting's key once its color is value; null: back to the default
function settingWithColor(settings, { key, part, default: savedDefault }, value) {
  if (part === undefined) return value ?? freshDefault(savedDefault);
  const colors = { ...settings[key] };
  if (value === null) delete colors[part];
  else colors[part] = value;
  return Object.keys(colors).length > 0 ? colors : undefined; // undefined: the key is left out of data.json
}

// The operations on a list setting; each gives a new array, since code that follows a list compares arrays
const listWithout = (entries, index) => entries.toSpliced(index, 1);
const listReplaced = (entries, index, entry) => entries.with(index, entry);
const listMoved = (entries, from, to) => entries.toSpliced(from, 1).toSpliced(to, 0, entries[from]);

const listTextOf = (list, entry) => (list.textOf ? list.textOf(entry) : entry);

// Why a cleaned text cannot become an entry of the list, or null when it can
function listRefusal(list, entries, text) {
  if (text === "") return list.addText;
  const idOf = list.idOf ?? ((entryText) => entryText);
  const isListed = entries.some((entry) => idOf(listTextOf(list, entry)) === idOf(text));
  return isListed ? `${text} is already in the list.` : null;
}

const LIST_INPUT_WIDTH = "12em"; // a wider one wraps the row when it shows an error, limited to half the box (1.16.2 app.css)
const RESET_ICON = "lucide-rotate-ccw";
const MISSING_PLUGIN_OPACITY = "0.5"; // a row with a missing requirement
const INFO_ICON = "info"; // the button whose tooltip holds a setting's full explanation (Lucide, in Obsidian 1.15.1)
const INFO_TOOLTIP_DELAY_MS = 500; // hover time before that tooltip shows (2026-12-02)
const WIDE_TOOLTIP_CLASS = "mod-wide"; // Obsidian's wider tooltip, 400 px (1.15.1 app.css: .tooltip.mod-wide)
const WARNING_BUTTON_CLASS = "mod-warning"; // Obsidian's red button (1.15.1 app.css: button.mod-warning)
const SLIDER_SAVE_DELAY_MS = 300; // a dragged slider is saved once it rests this long (saveSliderSoon)
const CSS_UNIT = /^(?:px|r?em|%)$/; // written right after the number; any other unit is a word

// A slider's value with its unit: "28px", "6 letters"
const SLIDER_VALUE_SELECTOR = ".slider-value"; // the text Obsidian prints beside a slider (1.16.2 app.css)
const sliderText = ({ unit }, value) => `${value}${CSS_UNIT.test(unit) ? "" : " "}${unit}`;

/* A round thumb on a slider, on Android only (2026-12-31: "the marker
   on the bars is too tall, make it a ball"). There Obsidian's own is a line
   4 px wide and 44 px tall (1.16.2 app.css: .is-android); its track stays. */
const ROUND_THUMB_PX = 26;

function roundSliderThumb(sliderEl) {
  if (!Platform.isAndroidApp) return;
  sliderEl.setCssProps({
    "--slider-thumb-width": `${ROUND_THUMB_PX}px`,
    "--slider-thumb-height": `${ROUND_THUMB_PX}px`,
    "--slider-thumb-radius": "50%",
    "--slider-thumb-scale-active": "1.15",
  });
}

/* A color input on a row. Obsidian's component reports a color only once
   the picker closes ("change", 1.15.1 app.js); the element's own "input"
   event reports it while it is dragged (MDN: input type="color"). */
function addLiveColorPicker(row, color, onPick) {
  row.addColorPicker((picker) => picker.setValue(color).onChange(onPick));
  const inputEl = row.controlEl.querySelector('input[type="color"]');
  inputEl?.addEventListener("input", () => onPick(inputEl.value));
}

/* The choices of a list's text field, shown under it while it is typed in
   (AbstractInputSuggest, public API). A click on one, or Enter, adds it. */
class ListSuggest extends AbstractInputSuggest {
  // getChoices(): the texts to offer; onPick(text): one was chosen
  constructor(app, inputEl, getChoices, onPick) {
    super(app, inputEl);
    this.getChoices = getChoices;
    this.onPick = onPick;
    this.choices = null; // collected at the first letter, and anew after the field was left
    inputEl.addEventListener("blur", () => (this.choices = null));
  }

  // The choices with the typed text in them, those that start with it first
  getSuggestions(query) {
    const typed = query.trim().toLowerCase();
    const positionOf = (choice) => choice.toLowerCase().indexOf(typed);
    this.choices ??= this.getChoices();
    const matching = this.choices.filter((choice) => positionOf(choice) >= 0);
    return matching.sort((first, second) => positionOf(first) - positionOf(second) || first.localeCompare(second));
  }

  renderSuggestion(choice, el) {
    el.setText(choice);
  }

  selectSuggestion(choice) {
    this.choices = null; // the one picked may be no choice any more
    this.setValue(choice);
    this.close();
    this.onPick(choice);
  }
}

/* A setting's explanation as text: GROUPS gives it as an array of lines
   (what it does, then titled blocks, "" between blocks); "" for none */
const descText = (desc) => (Array.isArray(desc) ? desc.join("\n") : desc || "");

// The one line of explanation a row shows: its summary, else the explanation's first line
const shortText = (short, desc) => short ?? descText(desc).split("\n")[0];

// Turn an Obsidian settings box (.setting-items, 1.16.2 app.css) into the box of an example: an outline, no fill
function outlinePreviewBox(boxEl) {
  boxEl.style.backgroundColor = "transparent";
  boxEl.style.border = "1px solid var(--background-modifier-border)";
}

// Room for the settings under an example that stays in view, about two rows; with less, it scrolls away
const ROOM_UNDER_EXAMPLE_PX = 240;
const SMALL_EXAMPLE_PADDING_PX = 8; // inside the box of a small example
const SMALL_EXAMPLE_ZOOM = 0.88; // of a small example that has no sizes of its own (2026-12-30: a bit smaller)
const PAGE_END_PX = 40; // this near its end, a page counts as scrolled to the last settings
const SMALL_EXAMPLE_GAP_PX = 4; // between the title bar and that box, where the heading was
const EXAMPLE_GLIDE_MS = 90; // in this time an example covers about two thirds of the way to its new size
const EXAMPLE_FRAME_MAX_MS = 40; // a late frame counts as this long, so the glide does not jump
const EXAMPLE_GLIDE_END = 0.004; // of the whole way: this near, it is there
const MOBILE_FADE_MS = 150; // of an example that changes its size or is sent away, on a phone or tablet
const MOBILE_SWITCH_BACK_PX = 12; // the small example gives way to the full one this much later than it came
const STAYING_EXAMPLE = "data-staying-example"; // on the box of every example of the page that stays

const EXAMPLE_ROOM = "data-example-room"; // on the empty element at the end of a page (addRoom)
const EXAMPLE_END = "data-example-end"; // on the first box of settings that change nothing in the example above

// Mark the box of a row as such; the row can be drawn before it is in its box
function markExampleEnd(row) {
  const mark = () => row.settingEl.closest(".setting-group")?.setAttribute(EXAMPLE_END, "");
  mark();
  Promise.resolve().then(mark);
}

// A size on its way from full (share 0) to small (share 1)
const sizeBetween = (full, small, share) => full + (small - full) * share;

/* Keep an example's box in view, right under the page's title bar, which
   Obsidian holds at the top the same way (.setting-page-titlebar, 1.16.2
   app.css), and make it smaller while the page is scrolled (2026-12-30: big at the top, then gradually the small version, which
   stays). It loses as many px as the page has moved, and its margin takes
   them over: the rows under it keep their places on the page, and none is
   covered before the example has its small size. In a low window it keeps
   its size and scrolls away with the rest.

   One step of a mouse wheel moves the page by a large part of that way, so
   the example glides to its new size over a few frames. Until it is there
   its margin still makes up for its height. With reduced motion it has the
   new size at once.

   On a page with several examples, the next one pushes this one out under
   the title bar and takes its place, so the one in view is the one of the
   settings under it. Settings that change nothing in it send it away as they
   reach it (2026-12-30; `endsExample` in GROUPS): it glides out, and comes back
   when they have gone down again.

   A page that ends before its last example has its small size gets the
   missing room at its end, or the example would stop half way.

   On a phone or tablet nothing is laid out again on the way (2026-12-31: "jumpy, jittery and laggy"): the page scrolls there without
   waiting for this code, so a size set on every frame is always late. The
   example scrolls away at its full size until only the height of the small
   one is left in view, where it sticks; there the small one takes its place,
   once, with a short fade. The next example slides over this one, and one
   that is sent away fades out.

   shrinkSample(share) lays the sample out between its full size (0) and its
   small one (1); its height has to follow the share evenly. Called once the
   page is in the window; returns { update, release }: update after the
   sample changed, release undoes it all. */
function keepInView(rowEl, shrinkSample) {
  const groupEl = rowEl.closest(".setting-group");
  const itemEl = rowEl.closest(".setting-item");
  const pageEl = rowEl.closest(".vertical-tab-content"); // the part that scrolls
  if (!groupEl || !itemEl || !pageEl) return { update: () => {}, release: () => {} };
  const titleBarEl = pageEl.querySelector(".setting-page-titlebar");
  const headingEl = groupEl.querySelector(":scope > .setting-item-heading");
  const { win } = groupEl;
  const { isMobile, isPhone } = Platform;
  const heightOf = (el) => el.getBoundingClientRect().height;

  let share = null; // as laid out now
  let sizes = null; // set by measure
  let gone = 0; // how far it is out at settings that change nothing in it: 0 in its place, 1 out of view
  groupEl.setAttribute(STAYING_EXAMPLE, "");
  // One for all examples of the page. It stays when they are released: the page
  // may only be drawn again in its place
  const roomEl = pageEl.querySelector(`[${EXAMPLE_ROOM}]`) ?? pageEl.createDiv({ attr: { [EXAMPLE_ROOM]: "" } });

  /* What ends this example: the next one that stays, or the settings that
     change nothing in it. top: where it is now, in px from the top of the page's view */
  const nextEnd = () => {
    const boxEls = [...pageEl.querySelectorAll(`[${STAYING_EXAMPLE}], [${EXAMPLE_END}]`)].filter((el) => heightOf(el) > 0);
    const nextEl = boxEls[boxEls.indexOf(groupEl) + 1];
    if (!nextEl) return { top: Infinity, isExample: false };
    const top = nextEl.getBoundingClientRect().top - pageEl.getBoundingClientRect().top;
    return { top, isExample: nextEl.hasAttribute(STAYING_EXAMPLE) };
  };
  const isLastExample = () => [...pageEl.querySelectorAll(`[${STAYING_EXAMPLE}]`)].at(-1) === groupEl;
  const setShare = (newShare) => {
    if (newShare === share) return;
    share = newShare;
    const isFull = share === 0;
    itemEl.style.padding = isFull ? "" : `${sizeBetween(sizes.padding, SMALL_EXAMPLE_PADDING_PX, share)}px`;
    // The box's corners are rounder on mobile: with less room at the sides they would cut the sample
    if (isMobile) itemEl.style.paddingInline = isFull ? "" : `${sizes.paddingInline}px`;
    if (headingEl) {
      Object.assign(headingEl.style, {
        height: isFull ? "" : `${sizeBetween(sizes.heading, 0, share)}px`,
        minHeight: isFull ? "" : "0",
        marginBottom: isFull ? "" : `${sizeBetween(sizes.headingGap, SMALL_EXAMPLE_GAP_PX, share)}px`,
        overflow: isFull ? "" : "hidden",
        opacity: isFull ? "" : String(Math.max(0, 1 - 2 * share)), // gone before its box cuts the letters
      });
    }
    shrinkSample(share);
  };

  // The end of place on a phone or tablet: only styles that stay the same
  // while the page scrolls, except at the few points where something switches
  const placeOnMobile = ({ hasRoom, isOut }) => {
    const { top, start, way, full } = sizes;
    const shadows = ["0 var(--size-4-2) var(--size-4-2) 0 var(--settings-background)"];
    // A phone's title bar is see-through (1.16.2 app.css): the rows that have
    // passed the example would show behind the title
    if (isPhone && share === 1) shadows.push(`0 -${top}px 0 0 var(--settings-background)`);
    Object.assign(groupEl.style, {
      position: hasRoom ? "sticky" : "",
      top: hasRoom ? `${share === 0 ? top - way : top}px` : "",
      opacity: isOut ? "0" : "",
      visibility: isOut ? "hidden" : "",
      transition: `opacity ${MOBILE_FADE_MS}ms, visibility ${MOBILE_FADE_MS}ms`,
      zIndex: hasRoom ? "1" : "",
      backgroundColor: hasRoom ? "var(--settings-background)" : "",
      boxShadow: hasRoom ? shadows.join(", ") : "",
    });
    if (pageEl.scrollTop < start) return;
    // The full example passes under the title bar; the small one lies over the bar's shadow
    if (titleBarEl) titleBarEl.style.zIndex = share === 0 || isPhone ? "2" : "";
    if (!isOut) pageEl.style.scrollPaddingTop = hasRoom ? `${top + full - way}px` : "";
  };

  // ms: the time since the last step of a glide; without it, straight to the
  // size for this place on the page
  const place = (ms = Infinity) => {
    // A value on its way to a goal, after this step; exactly the goal once it is near
    const glided = (value, goal) => {
      const left = (goal - value) * Math.exp(-ms / EXAMPLE_GLIDE_MS);
      return Math.abs(left) < EXAMPLE_GLIDE_END ? goal : goal - left;
    };
    const { top, start, way, full, gap } = sizes;
    const small = full - way;
    const hasRoom = pageEl.clientHeight - top - small >= ROOM_UNDER_EXAMPLE_PX;
    const scrolled = pageEl.scrollTop - start; // since the example reached the title bar
    let goal = hasRoom && way > 0 ? Math.min(1, Math.max(0, scrolled / way)) : 0;
    // One of the two sizes; back to the full one a little later, so a finger
    // resting at that point does not switch it to and fro
    if (isMobile) goal = goal > 0 && scrolled >= way - (share === 1 ? MOBILE_SWITCH_BACK_PX : 1) ? 1 : 0;
    const newShare = glided(share, goal);
    // Too much room first: with too little for a moment, a page near its end is
    // scrolled back by the browser
    if (newShare !== share) groupEl.style.marginBottom = `${full + gap}px`;
    setShare(newShare);
    sizes.height = heightOf(groupEl);
    /* The next box's margin joins this one, so its size is added to what the
       example gave up. Set before the page's length is read below */
    groupEl.style.marginBottom = share > 0 ? `${full - sizes.height + gap}px` : "";
    const next = nextEnd();
    // On mobile the full example, too, shows only the height of the small one once it sticks
    const shownHeight = isMobile ? small : sizes.height;
    const overlap = hasRoom ? Math.max(0, top + shownHeight - next.top) : 0;
    // The last settings of a page cannot come up to the example: they count as
    // reached at the page's end
    const scrollLeft = pageEl.scrollHeight - pageEl.clientHeight - pageEl.scrollTop;
    const isAtLast = next.top < Infinity && scrollLeft <= PAGE_END_PX && pageEl.scrollTop > start && share === goal;
    const goneGoal = !next.isExample && hasRoom && (overlap > 0 || isAtLast) ? 1 : 0;
    gone = glided(gone, goneGoal);
    const pushed = next.isExample ? overlap : gone * shownHeight; // px it is moved up
    if (isMobile) {
      placeOnMobile({ hasRoom, isOut: pushed >= shownHeight });
      return true;
    }
    Object.assign(groupEl.style, {
      position: hasRoom ? "sticky" : "",
      top: hasRoom ? `${top - pushed}px` : "",
      // What is above the title bar's lower edge is cut off; its shadow, under it, is not
      clipPath: pushed > 0 ? `inset(${pushed}px 0 calc(-1 * var(--size-4-4)))` : "",
      visibility: pushed >= sizes.height ? "hidden" : "",
      zIndex: hasRoom ? "1" : "", // over the rows that pass under it
      backgroundColor: hasRoom ? "var(--settings-background)" : "",
      boxShadow: hasRoom ? "0 var(--size-4-2) var(--size-4-2) 0 var(--settings-background)" : "",
    });
    // A row reached with the keyboard stops under the example that is in view
    // now, not behind it
    const isInView = pageEl.scrollTop >= start && pushed < sizes.height;
    if (isInView) pageEl.style.scrollPaddingTop = hasRoom ? `${top + small}px` : "";
    return share === goal && gone === goneGoal;
  };

  // Only for the last example, and not on a page that ends before the example
  // reaches the title bar
  const addRoom = () => {
    if (!isLastExample()) return;
    const { start, way, top, full } = sizes;
    const scrollMax = pageEl.scrollHeight - roomEl.offsetHeight - pageEl.clientHeight;
    const missing = Math.ceil(start + way - scrollMax);
    const stays = pageEl.clientHeight - top - (full - way) >= ROOM_UNDER_EXAMPLE_PX;
    const isNeeded = stays && missing > 0 && scrollMax > start;
    // Never less than the page is scrolled into now: while a page is drawn
    // again, its last example can still be missing
    const room = Math.max(isNeeded ? missing : 0, Math.ceil(pageEl.scrollTop - scrollMax));
    roomEl.style.height = room > 0 ? `${room}px` : "";
  };

  // Lay the example out at both ends to learn its two heights
  const measure = () => {
    share = null;
    setShare(0);
    Object.assign(groupEl.style, { position: "", marginBottom: "" });
    const top = titleBarEl?.offsetHeight ?? 0;
    const full = heightOf(groupEl);
    const nextEl = groupEl.nextElementSibling;
    sizes = {
      top,
      full,
      gap: nextEl ? parseFloat(win.getComputedStyle(nextEl).marginTop) || 0 : 0,
      padding: parseFloat(win.getComputedStyle(itemEl).paddingTop) || 0,
      paddingInline: parseFloat(win.getComputedStyle(itemEl).paddingInlineStart) || 0,
      heading: headingEl?.offsetHeight ?? 0,
      headingGap: headingEl ? parseFloat(win.getComputedStyle(headingEl).marginBottom) || 0 : 0,
      // How far the page is scrolled when the example reaches the title bar
      start: groupEl.getBoundingClientRect().top - pageEl.getBoundingClientRect().top + pageEl.scrollTop - top,
      pageWidth: pageEl.clientWidth,
      pageHeight: pageEl.clientHeight,
    };
    // Room for the page to stay as tall as it was, or a page scrolled to its
    // end would move
    groupEl.style.marginBottom = `${full}px`;
    setShare(1);
    sizes.way = full - heightOf(groupEl);
    place();
    addRoom(); // after place: only now is the page as long as it stays
    sizes.pageLength = pageEl.scrollHeight;
  };

  /* Measured again only if the window, the sample or the length of the page
     is not as it was left. The length changes with the rows a toggle shows or
     hides, also with those above the example */
  const isAsMeasured = () =>
    pageEl.clientWidth === sizes.pageWidth &&
    pageEl.clientHeight === sizes.pageHeight &&
    Math.abs(pageEl.scrollHeight - sizes.pageLength) <= 1 &&
    Math.abs(heightOf(groupEl) - sizes.height) < 1;

  let frame = null; // of the glide, asked for
  let lastTime = null; // of its last frame; null while it rests
  const glide = (time) => {
    frame = null;
    if (!isAsMeasured()) {
      measure();
      lastTime = null;
      return;
    }
    const FIRST_FRAME_MS = 16;
    const isThere = place(lastTime === null ? FIRST_FRAME_MS : Math.min(EXAMPLE_FRAME_MAX_MS, time - lastTime));
    lastTime = isThere ? null : time;
    if (!isThere) askFrame();
  };
  const askFrame = () => {
    frame ??= win.requestAnimationFrame(glide);
  };
  const placeAndFade = () => {
    const oldShare = share;
    place();
    const isMotionOk = !win.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (share !== oldShare && isMotionOk) itemEl.animate([{ opacity: 0.2 }, { opacity: 1 }], MOBILE_FADE_MS);
  };
  // On a scroll, a new size or a changed sample
  const update = () => {
    if (!isAsMeasured()) measure();
    else if (isMobile) placeAndFade();
    else if (win.matchMedia("(prefers-reduced-motion: reduce)").matches) place();
    else askFrame();
  };
  const observer = new win.ResizeObserver(update);
  measure();
  observer.observe(pageEl);
  observer.observe(groupEl);
  pageEl.addEventListener("scroll", update, { passive: true });
  const release = () => {
    observer.disconnect();
    if (frame !== null) win.cancelAnimationFrame(frame);
    pageEl.removeEventListener("scroll", update);
    setShare(0);
    groupEl.removeAttribute(STAYING_EXAMPLE);
    const cleared = ["position", "top", "clipPath", "visibility", "zIndex", "backgroundColor", "boxShadow", "marginBottom", "opacity", "transition"];
    for (const property of cleared) groupEl.style[property] = "";
    pageEl.style.scrollPaddingTop = "";
    if (isMobile && titleBarEl) titleBarEl.style.zIndex = "";
  };
  return { update, release };
}

/* The example at the top of a group's page (2026-12-30): a sample
   drawn with the plugin's own CSS and functions, so it shows what a change
   does while a control is dragged. The page is not drawn again for that,
   so the control keeps its focus.

   Settings opens in a window of its own by default (Obsidian 1.16.2), and
   Obsidian copies the main window's <style> elements there as they change.
   It does so in a MutationObserver callback, a microtask; a refresh is a
   microtask asked for after the change, so it runs once the copy is there. It
   also runs in a covered window, which gets no animation frames. */
class SettingsPreview {
  // minHeight: px kept free until the sample is drawn, so a page drawn again does not jump
  constructor(plugin, sample, rowEl, minHeight) {
    this.plugin = plugin;
    this.sample = sample;
    this.isQueued = false; // a refresh is on its way
    this.isReleased = false;
    this.parts = {}; // what sample.draw returned
    this.staying = null; // what keepInView returned
    this.rowEl = rowEl;
    rowEl.style.minHeight = ""; // from the last example in this row (release)
    this.el = rowEl.createDiv();
    Object.assign(this.el.style, { width: "100%", minWidth: "0", minHeight: `${minHeight}px` });
    try {
      this.parts = sample.draw(plugin, this.el) ?? {};
    } catch (error) {
      this.fail(error);
    }
    // The theme changed: a canvas has to be painted in the new colors
    this.themeRef = plugin.app.workspace.on("css-change", () => this.refreshSoon());
    this.refreshSoon();
  }

  // Between full (share 0) and small (1): the sample's own way, or all of it a
  // little smaller
  shrink(share) {
    if (this.parts.shrink) this.parts.shrink(share);
    else this.el.style.zoom = share === 0 ? "" : String(sizeBetween(1, SMALL_EXAMPLE_ZOOM, share));
  }

  // Refresh once, however many changes come in the same step
  refreshSoon() {
    if (this.isQueued || this.isReleased) return;
    this.isQueued = true;
    Promise.resolve().then(() => {
      this.isQueued = false;
      return this.refresh();
    });
  }

  async refresh() {
    if (this.isReleased) return;
    try {
      await this.parts.refresh?.();
    } catch (error) {
      this.fail(error);
    }
    if (this.isReleased) return; // the page was left while the sample was drawn
    this.el.style.minHeight = "";
    if (!this.sample.stays) return;
    if (this.staying === null) this.staying = keepInView(this.el, (share) => this.shrink(share));
    else this.staying.update();
  }

  // A sample that throws gives way to a line of text; the settings under it go on working
  fail(error) {
    if (this.isReleased) return;
    console.error(`${this.plugin.manifest.name}: could not draw the example`, error);
    this.releaseParts();
    this.el.setText("The example could not be drawn.");
  }

  // Back to its full size and its place on the page
  stopStaying() {
    this.staying?.release();
    this.staying = null;
  }

  releaseParts() {
    const { release } = this.parts;
    this.parts = {};
    try {
      release?.();
    } catch (error) {
      console.error(`${this.plugin.manifest.name}: could not release the example`, error);
    }
  }

  release() {
    if (this.isReleased) return;
    this.isReleased = true;
    this.plugin.app.workspace.offref(this.themeRef);
    this.stopStaying();
    this.releaseParts();
    // The row stays as tall: Obsidian notes the page's scroll position after
    // this, for the way back to the page
    this.rowEl.style.minHeight = `${this.rowEl.offsetHeight}px`;
    this.el.remove();
  }
}

/* The plugin's tab in Settings, drawn from GROUPS (2026-12-30: "a lot
   more professional"). The first page has a box with one row per group,
   which shows how many of its tweaks are on and opens the group's own
   page; then the page of the commands, the boxes that export, import,
   restore and reset the settings, and the links to GitHub. On a group's page the rows
   stand in boxes: a tweak with settings of its own (subSettings) has a box
   where these show under its toggle while it is on, and a box more for the
   entries of a list; the others share one. Above them, a group with a `preview` has its example
   (SettingsPreview). The titles above the boxes are Obsidian's own group
   headings (`heading`), hidden together with their box. A setting that is not on its default has a reset
   arrow (addResetArrow). Every row shows a one-line summary,
   and its info button the full explanation on hover (describeRow).

   The pages are declared, not drawn by hand (getSettingDefinitions, public
   API since Obsidian 1.13.0): Obsidian draws the boxes, the arrows, the
   page titles and the back button, and its own settings search finds the
   rows. Each row is filled by its `render`. update() draws the open page
   again in place; refreshDomState() only shows or hides rows. */
class TweaksSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.sliderSaveTimer = null; // pending save of a dragged slider (saveSliderSoon)
    this.preview = null; // the SettingsPreview of the open page
    this.previewHeights = new Map(); // sample -> px, its height when it was released last (drawPreview)
    this.listInputs = new Map(); // a list's key -> the text field of its row, as drawn now
    this.resetArrows = new Set(); // per arrow on the page, a function that shows or hides it (addResetArrow)
  }

  /* Obsidian calls hide() when the tab is left, the Settings window closes
     or the tab is removed (1.15.1 app.js: closeActiveTab and openTab call
     tab.hide()): a slider save still waiting is done now, never lost. The
     example and the arrows are released here too: Obsidian does not promise
     to run a row's cleanup when the window itself goes (obsidian.d.ts, render). */
  hide() {
    this.flushSliderSave();
    this.releasePreview();
    this.resetArrows.clear();
    super.hide();
  }

  getSettingDefinitions() {
    return [
      { type: "group", id: "groups", heading: GROUPS_HEADING, items: GROUPS.map((group) => this.groupPage(group)) },
      { type: "group", id: "commands", heading: "Commands", items: [this.commandsPage()] },
      { type: "group", id: "files", heading: "Import and export", items: [this.exportRow(), this.importRow()] },
      { type: "group", id: "reset", heading: "Restore and reset", items: [this.restoreRow(), this.resetAllRow()] },
      { type: "group", id: "footer", items: [this.footerRow()] },
    ];
  }

  groupPage(group) {
    return {
      type: "page",
      name: group.name,
      desc: group.desc,
      displayValue: () => this.groupValue(group),
      items: [...this.previewBox(group), ...this.groupBoxes(group)],
    };
  }

  // The box with the group's example, first on its page; none for a group without a `preview`
  previewBox(group) {
    const sample = group.preview;
    if (!sample) return [];
    return [
      {
        type: "group",
        id: "preview",
        heading: "Example",
        visible: () => sample.isShown?.(this.plugin) ?? true,
        items: [
          {
            name: "Example",
            id: "preview",
            searchable: false, // Obsidian's settings search leaves it out
            render: (row, box) => this.drawPreview(sample, row, box),
          },
        ],
      },
    ];
  }

  // Fill the example's row; returns its cleanup, which Obsidian runs before a redraw and when the page is left
  drawPreview(sample, row, box) {
    this.releasePreview();
    row.infoEl.style.display = "none";
    row.controlEl.style.display = "none";
    outlinePreviewBox(box.listEl);
    const height = this.previewHeights.get(sample) ?? 0;
    const preview = new SettingsPreview(this.plugin, sample, row.settingEl, height);
    this.preview = preview;
    return () => {
      if (this.preview === preview) this.releasePreview();
    };
  }

  releasePreview() {
    if (this.preview === null) return;
    this.preview.stopStaying(); // the height kept for the next one is the full one
    this.previewHeights.set(this.preview.sample, this.preview.el.offsetHeight);
    this.preview.release();
    this.preview = null;
  }

  // A setting on the open page changed: its example follows
  refreshPreview() {
    this.preview?.refreshSoon();
  }

  // What a group's row says on its right: "3 of 5 on"; nothing for a group with no toggle
  groupValue(group) {
    const toggles = group.items.filter((item) => item.type !== "dropdown");
    if (toggles.length === 0) return "";
    const countOn = toggles.filter((item) => this.plugin.settings[item.key]).length;
    if (toggles.length === 1) return countOn === 1 ? "On" : "Off";
    return `${countOn} of ${toggles.length} on`;
  }

  // The boxes of a group's page, in GROUPS order
  groupBoxes(group) {
    const boxes = [];
    let sharedBox = null; // the box that takes the next tweak without sub-settings
    for (const item of group.items) {
      if (subSettings(item).length > 0) {
        boxes.push(...this.itemBoxes(item));
        sharedBox = null;
        continue;
      }
      if (sharedBox === null || item.heading !== undefined) {
        sharedBox = { type: "group", id: item.key, heading: item.heading, items: [] };
        boxes.push(sharedBox);
      }
      sharedBox.items.push(this.itemRow(item));
    }
    return boxes;
  }

  /* The boxes of a tweak with settings of its own. The entries of a list
     need a box of the type "list" (public API since Obsidian 1.13.0), which
     gives them the drag handle, the delete button and the keys: arrows to go
     from one to the next, Alt + arrows to move it, Delete. The row that adds
     an entry stands above it: the first list's at the end of the tweak's
     box, any other list's in a box of its own. */
  itemBoxes(item) {
    const boxes = [
      { type: "group", id: item.key, heading: item.heading, items: [this.itemRow(item), ...this.subRows(item)] },
    ];
    (item.lists || []).forEach((list, index) => {
      const addRow = this.subRow(item, list, (row) => this.drawListAdd(row, list));
      if (index === 0) {
        boxes[0].items.push(addRow);
      } else {
        const isOn = () => Boolean(this.plugin.settings[item.key]);
        boxes.push({ type: "group", id: `${list.key}-add`, visible: isOn, items: [addRow] });
      }
      boxes.push(this.listBox(item, list));
    });
    return boxes;
  }

  itemRow(item) {
    return {
      id: item.key,
      name: item.name,
      desc: shortText(item.short, item.desc),
      aliases: subSettings(item).map((sub) => sub.name), // so the search finds them while the toggle is off
      render: (row) => {
        if (item.endsExample) markExampleEnd(row);
        return this.drawItem(row, item);
      },
    };
  }

  // The rows under an item's toggle; its lists are in itemBoxes
  subRows(item) {
    return [
      ...(item.dropdowns || []).map((sub) => this.subRow(item, sub, (row) => this.drawDropdown(row, sub))),
      ...(item.sliders || []).map((sub) => this.subRow(item, sub, (row) => this.drawSlider(row, sub))),
      ...(item.colors || []).map((sub) => this.subRow(item, sub, (row) => this.drawColor(row, sub))),
    ];
  }

  // One row under an item's toggle, shown while it is on, filled by draw(row)
  subRow(item, sub, draw) {
    return {
      id: sub.part === undefined ? sub.key : `${sub.key}.${sub.part}`,
      name: sub.name,
      visible: () => Boolean(this.plugin.settings[item.key]),
      render: (row) => {
        draw(row);
        const isChanged = this.isEntryChanged(subEntry(sub));
        return this.addResetArrow(row, `Reset ${sub.name} to its default`, isChanged, () => this.resetSettings([sub]));
      },
    };
  }

  // The page with one row per command, made from the commands the plugin has added (PluginCommands)
  commandsPage() {
    const { pluginCommands } = this.plugin;
    const ids = [...pluginCommands.commands.keys()];
    return {
      type: "page",
      id: "commands",
      name: "Commands and shortcuts",
      desc: "Turn commands on or off and see their shortcuts.",
      displayValue: () => {
        const countOn = ids.filter((id) => pluginCommands.idsInObsidian.has(id)).length;
        if (ids.length === 1) return countOn === 1 ? "On" : "Off";
        return `${countOn} of ${ids.length} on`;
      },
      items: [{ type: "group", id: "commands", heading: "Palette commands", items: ids.map((id) => this.commandRow(id)) }],
    };
  }

  /* A command: its shortcut, a button to the Hotkeys settings and a switch.
     The button is locked while the command is off, since Obsidian does not
     list it then. Obsidian draws a tab again each time it is opened, so a
     shortcut changed in Hotkeys is right on the way back. */
  commandRow(id) {
    const { pluginCommands } = this.plugin;
    const { command, desc } = pluginCommands.commands.get(id);
    return {
      id: `command-${id}`,
      name: command.name,
      desc,
      render: (row) => {
        const isOn = pluginCommands.idsInObsidian.has(id);
        const shortcut = pluginCommands.shortcutOf(id);
        if (shortcut !== null) {
          // The look of a shortcut in Obsidian's own Hotkeys settings (1.16.2 app.css)
          const shortcutEl = row.controlEl.createSpan({ cls: "setting-hotkey mod-empty", text: shortcut || "No shortcut" });
          shortcutEl.style.alignSelf = "center";
          if (!isOn) shortcutEl.style.opacity = MISSING_PLUGIN_OPACITY;
        }
        row.addExtraButton((button) => {
          button
            .setIcon("keyboard")
            .setTooltip(`Change the shortcut of ${command.name}`)
            .setDisabled(!isOn)
            .onClick(() => pluginCommands.openHotkeys(id));
          // setDisabled leaves it looking active; this attribute has the app's look (1.16.2 app.css)
          if (!isOn) button.extraSettingsEl.setAttribute("aria-disabled", "true");
        });
        row.addToggle((toggle) => {
          toggle.setValue(isOn).onChange((value) => this.switchCommand(id, value));
          toggle.toggleEl.setAttribute("aria-label", `${command.name}: in the command palette`);
        });
      },
    };
  }

  async switchCommand(id, isOn) {
    const others = this.plugin.settings[DISABLED_COMMANDS_KEY].filter((other) => other !== id);
    await this.setAndSave(DISABLED_COMMANDS_KEY, isOn ? others : [...others, id]);
    this.update();
  }

  exportRow() {
    return {
      id: "export",
      name: "Export settings",
      desc: "Save all settings in a file. Lists in it can hold names of folders and files from this vault.",
      render: (row) => {
        row.addButton((button) => button.setButtonText("Export").onClick(() => this.exportSettings()));
      },
    };
  }

  importRow() {
    return {
      id: "import",
      name: "Import settings",
      desc: "Read the settings from an exported file. You see what changes first.",
      render: (row) => {
        row.addButton((button) => button.setButtonText("Import").onClick(() => this.chooseImport(row.settingEl.doc)));
      },
    };
  }

  restoreRow() {
    return {
      id: "restore",
      name: "Restore an earlier version",
      desc: `The last ${BACKUPS_MAX} versions, saved before the first change of a day and before every reset, import and restore.`,
      render: (row) => {
        row.addButton((button) => button.setButtonText("Choose").onClick(() => this.chooseBackup()));
      },
    };
  }

  resetAllRow() {
    return {
      id: "reset-all",
      name: "Reset all settings",
      desc: "Put every setting of this plugin back to its default.",
      render: (row) => {
        row.addButton((button) => button.setButtonText("Reset all").setDestructive().onClick(() => this.askResetAll()));
      },
    };
  }

  // The box about the plugin itself: a row of buttons that open its GitHub pages
  footerRow() {
    const pages = [
      { text: "Open an issue", icon: "bug", url: `${REPO_URL}/issues/new` },
      { text: "Source code", icon: "github", url: REPO_URL },
      { text: "License", icon: "scale", url: `${REPO_URL}/blob/HEAD/LICENSE` },
      { text: `v${this.plugin.manifest.version}`, icon: null, url: `${REPO_URL}/releases` },
    ];
    return {
      id: "footer",
      name: "About this plugin",
      searchable: false, // nothing to set here: Obsidian's settings search leaves it out
      render: (row) => {
        row.infoEl.style.display = "none";
        row.controlEl.style.display = "none";
        const buttonsEl = row.settingEl.createDiv();
        Object.assign(buttonsEl.style, {
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "var(--size-4-2)",
          width: "100%",
        });
        for (const page of pages) this.addPageButton(buttonsEl, page);
        return () => buttonsEl.remove(); // Obsidian keeps the row when it draws the page again
      },
    };
  }

  // A button that opens a web page; icon: a Lucide icon in Obsidian 1.16.2, or null
  addPageButton(parentEl, { text, icon, url }) {
    const buttonEl = parentEl.createEl("button", { attr: { "aria-label": `${text}: opens GitHub in the browser` } });
    buttonEl.style.gap = "var(--size-4-2)";
    if (icon !== null) setIcon(buttonEl.createSpan({ attr: { style: "display: flex" } }), icon);
    buttonEl.createSpan({ text });
    buttonEl.addEventListener("click", () => window.open(url));
  }

  notify(text) {
    new Notice(`${this.plugin.manifest.name}: ${text}`);
  }

  async exportSettings() {
    this.flushSliderSave();
    const { app, manifest } = this.plugin;
    try {
      const name = `${manifest.id}-settings-${localDay(new Date())}.json`;
      const path = await saveTextFile(app, name, exportText(this.plugin));
      if (path !== null) this.notify(`settings exported to ${path}`);
    } catch (error) {
      this.notify(`the settings could not be exported (${error.message}).`);
    }
  }

  /* Ask for the file to import. The field is made in the window the button
     is in: a browser opens the file dialog only for a window that was just
     clicked (MDN, user activation). */
  chooseImport(doc) {
    const inputEl = doc.createElement("input");
    inputEl.type = "file";
    inputEl.accept = ".json";
    inputEl.addEventListener("change", () => this.importFile(inputEl.files[0]));
    inputEl.click();
  }

  async importFile(file) {
    let text;
    try {
      text = await file.text();
    } catch (error) {
      this.notify(`the file could not be read (${error.message}).`);
      return;
    }
    const { refusal, settings, unknownCount } = readExport(text, this.plugin.manifest);
    if (refusal !== undefined) {
      this.notify(`nothing was imported. ${refusal}`);
      return;
    }
    const lines = [`From ${file.name}. The current settings are backed up first; Restore an earlier version brings them back.`];
    if (unknownCount > 0) {
      const counted = unknownCount === 1 ? "1 setting in the file is" : `${unknownCount} settings in the file are`;
      lines.push(`${counted} not known to this version and left out.`);
    }
    const changes = settingChanges(this.plugin, this.plugin.settings, settings);
    if (changes.length === 0) {
      this.notify(["the file has the settings you already have, so nothing changes.", ...lines.slice(1)].join(" "));
      return;
    }
    new ConfirmWindow(this.app, {
      title: `Import ${this.plugin.manifest.name} settings?`,
      lines,
      changes,
      confirmText: "Import",
      onConfirm: () => this.replaceAll(settings, "import", "settings imported."),
    }).open();
  }

  async chooseBackup() {
    this.flushSliderSave();
    try {
      const backups = await this.plugin.backups.list();
      const restore = (settings) => this.replaceAll(settings, "restore", "earlier settings restored.");
      new RestoreWindow(this.plugin, backups, restore).open();
    } catch (error) {
      this.notify(`the earlier versions could not be read (${error.message}).`);
    }
  }

  askResetAll() {
    const defaults = freshDefault(DEFAULTS);
    const changes = settingChanges(this.plugin, this.plugin.settings, defaults);
    if (changes.length === 0) {
      this.notify("every setting is already on its default.");
      return;
    }
    new ConfirmWindow(this.app, {
      title: `Reset all ${this.plugin.manifest.name} settings?`,
      lines: [RESET_ALL_TEXT],
      changes,
      confirmText: "Reset all",
      isWarning: true,
      onConfirm: () => this.replaceAll(defaults, "reset", "all settings reset to their defaults."),
    }).open();
  }

  // Put other settings in place of all of them, after a backup (Plugin.replaceSettings), and say so
  async replaceAll(settings, reason, doneText) {
    this.flushSliderSave();
    try {
      await this.plugin.replaceSettings(settings, reason);
      this.notify(doneText);
    } catch (error) {
      this.notify(error.message);
    }
    this.update();
    this.refreshPreview();
  }

  // Save a setting, then show or hide what depends on it (sub-settings, the example) and bring the example up to date
  async setAndSave(key, value) {
    this.plugin.settings[key] = value;
    this.refreshResetArrows();
    await this.plugin.save();
    this.refreshDomState();
    this.refreshPreview();
  }

  /* The item's own row: a dropdown, or else a toggle, with its explanation
     (describeRow) and, when it has settings under it, the reset arrow of
     its whole box. Returns the arrow's cleanup. */
  drawItem(row, item) {
    this.describeRow(row, item.short, [...(item.desc || []), ...this.requirementLines(item)]);
    if (item.type === "dropdown") {
      row.addDropdown((dropdown) =>
        dropdown
          .addOptions(item.options)
          .setValue(this.plugin.settings[item.key])
          .onChange((value) => this.setAndSave(item.key, value))
      );
    } else {
      row.addToggle((toggle) =>
        toggle.setValue(this.plugin.settings[item.key]).onChange((value) => this.setAndSave(item.key, value))
      );
    }
    const removeArrow = subSettings(item).length > 0 ? this.addBoxArrow(row, item) : undefined;
    this.markRequirements(row, item);
    return removeArrow;
  }

  /* The requirements of a tweak (see `requires` above GROUPS) as tooltip
     lines, after its explanation (2026-12-02: moved from the title
     into the info button): a "Requires:" block and an "Optional:" block
     ("docx with X", for a `part`), each line ending in a check or an x,
     which StyledTooltips colours green or red. Checked each time the page
     is drawn, so reopening it is enough. */
  requirementLines(item) {
    if (!item.requires) return [];
    const mark = (requirement) => (requirement.isMet(this.app) ? MET_MARK : MISSING_MARK);
    const required = item.requires.filter((requirement) => !requirement.part);
    const optional = item.requires.filter((requirement) => requirement.part);
    const lines = [];
    if (required.length > 0) {
      lines.push("", "Requires:", ...required.map((requirement) => `${requirement.text} ${mark(requirement)}`));
    }
    if (optional.length > 0) {
      lines.push(
        "",
        "Optional:",
        ...optional.map((requirement) => `${requirement.part} with ${requirement.text} ${mark(requirement)}`)
      );
    }
    return lines;
  }

  /* A missing requirement that is not a `part` dims the row and locks its
     toggle (2026-12-01); the saved value is kept, so the tweak works
     again once the requirement is back. Obsidian's CSS gives a disabled
     setting row no look of its own, hence the opacity. Both are set either
     way, since a redraw reuses the row. */
  markRequirements(row, item) {
    const missing = (item.requires || []).some((requirement) => !requirement.part && !requirement.isMet(this.app));
    row.settingEl.style.opacity = missing ? MISSING_PLUGIN_OPACITY : "";
    row.setDisabled(missing); // Setting.setDisabled also disables the toggle or dropdown
  }

  /* A row's explanation (2026-12-02: a clean page): one line, the
     summary (short) or else the explanation's first line; and, when there
     is more to say, an info button whose tooltip, after
     INFO_TOOLTIP_DELAY_MS, holds the full explanation (setTooltip's delay
     option, 1.15.1 app.js), laid out by StyledTooltips in Obsidian's wide
     tooltip (mod-wide, 1.15.1 app.css). Added before the row's control, so
     the button sits left of it. desc: the item's explanation, an array of
     lines (see GROUPS). */
  describeRow(row, short, desc) {
    const full = descText(desc);
    const oneLine = shortText(short, desc);
    if (oneLine) row.setDesc(oneLine);
    if (!full || full === oneLine) return;
    row.addExtraButton((button) => {
      button.setIcon(INFO_ICON).setTooltip(full, {
        delay: INFO_TOOLTIP_DELAY_MS,
        classes: [STYLED_TOOLTIP_CLASS, WIDE_TOOLTIP_CLASS],
      });
      // The tooltip shows in the window Settings is in, known only once the row is there
      const { extraSettingsEl } = button;
      extraSettingsEl.addEventListener("mouseover", () => this.plugin.styledTooltips.watch(extraSettingsEl.doc));
    });
  }

  /* A slider's or dropdown's row: "Default: ..." on its line and, when the
     sub-setting has an explanation (desc, lines like an item's), the info
     button with it (2026-12-02) */
  describeSubRow(row, subSetting, defaultText) {
    const line = `Default: ${defaultText}`;
    if (subSetting.desc) {
      this.describeRow(row, line, subSetting.desc);
    } else {
      row.setDesc(line);
    }
  }

  // A color: a swatch that opens the window with its live preview
  drawColor(row, sub) {
    const { name, title, defaultColor, presets, hasStrength, drawPreview } = sub;
    this.describeRow(row, sub.short, sub.desc);
    addColorButton(row, this.app, {
      title: title ?? name,
      value: savedColor(this.plugin.settings, sub),
      defaultColor,
      presets,
      hasStrength,
      drawPreview: (boxEl) => drawPreview(boxEl, this.plugin),
      onSave: (value) => this.setAndSave(sub.key, settingWithColor(this.plugin.settings, sub, value)),
    });
  }

  // The row that adds an entry to a list: a text field with choices, and why a text is refused
  drawListAdd(row, list) {
    this.describeRow(row, list.short, list.desc);
    row.addText((text) => {
      const { inputEl } = text;
      inputEl.style.width = LIST_INPUT_WIDTH;
      text.setPlaceholder(list.placeholder).onChange(() => row.setErrorMessage(null));
      const isNew = (choice) => listRefusal(list, this.plugin.settings[list.key], choice) === null;
      new ListSuggest(
        this.app,
        inputEl,
        () => list.choices(this.plugin).filter(isNew),
        () => this.addTyped(row, list, inputEl)
      );
      inputEl.addEventListener("keydown", (event) => {
        // An Enter that chose one of the suggestions is already handled
        if (event.key === "Enter" && !event.isComposing && !event.defaultPrevented) this.addTyped(row, list, inputEl);
      });
      this.listInputs.set(list.key, inputEl);
    });
    row.addButton((button) => button.setButtonText("Add").onClick(() => this.addTyped(row, list, this.listInputs.get(list.key))));
  }

  // Add what is typed in a list's field, or say on the row why not
  addTyped(row, list, inputEl) {
    const entries = this.plugin.settings[list.key];
    const text = list.clean(inputEl.value, this.plugin);
    const refusal = listRefusal(list, entries, text);
    row.setErrorMessage(refusal);
    if (refusal !== null) return;
    if (list.add) {
      list.add(text, this.plugin);
      return;
    }
    this.saveList(list, [...entries, text]);
    this.listInputs.get(list.key)?.focus(); // the rows are new; the next entry can be typed at once
  }

  // The entries of a list, in a box where Obsidian lets them be dragged and deleted (itemBoxes)
  listBox(item, list) {
    const entries = this.plugin.settings[list.key];
    const timesSeen = new Map(); // text -> how often so far: old settings can hold the same entry twice
    const entryRow = (entry, index) => {
      const text = listTextOf(list, entry);
      const nth = timesSeen.get(text) ?? 0;
      timesSeen.set(text, nth + 1);
      const replace = (changed) => this.saveList(list, listReplaced(entries, index, changed));
      return {
        id: `${list.key}:${nth}:${text}`, // not its index: a dragged row stays the same row in its new place
        name: text,
        desc: list.describe?.(entry, this.plugin),
        searchable: false, // the settings search is for settings, not for what is in them
        render: (row) => {
          list.drawEntry?.(row, entry, replace, this.plugin);
        },
      };
    };
    return {
      type: "list",
      id: list.key,
      visible: () => Boolean(this.plugin.settings[item.key]),
      emptyState: list.emptyText,
      items: entries.map(entryRow),
      onDelete: (index) => this.saveList(list, listWithout(entries, index)),
      onReorder: (from, to) => this.saveList(list, listMoved(entries, from, to)),
    };
  }

  /* Save a list and draw its rows again. Drawn first: Obsidian puts the
     focus on the moved row right after onReorder. The example comes after
     the save, which brings the plugin's CSS up to date. */
  async saveList(list, entries) {
    this.plugin.settings[list.key] = entries;
    const saved = this.plugin.save();
    this.update();
    await saved;
    this.refreshPreview();
  }

  // A choice between a few options, under its toggle (e.g. the PDF viewport marker's style)
  drawDropdown(row, dropdown) {
    this.describeSubRow(row, dropdown, dropdown.options[dropdown.default]);
    row.addDropdown((control) =>
      control
        .addOptions(dropdown.options)
        .setValue(this.plugin.settings[dropdown.key])
        .onChange((value) => this.setAndSave(dropdown.key, value))
    );
  }

  // Obsidian prints the value beside the slider (setDisplayFormat, public API since 1.13.0)
  drawSlider(row, slider) {
    this.describeSubRow(row, slider, sliderText(slider, slider.default));
    row.addSlider((control) => {
      roundSliderThumb(control.sliderEl);
      control
        .setLimits(slider.min, slider.max, slider.step)
        .setValue(this.plugin.settings[slider.key])
        .setDisplayFormat((value) => sliderText(slider, value))
        .setInstant(true)
        .onChange((value) => {
          this.plugin.settings[slider.key] = value;
          this.plugin.applyCss(); // the look follows the slider at once
          this.refreshPreview();
          this.refreshResetArrows();
          this.saveSliderSoon();
        });
    });
    // Beside a long name "6 letters" would break into two lines
    const valueEl = row.controlEl.querySelector(SLIDER_VALUE_SELECTOR);
    if (valueEl) valueEl.style.whiteSpace = "nowrap";
  }

  /* setInstant(true) fires onChange on every step of a drag. Writing
     data.json and rerunning the full apply() each time is wasted work, so
     they wait until the slider rests for SLIDER_SAVE_DELAY_MS. */
  saveSliderSoon() {
    window.clearTimeout(this.sliderSaveTimer);
    this.sliderSaveTimer = window.setTimeout(() => this.flushSliderSave(), SLIDER_SAVE_DELAY_MS);
  }

  // The waiting slider save, if any, done now
  flushSliderSave() {
    if (this.sliderSaveTimer === null) return;
    window.clearTimeout(this.sliderSaveTimer);
    this.sliderSaveTimer = null;
    this.plugin.save();
  }

  // Whether an entry (settingEntries) is off its default now, as a function; the default is read once
  isEntryChanged({ read }) {
    const standard = read(DEFAULTS);
    return () => !isSameValue(read(this.plugin.settings), standard);
  }

  /* A reset arrow, there only while isChanged() (2026-12-30). It is
     the first of the row's controls and hidden with `visibility`, which
     keeps its place, so nothing moves as it comes and goes; hidden like
     that, it takes no focus and no screen reader reads it. label: its
     tooltip, which names the setting. Returns the cleanup for the row's
     `render`. */
  addResetArrow(row, label, isChanged, reset) {
    let followSettings;
    row.addExtraButton((button) => {
      const { extraSettingsEl } = button.setIcon(RESET_ICON).setTooltip(label).onClick(reset);
      row.controlEl.prepend(extraSettingsEl);
      followSettings = () => {
        extraSettingsEl.style.visibility = isChanged() ? "" : "hidden";
      };
    });
    followSettings();
    this.resetArrows.add(followSettings);
    return () => this.resetArrows.delete(followSettings);
  }

  // A setting on the open page changed: the arrows follow
  refreshResetArrows() {
    for (const followSettings of this.resetArrows) followSettings();
  }

  // The arrow of a tweak with settings under it: it puts back everything in its box
  addBoxArrow(row, item) {
    const checks = itemEntries(item).map((entry) => this.isEntryChanged(entry));
    const isChanged = () => checks.some((isEntryOff) => isEntryOff());
    return this.addResetArrow(row, `Reset ${item.name} and its settings to their defaults`, isChanged, () => this.resetBox(item));
  }

  // Asked first when a list or several settings would go
  resetBox(item) {
    const { settings } = this.plugin;
    const changes = itemEntries(item)
      .map((entry) => changeOf(entry, settings, DEFAULTS))
      .filter((change) => change !== null);
    const resetAll = () => this.resetSettings([{ key: item.key, default: DEFAULTS[item.key] }, ...subSettings(item)]);
    const hasList = (item.lists ?? []).length > 0;
    if (!hasList && changes.length <= 1) {
      resetAll();
      return;
    }
    new ConfirmWindow(this.app, {
      title: `Reset ${item.name}?`,
      lines: ["These settings go back to their defaults."],
      changes,
      confirmText: "Reset",
      isWarning: true,
      onConfirm: resetAll,
    }).open();
  }

  // Put settings back to their defaults; each is { key, part, default }, as under a toggle in GROUPS
  async resetSettings(subs) {
    const { settings } = this.plugin;
    for (const sub of subs) {
      settings[sub.key] = sub.part === undefined ? freshDefault(sub.default) : settingWithColor(settings, sub, null);
    }
    await this.plugin.save();
    this.update();
    this.refreshPreview();
  }
}
// ---- end shared: settings-tab ----

// ---- shared: settings-values ----
/* The settings as values to check, compare and name (2026-12-30): for
   the reset arrows, and for the windows that say what a reset, an import or
   a restore will change.
   Defined outside this block: settingsFrom(raw), which makes valid settings
   of anything read from data.json, an export or a backup; and
   OTHER_SETTINGS, the settings that are not in GROUPS: key -> its entries
   (settingEntries), {} when there are none. */
const DISABLED_COMMANDS_KEY = "disabledCommands"; // the ids of the commands turned off (PluginCommands)
const CHANGE_LIST_MAX = 5; // entries of a list named in a change; the others are counted
const CHANGE_TEXT_MAX = 120; // characters of a value in a change

const isPlainObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

// Equal by content. A key that holds undefined counts as missing, as it is in data.json.
function isSameValue(first, second) {
  if (first === second) return true;
  if (Array.isArray(first) && Array.isArray(second)) {
    return first.length === second.length && first.every((entry, index) => isSameValue(entry, second[index]));
  }
  if (!isPlainObject(first) || !isPlainObject(second)) return false;
  const keys = new Set([...Object.keys(first), ...Object.keys(second)]);
  return [...keys].every((key) => isSameValue(first[key], second[key]));
}

// A copy of the settings as data.json would hold them, without the per-note flags, which name the owner's notes
function settingsCopy(settings) {
  const { [NOTE_STATE_KEY]: _, ...copied } = settings;
  return JSON.parse(JSON.stringify(copied));
}

/* A saved number as its slider could give it: out of range, the nearest
   limit; a fraction is rounded where the slider has only whole numbers */
function sliderValue({ min, max, step }, saved) {
  const inRange = Math.min(max, Math.max(min, saved));
  return Number.isInteger(min) && Number.isInteger(step) ? Math.round(inRange) : inRange;
}

/* A copy of raw saved data in which every setting of GROUPS has a value of
   the right type; one of the wrong type is left out, so its default takes
   its place. A slider's number is brought into its range (sliderValue). List
   entries and colors are checked by each plugin or where they are used. */
function withRightTypes(raw) {
  const data = isPlainObject(raw) ? structuredClone(raw) : {};
  const keepIf = (key, isRight) => {
    if (!isRight(data[key])) delete data[key];
  };
  const isOptionOf = (options) => (value) => Object.keys(options).includes(value);
  for (const item of ITEMS) {
    keepIf(item.key, item.type === "dropdown" ? isOptionOf(item.options) : (value) => typeof value === "boolean");
    for (const { key, options } of item.dropdowns ?? []) keepIf(key, isOptionOf(options));
    for (const slider of item.sliders ?? []) {
      keepIf(slider.key, Number.isFinite);
      if (slider.key in data) data[slider.key] = sliderValue(slider, data[slider.key]);
    }
    for (const { key } of item.lists ?? []) keepIf(key, Array.isArray);
    for (const { key, part } of item.colors ?? []) {
      keepIf(key, (value) => isPlainObject(value) || (part === undefined && typeof value === "string"));
    }
  }
  keepIf(DISABLED_COMMANDS_KEY, Array.isArray);
  if (DISABLED_COMMANDS_KEY in data) {
    const ids = data[DISABLED_COMMANDS_KEY].filter((id) => typeof id === "string");
    data[DISABLED_COMMANDS_KEY] = [...new Set(ids)];
  }
  return data;
}

const isKnownSetting = (key) => Object.hasOwn(DEFAULTS, key) || Object.hasOwn(OTHER_SETTINGS, key);

/* An entry stands for one setting in a comparison:
   - name: what the user knows it by;
   - read(settings): its value, made so that two values that mean the same
     are equal: a color on its default and one never chosen, for example;
   - textOf(value): the value in words; for an array, one entry of it. */

const switchText = (isOn) => (isOn ? "On" : "Off");

// A color's two modes and strength in words; null: there is none, the theme's own shows
function colorText(parts, presets = {}) {
  if (parts === null) return "the theme's own color";
  const nameOf = (color) => (Object.hasOwn(presets, color) ? presets[color].name : color);
  const { light, dark, strength } = parts;
  const colors = light === dark ? nameOf(light) : `${nameOf(light)} (light mode), ${nameOf(dark)} (dark mode)`;
  return strength === COLOR_FULL_STRENGTH ? colors : `${colors}, strength ${strength}%`;
}

function colorEntry(sub) {
  const { name, defaultColor, presets } = sub;
  return {
    name,
    read: (settings) => {
      const parts = colorParts(savedColor(settings, sub), presets) ?? colorParts(defaultColor, presets);
      return parts && { light: parts.light, dark: parts.dark, strength: parts.strength };
    },
    textOf: (parts) => colorText(parts, presets),
  };
}

// The entry of a setting under a toggle (see GROUPS)
function subEntry(sub) {
  const read = (settings) => settings[sub.key];
  if ("options" in sub) return { name: sub.name, read, textOf: (value) => sub.options[value] };
  if ("min" in sub) return { name: sub.name, read, textOf: (value) => sliderText(sub, value) };
  if ("clean" in sub) return { name: sub.name, read, textOf: sub.fullText ?? ((entry) => listTextOf(sub, entry)) };
  return colorEntry(sub);
}

// The entries of an item: its own toggle or dropdown, then the settings under it
function itemEntries(item) {
  const textOf = item.type === "dropdown" ? (value) => item.options[value] : switchText;
  const own = { name: item.name, read: (settings) => settings[item.key], textOf };
  const subs = subSettings(item).map((sub) => {
    const entry = subEntry(sub);
    return { ...entry, name: `${item.name}: ${entry.name}` };
  });
  return [own, ...subs];
}

function settingEntries(plugin) {
  const commandsEntry = {
    name: "Commands turned off",
    read: (settings) => [...(settings[DISABLED_COMMANDS_KEY] ?? [])].sort(),
    textOf: (id) => plugin.pluginCommands.nameOf(id),
  };
  return [...ITEMS.flatMap(itemEntries), ...Object.values(OTHER_SETTINGS).flat(), commandsEntry];
}

const shortened = (text) => (text.length > CHANGE_TEXT_MAX ? `${text.slice(0, CHANGE_TEXT_MAX)}...` : text);

/* A list in words, as it is on one side of a change: its entries the other
   side does not have, then how many are on both. When only the order
   differs, the entries as they stand. */
function changedListText(entries, otherEntries, textOf) {
  if (entries.length === 0) return "none";
  const isInBoth = (entry) => otherEntries.some((other) => isSameValue(other, entry));
  const own = entries.filter((entry) => !isInBoth(entry));
  const isReordered = own.length === 0 && entries.length === otherEntries.length;
  const named = isReordered ? entries : own;
  const texts = named.slice(0, CHANGE_LIST_MAX).map(textOf);
  if (named.length > CHANGE_LIST_MAX) texts.push(`${named.length - CHANGE_LIST_MAX} more`);
  if (named.length < entries.length) texts.push(`${entries.length - named.length} the same`);
  return texts.join(", ");
}

function changeOf({ name, read, textOf }, from, to) {
  const [before, after] = [read(from), read(to)];
  if (isSameValue(before, after)) return null;
  const isList = Array.isArray(before) && Array.isArray(after);
  const textOfSide = (value, other) => shortened(isList ? changedListText(value, other, textOf) : textOf(value));
  return { name, from: textOfSide(before, after), to: textOfSide(after, before) };
}

// What differs between two settings objects, in the order of the pages: [{ name, from, to }], all texts
function settingChanges(plugin, from, to) {
  const isUnknown = (key) => !isKnownSetting(key) && key !== NOTE_STATE_KEY;
  // Left by another version: they have no name, so their key stands for it
  const unknownKeys = [...new Set([...Object.keys(from), ...Object.keys(to)])].filter(isUnknown);
  const unknownEntries = unknownKeys.map((key) => ({
    name: key,
    read: (settings) => settings[key],
    textOf: (value) => JSON.stringify(value) ?? "not set",
  }));
  const entries = [...settingEntries(plugin), ...unknownEntries];
  return entries.map((entry) => changeOf(entry, from, to)).filter((change) => change !== null);
}
// ---- end shared: settings-values ----

// ---- shared: settings-backups ----
/* Earlier versions of the settings (2026-12-30), in the file
   settings-backups.json beside data.json:
     { format: 1, backups: [{ savedAt, reason, version, settings }] }
   newest first, at most BACKUPS_MAX. savedAt: ISO 8601, UTC; reason: a key
   of BACKUP_REASONS; version: the plugin's. They never hold the per-note
   flags (settingsCopy). Obsidian Sync does not copy the file (it is not one
   of the four of isPluginFile, see the header), so each device has its own. */
const BACKUPS_FILE = "settings-backups.json";
const BACKUPS_FORMAT = 1;
const BACKUPS_MAX = 10;
const BACKUP_REASONS = {
  daily: "Before the first change of that day",
  reset: "Before a reset of all settings",
  import: "Before an import",
  restore: "Before an earlier version was restored",
};
const EXPORT_FORMAT = 1;

// A date as YYYY-MM-DD, by the clock of this device
function localDay(date) {
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return parts.map((part) => String(part).padStart(2, "0")).join("-");
}

// The backups in the file's text; null when it is damaged or in a format this version does not know
function parseBackups(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return null;
  }
  const isBackup = (backup) =>
    isPlainObject(backup) &&
    isPlainObject(backup.settings) &&
    Object.hasOwn(BACKUP_REASONS, backup.reason) &&
    !Number.isNaN(Date.parse(backup.savedAt));
  const isKnown = isPlainObject(data) && data.format === BACKUPS_FORMAT && Array.isArray(data.backups);
  return isKnown && data.backups.every(isBackup) ? data.backups : null;
}

class SettingsBackups {
  constructor(plugin) {
    this.plugin = plugin;
    this.path = `${plugin.manifest.dir}/${BACKUPS_FILE}`;
    this.queue = Promise.resolve(); // the last job on the file; the next one waits for it
    this.lastSaved = settingsCopy(plugin.settings); // as in data.json, to know what a save changes
    this.daily = null; // { day, settings, isDone }: today's daily backup
  }

  // Run a job on the file after those already asked for, so two never read and write it at the same time
  inTurn(job) {
    const result = this.queue.then(job);
    this.queue = result.catch(() => {}); // whoever asked for the job handles its error
    return result;
  }

  list() {
    return this.inTurn(async () => (await this.read()).backups);
  }

  /* Back up settings, the current ones unless given. Resolves once they are
     in the file and verified; rejects when that failed. */
  add(reason, settings = this.plugin.settings) {
    const backup = {
      savedAt: new Date().toISOString(),
      reason,
      version: this.plugin.manifest.version,
      settings: settingsCopy(settings),
    };
    return this.inTurn(() => this.put(backup));
  }

  async put(backup) {
    const { backups, text } = await this.read();
    if (backups.length > 0 && isSameValue(backups[0].settings, backup.settings)) return;
    const dayOf = ({ savedAt }) => localDay(new Date(savedAt));
    const isSameDaily = (other) => other.reason === "daily" && dayOf(other) === dayOf(backup);
    if (backup.reason === "daily" && backups.some(isSameDaily)) return;
    await this.write([backup, ...backups].slice(0, BACKUPS_MAX), text);
  }

  // The backups, and the file's text (null: there is no file). A file that cannot be used is set aside first.
  async read() {
    let text;
    try {
      text = await this.plugin.app.vault.adapter.read(this.path);
    } catch (error) {
      // Only a missing file is an empty list: taking an unreadable one for it would overwrite its backups
      if (error.code === "ENOENT") return { backups: [], text: null };
      throw error;
    }
    const backups = parseBackups(text);
    if (backups !== null) return { backups, text };
    await this.setAside();
    return { backups: [], text: null };
  }

  async setAside() {
    const { adapter } = this.plugin.app.vault;
    const pathOf = (number) => this.path.replace(/\.json$/, `.damaged-${number}.json`);
    let number = 1;
    while (await adapter.exists(pathOf(number))) number += 1;
    await adapter.rename(this.path, pathOf(number));
    new Notice(
      `${this.plugin.manifest.name}: the file with the backups of the settings could not be read. It is kept as ${pathOf(number)}, and a new one is started.`
    );
  }

  // Write the file and read it back; when it does not hold what was written, its old text (oldText) goes back
  async write(backups, oldText) {
    const { adapter } = this.plugin.app.vault;
    const data = { format: BACKUPS_FORMAT, backups };
    try {
      await adapter.write(this.path, JSON.stringify(data, null, 2));
      const readBack = JSON.parse(await adapter.read(this.path));
      if (!isSameValue(readBack, data)) throw new Error("the file does not hold what was written");
    } catch (error) {
      await this.putBack(oldText);
      throw error;
    }
  }

  async putBack(oldText) {
    const { adapter } = this.plugin.app.vault;
    try {
      if (oldText !== null) await adapter.write(this.path, oldText);
      else if (await adapter.exists(this.path)) await adapter.remove(this.path);
    } catch (error) {
      console.error(`${this.plugin.manifest.name}: could not put the old backups back`, error);
    }
  }

  /* Called before every save. The first one of a day that changes a setting
     backs up the settings as they were before it. "The first" is remembered
     only while the plugin runs. When the backup fails, the next change of
     that day tries again, still with those settings. */
  followSave(settings) {
    const before = this.lastSaved;
    this.lastSaved = settingsCopy(settings);
    if (isSameValue(before, this.lastSaved)) return;
    const day = localDay(new Date());
    if (this.daily?.day !== day) this.daily = { day, settings: before, isDone: false };
    const { daily } = this;
    if (daily.isDone) return;
    daily.isDone = true;
    this.add("daily", daily.settings).catch((error) => {
      daily.isDone = false;
      console.error(`${this.plugin.manifest.name}: could not save the daily backup of the settings`, error);
    });
  }
}

// The text of an export file
function exportText({ manifest, settings }) {
  const data = {
    format: EXPORT_FORMAT,
    plugin: manifest.id,
    version: manifest.version,
    exportedAt: new Date().toISOString(),
    settings: settingsCopy(settings),
  };
  return `${JSON.stringify(data, null, 2)}\n`;
}

/* Read an export file for the plugin with this manifest: { settings,
   unknownCount }, valid settings and how many in the file this version does
   not know (left out); or { refusal }, why the file cannot be used. */
function readExport(text, { id, name }) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return { refusal: "This file is not JSON, so it holds no settings." };
  }
  if (!isPlainObject(data) || typeof data.plugin !== "string" || !Number.isInteger(data.format)) {
    return { refusal: "This file is not an export of a plugin's settings." };
  }
  if (data.plugin !== id) return { refusal: `This file has the settings of ${data.plugin}, not of ${name}.` };
  if (data.format > EXPORT_FORMAT) return { refusal: `This file was made by a newer version of ${name}. Update the plugin first.` };
  const raw = isPlainObject(data.settings) ? data.settings : {};
  const settings = settingsCopy(settingsFrom(raw));
  // After settingsFrom, which gives a setting saved under an older name its new one
  const unknownKeys = Object.keys(settings).filter((key) => !isKnownSetting(key));
  const usedKeys = Object.keys(raw).filter((key) => key !== NOTE_STATE_KEY && !unknownKeys.includes(key));
  if (usedKeys.length === 0) return { refusal: "This file has no settings in it." };
  for (const key of unknownKeys) delete settings[key];
  return { settings, unknownCount: unknownKeys.length };
}

/* Save a text where the user chooses, in the system's dialog (the one
   Obsidian opens for its PDF export: electron.remote, internal, 1.16.2
   app.js). A phone has none: there the file goes into the vault's top
   folder, under a free name. Returns the path, or null after a Cancel. */
async function saveTextFile(app, name, text) {
  const dialog = window.electron?.remote?.dialog;
  if (dialog?.showSaveDialog) {
    const { canceled, filePath } = await dialog.showSaveDialog({
      defaultPath: name,
      filters: [{ name: "JSON files", extensions: ["json"] }],
      properties: ["showOverwriteConfirmation"],
    });
    if (canceled || !filePath) return null;
    await require("fs").promises.writeFile(filePath, text, "utf8");
    return filePath;
  }
  const { adapter } = app.vault;
  let path = name;
  for (let number = 1; await adapter.exists(path); number += 1) path = name.replace(/\.json$/, ` ${number}.json`);
  await adapter.write(path, text);
  return path;
}
// ---- end shared: settings-backups ----

// ---- shared: plugin-commands ----
/* The plugin's commands, each of which can be turned off (2026-12-30). A command turned off is taken out of Obsidian, so it is not
   in the palette and its shortcut does nothing. Turned on, it is added under
   the same id, which is how Obsidian's hotkeys file knows it, so a shortcut
   set there works again; the plugin never touches that file. The commands
   turned off are the setting disabledCommands. An id in it that no command
   has stays there and does nothing. */
class PluginCommands {
  constructor(plugin) {
    this.plugin = plugin;
    this.commands = new Map(); // id -> { command, desc }, in the order they were added
    this.idsInObsidian = new Set(); // the ones turned on
  }

  // Use it instead of Plugin.addCommand. command: as for that one; desc: one line about it, for the settings
  add(desc, command) {
    this.commands.set(command.id, { command, desc });
    this.follow();
  }

  // Add and remove commands, so that Obsidian has those that are on
  follow() {
    const disabledIds = this.plugin.settings[DISABLED_COMMANDS_KEY];
    for (const [id, { command }] of this.commands) {
      const isOn = !disabledIds.includes(id);
      if (isOn === this.idsInObsidian.has(id)) continue;
      if (isOn) {
        this.plugin.addCommand({ ...command }); // a copy: Obsidian writes the full id and name into it
        this.idsInObsidian.add(id);
      } else {
        this.plugin.removeCommand(id);
        this.idsInObsidian.delete(id);
      }
    }
  }

  nameOf(id) {
    return this.commands.get(id)?.command.name ?? id;
  }

  /* The command's shortcut as Obsidian writes it (hotkeyManager is internal,
     1.16.2 app.js): "" without one, null when it cannot be read */
  shortcutOf(id) {
    try {
      return this.plugin.app.hotkeyManager.printHotkeyForCommand(`${this.plugin.manifest.id}:${id}`) ?? "";
    } catch (error) {
      return null;
    }
  }

  // Obsidian's Hotkeys settings, showing only this command (openTabById and setQuery are internal, 1.16.2 app.js)
  openHotkeys(id) {
    const fullName = `${this.plugin.manifest.name}: ${this.nameOf(id)}`;
    try {
      this.plugin.app.setting.openTabById("hotkeys").setQuery(fullName);
    } catch (error) {
      new Notice(`Open Settings > Hotkeys and search for "${fullName}".`);
    }
  }
}
// ---- end shared: plugin-commands ----

// ---- shared: settings-windows ----
/* The question asked before settings are replaced (2026-12-01 for the
   reset; 2026-12-30 with the list of changes). An Obsidian Modal, not
   window.confirm(), so it looks like the rest of the app. options:
   - title; lines: paragraphs above the list;
   - changes: from settingChanges, listed as "old value → new value";
   - confirmText, onConfirm: the button that does it; isWarning: it is red.
   Cancel, Esc and a click outside close it with no change. */
class ConfirmWindow extends Modal {
  constructor(app, options) {
    super(app);
    this.options = options;
  }

  onOpen() {
    const { title, lines, changes, confirmText, isWarning, onConfirm } = this.options;
    this.titleEl.setText(title);
    this.modalEl.addClass(SCROLLABLE_CONTENT_CLASS); // a long list scrolls, the buttons stay in view
    for (const line of lines) this.contentEl.createEl("p", { text: line });
    const group = new SettingGroup(this.contentEl).setHeading(changes.length === 1 ? "1 change" : `${changes.length} changes`);
    for (const { name, from, to } of changes) {
      group.addSetting((row) => {
        row.setName(name).setDesc(`${from} → ${to}`);
        row.descEl.style.overflowWrap = "anywhere"; // a path or an unknown value can be one long word
      });
    }
    const buttonsEl = this.modalEl.createDiv({ cls: "modal-button-container" }); // Obsidian's modal button row
    buttonsEl.createEl("button", { text: "Cancel" }).addEventListener("click", () => this.close());
    const confirmEl = buttonsEl.createEl("button", { text: confirmText, cls: isWarning ? WARNING_BUTTON_CLASS : ACCENT_BUTTON_CLASS });
    confirmEl.addEventListener("click", () => {
      this.close();
      onConfirm();
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

// The saved versions, newest first. onRestore(settings): one was chosen and its changes confirmed.
class RestoreWindow extends Modal {
  constructor(plugin, backups, onRestore) {
    super(plugin.app);
    this.plugin = plugin;
    this.backups = backups;
    this.onRestore = onRestore;
  }

  onOpen() {
    this.titleEl.setText(`Restore earlier ${this.plugin.manifest.name} settings`);
    this.modalEl.addClass(SCROLLABLE_CONTENT_CLASS);
    if (this.backups.length === 0) {
      this.contentEl.createEl("p", {
        text: "There is no earlier version yet. One is saved before the first change of a day, and before every reset, import and restore.",
      });
      return;
    }
    const group = new SettingGroup(this.contentEl);
    for (const backup of this.backups) group.addSetting((row) => this.drawBackup(row, backup));
  }

  drawBackup(row, { savedAt, reason, version, settings }) {
    const restored = settingsCopy(settingsFrom(settings));
    const changes = settingChanges(this.plugin, this.plugin.settings, restored);
    const when = new Date(savedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
    const difference =
      changes.length === 0 ? "Same as now" : `${changes.length} ${changes.length === 1 ? "setting differs" : "settings differ"} from now`;
    row.setName(when).setDesc(`${BACKUP_REASONS[reason]}. Version ${version}. ${difference}.`);
    row.addButton((button) =>
      button
        .setButtonText("Restore")
        .setTooltip(`Restore the settings of ${when}`)
        .setDisabled(changes.length === 0)
        .onClick(() => this.ask(when, changes, restored))
    );
  }

  ask(when, changes, restored) {
    new ConfirmWindow(this.app, {
      title: `Restore the settings of ${when}?`,
      lines: ["The current settings are backed up first, so you can come back to them the same way."],
      changes,
      confirmText: "Restore",
      onConfirm: () => {
        this.close();
        this.onRestore(restored);
      },
    }).open();
  }

  onClose() {
    this.contentEl.empty();
  }
}
// ---- end shared: settings-windows ----

// ---- shared: explorer-row ----
/* A row of the file explorer for the settings' examples (2026-12-30): the elements Obsidian makes, with its classes (1.16.2
   app.js), so the CSS of the theme and of the tweaks draws it as a real
   one. path: its data-path, by which CSS finds it; depth: how many
   folders it is in. */
function addExplorerRow(parentEl, path, name, { isFolder = false, depth = 0 } = {}) {
  const kind = isFolder ? "folder" : "file";
  const rowEl = parentEl
    .createDiv({ cls: `tree-item nav-${kind}` })
    .createDiv({ cls: `tree-item-self nav-${kind}-title`, attr: { "data-path": path } });
  rowEl.style.paddingInlineStart = `calc(var(--size-4-6) + ${depth} * var(--size-4-4))`;
  if (isFolder) setIcon(rowEl.createDiv({ cls: "tree-item-icon collapse-icon" }), "right-triangle");
  rowEl.createDiv({ cls: `tree-item-inner nav-${kind}-title-content`, text: name });
}
// ---- end shared: explorer-row ----

// ---- shared: sample-note ----
/* A note in Reading view, to be filled by fillSampleNote; returns its view
   element. A tab's element (.workspace-leaf) goes around it, since the side
   margins of a note are set only inside one; what makes that element fill a
   tab is taken back here. */
function createSampleNote(parentEl) {
  const leafEl = parentEl.createDiv({ cls: "workspace-leaf" });
  Object.assign(leafEl.style, { display: "block", height: "auto", overflow: "visible", backgroundColor: "transparent" });
  leafEl.style.setProperty("contain", "none", "important"); // app.css has contain: strict !important
  const viewEl = leafEl.createDiv({ cls: "markdown-preview-view markdown-rendered" });
  // The box has its own space around the note; the text a little smaller than in a note, so more of it fits
  Object.assign(viewEl.style, {
    height: "auto",
    paddingBlock: "0",
    scrollbarGutter: "auto",
    fontSize: "calc(var(--font-text-size) * 0.875)",
  });
  return viewEl;
}

/* Put rendered blocks into a sample note, each in a <div class="el-p">,
   "el-ul"..., as Reading view does: the space between two blocks depends on
   it. Before them, the empty element Reading view starts with, which
   takes the space above the first block away. */
function fillSampleNote(viewEl, blockEls) {
  const sectionEl = createDiv({ cls: "markdown-preview-section" });
  sectionEl.createDiv({ cls: "markdown-preview-pusher" });
  for (const blockEl of blockEls) sectionEl.createDiv({ cls: `el-${blockEl.tagName.toLowerCase()}` }).append(blockEl);
  viewEl.replaceChildren(sectionEl);
}
// ---- end shared: sample-note ----

// ---- shared: rendered-sample ----
/* A sample note's Markdown rendered by Obsidian (MarkdownRenderer, public
   API), so the post-processors run on it as on any note, other plugins'
   too. Returns its blocks, for fillSampleNote, and the component that holds
   what the renderer attached to them: unload it when they go. */
const SAMPLE_NOTE_PATH = "Example.md"; // a note in no folder

async function renderSampleBlocks(app, markdown) {
  const component = new Component();
  component.load();
  const renderedEl = createDiv();
  try {
    await MarkdownRenderer.render(app, markdown, renderedEl, SAMPLE_NOTE_PATH, component);
  } catch (error) {
    component.unload();
    throw error;
  }
  return { blockEls: [...renderedEl.children], component };
}
// ---- end shared: rendered-sample ----

// ---- shared: preview-dialog ----
/* The windows that pick a color (2026-12-30), laid out so the effect
   of a choice shows before it is saved: on the left a "Live preview" in an
   outlined box, on the right the settings, in boxes under short headings,
   and the buttons at the bottom. The preview is always whole: in a low
   window it gets smaller, and only the settings scroll (fitPreviewDialog).
   In a narrow window or on a phone the columns do not fit side by
   side and wrap, the preview first.

   ColorWindow is the whole window for one color, addColorButton a button
   that opens it, ColorSettings the rows inside it, for a window that asks
   for more than a color. */
const PREVIEW_DIALOG_WIDTH = "720px"; // Obsidian's --dialog-max-width still keeps it inside the window
const PREVIEW_DIALOG_COLUMN_WIDTH = "260px"; // columns that would get narrower wrap
const PREVIEW_ZOOM_STEP = 0.05; // the preview is tried smaller by this much until it fits
const PREVIEW_ZOOM_MIN = 0.5; // smaller cannot be read: from here on the window scrolls
const ACCENT_BUTTON_CLASS = "mod-cta"; // Obsidian's accent button (1.15.1 app.css)
const LEFT_BUTTON_CLASS = "mod-secondary"; // at the other end of the button row (1.16.2 app.css)
const SCROLLABLE_CONTENT_CLASS = "mod-scrollable-content"; // a tall preview scrolls, the buttons stay in view (1.16.2 app.css)
const COLOR_START = "#d8cc96"; // where the color settings start when there is neither a value nor a default
const COLOR_TEXT_WIDTH = "8em"; // the text field of a color: "#rrggbb" and a little more
const CUSTOM_COLOR_ID = "custom..."; // the choice beside the presets; no CSS color or preset is called so
const INVALID_COLOR_TEXT = "Not a CSS color. Examples: #d8cc96, teal, rgb(200, 120, 120)";

// Lay out a modal; returns the two elements to fill: the preview and the settings (a SettingGroup per box)
function layOutPreviewDialog(modal) {
  modal.modalEl.addClass(SCROLLABLE_CONTENT_CLASS);
  modal.modalEl.style.width = PREVIEW_DIALOG_WIDTH;
  const columnsEl = modal.contentEl.createDiv();
  Object.assign(columnsEl.style, { display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "var(--size-4-4)" });
  const addColumn = () => {
    const columnEl = columnsEl.createDiv();
    Object.assign(columnEl.style, { flex: `1 1 ${PREVIEW_DIALOG_COLUMN_WIDTH}`, minWidth: "0" });
    return columnEl;
  };
  const previewColumnEl = addColumn();
  const previewBoxEl = new SettingGroup(previewColumnEl).setHeading("Live preview").listEl;
  outlinePreviewBox(previewBoxEl);
  const previewEl = previewBoxEl.createDiv();
  previewEl.style.padding = "var(--size-4-4)";
  const settingsEl = addColumn();
  // In a microtask: by then the window is on the page and filled
  Promise.resolve().then(() => fitPreviewDialog(modal, { columnsEl, previewColumnEl, previewEl, settingsEl }));
  return { previewEl, settingsEl };
}

/* Keep the whole preview in view (2026-12-30): with the columns side
   by side and more in them than the window has room for, the preview is
   drawn smaller and the settings scroll in their own column. Follows the
   size of the window, of the preview and of the settings until the window
   closes. */
function fitPreviewDialog({ containerEl, contentEl }, { columnsEl, previewColumnEl, previewEl, settingsEl }) {
  if (!contentEl.isConnected) return; // closed at once
  const fit = () => {
    const { scrollTop } = settingsEl; // lost while the column is not limited
    previewEl.style.zoom = "";
    Object.assign(settingsEl.style, { maxHeight: "", overflowY: "", paddingInlineEnd: "" });
    const isSideBySide = settingsEl.getBoundingClientRect().top < previewColumnEl.getBoundingClientRect().bottom;
    const { paddingTop, paddingBottom } = contentEl.win.getComputedStyle(contentEl);
    const room = Math.floor(contentEl.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom));
    if (!isSideBySide || columnsEl.offsetHeight <= room) return;
    if (settingsEl.offsetHeight > room) {
      Object.assign(settingsEl.style, { maxHeight: `${room}px`, overflowY: "auto", paddingInlineEnd: "var(--size-4-2)" });
      settingsEl.scrollTop = scrollTop;
    }
    let zoom = 1;
    while (previewColumnEl.offsetHeight > room && zoom > PREVIEW_ZOOM_MIN) {
      zoom -= PREVIEW_ZOOM_STEP;
      previewEl.style.zoom = String(zoom);
    }
  };
  const observer = new contentEl.win.ResizeObserver(() => {
    if (contentEl.isConnected) fit();
    else observer.disconnect();
  });
  // containerEl covers the whole window, so it follows its size
  for (const el of [containerEl, previewEl, settingsEl]) observer.observe(el);
  fit(); // a covered window gets no call from the observer
}

/* Two elements to draw in, { light, dark }, each in a box that looks like
   Obsidian in that mode, whichever it is in now. The theme sets its variables on <body> and .theme-light or
   .theme-dark, and most of them are worked out on <body>, so a <div> with
   the class would keep the other mode's text and background. Each box is
   therefore a <body> element of its own, which every such rule matches;
   document.body stays the page's. Its inline style has the user's accent
   color and font size. */
function addModeBoxes(previewEl) {
  const pageBodyEl = previewEl.doc.body;
  Object.assign(previewEl.style, { display: "grid", gap: "var(--size-4-2)" });
  const addBox = (mode, name) => {
    previewEl.createDiv({ cls: "setting-item-description", text: name });
    const boxEl = previewEl.createEl("body");
    boxEl.className = pageBodyEl.className;
    boxEl.classList.remove("theme-light", "theme-dark");
    boxEl.classList.add(`theme-${mode}`);
    boxEl.style.cssText = pageBodyEl.style.cssText;
    // What app.css gives the page's body as the root of the window
    Object.assign(boxEl.style, {
      position: "relative",
      contain: "none",
      width: "auto",
      height: "auto",
      minWidth: "0",
      overflow: "hidden",
      padding: "var(--size-4-3)",
      border: "1px solid var(--background-modifier-border)",
      borderRadius: "var(--radius-m)",
    });
    return boxEl.createDiv(); // a plain element to draw in, without what themes give <body>
  };
  return { light: addBox("light", "Light mode"), dark: addBox("dark", "Dark mode") };
}

/* The rows that choose a color value: the color, or one for light and one
   for dark mode, and its strength. options:
   - value: the saved color value; null or an invalid one: the default;
   - defaultColor: the color value used without one; with it, a button on
     the heading goes back to the default. Left out: there is no default;
   - presets: id -> { name, css }, offered in a dropdown;
   - hasStrength: false leaves the strength row out (a saved one is kept);
   - modeBoxes: from addModeBoxes, where each mode's colors are read;
   - onChange(css): called with the CSS color after every change;
   - onValidity(isValid), optional: called when a text becomes no color, or
     a color again.
   css and value give the choice at any time; value is null on the default. */
class ColorSettings {
  constructor(parentEl, { value, defaultColor, presets = {}, hasStrength = true, modeBoxes, onChange, onValidity }) {
    this.presets = presets;
    this.modeBoxes = modeBoxes;
    this.onChange = onChange;
    this.onValidity = onValidity;
    this.defaultParts = colorParts(defaultColor, presets); // null: there is no default
    this.draft = colorParts(value, presets) ?? this.startParts();
    this.isSplit = this.draft.light !== this.draft.dark; // one color per mode
    this.invalidFields = new Set(); // the fields whose text is no color
    const group = new SettingGroup(parentEl).setHeading("Color");
    this.rowsEl = group.listEl;
    this.addRows(group, hasStrength);
    this.showDraft();
  }

  startParts() {
    return { ...(this.defaultParts ?? colorParts(COLOR_START)) };
  }

  get css() {
    return colorCss(this.draft, this.presets);
  }

  get isDefault() {
    return this.defaultParts !== null && colorCss(this.defaultParts, this.presets) === this.css;
  }

  get value() {
    return this.isDefault ? null : shortColorValue(this.draft);
  }

  get isValid() {
    return this.invalidFields.size === 0;
  }

  addRows(group, hasStrength) {
    if (this.defaultParts !== null) {
      group.addExtraButton((button) => {
        this.defaultButton = button;
        button.setIcon(RESET_ICON).setTooltip("Back to the default color").onClick(() => this.backToDefault());
      });
    }
    this.fields = [
      this.addField(group, "base", "Color"),
      this.addField(group, "light", "Light"),
      this.addField(group, "dark", "Dark"),
    ];
    group.addSetting((row) =>
      row.setName("Separate light and dark colors").addToggle((toggle) => {
        this.splitToggle = toggle;
        toggle.setValue(this.isSplit).onChange((isSplit) => this.setSplit(isSplit));
      })
    );
    if (!hasStrength) return;
    group.addSetting((row) =>
      row.setName("Strength").addSlider((slider) => {
        this.strengthSlider = slider;
        slider
          .setLimits(0, COLOR_FULL_STRENGTH, 1)
          .setValue(this.draft.strength)
          .setDisplayFormat((percent) => sliderText({ unit: "%" }, percent))
          .setInstant(true)
          .onChange((percent) => {
            if (percent === this.draft.strength) return;
            this.draft.strength = percent;
            this.changed();
          });
        roundSliderThumb(slider.sliderEl);
      })
    );
  }

  // One color of the draft (part: base, light or dark): the presets, a text field for any CSS color, a picker
  addField(group, part, name) {
    const field = { part };
    group.addSetting((row) => {
      field.row = row.setName(name);
      if (Object.keys(this.presets).length > 0) {
        const names = Object.entries(this.presets).map(([id, preset]) => [id, preset.name]);
        row.addDropdown((dropdown) => {
          field.presetEl = dropdown.selectEl;
          dropdown
            .addOptions({ ...Object.fromEntries(names), [CUSTOM_COLOR_ID]: "Custom" })
            // Custom starts from the preset's color, which the picker shows
            .onChange((id) => this.setColor(field, id === CUSTOM_COLOR_ID ? field.pickerEl.value : id));
        });
      }
      row.addText((text) => {
        field.textEl = text.inputEl;
        text.inputEl.style.width = COLOR_TEXT_WIDTH;
        text.inputEl.setAttribute("aria-label", `${name}: CSS color`);
        text.onChange((color) => this.setColor(field, color));
      });
      addLiveColorPicker(row, COLOR_START, (color) => this.setColor(field, color));
      field.pickerEl = row.controlEl.querySelector('input[type="color"]');
    });
    return field;
  }

  setColor(field, color) {
    const isValid = colorParts(color, this.presets) !== null;
    this.markField(field, isValid);
    if (!isValid) return;
    this.draft[field.part] = color.trim();
    if (field.part === "base") this.useBaseInBothModes();
    this.changed();
  }

  markField(field, isValid) {
    field.row.setErrorMessage(isValid ? null : INVALID_COLOR_TEXT);
    if (isValid) this.invalidFields.delete(field);
    else this.invalidFields.add(field);
    this.onValidity?.(this.isValid);
  }

  // Put the cursor in the first field whose text is no color
  focusInvalid() {
    const [field] = this.invalidFields;
    field?.textEl.focus();
  }

  useBaseInBothModes() {
    this.draft.light = this.draft.base;
    this.draft.dark = this.draft.base;
  }

  setSplit(isSplit) {
    if (isSplit === this.isSplit) return;
    this.isSplit = isSplit;
    this.useBaseInBothModes();
    this.redraw();
  }

  backToDefault() {
    this.draft = this.startParts();
    this.isSplit = this.draft.light !== this.draft.dark;
    this.redraw();
  }

  // Other rows show now: an error in a hidden one would block Save
  redraw() {
    for (const field of this.fields) this.markField(field, true);
    this.changed();
  }

  changed() {
    this.showDraft();
    this.onChange(this.css);
  }

  /* Only the rows in use are in the box, at its top: a hidden first row would
     leave the divider of the next one at the edge */
  placeFields() {
    const isUsed = ({ part }) => (part === "base") !== this.isSplit;
    const isInBox = ({ row }) => row.settingEl.parentElement === this.rowsEl;
    if (this.fields.every((field) => isInBox(field) === isUsed(field))) return; // moving a row would take its focus
    for (const { row } of this.fields) row.settingEl.remove();
    this.rowsEl.prepend(...this.fields.filter(isUsed).map(({ row }) => row.settingEl));
  }

  // Bring the rows in line with the draft; a field being typed in, or with an invalid text, keeps its text
  showDraft() {
    this.placeFields();
    for (const field of this.fields) {
      const { part, presetEl, textEl, pickerEl } = field;
      const color = this.draft[part];
      const isPreset = Object.hasOwn(this.presets, color);
      if (presetEl) presetEl.value = isPreset ? color : CUSTOM_COLOR_ID;
      textEl.toggle(!isPreset);
      if (!textEl.isActiveElement() && !this.invalidFields.has(field)) textEl.value = color;
      const resolved = resolveCssColor(this.modeBoxes[part] ?? this.rowsEl, colorCss(color, this.presets));
      if (resolved) pickerEl.value = resolved.hex;
    }
    // Hidden with `visibility`, which keeps its place and takes it out of Tab's way
    if (this.defaultButton) this.defaultButton.extraSettingsEl.style.visibility = this.isDefault ? "hidden" : "";
    // setValue calls onChange, which returns at once for the value it already has
    this.splitToggle.setValue(this.isSplit);
    this.strengthSlider?.setValue(this.draft.strength);
  }
}

/* The window for one color. Nothing reaches the plugin before Save; Cancel,
   Esc and a click outside only close it. options: those of ColorSettings
   (value, defaultColor, presets, hasStrength) and
   - title: the window's title;
   - drawPreview(boxEl): draws the sample in one of the two mode boxes and
     returns { show, release }. show(css) shows the sample in a CSS color, at
     the start and on every change; a canvas gets its numbers from
     resolveCssColor(boxEl, css). release, optional, frees what the sample
     holds outside its elements. The sample's CSS must reach only the sample;
   - onSave(value): the color value to save, null for the default;
   - removeText, onRemove: a red button that removes the thing itself. */
class ColorWindow extends Modal {
  constructor(app, options) {
    super(app);
    this.options = options;
    this.samples = []; // what drawPreview returned, one per mode
  }

  onOpen() {
    const { title, drawPreview, onSave, removeText, onRemove, ...colorOptions } = this.options;
    this.titleEl.setText(title);
    const { previewEl, settingsEl } = layOutPreviewDialog(this);
    const modeBoxes = addModeBoxes(previewEl);
    this.samples = [modeBoxes.light, modeBoxes.dark].map((boxEl) => drawPreview(boxEl));
    const show = (css) => {
      for (const sample of this.samples) sample.show(css);
    };
    const settings = new ColorSettings(settingsEl, {
      ...colorOptions,
      modeBoxes,
      onChange: show,
      onValidity: (isValid) => blockSave(!isValid),
    });
    show(settings.css);

    const remove = () => {
      this.close();
      onRemove();
    };
    const save = () => {
      if (!settings.isValid) return settings.focusInvalid(); // the field says why
      this.close();
      onSave(settings.value);
    };
    const { blockSave } = addDialogButtons(this, { removeText, onRemove: onRemove ? remove : null, onSave: save });
  }

  onClose() {
    for (const sample of this.samples) sample.release?.();
    this.samples = [];
    this.contentEl.empty();
  }
}

/* A swatch on a settings row that opens the window. options: ColorWindow's;
   onSave is called after the swatch has taken the new color. */
function addColorButton(row, app, options) {
  const { title, defaultColor, presets } = options;
  let { value } = options;
  const buttonEl = row.controlEl.createEl("button", { attr: { "aria-label": title } });
  Object.assign(buttonEl.style, {
    flex: "none",
    width: "var(--size-4-8)",
    height: "var(--size-4-6)",
    padding: "0",
    border: "1px solid var(--background-modifier-border-hover)",
  });
  // Not boxShadow: Obsidian draws the ring of a focused button with it (1.16.2 app.css)
  for (const name of ["--input-shadow", "--input-shadow-hover"]) buttonEl.style.setProperty(name, "none");
  const paint = () => {
    buttonEl.style.background = colorCss(value, presets) ?? colorCss(defaultColor, presets) ?? "transparent";
  };
  paint();
  const onSave = (picked) => {
    value = picked;
    paint();
    options.onSave(picked);
  };
  buttonEl.addEventListener("click", () => new ColorWindow(app, { ...options, value, onSave }).open());
}

/* The button row: Cancel and Save, and on the left Remove, when there is
   something to remove. blockSave(isBlocked) dims Save; it still takes a
   press, so onSave can point to what is wrong. */
function addDialogButtons(modal, { removeText, onRemove, onSave }) {
  const buttonsEl = modal.modalEl.createDiv({ cls: "modal-button-container" }); // Obsidian's modal button row
  const addButton = (text, cls, onClick) => {
    const buttonEl = buttonsEl.createEl("button", { text, cls });
    buttonEl.addEventListener("click", onClick);
    return buttonEl;
  };
  if (onRemove) addButton(removeText, `${WARNING_BUTTON_CLASS} ${LEFT_BUTTON_CLASS}`, onRemove);
  addButton("Cancel", "mod-cancel", () => modal.close());
  const saveEl = addButton("Save", ACCENT_BUTTON_CLASS, onSave);
  return { blockSave: (isBlocked) => saveEl.setAttribute("aria-disabled", String(isBlocked)) };
}
// ---- end shared: preview-dialog ----

/* ---- Hyphenation: patterns and Liang's algorithm (see the header) ---- */

/* Generated from the TeX pattern files (texlive hyph-utf8 hyph-ro.tex and
   hyphen/hyphen.tex); one pattern per space, digits = break values. */
const HYPH_RO = ".a3ic .a4n3is .a2z .cre1 .de2aj .de2z1 .g4 .i2a .i2e .i3s .i4u3 .i3v .i4m .n2 .ni2 .p4 .pre3s .s4 .u4i .u5ni .z2 2a1 2aca achi5 a3e afo3 a3i2a a3i2e a3il ai3s2 a3iu alie6 2alt a2m2 a2n 2an. a5n2e ani2e ani3s4 an4s 2anu3 an2z ao2g ati4a 2atr a5t4u 2asa 2a3u a3ua a3ud a3ug a3ul a3un a3ur a3u2s a3ute a3uz a3i argi5 a3s a4s3t a2ti. ati4e a3v a2zi 1b 2b. ba2s banu5 2bc 2bd bi2a. bi2at bi2e 3bii b2l 3b4lim b4lu bo1 bo3ric 2bs 2bt bsi4ne. bu3 1c 4c. ca3ut ca2c catu5 2cc ce2a ce2s 2chi. 2ci. ci3ale ci2o cis2 ci3sp ciza2 c4l 2cm 2c5n copia2ta co2s 2cs 2ct cu3im 3cul cu2s 2cv 1d 4d. da4m da2s 2dc de4sc dez3in di2an dia2ta 2dj 2dm 2d1n do4il 3du e1ac e1aj e1al e1a2s e1at e1av ebu5i 2ec eci2a ecla2re edi4ulu e3e ee2a 1efa e1h e3i2a e3i2e e3ii e3il e3im e3in e3i2o e3i3s2 e3it e3i4u e1i 2el e2m emon5 2en e5ne e1o1 e3on e1r 2era 2erc 2e2s es3co es5ti e3si etan4s e3u eu5s 1evit e2x 2ez eza5 ezi3a e2z1o 1f4 2f. 3fa 3fas 2fi. fi3e 3fo 2ft f5tu 1g2 2g. ga3s 2ghi. 2gi. g4l 2g3m 2g3n go5n 3gu3 2g3v 2h. 2hi. hi2a hi3c hi4u 2h1n 2i2 4i. 3i2ac ia3g4 i2ai i2a2s i3ca i2ed i3ia i3ie i3ii i3il i3in i3ir i3it iitu2ra i2i 4ila i3le i3lo imateri6 i2n i4n1ed in2ga insi4i 3inv i3od i3oni io2s ipa5 i3s is3f 4isp is3t i5ti isi2a i3si2o i3ua i3ul i3um i3und i3unu i3us i3ut iz3v i3d i3e ina3 in5s i3ri ir5s i3t i4si i5sii i3z 1j 2j. 2jd 2ji. ji2s 2jl j4u ju3t 1k 1l 4l. larasi2 la2ti latu5 2lb 2lc 2ld le2a 2lf 2lg 4li. li3a li3e li3o 2lm 2l5n 2lp 2l3s 2lt 3lu 2lv 1m 2m. 3ma 2mb mblin3 3me me2z 2mf 3mi 4mi. mi2s 2m1n 3mo mon4 2mp 2m3s2 2mt 3mu mu2s 2mv 4n. 3na 4n1ad na3in 2nc n2cis n2ciz 2nd 3ne ne1ab ne1an ne1ap 4nef 4n1eg ne3s2 4nevi 4n1ex 2ng ng3at 3ni 4ni. ni3ez n3j n1n 3no no4s n1r 2n3s2 ns3f n4si ns3po 2nt n5ti n5t4u 5nu nu3a nu5m nu3s2 2nz o1ag o2al o2bi. 2oca ocu5i 2od odi2a o3e o3i2 oiecti2 oi3s2p omedi2e. om4n 2on o1o opi3e opla2 oplagi2 o1ra or2c o1re o1ri o2ric o1ro or2te. o1ru os5ti o3si otasi4 o5ti ot3od o3u 1p2 2p. 3pa par3s 2p3c pecsi2 pe2s 2pi. pi2e pi3e. pi3ez pi3o pi2s pi2z p4l po4s 2p3s 2p3t p4si. pu3b4 puri2e pu4s 4r. 2rb 2rc 2rd r2e re2bi recizi2 re3s2cr re4si 2rf 2rg 2r1h 4ri. ri3a ri4ali ri3es ri3ez ri5mi 2ri3un ri3v 2rk 2rl 2rm 2r1n rna2s rografi6 2rp 2r1r 2r3s2 r3sp r3st 2rt rtua2le ru3il ru3sp 2rv 2rz 2s 4s. 5sa2 sa4m sa4s 2sc 4sc. 3s2co 3se se2a se4e. se4s2 se3sp 4s2f 5sfi 3si si3p 3s4l 4sm 4s5n 3so so3ric 2s2p 2st sto3 5su3 su2s 4si. 5sii 5sil 3sin snu5 s2ti 4sti. 4s3tr 1t2 4t. ta3ut 2t3c 2t3d te2a te5ni teri6ala te3s2p 2t3f 4ti. ti3a ti3e 3tii. 3til 3tin ti2s t4l 2t3m 3tol 3tor to2to 3tru. 3trul 3truo 4t3s2 2t3t tu3a tu3im 4t3un tu4s 4t3z 3sia si3a. 3sie si2s 3siu su5i 2u1 6u. u2a. u2ad u3au ua3 uas2 u2bia u2b3l u2b1o ub3s2 u3e 4ugu u3i2a u3i2e u3in u3ir u3i2s u3it u3iz u2l u3la u3le u3lii u3li u3lo umi5r ur2z u3s us2pr u4st u2to 3utor u3ui u3um 1v 2v. ve5ni ve2s ve2z 2vi. vi2s 2v1n vorbito2 3vr 1x 2x. 3xa 3xe xe2z 3xi 3xo 3xu 1z 2z. za2s 2zb 2z2g 2zi. zi2an zi2ar 3zii 3zil z4m 2z1n 3z2ol 3zon zu2s 2z2v z3va";
const HYPH_EN = ".ach4 .ad4der .af1t .al3t .am5at .an5c .ang4 .ani5m .ant4 .an3te .anti5s .ar5s .ar4tie .ar4ty .as3c .as1p .as1s .aster5 .atom5 .au1d .av4i .awn4 .ba4g .ba5na .bas4e .ber4 .be5ra .be3sm .be5sto .bri2 .but4ti .cam4pe .can5c .capa5b .car5ol .ca4t .ce4la .ch4 .chill5i .ci2 .cit5r .co3e .co4r .cor5ner .de4moi .de3o .de3ra .de3ri .des4c .dictio5 .do4t .du4c .dumb5 .earth5 .eas3i .eb4 .eer4 .eg2 .el5d .el3em .enam3 .en3g .en3s .eq5ui5t .er4ri .es3 .eu3 .eye5 .fes3 .for5mer .ga2 .ge2 .gen3t4 .ge5og .gi5a .gi4b .go4r .hand5i .han5k .he2 .hero5i .hes3 .het3 .hi3b .hi3er .hon5ey .hon3o .hov5 .id4l .idol3 .im3m .im5pin .in1 .in3ci .ine2 .in2k .in3s .ir5r .is4i .ju3r .la4cy .la4m .lat5er .lath5 .le2 .leg5e .len4 .lep5 .lev1 .li4g .lig5a .li2n .li3o .li4t .mag5a5 .mal5o .man5a .mar5ti .me2 .mer3c .me5ter .mis1 .mist5i .mon3e .mo3ro .mu5ta .muta5b .ni4c .od2 .odd5 .of5te .or5ato .or3c .or1d .or3t .os3 .os4tl .oth3 .out3 .ped5al .pe5te .pe5tit .pi4e .pio5n .pi2t .pre3m .ra4c .ran4t .ratio5na .ree2 .re5mit .res2 .re5stat .ri4g .rit5u .ro4q .ros5t .row5d .ru4d .sci3e .self5 .sell5 .se2n .se5rie .sh2 .si2 .sing4 .st4 .sta5bl .sy2 .ta4 .te4 .ten5an .th2 .ti2 .til4 .tim5o5 .ting4 .tin5k .ton4a .to4p .top5i .tou5s .trib5ut .un1a .un3ce .under5 .un1e .un5k .un5o .un3u .up3 .ure3 .us5a .ven4de .ve5ra .wil5i .ye4 4ab. a5bal a5ban abe2 ab5erd abi5a ab5it5ab ab5lat ab5o5liz 4abr ab5rog ab3ul a4car ac5ard ac5aro a5ceou ac1er a5chet 4a2ci a3cie ac1in a3cio ac5rob act5if ac3ul ac4um a2d ad4din ad5er. 2adi a3dia ad3ica adi4er a3dio a3dit a5diu ad4le ad3ow ad5ran ad4su 4adu a3duc ad5um ae4r aeri4e a2f aff4 a4gab aga4n ag5ell age4o 4ageu ag1i 4ag4l ag1n a2go 3agog ag3oni a5guer ag5ul a4gy a3ha a3he ah4l a3ho ai2 a5ia a3ic. ai5ly a4i4n ain5in ain5o ait5en a1j ak1en al5ab al3ad a4lar 4aldi 2ale al3end a4lenti a5le5o al1i al4ia. ali4e al5lev 4allic 4alm a5log. a4ly. 4alys 5a5lyst 5alyt 3alyz 4ama am5ab am3ag ama5ra am5asc a4matis a4m5ato am5era am3ic am5if am5ily am1in ami4no a2mo a5mon amor5i amp5en a2n an3age 3analy a3nar an3arc anar4i a3nati 4and ande4s an3dis an1dl an4dow a5nee a3nen an5est. a3neu 2ang ang5ie an1gl a4n1ic a3nies an3i3f an4ime a5nimi a5nine an3io a3nip an3ish an3it a3niu an4kli 5anniz ano4 an5ot anoth5 an2sa an4sco an4sn an2sp ans3po an4st an4sur antal4 an4tie 4anto an2tr an4tw an3ua an3ul a5nur 4ao apar4 ap5at ap5ero a3pher 4aphi a4pilla ap5illar ap3in ap3ita a3pitu a2pl apoc5 ap5ola apor5i apos3t aps5es a3pu aque5 2a2r ar3act a5rade ar5adis ar3al a5ramete aran4g ara3p ar4at a5ratio ar5ativ a5rau ar5av4 araw4 arbal4 ar4chan ar5dine ar4dr ar5eas a3ree ar3ent a5ress ar4fi ar4fl ar1i ar5ial ar3ian a3riet ar4im ar5inat ar3io ar2iz ar2mi ar5o5d a5roni a3roo ar2p ar3q arre4 ar4sa ar2sh 4as. as4ab as3ant ashi4 a5sia. a3sib a3sic 5a5si4t ask3i as4l a4soc as5ph as4sh as3ten as1tr asur5a a2ta at3abl at5ac at3alo at5ap ate5c at5ech at3ego at3en. at3era ater5n a5terna at3est at5ev 4ath ath5em a5then at4ho ath5om 4ati. a5tia at5i5b at1ic at3if ation5ar at3itu a4tog a2tom at5omiz a4top a4tos a1tr at5rop at4sk at4tag at5te at4th a2tu at5ua at5ue at3ul at3ura a2ty au4b augh3 au3gu au4l2 aun5d au3r au5sib aut5en au1th a2va av3ag a5van ave4no av3era av5ern av5ery av1i avi4er av3ig av5oc a1vor 3away aw3i aw4ly aws4 ax4ic ax4id ay5al aye4 ays4 azi4er azz5i 5ba. bad5ger ba4ge bal1a ban5dag ban4e ban3i barbi5 bari4a bas4si 1bat ba4z 2b1b b2be b3ber bbi4na 4b1d 4be. beak4 beat3 4be2d be3da be3de be3di be3gi be5gu 1bel be1li be3lo 4be5m be5nig be5nu 4bes4 be3sp be5str 3bet bet5iz be5tr be3tw be3w be5yo 2bf 4b3h bi2b bi4d 3bie bi5en bi4er 2b3if 1bil bi3liz bina5r4 bin4d bi5net bi3ogr bi5ou bi2t 3bi3tio bi3tr 3bit5ua b5itz b1j bk4 b2l2 blath5 b4le. blen4 5blesp b3lis b4lo blun4t 4b1m 4b3n bne5g 3bod bod3i bo4e bol3ic bom4bi bon4a bon5at 3boo 5bor. 4b1ora bor5d 5bore 5bori 5bos4 b5ota both5 bo4to bound3 4bp 4brit broth3 2b5s2 bsor4 2bt bt4l b4to b3tr buf4fer bu4ga bu3li bumi4 bu4n bunt4i bu3re bus5ie buss4e 5bust 4buta 3butio b5uto b1v 4b5w 5by. bys4 1ca cab3in ca1bl cach4 ca5den 4cag4 2c5ah ca3lat cal4la call5in 4calo can5d can4e can4ic can5is can3iz can4ty cany4 ca5per car5om cast5er cas5tig 4casy ca4th 4cativ cav5al c3c ccha5 cci4a ccompa5 ccon4 ccou3t 2ce. 4ced. 4ceden 3cei 5cel. 3cell 1cen 3cenc 2cen4e 4ceni 3cent 3cep ce5ram 4cesa 3cessi ces5si5b ces5t cet4 c5e4ta cew4 2ch 4ch. 4ch3ab 5chanic ch5a5nis che2 cheap3 4ched che5lo 3chemi ch5ene ch3er. ch3ers 4ch1in 5chine. ch5iness 5chini 5chio 3chit chi2z 3cho2 ch4ti 1ci 3cia ci2a5b cia5r ci5c 4cier 5cific. 4cii ci4la 3cili 2cim 2cin c4ina 3cinat cin3em c1ing c5ing. 5cino cion4 4cipe ci3ph 4cipic 4cista 4cisti 2c1it cit3iz 5ciz ck1 ck3i 1c4l4 4clar c5laratio 5clare cle4m 4clic clim4 cly4 c5n 1co co5ag coe2 2cog co4gr coi4 co3inc col5i 5colo col3or com5er con4a c4one con3g con5t co3pa cop3ic co4pl 4corb coro3n cos4e cov1 cove4 cow5a coz5e co5zi c1q cras5t 5crat. 5cratic cre3at 5cred 4c3reta cre4v cri2 cri5f c4rin cris4 5criti cro4pl crop5o cros4e cru4d 4c3s2 2c1t cta4b ct5ang c5tant c2te c3ter c4ticu ctim3i ctu4r c4tw cud5 c4uf c4ui cu5ity 5culi cul4tis 3cultu cu2ma c3ume cu4mi 3cun cu3pi cu5py cur5a4b cu5ria 1cus cuss4i 3c4ut cu4tie 4c5utiv 4cutr 1cy cze4 1d2a 5da. 2d3a4b dach4 4daf 2dag da2m2 dan3g dard5 dark5 4dary 3dat 4dativ 4dato 5dav4 dav5e 5day d1b d5c d1d4 2de. deaf5 deb5it de4bon decan4 de4cil de5com 2d1ed 4dee. de5if deli4e del5i5q de5lo d4em 5dem. 3demic dem5ic. de5mil de4mons demor5 1den de4nar de3no denti5f de3nu de1p de3pa depi4 de2pu d3eq d4erh 5derm dern5iz der5s des2 d2es. de1sc de2s5o des3ti de3str de4su de1t de2to de1v dev3il 4dey 4d1f d4ga d3ge4t dg1i d2gy d1h2 5di. 1d4i3a dia5b di4cam d4ice 3dict 3did 5di3en d1if di3ge di4lato d1in 1dina 3dine. 5dini di5niz 1dio dio5g di4pl dir2 di1re dirt5i dis1 5disi d4is3t d2iti 1di1v d1j d5k2 4d5la 3dle. 3dled 3dles. 4dless 2d3lo 4d5lu 2dly d1m 4d1n4 1do 3do. do5de 5doe 2d5of d4og do4la doli4 do5lor dom5iz do3nat doni4 doo3d dop4p d4or 3dos 4d5out do4v 3dox d1p 1dr drag5on 4drai dre4 drea5r 5dren dri4b dril4 dro4p 4drow 5drupli 4dry 2d1s2 ds4p d4sw d4sy d2th 1du d1u1a du2c d1uca duc5er 4duct. 4ducts du5el du4g d3ule dum4be du4n 4dup du4pe d1v d1w d2y 5dyn dy4se dys5p e1a4b e3act ead1 ead5ie ea4ge ea5ger ea4l eal5er eal3ou eam3er e5and ear3a ear4c ear5es ear4ic ear4il ear5k ear2t eart3e ea5sp e3ass east3 ea2t eat5en eath3i e5atif e4a3tu ea2v eav3en eav5i eav5o 2e1b e4bel. e4bels e4ben e4bit e3br e4cad ecan5c ecca5 e1ce ec5essa ec2i e4cib ec5ificat ec5ifie ec5ify ec3im eci4t e5cite e4clam e4clus e2col e4comm e4compe e4conc e2cor ec3ora eco5ro e1cr e4crem ec4tan ec4te e1cu e4cul ec3ula 2e2da 4ed3d e4d1er ede4s 4edi e3dia ed3ib ed3ica ed3im ed1it edi5z 4edo e4dol edon2 e4dri e4dul ed5ulo ee2c eed3i ee2f eel3i ee4ly ee2m ee4na ee4p1 ee2s4 eest4 ee4ty e5ex e1f e4f3ere 1eff e4fic 5efici efil4 e3fine ef5i5nite 3efit efor5es e4fuse. 4egal eger4 eg5ib eg4ic eg5ing e5git5 eg5n e4go. e4gos eg1ul e5gur 5egy e1h4 eher4 ei2 e5ic ei5d eig2 ei5gl e3imb e3inf e1ing e5inst eir4d eit3e ei3th e5ity e1j e4jud ej5udi eki4n ek4la e1la e4la. e4lac elan4d el5ativ e4law elaxa4 e3lea el5ebra 5elec e4led el3ega e5len e4l1er e1les el2f el2i e3libe e4l5ic. el3ica e3lier el5igib e5lim e4l3ing e3lio e2lis el5ish e3liv3 4ella el4lab ello4 e5loc el5og el3op. el2sh el4ta e5lud el5ug e4mac e4mag e5man em5ana em5b e1me e2mel e4met em3ica emi4e em5igra em1in2 em5ine em3i3ni e4mis em5ish e5miss em3iz 5emniz emo4g emoni5o em3pi e4mul em5ula emu3n e3my en5amo e4nant ench4er en3dic e5nea e5nee en3em en5ero en5esi en5est en3etr e3new en5ics e5nie e5nil e3nio en3ish en3it e5niu 5eniz 4enn 4eno eno4g e4nos en3ov en4sw ent5age 4enthes en3ua en5uf e3ny. 4en3z e5of eo2g e4oi4 e3ol eop3ar e1or eo3re eo5rol eos4 e4ot eo4to e5out e5ow e2pa e3pai ep5anc e5pel e3pent ep5etitio ephe4 e4pli e1po e4prec ep5reca e4pred ep3reh e3pro e4prob ep4sh ep5ti5b e4put ep5uta e1q equi3l e4q3ui3s er1a era4b 4erand er3ar 4erati. 2erb er4bl er3ch er4che 2ere. e3real ere5co ere3in er5el. er3emo er5ena er5ence 4erene er3ent ere4q er5ess er3est eret4 er1h er1i e1ria4 5erick e3rien eri4er er3ine e1rio 4erit er4iu eri4v e4riva er3m4 er4nis 4ernit 5erniz er3no 2ero er5ob e5roc ero4r er1ou er1s er3set ert3er 4ertl er3tw 4eru eru4t 5erwau e1s4a e4sage. e4sages es2c e2sca es5can e3scr es5cu e1s2e e2sec es5ecr es5enc e4sert. e4serts e4serva 4esh e3sha esh5en e1si e2sic e2sid es5iden es5igna e2s5im es4i4n esis4te esi4u e5skin es4mi e2sol es3olu e2son es5ona e1sp es3per es5pira es4pre 2ess es4si4b estan4 es3tig es5tim 4es2to e3ston 2estr e5stro estruc5 e2sur es5urr es4w eta4b eten4d e3teo ethod3 et1ic e5tide etin4 eti4no e5tir e5titio et5itiv 4etn et5ona e3tra e3tre et3ric et5rif et3rog et5ros et3ua et5ym et5z 4eu e5un e3up eu3ro eus4 eute4 euti5l eu5tr eva2p5 e2vas ev5ast e5vea ev3ell evel3o e5veng even4i ev1er e5verb e1vi ev3id evi4l e4vin evi4v e5voc e5vu e1wa e4wag e5wee e3wh ewil5 ew3ing e3wit 1exp 5eyc 5eye. eys4 1fa fa3bl fab3r fa4ce 4fag fain4 fall5e 4fa4ma fam5is 5far far5th fa3ta fa3the 4fato fault5 4f5b 4fd 4fe. feas4 feath3 fe4b 4feca 5fect 2fed fe3li fe4mo fen2d fend5e fer1 5ferr fev4 4f1f f4fes f4fie f5fin. f2f5is f4fly f2fy 4fh 1fi fi3a 2f3ic. 4f3ical f3ican 4ficate f3icen fi3cer fic4i 5ficia 5ficie 4fics fi3cu fi5del fight5 fil5i fill5in 4fily 2fin 5fina fin2d5 fi2ne f1in3g fin4n fis4ti f4l2 f5less flin4 flo3re f2ly5 4fm 4fn 1fo 5fon fon4de fon4t fo2r fo5rat for5ay fore5t for4i fort5a fos5 4f5p fra4t f5rea fres5c fri2 fril4 frol5 2f3s 2ft f4to f2ty 3fu fu5el 4fug fu4min fu5ne fu3ri fusi4 fus4s 4futa 1fy 1ga gaf4 5gal. 3gali ga3lo 2gam ga5met g5amo gan5is ga3niz gani5za 4gano gar5n4 gass4 gath3 4gativ 4gaz g3b gd4 2ge. 2ged geez4 gel4in ge5lis ge5liz 4gely 1gen ge4nat ge5niz 4geno 4geny 1geo ge3om g4ery 5gesi geth5 4geto ge4ty ge4v 4g1g2 g2ge g3ger gglu5 ggo4 gh3in gh5out gh4to 5gi. 1gi4a gia5r g1ic 5gicia g4ico gien5 5gies. gil4 g3imen 3g4in. gin5ge 5g4ins 5gio 3gir gir4l g3isl gi4u 5giv 3giz gl2 gla4 glad5i 5glas 1gle gli4b g3lig 3glo glo3r g1m g4my gn4a g4na. gnet4t g1ni g2nin g4nio g1no g4non 1go 3go. gob5 5goe 3g4o4g go3is gon2 4g3o3na gondo5 go3ni 5goo go5riz gor5ou 5gos. gov1 g3p 1gr 4grada g4rai gran2 5graph. g5rapher 5graphic 4graphy 4gray gre4n 4gress. 4grit g4ro gruf4 gs2 g5ste gth3 gu4a 3guard 2gue 5gui5t 3gun 3gus 4gu4t g3w 1gy 2g5y3n gy5ra h3ab4l hach4 hae4m hae4t h5agu ha3la hala3m ha4m han4ci han4cy 5hand. han4g hang5er hang5o h5a5niz han4k han4te hap3l hap5t ha3ran ha5ras har2d hard3e har4le harp5en har5ter has5s haun4 5haz haz3a h1b 1head 3hear he4can h5ecat h4ed he5do5 he3l4i hel4lis hel4ly h5elo hem4p he2n hena4 hen5at heo5r hep5 h4era hera3p her4ba here5a h3ern h5erou h3ery h1es he2s5p he4t het4ed heu4 h1f h1h hi5an hi4co high5 h4il2 himer4 h4ina hion4e hi4p hir4l hi3ro hir4p hir4r his3el his4s hith5er hi2v 4hk 4h1l4 hlan4 h2lo hlo3ri 4h1m hmet4 2h1n h5odiz h5ods ho4g hoge4 hol5ar 3hol4e ho4ma home3 hon4a ho5ny 3hood hoon4 hor5at ho5ris hort3e ho5ru hos4e ho5sen hos1p 1hous house3 hov5el 4h5p 4hr4 hree5 hro5niz hro3po 4h1s2 h4sh h4tar ht1en ht5es h4ty hu4g hu4min hun5ke hun4t hus3t4 hu4t h1w h4wart hy3pe hy3ph hy2s 2i1a i2al iam4 iam5ete i2an 4ianc ian3i 4ian4t ia5pe iass4 i4ativ ia4tric i4atu ibe4 ib3era ib5ert ib5ia ib3in ib5it. ib5ite i1bl ib3li i5bo i1br i2b5ri i5bun 4icam 5icap 4icar i4car. i4cara icas5 i4cay iccu4 4iceo 4ich 2ici i5cid ic5ina i2cip ic3ipa i4cly i2c5oc 4i1cr 5icra i4cry ic4te ictu2 ic4t3ua ic3ula ic4um ic5uo i3cur 2id i4dai id5anc id5d ide3al ide4s i2di id5ian idi4ar i5die id3io idi5ou id1it id5iu i3dle i4dom id3ow i4dr i2du id5uo 2ie4 ied4e 5ie5ga ield3 ien5a4 ien4e i5enn i3enti i1er. i3esc i1est i3et 4if. if5ero iff5en if4fr 4ific. i3fie i3fl 4ift 2ig iga5b ig3era ight3i 4igi i3gib ig3il ig3in ig3it i4g4l i2go ig3or ig5ot i5gre igu5i ig1ur i3h 4i5i4 i3j 4ik i1la il3a4b i4lade i2l5am ila5ra i3leg il1er ilev4 il5f il1i il3ia il2ib il3io il4ist 2ilit il2iz ill5ab 4iln il3oq il4ty il5ur il3v i4mag im3age ima5ry imenta5r 4imet im1i im5ida imi5le i5mini 4imit im4ni i3mon i2mu im3ula 2in. i4n3au 4inav incel4 in3cer 4ind in5dling 2ine i3nee iner4ar i5ness 4inga 4inge in5gen 4ingi in5gling 4ingo 4ingu 2ini i5ni. i4nia in3io in1is i5nite. 5initio in3ity 4ink 4inl 2inn 2i1no i4no4c ino4s i4not 2ins in3se insur5a 2int. 2in4th in1u i5nus 4iny 2io 4io. ioge4 io2gr i1ol io4m ion3at ion4ery ion3i io5ph ior3i i4os io5th i5oti io4to i4our 2ip ipe4 iphras4 ip3i ip4ic ip4re4 ip3ul i3qua iq5uef iq3uid iq3ui3t 4ir i1ra ira4b i4rac ird5e ire4de i4ref i4rel4 i4res ir5gi ir1i iri5de ir4is iri3tu 5i5r2iz ir4min iro4g 5iron. ir5ul 2is. is5ag is3ar isas5 2is1c is3ch 4ise is3er 3isf is5han is3hon ish5op is3ib isi4d i5sis is5itiv 4is4k islan4 4isms i2so iso5mer is1p is2pi is4py 4is1s is4sal issen4 is4ses is4ta. is1te is1ti ist4ly 4istral i2su is5us 4ita. ita4bi i4tag 4ita5m i3tan i3tat 2ite it3era i5teri it4es 2ith i1ti 4itia 4i2tic it3ica 5i5tick it3ig it5ill i2tim 2itio 4itis i4tism i2t5o5m 4iton i4tram it5ry 4itt it3uat i5tud it3ul 4itz. i1u 2iv iv3ell iv3en. i4v3er. i4vers. iv5il. iv5io iv1it i5vore iv3o3ro i4v3ot 4i5w ix4o 4iy 4izar izi4 5izont 5ja jac4q ja4p 1je jer5s 4jestie 4jesty jew3 jo4p 5judg 3ka. k3ab k5ag kais4 kal4 k1b k2ed 1kee ke4g ke5li k3en4d k1er kes4 k3est. ke4ty k3f kh4 k1i 5ki. 5k2ic k4ill kilo5 k4im k4in. kin4de k5iness kin4g ki4p kis4 k5ish kk4 k1l 4kley 4kly k1m k5nes 1k2no ko5r kosh4 k3ou kro5n 4k1s2 k4sc ks4l k4sy k5t k1w lab3ic l4abo laci4 l4ade la3dy lag4n lam3o 3land lan4dl lan5et lan4te lar4g lar3i las4e la5tan 4lateli 4lativ 4lav la4v4a 2l1b lbin4 4l1c2 lce4 l3ci 2ld l2de ld4ere ld4eri ldi4 ld5is l3dr l4dri le2a le4bi left5 5leg. 5legg le4mat lem5atic 4len. 3lenc 5lene. 1lent le3ph le4pr lera5b ler4e 3lerg 3l4eri l4ero les2 le5sco 5lesq 3less 5less. l3eva lev4er. lev4era lev4ers 3ley 4leye 2lf l5fr 4l1g4 l5ga lgar3 l4ges lgo3 2l3h li4ag li2am liar5iz li4as li4ato li5bi 5licio li4cor 4lics 4lict. l4icu l3icy l3ida lid5er 3lidi lif3er l4iff li4fl 5ligate 3ligh li4gra 3lik 4l4i4l lim4bl lim3i li4mo l4im4p l4ina 1l4ine lin3ea lin3i link5er li5og 4l4iq lis4p l1it l2it. 5litica l5i5tics liv3er l1iz 4lj lka3 l3kal lka4t l1l l4law l2le l5lea l3lec l3leg l3lel l3le4n l3le4t ll2i l2lin4 l5lina ll4o lloqui5 ll5out l5low 2lm l5met lm3ing l4mod lmon4 2l1n2 3lo. lob5al lo4ci 4lof 3logic l5ogo 3logu lom3er 5long lon4i l3o3niz lood5 5lope. lop3i l3opm lora4 lo4rato lo5rie lor5ou 5los. los5et 5losophiz 5losophy los4t lo4ta loun5d 2lout 4lov 2lp lpa5b l3pha l5phi lp5ing l3pit l4pl l5pr 4l1r 2l1s2 l4sc l2se l4sie 4lt lt5ag ltane5 l1te lten4 ltera4 lth3i l5ties. ltis4 l1tr ltu2 ltur3a lu5a lu3br luch4 lu3ci lu3en luf4 lu5id lu4ma 5lumi l5umn. 5lumnia lu3o luo3r 4lup luss4 lus3te 1lut l5ven l5vet4 2l1w 1ly 4lya 4lyb ly5me ly3no 2lys4 l5yse 1ma 2mab ma2ca ma5chine ma4cl mag5in 5magn 2mah maid5 4mald ma3lig ma5lin mal4li mal4ty 5mania man5is man3iz 4map ma5rine. ma5riz mar4ly mar3v ma5sce mas4e mas1t 5mate math3 ma3tis 4matiza 4m1b mba4t5 m5bil m4b3ing mbi4v 4m5c 4me. 2med 4med. 5media me3die m5e5dy me2g mel5on mel4t me2m mem1o3 1men men4a men5ac men4de 4mene men4i mens4 mensu5 3ment men4te me5on m5ersa 2mes 3mesti me4ta met3al me1te me5thi m4etr 5metric me5trie me3try me4v 4m1f 2mh 5mi. mi3a mid4a mid4g mig4 3milia m5i5lie m4ill min4a 3mind m5inee m4ingl min5gli m5ingly min4t m4inu miot4 m2is mis4er. mis5l mis4ti m5istry 4mith m2iz 4mk 4m1l m1m mma5ry 4m1n mn4a m4nin mn4o 1mo 4mocr 5mocratiz mo2d1 mo4go mois2 moi5se 4mok mo5lest mo3me mon5et mon5ge moni3a mon4ism mon4ist mo3niz monol4 mo3ny. mo2r 4mora. mos2 mo5sey mo3sp moth3 m5ouf 3mous mo2v 4m1p mpara5 mpa5rab mpar5i m3pet mphas4 m2pi mpi4a mp5ies m4p1in m5pir mp5is mpo3ri mpos5ite m4pous mpov5 mp4tr m2py 4m3r 4m1s2 m4sh m5si 4mt 1mu mula5r4 5mult multi3 3mum mun2 4mup mu4u 4mw 1na 2n1a2b n4abu 4nac. na4ca n5act nag5er. nak4 na4li na5lia 4nalt na5mit n2an nanci4 nan4it nank4 nar3c 4nare nar3i nar4l n5arm n4as nas4c nas5ti n2at na3tal nato5miz n2au nau3se 3naut nav4e 4n1b4 ncar5 n4ces. n3cha n5cheo n5chil n3chis nc1in nc4it ncour5a n1cr n1cu n4dai n5dan n1de nd5est. ndi4b n5d2if n1dit n3diz n5duc ndu4r nd2we 2ne. n3ear ne2b neb3u ne2c 5neck 2ned ne4gat neg5ativ 5nege ne4la nel5iz ne5mi ne4mo 1nen 4nene 3neo ne4po ne2q n1er nera5b n4erar n2ere n4er5i ner4r 1nes 2nes. 4nesp 2nest 4nesw 3netic ne4v n5eve ne4w n3f n4gab n3gel nge4n4e n5gere n3geri ng5ha n3gib ng1in n5git n4gla ngov4 ng5sh n1gu n4gum n2gy 4n1h4 nha4 nhab3 nhe4 3n4ia ni3an ni4ap ni3ba ni4bl ni4d ni5di ni4er ni2fi ni5ficat n5igr nik4 n1im ni3miz n1in 5nine. nin4g ni4o 5nis. nis4ta n2it n4ith 3nitio n3itor ni3tr n1j 4nk2 n5kero n3ket nk3in n1kl 4n1l n5m nme4 nmet4 4n1n2 nne4 nni3al nni4v nob4l no3ble n5ocl 4n3o2d 3noe 4nog noge4 nois5i no5l4i 5nologis 3nomic n5o5miz no4mo no3my no4n non4ag non5i n5oniz 4nop 5nop5o5li nor5ab no4rary 4nosc nos4e nos5t no5ta 1nou 3noun nov3el3 nowl3 n1p4 npi4 npre4c n1q n1r nru4 2n1s2 ns5ab nsati4 ns4c n2se n4s3es nsid1 nsig4 n2sl ns3m n4soc ns4pe n5spi nsta5bl n1t nta4b nter3s nt2i n5tib nti4er nti2f n3tine n4t3ing nti4p ntrol5li nt4s ntu3me nu1a nu4d nu5en nuf4fe n3uin 3nu3it n4um nu1me n5umi 3nu4n n3uo nu3tr n1v2 n1w4 nym4 nyp4 4nz n3za 4oa oad3 o5a5les oard3 oas4e oast5e oat5i ob3a3b o5bar obe4l o1bi o2bin ob5ing o3br ob3ul o1ce och4 o3chet ocif3 o4cil o4clam o4cod oc3rac oc5ratiz ocre3 5ocrit octor5a oc3ula o5cure od5ded od3ic odi3o o2do4 odor3 od5uct. od5ucts o4el o5eng o3er oe4ta o3ev o2fi of5ite ofit4t o2g5a5r og5ativ o4gato o1ge o5gene o5geo o4ger o3gie 1o1gis og3it o4gl o5g2ly 3ogniz o4gro ogu5i 1ogy 2ogyn o1h2 ohab5 oi2 oic3es oi3der oiff4 oig4 oi5let o3ing oint5er o5ism oi5son oist5en oi3ter o5j 2ok o3ken ok5ie o1la o4lan olass4 ol2d old1e ol3er o3lesc o3let ol4fi ol2i o3lia o3lice ol5id. o3li4f o5lil ol3ing o5lio o5lis. ol3ish o5lite o5litio o5liv olli4e ol5ogiz olo4r ol5pl ol2t ol3ub ol3ume ol3un o5lus ol2v o2ly om5ah oma5l om5atiz om2be om4bl o2me om3ena om5erse o4met om5etry o3mia om3ic. om3ica o5mid om1in o5mini 5ommend omo4ge o4mon om3pi ompro5 o2n on1a on4ac o3nan on1c 3oncil 2ond on5do o3nen on5est on4gu on1ic o3nio on1is o5niu on3key on4odi on3omy on3s onspi4 onspir5a onsu4 onten4 on3t4i ontif5 on5um onva5 oo2 ood5e ood5i oo4k oop3i o3ord oost5 o2pa ope5d op1er 3opera 4operag 2oph o5phan o5pher op3ing o3pit o5pon o4posi o1pr op1u opy5 o1q o1ra o5ra. o4r3ag or5aliz or5ange ore5a o5real or3ei ore5sh or5est. orew4 or4gu 4o5ria or3ica o5ril or1in o1rio or3ity o3riu or2mi orn2e o5rof or3oug or5pe 3orrh or4se ors5en orst4 or3thi or3thy or4ty o5rum o1ry os3al os2c os4ce o3scop 4oscopi o5scr os4i4e os5itiv os3ito os3ity osi4u os4l o2so os4pa os4po os2ta o5stati os5til os5tit o4tan otele4g ot3er. ot5ers o4tes 4oth oth5esi oth3i4 ot3ic. ot5ica o3tice o3tif o3tis oto5s ou2 ou3bl ouch5i ou5et ou4l ounc5er oun2d ou5v ov4en over4ne over3s ov4ert o3vis oviti4 o5v4ol ow3der ow3el ow5est ow1i own5i o4wo oy1a 1pa pa4ca pa4ce pac4t p4ad 5pagan p3agat p4ai pain4 p4al pan4a pan3el pan4ty pa3ny pa1p pa4pu para5bl par5age par5di 3pare par5el p4a4ri par4is pa2te pa5ter 5pathic pa5thy pa4tric pav4 3pay 4p1b pd4 4pe. 3pe4a pear4l pe2c 2p2ed 3pede 3pedi pedia4 ped4ic p4ee pee4d pek4 pe4la peli4e pe4nan p4enc pen4th pe5on p4era. pera5bl p4erag p4eri peri5st per4mal perme5 p4ern per3o per3ti pe5ru per1v pe2t pe5ten pe5tiz 4pf 4pg 4ph. phar5i phe3no ph4er ph4es. ph1ic 5phie ph5ing 5phisti 3phiz ph2l 3phob 3phone 5phoni pho4r 4phs ph3t 5phu 1phy pi3a pian4 pi4cie pi4cy p4id p5ida pi3de 5pidi 3piec pi3en pi4grap pi3lo pi2n p4in. pind4 p4ino 3pi1o pion4 p3ith pi5tha pi2tu 2p3k2 1p2l2 3plan plas5t pli3a pli5er 4plig pli4n ploi4 plu4m plum4b 4p1m 2p3n po4c 5pod. po5em po3et5 5po4g poin2 5point poly5t po4ni po4p 1p4or po4ry 1pos pos1s p4ot po4ta 5poun 4p1p ppa5ra p2pe p4ped p5pel p3pen p3per p3pet ppo5site pr2 pray4e 5preci pre5co pre3em pref5ac pre4la pre3r p3rese 3press pre5ten pre3v 5pri4e prin4t3 pri4s pris3o p3roca prof5it pro3l pros3e pro1t 2p1s2 p2se ps4h p4sib 2p1t pt5a4b p2te p2th pti3m ptu4r p4tw pub3 pue4 puf4 pul3c pu4m pu2n pur4r 5pus pu2t 5pute put3er pu3tr put4ted put4tin p3w qu2 qua5v 2que. 3quer 3quet 2rab ra3bi rach4e r5acl raf5fi raf4t r2ai ra4lo ram3et r2ami rane5o ran4ge r4ani ra5no rap3er 3raphy rar5c rare4 rar5ef 4raril r2as ration4 rau4t ra5vai rav3el ra5zie r1b r4bab r4bag rbi2 rbi4f r2bin r5bine rb5ing. rb4o r1c r2ce rcen4 r3cha rch4er r4ci4b rc4it rcum3 r4dal rd2i rdi4a rdi4er rdin4 rd3ing 2re. re1al re3an re5arr 5reav re4aw r5ebrat rec5oll rec5ompe re4cre 2r2ed re1de re3dis red5it re4fac re2fe re5fer. re3fi re4fy reg3is re5it re1li re5lu r4en4ta ren4te re1o re5pin re4posi re1pu r1er4 r4eri rero4 re5ru r4es. re4spi ress5ib res2t re5stal re3str re4ter re4ti4z re3tri reu2 re5uti rev2 re4val rev3el r5ev5er. re5vers re5vert re5vil rev5olu re4wh r1f rfu4 r4fy rg2 rg3er r3get r3gic rgi4n rg3ing r5gis r5git r1gl rgo4n r3gu rh4 4rh. 4rhal ri3a ria4b ri4ag r4ib rib3a ric5as r4ice 4rici 5ricid ri4cie r4ico rid5er ri3enc ri3ent ri1er ri5et rig5an 5rigi ril3iz 5riman rim5i 3rimo rim4pe r2ina 5rina. rin4d rin4e rin4g ri1o 5riph riph5e ri2pl rip5lic r4iq r2is r4is. ris4c r3ish ris4p ri3ta3b r5ited. rit5er. rit5ers rit3ic ri2tu rit5ur riv5el riv3et riv3i r3j r3ket rk4le rk4lin r1l rle4 r2led r4lig r4lis rl5ish r3lo4 r1m rma5c r2me r3men rm5ers rm3ing r4ming. r4mio r3mit r4my r4nar r3nel r4ner r5net r3ney r5nic r1nis4 r3nit r3niv rno4 r4nou r3nu rob3l r2oc ro3cr ro4e ro1fe ro5fil rok2 ro5ker 5role. rom5ete rom4i rom4p ron4al ron4e ro5n4is ron4ta 1room 5root ro3pel rop3ic ror3i ro5ro ros5per ros4s ro4the ro4ty ro4va rov5el rox5 r1p r4pea r5pent rp5er. r3pet rp4h4 rp3ing r3po r1r4 rre4c rre4f r4reo rre4st rri4o rri4v rron4 rros4 rrys4 4rs2 r1sa rsa5ti rs4c r2se r3sec rse4cr rs5er. rs3es rse5v2 r1sh r5sha r1si r4si4b rson3 r1sp r5sw rtach4 r4tag r3teb rten4d rte5o r1ti rt5ib rti4d r4tier r3tig rtil3i rtil4l r4tily r4tist r4tiv r3tri rtroph4 rt4sh ru3a ru3e4l ru3en ru4gl ru3in rum3pl ru2n runk5 run4ty r5usc ruti5n rv4e rvel4i r3ven rv5er. r5vest r3vey r3vic rvi4v r3vo r1w ry4c 5rynge ry3t sa2 2s1ab 5sack sac3ri s3act 5sai salar4 sal4m sa5lo sal4t 3sanc san4de s1ap sa5ta 5sa3tio sat3u sau4 sa5vor 5saw 4s5b scan4t5 sca4p scav5 s4ced 4scei s4ces sch2 s4cho 3s4cie 5scin4d scle5 s4cli scof4 4scopy scour5a s1cu 4s5d 4se. se4a seas4 sea5w se2c3o 3sect 4s4ed se4d4e s5edl se2g seg3r 5sei se1le 5self 5selv 4seme se4mol sen5at 4senc sen4d s5ened sen5g s5enin 4sentd 4sentl sep3a3 4s1er. s4erl ser4o 4servo s1e4s se5sh ses5t 5se5um 5sev sev3en sew4i 5sex 4s3f 2s3g s2h 2sh. sh1er 5shev sh1in sh3io 3ship shiv5 sho4 sh5old shon3 shor4 short5 4shw si1b s5icc 3side. 5sides 5sidi si5diz 4signa sil4e 4sily 2s1in s2ina 5sine. s3ing 1sio 5sion sion5a si2r sir5a 1sis 3sitio 5siu 1siv 5siz sk2 4ske s3ket sk5ine sk5ing s1l2 s3lat s2le slith5 2s1m s3ma small3 sman3 smel4 s5men 5smith smol5d4 s1n4 1so so4ce soft3 so4lab sol3d2 so3lic 5solv 3som 3s4on. sona4 son4g s4op 5sophic s5ophiz s5ophy sor5c sor5d 4sov so5vi 2spa 5spai spa4n spen4d 2s5peo 2sper s2phe 3spher spho5 spil4 sp5ing 4spio s4ply s4pon spor4 4spot squal4l s1r 2ss s1sa ssas3 s2s5c s3sel s5seng s4ses. s5set s1si s4sie ssi4er ss5ily s4sl ss4li s4sn sspend4 ss2t ssur5a ss5w 2st. s2tag s2tal stam4i 5stand s4ta4p 5stat. s4ted stern5i s5tero ste2w stew5a s3the st2i s4ti. s5tia s1tic 5stick s4tie s3tif st3ing 5stir s1tle 5stock stom3a 5stone s4top 3store st4r s4trad 5stratu s4tray s4trid 4stry 4st3w s2ty 1su su1al su4b3 su2g3 su5is suit3 s4ul su2m sum3i su2n su2r 4sv sw2 4swo s4y 4syc 3syl syn5o sy5rin 1ta 3ta. 2tab ta5bles 5taboliz 4taci ta5do 4taf4 tai5lo ta2l ta5la tal5en tal3i 4talk tal4lis ta5log ta5mo tan4de tanta3 ta5per ta5pl tar4a 4tarc 4tare ta3riz tas4e ta5sy 4tatic ta4tur taun4 tav4 2taw tax4is 2t1b 4tc t4ch tch5et 4t1d 4te. tead4i 4teat tece4 5tect 2t1ed te5di 1tee teg4 te5ger te5gi 3tel. teli4 5tels te2ma2 tem3at 3tenan 3tenc 3tend 4tenes 1tent ten4tag 1teo te4p te5pe ter3c 5ter3d 1teri ter5ies ter3is teri5za 5ternit ter5v 4tes. 4tess t3ess. teth5e 3teu 3tex 4tey 2t1f 4t1g 2th. than4 th2e 4thea th3eas the5at the3is 3thet th5ic. th5ica 4thil 5think 4thl th5ode 5thodic 4thoo thor5it tho5riz 2ths 1tia ti4ab ti4ato 2ti2b 4tick t4ico t4ic1u 5tidi 3tien tif2 ti5fy 2tig 5tigu till5in 1tim 4timp tim5ul 2t1in t2ina 3tine. 3tini 1tio ti5oc tion5ee 5tiq ti3sa 3tise tis4m ti5so tis4p 5tistica ti3tl ti4u 1tiv tiv4a 1tiz ti3za ti3zen 2tl t5la tlan4 3tle. 3tled 3tles. t5let. t5lo 4t1m tme4 2t1n2 1to to3b to5crat 4todo 2tof to2gr to5ic to2ma tom4b to3my ton4ali to3nat 4tono 4tony to2ra to3rie tor5iz tos2 5tour 4tout to3war 4t1p 1tra tra3b tra5ch traci4 trac4it trac4te tras4 tra5ven trav5es5 tre5f tre4m trem5i 5tria tri5ces 5tricia 4trics 2trim tri4v tro5mi tron5i 4trony tro5phe tro3sp tro3v tru5i trus4 4t1s2 t4sc tsh4 t4sw 4t3t2 t4tes t5to ttu4 1tu tu1a tu3ar tu4bi tud2 4tue 4tuf4 5tu3i 3tum tu4nis 2t3up. 3ture 5turi tur3is tur5o tu5ry 3tus 4tv tw4 4t1wa twis4 4two 1ty 4tya 2tyl type3 ty5ph 4tz tz4e 4uab uac4 ua5na uan4i uar5ant uar2d uar3i uar3t u1at uav4 ub4e u4bel u3ber u4bero u1b4i u4b5ing u3ble. u3ca uci4b uc4it ucle3 u3cr u3cu u4cy ud5d ud3er ud5est udev4 u1dic ud3ied ud3ies ud5is u5dit u4don ud4si u4du u4ene uens4 uen4te uer4il 3ufa u3fl ugh3en ug5in 2ui2 uil5iz ui4n u1ing uir4m uita4 uiv3 uiv4er. u5j 4uk u1la ula5b u5lati ulch4 5ulche ul3der ul4e u1len ul4gi ul2i u5lia ul3ing ul5ish ul4lar ul4li4b ul4lis 4ul3m u1l4o 4uls uls5es ul1ti ultra3 4ultu u3lu ul5ul ul5v um5ab um4bi um4bly u1mi u4m3ing umor5o um2p unat4 u2ne un4er u1ni un4im u2nin un5ish uni3v un3s4 un4sw unt3ab un4ter. un4tes unu4 un5y un5z u4ors u5os u1ou u1pe uper5s u5pia up3ing u3pl up3p upport5 upt5ib uptu4 u1ra 4ura. u4rag u4ras ur4be urc4 ur1d ure5at ur4fer ur4fr u3rif uri4fic ur1in u3rio u1rit ur3iz ur2l url5ing. ur4no uros4 ur4pe ur4pi urs5er ur5tes ur3the urti4 ur4tie u3ru 2us u5sad u5san us4ap usc2 us3ci use5a u5sia u3sic us4lin us1p us5sl us5tere us1tr u2su usur4 uta4b u3tat 4ute. 4utel 4uten uten4i 4u1t2i uti5liz u3tine ut3ing ution5a u4tis 5u5tiz u4t1l ut5of uto5g uto5matic u5ton u4tou uts4 u3u uu4m u1v2 uxu3 uz4e 1va 5va. 2v1a4b vac5il vac3u vag4 va4ge va5lie val5o val1u va5mo va5niz va5pi var5ied 3vat 4ve. 4ved veg3 v3el. vel3li ve4lo v4ely ven3om v5enue v4erd 5vere. v4erel v3eren ver5enc v4eres ver3ie vermi4n 3verse ver3th v4e2s 4ves. ves4te ve4te vet3er ve4ty vi5ali 5vian 5vide. 5vided 4v3iden 5vides 5vidi v3if vi5gn vik4 2vil 5vilit v3i3liz v1in 4vi4na v2inc vin5d 4ving vio3l v3io4r vi1ou vi4p vi5ro vis3it vi3so vi3su 4viti vit3r 4vity 3viv 5vo. voi4 3vok vo4la v5ole 5volt 3volv vom5i vor5ab vori4 vo4ry vo4ta 4votee 4vv4 v4y w5abl 2wac wa5ger wag5o wait5 w5al. wam4 war4t was4t wa1te wa5ver w1b wea5rie weath3 wed4n weet3 wee5v wel4l w1er west3 w3ev whi4 wi2 wil2 will5in win4de win4g wir4 3wise with3 wiz5 w4k wl4es wl3in w4no 1wo2 wom1 wo5ven w5p wra4 wri4 writa4 w3sh ws4l ws4pe w5s4t 4wt wy4 x1a xac5e x4ago xam3 x4ap xas5 x3c2 x1e xe4cuto x2ed xer4i xe5ro x1h xhi2 xhil5 xhu4 x3i xi5a xi5c xi5di x4ime xi5miz x3o x4ob x3p xpan4d xpecto5 xpe3d x1t2 x3ti x1u xu3a xx4 y5ac 3yar4 y5at y1b y1c y2ce yc5er y3ch ych4e ycom4 ycot4 y1d y5ee y1er y4erf yes4 ye4t y5gi 4y3h y1i y3la ylla5bl y3lo y5lu ymbol5 yme4 ympa3 yn3chr yn5d yn5g yn5ic 5ynx y1o4 yo5d y4o5g yom4 yo5net y4ons y4os y4ped yper5 yp3i y3po y4poc yp2ta y5pu yra5m yr5ia y3ro yr4r ys4c y3s2e ys3ica ys3io 3ysis y4so yss4 ys1t ys3ta ysur4 y3thin yt3ic y1w za1 z5a2b zar2 4zb 2ze ze4n ze4p z1er ze3ro zet4 2z1i z4il z4is 5zl 4zm 1zo zo4m zo5ol zte4 4z1z2 z4zy";
const HYPH_EN_EXC = "as-so-ciate as-so-ciates dec-li-na-tion oblig-a-tory phil-an-thropic present presents project projects reci-procity re-cog-ni-zance ref-or-ma-tion ret-ri-bu-tion ta-ble";
const SHY = "\u00AD";
const FOLD_RO = { "ă": "a", "â": "a", "î": "i", "ș": "s", "ş": "s", "ț": "t", "ţ": "t" };

// Matches every letter FOLD_RO replaces
const RO_DIACRITIC = new RegExp("[" + Object.keys(FOLD_RO).join("") + "]", "g");

/* Split a TeX pattern such as "a3ic" into its letters ("aic") and the break
   value of every gap: before the first letter, between letters and after the
   last one ([0, 3, 0, 0]). A gap without a digit has the value 0. */
function parsePattern(pattern) {
  let letters = "";
  const breakValues = [0];
  for (const char of pattern) {
    if (char >= "0" && char <= "9") {
      breakValues[breakValues.length - 1] = Number(char);
    } else {
      letters += char;
      breakValues.push(0);
    }
  }
  return { letters, breakValues };
}

/* Break positions of an exception word such as "ta-ble": the number of
   letters before each "-" ([2]). */
function parseException(exceptionWord) {
  const breakPositions = [];
  let letterCount = 0;
  for (const char of exceptionWord) {
    if (char === "-") {
      breakPositions.push(letterCount);
    } else {
      letterCount += 1;
    }
  }
  return breakPositions;
}

/* Liang's algorithm, as in TeX: every pattern that occurs in ".word." raises
   the numbers between its letters to its own; an odd number allows a break. */
class Hyphenator {
  /* patterns: TeX patterns separated by spaces. exceptions: words separated
     by spaces, with "-" at their only allowed breaks ("" for none).
     minLeft, minRight: fewest letters before the first and after the last
     break. foldDiacritics: look words up with FOLD_RO applied. */
  constructor(patterns, exceptions, minLeft, minRight, foldDiacritics) {
    this.minLeft = minLeft;
    this.minRight = minRight;
    this.foldDiacritics = foldDiacritics;

    // letters of a pattern -> its break values
    this.patterns = new Map();
    this.longestPattern = 0;
    for (const pattern of patterns.split(" ")) {
      const { letters, breakValues } = parsePattern(pattern);
      this.patterns.set(letters, breakValues);
      this.longestPattern = Math.max(this.longestPattern, letters.length);
    }

    // exception word without its "-" -> its break positions
    this.exceptions = new Map();
    const exceptionWords = exceptions ? exceptions.split(" ") : [];
    for (const exceptionWord of exceptionWords) {
      this.exceptions.set(exceptionWord.replace(/-/g, ""), parseException(exceptionWord));
    }
  }

  // Positions where a break may go; a position m means "before word[m]"
  breaks(word) {
    let lowered = word.toLowerCase();
    if (this.foldDiacritics) {
      lowered = lowered.replace(RO_DIACRITIC, (letter) => FOLD_RO[letter]);
    }
    // The positions below index into `lowered`: useless if it is not as long as the word
    if (lowered.length !== word.length) return [];
    if (this.exceptions.has(lowered)) return this.exceptions.get(lowered);

    // gapValues[n] is the highest break value any pattern gives the gap before dotted[n]
    const dotted = "." + lowered + ".";
    const gapValues = new Array(dotted.length + 1).fill(0);
    for (let start = 0; start < dotted.length; start++) {
      const lastEnd = Math.min(dotted.length, start + this.longestPattern);
      for (let end = start + 1; end <= lastEnd; end++) {
        const breakValues = this.patterns.get(dotted.slice(start, end));
        if (!breakValues) continue;
        for (let offset = 0; offset < breakValues.length; offset++) {
          if (breakValues[offset] > gapValues[start + offset]) {
            gapValues[start + offset] = breakValues[offset];
          }
        }
      }
    }

    const positions = [];
    const lastPosition = lowered.length - this.minRight;
    for (let position = this.minLeft; position <= lastPosition; position++) {
      // + 1: the leading "." shifts every letter of the word by one in `dotted`
      if (gapValues[position + 1] % 2) positions.push(position);
    }
    return positions;
  }

  // The word with a soft hyphen at every allowed break
  hyphenate(word) {
    let hyphenated = "";
    let pieceStart = 0;
    for (const position of this.breaks(word)) {
      hyphenated += word.slice(pieceStart, position) + SHY;
      pieceStart = position;
    }
    return hyphenated + word.slice(pieceStart);
  }
}

/* ---- CSS of the Reading view and editor tweaks ---- */

/* Compact math in Reading view (2026-11-06). Obsidian 1.15.0 app.css: every
   paragraph has --p-spacing (1rem) above and below, and a $$ formula has 1em
   padding above and below. Side figures make every block display: flow-root,
   so margins of neighbouring blocks no longer merge: two one-line formulas end
   up 2rem apart. Here: paragraphs holding inline math get a small margin,
   display formulas less padding. Prose paragraphs without math keep their
   1rem, so a prose line next to a math line is still 1.3rem away. */
const CSS_COMPACT_MATH = (settings) => `
.markdown-rendered p:has(.math-inline) {
  margin-block-start: ${settings.mathParaMargin}rem;
  margin-block-end: ${settings.mathParaMargin}rem;
}

.markdown-rendered .math-block > mjx-container {
  padding: ${settings.mathBlockPad}em 0;
}
`;

/* Compact prose in Reading view (2026-11-11). Same cause as above: with side
   figures on, the 1rem margins of two prose paragraphs add up to 2rem instead
   of merging, so short one-line paragraphs (term lists in scan transcriptions)
   look double-spaced. 0.5rem on each side gives back the 1rem gap Obsidian has
   without side figures. Paragraphs with inline math keep the compact-math
   margin: p:has(.math-inline) is more specific than this selector. */
const CSS_COMPACT_PROSE = (settings) => `
.markdown-rendered p {
  margin-block-start: ${settings.proseParaMargin}rem;
  margin-block-end: ${settings.proseParaMargin}rem;
}
`;

/* Text alignment in Reading view (2026-11-07, was the justifiedText toggle of
   2026-11-06): ragged right (straight left edge only) or justified (straight
   left and right edges). Either one combines with the hyphenation tweak, which
   works in code, not in CSS (see the header).

   Justified: the last line of a paragraph stays left-aligned, so one-line
   formulas don't move. Beside a side figure the column is narrow (55%) and
   justified lines get wide gaps between words: the 3 blocks right after a
   |left or |right figure stay left-aligned. Works because
   sideFiguresFullRender keeps those notes fully rendered, so the figure's
   block is always there for the sibling selector. */
const CSS_ALIGN = (settings) => settings.textAlign !== "justified" ? `
.markdown-preview-view p,
.markdown-preview-view li {
  text-align: start;
}
` : `
.markdown-preview-view p,
.markdown-preview-view li {
  text-align: justify;
}

.markdown-preview-section > div:has(.internal-embed[alt="left"], .internal-embed[alt="right"]) + div :is(p, li),
.markdown-preview-section > div:has(.internal-embed[alt="left"], .internal-embed[alt="right"]) + div + div :is(p, li),
.markdown-preview-section > div:has(.internal-embed[alt="left"], .internal-embed[alt="right"]) + div + div + div :is(p, li),
.markdown-preview-view .callout-content > p:has(.internal-embed[alt="left"], .internal-embed[alt="right"]) ~ :is(p, ul, ol),
.markdown-preview-view .callout-content > p:has(.internal-embed[alt="left"], .internal-embed[alt="right"]) ~ :is(ul, ol) li {
  text-align: start;
}

/* Kanban cards render as Markdown too, but a card is a few words wide:
   justified, its lines would be mostly gaps */
.kanban-plugin .markdown-preview-view :is(p, li) {
  text-align: start;
}
`;

/* The notes left out on the page Not justified (NoteExclusions): what
   CSS_ALIGN justifies starts at the left again. One class more than its
   selectors, so it wins over them. */
const CSS_NOT_JUSTIFIED = () => `
.${NOT_JUSTIFIED_CLASS} .markdown-preview-view p,
.${NOT_JUSTIFIED_CLASS} .markdown-preview-view li {
  text-align: start;
}
`;

/* Wider text, smaller side margins (2026-11-06). Obsidian 1.15.0 app.css
   defaults: --file-line-width 700px (readable line length) and --file-margins
   32px (20px in split panes). Here, a little wider: 750px of text and 28px
   left/right padding; top and bottom stay 32px. Side figures (45% of the
   width) get the most from it. */
const CSS_WIDER_TEXT = (settings) => `
body {
  --file-line-width: ${settings.textWidth}px;
}

body .workspace-leaf .markdown-preview-view,
body .workspace-leaf .markdown-source-view.mod-cm6 .cm-scroller {
  --file-margins: var(--size-4-8) ${settings.sideMargin}px;
}
`;

/* Figure beside the text, as in the handwritten notes (2026-11-04). Reading
   view only: in editing view figures stay full width (the caption is a
   separate line there and cannot float with its figure).
   In a note: ![[fig.svg|left]] or ![[fig.svg|right]], caption on the next line.

   Reading view wraps every block in its own div inside
   .markdown-preview-section. The figure's div stays in flow at height 0 and
   clears the earlier figures, so the figure and the text after it start at
   the same height (the text sits beside its own drawing, not beside the
   previous one); the paragraph inside floats, and the next blocks wrap.
   Inside a callout, float the paragraph holding the figure. */
const CSS_SIDE_FIGURES = (settings) => `
.markdown-preview-section > div:not(:has(.callout)):has(.internal-embed[alt="left"]),
.markdown-preview-section > div:not(:has(.callout)):has(.internal-embed[alt="right"]) {
  clear: both;
  height: 0;
  margin: 0;
  padding: 0;
}

.markdown-preview-section > div:not(:has(.callout)):has(.internal-embed[alt="left"]) > p,
.markdown-preview-view .callout-content > p:has(.internal-embed[alt="left"]) {
  float: left;
  clear: left;
  width: ${settings.figWidth}%;
  margin: 0.2em ${settings.figGap}em 0.8em 0;
}

.markdown-preview-section > div:not(:has(.callout)):has(.internal-embed[alt="right"]) > p,
.markdown-preview-view .callout-content > p:has(.internal-embed[alt="right"]) {
  float: right;
  clear: right;
  width: ${settings.figWidth}%;
  margin: 0.2em 0 0.8em ${settings.figGap}em;
}

.markdown-preview-section > div:not(:has(.callout)):has(.internal-embed[alt="left"]) img,
.markdown-preview-section > div:not(:has(.callout)):has(.internal-embed[alt="right"]) img,
.markdown-preview-view .callout-content > p:has(.internal-embed[alt="left"]) img,
.markdown-preview-view .callout-content > p:has(.internal-embed[alt="right"]) img {
  width: 100%;
}

/* Every other block is its own formatting context: beside a figure it
   narrows to the free width, and a block that cannot fit there (a wide
   formula) moves below the figure instead of running over it. */
.markdown-preview-section > div[class*="el-"]:not(:has(.internal-embed[alt="left"])):not(:has(.internal-embed[alt="right"])),
.markdown-preview-view .callout-content > :not(p:has(.internal-embed[alt])) {
  display: flow-root;
  min-width: min-content;
}

/* A callout holds its own floated figure. */
.markdown-preview-view .callout-content {
  display: flow-root;
}

/* Blocks that must start below the figure. */
.markdown-preview-section > div:has(> h1, > h2, > h3, > h4, > hr, > .callout) {
  clear: both;
}
`;

/* Centered figures in Reading view (2026-12-31), two toggles that
   work without each other and without the side figures.

   A figure is a paragraph: the image, and its caption on the next line. The
   mark in ![[figure.svg|center]] is enough to find one (it becomes the
   embed's alt). A plain figure cannot be found in CSS: a selector does not
   see text, so an image alone on its line and an image inside a sentence
   look the same to it. markFigures puts FIGURE_CLASS on the first kind only.

   The places are those of CSS_SIDE_FIGURES: the note itself and callouts,
   not lists or quotes. A paragraph that holds a side figure is left to it.
   The selectors are more specific than all of CSS_ALIGN, which sets
   text-align on every paragraph and again on those after a side figure. */
const FIGURE_CLASS = "interface-tweaks-figure"; // on the paragraph of a figure, while centerFigures is on

const centeredParagraphs = (paragraph) => `
.markdown-preview-section > div > ${paragraph}:not(:has(.internal-embed[alt="left"], .internal-embed[alt="right"])),
.markdown-preview-view .callout-content > ${paragraph}:not(:has(.internal-embed[alt="left"], .internal-embed[alt="right"])) {
  text-align: center;
}
`;

const CSS_CENTER_FIGURES = () => centeredParagraphs(`p.${FIGURE_CLASS}:has(> .image-embed)`);
const CSS_CENTER_MARKED_FIGURES = () => centeredParagraphs('p:has(> .image-embed[alt="center"])');

/* True for a paragraph with nothing but embeds on its first line and at
   most one line, the caption, under it. More lines are text that follows
   the figure without an empty line, and text must not be centered. */
function isFigureParagraph(paragraphEl) {
  const lines = [[]];
  for (const node of paragraphEl.childNodes) {
    if (node.nodeName === "BR") lines.push([]);
    else if (node.textContent.trim() !== "" || node.matches?.(".internal-embed")) lines[lines.length - 1].push(node);
  }
  const [figureLine] = lines;
  return lines.length <= 2 && figureLine.length > 0 && figureLine.every((node) => node.matches?.(".internal-embed"));
}

// Mark the figures of one rendered block, for CSS_CENTER_FIGURES
function markFigures(el) {
  for (const paragraphEl of el.querySelectorAll("p")) {
    if (isFigureParagraph(paragraphEl)) paragraphEl.classList.add(FIGURE_CLASS);
  }
}

/* Subtle callouts (both views): every callout in paler colours (2026-12-22; until then only the two gray types below), and worked
   examples and (!) remarks in gray instead of Obsidian's purple and cyan.

   Obsidian 1.16.2 app.css colours a callout from --callout-color, a CSS
   colour per type: background color-mix(... 10%, transparent), title and
   icon the full colour, a border of 1px at 5% of the colour. Here the
   background takes calloutBg % of the colour and the title and icon
   calloutTitle % of it, the rest Obsidian's muted text colour. The gray
   used to be written as "150, 155, 162", an RGB triplet: not a valid colour
   for color-mix, so the title only looked gray by falling back to the text
   colour. The padding is made even on both sides (below). .export/md2pdf.py
   (CALLOUT, CALLOUT_*_PCT) prints the default
   colours with the same default percentages: change both together. It knows
   nothing of the colours changed in the settings (calloutColors), nor of
   the corners and the border (calloutShapeRules).

   Obsidian's built-in types (2026-12-30), each with the other names
   it answers to and its colour here, all read in 1.16.2 app.css.
   settings.calloutColors holds a colour value for each type that was
   changed; the two strengths apply to it as to the others. */
const CALLOUT_GRAY = "rgb(150, 155, 162)";
const CALLOUT_TYPES = [
  { type: "note", aliases: [], color: "var(--callout-default)" },
  { type: "abstract", aliases: ["summary", "tldr"], color: "var(--callout-summary)" },
  { type: "info", aliases: [], color: "var(--callout-info)" },
  { type: "todo", aliases: [], color: "var(--callout-todo)" },
  { type: "important", aliases: [], color: CALLOUT_GRAY },
  { type: "tip", aliases: ["hint"], color: "var(--callout-tip)" },
  { type: "success", aliases: ["check", "done"], color: "var(--callout-success)" },
  { type: "question", aliases: ["help", "faq"], color: "var(--callout-question)" },
  { type: "warning", aliases: ["caution", "attention"], color: "var(--callout-warning)" },
  { type: "failure", aliases: ["fail", "missing"], color: "var(--callout-fail)" },
  { type: "danger", aliases: ["error"], color: "var(--callout-error)" },
  { type: "bug", aliases: [], color: "var(--callout-bug)" },
  { type: "example", aliases: [], color: CALLOUT_GRAY },
  { type: "quote", aliases: ["cite"], color: "var(--callout-quote)" },
];
const capitalized = (word) => word[0].toUpperCase() + word.slice(1);
const CALLOUT_COLORS_KEY = "calloutColors";

// The rules of the callout types with a colour of their own; "" when none was changed
const calloutColorRules = (settings) =>
  CALLOUT_TYPES.map(({ type, aliases }) => {
    const color = colorCss(settings[CALLOUT_COLORS_KEY]?.[type]);
    if (color === null) return "";
    const selectors = [type, ...aliases].map((name) => `.callout[data-callout="${name}"]`);
    return `\n${selectors.join(",\n")} {\n  --callout-color: ${color};\n}\n`;
  }).join("");

/* The corners and the border. The defaults are what 1.16.2 app.css gives a
   callout: --callout-radius = --radius-m, 8px; --callout-border-width =
   --border-width, 1px (.5px on some phones), at --callout-border-opacity .05.
   On its default a setting adds no rule, so Obsidian's value stays, phones
   and themes included. Any other width draws the border in the callout's full
   colour. */
const CALLOUT_RADIUS_DEFAULT = 8; // px
const CALLOUT_BORDER_WIDTH_DEFAULT = 1; // px

// The rules of a changed corner radius or border width; "" when both are on their defaults
const calloutShapeRules = ({ calloutRadius, calloutBorderWidth }) => {
  let rules = "";
  if (calloutRadius !== CALLOUT_RADIUS_DEFAULT) {
    // .cm-callout: the box around it in Live Preview, whose hover outline has the same corners (1.16.2 app.css)
    rules += `\n.callout,\n.cm-callout {\n  --callout-radius: ${calloutRadius}px;\n}\n`;
  }
  if (calloutBorderWidth !== CALLOUT_BORDER_WIDTH_DEFAULT) {
    rules += `\n.callout {\n  --callout-border-width: ${calloutBorderWidth}px;\n  --callout-border-opacity: 1;\n}\n`;
  }
  return rules;
};

const CSS_SUBTLE_CALLOUTS = (settings) => `
.callout[data-callout="example"],
.callout[data-callout="important"] {
  --callout-color: ${CALLOUT_GRAY};
}

.callout {
  background-color: color-mix(in oklch, var(--callout-color) ${settings.calloutBg}%, transparent);
  /* app.css: 12px top, right and bottom, 24px left; the text sat closer
     to the right edge than to the left one (2026-12-22) */
  --callout-padding: var(--size-4-3) var(--size-4-6);
}

.callout-title,
.callout-icon .svg-icon {
  color: color-mix(in oklch, var(--callout-color) ${settings.calloutTitle}%, var(--text-muted));
}
${calloutColorRules(settings)}${calloutShapeRules(settings)}`;

/* Status bar on Android (2026-12-22): Obsidian 1.15.1 builds the
   status bar on every platform (app.js creates the .status-bar element
   unconditionally) and hides it on mobile only with app.css
   .is-mobile .status-bar { display: none }. Showing it brings back the
   plugins' status bar buttons (font size, zoom). The CSS is empty on every
   other system (Platform.isAndroidApp).
   The bar is position: fixed at bottom 0, where the phone's bottom
   navigation bar sits (app.css: .mobile-navbar, height --navbar-height, at
   bottom 0 above the safe area), so it is lifted above it. A tablet has no
   such bar (body.is-tablet .mobile-navbar), and a phone hides it while a
   note is scrolled (.is-hidden-nav): there it stands right above the safe
   area, where Android draws its gesture line.
   Its shape is a pill with a border all around (2026-12-31, chosen
   from four pictures). Stretched down to the edge of the screen it was a tall
   gray block, since that area is higher than the bar. The sample bars on the
   settings page have the same class, so only the bar in the app's own
   container is meant. */
const CSS_ANDROID_STATUS_BAR = () => !Platform.isAndroidApp ? "" : `
.is-mobile .status-bar {
  display: flex;
}

.is-mobile .app-container .status-bar {
  bottom: calc(var(--navbar-height) + var(--safe-area-inset-bottom) + var(--size-4-1));
  inset-inline-end: var(--size-4-3);
  padding: var(--size-4-1) 10px;
  border-width: 1px;
  border-radius: 999px;
  box-shadow: var(--shadow-s);
}

body.is-tablet .app-container .status-bar,
body.is-phone.is-hidden-nav .app-container .status-bar {
  bottom: calc(var(--safe-area-inset-bottom) + var(--size-4-1));
}
`;

/* Callouts without scrollbars (2026-12-22): a callout grows as tall
   as its content and never shows a scrollbar. Obsidian 1.15.1 app.css sets
   .callout-content { overflow-x: auto } and .callout { overflow: hidden }.
   By the CSS overflow rules, auto on one axis turns the other axis from
   visible into auto, so a few pixels of vertical overflow (MathJax glyphs,
   a nested block's margin) gave the content a tiny scrollbar that caught
   touchscreen scrolling. The same app.css gives math blocks in the editor
   overflow-x: auto, hence the mjx-container line. Here everything is
   visible; on .callout the y axis is clip, which (unlike hidden) does not
   turn the x axis into auto, so a formula wider than the callout runs past
   its border instead of being cut or scrolled. */
const CSS_CALLOUT_NO_SCROLL = () => `
.callout {
  overflow-x: visible;
  overflow-y: clip;
}

.callout-content,
.callout-content .math-block > mjx-container {
  overflow: visible;
}
`;

/* Code colors (2026-12-10): code blocks in a warm palette, one
   toggle per language in the "Code colors" tab, both views. Text only:
   the block's background stays Obsidian's. Inline code is left alone, since
   the rules select only code blocks: a <pre> holding <code
   class="language-..."> in Reading view (2026-12-17: inside a blockquote
   Obsidian 1.15.1 puts the language class on <code> only, not on <pre>,
   so the rule tests the child), and in the editor the code lines class
   CodeColors tags with their language (Obsidian gives those lines none).

   Obsidian colors code through --code-* variables (Obsidian 1.15.1
   app.css), so most roles are one variable. Where its grouping differs
   from the palette's roles, a selector overrides it:
   - Reading view (Prism): class-name and builtin share --code-function
     with functions; they get the type teal. The #include line is
     "token macro property" and would take the variable color; it gets the
     keyword purple. Prism gives plain C/C++ identifiers no token, so
     CodeColors wraps them: CODE_VAR_CLASS salmon, CODE_PARAMETER_CLASS
     light gray, CODE_ENUM_MEMBER_CLASS yellow, CODE_NAMESPACE_CLASS (a
     name before ::) teal, CODE_MACRO_CLASS purple. The names Prism itself
     calls constants are macros in C/C++ (NULL, EOF, __FILE__), so they are
     purple there and yellow in the other languages.
   - Editor (CodeMirror): #include is cm-meta, which Obsidian colors like a
     comment; int/void are cm-type (purple, like the keywords);
     namespace and struct names are cm-def (teal); nullptr and true are
     cm-atom (yellow). Function names are plain cm-variable, cm-def or
     cm-property there, so CodeColors marks such a name followed by "("
     with CODE_CALL_CLASS, which also sets --code-property for a token
     span around it (that span's own rule would win over a plain color). */
/* The palette's roles. Each is a color under the "Custom colors" toggle.
   While that toggle is off, or a role is on its default or holds no valid
   color, the theme's color is used: `default` in dark mode and `light` in
   light mode (2026-12-30: the dark palette was pale on white). A
   light color is the dark one's hue, darkened until its contrast on
   Obsidian's light code background (#fafafa) is at least 5.5 to 1, 7 for
   plain text and 10 for parameters, the brightest ones in dark mode too.
   Comments have 5.8 as they are. */
const CODE_COLOR_ROLES = [
  { role: "keyword", key: "codeColorKeyword", name: "Keywords, #include, macros, built-in types", default: "#dfa0e6", light: "#8a5091" },
  { role: "func", key: "codeColorFunction", name: "Function names and calls", default: "#95c6f2", light: "#296a9e" },
  { role: "string", key: "codeColorString", name: "Strings and their escapes", default: "#9fb585", light: "#526e26" },
  { role: "variable", key: "codeColorVariable", name: "Variables, members, properties", default: "#eca88a", light: "#9a5332" },
  { role: "parameter", key: "codeColorParameter", name: "Parameters", default: "#dcdad8", light: "#413f3e" },
  { role: "type", key: "codeColorType", name: "Types, classes, namespaces", default: "#9ccbb6", light: "#017454" },
  { role: "value", key: "codeColorValue", name: "Numbers and constants", default: "#e9be74", light: "#865f04" },
  { role: "plain", key: "codeColorPlain", name: "Plain text, operators, brackets, punctuation", default: "#abb2bf", light: "#505661" },
  { role: "comment", key: "codeColorComment", name: "Comments (also italic)", default: "#5c6370" },
];
const CODE_CUSTOM_COLORS_KEY = "codeColorsCustom"; // the toggle that turns the roles' own colors on

// A role's theme color as a color value
const codeThemeColor = ({ default: dark, light = dark }) => ({ base: dark, light });

/* role -> CSS color: the saved one while custom colors are on and it is
   valid, else the theme's. The saved text of an untouched role is its
   `default`, which stands for the theme's color in both modes. */
const codePalette = (settings) =>
  Object.fromEntries(
    CODE_COLOR_ROLES.map((colorRole) => {
      const custom = settings[CODE_CUSTOM_COLORS_KEY] ? savedColor(settings, colorRole) : null;
      return [colorRole.role, colorCss(custom) ?? colorCss(codeThemeColor(colorRole))];
    })
  );

/* The languages with a toggle: key (its setting), id (the editor's line
   class), and the fence names (```cpp) that belong to it, lowercase. The
   list: the owner's (Python, C/C++, Java, JavaScript, LaTeX, Bash) plus the
   fences his notes use most (2026-12-10 count: html, php, yaml, json,
   css, dockerfile, cmake). */
const CODE_LANGUAGES = [
  { key: "codeColorsCpp", id: "cpp", name: "C/C++", fences: ["c", "cpp", "c++", "h", "hpp", "cc", "cxx"] },
  { key: "codeColorsPython", id: "python", name: "Python", fences: ["python", "py"] },
  { key: "codeColorsJava", id: "java", name: "Java", fences: ["java"] },
  {
    key: "codeColorsJs",
    id: "js",
    name: "JavaScript/TypeScript",
    fences: ["javascript", "js", "jsx", "typescript", "ts", "tsx"],
  },
  { key: "codeColorsLatex", id: "latex", name: "LaTeX", fences: ["latex", "tex", "bibtex"] },
  { key: "codeColorsShell", id: "shell", name: "Bash/shell", fences: ["bash", "sh", "shell", "zsh", "console"] },
  { key: "codeColorsHtml", id: "html", name: "HTML/XML", fences: ["html", "xml", "svg"] },
  { key: "codeColorsCss", id: "css", name: "CSS", fences: ["css", "scss"] },
  { key: "codeColorsPhp", id: "php", name: "PHP", fences: ["php"] },
  { key: "codeColorsSql", id: "sql", name: "SQL", fences: ["sql"] },
  {
    key: "codeColorsData",
    id: "data",
    name: "JSON/YAML/config",
    fences: ["json", "jsonc", "yaml", "yml", "toml", "ini"],
  },
  { key: "codeColorsBuild", id: "build", name: "Docker/CMake/nginx", fences: ["dockerfile", "docker", "cmake", "nginx"] },
];
const CODE_LINE_CLASS_PREFIX = "interface-tweaks-code-"; // + a language id, on each code line in the editor
const CODE_VAR_CLASS = "interface-tweaks-code-var"; // Reading view: a plain C/C++ name
const CODE_PARAMETER_CLASS = "interface-tweaks-code-parameter"; // Reading view: a C/C++ function's parameter
const CODE_MACRO_CLASS = "interface-tweaks-code-macro"; // Reading view: a C/C++ macro, also where it is called
const CODE_ENUM_MEMBER_CLASS = "interface-tweaks-code-enum-member"; // Reading view: a C/C++ enum's member
const CODE_NAMESPACE_CLASS = "interface-tweaks-code-namespace"; // Reading view: a plain name before ::
const CODE_CALL_CLASS = "interface-tweaks-code-call"; // editor: a name followed by (, any language
const CODE_WRAPPED_LANGUAGE = "cpp"; // Reading view: the language id whose plain names get wrapped

// The rules of one language: its code blocks in Reading view and its tagged lines in the editor
const CSS_CODE_COLORS = (language, settings) => {
  const colors = codePalette(settings);
  // Through the <code> child: a block inside a blockquote has no language class on <pre>
  const reading = language.fences.map(
    (fence) => `.markdown-rendered pre:has(> code.language-${CSS.escape(fence)})`
  );
  const editor = [`.markdown-source-view.mod-cm6 .HyperMD-codeblock.${CODE_LINE_CLASS_PREFIX}${language.id}`];
  const inReading = (inner) => reading.map((block) => `${block} ${inner}`);
  const inEditor = (inner) => editor.map((line) => `${line} ${inner}`);
  const isCpp = language.id === CODE_WRAPPED_LANGUAGE; // where Prism's constants are macros
  const rule = (selectors, declarations) => `${selectors.join(",\n")} {\n  ${declarations.join("\n  ")}\n}\n`;
  return [
    rule(
      [...reading, ...editor],
      [
        `--code-normal: ${colors.plain};`,
        `--code-comment: ${colors.comment};`,
        `--code-function: ${colors.func};`,
        `--code-keyword: ${colors.keyword};`,
        `--code-operator: ${colors.plain};`,
        `--code-property: ${colors.variable};`,
        `--code-punctuation: ${colors.plain};`,
        `--code-string: ${colors.string};`,
        `--code-value: ${colors.value};`,
      ]
    ),
    rule(
      [
        ...inReading(".token.class-name"),
        ...inReading(".token.builtin"),
        ...inReading(`.${CODE_NAMESPACE_CLASS}`),
        ...inEditor(".cm-def"),
      ],
      [`color: ${colors.type};`]
    ),
    rule(
      [
        ...inReading(".token.macro"),
        ...inReading(`.${CODE_MACRO_CLASS}`),
        ...(isCpp ? inReading(".token.constant") : []),
        ...inEditor(".cm-meta"),
        ...inEditor(".cm-type"),
      ],
      [`color: ${colors.keyword};`]
    ),
    rule([...inReading(".token.parameter"), ...inReading(`.${CODE_PARAMETER_CLASS}`)], [`color: ${colors.parameter};`]),
    rule(
      [
        ...(isCpp ? [] : inReading(".token.constant")),
        ...inReading(`.${CODE_ENUM_MEMBER_CLASS}`),
        ...inEditor(".cm-atom"),
      ],
      [`color: ${colors.value};`]
    ),
    // In the editor only CMake names carry CODE_VAR_CLASS; a token span inside the mark reads the variables
    rule(
      [...inReading(`.${CODE_VAR_CLASS}`), ...inEditor(`.${CODE_VAR_CLASS}`)],
      [`--code-normal: ${colors.variable};`, `--code-property: ${colors.variable};`, `color: ${colors.variable};`]
    ),
    rule(inEditor(`.${CODE_CALL_CLASS}`), [`--code-property: ${colors.func};`, `color: ${colors.func};`]),
    rule([...inReading(".token.comment"), ...inEditor(".cm-comment")], ["font-style: italic;"]),
  ].join("");
};

/* Paragraph numbers (2026-12-01): the number class ParagraphNumbers writes
   into data-para of each paragraph, drawn by ::before only in a note whose
   view has PARA_ON_CLASS. In Reading view the attribute sits on the <p>, in
   Live Preview on the paragraph's first .cm-line (source mode gets none).
   position: absolute takes the number out of the
   flow, so the text, its spacing and its margins do not move; right: 100%
   puts it just left of the paragraph's box, plus the gap. position:
   relative on the paragraph only anchors the number (no offsets, so it
   moves nothing). The line height is divided by the font-size ratio
   (paraNumberSize), so digits of any size sit on the paragraph's first line. */
const CSS_PARAGRAPH_NUMBERS = (settings) => `
.interface-tweaks-para-numbers-on .markdown-preview-view p[data-para],
.interface-tweaks-para-numbers-on .markdown-source-view.is-live-preview .cm-line[data-para] {
  position: relative;
}

.interface-tweaks-para-numbers-on .markdown-preview-view p[data-para]::before,
.interface-tweaks-para-numbers-on .markdown-source-view.is-live-preview .cm-line[data-para]::before {
  content: attr(data-para);
  position: absolute;
  top: 0;
  right: 100%;
  margin-right: ${settings.paraNumberGap}em;
  font-size: ${settings.paraNumberSize / 100}em;
  line-height: calc(var(--line-height-normal) * 1em / ${settings.paraNumberSize / 100});
  font-weight: 300;
  font-variant-numeric: tabular-nums;
  color: var(--text-faint);
  opacity: ${settings.paraNumberOpacity / 100};
  text-align: right;
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
}
`;

/* Hidden properties (2026-12-09): the properties named in a
   list disappear from the Properties block of every note;
   they stay in the file, so scripts still read them. Obsidian marks each
   property row with data-property-key set to the key in lowercase
   (.metadata-property, Obsidian 1.15.1 app.js), so each key gets one
   attribute selector, lowercased the same way. */

// ---- shared: css-string ----
// A text as the inside of a double-quoted CSS string: a backslash, a quote or a line break would end it early
const cssStringContent = (text) =>
  text.replace(/[\\"]/g, "\\$&").replace(/[\n\r\f]/g, (char) => `\\${char.charCodeAt(0).toString(16)} `);
// ---- end shared: css-string ----

const CSS_HIDDEN_PROPERTIES = (settings) => {
  const keys = settings.hiddenPropertyKeys.map((key) => key.toLowerCase());
  // An empty list must give no CSS: a rule with no selector would be invalid
  if (keys.length === 0) return "";
  const selectors = keys.map(
    (key) => `.metadata-property[data-property-key="${cssStringContent(key)}"]`
  );
  return `${selectors.join(",\n")} { display: none !important; }`;
};

/* The same panel on a phone or tablet, where Obsidian's buttons are tall pills
   with wide sides (1.16.2 app.css): they broke the title into three lines and
   ran out of the zoom panel (2026-12-31). */
const CSS_MOBILE_PANEL = `
.is-mobile .interface-tweaks-font-panel {
  width: 310px;
}

.is-mobile .interface-tweaks-font-panel .interface-tweaks-font-row {
  white-space: nowrap;
}

.is-mobile .interface-tweaks-font-panel .interface-tweaks-font-row button {
  height: 32px;
  padding: 0 12px;
  font-size: var(--font-ui-small);
}

.is-mobile .interface-tweaks-font-panel .interface-tweaks-font-steps button {
  padding: 6px 10px;
}

.is-mobile .interface-tweaks-font-panel input[type="range"] {
  margin: 14px 0 8px;
}
`;

/* On a phone or tablet Obsidian sizes its interface by the text's font size
   (1.16.2 app.css: .is-mobile, --font-preferred-size), so tab names, the file
   list, menus and the status bar grew with the text (2026-12-31). Here the
   four sizes of the interface keep their values at 16 px, Obsidian's default,
   with the same factors; a computer has fixed ones too. The text of a note has
   a size of its own, and the system's text scale still counts. */
const CSS_MOBILE_INTERFACE_SIZE = `
body.is-mobile {
  --font-ui-smaller: calc(16px * 0.8 * var(--preferred-text-scale, 1));
  --font-ui-small: calc(16px * 0.937 * var(--preferred-text-scale, 1));
  --font-ui-medium: calc(16px * var(--preferred-text-scale, 1));
  --font-ui-large: calc(16px * 1.2 * var(--preferred-text-scale, 1));
}
`;

/* Font size button (2026-11-11): the look of the status bar button and of
   the panel it opens (class FontSizeButton, end of file). Theme variables,
   so it follows light and dark mode. Present only while the toggle is on. */
const CSS_FONT_SIZE_PANEL = () => `${Platform.isMobile ? CSS_MOBILE_PANEL : ""}
.interface-tweaks-font-button {
  display: flex;
  align-items: center;
  gap: 4px;
}

.interface-tweaks-font-button svg {
  width: var(--icon-xs);
  height: var(--icon-xs);
}

.interface-tweaks-font-panel {
  position: fixed;
  z-index: var(--layer-popover);
  width: 250px;
  padding: 10px 12px;
  background-color: var(--background-primary);
  border: 1px solid var(--background-modifier-border);
  border-radius: var(--radius-m);
  box-shadow: var(--shadow-s);
  font-size: var(--font-ui-small);
}

.interface-tweaks-font-panel .interface-tweaks-font-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.interface-tweaks-font-panel input[type="range"] {
  width: 100%;
  margin: 8px 0 4px;
}

/* Up/down arrows (2026-12-01): a column on the left of the panel,
   the title, reset and slider to their right */
.interface-tweaks-font-panel .interface-tweaks-font-body {
  display: flex;
  align-items: center;
  gap: 10px;
}

.interface-tweaks-font-panel .interface-tweaks-font-steps {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.interface-tweaks-font-panel .interface-tweaks-font-steps button {
  height: auto;
  padding: 2px 6px;
}

/* min-width 0 lets the slider shrink to the space left by the arrows */
.interface-tweaks-font-panel .interface-tweaks-font-main {
  flex: 1;
  min-width: 0;
}
`;

/* Zoom button (2026-11-13): the same look as the font size button and panel,
   under its own class names, so each works while the other's toggle is off. */
const CSS_ZOOM_PANEL = () =>
  CSS_FONT_SIZE_PANEL().replaceAll("interface-tweaks-font", "interface-tweaks-zoom") +
  `
/* Room between the slider and the preset buttons (2026-11-13: they touched) */
.interface-tweaks-zoom-panel .interface-tweaks-zoom-row {
  margin-top: 12px;
}
/* An image tab: the picture can be dragged (ZoomButton.startPan) */
.workspace-leaf-content[data-type="image"] .image-container img {
  cursor: grab;
}
.workspace-leaf-content[data-type="image"] .interface-tweaks-panning .image-container img {
  cursor: grabbing;
}
`;

/* Git menu (2026-12-01): the panel has the font size panel's look under its
   own class names (class GitMenu, end of file), its actions one per line. */
/* Character count on hover (2026-12-01): the word count core plugin
   fills its status bar item with two segments, words then characters
   (1.15.1 app.js: wordEl, then charEl, both span.status-bar-item-segment),
   so the second one is the character count.
   In light mode the tooltip is light (2026-12-31): Obsidian's own are
   dark in both modes (1.16.2 app.css: --tooltip-color #FAFAFA). The arrow
   takes its color from --background-modifier-message, here the border's. */
const WORD_COUNT_TOOLTIP_CLASS = "interface-tweaks-word-count-tooltip";
const CSS_WORD_COUNT_DETAILS = () => `
.status-bar-item.plugin-word-count .status-bar-item-segment:nth-child(2) {
  display: none;
}

.theme-light .tooltip.${WORD_COUNT_TOOLTIP_CLASS} {
  --background-modifier-message: var(--background-modifier-border-hover);
  background-color: var(--background-primary);
  border: 1px solid var(--background-modifier-border-hover);
  color: var(--text-normal);
}
`;

const CSS_GIT_MENU = () =>
  CSS_FONT_SIZE_PANEL().replaceAll("interface-tweaks-font", "interface-tweaks-git") +
  `
.interface-tweaks-git-panel .interface-tweaks-git-actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
}

.interface-tweaks-git-panel .interface-tweaks-git-actions button {
  justify-content: flex-start;
  gap: 8px;
}

.interface-tweaks-git-panel .interface-tweaks-git-actions svg {
  width: var(--icon-xs);
  height: var(--icon-xs);
}
`;

const ACCENT_COLOR = "var(--interactive-accent)"; // as viewportFrameRules writes it

/* Viewport marker in PDF thumbnails (2026-12-01): the look of the marker
   class PdfViewportMarkers (end of file) puts in a thumbnail. Its position
   and size come from the code, in % of the thumbnail. A thumbnail is
   position: relative with a content-box border (Obsidian 1.15.1 app.css),
   so the % map onto the page image. pointer-events: none lets clicks reach
   the thumbnail link under it. Opacity, border, fill and bar width at the
   strength slider: viewportMarkerLook (shared block above). A color of its
   own (2026-12-30) takes the accent's place in the finished rules, so
   it may itself be made from the accent; set as --interactive-accent, such
   a color would refer to itself and have no value (CSS Variables 1). */
const CSS_PDF_VIEWPORT_MARKER = (settings) => {
  const look = viewportMarkerLook(settings.pdfViewportMarkerStrength);
  const { opacity, bar } = look;
  const css = `
.interface-tweaks-viewport-marker {
  position: absolute;
  box-sizing: border-box;
  pointer-events: none;
  opacity: ${opacity};
}

.interface-tweaks-viewport-marker.mod-frame {
  ${viewportFrameRules(look)}
}

.interface-tweaks-viewport-marker.mod-bar {
  left: 0;
  width: ${bar}px;
  background-color: ${ACCENT_COLOR};
}
`;
  const color = colorCss(settings.pdfViewportMarkerColor);
  return color === null ? css : css.replaceAll(ACCENT_COLOR, () => color);
};

// ---- shared: core-plugin ----
/* A core plugin, on. id = its key in .obsidian/core-plugins.json.
   app.internalPlugins.getEnabledPluginById returns the plugin only while it
   is on (internal, Obsidian 1.15.1 app.js). */
const corePlugin = (id, name) => ({
  id,
  text: `the core ${name} plugin`,
  isMet: (app) => !!app.internalPlugins.getEnabledPluginById(id),
});
// ---- end shared: core-plugin ----

/* File colors (2026-12-26): rules color the rows of the file
   explorer. A rule is { target, color }, color being a color value
   (colorParts); its target is a tag (#moc, nested tags included), a folder
   (projects/, its own row and all in it) or one file (projects/note.md). The
   most specific rule wins: a file's
   own, then a tag's, then the deepest folder's; between two tags, the later
   one, the only case where the order of the rules matters. "Set color" in the explorer's right-click menu writes the same rules.

   Obsidian 1.16.2 (app.js, app.css): a row is .nav-file-title or
   .nav-folder-title with its path in data-path, and takes its text color
   from the --nav-item-color variables. The rules set those variables on the
   row, so the look of a dragged row stays Obsidian's. CSS cannot see tags,
   so the colored paths of the tag rules are kept in a map, updated when a
   note's metadata changes. */
const FILE_COLOR_RULES_KEY = "fileColorRules";
const FILE_COLOR_STATES = ["", "-hover", "-active", "-selected"]; // endings of --nav-item-color, one per row state
const FILE_COLOR_ICON = "palette";
const FILE_EXPLORER_MENU = "file-explorer-context-menu"; // the menu events' source for the file explorer

/* The rules as saved until 3.10.0, "target = color; target = color", as
   [{ target, color }]. A color holds no "=" or ";", so a path may contain
   either and still be read whole. */
function parseFileColorRules(text) {
  const rulePattern = /([^\s;][^]*?)\s*=\s*([^=;\s][^=;]*?)\s*(?:;|$)/g;
  return [...String(text || "").matchAll(rulePattern)].map(([, target, color]) => ({
    target: target.replace(/^\/+/, ""),
    color,
  }));
}

const isTagRule = (rule) => rule.target.startsWith("#");
const isFolderRule = (rule) => rule.target.endsWith("/");

/* The rules with a valid color, that color as CSS. The functions that color
   rows (tagRuleColor, fileColorCss) work on these, not on the saved ones. */
const usableFileColorRules = (settings) =>
  settings[FILE_COLOR_RULES_KEY].map(({ target, color }) => ({ target, color: colorCss(color) })).filter(
    (rule) => rule.color !== null
  );

// The color the tag rules give a note with these tags ("#moc", ...), or null; #moc also covers #moc/course
function tagRuleColor(rules, tags) {
  const lowerTags = tags.map((tag) => tag.toLowerCase());
  const matching = rules.filter((rule) => {
    const ruleTag = rule.target.toLowerCase();
    return isTagRule(rule) && lowerTags.some((tag) => tag === ruleTag || tag.startsWith(`${ruleTag}/`));
  });
  return matching.at(-1)?.color ?? null;
}

// The rules after a file or folder moved from oldPath to newPath
function renameInFileColorRules(rules, oldPath, newPath) {
  const oldFolder = `${oldPath}/`;
  return rules.map((rule) => {
    if (isTagRule(rule)) return rule;
    if (rule.target === oldPath) return { ...rule, target: newPath };
    if (!rule.target.startsWith(oldFolder)) return rule;
    return { ...rule, target: `${newPath}/${rule.target.slice(oldFolder.length)}` };
  });
}

/* The CSS of all rules. Every selector has the same weight, so the last one
   wins: folders from the outermost in, then tagColors (path -> color, from
   the tag rules), then single files. */
function fileColorCss(rules, tagColors) {
  const rowsWith = (attribute) => `:is(.nav-file-title, .nav-folder-title)[data-path${attribute}]`;
  const rowsAt = (path) => rowsWith(`="${cssStringContent(path)}"`);
  const colorRows = (selector, color) =>
    `${selector} { ${FILE_COLOR_STATES.map((state) => `--nav-item-color${state}: ${color};`).join(" ")} }`;

  const folders = rules.filter((rule) => !isTagRule(rule) && isFolderRule(rule));
  folders.sort((first, second) => first.target.length - second.target.length);
  const files = rules.filter((rule) => !isTagRule(rule) && !isFolderRule(rule));
  return [
    ...folders.map(({ target, color }) =>
      colorRows(`${rowsAt(target.slice(0, -1))}, ${rowsWith(`^="${cssStringContent(target)}"`)}`, color)
    ),
    ...[...tagColors].map(([path, color]) => colorRows(rowsAt(path), color)),
    ...files.map(({ target, color }) => colorRows(rowsAt(target), color)),
  ].join("\n");
}

/* Before the paths in the preview of "Set color": its CSS must not reach the
   rows of the real file explorer, which change only on Save */
const FILE_COLOR_PREVIEW_FOLDER = "interface-tweaks-preview/";
const FILE_COLOR_PREVIEW_TARGETS = 4; // rows of a larger selection are not shown

/* A target typed in the settings, as saved: a tag with its #, a folder with
   a slash at its end, also when typed without one; "" for nothing usable */
function cleanRuleTarget(text, { app }) {
  const target = text.trim();
  if (target.startsWith("#")) return target.length > 1 ? target : "";
  const path = target.replace(/^\/+|\/+$/g, "");
  if (path === "") return "";
  const isFolder = target.endsWith("/") || app.vault.getFolderByPath(path) !== null;
  return isFolder ? `${path}/` : path;
}

// What a rule's row in the settings says under its target
function describeRule({ target }, { app }) {
  if (target.startsWith("#")) return "Tag";
  const isFolder = target.endsWith("/");
  const isInVault = app.vault.getAbstractFileByPath(isFolder ? target.slice(0, -1) : target) !== null;
  return `${isFolder ? "Folder" : "File"}${isInVault ? "" : ", not in this vault"}`;
}

const baseName = (path) => path.slice(path.lastIndexOf("/") + 1);
const noteName = (path) => baseName(path).replace(/\.md$/, ""); // the file explorer leaves .md out

/* The rows of the targets in the window that sets their color; under a folder
   also a note, since its color covers what is in it. A tag has no row of its
   own: a note stands for those that carry it. */
function addFileColorPreviewRows(previewEl, targets) {
  for (const target of targets) {
    const path = FILE_COLOR_PREVIEW_FOLDER + target;
    if (target.startsWith("#")) {
      addExplorerRow(previewEl, path, `A note with ${target}`);
    } else if (target.endsWith("/")) {
      addExplorerRow(previewEl, path.slice(0, -1), baseName(target.slice(0, -1)), { isFolder: true });
      addExplorerRow(previewEl, `${path}note.md`, "A note in it", { depth: 1 });
    } else {
      addExplorerRow(previewEl, path, noteName(target));
    }
  }
}

// The ColorWindow options that show targets (as in the rules) in the picked color
function fileColorWindowOptions(targets) {
  const shownTargets = targets.slice(0, FILE_COLOR_PREVIEW_TARGETS);
  return {
    title: targets.length === 1 ? `Color of ${targets[0]}` : `Color of ${targets.length} items`,
    drawPreview: (boxEl) => {
      addFileColorPreviewRows(boxEl, shownTargets);
      const styleEl = boxEl.createEl("style");
      const show = (color) => {
        const rules = shownTargets.map((target) => ({ target: FILE_COLOR_PREVIEW_FOLDER + target, color }));
        styleEl.textContent = fileColorCss(rules, new Map());
      };
      return { show };
    },
  };
}

class FileColors {
  constructor(plugin) {
    this.plugin = plugin;
    this.styleEl = null; // in the page while on
    this.stopListening = []; // one function per listener, while on
    this.savedRules = null; // the array in the settings the rules below were read from
    this.rules = []; // the rules with a valid color
    this.tagColors = new Map(); // note path -> color, from the tag rules
  }

  // Called on every settings change: the rules are read again only when they changed, which makes a new array
  setEnabled(enabled) {
    if (enabled && !this.styleEl) this.start();
    if (!enabled && this.styleEl) this.stop();
    const { settings } = this.plugin;
    if (!enabled || settings[FILE_COLOR_RULES_KEY] === this.savedRules) return;
    this.savedRules = settings[FILE_COLOR_RULES_KEY];
    this.rules = usableFileColorRules(settings);
    this.scanTags();
  }

  start() {
    this.styleEl = document.createElement("style");
    this.styleEl.id = `${STYLE_ID_PREFIX}fileColors`;
    document.head.appendChild(this.styleEl);

    const { workspace, vault, metadataCache } = this.plugin.app;
    const listen = (source, event, handler) => {
      const ref = source.on(event, handler);
      this.stopListening.push(() => source.offref(ref));
    };
    listen(metadataCache, "changed", (file, _text, cache) => this.updateTags(file.path, cache));
    // At startup the plugin can run before the note index is loaded: scan once more when it is
    let indexScanned = false;
    listen(metadataCache, "resolved", () => {
      if (indexScanned) return;
      indexScanned = true;
      this.scanTags();
    });
    listen(vault, "rename", (file, oldPath) => this.followRename(file.path, oldPath));
    listen(workspace, "file-menu", (menu, file, source) => this.addMenuItem(menu, [file], source));
    listen(workspace, "files-menu", (menu, files, source) => this.addMenuItem(menu, files, source));
  }

  stop() {
    for (const stopOne of this.stopListening) stopOne();
    this.stopListening = [];
    this.styleEl.remove();
    this.styleEl = null;
    this.savedRules = null; // turned on again: read the rules and the tags afresh
  }

  draw() {
    this.styleEl.textContent = fileColorCss(this.rules, this.tagColors);
  }

  tagColorOf(cache) {
    return cache ? tagRuleColor(this.rules, getAllTags(cache) ?? []) : null;
  }

  // Every note's color from the tag rules; without a tag rule no note is looked at
  scanTags() {
    this.tagColors.clear();
    if (this.rules.some(isTagRule)) {
      const { vault, metadataCache } = this.plugin.app;
      for (const file of vault.getMarkdownFiles()) {
        const color = this.tagColorOf(metadataCache.getFileCache(file));
        if (color) this.tagColors.set(file.path, color);
      }
    }
    this.draw();
  }

  // One note changed: redraw only if its color did
  updateTags(path, cache) {
    const color = this.tagColorOf(cache);
    if (color === (this.tagColors.get(path) ?? null)) return;
    if (color) this.tagColors.set(path, color);
    else this.tagColors.delete(path);
    this.draw();
  }

  // Obsidian reports a renamed folder and each file in it, so every path arrives here
  followRename(newPath, oldPath) {
    const tagColor = this.tagColors.get(oldPath);
    if (tagColor) {
      this.tagColors.delete(oldPath);
      this.tagColors.set(newPath, tagColor);
      this.draw();
    }
    const rules = this.plugin.settings[FILE_COLOR_RULES_KEY];
    const renamed = renameInFileColorRules(rules, oldPath, newPath);
    if (renamed.some((rule, index) => rule !== rules[index])) this.saveRules(renamed);
  }

  // Save all rules, also those with an invalid color; the settings page lists them, so it is drawn again if open
  saveRules(rules) {
    const { plugin } = this;
    plugin.settings[FILE_COLOR_RULES_KEY] = rules;
    plugin
      .save()
      .then(() => plugin.settingTab?.update())
      .catch((error) => console.error(`${plugin.manifest.name}: could not save`, error));
  }

  addMenuItem(menu, files, source) {
    if (source !== FILE_EXPLORER_MENU) return;
    // The vault's root has no row to color (a right-click on the empty space under the files)
    const targets = files
      .filter((file) => file.path !== "/")
      .map((file) => (file instanceof TFolder ? `${file.path}/` : file.path));
    if (targets.length === 0) return;
    menu.addItem((item) =>
      item
        .setTitle("Set color")
        .setIcon(FILE_COLOR_ICON)
        .onClick(() => this.askColor(targets))
    );
  }

  // The color window for some targets; nothing is saved for a new one before Save
  askColor(targets) {
    const savedRules = () => this.plugin.settings[FILE_COLOR_RULES_KEY];
    const current = savedRules().find((rule) => targets.includes(rule.target))?.color ?? null;
    const setColor = (color) => {
      const rules = savedRules().filter((rule) => !targets.includes(rule.target));
      if (color !== null) rules.push(...targets.map((target) => ({ target, color })));
      this.saveRules(rules);
    };
    const options = {
      ...fileColorWindowOptions(targets),
      value: current,
      removeText: "Remove color",
      onRemove: current === null ? null : () => setColor(null),
      onSave: setColor,
    };
    new ColorWindow(this.plugin.app, options).open();
  }
}

// ---- shared: css-path ----
/* A path as a CSS string value: a backslash or a double quote would end it
   early, and a line break makes the whole rule invalid */
const cssString = (text) => {
  const escaped = text
    .replace(/[\\"]/g, "\\$&")
    .replace(/[\n\r\f]/g, (char) => `\\${char.charCodeAt(0).toString(16)} `);
  return `"${escaped}"`;
};
// ---- end shared: css-path ----

/* Folders or files hidden from the file explorer. kind: "folder" or "file",
   as in Obsidian's classes; entries: as saved in a list of HIDDEN_LIST. A
   row's data-path is its vault path: "<name>" at the root, "<parent>/<name>"
   anywhere below. CSS only: what is hidden stays on disk, so links, embeds
   and search keep working (2026-12-01). */
const CSS_HIDDEN_ROWS = (kind, entries) => {
  if (entries.length === 0) return "";
  const row = (match) => `.nav-${kind}:has(> .nav-${kind}-title[data-path${match}])`;
  const selectors = entries.map((entry) =>
    isHiddenPath(entry)
      ? row(`=${cssString(hiddenPath(entry))}`)
      : `${row(`=${cssString(entry)}`)}, ${row(`$=${cssString(`/${entry}`)}`)}`
  );
  return hide(selectors.join(", "))();
};

/* An entry of the hidden folders or files: with a slash it is one vault path,
   without one a name, hidden at any depth. with only a slash before it, the
   one of that name at the root. */
const isHiddenPath = (entry) => entry.includes("/");
const hiddenPath = (entry) => entry.replace(/^\//, "");

// The slash at the start stays only where it tells a path at the root from a name
function cleanHiddenEntry(text) {
  const entry = text.trim().replace(/\/+/g, "/").replace(/\/$/, "");
  return isHiddenPath(hiddenPath(entry)) ? hiddenPath(entry) : entry;
}

// What the two lists share. noun: "folder" or "file"; getAll(vault): all of that kind in the vault
const HIDDEN_LIST = (noun, getAll) => ({
  clean: cleanHiddenEntry,
  choices: ({ app }) => {
    const entries = getAll(app.vault).flatMap(({ name, path }) => [name, cleanHiddenEntry(`/${path}`)]);
    return [...new Set(entries)];
  },
  placeholder: `Name or path of a ${noun}`,
  addText: `Type or choose a ${noun} first.`,
  emptyText: `No ${noun}s yet.`,
  describe: (entry, { app }) => {
    const isPath = isHiddenPath(entry);
    const isMatch = ({ name, path }) => (isPath ? path === hiddenPath(entry) : name === entry);
    if (!getAll(app.vault).some(isMatch)) return "Not in this vault";
    return isPath ? `Only this ${noun}` : `Every ${noun} with this name`;
  },
});

const EDITING_TOOLBAR_PLUGIN = communityPlugin("editing-toolbar", "Editing Toolbar");
const GIT_PLUGIN = communityPlugin("obsidian-git", "Git");
const DOCX_PART = { ...communityPlugin("docxer", "Docxer"), part: "docx" };
const EPUB_PART = { ...communityPlugin("obsidian-epub-plugin", "ePub Reader"), part: "epub" };
const BACKLINKS_CORE = corePlugin("backlink", "Backlinks");
const PROPERTIES_CORE = corePlugin("properties", "Properties");
const OUTGOING_LINKS_CORE = corePlugin("outgoing-link", "Outgoing links");
const SYNC_CORE = corePlugin("sync", "Sync");
const WORD_COUNT_CORE = corePlugin("word-count", "Word count");

/* ---- The examples of the settings pages (`preview` in GROUPS) ---- */

/* Keep an example as tall as it has been, so the settings under it do not
   move while its parts come and go with their toggles */
function keepHeight(el) {
  el.style.minHeight = `${el.offsetHeight}px`;
}

/* A rendered note. What is CSS alone follows the settings by itself; the
   note is rendered again only when a setting that our post-processors
   read (hyphenation, the C/C++ names) has changed (hyphSignature). It is in no
   folder, so it is hyphenated in the "Language of other notes". */
function drawRenderedNote(plugin, sampleEl, markdown) {
  const viewEl = createSampleNote(sampleEl);
  let component = null; // of the note shown now (renderSampleBlocks)
  let signature = null; // the settings it was rendered with
  let rendering = null; // the promise of the last render
  let isReleased = false;

  const render = async (wanted) => {
    const rendered = await renderSampleBlocks(plugin.app, markdown);
    // Left, or changed again, while this was rendering
    if (isReleased || wanted !== signature) {
      rendered.component.unload();
      return;
    }
    fillSampleNote(viewEl, rendered.blockEls);
    component?.unload();
    component = rendered.component;
  };

  return {
    refresh: () => {
      const wanted = plugin.hyphSignature();
      if (wanted !== signature) {
        signature = wanted;
        rendering = render(wanted);
      }
      return rendering;
    },
    release: () => {
      isReleased = true;
      component?.unload();
    },
  };
}

/* An example with a small version of its own, for a scrolled page (`stays`):
   drawFull and drawSmall draw in an element each and return { refresh, release },
   both optional, or nothing. The box's height goes from one to the other as
   the example shrinks; what is in it switches at one point of the way, with a short
   fade, so it is never half transparent for longer. */
const TWO_SIZES_SWITCH = 0.35; // of the way: before it, the full one is cut a little at its lower end
const TWO_SIZES_FADE_MS = 160;

function drawTwoSizes(sampleEl, drawFull, drawSmall) {
  const boxEl = sampleEl.createDiv();
  boxEl.style.position = "relative";
  const fullEl = boxEl.createDiv();
  const smallEl = boxEl.createDiv();
  Object.assign(smallEl.style, { position: "absolute", top: "0", insetInline: "0", zoom: String(SMALL_EXAMPLE_ZOOM) }); // takes no room while hidden
  const parts = [drawFull(fullEl) ?? {}, drawSmall(smallEl) ?? {}];
  let share = 0;

  // On mobile the box fades as a whole (keepInView)
  if (!Platform.isMobile) for (const el of [fullEl, smallEl]) el.style.transition = `opacity ${TWO_SIZES_FADE_MS}ms, visibility ${TWO_SIZES_FADE_MS}ms`;
  const setShown = (el, isShown) => Object.assign(el.style, { opacity: isShown ? "1" : "0", visibility: isShown ? "" : "hidden" });
  const shrink = (newShare) => {
    share = newShare;
    const isFull = share === 0;
    const smallHeight = smallEl.getBoundingClientRect().height; // offsetHeight leaves its zoom out
    const height = isFull ? "" : `${sizeBetween(fullEl.offsetHeight, smallHeight, share)}px`;
    Object.assign(boxEl.style, { height, overflow: isFull ? "" : "clip" });
    setShown(fullEl, share < TWO_SIZES_SWITCH);
    setShown(smallEl, share >= TWO_SIZES_SWITCH);
  };
  const refresh = async () => {
    await Promise.all(parts.map((part) => part.refresh?.()));
    shrink(share); // a setting can change the height of either
  };
  const release = () => {
    for (const part of parts) part.release?.();
  };
  shrink(0);
  return { refresh, release, shrink };
}

// Rendered notes side by side, a column each. columns: CSS grid columns;
// withMargins: false leaves a note's side margins out
function drawNoteColumns(plugin, sampleEl, markdowns, columns, { withMargins = true } = {}) {
  const gridEl = sampleEl.createDiv();
  Object.assign(gridEl.style, { display: "grid", gridTemplateColumns: columns, gap: "var(--size-4-3)", alignItems: "start" });
  const notes = markdowns.map((markdown) => {
    const columnEl = gridEl.createDiv();
    columnEl.style.minWidth = "0";
    const note = drawRenderedNote(plugin, columnEl, markdown);
    if (!withMargins) columnEl.querySelector(".markdown-preview-view").style.paddingInline = "0";
    return note;
  });
  return {
    refresh: () => Promise.all(notes.map((note) => note.refresh())),
    release: () => notes.forEach((note) => note.release()),
  };
}

/* The width of the text column in a tab, drawn to scale (2026-12-30):
   the example's own box is narrower than the narrowest column, so the slider
   changes nothing in it. The width is read from the page, so it is
   Obsidian's own while Wider text is off. */
const WIDTH_SAMPLE_TAB_PX = 1200; // the tab it stands for: the widest column (1100) and its margins fit
const WIDTH_SAMPLE_LINES = ["100%", "100%", "60%"]; // the drawn lines of text, the last one short

function drawTextWidthSample(sampleEl) {
  const tabEl = sampleEl.createDiv();
  Object.assign(tabEl.style, { border: "1px solid var(--background-modifier-border)", borderRadius: "var(--radius-s)" });
  const columnEl = tabEl.createDiv();
  Object.assign(columnEl.style, { margin: "0 auto", paddingBlock: "var(--size-4-2)", display: "grid", gap: "var(--size-4-1)" });
  for (const width of WIDTH_SAMPLE_LINES) {
    Object.assign(columnEl.createDiv().style, { width, height: "3px", backgroundColor: "var(--text-faint)" });
  }
  const captionEl = sampleEl.createDiv({ cls: "setting-item-description" });
  Object.assign(captionEl.style, { textAlign: "center", marginBottom: "var(--size-4-4)" });
  return () => {
    const width = parseFloat(tabEl.win.getComputedStyle(tabEl).getPropertyValue("--file-line-width"));
    columnEl.style.width = `${(width / WIDTH_SAMPLE_TAB_PX) * 100}%`;
    captionEl.setText(`To scale: ${width} px of text in a tab ${WIDTH_SAMPLE_TAB_PX} px wide`);
  };
}

function drawTextSample(plugin, sampleEl) {
  const drawFull = (el) => {
    const refreshWidth = drawTextWidthSample(el);
    const note = drawRenderedNote(plugin, el, TEXT_SAMPLE);
    const refresh = () => {
      refreshWidth();
      return note.refresh();
    };
    return { refresh, release: note.release };
  };
  // The column's width beside its caption, then plain text and math side by side
  const drawSmall = (el) => {
    const widthEl = el.createDiv();
    const refreshWidth = drawTextWidthSample(widthEl);
    const [tabEl, captionEl] = widthEl.children;
    Object.assign(widthEl.style, { display: "flex", alignItems: "center", gap: "var(--size-4-3)", marginBottom: "var(--size-4-2)" });
    tabEl.style.flex = "1";
    captionEl.style.marginBottom = "0";
    const notes = drawNoteColumns(plugin, el, [TEXT_SAMPLE_SMALL_PROSE, TEXT_SAMPLE_SMALL_MATH], "3fr 2fr");
    const refresh = () => {
      refreshWidth();
      return notes.refresh();
    };
    return { refresh, release: notes.release };
  };
  return drawTwoSizes(sampleEl, drawFull, drawSmall);
}

const TEXT_SAMPLE = [
  "Justified paragraphs have two straight edges, and hyphenation keeps the spaces between words even: characteristically long words, such as internationalization or responsibilities, are split at the end of a line.",
  "The space between two plain paragraphs has a slider of its own.",
  "So has the space around inline math, such as $A = \\pi r^2$, and around a formula:",
  "$$\\int_0^1 x^2 \\, dx = \\frac{1}{3}$$",
].join("\n\n");
const TEXT_SAMPLE_SMALL_PROSE = [
  "Characteristically long words, such as internationalization, are split at the end of a line.",
  "The next paragraph.",
].join("\n\n");
// A formula of one line: a taller one would make the whole example taller
const TEXT_SAMPLE_SMALL_MATH = ["Math in a line, $A = \\pi r^2$:", "$$x^2 + y^2 = r^2$$"].join("\n\n");

/* The callouts have an example of their own: the settings for them are far
   under the text's, and the example in view is the last one passed (keepInView).
   Each text fits on one line: a justified line that wraps in so narrow a
   callout gets wide gaps (2026-12-31) */
const CALLOUT_SAMPLES = [
  "> [!note] Note\n> In the color of its type.",
  "> [!example] Example\n> Gray with subtle callouts.",
];

function drawCalloutSample(plugin, sampleEl) {
  const notes = drawNoteColumns(plugin, sampleEl, CALLOUT_SAMPLES, "1fr 1fr", { withMargins: false });
  // On a phone or tablet they do wrap: there this example alone is not justified (2026-12-31)
  const alignLeft = () => {
    for (const paragraphEl of sampleEl.querySelectorAll("p")) paragraphEl.style.setProperty("text-align", "start", "important");
  };
  const refresh = async () => {
    await notes.refresh();
    if (Platform.isMobile) alignLeft();
  };
  return { refresh, release: notes.release };
}

// A plain drawing in the figure's place, gray so it suits light and dark mode
const FIGURE_SAMPLE_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" fill="none" stroke="#8a8f98" stroke-width="4">',
  '<rect x="2" y="2" width="476" height="266" rx="8"/>',
  '<path d="M60 220V50M60 220H430"/><path d="M60 200C170 200 190 80 290 80S390 130 420 60" stroke-width="6"/>',
  "</svg>",
].join("");
// The same, low: for the small version
const FIGURE_SAMPLE_LOW_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="96" fill="none" stroke="#8a8f98" stroke-width="3">',
  '<rect x="2" y="2" width="476" height="92" rx="8"/>',
  '<path d="M40 80V16M40 80H440"/><path d="M40 74C170 74 190 28 290 28S390 48 430 20" stroke-width="4"/>',
  "</svg>",
].join("");
const FIGURE_SAMPLE_CAPTION = "Figure 1. A curve";
const FIGURE_SAMPLE_TEXT = [
  "This figure is written ![[figure.svg|left]] in the note. With |right instead of |left it stands on the other side. The caption goes on the next line.",
  "The two sliders set how much of the width the figure gets and how far the text stays from it. With the tweak off, the figure is a block of its own, with the text under it.",
];
const FIGURE_SAMPLE_SMALL_TEXT = ["Written ![[figure.svg|left]] or |right. The sliders set the figure's width and its distance from this text."];

// ![[figure.svg|left]] with its caption, as Reading view builds it (1.16.2 app.js), then text
function drawSideFigure(sampleEl, svg, texts) {
  const viewEl = createSampleNote(sampleEl);
  const figureEl = createEl("p");
  figureEl
    .createSpan({ cls: "internal-embed media-embed image-embed is-loaded", attr: { alt: "left" } })
    .createEl("img", { attr: { alt: "left", src: `data:image/svg+xml,${encodeURIComponent(svg)}` } });
  figureEl.createEl("br");
  figureEl.append(FIGURE_SAMPLE_CAPTION);
  fillSampleNote(viewEl, [figureEl, ...texts.map((text) => createEl("p", { text }))]);
}

const drawSideFigureSample = (_plugin, sampleEl) =>
  drawTwoSizes(
    sampleEl,
    (el) => drawSideFigure(el, FIGURE_SAMPLE_SVG, FIGURE_SAMPLE_TEXT),
    (el) => drawSideFigure(el, FIGURE_SAMPLE_LOW_SVG, FIGURE_SAMPLE_SMALL_TEXT)
  );

const CODE_SAMPLE = [
  "```cpp",
  "#include <string>",
  "// Adds two numbers",
  "int add(int first, int second) {",
  '    std::string name = "sum";',
  "    return first + second + 10;",
  "}",
  "```",
  "",
  "```python",
  "def greet(name):  # a comment",
  '    print("Hello", name, 42)',
  "```",
  "",
  "```bash",
  'for file in *.txt; do echo "$file"; done',
  "```",
].join("\n");

/* The preview of a role's color: a sample with every role, in a language of
   its own (CODE_PREVIEW_FENCE), so the draft palette's CSS reaches no real
   code block. */
const CODE_PREVIEW_FENCE = "interface-tweaks-preview";
const CODE_PREVIEW_SAMPLE = [
  "```cpp",
  "#include <string>",
  "int add(int n) { // comment",
  '  std::string s = "sum";',
  "  return n + 10;",
  "}",
  "```",
  "",
  "```js",
  "function greet(name) {}",
  "```",
].join("\n");

function drawCodeColorPreview(boxEl, plugin, key) {
  const styleEl = boxEl.createEl("style");
  const viewEl = createSampleNote(boxEl);
  viewEl.style.paddingInline = "0"; // the box is narrow, and has a space of its own
  let component = null; // of the rendered sample
  let isReleased = false;
  const render = async () => {
    const rendered = await renderSampleBlocks(plugin.app, CODE_PREVIEW_SAMPLE);
    if (isReleased) {
      rendered.component.unload();
      return;
    }
    component = rendered.component;
    fillSampleNote(viewEl, rendered.blockEls);
    // Close together: both modes have to fit in the window (fitPreviewDialog)
    viewEl.querySelectorAll("pre").forEach((preEl, index) => {
      Object.assign(preEl.style, { margin: "0", padding: "var(--size-4-2) var(--size-4-3)" });
      Object.assign(preEl.parentElement.style, { margin: index === 0 ? "0" : "var(--size-4-2) 0 0" });
    });
    for (const codeEl of viewEl.querySelectorAll("pre > code")) {
      const isCpp = codeEl.classList.contains("language-cpp");
      codeEl.classList.remove("language-cpp", "language-js");
      codeEl.classList.add(`language-${CODE_PREVIEW_FENCE}`);
      // The plain C/C++ names, also while the C/C++ toggle is off
      if (isCpp) plugin.codeColors.wrapHighlighted(codeEl);
    }
  };
  render().catch((error) => console.error(`${plugin.manifest.name}: could not draw the preview`, error));
  return {
    show: (color) => {
      const settings = { ...plugin.settings, [CODE_CUSTOM_COLORS_KEY]: true, [key]: color };
      styleEl.textContent = CSS_CODE_COLORS({ id: CODE_PREVIEW_FENCE, fences: [CODE_PREVIEW_FENCE] }, settings);
    },
    release: () => {
      isReleased = true;
      component?.unload();
    },
  };
}

/* The preview of a callout type's color: a callout as Obsidian builds it
   (1.16.2 app.js), colored by the page's CSS from its own --callout-color */
function drawCalloutPreview(boxEl, type) {
  const calloutEl = boxEl.createDiv({ cls: "markdown-rendered" }).createDiv({ cls: "callout", attr: { "data-callout": type } });
  calloutEl.style.margin = "0";
  const titleEl = calloutEl.createDiv({ cls: "callout-title" });
  const iconEl = titleEl.createDiv({ cls: "callout-icon" });
  setIcon(iconEl, calloutEl.win.getComputedStyle(calloutEl).getPropertyValue("--callout-icon").trim());
  titleEl.createDiv({ cls: "callout-title-inner", text: capitalized(type) });
  calloutEl.createDiv({ cls: "callout-content" }).createEl("p", { text: "The text of the callout." });
  return { show: (color) => calloutEl.style.setProperty("--callout-color", color) };
}

const PARAGRAPH_SAMPLE = [
  "Every paragraph has its number in the margin, outside the text.",
  "The size, the gap and the opacity of the numbers follow the sliders below.",
];

function drawParagraphNumbersSample(plugin, sampleEl) {
  sampleEl.classList.add(PARA_ON_CLASS); // as on a tab whose numbers are shown
  const viewEl = createSampleNote(sampleEl);
  viewEl.style.paddingInlineStart = "4em"; // room for the widest gap
  const paragraphs = PARAGRAPH_SAMPLE.map((text, index) => createEl("p", { text, attr: { [PARA_ATTR]: String(index + 1) } }));
  fillSampleNote(viewEl, paragraphs);
}

/* The top of a note with its properties, twice: as it opens, folded while
   Collapse properties is on, and unfolded, where the hidden ones are missed.
   The elements are Obsidian's (1.16.2 app.js), so the CSS of the tweak hides
   the properties here too. The first few names of the list are among them. */
const PROPERTY_SAMPLE = [
  ["tags", "example", "lucide-tags"],
  ["author", "A name", "lucide-text"],
  ["status", "draft", "lucide-text"],
  ["revision", "2", "lucide-binary"],
];
const HIDDEN_PROPERTY_SAMPLE_MAX = 3;
const SMALL_PROPERTY_SAMPLE_COUNT = 2; // the small version has these and one of the list

// The Properties block; properties: [name, value, icon] each; withAddRow: the
// row Add property at its end
function createSampleProperties(properties, isCollapsed, withAddRow) {
  const blockEl = createDiv({ cls: "metadata-container", attr: { "data-property-count": String(properties.length) } });
  const headingEl = blockEl.createDiv({ cls: "metadata-properties-heading" });
  const arrowEl = headingEl.createDiv({ cls: "collapse-indicator collapse-icon" });
  setIcon(arrowEl, "right-triangle");
  headingEl.createDiv({ cls: "metadata-properties-title", text: "Properties" });
  arrowEl.style.opacity = "1"; // in a note, the arrow of an open block shows only under the pointer
  for (const el of [blockEl, headingEl, arrowEl]) el.classList.toggle("is-collapsed", isCollapsed);
  blockEl.style.marginBlockEnd = "0"; // the space under it in a note is more than an example needs

  const contentEl = blockEl.createDiv({ cls: "metadata-content" });
  if (isCollapsed) contentEl.style.display = "none";
  const listEl = contentEl.createDiv({ cls: "metadata-properties" });
  for (const [name, value, icon] of properties) {
    const rowEl = listEl.createDiv({ cls: "metadata-property", attr: { "data-property-key": name.toLowerCase() } });
    const keyEl = rowEl.createDiv({ cls: "metadata-property-key" });
    setIcon(keyEl.createSpan({ cls: "metadata-property-icon" }), icon);
    // The settings page gives text fields a font of its own
    keyEl.createEl("input", { cls: "metadata-property-key-input", value: name }).style.fontFamily = "inherit";
    const valueEl = rowEl.createDiv({ cls: "metadata-property-value" });
    if (name === "tags") {
      const pillEl = valueEl.createDiv({ cls: "multi-select-container" }).createDiv({ cls: "multi-select-pill" });
      pillEl.createDiv({ cls: "multi-select-pill-content", text: value });
      setIcon(pillEl.createDiv({ cls: "multi-select-pill-remove-button" }), "lucide-x");
      valueEl.dataset.propertyType = "tags"; // app.css gives a tag its colors by it
    } else {
      valueEl.createDiv({ cls: "metadata-input-longtext", text: value });
    }
  }
  if (!withAddRow) return blockEl;
  const addEl = contentEl.createDiv({ cls: "metadata-add-button text-icon-button" });
  setIcon(addEl.createSpan({ cls: "text-button-icon" }), "lucide-plus");
  addEl.createSpan({ cls: "text-button-label", text: "Add property" });
  return blockEl;
}

function drawProperties(plugin, sampleEl, isSmall) {
  const columnsEl = sampleEl.createDiv();
  Object.assign(columnsEl.style, { display: "flex", flexWrap: "wrap", gap: "var(--size-4-4)" });
  /* The unfolded one gets most of the room: in a block under 250px,
     Obsidian puts each value under its name (1.16.2 app.css, @container) */
  const COLUMNS = { "When a note opens": "1 1 190px", Unfolded: "1 1 330px" };
  const viewEls = Object.entries(COLUMNS).map(([caption, flex]) => {
    const columnEl = columnsEl.createDiv();
    columnEl.style.flex = flex;
    columnEl.createDiv({ cls: "setting-item-description", text: caption }).style.textAlign = "center";
    const viewEl = createSampleNote(columnEl);
    viewEl.classList.add("show-properties"); // as while Obsidian shows properties in notes
    viewEl.inert = true; // nothing in it can be typed in or clicked
    return viewEl;
  });
  const refresh = () => {
    const { collapseProperties, hiddenPropertyKeys } = plugin.settings;
    const shown = isSmall ? PROPERTY_SAMPLE.slice(0, SMALL_PROPERTY_SAMPLE_COUNT) : PROPERTY_SAMPLE;
    const shownNames = shown.map(([name]) => name);
    const listedCount = isSmall ? 1 : HIDDEN_PROPERTY_SAMPLE_MAX;
    const listedNames = hiddenPropertyKeys.filter((name) => !shownNames.includes(name)).slice(0, listedCount);
    const properties = [...shown, ...listedNames.map((name) => [name, "a value", "lucide-text"])];
    viewEls.forEach((viewEl, index) => {
      const isCollapsed = index === 0 && collapseProperties;
      const textEls = isSmall ? [] : [createEl("p", { text: "The text of the note." })];
      fillSampleNote(viewEl, [createSampleProperties(properties, isCollapsed, !isSmall), ...textEls]);
    });
    keepHeight(columnsEl);
  };
  return { refresh };
}

const drawPropertiesSample = (plugin, sampleEl) =>
  drawTwoSizes(
    sampleEl,
    (el) => drawProperties(plugin, el, false),
    (el) => drawProperties(plugin, el, true)
  );

/* The buttons and tabs the tweaks hide, under the classes of the real ones
   (1.16.2 app.js), so the tweaks' own CSS hides them here too: the tabs of
   the right sidebar, and the two buttons beside the vault's name.
   requires: as in STATUS_BAR_SAMPLE. */
const TAB_SAMPLE = [
  { type: "outline", icon: "lucide-list" },
  { type: "backlink", icon: "links-coming-in", requires: BACKLINKS_CORE },
  { type: "outgoing-link", icon: "links-going-out", requires: OUTGOING_LINKS_CORE },
  { type: "all-properties", icon: "lucide-archive", requires: PROPERTIES_CORE },
  { type: "file-properties", icon: "lucide-info", requires: PROPERTIES_CORE },
];

function drawTabsSample(plugin, sampleEl) {
  const columnsEl = sampleEl.createDiv();
  Object.assign(columnsEl.style, { display: "flex", flexWrap: "wrap", justifyContent: "space-evenly", gap: "var(--size-4-4)" });
  const addRow = (caption, cls) => {
    const columnEl = columnsEl.createDiv();
    Object.assign(columnEl.style, { display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--size-4-2)" });
    const rowEl = columnEl.createDiv({ cls });
    Object.assign(rowEl.style, { display: "flex", alignItems: "center", height: "var(--size-4-8)" });
    rowEl.inert = true; // pictures of buttons
    columnEl.createDiv({ cls: "setting-item-description", text: caption });
    return rowEl;
  };

  const tabsEl = addRow("Tabs of the right sidebar", "");
  for (const { type, icon, requires } of TAB_SAMPLE) {
    if (requires && !requires.isMet(plugin.app)) continue;
    const tabEl = tabsEl.createDiv({ cls: "workspace-tab-header", attr: { "data-type": type } });
    setIcon(tabEl.createDiv({ cls: "workspace-tab-header-inner" }).createDiv({ cls: "workspace-tab-header-inner-icon" }), icon);
  }
  const buttonsEl = addRow("Buttons at the bottom left", "workspace-drawer-vault-actions");
  for (const icon of ["help", "lucide-settings"]) setIcon(buttonsEl.createSpan({ cls: "clickable-icon" }), icon);
}

/* A small file explorer: the notes and folders the color rules name, the
   first entries of the two hidden lists, and a folder and a note of its
   own, so it is never empty. The rows have the paths of the real ones, by
   which the <style> of each tweak colors or hides them. A tag has no row of its
   own: it is shown on the first notes that carry it. */
const FILE_COLOR_SAMPLE_ROWS = 6;
const FILE_COLOR_SAMPLE_NOTES = 3; // per tag
const HIDDEN_SAMPLE_MAX = 3; // rows for each of the two lists, so long lists do not fill the page
const EXPLORER_SAMPLE_FOLDER = "interface-tweaks-example"; // no real path, so no rule reaches it

function taggedSamplePaths(plugin, rule) {
  const { metadataCache } = plugin.app;
  const paths = [];
  for (const path of plugin.fileColors.tagColors.keys()) {
    const cache = metadataCache.getCache(path);
    if (cache && tagRuleColor([rule], getAllTags(cache) ?? [])) paths.push(path);
    if (paths.length === FILE_COLOR_SAMPLE_NOTES) break;
  }
  return paths;
}

function drawExplorerSample(plugin, sampleEl) {
  const explorerEl = sampleEl.createDiv();
  const refresh = () => {
    const { settings } = plugin;
    const colored = usableFileColorRules(settings)
      .flatMap((rule) => (isTagRule(rule) ? taggedSamplePaths(plugin, rule) : [rule.target]))
      .slice(0, FILE_COLOR_SAMPLE_ROWS);
    // path -> is it a folder; a path that is both colored and hidden gets one row
    const rows = new Map(colored.map((target) => [target.replace(/\/$/, ""), target.endsWith("/")]));
    for (const entry of settings.hiddenFolders.slice(0, HIDDEN_SAMPLE_MAX)) rows.set(hiddenPath(entry), true);
    for (const entry of settings.hiddenFiles.slice(0, HIDDEN_SAMPLE_MAX)) rows.set(hiddenPath(entry), false);

    explorerEl.empty();
    addExplorerRow(explorerEl, EXPLORER_SAMPLE_FOLDER, "A folder", { isFolder: true });
    for (const [path, isFolder] of rows) {
      addExplorerRow(explorerEl, path, isFolder ? baseName(path) : noteName(path), { isFolder });
    }
    addExplorerRow(explorerEl, `${EXPLORER_SAMPLE_FOLDER}/note.md`, "A note");
    keepHeight(explorerEl);
  };
  return { refresh };
}

/* Two page thumbnails with the marker over the part in view, the end of one
   page and the start of the next. The pages are plain boxes; the marker is
   placed and styled as on a real thumbnail (placeViewportMarker). */
const PDF_SAMPLE_PAGE = { width: 108, height: 152 }; // px, the proportions of A4
const PDF_SAMPLE_LINES = 9;
const PDF_SAMPLE_VIEWS = [
  { minX: 0, minY: 90, maxX: PDF_SAMPLE_PAGE.width, maxY: PDF_SAMPLE_PAGE.height },
  { minX: 0, minY: 0, maxX: PDF_SAMPLE_PAGE.width, maxY: 48 },
];

// Draw the pages; returns a function that puts markers in a style on them and gives the markers' elements
function addPdfSamplePages(sampleEl) {
  Object.assign(sampleEl.style, { display: "flex", justifyContent: "center", gap: "var(--size-4-6)" });
  const pageEls = PDF_SAMPLE_VIEWS.map(() => {
    const pageEl = sampleEl.createDiv();
    Object.assign(pageEl.style, {
      position: "relative",
      flex: "none",
      width: `${PDF_SAMPLE_PAGE.width}px`,
      height: `${PDF_SAMPLE_PAGE.height}px`,
      boxShadow: "inset 0 0 0 1px var(--background-modifier-border)",
    });
    for (let line = 0; line < PDF_SAMPLE_LINES; line++) {
      const lineEl = pageEl.createDiv();
      Object.assign(lineEl.style, { height: "3px", margin: "12px 12px 0", backgroundColor: "var(--background-modifier-border)" });
    }
    return pageEl;
  });
  let markerEls = [];
  return (markerStyle) => {
    for (const markerEl of markerEls) markerEl.remove();
    markerEls = pageEls.map((pageEl, index) => {
      const markerEl = pageEl.createDiv();
      const { width, height } = PDF_SAMPLE_PAGE;
      placeViewportMarker(markerEl, markerStyle, PDF_SAMPLE_VIEWS[index], width, height);
      return markerEl;
    });
    return markerEls;
  };
}

function drawPdfMarkerSample(plugin, sampleEl) {
  const placeMarkers = addPdfSamplePages(sampleEl);
  const refresh = () => {
    const { settings } = plugin;
    const markerEls = placeMarkers(settings.pdfViewportMarkerStyle);
    for (const markerEl of markerEls) markerEl.toggle(settings.pdfViewportMarker);
  };
  return { refresh };
}

// The preview of the marker's color, under a class of its own, so its CSS reaches no real marker
const VIEWPORT_MARKER_PREVIEW_CLASS = "interface-tweaks-preview-marker";

function drawPdfMarkerColorPreview(boxEl, plugin) {
  const { settings } = plugin;
  const styleEl = boxEl.createEl("style");
  for (const markerEl of addPdfSamplePages(boxEl)(settings.pdfViewportMarkerStyle)) {
    markerEl.classList.replace(VIEWPORT_MARKER_CLASS, VIEWPORT_MARKER_PREVIEW_CLASS);
  }
  const show = (color) => {
    const css = CSS_PDF_VIEWPORT_MARKER({ ...settings, pdfViewportMarkerColor: color });
    styleEl.textContent = css.replaceAll(VIEWPORT_MARKER_CLASS, VIEWPORT_MARKER_PREVIEW_CLASS);
  };
  return { show };
}

/* A status bar with the items the tweaks hide or add (2026-12-30),
   under the classes of the real ones (1.16.2 app.js), so the tweaks' own CSS
   hides them here too. requires: the plugin an item belongs to; without it
   the item is not in the real bar either. */
const WORD_COUNT_SAMPLE_ITEM = { cls: "plugin-word-count", texts: ["250 words", "1500 characters"] };
const BRANCH_SAMPLE_NAME = "main";
const BRANCH_SAMPLE_ITEM = { cls: "", texts: [BRANCH_SAMPLE_NAME], requires: GIT_PLUGIN };
const STATUS_BAR_SAMPLE = [
  { cls: "plugin-backlink", texts: ["3 backlinks"] },
  { cls: "plugin-properties", texts: ["2 properties"] },
  WORD_COUNT_SAMPLE_ITEM,
  { cls: "plugin-sync", icon: "lucide-check-circle" },
  { cls: "editingToolbar-statusbar-button", icon: "lucide-pencil", requires: EDITING_TOOLBAR_PLUGIN },
  { cls: "", icon: "lucide-check", iconCls: "obsidian-git-statusbar-icon", requires: GIT_PLUGIN },
  BRANCH_SAMPLE_ITEM,
];

// A status bar in an example; returns a function that adds an item (above) to it and gives its element
function createSampleStatusBar(parentEl) {
  const barEl = parentEl.createDiv({ cls: "status-bar" });
  // The real one lies over the corner of the window
  Object.assign(barEl.style, { position: "static", flexWrap: "wrap", justifyContent: "center", border: "none", background: "none" });
  return ({ cls, texts = [], icon, iconCls = "" }) => {
    const itemEl = barEl.createDiv({ cls: `status-bar-item ${cls}` });
    if (icon) setIcon(itemEl.createSpan({ cls: `status-bar-item-icon ${iconCls}` }), icon);
    for (const text of texts) itemEl.createSpan({ cls: "status-bar-item-segment", text });
    return itemEl;
  };
}

function drawStatusBarSample(plugin, sampleEl) {
  const addItem = createSampleStatusBar(sampleEl);
  for (const item of STATUS_BAR_SAMPLE) {
    if (item.requires?.isMet(plugin.app) ?? true) addItem(item);
  }
  const fontEl = addItem({ cls: "interface-tweaks-font-button", icon: FONT_SIZE_ICON, texts: [String(plugin.fontSizeButton.currentSize())] });
  const zoomEl = addItem({ cls: "interface-tweaks-zoom-button", icon: ZOOM_ICON, texts: [`${ZOOM_DEFAULT}%`] });
  const refresh = () => {
    fontEl.toggle(plugin.settings.fontSizeButton);
    zoomEl.toggle(plugin.settings.zoomButton);
  };
  return { refresh };
}

/* The examples of what opens above a status bar item: the font size and zoom
   panels, the word count tooltip and the Git menu, each over a bar with that
   item, right edges aligned as in the window. A panel is made by the function
   that makes the real one and looks as its tweak's CSS says; it stands
   in the example instead of over the window. */
function createPanelSample(sampleEl) {
  const stageEl = sampleEl.createDiv();
  Object.assign(stageEl.style, {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "flex-end",
    gap: `${PANEL_GAP}px`,
    width: "max-content",
    maxWidth: "100%",
    margin: "0 auto",
  });
  return stageEl;
}

// Its controls work, but the size is the example's own: Obsidian's stays as it is
function drawFontSizeSample(plugin, sampleEl) {
  const stageEl = createPanelSample(sampleEl);
  let size = plugin.fontSizeButton.currentSize();
  const setSize = (newSize) => {
    size = newSize;
    buttonEl.lastElementChild.setText(String(size));
    showFontSize(panel, size);
  };
  const panel = createFontSizePanel(stageEl, {
    step: (direction) => setSize(steppedFontSize(size, direction, plugin.settings)),
    set: setSize,
  });
  panel.panelEl.style.position = "static";
  const addItem = createSampleStatusBar(stageEl);
  addItem(WORD_COUNT_SAMPLE_ITEM);
  const buttonEl = addItem({ cls: "interface-tweaks-font-button", icon: FONT_SIZE_ICON, texts: [""] });
  const refresh = () => {
    const { settings } = plugin;
    panel.panelEl.toggle(settings.fontSizeButton);
    buttonEl.toggle(settings.fontSizeButton);
    limitFontSizeSlider(panel.sliderEl, settings);
    setSize(size);
    keepHeight(stageEl);
  };
  return { refresh };
}

// As above: the zoom is the example's own. The panel of a file that is not a note, which has the Fit button
function drawZoomSample(plugin, sampleEl) {
  const stageEl = createPanelSample(sampleEl);
  let zoom = ZOOM_DEFAULT;
  const setZoom = (newZoom) => {
    zoom = newZoom;
    buttonEl.lastElementChild.setText(`${zoom}%`);
    showZoom(panel, zoom);
  };
  const panel = createZoomPanel(stageEl, {
    step: (direction) => setZoom(steppedZoom(zoom, direction, plugin.settings)),
    set: setZoom,
    fit: () => setZoom(ZOOM_DEFAULT),
  });
  panel.panelEl.style.position = "static";
  const addItem = createSampleStatusBar(stageEl);
  addItem(WORD_COUNT_SAMPLE_ITEM);
  const buttonEl = addItem({ cls: "interface-tweaks-zoom-button", icon: ZOOM_ICON, texts: [""] });
  const refresh = () => {
    panel.panelEl.toggle(plugin.settings.zoomButton);
    buttonEl.toggle(plugin.settings.zoomButton);
    setZoom(zoom);
    keepHeight(stageEl);
  };
  return { refresh };
}

// The lines WordCountDetails.tooltipText gives for a short note
const WORD_COUNT_SAMPLE_TOOLTIP = [
  "Reading view:",
  ...WORD_COUNT_SAMPLE_ITEM.texts,
  "24 lines",
  "8 paragraphs",
  "Source view:",
  "262 words",
  "1720 characters",
  "41 lines",
  "14 paragraphs",
  "Total:",
  "2 figures",
  "5 links (4 internal, 1 web)",
].join("\n");

// Its first lines, for the small version
const WORD_COUNT_SAMPLE_SMALL_TOOLTIP = ["Reading view:", ...WORD_COUNT_SAMPLE_ITEM.texts, "…"].join("\n");

function drawWordCountTooltip(plugin, sampleEl, tooltipText) {
  const stageEl = createPanelSample(sampleEl);
  stageEl.style.alignItems = "center"; // a tooltip stands over the middle of its item
  const delayEl = stageEl.createDiv({ cls: "setting-item-description" });
  const tooltipEl = stageEl.createDiv({ cls: `tooltip mod-top ${STYLED_TOOLTIP_CLASS} ${WORD_COUNT_TOOLTIP_CLASS}`, text: tooltipText });
  Object.assign(tooltipEl.style, { position: "relative", left: "auto", transform: "none", animation: "none" });
  tooltipEl.createDiv({ cls: "tooltip-arrow" });
  plugin.styledTooltips.styleTooltip(tooltipEl);
  createSampleStatusBar(stageEl)(WORD_COUNT_SAMPLE_ITEM);
  const refresh = () => {
    const { wordCountDetails, wordCountDelay } = plugin.settings;
    delayEl.setText(`With the pointer on the word count for ${wordCountDelay} ms`);
    for (const el of [delayEl, tooltipEl]) el.toggle(wordCountDetails);
    keepHeight(stageEl);
  };
  return { refresh };
}

const drawWordCountSample = (plugin, sampleEl) =>
  drawTwoSizes(
    sampleEl,
    (el) => drawWordCountTooltip(plugin, el, WORD_COUNT_SAMPLE_TOOLTIP),
    (el) => drawWordCountTooltip(plugin, el, WORD_COUNT_SAMPLE_SMALL_TOOLTIP)
  );

const GIT_SAMPLE_SMALL_WIDTH = "480px"; // room for the menu's buttons in three columns

function drawGitMenu(plugin, sampleEl, isSmall) {
  const stageEl = createPanelSample(sampleEl);
  const panelEl = createGitPanel(stageEl, BRANCH_SAMPLE_NAME, () => {});
  if (isSmall) {
    Object.assign(panelEl.style, { width: GIT_SAMPLE_SMALL_WIDTH, maxWidth: "100%", boxSizing: "border-box" });
    Object.assign(panelEl.lastElementChild.style, { display: "grid", gridTemplateColumns: "repeat(3, 1fr)" });
  }
  panelEl.style.position = "static";
  panelEl.inert = true; // a picture of the menu: its buttons do nothing here
  createSampleStatusBar(stageEl)(BRANCH_SAMPLE_ITEM);
  const refresh = () => {
    panelEl.toggle(plugin.settings.gitMenu);
    keepHeight(stageEl);
  };
  return { refresh };
}

const drawGitMenuSample = (plugin, sampleEl) =>
  drawTwoSizes(
    sampleEl,
    (el) => drawGitMenu(plugin, el, false),
    (el) => drawGitMenu(plugin, el, true)
  );

// A comma-separated setting, as lists were saved until 3.10.0, as its entries
const commaList = (text) =>
  text
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

// A folder path without spaces or slashes at its ends
const cleanFolder = (text) => text.trim().replace(/^\/+|\/+$/g, "");

const folderPaths = ({ app }) => app.vault.getAllFolders(false).map((folder) => folder.path);

// The parts the two folder lists of the hyphenation share
const FOLDER_LIST = {
  default: [],
  clean: cleanFolder,
  choices: folderPaths,
  placeholder: "Folder",
  addText: "Type or choose a folder first.",
  emptyText: "No folders yet.",
  describe: (path, { app }) => (app.vault.getFolderByPath(path) === null ? "Not in this vault" : ""),
};

/* ---- Notes left out of the justification and of the hyphenation ---- */

/* Notes left out (2026-12-30). Two settings pages, "Not justified" and
   "Not hyphenated", each a switch with four lists: files, folders, tags and
   properties. The switch's key and a kind's key give the key of its list
   (noJustify + Files). A note is left out when any entry of a page's lists
   matches it; the two pages know nothing of each other. */
const NO_JUSTIFY_KEY = "noJustify";
const NO_HYPHEN_KEY = "noHyphen";
const NOT_JUSTIFIED_CLASS = "interface-tweaks-not-justified"; // on the view of a note left out, read by CSS_NOT_JUSTIFIED

// A tag as saved: without #; "" for a text that cannot be one tag
function cleanTag(text) {
  const tag = text.trim().replace(/^#+|\/+$/g, "");
  return /[\s,]/.test(tag) ? "" : tag;
}

// "name" or "name: value" in its two parts, split at the first colon; value: ""
// for a name alone
function propertyParts(text) {
  const colonAt = text.indexOf(":");
  if (colonAt < 0) return { name: text.trim(), value: "" };
  return { name: text.slice(0, colonAt).trim(), value: text.slice(colonAt + 1).trim() };
}

// A property as saved: "name" or "name: value"; "" without a name
function cleanProperty(text) {
  const { name, value } = propertyParts(text);
  return name === "" || value === "" ? name : `${name}: ${value}`;
}

// A property's value as texts: one per item of a list, none for an empty
// property or one with properties of its own
const propertyTexts = (value) =>
  [value]
    .flat(Infinity)
    .filter((item) => item !== undefined && typeof item !== "object") // null is an "object" too
    .map((item) => String(item).trim());

// The tags in a note's frontmatter, without #: a list, or one text with spaces
// or commas between them
function frontmatterTags(frontmatter) {
  const key = Object.keys(frontmatter ?? {}).find((name) => name.toLowerCase() === "tags"); // as Obsidian finds it (1.16.2 app.js)
  if (key === undefined) return [];
  const value = frontmatter[key];
  const texts = typeof value === "string" ? value.split(/[\s,]+/) : propertyTexts(value);
  return texts.map((text) => text.replace(/^#/, "")).filter((tag) => tag !== "");
}

// What the entries are compared with; lower case, except the path
function noteFacts(path, frontmatter) {
  const properties = Object.entries(frontmatter ?? {}).map(([name, value]) => ({
    name: name.toLowerCase(),
    values: propertyTexts(value).map((text) => text.toLowerCase()),
  }));
  return { path, tags: frontmatterTags(frontmatter).map((tag) => tag.toLowerCase()), properties };
}

// Every note's frontmatter, for the choices of a list
const vaultFrontmatters = ({ app }) =>
  app.vault.getMarkdownFiles().map((file) => app.metadataCache.getFileCache(file)?.frontmatter ?? {});

// A choice that would be saved as another text could not match, so it is not offered
const usableChoices = (choices, clean) => [...new Set(choices)].filter((choice) => choice !== "" && clean(choice) === choice);

/* The four kinds of entries. clean: an entry's text as saved; idOf: equal
   for entries that mean the same; isMatch(facts, entry): whether a note
   (noteFacts) matches; the rest are the texts and parts of its list (see
   GROUPS). */
const EXCLUSION_KINDS = [
  {
    key: "Files",
    noun: "file",
    clean: cleanFolder,
    idOf: (entry) => entry,
    isMatch: ({ path }, entry) => path === entry,
    choices: ({ app }) => app.vault.getMarkdownFiles().map((file) => file.path),
    placeholder: "Note",
    addText: "Type or choose a note first.",
    short: "Single notes, by path.",
    details: ["The entry follows the note when you rename or move it in Obsidian."],
  },
  {
    key: "Folders",
    noun: "folder",
    clean: cleanFolder,
    idOf: (entry) => entry,
    isMatch: ({ path }, entry) => path.startsWith(`${entry}/`),
    choices: folderPaths,
    placeholder: "Folder",
    addText: "Type or choose a folder first.",
    short: "All notes in a folder and its subfolders.",
    details: ["The entry follows the folder when you rename or move it in Obsidian."],
  },
  {
    key: "Tags",
    noun: "tag",
    clean: cleanTag,
    idOf: (entry) => cleanTag(entry).toLowerCase(),
    isMatch: ({ tags }, entry) => {
      const wanted = entry.toLowerCase();
      return tags.some((tag) => tag === wanted || tag.startsWith(`${wanted}/`));
    },
    // With # so that typing it finds them too
    choices: (plugin) => usableChoices(vaultFrontmatters(plugin).flatMap(frontmatterTags), cleanTag).map((tag) => `#${tag}`),
    placeholder: "Tag",
    addText: "Type or choose one tag, without spaces or commas.",
    short: "Notes with a tag in their properties.",
    details: [
      "Type a tag with or without #. Upper and lower case do not matter.",
      "The tag book also covers book/novel.",
      "A tag inside the text of a note does not count.",
    ],
  },
  {
    key: "Properties",
    noun: "property",
    clean: cleanProperty,
    idOf: (entry) => entry.toLowerCase(),
    isMatch: ({ properties }, entry) => {
      const wanted = propertyParts(entry.toLowerCase());
      return properties.some(
        ({ name, values }) => name === wanted.name && (wanted.value === "" || values.includes(wanted.value))
      );
    },
    choices: (plugin) => {
      const texts = vaultFrontmatters(plugin).flatMap((frontmatter) =>
        Object.entries(frontmatter).flatMap(([name, value]) => [name, ...propertyTexts(value).map((text) => `${name}: ${text}`)])
      );
      return usableChoices(texts, cleanProperty);
    },
    placeholder: "name or name: value",
    addText: "Type or choose a property first.",
    short: "Notes with a property, or with one value of it.",
    details: [
      "A name alone, such as status, covers every note that has the property.",
      "A name and a value, such as status: draft, covers the notes where it has that value. In a property with several values, one of them is enough.",
      "Upper and lower case do not matter.",
    ],
  },
];

const exclusionKey = (switchKey, kind) => `${switchKey}${kind.key}`;

// The entries of a page that match a note, as [{ kind, entry }]; the switch is
// not looked at
const matchingEntries = (settings, switchKey, facts) =>
  EXCLUSION_KINDS.flatMap((kind) =>
    settings[exclusionKey(switchKey, kind)].filter((entry) => kind.isMatch(facts, entry)).map((entry) => ({ kind, entry }))
  );

/* The lists of both pages, as the settings page saves them: usable texts,
   once each. Anything but an array gets the default (withRightTypes). */
function cleanExclusionLists(data) {
  for (const switchKey of [NO_JUSTIFY_KEY, NO_HYPHEN_KEY]) {
    for (const kind of EXCLUSION_KINDS) {
      const key = exclusionKey(switchKey, kind);
      if (!Array.isArray(data[key])) continue;
      const entries = data[key].filter((entry) => typeof entry === "string").map(kind.clean);
      const ids = entries.map(kind.idOf);
      data[key] = entries.filter((entry, index) => entry !== "" && ids.indexOf(ids[index]) === index);
    }
  }
}

// A path after the file or folder at oldPath moved to newPath: its own, or one under it
function movedPath(path, oldPath, newPath) {
  if (path === oldPath) return newPath;
  return path.startsWith(`${oldPath}/`) ? newPath + path.slice(oldPath.length) : path;
}

const entryCount = (count) => (count === 1 ? "1 entry" : `${count} entries`);
const noteCount = (count) => (count === 1 ? "1 note" : `${count} notes`);

/* Keeps the open notes in line with the two pages. Not justified: a class on
   the note's view. Not hyphenated: the post-processor asks isLeftOut, and an
   open note is rendered again when the answer for it changes, as after a new
   tag. A changed list renders every open note again (hyphSignature), since
   a note can also show parts of the notes it embeds. */
class NoteExclusions {
  constructor(plugin) {
    this.plugin = plugin;
    this.vaultFacts = null; // see factsOfVault
    this.forgetRendered();
    this.renderChangedSoon = debounce(() => this.renderChanged(), RERENDER_DELAY_MS, true);
    const { workspace, metadataCache, vault } = plugin.app;
    const followNotes = () => {
      this.follow();
      this.renderChangedSoon();
    };
    plugin.registerEvent(workspace.on("layout-change", () => this.follow()));
    plugin.registerEvent(workspace.on("file-open", () => this.follow()));
    plugin.registerEvent(metadataCache.on("changed", followNotes));
    // At startup a note can be open before the note index is loaded
    plugin.registerEvent(metadataCache.on("resolved", followNotes));
    plugin.registerEvent(
      vault.on("rename", (file, oldPath) => {
        this.followRename(file.path, oldPath);
        followNotes();
      })
    );
  }

  factsOf(file) {
    return noteFacts(file.path, this.plugin.app.metadataCache.getFileCache(file)?.frontmatter);
  }

  isLeftOut(switchKey, file) {
    const { settings } = this.plugin;
    return settings[switchKey] && matchingEntries(settings, switchKey, this.factsOf(file)).length > 0;
  }

  eachOpenNote(visit) {
    this.plugin.app.workspace.iterateAllLeaves(({ view }) => {
      if (view instanceof MarkdownView) visit(view);
    });
  }

  // Set or clear the class on every open note
  follow() {
    this.eachOpenNote((view) => {
      const isLeftOut = view.file !== null && this.isLeftOut(NO_JUSTIFY_KEY, view.file);
      view.containerEl.classList.toggle(NOT_JUSTIFIED_CLASS, isLeftOut);
    });
  }

  release() {
    this.eachOpenNote((view) => view.containerEl.classList.remove(NOT_JUSTIFIED_CLASS));
  }

  // The post-processor's question: is this note left out of the hyphenation?
  // The answer is remembered for renderChanged
  isRenderedWithoutHyphens(file) {
    const isLeftOut = this.isLeftOut(NO_HYPHEN_KEY, file);
    const answers = this.renderedAnswers.get(file) ?? new Set();
    this.renderedAnswers.set(file, answers.add(isLeftOut));
    return isLeftOut;
  }

  // Every open note is about to be rendered again
  forgetRendered() {
    /* File -> the answers its blocks were rendered with. Both can be there:
       Reading view renders a note block by block, and after an edit only
       the blocks that changed. */
    this.renderedAnswers = new WeakMap();
  }

  // A note and the ones it embeds, also through each other: all that its view can show
  shownFiles(file, found = new Set()) {
    if (found.has(file)) return found;
    found.add(file);
    const { metadataCache } = this.plugin.app;
    for (const { link } of metadataCache.getFileCache(file)?.embeds ?? []) {
      const embedded = metadataCache.getFirstLinkpathDest(getLinkpath(link), file.path);
      if (embedded?.extension === NOTE_EXTENSION) this.shownFiles(embedded, found);
    }
    return found;
  }

  // Render the open notes again that show a block, of their own or embedded,
  // rendered with an answer no longer right
  renderChanged() {
    if (this.plugin.isUnloaded) return;
    const views = [];
    const staleFiles = new Set();
    this.eachOpenNote((view) => {
      if (view.file === null) return;
      const stale = [...this.shownFiles(view.file)].filter((file) =>
        this.renderedAnswers.get(file)?.has(!this.isLeftOut(NO_HYPHEN_KEY, file))
      );
      if (stale.length === 0) return;
      views.push(view);
      for (const file of stale) staleFiles.add(file);
    });
    for (const file of staleFiles) this.renderedAnswers.delete(file);
    for (const view of views) view.previewMode?.rerender(true);
  }

  /* The entries follow a renamed or moved file or folder, also while the
     switch is off. A set: the new path can already be in the list. */
  followRename(newPath, oldPath) {
    const { plugin } = this;
    const { settings } = plugin;
    let isChanged = false;
    for (const switchKey of [NO_JUSTIFY_KEY, NO_HYPHEN_KEY]) {
      for (const key of [`${switchKey}Files`, `${switchKey}Folders`]) {
        const moved = settings[key].map((path) => movedPath(path, oldPath, newPath));
        if (moved.every((path, index) => path === settings[key][index])) continue;
        settings[key] = [...new Set(moved)];
        isChanged = true;
      }
    }
    if (!isChanged) return;
    plugin
      .save()
      .then(() => plugin.settingTab?.update())
      .catch((error) => console.error(`${plugin.manifest.name}: could not save`, error));
  }

  // ---- What the settings pages say ----

  /* The facts of every note. Read once for all the counts of a page, which
     is drawn in one step, and dropped right after it. */
  factsOfVault() {
    if (this.vaultFacts === null) {
      this.vaultFacts = this.plugin.app.vault.getMarkdownFiles().map((file) => this.factsOf(file));
      Promise.resolve().then(() => {
        this.vaultFacts = null;
      });
    }
    return this.vaultFacts;
  }

  // How many notes match at least one of the entries of one kind
  countMatches(kind, entries) {
    if (entries.length === 0) return 0;
    return this.factsOfVault().filter((facts) => entries.some((entry) => kind.isMatch(facts, entry))).length;
  }

  countEntries(switchKey) {
    return EXCLUSION_KINDS.reduce((sum, kind) => sum + this.plugin.settings[exclusionKey(switchKey, kind)].length, 0);
  }

  // The line under an entry. A path can be there and match no note: an empty
  // folder, a file that is not a note
  describeEntry(kind, entry) {
    const count = this.countMatches(kind, [entry]);
    const isPath = kind.key === "Files" || kind.key === "Folders";
    const isInVault = count > 0 || (isPath && this.plugin.app.vault.getAbstractFileByPath(entry) !== null);
    return isInVault ? noteCount(count) : "Not in this vault";
  }

  // The title above a list: "Tags: 2 entries, 19 notes"
  listTitle(switchKey, kind) {
    const entries = this.plugin.settings[exclusionKey(switchKey, kind)];
    if (entries.length === 0) return kind.key;
    return `${kind.key}: ${entryCount(entries.length)}, ${noteCount(this.countMatches(kind, entries))}`;
  }

  // The answer of "Check a note"; path: "" for none chosen
  checkText(switchKey, path) {
    if (path === "") return "Choose a note to see whether it is left out, and by which entry.";
    const { app, settings } = this.plugin;
    const file = app.vault.getFileByPath(path);
    if (file?.extension !== NOTE_EXTENSION) return "There is no note with this path.";
    if (!settings[switchKey]) return "Not left out: Leave notes out is off.";
    const matches = matchingEntries(settings, switchKey, this.factsOf(file));
    if (matches.length === 0) return "Not left out: no entry matches it.";
    return `Left out by ${matches.map(({ kind, entry }) => `the ${kind.noun} ${entry}`).join(" and ")}.`;
  }
}

// A typed path of a note as saved: the file explorer leaves .md out, so it can
// be missing. A folder can have the same name
function cleanNotePath(text, { app }) {
  const path = cleanFolder(text);
  const withExtension = `${path}.${NOTE_EXTENSION}`;
  const isWithout = app.vault.getFileByPath(path) === null && app.vault.getFileByPath(withExtension) !== null;
  return isWithout ? withExtension : path;
}

/* A page as a group of GROUPS. done: what is not done to the notes left out,
   as in the page's name; within, heading: the page and the zone where its row
   stands; leavesOut marks the item for ExclusionSettingTab. */
const exclusionPage = ({ switchKey, done, desc, switchShort, switchDesc, css, draw }) => ({
  name: `Not ${done}`,
  within: { page: "Text", heading: "Word breaks" },
  desc,
  preview: { draw }, // not `stays`: 2026-12-30
  items: [
    {
      key: switchKey,
      heading: "Exclusions",
      name: "Leave notes out",
      short: switchShort,
      desc: switchDesc,
      css,
      leavesOut: true,
      lists: EXCLUSION_KINDS.map((kind) => ({
        key: exclusionKey(switchKey, kind),
        kind,
        name: `${kind.key} not ${done}`,
        short: kind.short,
        desc: [kind.short, "", ...kind.details],
        default: [],
        clean: kind.key === "Files" ? cleanNotePath : kind.clean,
        idOf: kind.idOf,
        choices: kind.choices,
        placeholder: kind.placeholder,
        addText: kind.addText,
        emptyText: `No ${kind.key.toLowerCase()} yet.`,
        describe: (entry, { noteExclusions }) => noteExclusions?.describeEntry(kind, entry),
      })),
    },
  ],
});

/* The examples: any other note beside a note left out, in columns so narrow
   that the gaps between words, or the split words, show. */
const EXCLUSION_SAMPLE_WIDTH = "230px";
const EXCLUSION_SAMPLE_TEXTS = [
  "The internationalization of software involves characteristically long words, extraordinary responsibilities and considerable documentation.",
  "Straightforward explanations are understandable without specialized terminology.",
];

// Two sample notes side by side; returns, per note, its
// column, its caption and its paragraphs
function drawExclusionColumns(sampleEl) {
  const columnsEl = sampleEl.createDiv();
  Object.assign(columnsEl.style, { display: "flex", flexWrap: "wrap", justifyContent: "space-evenly", gap: "var(--size-4-4)" });
  const addNote = () => {
    const columnEl = columnsEl.createDiv();
    columnEl.style.width = EXCLUSION_SAMPLE_WIDTH;
    const captionEl = columnEl.createDiv({ cls: "setting-item-description" });
    Object.assign(captionEl.style, { textAlign: "center", marginBottom: "var(--size-4-2)" });
    const paragraphEls = EXCLUSION_SAMPLE_TEXTS.map((text) => createEl("p", { text }));
    fillSampleNote(createSampleNote(columnEl), paragraphEls);
    return { columnEl, captionEl, paragraphEls };
  };
  const [otherNote, leftOutNote] = [addNote(), addNote()];
  otherNote.captionEl.setText("Any other note");
  return { otherNote, leftOutNote };
}

const leftOutCaption = (isOn) => (isOn ? "A note left out" : "A note left out, while the switch is off");

/* The justification is set on the paragraphs, so the two notes differ also
   while Text alignment is on Ragged right */
function drawNotJustifiedSample(plugin, sampleEl) {
  const { otherNote, leftOutNote } = drawExclusionColumns(sampleEl);
  const justify = ({ paragraphEls }, isJustified) => {
    for (const paragraphEl of paragraphEls) paragraphEl.style.textAlign = isJustified ? "justify" : "";
  };
  justify(otherNote, true);
  const refresh = () => {
    const isOn = plugin.settings[NO_JUSTIFY_KEY];
    leftOutNote.captionEl.setText(leftOutCaption(isOn));
    leftOutNote.columnEl.classList.toggle(NOT_JUSTIFIED_CLASS, isOn); // as follow() does with a real note
    justify(leftOutNote, !isOn);
  };
  return { refresh };
}

// Split by the real hyphenation, in English, also while Hyphenation is off
function drawNotHyphenatedSample(plugin, sampleEl) {
  const { otherNote, leftOutNote } = drawExclusionColumns(sampleEl);
  const setTexts = ({ paragraphEls }, isHyphenated) => {
    const textOf = isHyphenated ? plugin.textHyphenator(plugin.hyphenators.en) : (text) => text;
    paragraphEls.forEach((paragraphEl, index) => paragraphEl.setText(textOf(EXCLUSION_SAMPLE_TEXTS[index])));
  };
  const refresh = () => {
    const isOn = plugin.settings[NO_HYPHEN_KEY];
    leftOutNote.captionEl.setText(leftOutCaption(isOn));
    setTexts(otherNote, true);
    setTexts(leftOutNote, !isOn);
  };
  return { refresh };
}

/* The tags, folders and files a color rule can name. getTags (internal,
   1.16.2) gives { "#tag": count }; without it no tags are offered, and they
   can still be typed. */
const ruleTargetChoices = (plugin) => [
  ...Object.keys(plugin.app.metadataCache.getTags?.() ?? {}),
  ...folderPaths(plugin).map((path) => `${path}/`),
  ...plugin.app.vault.getFiles().map((file) => file.path),
];

function drawRuleEntry(row, rule, replace, plugin) {
  addColorButton(row, plugin.app, {
    ...fileColorWindowOptions([rule.target]),
    value: rule.color,
    onSave: (color) => replace({ ...rule, color }),
  });
  if (colorCss(rule.color) === null) row.setErrorMessage("Not a valid color: this rule is skipped.");
}

/* The tab in Settings: the shared one, and for an item of GROUPS with a
   `preview` ({ draw, stays }, as a group's) an example right above its box.
   Every example stays in view until the next one takes its place
   (2026-12-30), so the one in view belongs to the settings under it.
   The item's heading stands above its example. */
class InterfaceSettingTab extends TweaksSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.itemPreviews = new Set(); // the SettingsPreviews of the open page, without the one at its top
    this.itemPreviewHeights = new Map(); // item key -> px, of its example when it was released last
  }

  // As in the shared tab: Obsidian does not promise to run a row's cleanup when the window goes
  hide() {
    for (const preview of this.itemPreviews) preview.release();
    this.itemPreviews.clear();
    super.hide();
  }

  groupBoxes(group) {
    const items = new Map(group.items.filter((item) => item.preview).map((item) => [item.key, item]));
    return super.groupBoxes(group).flatMap((box) => {
      const item = items.get(box.id);
      return item === undefined ? [box] : [this.itemPreviewBox(item), { ...box, heading: undefined }];
    });
  }

  itemPreviewBox(item) {
    const id = `${item.key}-preview`;
    return {
      type: "group",
      id,
      heading: item.heading,
      items: [
        {
          name: "Example",
          id,
          searchable: false, // Obsidian's settings search leaves it out
          render: (row, box) => this.drawItemPreview(item, row, box),
        },
      ],
    };
  }

  // Fill the example's row; returns its cleanup, which Obsidian runs before a redraw and when the page is left
  drawItemPreview(item, row, box) {
    row.infoEl.style.display = "none";
    row.controlEl.style.display = "none";
    outlinePreviewBox(box.listEl);
    const height = this.itemPreviewHeights.get(item.key) ?? 0;
    const preview = new SettingsPreview(this.plugin, item.preview, row.settingEl, height);
    this.itemPreviews.add(preview);
    return () => {
      if (!this.itemPreviews.delete(preview)) return; // released by hide()
      preview.stopStaying(); // the height kept for the next one is the full one
      this.itemPreviewHeights.set(item.key, preview.el.offsetHeight);
      preview.release();
    };
  }

  refreshPreview() {
    super.refreshPreview();
    for (const preview of this.itemPreviews) preview.refreshSoon();
  }
}

const GROUPS = [
  {
    name: "Text",
    desc: "Width, alignment, spacing, hyphenation, figures and callouts.",
    preview: { draw: drawTextSample, stays: true },
    items: [
      {
        key: "widerText",
        heading: "Text column",
        name: "Wider text",
        desc: [
          "Sets the width of the text column and its side margins.",
          "",
          "Obsidian's defaults: 700 px wide, 32 px margins.",
        ],
        css: CSS_WIDER_TEXT,
        sliders: [
          { key: "textWidth", name: "Text width", unit: "px", min: 600, max: 1100, step: 10, default: 750 },
          { key: "sideMargin", name: "Side margins", unit: "px", min: 8, max: 48, step: 2, default: 28 },
        ],
      },
      {
        key: "textAlign",
        type: "dropdown",
        name: "Text alignment",
        short: "Ragged right or justified paragraphs and list items. Reading view only.",
        desc: [
          "Aligns paragraphs and list items: ragged right or justified.",
          "",
          "Works in Reading view only; the editor (Live Preview, Source mode) stays as it is.",
          "To open notes in Reading view, set Settings > Editor > Default view for new tabs.",
          "With Justified, the blocks beside a side figure stay ragged right.",
        ],
        options: { ragged: "Ragged right", justified: "Justified" },
        default: "justified",
        css: CSS_ALIGN,
      },
      {
        key: "compactProse",
        heading: "Spacing",
        name: "Compact prose spacing",
        short: "Less space between plain paragraphs. Reading view only.",
        desc: [
          "Less space between plain paragraphs.",
          "",
          "Works in Reading view only: in the editor (Live Preview, Source mode) the paragraphs of the note stay as they are.",
          "Paragraphs with inline math follow Compact math spacing instead.",
        ],
        css: CSS_COMPACT_PROSE,
        sliders: [
          { key: "proseParaMargin", name: "Margin of plain paragraphs", unit: "rem", min: 0, max: 1, step: 0.05, default: 0.5 },
        ],
      },
      {
        key: "compactMath",
        name: "Compact math spacing",
        short: "Less space around paragraphs with inline math and $$ formulas. Reading view only.",
        desc: [
          "Less space around paragraphs with inline math and around $$ formulas.",
          "",
          "Works in Reading view only: in the editor (Live Preview, Source mode) the paragraphs of the note stay as they are.",
        ],
        css: CSS_COMPACT_MATH,
        sliders: [
          { key: "mathParaMargin", name: "Margin of paragraphs with inline math", unit: "rem", min: 0, max: 1, step: 0.05, default: 0.3 },
          { key: "mathBlockPad", name: "Padding of $$ formulas", unit: "em", min: 0, max: 1, step: 0.05, default: 0.35 },
        ],
      },
      {
        key: "hyphenation",
        heading: "Word breaks",
        name: "Hyphenation",
        short: "Long words split at line ends, in English or Romanian by folder. Reading view only.",
        desc: [
          "Splits long words at line ends with TeX patterns, with either alignment.",
          "Works in Reading view only; the editor (Live Preview, Source mode) stays as it is.",
          "To open notes in Reading view, set Settings > Editor > Default view for new tabs.",
          "",
          "Language:",
          "Notes in a Romanian folder get the Romanian patterns, notes in an English folder the English ones.",
          "A folder listed inside another listed folder wins over it.",
          "Notes in neither list follow the language chosen below.",
        ],
        sliders: [
          { key: "hyphMinWord", name: "Shortest word to hyphenate", unit: "letters", min: 4, max: 12, step: 1, default: 6 },
        ],
        // 2026-12-01: a list per language plus a choice for the rest. Since 2026-12-26 the lists
        // start empty and the rest is English: the plugin is published, and other vaults have other folders
        dropdowns: [
          {
            key: "otherNotesLanguage",
            name: "Language of other notes (outside both lists)",
            options: { ro: "Romanian", en: "English", none: "No hyphenation" },
            default: "en",
          },
        ],
        lists: [
          {
            ...FOLDER_LIST,
            key: "romanianFolders",
            name: "Romanian folders",
            short: "Folders hyphenated in Romanian.",
            desc: [
              "Vault folders whose notes are hyphenated with the Romanian patterns.",
              "",
              "The order does not matter.",
            ],
          },
          {
            ...FOLDER_LIST,
            key: "englishFolders",
            name: "English folders",
            short: "Folders hyphenated in English.",
            desc: [
              "Vault folders whose notes are hyphenated with the English patterns.",
              "",
              "A folder listed inside another listed folder wins over it. The order does not matter.",
            ],
          },
        ],
      },
      {
        key: "sideFigures",
        default: false, // its CSS spaces the paragraphs of every note wider, also of one without figures
        heading: "Figures",
        preview: { draw: drawSideFigureSample, stays: true },
        name: "Side figures",
        short: "Write |left or |right after the figure's name: ![[figure.svg|left]]. Reading view only.",
        desc: [
          "Puts a figure beside the text, on the left or on the right.",
          "",
          "How to mark a figure:",
          "On the left: ![[figure.svg|left]]",
          "On the right: ![[figure.svg|right]]",
          "Its caption, if it has one, goes on the next line.",
          "The text for the space beside it goes after an empty line.",
          "",
          "Works in Reading view only.",
        ],
        css: CSS_SIDE_FIGURES,
        sliders: [
          { key: "figWidth", name: "Figure width", unit: "%", min: 25, max: 65, step: 1, default: 45 },
          { key: "figGap", name: "Gap between figure and text", unit: "em", min: 0.4, max: 3, step: 0.1, default: 1.4 },
        ],
      },
      {
        key: "sideFiguresFullRender",
        name: "Keep notes with side figures fully rendered",
        short: "Notes with side figures do not jump while you scroll. Reading view only.",
        desc: [
          "Notes with side figures stay rendered in full, so scrolling does not jump.",
          "",
          "Needs notes with side figures.",
        ],
      },
      {
        key: "centerFigures",
        /* This item and the next: a box of their own with no title and no
           example (2026-12-31). An empty heading starts a box, and
           Obsidian draws no title for it (1.16.2 app.js) */
        heading: "",
        endsExample: true,
        default: false, // it moves the figures of every note
        name: "Center all figures",
        short: "Every figure and its caption in the middle of the text. Reading view only.",
        desc: [
          "Puts every figure in the middle of the text, together with its caption. The notes stay as they are.",
          "",
          "A figure is an image alone on its line: ![[figure.svg]]",
          "Its caption, if it has one, goes on the next line, with an empty line after it.",
          "An image inside a sentence, a list or a quote stays in its place, and so do figures marked |left or |right.",
          "",
          "Works in Reading view only.",
        ],
        css: CSS_CENTER_FIGURES,
      },
      {
        key: "centerMarkedFigures",
        default: false, // like the other ways to place a figure
        name: "Center marked figures",
        short: "Write |center after the figure's name: ![[figure.svg|center]]. Reading view only.",
        desc: [
          "Puts a single figure in the middle of the text, together with its caption.",
          "",
          "How to mark a figure: ![[figure.svg|center]]",
          "Its caption, if it has one, goes on the next line, with an empty line after it.",
          "In a list or a quote the mark does nothing.",
          "",
          "Works in Reading view only, also while Center all figures is off.",
        ],
        css: CSS_CENTER_MARKED_FIGURES,
      },
      {
        key: "subtleCallouts",
        heading: "Callouts",
        name: "Subtle callouts",
        desc: [
          "Every callout in paler colours; example and important ones in gray instead of purple and cyan.",
          "",
          "Each of Obsidian's own types can have another colour below; the two strengths apply to it too.",
          "",
          "At 1 px the border is Obsidian's own, a faint line. At any other width it has the callout's own colour; 0 px removes it.",
          "",
          "The PDF export (md2pdf) prints the default colours, with corners and a border of its own, not the ones set below.",
        ],
        css: CSS_SUBTLE_CALLOUTS,
        preview: { draw: drawCalloutSample, stays: true }, // of the next item too
        sliders: [
          { key: "calloutBg", name: "Background strength", unit: "%", min: 0, max: 20, step: 1, default: 6 },
          { key: "calloutTitle", name: "Title colour strength", unit: "%", min: 0, max: 100, step: 5, default: 60 },
          { key: "calloutRadius", name: "Corner radius", unit: "px", min: 0, max: 24, step: 1, default: CALLOUT_RADIUS_DEFAULT },
          { key: "calloutBorderWidth", name: "Border width", unit: "px", min: 0, max: 6, step: 1, default: CALLOUT_BORDER_WIDTH_DEFAULT },
        ],
        colors: CALLOUT_TYPES.map(({ type, aliases, color }) => ({
          key: CALLOUT_COLORS_KEY,
          part: type,
          name: `${capitalized(type)} callouts`,
          short: aliases.length > 0 ? `Also ${aliases.join(" and ")}.` : undefined,
          desc: aliases.length > 0 ? [`Also ${aliases.join(" and ")}.`] : undefined,
          defaultColor: color,
          hasStrength: false, // the two strength sliders above set it
          drawPreview: (boxEl) => drawCalloutPreview(boxEl, type),
        })),
      },
      {
        key: "calloutNoScroll",
        name: "Callouts without scrollbars",
        desc: [
          "Callouts grow as tall as their content and never show a scrollbar; a formula wider than the callout runs past its border.",
        ],
        css: CSS_CALLOUT_NO_SCROLL,
      },
    ],
  },
  exclusionPage({
    switchKey: NO_JUSTIFY_KEY,
    done: "justified",
    desc: "Notes that keep a ragged right edge. Reading view only.",
    switchShort: "Notes that match an entry below keep a ragged right edge. Reading view only.",
    switchDesc: [
      "A note that matches any entry below is not justified.",
      "",
      "It matters while Text alignment, on the Text page, is on Justified. Works in Reading view only.",
      "Turned off, every note is justified again and the lists are kept.",
    ],
    css: CSS_NOT_JUSTIFIED,
    draw: drawNotJustifiedSample,
  }),
  exclusionPage({
    switchKey: NO_HYPHEN_KEY,
    done: "hyphenated",
    desc: "Notes whose words are never split. Reading view only.",
    switchShort: "In notes that match an entry below, no word is split. Reading view only.",
    switchDesc: [
      "A note that matches any entry below is not hyphenated.",
      "",
      "It matters while Hyphenation, on the Text page, is on. Works in Reading view only.",
      "Turned off, every note is hyphenated again and the lists are kept.",
    ],
    draw: drawNotHyphenatedSample,
  }),
  {
    name: "Code colors",
    desc: "The colors of code blocks.",
    // Not `stays`: 2026-12-30
    preview: { draw: (plugin, sampleEl) => drawRenderedNote(plugin, sampleEl, CODE_SAMPLE) },
    items: [
      {
        key: CODE_CUSTOM_COLORS_KEY,
        heading: "Palette",
        name: "Custom colors",
        desc: [
          "Your own color for each role of the palette, used by every language turned on below.",
          "A role can have one color, or one for light and one for dark mode; its reset button gives back the theme's color. Off, the theme's colors are used.",
        ],
        default: false,
        colors: CODE_COLOR_ROLES.map((colorRole) => ({
          key: colorRole.key,
          name: colorRole.name,
          default: colorRole.default,
          defaultColor: codeThemeColor(colorRole),
          drawPreview: (boxEl, plugin) => drawCodeColorPreview(boxEl, plugin, colorRole.key),
        })),
      },
      ...CODE_LANGUAGES.map((language, index) => ({
        key: language.key,
        heading: index === 0 ? "Languages" : undefined, // one title over all of them
        name: language.name,
        desc: [
          `Code blocks marked ${language.fences.join(", ")} in a warm palette: purple keywords, blue functions, green strings, salmon variables, teal types, yellow numbers, gray operators, dim italic comments.`,
          "Text colors only; the block background and inline code stay as they are.",
        ],
        css: (settings) => CSS_CODE_COLORS(language, settings),
        default: false,
      })),
    ],
  },
  {
    name: "Note tools",
    desc: "Paragraph numbers, the Editing Toolbar and properties.",
    preview: { draw: drawParagraphNumbersSample, stays: true },
    items: [
      {
        key: "paragraphNumbers",
        heading: "Numbering",
        name: "Paragraph numbers",
        short: "A faint number beside each paragraph, turned on per note.",
        desc: [
          "A small faint number left of every paragraph, in Reading view and Live Preview.",
          "It sits outside the text, so the spacing does not change.",
          "",
          "How to use:",
          "Off in every note. The numbered-list button in the tab header, or the command Toggle paragraph numbers, turns it on or off for that note, remembered after a restart.",
          "",
          "While editing:",
          "A new paragraph gets its number when the note is saved.",
        ],
        css: CSS_PARAGRAPH_NUMBERS,
        sliders: [
          {
            key: "paraNumberSize",
            name: "Number size",
            desc: ["The size of the numbers, relative to the paragraph's text."],
            unit: "%",
            min: 50,
            max: 100,
            step: 5,
            default: 75,
          },
          { key: "paraNumberGap", name: "Gap between number and text", unit: "em", min: 0.2, max: 2, step: 0.1, default: 0.6 },
          { key: "paraNumberOpacity", name: "Number opacity", unit: "%", min: 20, max: 100, step: 5, default: 60 },
        ],
      },
      {
        key: "keepEditingToolbar",
        heading: "Editing toolbar",
        endsExample: true,
        name: "Keep the Editing Toolbar when the window loses focus",
        short: "The Editing Toolbar's top bar stays when Obsidian loses focus.",
        desc: [
          "The Editing Toolbar plugin hides its top bar while Obsidian is not the focused window.",
          "This keeps it shown.",
        ],
        requires: [EDITING_TOOLBAR_PLUGIN],
      },
      {
        key: "hiddenProperties",
        heading: "Properties",
        preview: { draw: drawPropertiesSample, stays: true }, // of the next item too
        name: "Hide chosen properties",
        short: "Properties named in a list are not shown in notes.",
        desc: [
          "Hides the properties named in the list below from the Properties block at the top of every note.",
          "They stay in the file, so scripts and searches still read them.",
        ],
        css: CSS_HIDDEN_PROPERTIES,
        lists: [
          {
            key: "hiddenPropertyKeys",
            name: "Hidden properties",
            short: "Property names to hide.",
            desc: [
              "Property names, as written in the frontmatter.",
              "",
              "Upper and lower case do not matter, and neither does the order.",
            ],
            default: [],
            clean: (text) => text.trim().toLowerCase(),
            // Internal (1.16.2): name -> what Obsidian knows of the property; without it nothing is offered
            choices: ({ app }) => Object.keys(app.metadataTypeManager?.getAllProperties?.() ?? {}),
            placeholder: "Property",
            addText: "Type or choose a property first.",
            emptyText: "No properties yet.",
          },
        ],
      },
      {
        key: "collapseProperties",
        name: "Collapse properties",
        short: "Every note opens with its Properties block folded.",
        desc: [
          "When a note opens, its Properties block shows only its heading.",
          "Click the heading to open it, as usual.",
        ],
      },
    ],
  },
  {
    name: "Sidebars",
    desc: "Hidden buttons and tabs, colors for files, hidden folders and files.",
    preview: { draw: drawTabsSample, stays: true },
    items: [
      {
        key: "hideHelp",
        heading: "Buttons and tabs",
        name: "Hide help button",
        desc: [
          "Hides the question mark next to the settings gear, bottom left.",
        ],
        css: hide(".workspace-drawer-vault-actions > .clickable-icon:first-child"),
      },
      {
        key: "hideBacklinksTab",
        name: "Hide backlinks tab",
        short: "The backlinks tab icon in the right sidebar.",
        desc: [
          "Hides the backlinks tab icon.",
          "",
          "Its view comes back on every start, so closing the tab does not last.",
        ],
        requires: [BACKLINKS_CORE],
        css: hide('.workspace-tab-header[data-type="backlink"]'),
      },
      {
        key: "hidePropertiesTab",
        name: "Hide properties tabs",
        desc: [
          "Hides the all properties and file properties tab icons.",
        ],
        requires: [PROPERTIES_CORE],
        css: hide('.workspace-tab-header[data-type="all-properties"], .workspace-tab-header[data-type="file-properties"]'),
      },
      {
        key: "hideOutgoingTab",
        name: "Hide outgoing links tab",
        desc: [
          "Hides the outgoing links tab icon.",
        ],
        requires: [OUTGOING_LINKS_CORE],
        default: false,
        css: hide('.workspace-tab-header[data-type="outgoing-link"]'),
      },
      {
        key: "fileColors",
        heading: "File explorer",
        preview: { draw: drawExplorerSample, stays: true }, // of the hidden folders and files too
        name: "File colors",
        short: "Colors files and folders in the file explorer, by rules.",
        desc: [
          "Colors the names of files and folders in the file explorer.",
          "",
          "How to use:",
          "Right-click a file, a folder or a selection and choose Set color, or add a rule below.",
          "A color set on a folder covers everything in it.",
        ],
        lists: [
          {
            key: FILE_COLOR_RULES_KEY,
            name: "Color rules",
            short: "Tags, folders and files with a color. Between two tags, the lower one in the list wins.",
            desc: [
              "Type or choose a tag, a folder or a file, then pick its color.",
              "",
              "Which rule wins:",
              "The most specific one: a file's own, then a tag's, then the deepest folder's.",
              "The order matters only among tags: a note with two of them takes the color of the lower one in the list.",
              "",
              "To move a rule:",
              "Drag it by its handle, or select it and press Alt + up or down arrow.",
            ],
            default: [],
            textOf: (rule) => rule.target,
            fullText: ({ target, color }) => `${target} (${colorText(colorParts(color))})`,
            // Obsidian's tags ignore case
            idOf: (target) => (target.startsWith("#") ? target.toLowerCase() : target),
            clean: cleanRuleTarget,
            choices: ruleTargetChoices,
            placeholder: "#tag, folder/ or file",
            addText: "Type or choose a tag, a folder or a file first.",
            emptyText: "No rules yet.",
            add: (target, plugin) => plugin.fileColors.askColor([target]),
            describe: describeRule,
            drawEntry: drawRuleEntry,
          },
        ],
      },
      {
        key: "hideFolders",
        name: "Hide folders",
        short: "Chosen folders hidden from the file explorer.",
        desc: [
          "Hides the folders listed below from the file explorer.",
          "They stay on disk: images in them still show in notes, and links still work.",
        ],
        default: false,
        css: (settings) => CSS_HIDDEN_ROWS("folder", settings.hiddenFolders),
        lists: [
          {
            key: "hiddenFolders",
            name: "Hidden folders",
            short: "Folder names or paths to hide.",
            desc: [
              "A name, such as attachments, hides every folder called that, at any depth.",
              "A path, such as projects/attachments, hides only that folder.",
              "For one folder at the top of the vault, start with a slash: /attachments.",
              "",
              "Upper and lower case matter.",
            ],
            default: [],
            ...HIDDEN_LIST("folder", (vault) => vault.getAllFolders(false)),
          },
        ],
      },
      {
        key: "hideFiles",
        name: "Hide files",
        short: "Chosen files hidden from the file explorer.",
        desc: [
          "Hides the files listed below from the file explorer.",
          "They stay on disk, so other programs still read them, and search still finds them.",
        ],
        default: false,
        css: (settings) => CSS_HIDDEN_ROWS("file", settings.hiddenFiles),
        lists: [
          {
            key: "hiddenFiles",
            name: "Hidden files",
            short: "File names or paths to hide.",
            desc: [
              "A name, such as README.md, hides every file called that, at any depth.",
              "A path, such as projects/README.md, hides only that file.",
              "For one file at the top of the vault, start with a slash: /README.md.",
              "",
              "Write the name with its extension, .md for a note. Upper and lower case matter.",
            ],
            default: [],
            ...HIDDEN_LIST("file", (vault) => vault.getFiles()),
          },
        ],
      },
    ],
  },
  {
    name: "Status bar",
    desc: "What it shows, and its font size, zoom and Git buttons.",
    preview: { draw: drawStatusBarSample, stays: true },
    items: [
      {
        key: "hideBacklinks",
        heading: "Hidden items",
        name: "Hide backlinks count",
        desc: [
          "Hides the number of backlinks.",
        ],
        requires: [BACKLINKS_CORE],
        css: hide(".status-bar-item.plugin-backlink"),
      },
      {
        key: "hideProperties",
        name: "Hide properties count",
        desc: [
          "Hides the number of properties.",
        ],
        requires: [PROPERTIES_CORE],
        css: hide(".status-bar-item.plugin-properties"),
      },
      {
        key: "hideSync",
        name: "Hide sync icon",
        desc: [
          "Hides the Obsidian Sync status icon.",
        ],
        requires: [SYNC_CORE],
        css: hide(".status-bar-item.plugin-sync"),
      },
      {
        key: "hideEditingToolbar",
        name: "Hide Editing Toolbar button",
        desc: [
          "Hides the Editing Toolbar plugin's menu button.",
        ],
        requires: [EDITING_TOOLBAR_PLUGIN],
        css: hide(".status-bar-item.editingToolbar-statusbar-button"),
      },
      {
        // The Git plugin's status item: icon div + text div, classes "obsidian-git-statusbar-" + icon/text (its main.js)
        key: "hideGitStatusIcon",
        name: "Hide Git status icon",
        short: "The Git plugin's ready or offline icon; its messages stay.",
        desc: [
          "Hides the Git plugin's check (ready) or globe (offline) icon.",
          "",
          "Its messages (commit, push, pull) stay.",
        ],
        requires: [GIT_PLUGIN],
        css: hide(".obsidian-git-statusbar-icon"),
        default: false, // shown unless turned on (2026-12-01)
      },
      {
        key: "androidStatusBar",
        heading: "On Android",
        endsExample: true,
        name: "Status bar on Android",
        short: "Shows the status bar on Android, as a rounded bar at the bottom right.",
        desc: [
          "Obsidian hides the status bar on phones and tablets; this shows it on Android,",
          "with the font size and zoom buttons, as a rounded bar at the bottom right, above the navigation bar.",
          "",
          "Does nothing on desktop and iOS.",
        ],
        css: CSS_ANDROID_STATUS_BAR,
      },
      {
        key: "fontSizeButton",
        heading: "Font size",
        preview: { draw: drawFontSizeSample, stays: true },
        name: "Font size button",
        short: "A status bar button that changes the font size.",
        desc: [
          "A status bar button with the font size.",
          "",
          "How to use:",
          "Click it for up/down arrows and a slider.",
          "Click it again, or anywhere else, to close them.",
          "",
          "The limits and the step below apply to the slider, the arrows and the commands. Obsidian's own font size controls keep theirs.",
          "",
          "On a phone or tablet only the text of notes changes; the file list, menus and the rest keep their size, as on a computer.",
        ],
        css: () => CSS_FONT_SIZE_PANEL() + (Platform.isMobile ? CSS_MOBILE_INTERFACE_SIZE : ""),
        // The ranges keep min < FONT_SIZE_DEFAULT < max, inside the 10 to 30 px Obsidian accepts
        sliders: [
          { key: "fontSizeMin", name: "Smallest size", unit: "px", min: 10, max: 15, step: 1, default: 10 },
          { key: "fontSizeMax", name: "Largest size", unit: "px", min: 17, max: 30, step: 1, default: 30 },
          { key: "fontSizeStep", name: "Step", unit: "px", min: 1, max: 4, step: 1, default: 1 },
        ],
      },
      {
        key: "zoomButton",
        heading: "Zoom",
        preview: { draw: drawZoomSample, stays: true },
        name: "Zoom button",
        short: "A status bar button that zooms the current tab.",
        desc: [
          "A status bar button that zooms the current tab.",
          "Shown for a note, PDF, image, docx or other file, not for a canvas.",
          "",
          "How to use:",
          "Click it for up/down arrows and a zoom slider for the whole tab; outside notes, also a Fit button.",
          "In an image tab, drag a picture larger than the tab to move it.",
        ],
        requires: [DOCX_PART, EPUB_PART],
        css: CSS_ZOOM_PANEL,
        sliders: [
          {
            key: "zoomStep",
            name: "Zoom step",
            desc: ["How much one click on an arrow, one command or one notch of Ctrl + wheel zooms. The slider in the panel keeps its own step."],
            unit: "%",
            min: 1,
            max: 25,
            step: 1,
            default: 5,
          },
        ],
      },
      {
        key: "ctrlWheelZoom",
        name: "Zoom with Ctrl + wheel",
        short: "Ctrl + wheel zooms the current tab, outside notes.",
        desc: [
          "Ctrl + wheel zooms the current tab, outside notes; in an image tab, toward the pointer.",
          "Works only while the Zoom button is on, and uses its zoom step.",
          "",
          "Off: Ctrl + wheel does what Obsidian does by itself; a PDF still zooms, in Obsidian's own steps.",
        ],
      },
      {
        key: "wordCountDetails",
        heading: "Word count",
        preview: { draw: drawWordCountSample, stays: true },
        name: "Word count details on hover",
        short: "Detailed counts in a tooltip on the word count.",
        desc: [
          "Hides the character count next to the word count, and shows detailed counts when you hover the word count.",
          "",
          "The tooltip:",
          "Words, characters, lines and paragraphs, in Reading view and in Source view, of the note or of the selection.",
          "The note's figures and links.",
        ],
        requires: [WORD_COUNT_CORE],
        css: CSS_WORD_COUNT_DETAILS,
        // From 100: setTooltip leaves out a delay of 0 (1.16.2 app.js), so an earlier one would stay
        sliders: [
          { key: "wordCountDelay", name: "Hover time before the tooltip", unit: "ms", min: 100, max: 3000, step: 100, default: 1000 },
        ],
      },
      {
        key: "gitMenu",
        heading: "Git",
        preview: { draw: drawGitMenuSample, stays: true },
        name: "Git menu",
        short: "A menu of Git actions on the Git plugin's branch name.",
        desc: [
          "A click on the Git plugin's branch name opens a menu: commit, sync, pull, push, switch or create a branch, source control and history.",
          "",
          "Off: the click only switches branch.",
        ],
        requires: [GIT_PLUGIN],
        css: CSS_GIT_MENU,
      },
    ],
  },
  {
    // Tweaks of the PDF view only (the zoom button covers every file type, so it stays in Status bar)
    name: "PDF",
    desc: "The page thumbnails.",
    preview: { draw: drawPdfMarkerSample, stays: true },
    items: [
      {
        key: "pdfViewportMarker",
        heading: "Thumbnails",
        name: "Viewport marker in PDF thumbnails",
        short: "Marks the part of each page in view on the PDF thumbnails.",
        desc: [
          "In a PDF's thumbnail sidebar, marks the part of each page the main view shows.",
          "",
          "Style:",
          "A frame over the thumbnail, or a bar on its left edge.",
        ],
        css: CSS_PDF_VIEWPORT_MARKER,
        dropdowns: [
          { key: "pdfViewportMarkerStyle", name: "Marker style", options: { frame: "Frame", bar: "Bar" }, default: "frame" },
        ],
        sliders: [
          { key: "pdfViewportMarkerStrength", name: "Marker strength", unit: "%", min: 50, max: 150, step: 5, default: 120 },
        ],
        colors: [
          {
            key: "pdfViewportMarkerColor",
            name: "Marker color",
            short: "Default: Obsidian's accent color",
            desc: ["Default: Obsidian's accent color", "", "Its strength follows the slider above."],
            defaultColor: ACCENT_COLOR,
            hasStrength: false,
            drawPreview: drawPdfMarkerColorPreview,
          },
        ],
      },
    ],
  },
];

const ITEMS = GROUPS.flatMap((group) => group.items);

/* Default value of every settings key: a dropdown starts on its `default`
   option, a toggle is on unless its item says `default: false`, a setting
   under a toggle has its own `default`. */
const DEFAULTS = Object.fromEntries([
  ...ITEMS.map((item) => [item.key, item.type === "dropdown" ? item.default : item.default !== false]),
  ...ITEMS.flatMap((item) => subSettings(item).map((sub) => [sub.key, sub.default])),
  [DISABLED_COMMANDS_KEY, []],
]);

const OTHER_SETTINGS = {}; // every setting is in GROUPS (see the settings-values block)

const GROUPS_HEADING = "Tweaks"; // the title above the groups on the first settings page
const REPO_URL = "https://github.com/tbularca/obsidian-interface-tweaks";

/* The tab in Settings with the pages of the notes left out (exclusionPage).
   On these pages every list has a titled box of its own, with its counts in
   the title, and a last box checks a note. Their rows stand on another
   page, at the end of the zone their `within` names (2026-12-30), not on
   the first one. */
class ExclusionSettingTab extends InterfaceSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.checkedPaths = new Map(); // switch key -> the path in the field of its "Check a note"
    this.checkAnswers = new Set(); // per such row on the page, a function that brings its answer up to date
  }

  hide() {
    this.checkAnswers.clear();
    super.hide();
  }

  getSettingDefinitions() {
    const [groupsBox, ...others] = super.getSettingDefinitions();
    const inside = new Set(GROUPS.filter(({ within }) => within).map(({ name }) => name));
    return [{ ...groupsBox, items: groupsBox.items.filter(({ name }) => !inside.has(name)) }, ...others];
  }

  // On the row that opens a page, the number of entries instead of On
  groupValue(group) {
    const item = group.items.find(({ leavesOut }) => leavesOut);
    if (item === undefined || !this.plugin.settings[item.key]) return super.groupValue(group);
    const count = this.plugin.noteExclusions.countEntries(item.key);
    return count === 0 ? "None" : entryCount(count);
  }

  groupBoxes(group) {
    const boxes = super.groupBoxes(group);
    const pages = GROUPS.filter(({ within }) => within?.page === group.name);
    if (pages.length === 0) return boxes;
    const zoneStart = boxes.findIndex(({ heading }) => heading === pages[0].within.heading);
    const nextZone = boxes.findIndex(({ heading }, index) => index > zoneStart && heading);
    const items = pages.map((page) => this.groupPage(page));
    return boxes.toSpliced(nextZone < 0 ? boxes.length : nextZone, 0, { type: "group", id: "inner-pages", items });
  }

  itemBoxes(item) {
    if (!item.leavesOut) return super.itemBoxes(item);
    const isOn = () => Boolean(this.plugin.settings[item.key]);
    const listBoxes = item.lists.flatMap((list) => [
      {
        type: "group",
        id: `${list.key}-add`,
        heading: this.plugin.noteExclusions.listTitle(item.key, list.kind),
        visible: isOn,
        items: [this.subRow(item, list, (row) => this.drawListAdd(row, list))],
      },
      this.listBox(item, list),
    ]);
    return [
      { type: "group", id: item.key, heading: item.heading, items: [this.itemRow(item)] },
      ...listBoxes,
      { type: "group", id: `${item.key}-check`, heading: "Check a note", items: [this.checkRow(item)] },
    ];
  }

  // A text field that names a note; the answer is in the row's description
  checkRow(item) {
    return {
      id: `${item.key}-check`,
      name: "Is it left out?",
      searchable: false, // nothing to set here
      render: (row) => {
        const path = () => this.checkedPaths.get(item.key) ?? "";
        const showAnswer = () => row.setDesc(this.plugin.noteExclusions.checkText(item.key, path()));
        const check = (text) => {
          this.checkedPaths.set(item.key, cleanNotePath(text, this.plugin));
          showAnswer();
        };
        row.descEl.setAttribute("aria-live", "polite"); // a screen reader says the new answer
        row.addText((text) => {
          text.inputEl.style.width = LIST_INPUT_WIDTH;
          text.setPlaceholder("Note").setValue(path()).onChange(check);
          const notes = EXCLUSION_KINDS.find(({ key }) => key === "Files");
          new ListSuggest(this.app, text.inputEl, () => notes.choices(this.plugin), check);
        });
        showAnswer();
        this.checkAnswers.add(showAnswer);
        return () => this.checkAnswers.delete(showAnswer);
      },
    };
  }

  // A setting on the open page changed: the answers follow, as the examples do
  refreshPreview() {
    super.refreshPreview();
    for (const showAnswer of this.checkAnswers) showAnswer();
  }
}

// Folder-list settings and the language each one sets, in tie-break order (Romanian first)
const HYPH_FOLDER_LISTS = [
  ["romanianFolders", "ro"],
  ["englishFolders", "en"],
];

// Text the hyphenator leaves alone: a selector list for Element.closest()
const HYPH_SKIP = [
  "code",
  "pre",
  "kbd",
  ".math",
  "mjx-container",
  "svg",
  "a.external-link",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  ".callout-title",
  ".metadata-container",
  ".frontmatter",
].join(", ");

const STYLE_ID_PREFIX = "interface-tweaks-"; // id of a tweak's <style> = prefix + its key
const RERENDER_DELAY_MS = 400; // wait for a slider drag to settle before re-rendering

// What the reset-all window says above the list of changes (TweaksSettingTab.askResetAll)
const RESET_ALL_TEXT =
  "Every toggle, slider, dropdown and color goes back to its default, and the lists become empty: Romanian folders, English folders, hidden properties, file color rules, hidden folders, hidden files and the notes left out. The current settings are backed up first; Restore an earlier version brings them back.";

/* Until 3.10.0 a list was one text: the color rules separated by semicolons,
   the others by commas. Read as before and made an array, with every rule
   kept, also those with an invalid color. An array stays as it is, without
   what cannot be an entry of it; anything else gives way to the default. */
const OLD_LIST_READERS = {
  [FILE_COLOR_RULES_KEY]: parseFileColorRules,
  hiddenPropertyKeys: (text) => commaList(text).map((key) => key.toLowerCase()),
  romanianFolders: (text) => commaList(text).map(cleanFolder).filter(Boolean),
  englishFolders: (text) => commaList(text).map(cleanFolder).filter(Boolean),
};

function migrateLists(data) {
  for (const [key, readOldList] of Object.entries(OLD_LIST_READERS)) {
    const saved = data[key];
    if (typeof saved === "string") {
      data[key] = readOldList(saved);
    } else if (Array.isArray(saved)) {
      const textOf = (entry) => (key === FILE_COLOR_RULES_KEY ? entry?.target : entry);
      data[key] = saved.filter((entry) => typeof textOf(entry) === "string");
    } else {
      delete data[key];
    }
  }
}

/* The hidden folders and files, as the settings page saves them: usable
   texts, once each. Anything but an array gets the default (withRightTypes). */
function cleanHiddenLists(data) {
  for (const key of ["hiddenFolders", "hiddenFiles"]) {
    if (!Array.isArray(data[key])) continue;
    const entries = data[key].filter((entry) => typeof entry === "string").map(cleanHiddenEntry);
    data[key] = [...new Set(entries)].filter((entry) => entry !== "");
  }
}

/* Settings saved by 2.1.0 had a justifiedText toggle; 2.2.0 has the textAlign
   dropdown. Carry the old choice over, then drop the old key. */
function migrateOldSettings(data) {
  if ("justifiedText" in data && !("textAlign" in data)) {
    data.textAlign = data.justifiedText ? "justified" : "ragged";
  }
  delete data.justifiedText;
  // 2.3.0 briefly opened every file at a saved zoom; dropped the same day (2026-11-13)
  delete data.zoomValue;
}

/* Valid settings from raw saved data: data.json, an export or a backup.
   Works on a copy and never throws; what cannot be used gets its default.
   The old forms are brought up to date first: a list was a text once, which
   withRightTypes would leave out. */
function settingsFrom(raw) {
  const data = isPlainObject(raw) ? structuredClone(raw) : {};
  migrateOldSettings(data);
  migrateLists(data);
  cleanHiddenLists(data);
  cleanExclusionLists(data);
  return Object.assign(freshDefault(DEFAULTS), withRightTypes(data));
}

// The text nodes under el, collected before any of them is changed
function textNodesOf(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  return textNodes;
}

// A capital after the first letter means an acronym or a name like OSPFv3
const hasInnerCapital = (word) => /\p{Lu}/u.test(word.slice(1));

module.exports = class InterfaceTweaks extends Plugin {
  // Start: load the settings, then set up every tweak
  async onload() {
    this.setUpSettings(await this.loadData());
    this.styleEls = new Map(); // key -> <style>, only for tweaks that are on

    this.noteExclusions = new NoteExclusions(this); // before the hyphenation, which asks it
    this.setUpHyphenation();

    this.applyCss();
    this.addPaletteCommands();
    this.addSettingTab(new ExclusionSettingTab(this.app, this));

    // Font size button in the status bar: created once, shown or hidden in apply()
    this.fontSizeButton = new FontSizeButton(this);
    this.fontSizeButton.setVisible(this.settings.fontSizeButton);
    // Zoom button: created once; it shows itself only for files that are not notes
    this.zoomButton = new ZoomButton(this);
    this.app.workspace.onLayoutReady(() => this.zoomButton.setEnabled(this.settings.zoomButton));
    // Git menu: listens for clicks on the Git plugin's branch name while on
    this.gitMenu = new GitMenu(this);
    this.gitMenu.setEnabled(this.settings.gitMenu);
    // Character count on hover: one document listener while on
    this.styledTooltips = new StyledTooltips(this); // the word count and settings tooltips use it
    this.wordCountDetails = new WordCountDetails(this);
    this.wordCountDetails.setEnabled(this.settings.wordCountDetails);
    // Editing Toolbar kept on window blur: one window listener while on
    this.keepEditingToolbar = new KeepEditingToolbar(this);
    this.keepEditingToolbar.setEnabled(this.settings.keepEditingToolbar);
    // Properties block collapsed when a note opens: one workspace listener while on
    this.collapseProperties = new CollapseProperties(this);
    this.collapseProperties.setEnabled(this.settings.collapseProperties);
    // File colors: one <style>, the explorer's menu and the note index followed while on
    this.fileColors = new FileColors(this);
    this.app.workspace.onLayoutReady(() => this.fileColors.setEnabled(this.settings.fileColors));
    // Centered figures: marked only while the toggle is on; apply() re-renders when it changes
    this.registerMarkdownPostProcessor((el) => {
      if (this.settings.centerFigures) markFigures(el);
    });
    // Side figures: their notes kept fully rendered, one workspace listener while on
    this.fullyRenderedNotes = new FullyRenderedNotes(this);
    this.app.workspace.onLayoutReady(() => this.fullyRenderedNotes.setEnabled(this.settings.sideFiguresFullRender));
    // Viewport marker in PDF thumbnails: finds each PDF's viewer through the zoom button
    this.pdfViewportMarkers = new PdfViewportMarkers(this);
    this.app.workspace.onLayoutReady(() => this.pdfViewportMarkers.setEnabled(this.settings.pdfViewportMarker));
    // Paragraph numbers: a post-processor numbers the paragraphs, a header button per note tab shows them
    this.paragraphNumbers = new ParagraphNumbers(this);
    // Code colors: language classes on editor lines, C/C++ names wrapped in Reading view
    this.codeColors = new CodeColors(this);
    this.app.workspace.onLayoutReady(() => this.paragraphNumbers.setEnabled(this.settings.paragraphNumbers));
    /* Last, after every setup above: enabled while Obsidian runs, the layout
       is already ready and onLayoutReady calls back at once, so apply()
       must find the font size button and the rest in place (2026-12-02: turning the plugin on crashed with a feature not set up
       yet) */
    this.app.workspace.onLayoutReady(() => this.apply());
  }

  setUpHyphenation() {
    // The numbers: fewest letters before the first and after the last break (see the header)
    this.hyphenators = {
      ro: new Hyphenator(HYPH_RO, "", 2, 2, true),
      en: new Hyphenator(HYPH_EN, HYPH_EN_EXC, 2, 3, false),
    };
    this.registerMarkdownPostProcessor((el, context) => this.hyphenateEl(el, context.sourcePath));
    // A setting change re-renders the open notes: on adds soft hyphens, off removes them
    const rerender = () => {
      this.noteExclusions.forgetRendered();
      this.rerenderAll();
    };
    this.rerenderSoon = debounce(rerender, RERENDER_DELAY_MS, true);
    this.lastHyphSignature = this.hyphSignature();
  }

  // ---- shared: plugin-settings ----
  /* Take in the saved settings (raw: what loadData gave), with what follows
     them: their backups and the commands. First in onload. */
  setUpSettings(raw) {
    this.settings = settingsFrom(raw);
    this.backups = new SettingsBackups(this);
    this.pluginCommands = new PluginCommands(this);
  }

  // Add, refresh or remove the <style> element of every tweak that has CSS
  applyCss() {
    for (const item of ITEMS) {
      if (!item.css) continue;
      let styleEl = this.styleEls.get(item.key);
      if (this.settings[item.key]) {
        if (!styleEl) {
          styleEl = document.createElement("style");
          styleEl.id = STYLE_ID_PREFIX + item.key;
          document.head.appendChild(styleEl);
          this.styleEls.set(item.key, styleEl);
        }
        styleEl.textContent = item.css(this.settings); // rebuilt every time, so slider values apply at once
      } else if (styleEl) {
        styleEl.remove();
        this.styleEls.delete(item.key);
      }
    }
  }

  // Every save goes through here, so the backups see each change of the settings
  async saveData(settings) {
    this.backups.followSave(settings);
    await super.saveData(settings);
  }

  async save() {
    await this.saveData(this.settings);
    if (this.isUnloaded) return; // turned off while the file was written: nothing may be set up again
    this.pluginCommands.follow();
    this.apply();
  }

  /* Put other settings in place of all of them, for a reset, an import or a
     restore (reason: a key of BACKUP_REASONS). The current ones are backed
     up first; when that fails, this throws and nothing has changed. The
     settings object is changed in place, not replaced, so any code that read
     plugin.settings earlier sees the new values. The per-note flags
     (NoteFlags) are not settings: the current ones stay. The errors are
     sentences for the user. */
  async replaceSettings(settings, reason) {
    try {
      await this.backups.add(reason);
    } catch (error) {
      console.error(`${this.manifest.name}: could not back up the settings`, error);
      throw new Error(`nothing was changed, because the current settings could not be backed up (${error.message}).`);
    }
    const current = this.settings;
    const noteState = current[NOTE_STATE_KEY];
    for (const key of Object.keys(current)) delete current[key];
    Object.assign(current, freshDefault(settings));
    if (noteState !== undefined) current[NOTE_STATE_KEY] = noteState;
    await this.save();
    // Obsidian's saveData does not report a failed write (1.16.2 app.js: writeJson), so read it back
    const saved = settingsCopy((await this.loadData()) ?? {});
    if (!isSameValue(saved, settingsCopy(current))) {
      throw new Error("the settings were changed, but could not be saved: a restart brings the old ones back.");
    }
  }
  // ---- end shared: plugin-settings ----

  // Bring every tweak in line with the current settings
  apply() {
    if (this.isUnloaded) return; // the layout can become ready, or a save end, after the plugin was turned off
    this.applyCss();
    if (this.fontSizeButton) this.fontSizeButton.setVisible(this.settings.fontSizeButton);
    if (this.zoomButton) this.zoomButton.setEnabled(this.settings.zoomButton);
    if (this.gitMenu) this.gitMenu.setEnabled(this.settings.gitMenu);
    if (this.wordCountDetails) this.wordCountDetails.setEnabled(this.settings.wordCountDetails);
    if (this.keepEditingToolbar) this.keepEditingToolbar.setEnabled(this.settings.keepEditingToolbar);
    if (this.collapseProperties) this.collapseProperties.setEnabled(this.settings.collapseProperties);
    if (this.pdfViewportMarkers) this.pdfViewportMarkers.setEnabled(this.settings.pdfViewportMarker);
    if (this.paragraphNumbers) this.paragraphNumbers.setEnabled(this.settings.paragraphNumbers);
    if (this.fileColors) this.fileColors.setEnabled(this.settings.fileColors);
    if (this.fullyRenderedNotes) this.fullyRenderedNotes.setEnabled(this.settings.sideFiguresFullRender);
    if (this.codeColors) this.codeColors.setLanguages(this.settings);
    if (this.noteExclusions) this.noteExclusions.follow();

    const signature = this.hyphSignature();
    if (signature !== this.lastHyphSignature) {
      this.lastHyphSignature = signature;
      this.rerenderSoon();
    }
  }

  // ---- Hyphenation ----

  /* The settings that decide what the post-processors add (soft hyphens,
     paragraph numbers, FIGURE_CLASS); apply() re-renders when this changes */
  hyphSignature() {
    const settings = this.settings;
    return JSON.stringify([
      settings.hyphenation,
      settings.hyphMinWord,
      settings.romanianFolders,
      settings.englishFolders,
      settings.otherNotesLanguage,
      settings.paragraphNumbers,
      settings.centerFigures,
      settings.codeColorsCpp, // the C/C++ names wrapped by CodeColors
      settings[NO_HYPHEN_KEY] && EXCLUSION_KINDS.map((kind) => settings[exclusionKey(NO_HYPHEN_KEY, kind)]),
    ]);
  }

  // ---- shared: rerender-all ----
  // Render every open note again in Reading view, which runs the post-processor again
  rerenderAll() {
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (view instanceof MarkdownView && view.previewMode) view.previewMode.rerender(true);
    });
  }
  // ---- end shared: rerender-all ----

  /* Hyphenation language of a note: "ro", "en" or "none" (2026-12-01).
     The longest listed folder that contains the note wins, so a subfolder
     listed in one language overrides its parent listed in the other; a folder
     in both lists counts as Romanian (checked first). A note in no listed
     folder takes the "Language of other notes" setting. */
  hyphLanguage(path) {
    let language = this.settings.otherNotesLanguage;
    let matchedLength = -1;
    for (const [folder, listLanguage] of this.hyphFolders()) {
      if (path.startsWith(folder + "/") && folder.length > matchedLength) {
        matchedLength = folder.length;
        language = listLanguage;
      }
    }
    return language;
  }

  /* Both folder settings as [folder, language] pairs, Romanian first. The
     post-processor asks for every rendered block, so the pairs are made
     once and kept until one of the two settings changes, which makes a new
     array. */
  hyphFolders() {
    const source = HYPH_FOLDER_LISTS.map(([key]) => this.settings[key]);
    const unchanged = this.hyphFoldersSource && source.every((folders, index) => folders === this.hyphFoldersSource[index]);
    if (!unchanged) {
      this.hyphFoldersSource = source;
      this.hyphFoldersCache = HYPH_FOLDER_LISTS.flatMap(([key, listLanguage]) =>
        this.settings[key].map((folder) => [folder, listLanguage])
      );
    }
    return this.hyphFoldersCache;
  }

  // Markdown post-processor: put soft hyphens into the text of one rendered block
  hyphenateEl(el, path) {
    if (!this.settings.hyphenation || !path) return;
    const file = this.app.vault.getAbstractFileByPath(path);
    // Kanban cards are too narrow for hyphens. The post-processor runs before
    // the card sits in the board, so the board is known by its file, not its DOM
    if (file && this.isKanbanBoard(file)) return;
    if (file && this.noteExclusions.isRenderedWithoutHyphens(file)) return;

    const language = this.hyphLanguage(path);
    if (language === "none") return;
    const hyphenator = this.hyphenators[language] ?? this.hyphenators.en; // an unknown saved value falls back to English, the default
    const hyphenate = this.textHyphenator(hyphenator);
    for (const textNode of textNodesOf(el)) {
      if (!textNode.parentElement || textNode.parentElement.closest(HYPH_SKIP)) continue;
      const text = textNode.nodeValue;
      const hyphenated = hyphenate(text);
      if (hyphenated !== text) textNode.nodeValue = hyphenated;
    }
  }

  // A function that gives a text with soft hyphens in its long words
  textHyphenator(hyphenator) {
    const longWord = new RegExp(`\\p{L}{${this.settings.hyphMinWord},}`, "gu");
    return (text) => text.replace(longWord, (word) => (hasInnerCapital(word) ? word : hyphenator.hyphenate(word)));
  }

  // ---- Kanban boards: left alone by the hyphenation ----

  // True for a Kanban board: the plugin marks its files with kanban-plugin in the frontmatter
  isKanbanBoard(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    return !!(cache && cache.frontmatter && cache.frontmatter["kanban-plugin"]);
  }

  /* Command palette entries for the tweaks' buttons (2026-12-02), so
     each can get a hotkey. Obsidian puts the plugin's name before each one
     ("Interface Tweaks: Zoom in"; 1.15.1 app.js, addCommand). A
     command is listed only while its tweak is on and has something to act
     on (checkCallback), and does what the button does. */
  addPaletteCommands() {
    const activeNote = () => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      return view?.file ? view : null;
    };
    // id, name, one line for the settings, whether it can run now, what it does
    const commands = [
      [
        "toggle-paragraph-numbers",
        "Toggle paragraph numbers",
        "Shows or hides the paragraph numbers of the active note.",
        () => this.paragraphNumbers?.enabled && activeNote(),
        () => this.paragraphNumbers.toggleNote(activeNote()),
      ],
      [
        "font-size-increase",
        "Increase font size",
        "Makes the text one step larger.",
        () => this.settings.fontSizeButton,
        () => this.fontSizeButton.stepSize(1),
      ],
      [
        "font-size-decrease",
        "Decrease font size",
        "Makes the text one step smaller.",
        () => this.settings.fontSizeButton,
        () => this.fontSizeButton.stepSize(-1),
      ],
      [
        "font-size-reset",
        "Reset font size",
        "Puts the text back to Obsidian's default size.",
        () => this.settings.fontSizeButton,
        () => this.fontSizeButton.setSize(FONT_SIZE_DEFAULT),
      ],
      // Zoom: the tab the zoom button works on (ZoomButton.view: the last tab that shows a file, not a canvas)
      [
        "zoom-in",
        "Zoom in",
        "Zooms the current tab in, one step.",
        () => this.zoomButton?.view,
        () => this.zoomButton.stepZoom(1),
      ],
      [
        "zoom-out",
        "Zoom out",
        "Zooms the current tab out, one step.",
        () => this.zoomButton?.view,
        () => this.zoomButton.stepZoom(-1),
      ],
      [
        "zoom-reset",
        "Reset zoom",
        "Puts the current tab back to 100%.",
        () => this.zoomButton?.view,
        () => this.zoomButton.setZoom(ZOOM_DEFAULT),
      ],
      [
        "zoom-fit",
        "Fit to page",
        "Fits the picture, PDF or other file to its tab.",
        // A note wraps to the tab already, so it has no Fit (as in the zoom panel)
        () => this.zoomButton?.view && this.zoomButton.view.file?.extension !== NOTE_EXTENSION,
        () => this.zoomButton.fitToPage(),
      ],
    ];
    for (const [id, name, desc, canRun, run] of commands) {
      this.pluginCommands.add(desc, {
        id,
        name,
        checkCallback: (checking) => {
          if (!canRun()) return false;
          if (!checking) run();
          return true;
        },
      });
    }
  }

  // Stop: undo every tweak
  onunload() {
    this.isUnloaded = true;
    // The status bar item goes away with the plugin; the open panel does not
    if (this.fontSizeButton) this.fontSizeButton.collapse();
    // Takes back the CSS zoom of images and other views; a PDF keeps its scale
    if (this.zoomButton) this.zoomButton.setEnabled(false);
    if (this.gitMenu) this.gitMenu.collapse();
    // A document listener Obsidian does not know about
    if (this.wordCountDetails) this.wordCountDetails.setEnabled(false);
    if (this.keepEditingToolbar) this.keepEditingToolbar.setEnabled(false);
    if (this.collapseProperties) this.collapseProperties.setEnabled(false);
    if (this.fileColors) this.fileColors.setEnabled(false);
    // Gives every note its own render margin back
    if (this.fullyRenderedNotes) this.fullyRenderedNotes.setEnabled(false);
    // Removes every marker and the PDF listeners, which Obsidian does not know about
    if (this.pdfViewportMarkers) this.pdfViewportMarkers.setEnabled(false);
    if (this.noteExclusions) this.noteExclusions.release();
    // Removes every header button and the class that shows the numbers
    if (this.paragraphNumbers) this.paragraphNumbers.setEnabled(false);
    for (const styleEl of this.styleEls.values()) styleEl.remove();
    this.styleEls.clear();
    if (this.settings.hyphenation) {
      this.settings.hyphenation = false; // the post-processor stays registered until unload ends
      this.rerenderAll();
    }
  }
};

/* Font size button in the status bar (2026-11-11).

   The button shows the a-large-small icon (large A, small a) and the current
   size. A click opens a small panel above it: on the left an up and a down
   arrow, one step each (2026-12-01), on the right the title, a reset
   button and a slider to drag. A second click on the button, a click
   anywhere else or Escape collapses it again.

   The size is Obsidian's own Settings > Appearance > Font size. The plugin
   reads and writes it with app.getBaseFontSize() and app.setBaseFontSize(n),
   the methods the Appearance slider itself calls (Obsidian 1.15.0 app.js).
   They are internal, not public API. Obsidian keeps the value per device
   (localStorage "base-font-size"), clamps it to 10..30 px and defaults to
   16 px. The panel, its arrows and the commands stay between the
   fontSizeMin and fontSizeMax settings, fontSizeStep apart. setBaseFontSize ends in updateFontSize(), which fires the workspace
   event "css-change"; listening to it keeps the label right when the size is
   changed in Appearance or with Ctrl + mouse wheel. */

const FONT_SIZE_DEFAULT = 16; // px, as in Obsidian's Appearance settings (1.15.0 app.js)
const PANEL_GAP = 6; // px between the panel and the top of the status bar
const FONT_SIZE_ICON = "a-large-small";
// Lucide icons of the up/down arrows in the font size and zoom panels
const STEP_UP_ICON = "chevron-up";
const STEP_DOWN_ICON = "chevron-down";

// An icon-only arrow button of a panel, calling onClick on each click
function createStepButton(parentEl, icon, label, onClick) {
  const stepEl = parentEl.createEl("button");
  stepEl.setAttribute("aria-label", label);
  setIcon(stepEl, icon);
  stepEl.addEventListener("click", onClick);
}

/* The size one step up (direction 1) or down (-1), inside the limits of the
   settings. A size already past a limit (set in Appearance, or before the
   limit was changed) never moves against the direction asked for. */
function steppedFontSize(size, direction, { fontSizeMin, fontSizeMax, fontSizeStep }) {
  const next = Math.min(fontSizeMax, Math.max(fontSizeMin, size + direction * fontSizeStep));
  return (next - size) * direction > 0 ? next : size;
}

/* The font size panel in parentEl: the up and down arrows in a column on the
   left; on the right a title with a reset button, and the slider under them.
   step(direction) and set(size) do what its controls ask for; the status bar
   button and the example on the settings page each give their own. */
function createFontSizePanel(parentEl, { step, set }) {
  const panelEl = parentEl.createDiv({ cls: "interface-tweaks-font-panel" });
  const bodyEl = panelEl.createDiv({ cls: "interface-tweaks-font-body" });

  const stepsEl = bodyEl.createDiv({ cls: "interface-tweaks-font-steps" });
  createStepButton(stepsEl, STEP_UP_ICON, "Larger font", () => step(1));
  createStepButton(stepsEl, STEP_DOWN_ICON, "Smaller font", () => step(-1));

  const mainEl = bodyEl.createDiv({ cls: "interface-tweaks-font-main" });
  const row = mainEl.createDiv({ cls: "interface-tweaks-font-row" });
  const titleEl = row.createSpan();
  const resetEl = row.createEl("button", { text: `Reset (${FONT_SIZE_DEFAULT})` });
  resetEl.addEventListener("click", () => set(FONT_SIZE_DEFAULT));

  // The class "slider" gives the input Obsidian's own slider look
  const sliderEl = mainEl.createEl("input", { cls: "slider" });
  sliderEl.type = "range";
  roundSliderThumb(sliderEl);
  // "input" fires on every step of the drag, so the text resizes live
  sliderEl.addEventListener("input", () => set(Number(sliderEl.value)));
  return { panelEl, titleEl, sliderEl };
}

/* The colored part of a panel's slider, up to its thumb: Obsidian sets it only
   for sliders of its own component (1.16.2 app.js, updateDisplay). On mobile
   only: on a computer the panels stay as they are (2026-12-31). */
function fillPanelSlider(sliderEl) {
  if (!Platform.isMobile) return;
  const [min, max, value] = [sliderEl.min, sliderEl.max, sliderEl.value].map(Number);
  sliderEl.setCssProps({ "--slider-fill-ratio": String(max > min ? (value - min) / (max - min) : 0) });
}

// The slider of a font size panel with the limits and the step of the settings; show the size again after it
function limitFontSizeSlider(sliderEl, { fontSizeMin, fontSizeMax, fontSizeStep }) {
  sliderEl.min = String(fontSizeMin);
  sliderEl.max = String(fontSizeMax);
  sliderEl.step = String(fontSizeStep);
}

function showFontSize({ titleEl, sliderEl }, size) {
  titleEl.setText(`Font size: ${size} px`);
  sliderEl.value = String(size);
  fillPanelSlider(sliderEl);
}

class FontSizeButton {
  constructor(plugin) {
    this.plugin = plugin;
    this.app = plugin.app;
    this.panelEl = null; // the open panel; null while collapsed
    this.panel = null; // the parts of the panel opened last (createFontSizePanel)

    // Obsidian removes a status bar item by itself when the plugin unloads
    this.buttonEl = plugin.addStatusBarItem();
    this.buttonEl.classList.add("mod-clickable", "interface-tweaks-font-button");
    // Above the button, as Obsidian's own status bar items (1.15.1 app.js); the default, below, leaves the window
    setTooltip(this.buttonEl, "Font size", { placement: "top" });
    this.buttonEl.addEventListener("click", () => this.toggle());
    // Lucide icon shipped with Obsidian 1.15.0: a large A next to a small a
    setIcon(this.buttonEl.createSpan(), FONT_SIZE_ICON);
    this.sizeEl = this.buttonEl.createSpan(); // the number, set by updateLabel()
    this.updateLabel();

    plugin.registerEvent(this.app.workspace.on("css-change", () => this.updateLabel()));
    plugin.registerDomEvent(document, "mousedown", (event) => this.collapseIfOutside(event));
    plugin.registerDomEvent(document, "keydown", (event) => {
      if (event.key === "Escape") this.collapse();
    });
  }

  /* Show or hide the button (the settings toggle); hiding also collapses the
     panel. An open one takes the current limits: Settings has a window of its
     own, so the panel can be open while they change. */
  setVisible(visible) {
    this.buttonEl.style.display = visible ? "" : "none";
    if (!visible) {
      this.collapse();
    } else if (this.panelEl) {
      this.updateLimits();
    }
  }

  // The open panel's slider with the limits and the step of the settings
  updateLimits() {
    limitFontSizeSlider(this.panel.sliderEl, this.plugin.settings);
    this.updateLabel(); // puts the size back: the browser moves a value outside the limits
  }

  // Obsidian's font size, in px
  currentSize() {
    return this.app.getBaseFontSize();
  }

  // Button text and, while the panel is open, its title and slider
  updateLabel() {
    const size = this.currentSize();
    this.sizeEl.setText(String(size));
    if (!this.panelEl) return;
    showFontSize(this.panel, size);
  }

  setSize(size) {
    this.app.setBaseFontSize(size); // also fires css-change, which calls updateLabel()
  }

  // One arrow click or command: a step up (direction 1) or down (-1)
  stepSize(direction) {
    const size = this.currentSize();
    const next = steppedFontSize(size, direction, this.plugin.settings);
    if (next !== size) this.setSize(next);
  }

  // A click on the button: open the panel, or close it when it is open
  toggle() {
    if (this.panelEl) {
      this.collapse();
    } else {
      this.expand();
    }
  }

  expand() {
    this.panel = createFontSizePanel(document.body, {
      step: (direction) => this.stepSize(direction),
      set: (size) => this.setSize(size),
    });
    this.panelEl = this.panel.panelEl;
    this.updateLimits();
    this.placePanel();
  }

  // Above the button, right edges aligned, so the panel never leaves the window
  placePanel() {
    const rect = this.buttonEl.getBoundingClientRect();
    this.panelEl.style.bottom = `${window.innerHeight - rect.top + PANEL_GAP}px`;
    this.panelEl.style.right = `${window.innerWidth - rect.right}px`;
  }

  // Remove the panel; does nothing while it is closed
  collapse() {
    if (!this.panelEl) return;
    this.panelEl.remove();
    this.panelEl = null;
  }

  // A click outside both the panel and the button closes the panel. The
  // button is excluded because its own click handler toggles it.
  collapseIfOutside(event) {
    if (!this.panelEl) return;
    if (this.panelEl.contains(event.target)) return;
    if (this.buttonEl.contains(event.target)) return;
    this.collapse();
  }
}

/* Zoom button in the status bar (2026-11-13).

   Shown while the most recent tab shows a file that is not a .canvas (which
   has its own zoom): a note, PDF, image, docx, epub and the like. Notes were
   skipped until the owner asked for a whole-note zoom (2026-12-01); in a note it
   scales text, figures and margins together, beside the font size button,
   which changes only the text. It shows the zoom-in icon and the tab's zoom
   in percent. A click opens a panel with up/down arrows on the left, one
   zoomStep (a setting) each (2026-12-01), with a Fit button under them for
   every file that is not a note (FIT_* below), and on the right a slider to
   drag and preset buttons (ZOOM_PRESETS, 100% among them, which also takes back a CSS
   zoom); it closes like
   the font size panel (the button again, a click elsewhere, Escape).

   PDF tabs: the button sets the scale of PDF.js itself, so the pages are
   redrawn sharp at the new size. Obsidian 1.15.1 app.js: the "pdf" view keeps
   PDF.js's PDFViewer at view.viewer.child.pdfViewer.pdfViewer (its own
   arrow-key handler reads it there); currentScale is the scale as a number
   (1 = 100%), and every change fires "scalechanging" on the viewer's
   eventBus, which keeps the label right when the PDF toolbar or Ctrl + wheel
   zooms. These are internal fields, not public API: if an update renames
   them, the slider does nothing in PDFs and nothing breaks. The viewer is
   created after the tab opens, so the button looks for it again a few times
   (PDF_RETRY_*).

   Image tabs (2026-12-27): Obsidian caps the picture at the width of
   the tab (max-width: 100%, measured in 1.16.2), so CSS zoom on the container
   left a large picture as it was. The zoom sets the picture's width instead;
   100% = the size Obsidian gives it. The point under the pointer (Ctrl +
   wheel), or the middle of the tab (panel, commands), stays in place, and
   dragging with the left button scrolls the tab.

   Every other tab: CSS zoom on each child of the view's content element.

   The zoom of an image or other tab is remembered while the tab stays open.
   The 100% button, turning the toggle off or disabling the plugin removes it.

   No zoom is applied on its own: every file opens the way Obsidian shows it,
   and the panel changes only the current tab (2026-11-13, after a
   saved zoom applied to every file was tried and dropped). */

const ZOOM_MIN = 25; // %
const ZOOM_MAX = 400; // %
const ZOOM_SLIDER_STEP = 5; // %, of the panel's slider; the arrows, the commands and the wheel have the zoomStep setting
const ZOOM_DEFAULT = 100; // %
const ZOOM_PRESETS = [100, 150, 200]; // % (2026-11-13): one button each, under the slider
const ZOOM_ICON = "zoom-in"; // Lucide icon shipped with Obsidian 1.15.1
// A canvas has its own zoom, so it does not get this one
const ZOOM_SKIP_EXTENSIONS = ["canvas"];
const PDF_VIEW_TYPE = "pdf";
const IMAGE_VIEW_TYPE = "image"; // Obsidian's view of an image file, svg included (1.16.2)
const PANNING_CLASS = "interface-tweaks-panning"; // on the tab's content while its picture is dragged
/* Fit button (2026-12-01), not shown for notes. PDF: PDF.js's own
   "page-width" scale (page as wide as the tab; "page-fit", the whole page
   height included, left a portrait page small in a wide tab). Image: Obsidian's image view puts
   the <img> in .image-container (1.15.1 app.js); fit = whole picture in the
   tab. docx: the Docxer plugin renders each page as a <section> in
   .docx-wrapper (docx-preview); fit = page as wide as the tab. Anything else
   (epub...) wraps its text to the tab, so fit = 100%. */
const NOTE_EXTENSION = "md";
// Wheel movement (deltaY, px) for one Ctrl + wheel zoom step; meant to be one mouse notch (untested)
const WHEEL_STEP_DELTA = 50;
const PDF_FIT_SCALE = "page-width";
const FIT_IMAGE_SELECTOR = ".image-container img";
const FIT_PAGE_SELECTOR = ".docx-wrapper > section";
const PDF_RETRY_MS = 250; // wait between two looks for a PDF viewer still loading
const PDF_RETRY_COUNT = 20; // about 5 s in all

/* The zoom panel in parentEl: the up and down arrows in a column on the left;
   on the right the title, the slider, then one button per preset zoom. The
   arrow classes get their look from CSS_ZOOM_PANEL, copied from the font size
   panel's. step(direction), set(zoom) and fit() do what its controls ask
   for; fit null leaves the Fit button out. */
function createZoomPanel(parentEl, { step, set, fit }) {
  const panelEl = parentEl.createDiv({ cls: "interface-tweaks-zoom-panel" });
  const bodyEl = panelEl.createDiv({ cls: "interface-tweaks-zoom-body" });

  const stepsEl = bodyEl.createDiv({ cls: "interface-tweaks-zoom-steps" });
  createStepButton(stepsEl, STEP_UP_ICON, "Zoom in", () => step(1));
  createStepButton(stepsEl, STEP_DOWN_ICON, "Zoom out", () => step(-1));
  // Fit, under the arrows (2026-12-01)
  if (fit !== null) {
    const fitEl = stepsEl.createEl("button", { text: "Fit" });
    fitEl.setAttribute("aria-label", "Fit to page");
    fitEl.addEventListener("click", () => fit());
  }

  const mainEl = bodyEl.createDiv({ cls: "interface-tweaks-zoom-main" });
  const titleEl = mainEl.createDiv();

  // The class "slider" gives the input Obsidian's own slider look
  const sliderEl = mainEl.createEl("input", { cls: "slider" });
  sliderEl.type = "range";
  roundSliderThumb(sliderEl);
  sliderEl.min = String(ZOOM_MIN);
  sliderEl.max = String(ZOOM_MAX);
  sliderEl.step = String(ZOOM_SLIDER_STEP);
  // "input" fires on every step of the drag, so the zoom follows the mouse
  sliderEl.addEventListener("input", () => set(Number(sliderEl.value)));

  // One click jumps to a preset; 100% also takes back a CSS zoom
  const presetsEl = mainEl.createDiv({ cls: "interface-tweaks-zoom-row" });
  for (const zoom of ZOOM_PRESETS) {
    const presetEl = presetsEl.createEl("button", { text: `${zoom}%` });
    presetEl.addEventListener("click", () => set(zoom));
  }
  return { panelEl, titleEl, sliderEl };
}

function showZoom({ titleEl, sliderEl }, zoom) {
  titleEl.setText(`Zoom: ${zoom}%`);
  sliderEl.value = String(zoom);
  fillPanelSlider(sliderEl);
}

// The zoom one zoomStep in (direction 1) or out (-1), inside the slider's limits
const steppedZoom = (zoom, direction, { zoomStep }) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom + direction * zoomStep));

class ZoomButton {
  constructor(plugin) {
    this.plugin = plugin;
    this.app = plugin.app;
    this.enabled = false; // the settings toggle, set by setEnabled()
    // Path of the file in this.view: a new file in the same tab keeps the view
    this.path = null;
    this.view = null; // the tab the button works on; null while hidden
    this.panelEl = null; // the open panel; null while collapsed
    this.panel = null; // the parts of the panel opened last (createZoomPanel)
    this.cssZoom = new Map(); // view -> zoom in %, only for tabs zoomed with CSS
    this.pdfBus = null; // eventBus of the PDF whose scale changes we listen to
    this.pdfRetries = 0; // looks so far for the viewer of a PDF still loading
    this.pdfRetryTimer = null; // the pending one of those looks, or null
    this.onPdfScale = () => this.updateLabel();
    // The drag of a picture: the scrolled element, the pointer and the scroll at its start; or null
    this.pan = null;
    // One function, so adding it twice to the same picture still calls it once
    this.onImageLoad = () => this.refresh();

    // Obsidian removes a status bar item by itself when the plugin unloads
    this.buttonEl = plugin.addStatusBarItem();
    this.buttonEl.classList.add("mod-clickable", "interface-tweaks-zoom-button");
    setTooltip(this.buttonEl, "Zoom", { placement: "top" }); // above, as for the font size button
    this.buttonEl.style.display = "none";
    this.buttonEl.addEventListener("click", () => this.toggle());
    setIcon(this.buttonEl.createSpan(), ZOOM_ICON);
    this.valueEl = this.buttonEl.createSpan(); // the percent, set by updateLabel()

    plugin.registerEvent(this.app.workspace.on("active-leaf-change", () => this.refresh()));
    plugin.registerEvent(this.app.workspace.on("layout-change", () => this.refresh()));
    // Another file opened in the same tab fires neither event above
    plugin.registerEvent(this.app.workspace.on("file-open", () => this.refresh()));
    /* Ctrl + wheel. Capture phase, so it runs before the PDF view's own
       Ctrl + wheel zoom; passive false, or preventDefault is ignored. */
    this.wheelDelta = 0; // wheel movement not yet turned into a step
    plugin.registerDomEvent(document, "wheel", (event) => this.onCtrlWheel(event), {
      capture: true,
      passive: false,
    });
    plugin.registerDomEvent(document, "mousedown", (event) => {
      this.collapseIfOutside(event);
      this.startPan(event);
    });
    plugin.registerDomEvent(document, "mousemove", (event) => this.onPan(event));
    plugin.registerDomEvent(document, "mouseup", () => this.endPan());
    plugin.registerDomEvent(document, "keydown", (event) => {
      if (event.key === "Escape") this.collapse();
    });
  }

  // The settings toggle; off also takes back every CSS zoom
  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.endPan();
      for (const view of this.cssZoom.keys()) this.applyCssZoom(view, ZOOM_DEFAULT);
      this.cssZoom.clear();
      if (this.pdfRetryTimer !== null) window.clearTimeout(this.pdfRetryTimer);
      this.pdfRetryTimer = null;
    }
    this.refresh();
  }

  // The tab to zoom: the most recent one, if it shows a file that is not a canvas
  zoomableView() {
    const view = this.app.workspace.getMostRecentLeaf()?.view;
    const file = view?.file;
    if (!file || ZOOM_SKIP_EXTENSIONS.includes(file.extension)) return null;
    return view;
  }

  isPdf(view) {
    return view?.getViewType() === PDF_VIEW_TYPE;
  }

  // The picture of an image tab, or null (another kind of tab)
  imageOf(view) {
    if (view?.getViewType() !== IMAGE_VIEW_TYPE) return null;
    return view.contentEl.querySelector(FIT_IMAGE_SELECTOR);
  }

  // PDF.js's viewer of a PDF tab, or null (not a PDF, or still loading)
  pdfViewerOf(view) {
    if (!this.isPdf(view)) return null;
    return view.viewer?.child?.pdfViewer?.pdfViewer ?? null;
  }

  // Show or hide the button for the current tab and bring its label up to date
  refresh() {
    const view = this.enabled ? this.zoomableView() : null;
    const path = view?.file?.path ?? null;
    // Another tab, or another file in the same tab: start over
    if (view !== this.view || path !== this.path) {
      this.collapse();
      this.pdfRetries = 0;
    }
    this.view = view;
    this.path = path;
    this.buttonEl.style.display = view ? "" : "none";

    // A closed tab leaves the page: drop it, so the map holds no dead views
    for (const zoomedView of this.cssZoom.keys()) {
      if (!zoomedView.containerEl.isConnected) this.cssZoom.delete(zoomedView);
    }
    // A view may re-render its content (e.g. after the file changes): zoom it again
    if (this.cssZoom.has(view)) this.applyCssZoom(view, this.cssZoom.get(view));

    this.listenToPdf();
    this.updateLabel();
  }

  /* Listen to the scale changes of the current PDF only. A PDF still loading
     has no viewer yet, so look again shortly, a limited number of times. */
  listenToPdf() {
    const pdfViewer = this.pdfViewerOf(this.view);
    const bus = pdfViewer?.eventBus ?? null;
    if (bus !== this.pdfBus) {
      if (this.pdfBus) this.pdfBus.off("scalechanging", this.onPdfScale);
      if (bus) bus.on("scalechanging", this.onPdfScale);
      this.pdfBus = bus;
    }
    /* Retry after every new PDF, not only while the viewer is missing: just
       after file-open the old document may still be shown, and the new one
       (or a new viewer with a new eventBus) only appears a moment later. */
    if (this.isPdf(this.view) && this.pdfRetries < PDF_RETRY_COUNT) {
      this.pdfRetries++;
      // One timer at a time, so setEnabled(false) has a single one to clear
      window.clearTimeout(this.pdfRetryTimer);
      this.pdfRetryTimer = window.setTimeout(() => {
        this.pdfRetryTimer = null;
        this.refresh();
      }, PDF_RETRY_MS);
    }
  }

  // The current tab's zoom, in %
  currentZoom() {
    const pdfViewer = this.pdfViewerOf(this.view);
    // currentScale is 0 until the first page is laid out
    if (pdfViewer) return Math.round(pdfViewer.currentScale * 100) || ZOOM_DEFAULT;
    return this.cssZoom.get(this.view) ?? ZOOM_DEFAULT;
  }

  // Button text and, while the panel is open, its title and slider
  updateLabel() {
    if (!this.view) return;
    const zoom = this.currentZoom();
    this.valueEl.setText(`${zoom}%`);
    if (!this.panelEl) return;
    showZoom(this.panel, zoom);
  }

  /* A zoom chosen in the panel, for the current tab only. In an image tab the
     picture stays in place at `point` ({ x, y } in the window), by default
     the middle of the tab. */
  setZoom(zoom, point = null) {
    const pdfViewer = this.pdfViewerOf(this.view);
    if (pdfViewer) {
      pdfViewer.currentScale = zoom / 100; // fires scalechanging, which calls updateLabel()
      return;
    }
    // A PDF still loading has nothing to zoom yet
    if (this.isPdf(this.view)) return;

    const keepInPlace = this.holdImageAt(point);
    this.storeCssZoom(this.view, zoom);
    keepInPlace();
    this.updateLabel();
  }

  /* Remember which part of the current tab's picture is at a point of the
     window; the function returned scrolls that part back there after a zoom.
     Does nothing in a tab without a picture. */
  holdImageAt(point) {
    const imageEl = this.imageOf(this.view);
    const before = imageEl?.getBoundingClientRect();
    if (!before?.width || !before.height) return () => {};

    const areaEl = this.view.contentEl;
    const area = areaEl.getBoundingClientRect();
    const { x, y } = point ?? { x: area.left + area.width / 2, y: area.top + area.height / 2 };
    const shareX = (x - before.left) / before.width;
    const shareY = (y - before.top) / before.height;
    return () => {
      const after = imageEl.getBoundingClientRect();
      areaEl.scrollLeft += after.left + shareX * after.width - x;
      areaEl.scrollTop += after.top + shareY * after.height - y;
    };
  }

  /* Left button pressed on the picture of an image tab: start moving it, if
     it is larger than the tab. A smaller one keeps Obsidian's own drag. */
  startPan(event) {
    if (!this.enabled || event.button !== 0) return;
    const imageEl = event.target.closest?.(FIT_IMAGE_SELECTOR);
    const areaEl = imageEl?.closest(`[data-type="${IMAGE_VIEW_TYPE}"] .view-content`);
    if (!areaEl) return;
    const fits = areaEl.scrollWidth <= areaEl.clientWidth && areaEl.scrollHeight <= areaEl.clientHeight;
    if (fits) return;

    event.preventDefault(); // no drag of the image file
    areaEl.classList.add(PANNING_CLASS);
    this.pan = {
      areaEl,
      x: event.clientX,
      y: event.clientY,
      scrollLeft: areaEl.scrollLeft,
      scrollTop: areaEl.scrollTop,
    };
  }

  // The picture follows the pointer
  onPan(event) {
    if (!this.pan) return;
    // Button released outside the window: no mouseup came
    if ((event.buttons & 1) === 0) {
      this.endPan();
      return;
    }
    const { areaEl, x, y, scrollLeft, scrollTop } = this.pan;
    areaEl.scrollLeft = scrollLeft - (event.clientX - x);
    areaEl.scrollTop = scrollTop - (event.clientY - y);
  }

  endPan() {
    if (!this.pan) return;
    this.pan.areaEl.classList.remove(PANNING_CLASS);
    this.pan = null;
  }

  // The Fit button: page width for a PDF or docx, the whole picture for an image (see FIT_* above)
  fitToPage() {
    const pdfViewer = this.pdfViewerOf(this.view);
    if (pdfViewer) {
      pdfViewer.currentScaleValue = PDF_FIT_SCALE; // fires scalechanging, which calls updateLabel()
      return;
    }
    // A PDF still loading has nothing to fit yet
    if (this.isPdf(this.view)) return;
    this.setZoom(this.fitZoom());
  }

  // The CSS zoom, in %, that fits the tab's image or docx page into the tab
  fitZoom() {
    const areaEl = this.view.contentEl; // not zoomed itself: only its children are
    // Measure at 100%, so the current zoom does not skew the sizes
    this.applyCssZoom(this.view, ZOOM_DEFAULT);

    let ratio = 1;
    const imageEl = areaEl.querySelector(FIT_IMAGE_SELECTOR);
    const pageEl = areaEl.querySelector(FIT_PAGE_SELECTOR);
    if (imageEl && imageEl.offsetWidth && imageEl.offsetHeight) {
      const { paddingLeft, paddingRight, paddingTop, paddingBottom } = areaEl.win.getComputedStyle(areaEl);
      const width = areaEl.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
      const height = areaEl.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
      ratio = Math.min(width / imageEl.offsetWidth, height / imageEl.offsetHeight);
    } else if (pageEl && pageEl.offsetWidth) {
      ratio = areaEl.clientWidth / pageEl.offsetWidth;
    }
    // Rounded down, so the fit never spills over by a fraction of a percent
    const zoom = Math.floor(ratio * 100);
    return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));
  }

  /* Ctrl + wheel over a file that is not a note (2026-12-01), while
     the ctrlWheelZoom setting is on; off, the event goes on to Obsidian
     untouched. One zoomStep per wheel notch, like the arrows. A touchpad
     pinch sends many small Ctrl + wheel events, so movement adds up until
     WHEEL_STEP_DELTA; meant to be one mouse notch. In a note Ctrl + wheel
     stays Obsidian's font size. */
  onCtrlWheel(event) {
    if (!event.ctrlKey || !this.view || !this.plugin.settings.ctrlWheelZoom) return;
    if (this.view.file?.extension === NOTE_EXTENSION) return;
    if (!this.view.contentEl.contains(event.target)) return;
    event.preventDefault(); // no page scroll, no Electron zoom
    event.stopPropagation(); // no PDF.js zoom of its own

    this.wheelDelta += event.deltaY;
    if (Math.abs(this.wheelDelta) < WHEEL_STEP_DELTA) return;
    // Wheel up (negative deltaY) zooms in
    const direction = this.wheelDelta < 0 ? 1 : -1;
    this.wheelDelta = 0;
    this.stepZoom(direction, { x: event.clientX, y: event.clientY });
  }

  // One arrow click, command or wheel notch (`point` = the pointer): a zoomStep in (direction 1) or out (-1), inside the slider's limits
  stepZoom(direction, point = null) {
    const zoom = this.currentZoom();
    const next = steppedZoom(zoom, direction, this.plugin.settings);
    if (next !== zoom) this.setZoom(next, point);
  }

  // CSS zoom on a tab, remembered while it stays open (100% = none)
  storeCssZoom(view, zoom) {
    this.applyCssZoom(view, zoom);
    if (zoom === ZOOM_DEFAULT) {
      this.cssZoom.delete(view);
    } else {
      this.cssZoom.set(view, zoom);
    }
  }

  // CSS zoom on each child of the tab's content, or the width of its picture; 100% removes it
  applyCssZoom(view, zoom) {
    const imageEl = this.imageOf(view);
    if (imageEl) {
      this.applyImageZoom(view.contentEl, imageEl, zoom);
      return;
    }
    const value = zoom === ZOOM_DEFAULT ? "" : String(zoom / 100);
    for (const child of view.contentEl.children) child.style.zoom = value;
  }

  /* The picture at zoom % of the size Obsidian gives it, which is measured
     again each time: it changes with the width of the tab. */
  applyImageZoom(areaEl, imageEl, zoom) {
    const { scrollLeft, scrollTop } = areaEl;
    imageEl.style.maxWidth = "";
    imageEl.style.width = "";
    if (zoom !== ZOOM_DEFAULT) {
      if (!imageEl.complete) {
        imageEl.addEventListener("load", this.onImageLoad, { once: true });
        return;
      }
      const width = (imageEl.offsetWidth * zoom) / 100;
      imageEl.style.maxWidth = "none";
      imageEl.style.width = `${width}px`;
    }
    // The measuring made the page small for a moment, which moves the scroll
    areaEl.scrollLeft = scrollLeft;
    areaEl.scrollTop = scrollTop;
  }

  // A click on the button: open the panel, or close it when it is open
  toggle() {
    if (this.panelEl) {
      this.collapse();
    } else {
      this.expand();
    }
  }

  expand() {
    // A note wraps to the tab already, so it has no Fit
    const hasFit = this.view.file?.extension !== NOTE_EXTENSION;
    this.panel = createZoomPanel(document.body, {
      step: (direction) => this.stepZoom(direction),
      set: (zoom) => this.setZoom(zoom),
      fit: hasFit ? () => this.fitToPage() : null,
    });
    this.panelEl = this.panel.panelEl;
    this.updateLabel();
    this.placePanel();
  }

  // Above the button, right edges aligned, so the panel never leaves the window
  placePanel() {
    const rect = this.buttonEl.getBoundingClientRect();
    this.panelEl.style.bottom = `${window.innerHeight - rect.top + PANEL_GAP}px`;
    this.panelEl.style.right = `${window.innerWidth - rect.right}px`;
  }

  // Remove the panel; does nothing while it is closed
  collapse() {
    if (!this.panelEl) return;
    this.panelEl.remove();
    this.panelEl = null;
  }

  // A click outside both the panel and the button closes the panel. The
  // button is excluded because its own click handler toggles it.
  collapseIfOutside(event) {
    if (!this.panelEl) return;
    if (this.panelEl.contains(event.target)) return;
    if (this.buttonEl.contains(event.target)) return;
    this.collapse();
  }
}

/* Git menu in the status bar (2026-12-01).

   Sits on the Git plugin's (obsidian-git) branch name in the status bar. A
   click on it opens a panel above it with the branch and the main Git
   actions, one button each. The panel closes like the font size panel (the
   branch name again, a click elsewhere, Escape) and when an action starts.

   Each button runs one of the Git plugin's own commands with
   app.commands.executeCommandById("obsidian-git:<id>"), ids from
   obsidian-git 2.44.0 main.js. The Git plugin does the work, asks for the
   commit message or the branch, and reports errors the way it always does.

   The branch name has no class of its own: obsidian-git 2.44.0 keeps it at
   plugin.branchBar.statusBarEl and creates it only once Git is ready (and
   again after a reload), so it is looked up on every click instead of kept.
   Its own click handler switches branch; a click listener on document in the
   capture phase runs first and stops the click from reaching it. branchBar
   is internal, not public API: if an update renames it, the branch name
   keeps its own behaviour and nothing breaks. */

const GIT_COMMAND_PREFIX = `${GIT_PLUGIN.id}:`;
const WORD_COUNT_ITEM = ".status-bar-item.plugin-word-count"; // core plugin item: "plugin-" + its id (1.15.1 app.js)
// What setTooltip writes on an element: text, side, delay (Obsidian tooltips, 1.15.1 app.js)
const TOOLTIP_ATTRIBUTES = ["aria-label", "data-tooltip-position", "data-tooltip-delay"];
// Obsidian's image file types (1.15.1 app.js): an embed of one of these is a figure
const IMAGE_EXTENSIONS = new Set(["bmp", "png", "jpg", "jpeg", "gif", "svg", "webp", "avif"]);
/* A link to a web address: [text](https://...) not preceded by ! (that is
   an image embed), or <https://...>. Internal links come from the metadata
   cache instead. */
const EXTERNAL_LINK = /(?<!!)\[[^\]]*\]\(\s*https?:\/\/[^)]*\)|<https?:\/\/[^>\s]+>/gi;

// "1 figure", "3 figures"
const countOf = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

/* Counts of a note's raw text (Source view), or of the selection. A word:
   a run of characters between whitespace. A paragraph: a run of non-blank
   lines between blank lines. */
function sourceTextCounts(text) {
  const trimmed = text.trim();
  return {
    words: trimmed === "" ? 0 : trimmed.split(/\s+/).length,
    characters: text.length,
    lines: text === "" ? 0 : text.split("\n").length,
    paragraphs: text.split(/\n\s*\n/).filter((block) => block.trim() !== "").length,
  };
}

/* What Reading view shows of source lines first to last (0-based, both
   included): the lines with text, leaving out the frontmatter, blank lines
   and the fences of code blocks; and the web links outside code blocks. */
function readingLineCounts(text, frontmatterEnd, first, last) {
  const sources = text.split("\n");
  let lines = 0;
  let externalLinks = 0;
  let inCode = false;
  for (let index = 0; index < sources.length; index++) {
    const source = sources[index];
    const isFence = CODE_FENCE.test(source);
    if (isFence) inCode = !inCode; // tracked from the top, so a selection inside a code block knows it
    if (index < first || index > last || index <= frontmatterEnd) continue;
    if (isFence || source.trim() === "") continue;
    lines++;
    if (!inCode) externalLinks += (source.match(EXTERNAL_LINK) ?? []).length;
  }
  return { lines, externalLinks };
}

/* The note's figures (embeds of an image file) and links: internal ones
   from the metadata cache (links outside the frontmatter, so not moc),
   web links from the text. */
function noteTotals(cache, text) {
  const linkTarget = (link) => link.split(/[#|]/)[0];
  const extension = (path) => path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  const figures = (cache?.embeds ?? []).filter((embed) => IMAGE_EXTENSIONS.has(extension(linkTarget(embed.link))));
  const frontmatterEnd = cache?.frontmatterPosition?.end.line ?? -1;
  const external = readingLineCounts(text, frontmatterEnd, 0, Infinity).externalLinks;
  const internal = (cache?.links ?? []).length;
  return { figures: figures.length, internal, external };
}

/* Character count on hover (2026-12-01). The CSS above hides the
   character segment; this sets the word count item's tooltip each time the
   pointer comes over it, so the numbers are current. The listener is on the
   document in the capture phase: it runs before Obsidian's own tooltip
   handler reads the tooltip text. The counts are listed
   at WordCountDetails.tooltipText (2026-12-02). */
/* Keep the Editing Toolbar when the window loses focus (2026-12-01).
   The Editing Toolbar plugin listens to the main window's blur and sets
   display: none on every .editingToolbarModalBar and .editingToolbarPopoverBar
   of every open window; its focus listener clears that display again (its
   main.js, functions fe() and the window "focus" handler). This clears that
   display on the top bar only, as its own focus handler would; the overflow
   popover stays hidden.
   Order: the two blur listeners run in the order they were added, which
   depends on which plugin loaded first. So on blur this clears display at
   once (their listener ran first) and watches the top bars' style until
   focus comes back (theirs runs after). A MutationObserver callback runs as a
   microtask, before the next paint, so the bar never shows hidden (2026-12-01: a next-task restore made it flicker). */
const EDITING_TOOLBAR_TOP_BAR = '.editingToolbarModalBar[data-toolbar-style="top"]';

/* Collapse properties (2026-12-09): every note opens with its
   Properties block folded to its heading; a click on the heading opens it
   for that view, as in plain Obsidian. A Markdown view keeps the block's
   editor as view.metadataEditor, and its setCollapse(collapsed, save)
   folds it (Obsidian 1.15.1 app.js); with false as the second argument it
   skips the animation and the view's onMarkdownFold() call.
   Tested live through the Obsidian CLI on 2026-12-09: the container gets
   .is-collapsed and only the heading shows (Reading view). Internal
   fields: each step checks they exist and does nothing when an update
   renames them.

   3.2.1 fix (2026-12-09: "doesn't work"): a note opened in a new
   tab loads its text after "file-open", and MarkdownView.setViewData
   then restores the block's fold from the note's saved fold info,
   setCollapse(false) unless a saved fold starts at line 0 (Obsidian
   1.15.1 app.js). That undid the fold. So while on, setViewData is
   wrapped: after a fresh load (its second argument true) the block is
   folded again. The "file-open" fold stays for views that do not reload
   their text. */
class CollapseProperties {
  constructor(plugin) {
    this.plugin = plugin;
    this.fileOpenRef = null; // the workspace "file-open" listener while on
    this.originalSetViewData = null; // MarkdownView's own setViewData while wrapped
  }

  setEnabled(enabled) {
    const workspace = this.plugin.app.workspace;
    if (enabled && !this.fileOpenRef) {
      this.fileOpenRef = workspace.on("file-open", (file) => this.collapseFor(file));
      this.wrapSetViewData();
      this.collapseFor(workspace.getActiveFile?.());
    } else if (!enabled && this.fileOpenRef) {
      workspace.offref(this.fileOpenRef);
      this.fileOpenRef = null;
      this.unwrapSetViewData();
    }
  }

  // Fold the block right after Obsidian restores it on a fresh load.
  wrapSetViewData() {
    const proto = MarkdownView.prototype;
    if (this.originalSetViewData || typeof proto.setViewData !== "function") return;
    const original = proto.setViewData;
    this.originalSetViewData = original;
    proto.setViewData = function (data, clear) {
      const result = original.call(this, data, clear);
      const editor = this.metadataEditor;
      if (clear && typeof editor?.setCollapse === "function" && !editor.collapsed) {
        editor.setCollapse(true, false);
      }
      return result;
    };
  }

  unwrapSetViewData() {
    if (!this.originalSetViewData) return;
    MarkdownView.prototype.setViewData = this.originalSetViewData;
    this.originalSetViewData = null;
  }

  // Fold the block in every Markdown view showing this file. "file-open"
  // fires before the view has drawn its properties, so wait one frame.
  collapseFor(file) {
    if (!file) return;
    window.requestAnimationFrame(() => {
      this.plugin.app.workspace.iterateAllLeaves((leaf) => {
        const view = leaf.view;
        if (view?.getViewType?.() !== "markdown" || view.file !== file) return;
        const editor = view.metadataEditor;
        if (typeof editor?.setCollapse === "function" && !editor.collapsed) {
          editor.setCollapse(true, false);
        }
      });
    });
  }
}

class KeepEditingToolbar {
  constructor(plugin) {
    this.plugin = plugin;
    this.abort = null; // AbortController of the window listeners while on
    this.observers = []; // style watchers, one per document, between blur and focus
  }

  setEnabled(enabled) {
    if (enabled && !this.abort) {
      this.abort = new AbortController();
      const signal = this.abort.signal;
      window.addEventListener("blur", () => this.onBlur(), { signal });
      window.addEventListener("focus", () => this.stopWatching(), { signal });
    } else if (!enabled && this.abort) {
      this.abort.abort();
      this.abort = null;
      this.stopWatching();
    }
  }

  onBlur() {
    this.showTopBars();
    this.stopWatching(); // a second blur without a focus in between: no duplicate watchers
    for (const doc of this.documents()) {
      const ObserverClass = doc.defaultView?.MutationObserver ?? MutationObserver; // a popout has its own
      const observer = new ObserverClass((mutations) => {
        if (mutations.some((mutation) => mutation.target.matches?.(EDITING_TOOLBAR_TOP_BAR))) this.showTopBars();
      });
      observer.observe(doc.body ?? doc, { subtree: true, attributes: true, attributeFilter: ["style"] });
      this.observers.push(observer);
    }
  }

  stopWatching() {
    for (const observer of this.observers) observer.disconnect();
    this.observers = [];
  }

  // Every document with a note tab: the main window's and each popout's
  documents() {
    const docs = new Set([document]);
    this.plugin.app.workspace.iterateAllLeaves((leaf) => {
      const doc = leaf.view?.containerEl?.doc;
      if (doc) docs.add(doc);
    });
    return docs;
  }

  showTopBars() {
    for (const doc of this.documents()) {
      for (const barEl of doc.querySelectorAll(EDITING_TOOLBAR_TOP_BAR)) {
        // Only a hidden bar: setting display on a shown one would fire the watcher again for nothing
        if (barEl.style.display === "none") barEl.style.display = "";
      }
    }
  }
}

class WordCountDetails {
  constructor(plugin) {
    this.plugin = plugin;
    this.abort = null; // AbortController of the listener while on
  }

  setEnabled(enabled) {
    if (enabled && !this.abort) {
      this.abort = new AbortController();
      document.addEventListener("mouseover", (event) => this.onMouseOver(event), {
        capture: true,
        signal: this.abort.signal,
      });
    } else if (!enabled && this.abort) {
      this.abort.abort();
      this.abort = null;
      const itemEl = document.querySelector(WORD_COUNT_ITEM);
      // Take back the tooltip setTooltip wrote
      if (itemEl) {
        for (const attribute of [...TOOLTIP_ATTRIBUTES, "data-tooltip-classes"]) itemEl.removeAttribute(attribute);
      }
    }
  }

  onMouseOver(event) {
    const itemEl = event.target instanceof Element ? event.target.closest(WORD_COUNT_ITEM) : null;
    if (!itemEl) return;
    setTooltip(itemEl, this.tooltipText(itemEl), {
      placement: "top",
      delay: this.plugin.settings.wordCountDelay, // hover time before it shows; kept in data-tooltip-delay
      classes: [STYLED_TOOLTIP_CLASS, WORD_COUNT_TOOLTIP_CLASS], // its lines laid out by StyledTooltips
    });
  }

  /* Three blocks, one count per line (2026-12-02):
     - "Reading view": words and characters are Obsidian's own counts, which
       skip the Markdown syntax (the text of its two segments, "123 words"
       and "456 characters"); lines and paragraphs are what Reading view
       shows (readingLineCounts, numberedParagraphSections);
     - "Source view": the same four counts of the raw text;
     - "Total": the note's figures and links, always the whole note.
     With a selection, the first two blocks count the selection, as
     Obsidian's counts do, and say so in their title. */
  tooltipText(itemEl) {
    const blocks = [];
    const obsidianCounts = [...itemEl.querySelectorAll(".status-bar-item-segment")]
      .map((el) => el.textContent.trim())
      .filter(Boolean);
    const view = this.plugin.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view?.file) return obsidianCounts.join("\n");

    const text = view.getViewData();
    const cache = this.plugin.app.metadataCache.getFileCache(view.file);
    const selection = view.editor?.getSelection() ?? "";
    const selected = selection !== "";
    // The selected source lines, or the whole note
    const first = selected ? view.editor.getCursor("from").line : 0;
    const last = selected ? view.editor.getCursor("to").line : Infinity;
    const suffix = selected ? " (selection)" : "";

    const frontmatterEnd = cache?.frontmatterPosition?.end.line ?? -1;
    const reading = readingLineCounts(text, frontmatterEnd, first, last);
    const paragraphs = numberedParagraphSections(cache?.sections ?? [], text).filter((section) => {
      const line = section.position.start.line;
      return line >= first && line <= last;
    });
    blocks.push([
      `Reading view${suffix}:`,
      ...obsidianCounts,
      countOf(reading.lines, "line"),
      countOf(paragraphs.length, "paragraph"),
    ]);

    const source = sourceTextCounts(selected ? selection : text);
    blocks.push([
      `Source view${suffix}:`,
      countOf(source.words, "word"),
      countOf(source.characters, "character"),
      countOf(source.lines, "line"),
      countOf(source.paragraphs, "paragraph"),
    ]);

    const totals = noteTotals(cache, text);
    blocks.push([
      "Total:",
      countOf(totals.figures, "figure"),
      `${countOf(totals.internal + totals.external, "link")} (${totals.internal} internal, ${totals.external} web)`,
    ]);
    return blocks.map((block) => block.join("\n")).join("\n");
  }
}

// One button per action, in this order; command = the Git plugin's command id
const GIT_ACTIONS = [
  { command: "commit-smart-specified-message", label: "Commit...", icon: "git-commit-horizontal" },
  { command: "push", label: "Commit and sync", icon: "refresh-cw" },
  { command: "pull", label: "Pull", icon: "arrow-down-to-line" },
  { command: "push2", label: "Push", icon: "arrow-up-from-line" },
  { command: "switch-branch", label: "Switch branch", icon: "git-branch" },
  { command: "create-branch", label: "New branch", icon: "git-branch-plus" },
  { command: "open-git-view", label: "Source control", icon: "git-compare" },
  { command: "open-history-view", label: "History", icon: "history" },
];

// The panel in parentEl: the branch name as title, then one button per action; run(command) is called on a click
function createGitPanel(parentEl, branchName, run) {
  const panelEl = parentEl.createDiv({ cls: "interface-tweaks-git-panel" });
  panelEl.createDiv({ text: `Branch: ${branchName}` });

  const actionsEl = panelEl.createDiv({ cls: "interface-tweaks-git-actions" });
  for (const action of GIT_ACTIONS) {
    const actionEl = actionsEl.createEl("button");
    setIcon(actionEl.createSpan(), action.icon);
    actionEl.createSpan({ text: action.label });
    actionEl.addEventListener("click", () => run(action.command));
  }
  return panelEl;
}

class GitMenu {
  constructor(plugin) {
    this.app = plugin.app;
    this.enabled = false; // the settings toggle, set by setEnabled()
    this.panelEl = null; // the open panel; null while collapsed
    this.anchorEl = null; // the branch name the open panel sits on

    // Capture phase: runs before the Git plugin's own click handler
    plugin.registerDomEvent(document, "click", (event) => this.onClick(event), { capture: true });
    plugin.registerDomEvent(document, "mousedown", (event) => this.collapseIfOutside(event));
    plugin.registerDomEvent(document, "keydown", (event) => {
      if (event.key === "Escape") this.collapse();
    });
  }

  // The settings toggle; off gives the branch name its own click back
  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) this.collapse();
  }

  // The Git plugin's branch name in the status bar, or null (plugin off, Git not ready)
  branchEl() {
    return this.app.plugins.getPlugin(GIT_PLUGIN.id)?.branchBar?.statusBarEl ?? null;
  }

  // A click on the branch name opens or closes the menu instead of switching branch
  onClick(event) {
    if (!this.enabled) return;
    const branchEl = this.branchEl();
    if (!branchEl || !branchEl.contains(event.target)) return;
    event.stopPropagation();
    if (this.panelEl) {
      this.collapse();
    } else {
      this.expand(branchEl);
    }
  }

  expand(branchEl) {
    this.anchorEl = branchEl;
    this.panelEl = createGitPanel(document.body, branchEl.textContent, (command) => this.run(command));
    this.placePanel();
  }

  // Close the menu first, so it is out of the way of the Git plugin's prompts
  run(command) {
    this.collapse();
    this.app.commands.executeCommandById(GIT_COMMAND_PREFIX + command);
  }

  // Above the branch name, right edges aligned, so the panel never leaves the window
  placePanel() {
    const rect = this.anchorEl.getBoundingClientRect();
    this.panelEl.style.bottom = `${window.innerHeight - rect.top + PANEL_GAP}px`;
    this.panelEl.style.right = `${window.innerWidth - rect.right}px`;
  }

  // Remove the panel; does nothing while it is closed
  collapse() {
    if (!this.panelEl) return;
    this.panelEl.remove();
    this.panelEl = null;
    this.anchorEl = null;
  }

  // A click outside both the panel and the branch name closes the panel. The
  // branch name is excluded because onClick() toggles it.
  collapseIfOutside(event) {
    if (!this.panelEl) return;
    if (this.panelEl.contains(event.target)) return;
    if (this.anchorEl.contains(event.target)) return;
    this.collapse();
  }
}

/* Notes with side figures kept fully rendered (here since
   2026-12-30). Reading view renders only the blocks within
   renderExtraMinPx (500 px, or one screen) of the viewport and detaches the
   rest (Obsidian 1.15.0 app.js: updateVirtualDisplay, measureSection). A
   floated side figure makes the next blocks wrap beside it; when the figure's
   block is detached, those blocks widen, get shorter, and the page jumps. For
   notes that contain ![[fig|left]] or ![[fig|right]] this tweak raises
   renderExtraMinPx so the whole note stays rendered. Other notes keep the
   default. renderExtraMinPx is an internal field, not public API: if an update
   renames it, the tweak does nothing (the jumps come back, nothing breaks). */
const KEEP_ALL = 1e7; // px: larger than any note, so nothing is detached
const SIDE_FIGURE = /\|(left|right)\]\]/; // the end of ![[fig|left]] or ![[fig|right]] in a note's text

/* The side figures tweak needs two internal fields of the Reading view
   renderer. If an Obsidian update renames them, the renderer is left alone. */
function isPatchable(renderer) {
  return typeof renderer.renderExtraMinPx === "number" && typeof renderer.set === "function";
}

class FullyRenderedNotes {
  constructor(plugin) {
    this.plugin = plugin;
    this.layoutRef = null; // the workspace "layout-change" listener while on
    this.patchedRenderers = new Set(); // renderers changed by patchRenderer()
  }

  setEnabled(enabled) {
    const { workspace } = this.plugin.app;
    if (enabled && !this.layoutRef) {
      this.patchAll();
      this.layoutRef = workspace.on("layout-change", () => this.patchAll());
    } else if (!enabled && this.layoutRef) {
      workspace.offref(this.layoutRef);
      this.layoutRef = null;
      this.unpatchAll();
    }
  }

  // Patch the renderer of every open note that is not patched yet
  patchAll() {
    this.plugin.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (!(view instanceof MarkdownView)) return;
      const renderer = view.previewMode && view.previewMode.renderer;
      if (!renderer || this.patchedRenderers.has(renderer) || !isPatchable(renderer)) return;
      this.patchRenderer(renderer);
    });
  }

  /* Make one renderer keep a note with side figures rendered in full: its
     render margin becomes KEEP_ALL for such a note and the default for any
     other, decided again every time a note is loaded into it. */
  patchRenderer(renderer) {
    const defaultPx = renderer.renderExtraMinPx;
    const originalSet = renderer.set;
    const adjustMargin = (text) => {
      renderer.renderExtraMinPx = SIDE_FIGURE.test(text || "") ? KEEP_ALL : defaultPx;
    };

    // set(text) is called with the note text every time the view loads a file
    renderer.set = function (text) {
      adjustMargin(text);
      return originalSet.call(this, text);
    };
    // The undo, stored on the renderer for unpatchAll()
    renderer.tweaksRestore = () => {
      renderer.set = originalSet;
      renderer.renderExtraMinPx = defaultPx;
      delete renderer.tweaksRestore;
      if (typeof renderer.queueRender === "function") renderer.queueRender();
    };
    this.patchedRenderers.add(renderer);

    // The note already open in this view
    adjustMargin(renderer.text);
    if (typeof renderer.queueRender === "function") renderer.queueRender();
  }

  unpatchAll() {
    for (const renderer of this.patchedRenderers) {
      if (renderer.tweaksRestore) renderer.tweaksRestore();
    }
    this.patchedRenderers.clear();
  }
}

/* Viewport marker in PDF thumbnails (2026-12-01).

   In the thumbnail sidebar of every open PDF tab, each page the main view
   shows gets a marker over its thumbnail: a frame covering the visible part
   of the page (height and width, so it stays right when the page is zoomed
   wider than the tab), or a bar on the thumbnail's left edge covering only
   the visible height. Two pages in view: one marker on each.

   DOM (Obsidian 1.15.1 app.js, the pdf view's setup): .pdf-content-container
   holds .pdf-viewer-container (the main view's scroll container, PDF.js's
   pdfViewer.container) with .pdfViewer inside it, and .pdf-sidebar-container
   > .pdf-sidebar-content-wrapper > .pdf-sidebar-content > .pdf-thumbnail-view.
   The PDF.js thumbnail view (same file) puts one <a> per page in
   .pdf-thumbnail-view, holding div.thumbnail with data-page-number = the page
   number. All of them are made when the document loads; drawing a thumbnail
   later only swaps the .thumbnailImage inside it, so a marker added to the
   div stays. A new document empties .pdf-thumbnail-view, markers included;
   they come back on the next update.

   Which pages are visible, and which part of each: pdfViewer._getVisiblePages()
   (PDF.js, same file), the binary search PDF.js runs for its own rendering.
   Each entry has id (the page number), view.div (the page) and visibleArea,
   the visible rectangle in the page's own pixels (null when the whole page is
   visible). The PDF viewer is found the way the zoom button finds it
   (ZoomButton.pdfViewerOf). Both are internal, not public API: if an update
   renames them, no marker appears and nothing breaks.

   When it updates: the viewer's eventBus fires "updateviewarea" at the end of
   every PDFViewer.update(), which runs on scroll and after a scale change;
   "pagesloaded" when a document is laid out; "thumbnailrendered" when a
   thumbnail is drawn. A ResizeObserver on the scroll container covers pane
   resizes. Every one of these only marks its tab as changed; one
   requestAnimationFrame per frame then places the markers of the changed
   tabs, so a burst of events costs one update. The observer and the frames
   come from the tab's own window, so a PDF in a popout works too (windowOf,
   WindowFrames). A PDF still loading has no
   viewer yet, so after a tab change the PDF tabs are looked at again a few
   times (PDF_RETRY_*, like the zoom button). */

const VIEWPORT_MARKER_CLASS = "interface-tweaks-viewport-marker"; // styled by CSS_PDF_VIEWPORT_MARKER
const VIEWPORT_MARKER_STYLE_CLASS = { frame: "mod-frame", bar: "mod-bar" }; // settings value -> class
const THUMBNAIL_VIEW_SELECTOR = ".pdf-thumbnail-view";
// PDF.js events after which the visible area may have changed (see above)
const VIEWPORT_MARKER_EVENTS = ["updateviewarea", "pagesloaded", "thumbnailrendered"];

// A length as a percentage of a whole, for a CSS value
const percentOf = (part, whole) => `${(part / whole) * 100}%`;

/* Style a marker as a frame or a bar and put it over an area of its page.
   area: { minX, minY, maxX, maxY } in px of a page pageWidth by pageHeight. */
function placeViewportMarker(markerEl, markerStyle, area, pageWidth, pageHeight) {
  const styleClass = VIEWPORT_MARKER_STYLE_CLASS[markerStyle] ?? VIEWPORT_MARKER_STYLE_CLASS.frame;
  markerEl.className = `${VIEWPORT_MARKER_CLASS} ${styleClass}`;
  markerEl.style.top = percentOf(area.minY, pageHeight);
  markerEl.style.height = percentOf(area.maxY - area.minY, pageHeight);
  // The bar takes its left edge and width from CSS; only the frame follows the width
  const isFrame = styleClass === VIEWPORT_MARKER_STYLE_CLASS.frame;
  markerEl.style.left = isFrame ? percentOf(area.minX, pageWidth) : "";
  markerEl.style.width = isFrame ? percentOf(area.maxX - area.minX, pageWidth) : "";
}

class PdfViewportMarkers {
  constructor(plugin) {
    this.app = plugin.app;
    this.plugin = plugin;
    this.enabled = false; // the settings toggle, set by setEnabled()
    // view -> { pdfViewer, bus, onChange, resizeObserver }: the PDF tabs being followed
    this.followed = new Map();
    // Tabs whose markers the next frame of their window places again
    this.frames = new WindowFrames((view) => this.placeMarkers(view));
    this.retryTimer = null; // the pending look for a PDF viewer still loading, or null
    this.retriesLeft = 0;

    // A tab opened, closed, moved or showing another file: look at the PDF tabs again
    const onWorkspaceChange = () => {
      this.retriesLeft = PDF_RETRY_COUNT;
      this.refresh();
    };
    plugin.registerEvent(this.app.workspace.on("layout-change", onWorkspaceChange));
    plugin.registerEvent(this.app.workspace.on("active-leaf-change", onWorkspaceChange));
    plugin.registerEvent(this.app.workspace.on("file-open", onWorkspaceChange));
    plugin.registerEvent(this.app.workspace.on("window-open", onWorkspaceChange));
    plugin.registerEvent(this.app.workspace.on("window-close", onWorkspaceChange));
  }

  /* The settings toggle. On: follow every PDF tab and place the markers again
     (the style may have changed). Off: remove every marker and listener. */
  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      for (const view of [...this.followed.keys()]) this.unfollow(view);
      this.frames.cancelAll();
      if (this.retryTimer !== null) window.clearTimeout(this.retryTimer);
      this.retryTimer = null;
      return;
    }
    this.retriesLeft = PDF_RETRY_COUNT;
    this.refresh();
    for (const view of this.followed.keys()) this.markChanged(view);
  }

  /* Follow the PDF tabs open now, drop the ones that closed or changed
     viewer, and look again shortly while retries are left. */
  refresh() {
    if (!this.enabled) return;
    const pdfViews = this.app.workspace.getLeavesOfType(PDF_VIEW_TYPE).map((leaf) => leaf.view);

    for (const view of [...this.followed.keys()]) {
      if (!pdfViews.includes(view)) this.unfollow(view);
    }
    for (const view of pdfViews) {
      const pdfViewer = this.plugin.zoomButton.pdfViewerOf(view);
      const followed = this.followed.get(view);
      if (followed && followed.pdfViewer === pdfViewer && followed.bus === pdfViewer?.eventBus) continue;
      if (followed) this.unfollow(view);
      // Both internals are needed; after an update that renames one: no markers, nothing attached
      if (pdfViewer?.eventBus && pdfViewer.container) this.follow(view, pdfViewer);
    }

    // One timer at a time, however many events asked for a refresh
    if (pdfViews.length > 0 && this.retriesLeft > 0 && this.retryTimer === null) {
      this.retriesLeft--;
      this.retryTimer = window.setTimeout(() => {
        this.retryTimer = null;
        this.refresh();
      }, PDF_RETRY_MS);
    }
  }

  // Listen to one PDF tab's viewer and place its markers
  follow(view, pdfViewer) {
    const bus = pdfViewer.eventBus;
    const onChange = () => this.markChanged(view);
    // The steps that can throw come first, so a throw leaves no listener behind
    // From the tab's own window: a popout's resizes are not seen by the main window's observers
    const resizeObserver = new (windowOf(view.containerEl).ResizeObserver)(onChange);
    resizeObserver.observe(pdfViewer.container);
    for (const eventName of VIEWPORT_MARKER_EVENTS) bus.on(eventName, onChange);
    this.followed.set(view, { pdfViewer, bus, onChange, resizeObserver });
    this.markChanged(view);
  }

  // Stop listening to a PDF tab and remove its markers
  unfollow(view) {
    const { bus, onChange, resizeObserver } = this.followed.get(view);
    for (const eventName of VIEWPORT_MARKER_EVENTS) bus.off(eventName, onChange);
    resizeObserver.disconnect();
    this.followed.delete(view);
    this.frames.forget(view);
    for (const markerEl of view.containerEl.querySelectorAll(`.${VIEWPORT_MARKER_CLASS}`)) markerEl.remove();
  }

  // Ask for the tab's markers to be placed again on the next frame of its window
  markChanged(view) {
    this.frames.request(windowOf(view.containerEl), view);
  }

  /* One marker on the thumbnail of every visible page, sized to the visible
     part; markers of pages no longer visible are removed. */
  placeMarkers(view) {
    const followed = this.followed.get(view);
    const thumbnailViewEl = view.containerEl.querySelector(THUMBNAIL_VIEW_SELECTOR);
    if (!followed || !thumbnailViewEl) return;
    const pdfViewer = followed.pdfViewer;
    // Internal PDF.js method (see above); missing or changed after an update: no markers
    const visiblePages =
      (typeof pdfViewer._getVisiblePages === "function" ? pdfViewer._getVisiblePages()?.views : null) ?? [];

    const placedEls = new Set();
    for (const page of visiblePages) {
      const thumbnailEl = thumbnailViewEl.querySelector(`.thumbnail[data-page-number="${page.id}"]`);
      const pageDiv = page.view?.div;
      if (!pageDiv) continue;
      const pageWidth = pageDiv.clientWidth;
      const pageHeight = pageDiv.clientHeight;
      if (!thumbnailEl || !pageWidth || !pageHeight) continue;

      const markerEl =
        thumbnailEl.querySelector(`:scope > .${VIEWPORT_MARKER_CLASS}`) ?? thumbnailEl.createDiv({ cls: VIEWPORT_MARKER_CLASS });
      const area = page.visibleArea ?? { minX: 0, minY: 0, maxX: pageWidth, maxY: pageHeight };
      placeViewportMarker(markerEl, this.plugin.settings.pdfViewportMarkerStyle, area, pageWidth, pageHeight);
      placedEls.add(markerEl);
    }

    for (const markerEl of thumbnailViewEl.querySelectorAll(`.${VIEWPORT_MARKER_CLASS}`)) {
      if (!placedEls.has(markerEl)) markerEl.remove();
    }
  }
}

/* Paragraph numbers (2026-12-01). The look is CSS_PARAGRAPH_NUMBERS.

   Numbering: Reading view renders only the blocks near the viewport and
   detaches the rest (Obsidian 1.15.0 app.js: updateVirtualDisplay), so a
   CSS counter would count only the rendered paragraphs and number them
   wrong further down. The numbers come from the metadata cache instead: its
   sections of type "paragraph", in order, minus those that hold only an
   embed (a side figure line has no text to number). A Markdown
   post-processor looks up its section's first line (context.getSectionInfo)
   among them and writes the number into data-para of the section's <p>.
   Headings, lists, callouts, tables, code and math are other section types
   and get no number. The numbering of a note is built once per cache
   change, keyed by the cache's sections array, not once per paragraph.

   Live Preview has no <p>: every line is a .cm-line of CodeMirror. A
   CodeMirror view plugin gives the first line of each numbered paragraph a
   line decoration with the same data-para. The cache follows the saved
   file, so: while typing, the decorations move with their lines (mapped
   through each change); when the cache reports the saved note, the editors
   showing it are numbered again (PARA_REFRESH), and a new paragraph gets
   its number then. A tab that opens another note replaces the whole text;
   the plugin sees the note's path change and numbers it again.

   Showing: while the toggle is on, every paragraph gets its number, but CSS
   draws it only in a tab whose view has PARA_ON_CLASS. The header button
   (view.addAction, like the minimap's, so the two sit side by side) adds or
   removes that class, so turning the numbers on or off needs no re-render.
   On/off is kept per note path and saved (NoteFlags, 2026-12-02;
   was kept only while Obsidian ran): a note starts off, and a note turned
   on shows numbers in every tab that has it, after a restart too. */
const PARA_ATTR = "data-para"; // read by CSS_PARAGRAPH_NUMBERS
const PARA_ON_CLASS = "interface-tweaks-para-numbers-on"; // on a note view whose numbers show
const PARA_ICON = "lucide-list-ordered"; // in Obsidian 1.15.1's icon set (obsidian.asar)
const PARA_BUTTON_TITLE = "Show or hide paragraph numbers";
const PARA_ACTIVE_CLASS = "is-active"; // app.css: .clickable-icon.is-active gets the active icon colour
// A paragraph that is only an embed, ![[fig|left]] or ![alt](img.png): not numbered
const EMBED_ONLY = /^(!\[\[[^\]]*\]\]|!\[[^\]]*\]\([^)]*\))$/;

/* The metadata cache's sections that count as paragraphs: type
   "paragraph", minus those that hold only an embed. Shared by the
   paragraph numbers and the word count tooltip, so both count the same. */
function numberedParagraphSections(sections, text) {
  return sections.filter((section) => {
    if (section.type !== "paragraph") return false;
    const source = text.slice(section.position.start.offset, section.position.end.offset).trim();
    return !EMBED_ONLY.test(source);
  });
}
// Sent to an editor to number its note again; the value is the saved text, or null for the editor's own
const PARA_REFRESH = StateEffect.define();

class ParagraphNumbers {
  constructor(plugin) {
    this.app = plugin.app;
    this.plugin = plugin;
    this.enabled = false; // the settings toggle, set by setEnabled()
    this.buttons = new Map(); // note view -> its header button
    // Notes whose numbers the button turned on, saved; a renamed one keeps them
    this.shownNotes = new NoteFlags(plugin, "paragraphNumbers", () => this.refresh());
    this.numbering = new WeakMap(); // cache sections array -> Map(first line -> number)

    // Registered once; it reads the toggle itself, and apply() re-renders when the toggle changes
    plugin.registerMarkdownPostProcessor((el, context) => this.numberSection(el, context));
    // Live Preview: line decorations, numbered again when the cache reports the saved note
    plugin.registerEditorExtension(this.editorExtension());
    /* Off, every save would still rebuild empty decorations: skip it. The
       guard sits here, not in refreshEditors, because setEnabled(false)
       needs that one refresh to clear the numbers. */
    plugin.registerEvent(
      this.app.metadataCache.on("changed", (file, data) => {
        if (this.enabled) this.refreshEditors(file, data);
      })
    );

    const workspace = this.app.workspace;
    const onWorkspaceChange = () => this.refresh();
    plugin.registerEvent(workspace.on("layout-change", onWorkspaceChange));
    plugin.registerEvent(workspace.on("window-open", onWorkspaceChange));
    plugin.registerEvent(workspace.on("window-close", onWorkspaceChange));
    // A tab that opens another note shows that note's on/off state
    plugin.registerEvent(workspace.on("file-open", onWorkspaceChange));
  }

  /* The settings toggle. On: a button in every note tab. Off: every button
     and every PARA_ON_CLASS removed; the on/off list of notes is kept. */
  setEnabled(enabled) {
    const changed = enabled !== this.enabled;
    this.enabled = enabled;
    if (enabled) {
      this.refresh();
    } else {
      for (const view of [...this.buttons.keys()]) this.forget(view);
    }
    // apply() calls this on every setting change: the editors are numbered again only when the toggle changed
    if (changed) this.refreshEditors(null, null);
  }

  /* Number again the editors that show a note (all of them for null), from
     the given text, or from the editor's own text for null */
  refreshEditors(file, text) {
    for (const leaf of this.app.workspace.getLeavesOfType(MARKDOWN_VIEW_TYPE)) {
      const view = leaf.view;
      if (!(view instanceof MarkdownView) || (file && view.file !== file)) continue;
      const cm = view.editor?.cm;
      if (isUsableEditor(cm)) cm.dispatch({ effects: PARA_REFRESH.of(text) });
    }
  }

  /* The CodeMirror view plugin of every editor. Its decorations are rebuilt
     on PARA_REFRESH or a new note in the editor, and otherwise only mapped
     through the edits, so typing costs no lookup. */
  editorExtension() {
    const numbers = this;
    class ParagraphLineNumbers {
      constructor(cm) {
        this.path = numbers.pathOf(cm.state);
        this.decorations = numbers.lineDecorations(cm.state, null);
      }

      update(update) {
        const effects = update.transactions.flatMap((transaction) => transaction.effects);
        const refresh = effects.find((effect) => effect.is(PARA_REFRESH));
        const path = numbers.pathOf(update.state);
        if (refresh || path !== this.path) {
          this.path = path;
          this.decorations = numbers.lineDecorations(update.state, refresh ? refresh.value : null);
        } else if (update.docChanged) {
          this.decorations = this.decorations.map(update.changes);
        }
      }
    }
    return ViewPlugin.fromClass(ParagraphLineNumbers, { decorations: (plugin) => plugin.decorations });
  }

  // Path of the note an editor shows (editorInfoField: its MarkdownView), or null
  pathOf(state) {
    return state.field(editorInfoField, false)?.file?.path ?? null;
  }

  /* A data-para line decoration on the first line of every numbered
     paragraph; none while the toggle is off or before the note is cached.
     text: the saved text the cache was built from, null for the editor's. */
  lineDecorations(state, text) {
    const builder = new RangeSetBuilder();
    const file = state.field(editorInfoField, false)?.file;
    const sections = this.plugin.settings.paragraphNumbers && file ? this.app.metadataCache.getFileCache(file)?.sections : null;
    if (!sections) return builder.finish();
    const doc = state.doc;
    for (const [line, number] of this.numbersOf(sections, text ?? doc.toString())) {
      // The cache counts lines from 0, doc.line() from 1; a line past the end is from an older save
      if (line + 1 > doc.lines) break;
      const from = doc.line(line + 1).from;
      builder.add(from, from, Decoration.line({ attributes: { [PARA_ATTR]: String(number) } }));
    }
    return builder.finish();
  }

  // Add a button to new note tabs, drop the closed ones, set each tab's class
  refresh() {
    if (!this.enabled) return;
    const views = this.app.workspace
      .getLeavesOfType(MARKDOWN_VIEW_TYPE)
      .map((leaf) => leaf.view)
      // A tab not shown yet holds a placeholder view (see NoteMinimaps.refresh)
      .filter((view) => view instanceof MarkdownView);

    for (const view of [...this.buttons.keys()]) {
      if (!views.includes(view)) this.forget(view);
    }
    for (const view of views) {
      if (!this.buttons.has(view)) {
        this.buttons.set(view, view.addAction(PARA_ICON, PARA_BUTTON_TITLE, () => this.toggleNote(view)));
      }
      this.applyClass(view);
    }
  }

  // Remove a tab's button and class
  forget(view) {
    this.buttons.get(view).remove();
    view.containerEl.classList.remove(PARA_ON_CLASS);
    this.buttons.delete(view);
  }

  // The header button: turn the numbers of this tab's note on or off, in every tab that has it
  toggleNote(view) {
    const path = view.file?.path;
    if (!path) return;
    this.shownNotes.toggle(path);
    for (const otherView of this.buttons.keys()) this.applyClass(otherView);
  }

  // Show or hide a tab's numbers by its note's state; the button follows
  applyClass(view) {
    const shown = !!view.file && this.shownNotes.has(view.file.path);
    view.containerEl.classList.toggle(PARA_ON_CLASS, shown);
    this.buttons.get(view)?.classList.toggle(PARA_ACTIVE_CLASS, shown);
  }

  // Markdown post-processor: write the paragraph's number into its <p>
  numberSection(el, context) {
    if (!this.plugin.settings.paragraphNumbers) return;
    const info = context.getSectionInfo(el);
    const paragraph = el.querySelector(":scope > p");
    if (!info || !paragraph) return;
    const file = this.app.vault.getAbstractFileByPath(context.sourcePath);
    if (!(file instanceof TFile)) return;
    const sections = this.app.metadataCache.getFileCache(file)?.sections;
    if (!sections) return;
    const number = this.numbersOf(sections, info.text).get(info.lineStart);
    if (number !== undefined) paragraph.setAttribute(PARA_ATTR, String(number));
  }

  /* First line -> number of every numbered paragraph of a note. Both line
     numbers count from 0 (getSectionInfo, the cache's position.start.line). */
  numbersOf(sections, text) {
    let numbers = this.numbering.get(sections);
    if (numbers) return numbers;
    numbers = new Map();
    let count = 0;
    for (const section of numberedParagraphSections(sections, text)) {
      count += 1;
      numbers.set(section.position.start.line, count);
    }
    this.numbering.set(sections, numbers);
    return numbers;
  }
}

/* ---- Code colors: the editor's language lines and the C/C++ names ----
   The colors themselves are CSS (CSS_CODE_COLORS); this class gives that
   CSS the classes it selects.

   Editor: Obsidian puts the language only on a block's fence line (Obsidian
   1.15.1: every code line is .HyperMD-codeblock, nothing more), so a
   CodeMirror view plugin adds CODE_LINE_CLASS_PREFIX + id to each line of a
   block whose language toggle is on. It walks the syntax tree over the
   visible lines only: each code line is a node whose name starts with
   HyperMD-codeblock, and the fence line's name also holds
   HyperMD-codeblock-begin. When a block starts above the visible lines,
   its language comes from the nearest fence above the first line seen,
   which for a line inside a block is always its opening fence. A name
   token (CODE_NAME_TOKEN) followed by "(" is also marked as a call
   (CODE_CALL_CLASS): the editor's modes give function names no class of
   their own. Code blocks inside a blockquote get no code nodes from
   Obsidian, so they stay as Obsidian colors them.

   CMake in the editor (2026-12-11): the editor's CMake mode tags only
   ${...}, numbers, strings and comments, so names such as
   CMAKE_CXX_STANDARD or VERSION stayed plain, while Reading view (Prism)
   colors them as variable and property. The editor now marks, outside
   comments and strings, every match of those two Prism patterns with
   CODE_VAR_CLASS, so both views agree. The patterns are read once from
   Prism's own cmake grammar (loadPrism), never copied here.

   Reading view: Prism leaves C/C++ names that are not keywords, functions
   or class names as plain text, so a post-processor wraps each one in a
   span with the class CodeCppNames finds for it: a parameter, a macro, an
   enum member, a name before "::", or a variable. Prism calls every name
   before a "(" a function; a macro, parameter or initialised member written
   like one gets its class on Prism's own span.
   Obsidian highlights code in its own post-processor, after a promise
   (1.15.1 app.js: Prism.highlightElement, then the class is-loaded), so
   this one runs first and waits for is-loaded. A block Obsidian recycles
   between renders keeps its spans, so a marked block is never wrapped
   twice. Turning C/C++ on re-renders the notes (hyphSignature); turning it
   off leaves the spans, which have no color without the CSS. */
const CODE_REFRESH = StateEffect.define(); // sent to every editor when the set of languages changes
const CODE_FENCE_LANGUAGE = /^\s*(?:```|~~~)\s*([^\s`{]+)/; // the language word of a fence line
const CODE_HIGHLIGHTED_CLASS = "is-loaded"; // Obsidian sets it on <code> after Prism ran
const CODE_FUNCTION_TOKEN_CLASS = "function"; // Prism's class on a name before a "("
const CODE_WRAPPED_ATTR = "data-interface-tweaks-wrapped"; // on a <code> whose names are wrapped
const CODE_NAME = /[A-Za-z_][A-Za-z0-9_]*/g; // a C/C++ identifier
// A macro, unless the block declares it; a lone letter is none: T is a template parameter
const CODE_CONSTANT_NAME = /^_*[A-Z][A-Z0-9_]+$/;
const CODE_CAPITAL_TYPES = new Set(["FILE", "DIR"]); // C types written in capitals, never macros
const CODE_SCOPE = "::";
const CODE_CALL_MARK = Decoration.mark({ class: CODE_CALL_CLASS });
// Token names of a name that is a function when "(" follows: a use, a definition (def), a member
const CODE_NAME_TOKEN = /(?:^|_)(?:variable|def|property)(?:$|[_-])/; // the name sits first or last
const CODE_VAR_MARK = Decoration.mark({ class: CODE_VAR_CLASS }); // editor: a CMake variable or property
const CODE_CMAKE_FENCE = "cmake"; // the only fence whose bare names get CODE_VAR_MARK
const CODE_CMAKE_NAME_TOKENS = ["variable", "property"]; // Prism cmake tokens drawn in the variable color
const CODE_TEXT_TOKEN = /comment|string/; // token names whose words are text, never names

/* The names of one C/C++ block and the class of each: what CodeColors needs
   to color parameters, macros and enum members apart from the variables, as
   the editors that know the language do (2026-12-30). A text scan of
   the block alone, not a compiler: a name whose kind the block does not
   show, and code the scan cannot follow, count as variables.

   One pass cuts the text into tokens, without comments; preprocessor lines
   are set aside, only their names are kept. A second pass goes
   through the statements, with the brackets around them as contexts, and
   collects the enum members, the names declared, and each function: its
   parameters and the tokens they are known in, from the "(" of the header
   to the end of the body. roles() then gives every name its class.

   Read as functions: definitions, constructors with an initialiser list,
   member functions, operators, lambdas, and prototypes. A call reads like a
   prototype when an argument is a product (f(a * b);), so a prototype needs
   a type before its name or a parameter that can be nothing else (int a).
   Not read as functions, so their parameters count as variables: old-style
   C definitions (int f(a) int a; {}), explicit specialisations (f<int>(...)),
   lambdas with template parameters or without a parameter list, headers with
   a requires after them or with a try before the body. */
const CODE_CPP_LITERALS = [
  /(?:u8|[uUL])?R"(?<delimiter>[^()\\\s]{0,16})\([\s\S]*?\)\k<delimiter>"/, // a raw string
  /"(?:\\[\s\S]|[^"\\\n])*"?/, // one left open ends with its line
  /'(?:\\[\s\S]|[^'\\\n]){1,32}'/,
  /\.?\d(?:[eEpP][+-]|'(?=\w)|[\w.])*/, // a number, with ' between its digits
];
const CODE_CPP_TOKEN = new RegExp(
  [
    // Comments, a line joined to the next, and code left out
    /(?<skipped>\/\/(?:\\\r?\n|[^\n])*|\/\*[\s\S]*?(?:\*\/|$)|\\\r?\n|…)/.source,
    /(?<newline>\n)/.source,
    `(?<literal>${CODE_CPP_LITERALS.map((pattern) => pattern.source).join("|")})`,
    /(?<name>[A-Za-z_]\w*)/.source,
    /(?<symbol>::|->|&&|\|\||\.\.\.|<<|<=>|[-+*/%&|^=!<>]=|[^\s\w])/.source,
  ].join("|"),
  "g"
);
const CODE_CPP_CLOSERS = new Map([
  ["(", ")"],
  ["[", "]"],
  ["{", "}"],
]);
const CODE_CPP_TYPES = new Set(
  "void bool _Bool char char8_t char16_t char32_t wchar_t short int long signed unsigned float double auto decltype typeof".split(" ")
);
// Words before the name of a type or namespace
const CODE_CPP_INTRODUCERS = new Set("struct class union enum typename namespace using concept".split(" "));
// Words of a declaration that name no type by themselves
const CODE_CPP_QUALIFIERS = new Set(
  (
    "const volatile restrict constexpr consteval constinit static extern inline register mutable typedef virtual " +
    "explicit friend export thread_local alignas noexcept override final template operator this " +
    "public private protected _Atomic _Alignas _Noreturn _Thread_local __attribute__ __restrict"
  ).split(" ")
);
// Words that never stand in a declaration: a statement that holds one is not a declaration
const CODE_CPP_STATEMENT_WORDS = new Set(
  (
    "if else for while do switch case default goto return break continue throw try catch new delete sizeof alignof " +
    "_Alignof typeid static_assert _Static_assert static_cast dynamic_cast const_cast reinterpret_cast " +
    "co_return co_await co_yield nullptr true false"
  ).split(" ")
);
const CODE_CPP_POINTERS = new Set(["*", "&", "&&"]);
const CODE_CPP_TYPE_SYMBOLS = new Set([...CODE_CPP_POINTERS, CODE_SCOPE, "<", ">", ",", "...", "~", ":"]);
// What can follow a declared name; undefined: the end of the block
const CODE_CPP_DECLARATOR_ENDS = new Set(["=", ";", ",", "[", "(", "{", ")", ":", undefined]);
// Words between the ) of a header and the body
const CODE_CPP_HEADER_WORDS = new Set(
  "const volatile noexcept override final throw mutable constexpr __attribute__".split(" ")
);
// Words that are part of a type, with a ( ) of their own
const CODE_CPP_BRACKET_WORDS = new Set("decltype typeof alignas _Alignas _Atomic __attribute__".split(" "));
const CODE_CPP_BODILESS = new Set(["0", "default", "delete"]); // after the = that ends a prototype
// What a bracket holds. Functions are defined only in a namespace (or outside every brace) and in a class.
const CODE_CONTEXT = {
  namespace: "namespace",
  class: "class",
  enum: "enum",
  block: "block", // statements: a function's body, a loop's
  lambda: "lambda", // a lambda's body: the statement around it goes on after the }
  values: "values", // the braces of an initialisation
  group: "group", // ( ) and [ ]
};

/* How many tokens or open brackets a search looks at before it gives up.
   Without it, a long block of unmatched brackets took seconds (30 s for
   40,000 characters). Real code stays far below: more than this in one
   template list or nesting is broken code. */
const CODE_CPP_SEARCH_MAX = 500;

class CodeCppNames {
  constructor(code) {
    this.tokens = []; // { text, start, isName, isLiteral, isLineStart }, without comments and preprocessor lines
    this.directiveNames = []; // the name tokens of the preprocessor lines
    this.macros = new Set(); // names defined by a #define
    this.enumMembers = new Set();
    this.scopedEnumMembers = new Set(); // those of an enum class, written Color::red outside its braces
    this.enumEntries = new Set(); // token indexes of the members, wherever they stand in the braces of their enum
    this.declared = new Set(); // names the block declares: one in capitals is no macro
    this.functions = []; // { from, to, parameters }: token indexes, and the Set of names known between them
    this.initialisedMembers = new Set(); // token indexes of the names in initialiser lists
    this.bodies = new Map(); // token index of the { of a function's body -> its context
    this.readTokens(code);
    // using enum Color; lets the members of an enum class stand alone
    this.hasUsingEnum = this.tokens.some(({ text }, index) => text === "using" && this.text(index + 1) === "enum");
    this.closers = this.matchBrackets();
    this.readStatements();
  }

  readTokens(code) {
    let isLineStart = true;
    let directive = null; // the names of the preprocessor line being read
    for (const match of code.matchAll(CODE_CPP_TOKEN)) {
      const { skipped, newline, literal, name } = match.groups;
      if (skipped !== undefined) continue;
      if (newline !== undefined) {
        isLineStart = true;
        directive = null;
        continue;
      }
      const token = {
        text: match[0],
        start: match.index,
        isName: name !== undefined,
        isLiteral: literal !== undefined,
        isLineStart,
      };
      if (isLineStart && token.text === "#") directive = [];
      isLineStart = false;
      if (!directive) {
        this.tokens.push(token);
      } else if (token.isName) {
        directive.push(token.text);
        this.directiveNames.push(token);
        if (directive.length === 2 && directive[0] === "define") this.macros.add(token.text);
      }
    }
  }

  /* Opening bracket -> closing one, as token indexes. A missing bracket ends
     with the { } around it, or with the block; a ) or ] without its opening
     one is ignored. */
  matchBrackets() {
    const closers = new Map();
    const open = [];
    this.tokens.forEach(({ text }, index) => {
      if (CODE_CPP_CLOSERS.has(text)) open.push(index);
      if (text !== ")" && text !== "]" && text !== "}") return;
      let depth = open.length - 1;
      while (depth >= 0 && CODE_CPP_CLOSERS.get(this.text(open[depth])) !== text) {
        if (this.text(open[depth]) === "{" || open.length - depth > CODE_CPP_SEARCH_MAX) return;
        --depth;
      }
      if (depth < 0) return;
      for (const opener of open.splice(depth)) closers.set(opener, index);
    });
    for (const opener of open) closers.set(opener, this.tokens.length);
    return closers;
  }

  // The text of a token, undefined outside the block
  text(index) {
    return this.tokens[index]?.text;
  }

  // Whether a token is a name the code gives, not a word of the language
  isOwnName(index) {
    const token = this.tokens[index];
    return (
      token !== undefined &&
      token.isName &&
      !CODE_CPP_TYPES.has(token.text) &&
      !CODE_CPP_INTRODUCERS.has(token.text) &&
      !CODE_CPP_QUALIFIERS.has(token.text) &&
      !CODE_CPP_STATEMENT_WORDS.has(token.text)
    );
  }

  // Index of the > that closes the < at index, before limit; -1 when it is a comparison
  angleEnd(index, limit) {
    let depth = 0;
    const end = Math.min(limit, index + CODE_CPP_SEARCH_MAX);
    for (let at = index; at < end; ++at) {
      const text = this.text(at);
      if (text === "<") ++depth;
      if (text === ">") --depth;
      if (depth === 0) return at;
      if (text === ";" || text === "||") return -1;
      if (CODE_CPP_CLOSERS.has(text)) at = this.closers.get(at);
    }
    return -1;
  }

  newStatement(start) {
    return {
      start, // index of its first token
      typeWords: 0, // names and built-in types seen so far
      hasTypeWord: false, // const, int, struct...: only a declaration has one
      hasAngle: false,
      isExpression: false, // it holds something a declaration has only after its name
      isDeclaration: false, // its first name is declared: the ones after a comma are too
      isOperator: false, // it declares an operator, whose symbols are a name
      introducer: null, // struct, enum, namespace, extern...
      templateEnd: -1, // index of the > that ends template <...>
    };
  }

  // Go through the block once, with the brackets around each token
  readStatements() {
    let context = { kind: CODE_CONTEXT.namespace, close: this.tokens.length, statement: this.newStatement(0) };
    const outer = [];
    for (let index = 0; index < this.tokens.length; ++index) {
      const isClosing = outer.length > 0 && context.close === index;
      while (outer.length > 0 && context.close === index) {
        const { kind } = context;
        context = outer.pop();
        this.resumeStatement(context, kind, index);
      }
      if (isClosing) continue;

      const { text } = this.tokens[index];
      if (CODE_CPP_CLOSERS.has(text)) {
        const kind = this.openBracket(index, context);
        outer.push(context);
        context = { kind, close: this.closers.get(index), statement: this.newStatement(index + 1) };
      } else if (text === ";" || text === "}") {
        // Braces that hold statements are no list of values
        if (context.kind === CODE_CONTEXT.values) context.kind = CODE_CONTEXT.block;
        context.statement = this.newStatement(index + 1);
      } else if (text === ":" && this.isLabel(index, context.statement)) {
        // A label for goto; the name in case NAME: is only used there
        if (this.isOwnName(context.statement.start)) this.declared.add(this.text(index - 1));
        context.statement = this.newStatement(index + 1);
      } else {
        this.readToken(index, context);
      }
    }
  }

  // The statement around a bracket that has just closed: over, or going on
  resumeStatement(context, closedKind, index) {
    if (closedKind === CODE_CONTEXT.block || closedKind === CODE_CONTEXT.namespace) {
      context.statement = this.newStatement(index + 1);
    } else if (closedKind === CODE_CONTEXT.class || closedKind === CODE_CONTEXT.enum) {
      // A type, which can be followed by names: struct {...} first, second;
      Object.assign(context.statement, { typeWords: 1, isExpression: false, introducer: null });
    }
  }

  // case x:, default:, public: or a label for goto
  isLabel(index, statement) {
    const first = this.text(statement.start);
    // enum : int {...} names no label
    return first === "case" || (index === statement.start + 1 && !CODE_CPP_INTRODUCERS.has(first));
  }

  // Read what an opening bracket starts; returns the kind of its context
  openBracket(index, context) {
    const text = this.text(index);
    if (text === "{") {
      const kind = this.bodies.get(index) ?? this.braceKind(index, context.statement);
      if (kind === CODE_CONTEXT.enum) this.readEnumMembers(index, context.statement.start);
      return kind;
    }
    if (text === "(") this.readFunction(index, context);
    if (text === "[") {
      this.readBindings(index);
      this.readLambda(index);
    }
    return CODE_CONTEXT.group;
  }

  // What the braces of a { that starts no function's body hold
  braceKind(index, { start, introducer, isExpression }) {
    if (introducer && !isExpression) {
      if (introducer === "enum") return CODE_CONTEXT.enum;
      return introducer === "namespace" || introducer === "extern" ? CODE_CONTEXT.namespace : CODE_CONTEXT.class;
    }
    const isBlock = index === start || [")", "else", "do", "try"].includes(this.text(index - 1));
    return isBlock ? CODE_CONTEXT.block : CODE_CONTEXT.values;
  }

  // The names that start an entry of an enum's braces; start: the first token of its statement
  readEnumMembers(open, start) {
    const close = this.closers.get(open);
    const words = this.tokens.slice(start, open).map(({ text }) => text);
    const isScoped = ["class", "struct"].includes(words[words.indexOf("enum") + 1]);
    const members = isScoped ? this.scopedEnumMembers : this.enumMembers;
    let isEntryStart = true;
    for (let index = open + 1; index < close; ++index) {
      const text = this.text(index);
      if (text === ";") return; // the } is missing
      if (isEntryStart && this.isOwnName(index)) members.add(text);
      // Inside the braces a member needs no Color:: before it, also in the value of another: dec << 1
      if (members.has(text)) this.enumEntries.add(index);
      isEntryStart = text === ",";
      if (CODE_CPP_CLOSERS.has(text)) index = this.closers.get(index);
    }
  }

  // Take one token that is no bracket and ends nothing into its statement
  readToken(index, { kind, statement }) {
    const { text, isName, isLiteral } = this.tokens[index];
    if (index <= statement.templateEnd) {
      if (this.isOwnName(index) && this.isOwnOrTypeWord(index - 1)) this.declared.add(text);
      return;
    }
    if (!isName) {
      if (text === "<") statement.hasAngle = true;
      const isLinkage = isLiteral && this.text(index - 1) === "extern"; // extern "C"
      if (isLinkage) statement.introducer = "extern";
      if (!isLinkage && !statement.isOperator && !CODE_CPP_TYPE_SYMBOLS.has(text)) statement.isExpression = true;
      return;
    }
    if (this.isOwnName(index)) {
      if (this.isDeclaredAt(index, statement, kind)) {
        this.declared.add(text);
        statement.isDeclaration = true;
      }
      ++statement.typeWords;
    } else if (CODE_CPP_STATEMENT_WORDS.has(text)) {
      if (!statement.isOperator) statement.isExpression = true; // operator new is a name
    } else if (text === "template") {
      if (this.text(index + 1) === "<") statement.templateEnd = this.angleEnd(index + 1, this.tokens.length);
    } else if (text === "operator") {
      statement.isOperator = true;
    } else {
      if (CODE_CPP_TYPES.has(text)) ++statement.typeWords;
      if (CODE_CPP_INTRODUCERS.has(text)) statement.introducer ??= text;
      statement.hasTypeWord = true;
    }
  }

  // Whether a token can stand before a declared name: a type, or a word such as struct
  isOwnOrTypeWord(index) {
    const text = this.text(index);
    return this.isOwnName(index) || CODE_CPP_TYPES.has(text) || CODE_CPP_INTRODUCERS.has(text);
  }

  // Whether the statement declares the name at index: a variable, function, type or label
  isDeclaredAt(index, statement, kind) {
    const next = this.text(index + 1);
    if (next === CODE_SCOPE) return false;
    if (CODE_CPP_INTRODUCERS.has(this.text(index - 1))) return true;
    // A pointer to a function: (*name)(...)
    if (
      kind === CODE_CONTEXT.group &&
      index === statement.start + 1 &&
      this.text(index - 1) === "*" &&
      this.text(this.closers.get(index - 2) + 1) === "("
    ) {
      return true;
    }
    if (!CODE_CPP_DECLARATOR_ENDS.has(next)) return false;

    let before = index - 1; // the token before the name, its Counter:: and its *, & and const
    while (this.text(before) === CODE_SCOPE && this.isOwnName(before - 1)) before -= 2;
    let hasPointer = false;
    while (CODE_CPP_POINTERS.has(this.text(before)) || CODE_CPP_QUALIFIERS.has(this.text(before))) {
      hasPointer ||= CODE_CPP_POINTERS.has(this.text(before));
      --before;
    }
    if (before < statement.start) return false;
    const beforeText = this.text(before);
    if (beforeText === ",") return statement.isDeclaration;
    if (statement.isExpression || statement.typeWords === 0) return false;
    // Between ( ), a * NAME and a > NAME are calculations unless a word such as int, or an = after NAME, shows a declaration
    const isDoubtful = next !== "=" && (hasPointer || beforeText === ">");
    if (kind === CODE_CONTEXT.group && isDoubtful && !statement.hasTypeWord) return false;
    return this.isOwnOrTypeWord(before) || beforeText === "}" || (beforeText === ">" && statement.hasAngle);
  }

  // Record the function whose parameter list opens at a "(", if it is one
  readFunction(open, { kind, statement }) {
    if (statement.isExpression || !(statement.isOperator || this.isOwnName(open - 1))) return;
    if (this.initialisedMembers.has(open - 1)) return; // size(rows * cols) {: a member's value, not parameters
    const list = this.readParameters(open);
    if (!list) return;
    const end = this.headerEnd(this.closers.get(open));
    if (!end) return;

    const hasType = statement.isOperator || this.hasTypeBefore(open - 1, statement);
    const isAmongFunctions = kind === CODE_CONTEXT.namespace || kind === CODE_CONTEXT.class;
    const isFunction = isAmongFunctions
      ? end.body !== null || end.isBodiless || hasType || kind === CODE_CONTEXT.class || list.isCertain
      : hasType && list.isCertain;
    if (!isFunction) return;
    end.members.forEach((member) => this.initialisedMembers.add(member));
    this.addFunction(open, end, list.names, CODE_CONTEXT.block);
  }

  // Record the names of auto [first, second] = ..., whose [ is at index
  readBindings(index) {
    let before = index - 1;
    while (CODE_CPP_POINTERS.has(this.text(before))) --before;
    if (this.text(before) !== "auto") return;
    for (let at = index + 1; at < this.closers.get(index); ++at) {
      if (this.isOwnName(at)) this.declared.add(this.text(at));
    }
  }

  // Record the parameters of a lambda whose [ ] opens at index: [captures](parameters) {
  readLambda(index) {
    const isSubscript =
      this.isOwnName(index - 1) || this.tokens[index - 1]?.isLiteral || [")", "]", "operator"].includes(this.text(index - 1));
    const open = this.closers.get(index) + 1;
    if (isSubscript || this.text(open) !== "(") return;
    const list = this.readParameters(open);
    const end = this.headerEnd(this.closers.get(open));
    if (list && end && end.body !== null) this.addFunction(open, end, list.names, CODE_CONTEXT.lambda);
  }

  addFunction(open, { body, last }, names, bodyKind) {
    if (body !== null) this.bodies.set(body, bodyKind);
    this.functions.push({ from: open, to: body === null ? last : this.closers.get(body), parameters: names });
    names.forEach((name) => this.declared.add(name));
  }

  // Whether a type stands before a function's name, which can be qualified: int Shape::area
  hasTypeBefore(nameIndex, statement) {
    let first = nameIndex;
    let nameCount = 1;
    while (this.text(first - 1) === CODE_SCOPE && this.isOwnName(first - 2)) {
      first -= 2;
      ++nameCount;
    }
    return this.text(first - 1) !== CODE_SCOPE && statement.typeWords > nameCount;
  }

  /* What follows the ) of a parameter list: { body, last, members }, where
     body is the index of the { or null, last the header's last token, and
     members the names of an initialiser list; isBodiless when = 0, = default
     or = delete ends it. null: no function's header. */
  headerEnd(close) {
    let index = close + 1;
    let isInReturnType = false; // after ->
    const limit = index + CODE_CPP_SEARCH_MAX;
    while (index < this.tokens.length) {
      if (index > limit) return null;
      const text = this.text(index);
      const isAttribute = text === "[" && this.text(index + 1) === "[";
      if (text === "->") {
        isInReturnType = true;
      } else if (text === "{" || text === ";" || text === "=" || text === ":") {
        break;
      } else if (isAttribute || (text === "(" && (isInReturnType || CODE_CPP_HEADER_WORDS.has(this.text(index - 1))))) {
        index = this.closers.get(index);
      } else if (!isInReturnType && !CODE_CPP_HEADER_WORDS.has(text) && text !== "&" && text !== "&&") {
        if (!this.tokens[index].isLineStart) return null;
        break; // a list of headers, one per line, without the ;
      }
      ++index;
    }
    const text = this.text(index);
    const isBodiless = text === "=" && CODE_CPP_BODILESS.has(this.text(index + 1));
    if (text === "{") return { body: index, last: index, members: [] };
    if (text === ":") return this.readInitialisers(index);
    if (text === "=" && !isBodiless) return null;
    return { body: null, last: index - 1, members: [], isBodiless };
  }

  // The initialiser list after a constructor's header, as headerEnd() returns it
  readInitialisers(colon) {
    const members = [];
    let index = colon;
    do {
      ++index; // past the : or the comma
      while (this.isOwnName(index) || this.text(index) === CODE_SCOPE || this.text(index) === "<") {
        if (this.text(index) === "<") {
          index = this.angleEnd(index, this.tokens.length);
          if (index < 0) return null;
        }
        ++index;
      }
      if (this.text(index) !== "(" && this.text(index) !== "{") return null;
      members.push(index - 1);
      index = this.closers.get(index) + 1;
      if (this.text(index) === "...") ++index;
    } while (this.text(index) === ",");
    if (this.text(index) === "{") return { body: index, last: index, members };
    const isCutShort = index >= this.tokens.length || this.text(index) === ";";
    return isCutShort ? { body: null, last: index - 1, members } : null;
  }

  /* The names in the parameter list that opens at a "(": { names, isCertain },
     isCertain when one of them can be nothing but a parameter. null when the
     list holds an expression, so it belongs to a call. */
  readParameters(open) {
    const close = this.closers.get(open);
    const names = new Set();
    let isCertain = false;
    let start = open + 1;
    for (let index = start; index <= close; ++index) {
      const text = this.text(index);
      if (index === close || text === ",") {
        const parameter = this.readParameter(start, index);
        if (!parameter) return null;
        if (parameter.name) names.add(parameter.name);
        isCertain ||= parameter.isCertain;
        start = index + 1;
      } else if (CODE_CPP_CLOSERS.has(text)) {
        index = Math.min(this.closers.get(index), close - 1); // a bracket left open ends with the list
      } else if (text === "<") {
        index = Math.max(this.angleEnd(index, close), index);
      }
    }
    return { names, isCertain };
  }

  // One parameter, the tokens from start up to end: { name, isCertain }, name null when it has none; null: an expression
  readParameter(start, end) {
    let typeWords = 0;
    let hasTypeWord = false;
    let last = -1; // the last token outside [ ]: the name, if there is one
    for (let index = start; index < end && this.text(index) !== "="; ++index) {
      const { text, isName } = this.tokens[index];
      if (text === "[") {
        index = this.closers.get(index);
        continue;
      }
      if (text === "(") {
        if (CODE_CPP_BRACKET_WORDS.has(this.text(last))) {
          index = this.closers.get(index);
          continue;
        }
        return this.readFunctionParameter(index, last, { typeWords, hasTypeWord });
      }
      if (text === "<") {
        index = this.angleEnd(index, end);
        if (index < 0) return null;
      } else if (this.isOwnName(index)) {
        ++typeWords;
      } else if (isName) {
        if (CODE_CPP_STATEMENT_WORDS.has(text)) return null;
        if (CODE_CPP_TYPES.has(text)) ++typeWords;
        hasTypeWord = true;
      } else if (!CODE_CPP_POINTERS.has(text) && text !== CODE_SCOPE && text !== "...") {
        return null;
      }
      last = index;
    }
    const isNamed = this.isOwnName(last) && this.text(last - 1) !== CODE_SCOPE && typeWords > 1;
    if (!isNamed) return { name: null, isCertain: false };
    return { name: this.text(last), isCertain: hasTypeWord || !CODE_CPP_POINTERS.has(this.text(last - 1)) };
  }

  /* A parameter with a "(" after its type: a pointer or reference to a
     function or array, int (*compare)(int, int), or a function, int
     compare(int, int). last is the token before the "(", the words are
     those before it. */
  readFunctionParameter(open, last, { typeWords, hasTypeWord }) {
    if (typeWords === 0) return null;
    const close = this.closers.get(open);
    let isPointer = false;
    let index = open + 1;
    while (index < close) {
      const text = this.text(index);
      if (CODE_CPP_POINTERS.has(text)) {
        isPointer = true;
      } else if (this.isOwnName(index) && this.text(index + 1) === CODE_SCOPE) {
        ++index; // a pointer to a member: Shape::*
      } else if (!CODE_CPP_QUALIFIERS.has(text)) {
        break;
      }
      ++index;
    }
    const after = this.text(close + 1);
    if (isPointer && (after === "(" || after === "[")) {
      const isNamed = index < close && this.isOwnName(index);
      return { name: isNamed ? this.text(index) : null, isCertain: isNamed };
    }
    if (this.isOwnName(last)) {
      // Not std::move(x), a call
      if (typeWords < 2 || this.text(last - 1) === CODE_SCOPE) return null;
      return { name: this.text(last), isCertain: hasTypeWord || !CODE_CPP_POINTERS.has(this.text(last - 1)) };
    }
    return this.tokens[last].isName ? { name: null, isCertain: false } : null; // void(int), or a calculation
  }

  // Whether a name is a macro: defined in the block, or in capitals and not declared in it
  isMacro(name) {
    if (this.macros.has(name)) return true;
    return CODE_CONSTANT_NAME.test(name) && !CODE_CAPITAL_TYPES.has(name) && !this.declared.has(name);
  }

  /* Position in the text -> class, for every name outside comments and
     strings; on a preprocessor line only for the macros */
  roles() {
    const roles = new Map();
    for (const { text, start } of this.directiveNames) {
      if (this.isMacro(text)) roles.set(start, CODE_MACRO_CLASS);
    }
    const functions = [...this.functions].sort((first, second) => first.from - second.from);
    const enclosing = []; // the functions around the current token, the innermost last
    let nextFunction = 0;
    this.tokens.forEach((token, index) => {
      while (functions[nextFunction]?.from === index) enclosing.push(functions[nextFunction++]);
      while (enclosing.length > 0 && enclosing[enclosing.length - 1].to < index) enclosing.pop();
      if (token.isName) roles.set(token.start, this.roleAt(index, enclosing));
    });
    return roles;
  }

  /* The part of roles() for the names Prism calls functions, which keep the
     function color unless they are a macro, a parameter, or a member in an
     initialiser list. There a base class looks the same, so only a name
     without :: that starts with a small letter or _ counts as a member. */
  callRoles(roles) {
    const callRoles = new Map([...roles].filter(([, role]) => role === CODE_MACRO_CLASS || role === CODE_PARAMETER_CLASS));
    for (const index of this.initialisedMembers) {
      const { text, start } = this.tokens[index];
      const isMember = /^[a-z_]/.test(text) && this.text(index - 1) !== CODE_SCOPE;
      if (isMember) callRoles.set(start, roles.get(start));
    }
    return callRoles;
  }

  // The class of the name at a token index, inside the functions given
  roleAt(index, enclosing) {
    const name = this.text(index);
    const before = this.text(index - 1);
    if (this.text(index + 1) === CODE_SCOPE) return CODE_NAMESPACE_CLASS;
    if (this.macros.has(name)) return CODE_MACRO_CLASS;
    if (before === "." || before === "->" || this.initialisedMembers.has(index)) return CODE_VAR_CLASS;
    if (before !== CODE_SCOPE && enclosing.some(({ parameters }) => parameters.has(name))) return CODE_PARAMETER_CLASS;
    const isScopedMember = this.scopedEnumMembers.has(name) && (before === CODE_SCOPE || this.hasUsingEnum);
    if (this.enumMembers.has(name) || isScopedMember || this.enumEntries.has(index)) return CODE_ENUM_MEMBER_CLASS;
    // Only a name used by itself: after ::, one in capitals belongs to a type or namespace
    return before !== CODE_SCOPE && this.isMacro(name) ? CODE_MACRO_CLASS : CODE_VAR_CLASS;
  }
}

class CodeColors {
  constructor(plugin) {
    this.app = plugin.app;
    /* fence name -> language id, only for languages turned on. Filled here,
       before apply(): that one waits for the layout, and a note reopened at
       startup can render before it, which left its C/C++ names plain until
       the next render (2026-12-30). */
    this.languageOfFence = this.languagesOn(plugin.settings);
    this.cmakeNames = []; // Prism's cmake name patterns (global), empty until Prism has loaded

    plugin.registerEditorExtension(this.editorExtension());
    this.loadCmakeNames();
    plugin.registerMarkdownPostProcessor((el) => this.wrapNames(el));
  }

  // The fence names of the languages turned on, each with its language id
  languagesOn(settings) {
    const languageOfFence = new Map();
    for (const language of CODE_LANGUAGES) {
      if (!settings[language.key]) continue;
      for (const fence of language.fences) languageOfFence.set(fence, language.id);
    }
    return languageOfFence;
  }

  /* The language toggles, read by apply() on every setting change: the
     editors are tagged again only when the set of languages changed */
  setLanguages(settings) {
    const languageOfFence = this.languagesOn(settings);
    const changed = [...languageOfFence.keys()].join() !== [...this.languageOfFence.keys()].join();
    this.languageOfFence = languageOfFence;
    if (changed) this.refreshEditors();
  }

  refreshEditors() {
    for (const leaf of this.app.workspace.getLeavesOfType(MARKDOWN_VIEW_TYPE)) {
      const cm = leaf.view instanceof MarkdownView ? leaf.view.editor?.cm : null;
      if (isUsableEditor(cm)) cm.dispatch({ effects: CODE_REFRESH.of(null) });
    }
  }

  /* The CodeMirror view plugin of every editor. Its decorations cover the
     visible lines, so they are rebuilt when those lines, the text, the
     parsed tree (the parser catches up in steps) or the languages change. */
  editorExtension() {
    const colors = this;
    class CodeLanguageLines {
      constructor(view) {
        this.decorations = colors.decorations(view);
      }

      update(update) {
        const refresh = update.transactions.some((transaction) =>
          transaction.effects.some((effect) => effect.is(CODE_REFRESH))
        );
        const treeChanged = syntaxTree && syntaxTree(update.startState) !== syntaxTree(update.state);
        if (refresh || update.docChanged || update.viewportChanged || treeChanged) {
          this.decorations = colors.decorations(update.view);
        }
      }
    }
    return ViewPlugin.fromClass(CodeLanguageLines, { decorations: (plugin) => plugin.decorations });
  }

  /* Line classes, call marks, and CMake name marks for the visible code
     lines. The CMake marks are found per line and the call marks per
     token, so they arrive out of order: they are collected in a list and
     Decoration.set sorts them (a RangeSetBuilder needs sorted input). */
  decorations(view) {
    if (this.languageOfFence.size === 0 || !syntaxTree) return Decoration.none;
    const ranges = [];
    const doc = view.state.doc;
    const tree = syntaxTree(view.state);
    for (const { from, to } of view.visibleRanges) {
      // undefined: not known yet in this range; null: outside a block, or a language that is off
      let languageId = undefined;
      let fence = null; // the block's fence word (cmake, cpp, ...), lowercase
      tree.iterate({
        from,
        to,
        enter: (node) => {
          const name = node.name;
          if (name.startsWith("HyperMD-codeblock")) {
            const line = doc.lineAt(node.from);
            const isFenceLine = name.includes("HyperMD-codeblock-begin");
            if (isFenceLine) {
              fence = this.fenceOf(line.text);
              languageId = this.languageOfFence.get(fence) ?? null;
            } else if (languageId === undefined) {
              fence = this.fenceAbove(doc, line.number);
              languageId = this.languageOfFence.get(fence) ?? null;
            }
            if (languageId) {
              ranges.push(Decoration.line({ class: CODE_LINE_CLASS_PREFIX + languageId }).range(line.from));
              if (fence === CODE_CMAKE_FENCE && !isFenceLine) this.markCmakeNames(tree, line, ranges);
            }
            if (name.includes("HyperMD-codeblock-end")) languageId = null;
          } else if (
            languageId &&
            name.includes("hmd-codeblock") &&
            CODE_NAME_TOKEN.test(name) &&
            this.isCall(doc, node.to)
          ) {
            ranges.push(CODE_CALL_MARK.range(node.from, node.to));
          }
        },
      });
    }
    return Decoration.set(ranges, true);
  }

  // The fence word of a fence line, lowercase, or null when it has none
  fenceOf(fenceLine) {
    const match = CODE_FENCE_LANGUAGE.exec(fenceLine);
    return match ? match[1].toLowerCase() : null;
  }

  // Fence word of the block a line sits in, from the nearest fence above it
  fenceAbove(doc, lineNumber) {
    for (let number = lineNumber - 1; number >= 1; --number) {
      const text = doc.line(number).text;
      if (CODE_FENCE.test(text)) return this.fenceOf(text);
    }
    return null;
  }

  /* Prism's cmake variable and property patterns, read once. Obsidian
     loads Prism lazily (loadPrism), so the editors are redrawn when they
     arrive; until then CMake names keep the editor's plain color. A
     grammar token is a RegExp or an object with a pattern. */
  loadCmakeNames() {
    loadPrism().then((prism) => {
      const grammar = prism?.languages?.cmake;
      if (!grammar) return;
      this.cmakeNames = CODE_CMAKE_NAME_TOKENS.map((token) => grammar[token])
        .map((token) => (token instanceof RegExp ? token : token?.pattern))
        .filter((pattern) => pattern instanceof RegExp)
        .map((pattern) => new RegExp(pattern.source, pattern.flags.replace("g", "") + "g"));
      this.refreshEditors();
    });
  }

  // CMake: mark each name Prism calls a variable or property, unless it sits in a comment or string
  markCmakeNames(tree, line, ranges) {
    for (const pattern of this.cmakeNames) {
      for (const match of line.text.matchAll(pattern)) {
        const start = line.from + match.index;
        if (CODE_TEXT_TOKEN.test(tree.resolveInner(start, 1).name)) continue;
        ranges.push(CODE_VAR_MARK.range(start, start + match[0].length));
      }
    }
  }

  // Whether the text after pos, on its line, opens a call: only spaces, then (
  isCall(doc, pos) {
    const line = doc.lineAt(pos);
    return /^\s*\(/.test(line.text.slice(pos - line.from));
  }

  // Reading view: wrap the plain names of every C/C++ block in el, once Prism has run
  wrapNames(el) {
    const wrapped = CODE_LANGUAGES.find((language) => language.id === CODE_WRAPPED_LANGUAGE);
    const fences = wrapped.fences.filter((fence) => this.languageOfFence.has(fence));
    if (fences.length === 0) return;
    const selector = fences.map((fence) => `code.language-${CSS.escape(fence)}`).join(", ");
    for (const code of el.querySelectorAll(selector)) this.wrapHighlighted(code);
  }

  // Wrap the names of one block now, or once Obsidian has highlighted it
  wrapHighlighted(code) {
    if (code.classList.contains(CODE_HIGHLIGHTED_CLASS)) {
      this.wrapCode(code);
    } else {
      this.whenHighlighted(code, () => this.wrapCode(code));
    }
  }

  // Run done once Obsidian marks the block highlighted
  whenHighlighted(code, done) {
    const observer = new MutationObserver(() => {
      if (!code.classList.contains(CODE_HIGHLIGHTED_CLASS)) return;
      observer.disconnect();
      done();
    });
    observer.observe(code, { attributes: true, attributeFilter: ["class"] });
  }

  // Give every name of a highlighted block its class, once
  wrapCode(code) {
    if (code.hasAttribute(CODE_WRAPPED_ATTR)) return;
    code.setAttribute(CODE_WRAPPED_ATTR, "");
    const names = new CodeCppNames(code.textContent);
    const roles = names.roles();
    const callRoles = names.callRoles(roles);
    let position = 0; // of the node in the block's text
    for (const node of [...code.childNodes]) {
      const { length } = node.textContent;
      // Only the text directly under <code> is unhighlighted: tokens, strings and comments sit in spans
      if (node.nodeType === Node.TEXT_NODE) {
        this.wrapText(node, position, roles);
      } else {
        this.markCalls(node, position, callRoles);
      }
      position += length;
    }
  }

  // Mark the names of a Prism token that it calls functions and callRoles does not; it can hold other tokens
  markCalls(tokenEl, start, callRoles) {
    if (tokenEl.nodeType !== Node.ELEMENT_NODE) return;
    if (tokenEl.classList.contains(CODE_FUNCTION_TOKEN_CLASS)) {
      const role = callRoles.get(start);
      if (role) tokenEl.classList.add(role);
      return;
    }
    let position = start;
    for (const node of tokenEl.childNodes) {
      this.markCalls(node, position, callRoles);
      position += node.textContent.length;
    }
  }

  // Replace a text node, at a position in the block's text, by its text with every name in a span
  wrapText(textNode, position, roles) {
    const text = textNode.data;
    const fragment = document.createDocumentFragment();
    let last = 0;
    for (const match of text.matchAll(CODE_NAME)) {
      const role = roles.get(position + match.index);
      if (!role) continue; // in a comment or string that Prism did not mark
      fragment.append(text.slice(last, match.index));
      const span = document.createElement("span");
      span.className = role;
      span.textContent = match[0];
      fragment.append(span);
      last = match.index + match[0].length;
    }
    if (last === 0) return; // no name
    fragment.append(text.slice(last));
    textNode.replaceWith(fragment);
  }
}
