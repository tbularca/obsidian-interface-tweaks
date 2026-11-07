/* Interface tweaks (2026-11-07): hides parts of the interface, each with
   a toggle in Settings > Interface tweaks.

   How: every toggle that is on puts a class on <body>; the CSS below hides the
   element only while its class is there. The CSS is injected from here (no
   styles.css), and removed with the classes when the plugin is disabled.

   Selectors, from Obsidian 1.15.0 app.js:
   - Help button: the vault actions box (bottom left of the sidebar) holds two
     spans, help first, settings second: .workspace-drawer-vault-actions.
   - Status bar: a core plugin's item gets the class "plugin-" + its id, so
     backlinks = .plugin-backlink, properties = .plugin-properties,
     sync = .plugin-sync. */
const { Plugin, PluginSettingTab, Setting } = require("obsidian");

const ITEMS = [
  {
    key: "hideHelp",
    name: "Hide help button",
    desc: "The question mark next to the settings gear, bottom left.",
    selector: ".workspace-drawer-vault-actions > .clickable-icon:first-child",
  },
  {
    key: "hideBacklinks",
    name: "Hide backlinks count",
    desc: "The number of backlinks in the status bar.",
    selector: ".status-bar-item.plugin-backlink",
  },
  {
    key: "hideProperties",
    name: "Hide properties count",
    desc: "The number of properties in the status bar.",
    selector: ".status-bar-item.plugin-properties",
  },
  {
    key: "hideSync",
    name: "Hide sync icon",
    desc: "The Obsidian Sync status icon in the status bar.",
    selector: ".status-bar-item.plugin-sync",
  },
];

const DEFAULTS = Object.fromEntries(ITEMS.map((i) => [i.key, true]));
const bodyClass = (key) => "interface-tweaks-" + key;

module.exports = class InterfaceTweaks extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    this.styleEl = document.createElement("style");
    this.styleEl.id = "interface-tweaks-css";
    document.head.appendChild(this.styleEl);
    this.styleEl.textContent = ITEMS.map(
      (i) => `body.${bodyClass(i.key)} ${i.selector} { display: none !important; }`
    ).join("\n");
    this.apply();
    this.addSettingTab(new InterfaceTweaksTab(this.app, this));
  }

  apply() {
    for (const i of ITEMS) document.body.classList.toggle(bodyClass(i.key), !!this.settings[i.key]);
  }

  async save() {
    await this.saveData(this.settings);
    this.apply();
  }

  onunload() {
    for (const i of ITEMS) document.body.classList.remove(bodyClass(i.key));
    if (this.styleEl) this.styleEl.remove();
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
    for (const i of ITEMS) {
      new Setting(containerEl)
        .setName(i.name)
        .setDesc(i.desc)
        .addToggle((t) =>
          t.setValue(this.plugin.settings[i.key]).onChange(async (v) => {
            this.plugin.settings[i.key] = v;
            await this.plugin.save();
          })
        );
    }
  }
}
