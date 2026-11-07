/* Interface tweaks (2026-11-07): our own Obsidian tweaks in one plugin,
   each with a toggle in Settings > Interface tweaks, grouped by category.
   Merged from the reading-view-tweaks plugin (2026-11-06), the CSS snippets
   side-figures, compact-math and text-width (2026-11-04..07) and the hide
   toggles.

   How a toggle works: every tweak that has CSS owns a <style> element, present
   in the page only while its toggle is on. Two tweaks also run code
   (sideFiguresFullRender, mocLeftAlign). Turning a toggle off undoes its tweak
   at once; disabling the plugin undoes all. Tweaks with numbers (widths,
   margins) have sliders, shown under their toggle only while it is on; the
   CSS is rebuilt from the settings on every change.

   Why the CSS lives here and not in .css files: Obsidian Sync copies only
   manifest.json, main.js, styles.css and data.json of a plugin (isPluginFile,
   Obsidian 1.15.0 app.js), so a css/ folder would not reach other devices.

   ## Code tweaks

   Side figures fully rendered: Reading view renders only the blocks within
   renderExtraMinPx (500 px, or one screen) of the viewport and detaches the
   rest (Obsidian 1.15.0 app.js: updateVirtualDisplay, measureSection). A
   floated side figure makes the next blocks wrap beside it; when the figure's
   block is detached, those blocks widen, get shorter, and the page jumps. For
   notes that contain ![[fig|left]] or ![[fig|right]] this tweak raises
   renderExtraMinPx so the whole note stays rendered. Other notes keep the
   default. renderExtraMinPx is an internal field, not public API: if an update
   renames it, the tweak does nothing (the jumps come back, nothing breaks).

   MOC notes left-aligned: notes tagged moc get the class moc-note on their
   view. Frontmatter tags give no CSS class on their own; the tag is read from
   the frontmatter in the metadata cache (tags: a list or a single string).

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
     the active one, its pane stays visible until another tab is clicked. */
const { Plugin, PluginSettingTab, Setting, MarkdownView } = require("obsidian");

const KEEP_ALL = 1e7; // px: larger than any note, so nothing is detached
const SIDE_FIGURE = /\|(left|right)\]\]/;
const hide = (selector) => () => `${selector} { display: none !important; }`;

/* ---- CSS of the Reading view and editor tweaks ---- */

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
const CSS_SIDE_FIGURES = (s) => `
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
  width: ${s.figWidth}%;
  margin: 0.2em ${s.figGap}em 0.8em 0;
}

.markdown-preview-section > div:not(:has(.callout)):has(.internal-embed[alt="right"]) > p,
.markdown-preview-view .callout-content > p:has(.internal-embed[alt="right"]) {
  float: right;
  clear: right;
  width: ${s.figWidth}%;
  margin: 0.2em 0 0.8em ${s.figGap}em;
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

/* Compact math in Reading view (2026-11-06). Obsidian 1.15.0 app.css: every
   paragraph has --p-spacing (1rem) above and below, and a $$ formula has 1em
   padding above and below. Side figures make every block display: flow-root,
   so margins of neighbouring blocks no longer merge: two one-line formulas end
   up 2rem apart. Here: paragraphs holding inline math get a small margin,
   display formulas less padding. Prose paragraphs without math keep their
   1rem, so a prose line next to a math line is still 1.3rem away. */
const CSS_COMPACT_MATH = (s) => `
.markdown-rendered p:has(.math-inline) {
  margin-block-start: ${s.mathParaMargin}rem;
  margin-block-end: ${s.mathParaMargin}rem;
}

.markdown-rendered .math-block > mjx-container {
  padding: ${s.mathBlockPad}em 0;
}
`;

/* Justified text in Reading view (2026-11-06): straight left and right edges.
   The last line of a paragraph stays left-aligned, so one-line formulas don't
   move. No hyphens: auto: Obsidian doesn't set a Romanian page language, so
   words would be split by English rules.

   Beside a side figure the column is narrow (55%) and justified lines get
   wide gaps between words: the 3 blocks right after a |left or |right figure
   stay left-aligned. Works because sideFiguresFullRender keeps those notes
   fully rendered, so the figure's block is always there for the sibling
   selector. */
const CSS_JUSTIFIED = (s) => `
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
`;

/* MOC notes (tag moc) stay left-aligned (2026-11-07): their lines are short
   link entries, and justifying them only stretches the gaps. */
const CSS_MOC_LEFT = (s) => `
.moc-note .markdown-preview-view p,
.moc-note .markdown-preview-view li {
  text-align: start;
}
`;

/* Wider text, smaller side margins (2026-11-06). Obsidian 1.15.0 app.css
   defaults: --file-line-width 700px (readable line length) and --file-margins
   32px (20px in split panes). Here, a little wider: 750px of text and 28px
   left/right padding; top and bottom stay 32px. Side figures (45% of the
   width) get the most from it. */
const CSS_WIDER_TEXT = (s) => `
body {
  --file-line-width: ${s.textWidth}px;
}

body .workspace-leaf .markdown-preview-view,
body .workspace-leaf .markdown-source-view.mod-cm6 .cm-scroller {
  --file-margins: var(--size-4-8) ${s.sideMargin}px;
}
`;

/* Subtle callouts (both views): worked examples and (!) remarks in a pale
   gray instead of Obsidian's purple and cyan. */
const CSS_SUBTLE_CALLOUTS = (s) => `
.callout[data-callout="example"],
.callout[data-callout="important"] {
  --callout-color: 150, 155, 162;
  background-color: rgba(150, 155, 162, ${s.calloutBg / 100});
}
`;

const GROUPS = [
  {
    name: "Reading view",
    items: [
      {
        key: "sideFigures",
        name: "Side figures",
        desc: "![[fig|left]] and ![[fig|right]] float the figure beside the text.",
        css: CSS_SIDE_FIGURES,
        sliders: [
          { key: "figWidth", name: "Figure width", unit: "%", min: 25, max: 65, step: 1, default: 45 },
          { key: "figGap", name: "Gap between figure and text", unit: "em", min: 0.4, max: 3, step: 0.1, default: 1.4 },
        ],
      },
      {
        key: "sideFiguresFullRender",
        name: "Keep notes with side figures fully rendered",
        desc: "Notes with side figures stay rendered in full, so scrolling does not jump.",
      },
      {
        key: "compactMath",
        name: "Compact math spacing",
        desc: "Less space around paragraphs with inline math and around $$ formulas.",
        css: CSS_COMPACT_MATH,
        sliders: [
          { key: "mathParaMargin", name: "Margin of paragraphs with inline math", unit: "rem", min: 0, max: 1, step: 0.05, default: 0.3 },
          { key: "mathBlockPad", name: "Padding of $$ formulas", unit: "em", min: 0, max: 1, step: 0.05, default: 0.35 },
        ],
      },
      {
        key: "justifiedText",
        name: "Justified text",
        desc: "Paragraphs and list items justified; the blocks beside a side figure stay left-aligned.",
        css: CSS_JUSTIFIED,
      },
      {
        key: "mocLeftAlign",
        name: "Left-align MOC notes",
        desc: "Notes tagged moc stay left-aligned when text is justified.",
        css: CSS_MOC_LEFT,
      },
    ],
  },
  {
    name: "Editor and Reading view",
    items: [
      {
        key: "widerText",
        name: "Wider text",
        desc: "Text width and side margins (Obsidian default: 700 px and 32 px).",
        css: CSS_WIDER_TEXT,
        sliders: [
          { key: "textWidth", name: "Text width", unit: "px", min: 600, max: 1100, step: 10, default: 750 },
          { key: "sideMargin", name: "Side margins", unit: "px", min: 8, max: 48, step: 2, default: 28 },
        ],
      },
      {
        key: "subtleCallouts",
        name: "Subtle callouts",
        desc: "Callouts of type example and important in pale gray instead of purple and cyan.",
        css: CSS_SUBTLE_CALLOUTS,
        sliders: [
          { key: "calloutBg", name: "Background strength", unit: "%", min: 0, max: 20, step: 1, default: 6 },
        ],
      },
    ],
  },
  {
    name: "Left sidebar",
    items: [
      {
        key: "hideHelp",
        name: "Hide help button",
        desc: "The question mark next to the settings gear, bottom left.",
        css: hide(".workspace-drawer-vault-actions > .clickable-icon:first-child"),
      },
      {
        key: "ribbonSettingsButton",
        name: "Settings button in the ribbon",
        desc: "A sliders icon in the left ribbon that opens these settings.",
      },
    ],
  },
  {
    name: "Right sidebar",
    items: [
      {
        key: "hideBacklinksTab",
        name: "Hide backlinks tab",
        desc: "The backlinks tab icon. Its view comes back on every start, so closing the tab does not last.",
        css: hide('.workspace-tab-header[data-type="backlink"]'),
      },
      {
        key: "hidePropertiesTab",
        name: "Hide properties tabs",
        desc: "The all properties and file properties tab icons.",
        css: hide('.workspace-tab-header[data-type="all-properties"], .workspace-tab-header[data-type="file-properties"]'),
      },
      {
        key: "hideOutgoingTab",
        name: "Hide outgoing links tab",
        desc: "The outgoing links tab icon.",
        default: false,
        css: hide('.workspace-tab-header[data-type="outgoing-link"]'),
      },
    ],
  },
  {
    name: "Status bar",
    items: [
      {
        key: "hideBacklinks",
        name: "Hide backlinks count",
        desc: "The number of backlinks.",
        css: hide(".status-bar-item.plugin-backlink"),
      },
      {
        key: "hideProperties",
        name: "Hide properties count",
        desc: "The number of properties.",
        css: hide(".status-bar-item.plugin-properties"),
      },
      {
        key: "hideSync",
        name: "Hide sync icon",
        desc: "The Obsidian Sync status icon.",
        css: hide(".status-bar-item.plugin-sync"),
      },
      {
        key: "hideEditingToolbar",
        name: "Hide Editing Toolbar button",
        desc: "The Editing Toolbar plugin's menu button.",
        css: hide(".status-bar-item.editingToolbar-statusbar-button"),
      },
    ],
  },
];

const ITEMS = GROUPS.flatMap((g) => g.items);
const DEFAULTS = Object.fromEntries([
  ...ITEMS.map((i) => [i.key, i.default !== false]),
  ...ITEMS.flatMap((i) => (i.sliders || []).map((sl) => [sl.key, sl.default])),
]);

module.exports = class InterfaceTweaks extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    this.patched = new Set();
    this.styleEls = new Map(); // key -> <style>, only for tweaks that are on

    this.applyCss();
    this.app.workspace.onLayoutReady(() => this.apply());
    this.registerEvent(this.app.workspace.on("layout-change", () => { this.patchAll(); this.markMocAll(); }));
    this.registerEvent(this.app.workspace.on("file-open", () => this.markMocAll()));
    this.registerEvent(this.app.metadataCache.on("changed", () => this.markMocAll()));
    this.addSettingTab(new InterfaceTweaksTab(this.app, this));
    // Ribbon button (left bar) that opens this plugin's settings tab. app.setting
    // is internal; open() + openTabById(id) is how Obsidian 1.15.0's own app.js
    // opens a given tab (2026-11-07). Added once (Obsidian removes it on
    // unload); the toggle only shows or hides it, in apply().
    this.ribbonEl = this.addRibbonIcon("sliders-horizontal", "Interface tweaks settings", () => {
      this.app.setting.open();
      this.app.setting.openTabById(this.manifest.id);
    });
    this.ribbonEl.style.display = this.settings.ribbonSettingsButton ? "" : "none";
  }

  applyCss() {
    for (const i of ITEMS) {
      if (!i.css) continue;
      let el = this.styleEls.get(i.key);
      if (this.settings[i.key]) {
        if (!el) {
          el = document.createElement("style");
          el.id = "interface-tweaks-" + i.key;
          document.head.appendChild(el);
          this.styleEls.set(i.key, el);
        }
        el.textContent = i.css(this.settings); // rebuilt every time, so slider values apply at once
      } else if (el) {
        el.remove();
        this.styleEls.delete(i.key);
      }
    }
  }

  apply() {
    this.applyCss();
    if (this.settings.sideFiguresFullRender) this.patchAll();
    else this.unpatchAll();
    this.markMocAll();
    if (this.ribbonEl) this.ribbonEl.style.display = this.settings.ribbonSettingsButton ? "" : "none";
  }

  async save() {
    await this.saveData(this.settings);
    this.apply();
  }

  // ---- Left-align MOC notes: the class moc-note ----

  markMocAll() {
    const on = !!this.settings.mocLeftAlign;
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (!(view instanceof MarkdownView)) return;
      let isMoc = false;
      if (on) {
        const cache = view.file && this.app.metadataCache.getFileCache(view.file);
        let tags = (cache && cache.frontmatter && cache.frontmatter.tags) || [];
        if (!Array.isArray(tags)) tags = String(tags).split(/[ ,]+/);
        isMoc = tags.map((t) => String(t).replace(/^#/, "")).includes("moc");
      }
      view.containerEl.classList.toggle("moc-note", isMoc);
    });
  }

  // ---- Side figures fully rendered ----

  patchAll() {
    if (!this.settings.sideFiguresFullRender) return;
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (!(view instanceof MarkdownView)) return;
      const r = view.previewMode && view.previewMode.renderer;
      if (!r || this.patched.has(r) || typeof r.renderExtraMinPx !== "number" || typeof r.set !== "function") return;
      const defaultPx = r.renderExtraMinPx;
      const origSet = r.set;
      const adjust = (text) => {
        r.renderExtraMinPx = SIDE_FIGURE.test(text || "") ? KEEP_ALL : defaultPx;
      };
      // set(text) is called with the note text every time the view loads a file
      r.set = function (text) {
        adjust(text);
        return origSet.call(this, text);
      };
      r.tweaksRestore = () => {
        r.set = origSet;
        r.renderExtraMinPx = defaultPx;
        delete r.tweaksRestore;
        if (typeof r.queueRender === "function") r.queueRender();
      };
      this.patched.add(r);
      adjust(r.text);
      if (typeof r.queueRender === "function") r.queueRender();
    });
  }

  unpatchAll() {
    for (const r of this.patched) if (r.tweaksRestore) r.tweaksRestore();
    this.patched.clear();
  }

  onunload() {
    for (const el of this.styleEls.values()) el.remove();
    this.styleEls.clear();
    this.app.workspace.iterateAllLeaves((leaf) => leaf.view.containerEl.classList.remove("moc-note"));
    this.unpatchAll();
  }
};

class InterfaceTweaksTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    for (const g of GROUPS) {
      new Setting(containerEl).setName(g.name).setHeading();
      for (const i of g.items) {
        new Setting(containerEl)
          .setName(i.name)
          .setDesc(i.desc)
          .addToggle((t) =>
            t.setValue(this.plugin.settings[i.key]).onChange(async (v) => {
              this.plugin.settings[i.key] = v;
              await this.plugin.save();
              if (i.sliders) this.display(); // show or hide its sliders
            })
          );
        // Sliders only while the toggle is on, indented under it
        if (!i.sliders || !this.plugin.settings[i.key]) continue;
        for (const sl of i.sliders) {
          const label = () => `${sl.name}: ${this.plugin.settings[sl.key]} ${sl.unit}`;
          const row = new Setting(containerEl).setName(label()).setDesc(`Default: ${sl.default} ${sl.unit}`);
          row.settingEl.style.paddingInlineStart = "2em";
          row.addSlider((s) =>
            s
              .setLimits(sl.min, sl.max, sl.step)
              .setValue(this.plugin.settings[sl.key])
              .setInstant(true)
              .setDynamicTooltip()
              .onChange(async (v) => {
                this.plugin.settings[sl.key] = v;
                row.setName(label());
                await this.plugin.save();
              })
          );
          row.addExtraButton((b) =>
            b
              .setIcon("lucide-rotate-ccw")
              .setTooltip("Reset to default")
              .onClick(async () => {
                this.plugin.settings[sl.key] = sl.default;
                await this.plugin.save();
                this.display();
              })
          );
        }
      }
    }
  }
}
