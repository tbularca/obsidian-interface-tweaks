/* Interface Tweaks (2026-11-07): our own Obsidian tweaks in one plugin,
   each with a toggle in Settings > Interface Tweaks, one tab per category.
   Merged from the reading-view-tweaks plugin (2026-11-06), the CSS snippets
   side-figures, compact-math and text-width (2026-11-04..07) and the hide
   toggles.

   How a toggle works: every tweak that has CSS owns a <style> element, present
   in the page only while its toggle is on. Some tweaks also run code
   (sideFiguresFullRender, mocLeftAlign, doneMarks, exerciseChecks,
   exerciseCounts, pdfViewportMarker, noteMinimap, paragraphNumbers, wordCountDetails, keepEditingToolbar). Turning a toggle off undoes its tweak at once; disabling
   the plugin undoes all. Tweaks with numbers (widths, margins) have sliders, shown under their toggle only while it is on; the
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

   Font size button (2026-11-11): a status bar button that opens a slider
   and up/down arrows for Obsidian's own font size; details above class
   FontSizeButton.

   Zoom button (2026-11-13): a status bar button, shown while the active tab
   is a note or another file (PDF, image, docx, epub...; not a canvas), that
   opens up/down arrows and a zoom slider for that tab; details above class
   ZoomButton.

   Git menu (2026-12-01): a click on the Git plugin's branch name in the
   status bar opens a menu of its main commands; details above class GitMenu.

   Viewport marker in PDF thumbnails (2026-12-01): in the thumbnail sidebar
   of every PDF tab, a frame or a bar over each visible page's thumbnail
   shows the part of it the main view shows; details above class
   PdfViewportMarkers.

   Minimap for notes (2026-12-01): a strip on the left or right edge (Side setting) of every note
   tab, drawn from the note's text, with a frame over the part the tab
   shows; a click or a drag on it scrolls the note, and a button in the tab
   header shows or hides it; details above class NoteMinimaps.

   Paragraph numbers (2026-12-01): a small faint number left of every
   paragraph in Reading view and Live Preview, outside the text column, so spacing and
   margins stay as they are. Off in every note until the button in the tab
   header turns it on for that note; details above class ParagraphNumbers.

   Requirements (2026-12-01): a tweak that needs a plugin or a file lists it
   in `requires`; the settings tab marks each with a check or an x and
   grays the tweak out while one is missing (above GROUPS and
   InterfaceTweaksTab.markRequirements).

   MOC notes left-aligned: notes tagged moc get the class moc-note on their
   view. Frontmatter tags give no CSS class on their own; the tag is read from
   the frontmatter in the metadata cache (tags: a list or a single string).

   Done marks (2026-11-22): a note with `done: true` in its frontmatter
   gets a green check left of its name in the file explorer. The mark is set
   or cleared from the explorer's right-click menu, or by the command "Toggle
   done" on the active note (fileManager.processFrontMatter; clearing
   deletes the key). The explorer can drop a row and build it again (onRender,
   Obsidian 1.15.1 app.js), so a class added to a row would not last. Instead,
   one <style> selects the rows by data-path, which Obsidian sets to the file
   path on every row (selfEl.setAttr("data-path", ...)). The path list is
   rebuilt from the metadata cache when a frontmatter changes or a file is
   renamed or deleted.

   Exercise checks (2026-11-22): in a note inside a folder named exercitii/
   or exercises/, every exercise starting with a **N.** line gets a circle
   before its number in Reading view; a click turns it into a green check and
   dims the whole exercise. The checked numbers are stored in the note's
   frontmatter, `done_ex: [1, 3]`, so the note's text never changes. When
   every exercise of the note is checked, the note also gets `done: true`
   (the Done marks check in the file explorer); unchecking one removes it.
   An exercise runs from its **N.** line to the next one, a heading or a ---
   rule, outside code blocks. A Markdown post-processor marks each rendered
   section with the exercise it belongs to, read from the note text and the
   section's lines (context.getSectionInfo). Changing the frontmatter does
   not render the body again, so the marks are updated in place when the
   metadata cache reports the change. Writes keep `moc` the last frontmatter
   key, as the vault rule mocs.md requires.

   Exercise counts (2026-11-22): every exercise note that is not done shows
   "[checked/total] " before its name in the file explorer, through the same
   <style> as the done marks; once it is done, the count gives way to the
   green check. The plugin reads each exercise note once at start and again
   when the metadata cache reports a change (an edit can add or remove
   exercises), keeping its exercise numbers in memory, so redrawing the marks
   reads no file. A done_ex number the note no longer has is not counted.

   Ticket board (2026-11-27): .verificare/tickets.py rewrites
   sire/tickets/ticket-queue.md, a board for the Kanban plugin, after every ticket
   change. A ribbon button (and the command "Open the ticket board") brings
   an open board to the front or opens it in a new tab. The lock gives the
   board's Kanban view a class: CSS hides the edit controls and adds a
   banner, and capture-phase listeners stop the events that would start a
   drag, an edit or a menu before the Kanban plugin sees them. Clicks pass,
   so links on the cards open; search and lane collapse keep working. Any
   Kanban board is also kept left-aligned and unhyphenated: its cards are
   too narrow for either.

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
   after the first letter (acronyms), MOC notes when mocLeftAlign is on.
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
   GROUPS table.

   There is no node on this machine. `gjs main.js` parses the whole file
   before running it: a SyntaxError means broken code, while
   "ReferenceError: require is not defined" means the syntax is fine.
   The pure functions have gjs tests in the repository,
   interface-tweaks/tests/ (not tracked there):
   tests/run_tests.sh [main.js] runs them, on this copy before an export.
   Every commit the owner asks for raises the version in manifest.json, in
   "version" and at the end of "description", and starts its message with
   it (2026-12-02): the minor number when the commit adds or changes
   a feature (2.9.0 -> 2.10.0), only the patch number when it holds fixes
   alone (2.10.0 -> 2.10.1). */
const { Plugin, PluginSettingTab, Setting, MarkdownView, TFile, Notice, debounce, setIcon, Modal, SearchComponent, setTooltip, editorInfoField } = require("obsidian");
// CodeMirror 6, the editor's own copy: Obsidian 1.15.1 resolves these names for plugins (app.js module map)
const { ViewPlugin, Decoration, EditorView } = require("@codemirror/view");
const { StateEffect, RangeSetBuilder } = require("@codemirror/state");
/* The editor's folded ranges (folded headings and lists), for the minimap.
   Obsidian 1.15.1 maps @codemirror/language for plugins and it exports
   foldedRanges (app.js module map). Read in a try: if an update drops it,
   the minimap shows folded lines and nothing else breaks. */
const foldedRanges = (() => {
  try {
    return require("@codemirror/language").foldedRanges ?? null;
  } catch (error) {
    return null;
  }
})();

const KEEP_ALL = 1e7; // px: larger than any note, so nothing is detached
const SIDE_FIGURE = /\|(left|right)\]\]/; // the end of ![[fig|left]] or ![[fig|right]] in a note's text
// CSS builder of a hide toggle: the rule that hides whatever the selector matches
const hide = (selector) => () => `${selector} { display: none !important; }`;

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

/* MOC notes (tag moc) stay left-aligned (2026-11-07): their lines are short
   link entries, and justifying them only stretches the gaps. They are not
   hyphenated either (in code, hyphenateEl). */
const CSS_MOC_LEFT = () => `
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
const CSS_WIDER_TEXT = (settings) => `
body {
  --file-line-width: ${settings.textWidth}px;
}

body .workspace-leaf .markdown-preview-view,
body .workspace-leaf .markdown-source-view.mod-cm6 .cm-scroller {
  --file-margins: var(--size-4-8) ${settings.sideMargin}px;
}
`;

/* Subtle callouts (both views): worked examples and (!) remarks in a pale
   gray instead of Obsidian's purple and cyan. The slider is in percent and
   the CSS alpha goes from 0 to 1, hence the division by 100. */
const CSS_SUBTLE_CALLOUTS = (settings) => `
.callout[data-callout="example"],
.callout[data-callout="important"] {
  --callout-color: 150, 155, 162;
  background-color: rgba(150, 155, 162, ${settings.calloutBg / 100});
}
`;

/* Paragraph numbers (2026-12-01): the number class ParagraphNumbers writes
   into data-para of each paragraph, drawn by ::before only in a note whose
   view has PARA_ON_CLASS. In Reading view the attribute sits on the <p>, in
   Live Preview on the paragraph's first .cm-line (source mode gets none).
   position: absolute takes the number out of the
   flow, so the text, its spacing and its margins do not move; right: 100%
   puts it just left of the paragraph's box, plus the gap. position:
   relative on the paragraph only anchors the number (no offsets, so it
   moves nothing). The line height is scaled by the font-size ratio so the
   smaller digits sit on the paragraph's first line. */
const PARA_FONT_SCALE = 0.75; // number size relative to the paragraph text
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
  font-size: ${PARA_FONT_SCALE}em;
  line-height: calc(var(--line-height-normal) * 1em / ${PARA_FONT_SCALE});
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

/* Font size button (2026-11-11): the look of the status bar button and of
   the panel it opens (class FontSizeButton, end of file). Theme variables,
   so it follows light and dark mode. Present only while the toggle is on. */
const CSS_FONT_SIZE_PANEL = () => `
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
`;

/* Git menu (2026-12-01): the panel has the font size panel's look under its
   own class names (class GitMenu, end of file), its actions one per line. */
/* Character count on hover (2026-12-01): the word count core plugin
   fills its status bar item with two segments, words then characters
   (1.15.1 app.js: wordEl, then charEl, both span.status-bar-item-segment),
   so the second one is the character count. */
const CSS_WORD_COUNT_DETAILS = () => `
.status-bar-item.plugin-word-count .status-bar-item-segment:nth-child(2) {
  display: none;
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

/* Viewport marker in PDF thumbnails (2026-12-01): the look of the marker
   class PdfViewportMarkers (end of file) puts in a thumbnail. Its position
   and size come from the code, in % of the thumbnail. A thumbnail is
   position: relative with a content-box border (Obsidian 1.15.1 app.css),
   so the % map onto the page image. pointer-events: none lets clicks reach
   the thumbnail link under it. color-mix() keeps the fill a tint of the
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

const CSS_PDF_VIEWPORT_MARKER = (settings) => {
  const look = viewportMarkerLook(settings.pdfViewportMarkerStrength);
  const { opacity, bar } = look;
  return `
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
  background-color: var(--interactive-accent);
}
`;
};

/* Minimap for notes (2026-12-01): the look of the strip class NoteMinimaps
   (end of file) puts on the left or right of a note tab (the Side setting,
   2026-12-01). Its top and height come from the code (those of the
   tab's content); the width is the slider's, and the same width is kept
   free on that side of the content. The frame has the
   PDF marker's look at this tweak's own strength; pointer-events: none
   lets the strip under it take the clicks and drags. */
const CSS_NOTE_MINIMAP = (settings) => {
  const look = viewportMarkerLook(settings.minimapMarkerStrength);
  const right = settings.minimapSide === "right";
  return `
.interface-tweaks-minimap {
  position: absolute;
  ${right ? "right" : "left"}: 0;
  width: ${settings.minimapWidth}px;
  overflow: hidden;
  border-inline-${right ? "start" : "end"}: 1px solid var(--background-modifier-border);
  background-color: var(--background-primary);
  user-select: none;
  touch-action: none;
}

/* Taller than the strip by MINIMAP_PAINT_MARGIN_PX above and below, and
   moved by transform while scrolling: painted again only after it moved a
   margin's worth (NoteMinimaps.draw) */
.interface-tweaks-minimap canvas {
  display: block;
  position: absolute;
  left: 0;
  top: -${MINIMAP_PAINT_MARGIN_PX}px;
  width: 100%;
  height: calc(100% + ${2 * MINIMAP_PAINT_MARGIN_PX}px);
  will-change: transform;
}

.interface-tweaks-minimap-frame {
  position: absolute;
  top: 0; /* moved by transform: translateY (NoteMinimaps.draw) */
  left: 0;
  right: 0;
  will-change: transform; /* its own layer, so a move repaints nothing else */
  /* 2026-12-02: the frame moved in steps on a fast scroll while the
     note scrolled smoothly. The note scrolls off the main thread; the
     frame's position is set on it (draw), late and unevenly while
     CodeMirror draws new lines there. A transition of transform on an
     element with its own layer can be run off the main thread (MDN, "CSS
     and JavaScript animation performance"), so it carries the frame on
     between two updates. Linear: the glide already eases (glideStep). */
  transition: transform ${MINIMAP_FRAME_TRANSITION_MS}ms linear;
  box-sizing: border-box;
  pointer-events: none;
  opacity: ${look.opacity};
  ${viewportFrameRules(look)}
}

.interface-tweaks-minimap {
  cursor: pointer;
}

.interface-tweaks-minimap.interface-tweaks-minimap-over-frame {
  cursor: grab;
}

.interface-tweaks-minimap.interface-tweaks-minimap-dragging {
  cursor: grabbing;
}

/* While dragging, the frame stays exactly under the pointer */
.interface-tweaks-minimap-dragging .interface-tweaks-minimap-frame {
  transition: none;
}

/* A note just opened in the tab (NoteMinimaps.openingStep): the frame
   stays hidden until the scroll Obsidian restores is in place (visibility
   keeps its box, so nothing shifts), and snaps there instead of sliding
   from the last note's place. The lines show at once: 2026-12-02,
   with everything hidden a big note's strip came after its text, since
   Reading view ends a render only once the whole note is done. */
.interface-tweaks-minimap-opening .interface-tweaks-minimap-frame {
  visibility: hidden;
  transition: none;
}

.interface-tweaks-minimap-cursor {
  position: absolute;
  left: 0;
  right: 0;
  min-height: 2px;
  pointer-events: none;
  background-color: var(--text-accent);
  opacity: 0.35;
}

.interface-tweaks-minimap-label {
  display: none;
  position: absolute;
  ${right ? "right" : "left"}: calc(${settings.minimapWidth}px + var(--size-4-2));
  transform: translateY(-50%);
  max-width: 40%;
  padding: var(--size-4-1) var(--size-4-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--font-ui-smaller);
  color: var(--text-normal);
  background-color: var(--background-secondary);
  border: 1px solid var(--background-modifier-border);
  border-radius: var(--radius-s);
  box-shadow: var(--shadow-s);
  pointer-events: none;
  z-index: var(--layer-tooltip);
}

.interface-tweaks-minimap-label.interface-tweaks-minimap-label-shown {
  display: block;
}
`;
};

// A path as a CSS string value: a backslash or a double quote would end it early
const cssString = (text) => '"' + text.replace(/[\\"]/g, "\\$&") + '"';

/* Done marks (2026-11-22): a green check before the name of every done
   note in the file explorer, selected by its row's data-path (see the
   header). Empty text when no note is done. */
const CSS_DONE_MARKS = (paths) => {
  if (paths.length === 0) return "";
  const selectors = paths.map(
    (path) => `.nav-file-title[data-path=${cssString(path)}] .nav-file-title-content::before`
  );
  return `
${selectors.join(",\n")} {
  content: "✓";
  color: var(--color-green);
  font-weight: 600;
  margin-inline-end: 0.35em;
}
`;
};

/* Exercise counts (2026-11-22): "[checked/total] " before the name of every
   exercise note that is not done, selected by data-path like the done marks.
   One rule per note, because each has its own text. white-space: pre keeps
   the space after the bracket, which would otherwise collapse. */
const CSS_EXERCISE_COUNTS = (counts) =>
  counts
    .map(
      ({ path, label }) => `
.nav-file-title[data-path=${cssString(path)}] .nav-file-title-content::before {
  content: "${label} ";
  white-space: pre;
  color: var(--text-muted);
}
`
    )
    .join("");

/* Exercise checks (2026-11-22): the circle before an exercise number, green
   with a check once done, and the dimmed done exercise (see the header). */
const CSS_EXERCISE_CHECKS = () => `
.interface-tweaks-ex-check {
  display: inline-block;
  box-sizing: border-box;
  width: 1.1em;
  height: 1.1em;
  margin-inline-end: 0.4em;
  border: 1.5px solid var(--text-faint);
  border-radius: 50%;
  vertical-align: -0.15em;
  font-size: 0.95em;
  line-height: 0.95em;
  text-align: center;
  cursor: pointer;
}

.interface-tweaks-ex-check:hover {
  border-color: var(--color-green);
}

.interface-tweaks-ex-done .interface-tweaks-ex-check {
  border-color: var(--color-green);
  color: var(--color-green);
}

.interface-tweaks-ex-done .interface-tweaks-ex-check::before {
  content: "✓";
}

.interface-tweaks-ex-done {
  opacity: 0.45;
  transition: opacity 0.2s;
}
`;

/* Every tweak, grouped as in the settings tab. The settings tab, the defaults
   and the <style> elements are all built from this table, so a new tweak is
   one new item here (plus its CSS builder or its code).

   An item:
   - key: its name in the settings (data.json);
   - name, desc: the texts of its row in the settings tab;
   - type: "dropdown" for a choice from `options` (value: label); without a
     type the item is an on/off toggle;
   - default: the dropdown's starting option; for a toggle, `false` starts it
     off (a toggle without `default` starts on);
   - css: a function (settings) => CSS text, in the page while the item is on;
   - sliders, texts: numbers and text fields shown under the toggle while it
     is on, each with its own key, name and default (a slider also unit, min,
     max, step; a text field also desc). */
/* Read-only ticket board: hide the Kanban plugin's edit controls (card menu,
   add-a-card, lane menu, drag grip; class names from obsidian-kanban 2.0.51
   main.js, prefix kanban-plugin__) and say where tickets are changed. Only
   the board carries BOARD_LOCK_CLASS, so other Kanban boards keep them. */
const CSS_BOARD_LOCK = () => `
.${BOARD_LOCK_CLASS} .kanban-plugin__item-postfix-button-wrapper,
.${BOARD_LOCK_CLASS} .kanban-plugin__item-button-wrapper,
.${BOARD_LOCK_CLASS} .kanban-plugin__new-item-button,
.${BOARD_LOCK_CLASS} .kanban-plugin__lane-settings-button-wrapper,
.${BOARD_LOCK_CLASS} .kanban-plugin__lane-grip {
  display: none !important;
}
.${BOARD_LOCK_CLASS} .kanban-plugin__item {
  cursor: default !important;
}
/* The ticket board has only two lanes: they share the full width instead of
   the plugin's fixed --lane-width inside a fit-content row (styles.css) */
.${BOARD_LOCK_CLASS} .kanban-plugin__board > div {
  width: 100% !important;
}
/* After the lanes sits an empty drop target for a new lane, with
   flex-grow: 1; it took a third of the width, and nothing is dropped here */
.${BOARD_LOCK_CLASS} .kanban-plugin__lane-placeholder {
  display: none !important;
}
.${BOARD_LOCK_CLASS} .kanban-plugin__lane-wrapper:not(.collapse-horizontal) {
  flex: 1 1 0 !important;
  width: auto !important;
  min-width: 0;
}
/* The banner adds a line above a board that is 100% high, so the view
   overflowed and showed a scroll bar. As a column, the board takes only the
   height left under the banner; each lane still scrolls its own cards. */
.${BOARD_LOCK_CLASS} .view-content {
  display: flex;
  flex-direction: column;
  overflow: hidden !important;
}
.${BOARD_LOCK_CLASS} .view-content > * {
  flex: 1 1 auto;
  min-height: 0;
}
.${BOARD_LOCK_CLASS} .view-content::before {
  content: "Read-only view, rewritten by .verificare/tickets.py. Change tickets in the terminal.";
  display: block;
  padding: 4px 12px;
  font-size: var(--font-ui-smaller);
  color: var(--text-muted);
}
`;

/* Compact Kanban lane headers (2026-11-27): the lane title is rendered as
   Markdown, so its text sits in a <p> with a paragraph's margins above and
   below, which made the header several lines tall. Class names from
   obsidian-kanban 2.0.51 (main.js, styles.css: header padding 8px). */
const CSS_KANBAN_COMPACT_HEADER = () => `
.kanban-plugin__lane-header-wrapper {
  padding-block: 8px !important;
}
.kanban-plugin__lane-title :is(p, .markdown-preview-view, .markdown-rendered) {
  margin: 0 !important;
  padding: 0 !important;
}
`;

/* Requirements (2026-12-01): a tweak that needs something outside
   this plugin lists it in `requires`. The settings tab ends the tweak's
   title with them in brackets, each followed by a green check when present
   or a red x when not (InterfaceTweaksTab.markRequirements). A missing one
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

/* A core plugin, on. id = its key in .obsidian/core-plugins.json.
   app.internalPlugins.getEnabledPluginById returns the plugin only while it
   is on (internal, Obsidian 1.15.1 app.js). */
const corePlugin = (id, name) => ({
  id,
  text: `the core ${name} plugin`,
  isMet: (app) => !!app.internalPlugins.getEnabledPluginById(id),
});

// A file in the vault, path from the vault root
const vaultFile = (path) => ({
  text: path,
  isMet: (app) => app.vault.getAbstractFileByPath(path) instanceof TFile,
});

const BOARD_PATH = "sire/tickets/ticket-queue.md"; // written by .verificare/tickets.py (its BOARD_FILE)

const KANBAN_PLUGIN = communityPlugin("obsidian-kanban", "Kanban");
const EDITING_TOOLBAR_PLUGIN = communityPlugin("editing-toolbar", "Editing Toolbar");
const GIT_PLUGIN = communityPlugin("obsidian-git", "Git");
const DOCX_PART = { ...communityPlugin("docxer", "Docxer"), part: "docx" };
const EPUB_PART = { ...communityPlugin("obsidian-epub-plugin", "ePub Reader"), part: "epub" };
const BACKLINKS_CORE = corePlugin("backlink", "Backlinks");
const PROPERTIES_CORE = corePlugin("properties", "Properties");
const OUTGOING_LINKS_CORE = corePlugin("outgoing-link", "Outgoing links");
const SYNC_CORE = corePlugin("sync", "Sync");
const WORD_COUNT_CORE = corePlugin("word-count", "Word count");
const TICKET_BOARD_FILE = vaultFile(BOARD_PATH);

const MET_MARK = "✓"; // check mark
const MISSING_MARK = "✗"; // ballot x

const GROUPS = [
  {
    name: "Text",
    items: [
      {
        key: "widerText",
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
        short: "Ragged right or justified paragraphs and list items.",
        desc: [
          "Aligns paragraphs and list items: ragged right or justified.",
          "",
          "With Justified, the blocks beside a side figure stay ragged right.",
        ],
        options: { ragged: "Ragged right", justified: "Justified" },
        default: "justified",
        css: CSS_ALIGN,
      },
      {
        key: "compactProse",
        name: "Compact prose spacing",
        short: "Less space between plain paragraphs.",
        desc: [
          "Less space between plain paragraphs.",
          "",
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
        desc: [
          "Less space around paragraphs with inline math and around $$ formulas.",
        ],
        css: CSS_COMPACT_MATH,
        sliders: [
          { key: "mathParaMargin", name: "Margin of paragraphs with inline math", unit: "rem", min: 0, max: 1, step: 0.05, default: 0.3 },
          { key: "mathBlockPad", name: "Padding of $$ formulas", unit: "em", min: 0, max: 1, step: 0.05, default: 0.35 },
        ],
      },
      {
        key: "hyphenation",
        name: "Hyphenation",
        short: "Long words split at line ends, in Romanian or English by folder.",
        desc: [
          "Splits long words at line ends with TeX patterns, with either alignment.",
          "",
          "Language:",
          "Notes in a Romanian folder get the Romanian patterns, notes in an English folder the English ones.",
          "A folder listed inside another listed folder wins over it.",
          "Notes in neither list follow the language chosen below.",
        ],
        sliders: [
          { key: "hyphMinWord", name: "Shortest word to hyphenate", unit: "letters", min: 4, max: 12, step: 1, default: 6 },
        ],
        // 2026-12-01: a list per language plus a choice for the rest; "ro" keeps the old behaviour
        dropdowns: [
          {
            key: "otherNotesLanguage",
            name: "Language of other notes (outside both lists)",
            options: { ro: "Romanian", en: "English", none: "No hyphenation" },
            default: "ro",
          },
        ],
        texts: [
          {
            key: "romanianFolders",
            name: "Romanian folders",
            short: "Folders hyphenated in Romanian.",
            desc: [
              "Vault folders whose notes are hyphenated with the Romanian patterns.",
              "",
              "Comma-separated.",
            ],
            default: "Y1H1_analiza, Y1H1_algad, Y1H1_pclp, Y1H1_eia, Y1H1_infoap, Y1H1_engleza, Y1H1_gac, matematica_baza, materii",
          },
          {
            key: "englishFolders",
            name: "English folders",
            short: "Folders hyphenated in English.",
            desc: [
              "Vault folders whose notes are hyphenated with the English patterns.",
              "",
              "Comma-separated. A folder listed inside another listed folder wins over it.",
            ],
            default: "ccna, c_cpp, misc, development, psychology, security, networking, projects, network_designs",
          },
        ],
      },
      {
        key: "subtleCallouts",
        name: "Subtle callouts",
        desc: [
          "Callouts of type example and important in pale gray instead of purple and cyan.",
        ],
        css: CSS_SUBTLE_CALLOUTS,
        sliders: [
          { key: "calloutBg", name: "Background strength", unit: "%", min: 0, max: 20, step: 1, default: 6 },
        ],
      },
    ],
  },
  {
    name: "Note tools",
    items: [
      {
        key: "noteMinimap",
        name: "Minimap for notes",
        short: "A map of the note beside it, with a frame over the part in view.",
        desc: [
          "A strip beside every note, drawn from its text, with a frame over the part in view.",
          "",
          "How to use:",
          "Click or drag the strip, or scroll the wheel on it, to move through the note.",
          "Hovering names the heading there.",
          "The list button in the tab header, or the command Toggle minimap, shows or hides it for that note, remembered after a restart.",
          "",
          "Settings:",
          "The Reading view tracking slider trades exactness for less work while scrolling in Reading view.",
        ],
        css: CSS_NOTE_MINIMAP,
        dropdowns: [
          {
            key: "minimapSide",
            name: "Side",
            options: { left: "Left", right: "Right" },
            default: "left",
            desc: [
              "The edge of the note the strip sits on.",
              "The text keeps that much space free on that side, so nothing is hidden under the strip.",
            ],
          },
        ],
        sliders: [
          {
            key: "minimapWidth",
            name: "Strip width",
            unit: "px",
            min: 60,
            max: 160,
            step: 5,
            default: 90,
            desc: ["How wide the strip is.", "The same width is kept free beside the text."],
          },
          // 100% = the first look (plain text at 0.45 alpha); 30% by default, subtler (2026-12-01)
          {
            key: "minimapTextOpacity",
            name: "Minimap text opacity",
            unit: "%",
            min: 10,
            max: 100,
            step: 5,
            default: 30,
            desc: [
              "How strongly the note's lines are drawn on the strip.",
              "It scales every line kind alike: text, headings, code, quotes and the frontmatter.",
            ],
          },
          {
            key: "minimapMarkerStrength",
            name: "Marker strength",
            unit: "%",
            min: 50,
            max: 150,
            step: 5,
            default: 90,
            desc: [
              "How strongly the frame over the part in view is drawn.",
              "It has the look of the PDF viewport marker, at this strength.",
            ],
          },
          // How often Reading view's exact top line is read while scrolling (NoteMinimaps.readingViewport; 2026-12-02)
          {
            key: "minimapTrackingLightness",
            name: "Reading view tracking: exact (0%) to light (100%)",
            unit: "%",
            min: 0,
            max: 100,
            step: 10,
            default: 30,
            desc: [
              "Reading view only: how often the minimap asks Obsidian exactly which line is at the top while you scroll. Each exact read costs real work.",
              "",
              "0% (exact):",
              "An exact read on every frame. The frame is always exactly right.",
              "",
              "100% (light):",
              "An exact read at most every 150 ms. In between, the frame moves by how far you scrolled, at the speed of the last two exact reads.",
              "",
              "When you stop scrolling, one more exact read puts the frame in place.",
              "Editing mode is not affected: there the top line is cheap to find.",
            ],
          },
        ],
      },
      {
        key: "paragraphNumbers",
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
          { key: "paraNumberGap", name: "Gap between number and text", unit: "em", min: 0.2, max: 2, step: 0.1, default: 0.6 },
          { key: "paraNumberOpacity", name: "Number opacity", unit: "%", min: 20, max: 100, step: 5, default: 60 },
        ],
      },
      {
        key: "keepEditingToolbar",
        name: "Keep the Editing Toolbar when the window loses focus",
        short: "The Editing Toolbar's top bar stays when Obsidian loses focus.",
        desc: [
          "The Editing Toolbar plugin hides its top bar while Obsidian is not the focused window.",
          "This keeps it shown.",
        ],
        requires: [EDITING_TOOLBAR_PLUGIN],
      },
    ],
  },
  {
    name: "Sidebars",
    items: [
      {
        key: "hideHelp",
        name: "Hide help button",
        desc: [
          "Hides the question mark next to the settings gear, bottom left.",
        ],
        css: hide(".workspace-drawer-vault-actions > .clickable-icon:first-child"),
      },
      {
        key: "ribbonSettingsButton",
        name: "Settings button in the ribbon",
        desc: [
          "A sliders icon in the left ribbon that opens these settings.",
        ],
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
    ],
  },
  {
    name: "Status bar",
    items: [
      {
        key: "hideBacklinks",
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
        key: "fontSizeButton",
        name: "Font size button",
        short: "A status bar button that changes the font size.",
        desc: [
          "A status bar button with the font size.",
          "",
          "How to use:",
          "Click it for up/down arrows and a slider.",
          "Click it again, or anywhere else, to close them.",
        ],
        css: CSS_FONT_SIZE_PANEL,
      },
      {
        key: "zoomButton",
        name: "Zoom button",
        short: "A status bar button that zooms the current tab.",
        desc: [
          "A status bar button that zooms the current tab.",
          "Shown for a note, PDF, image, docx or other file, not for a canvas.",
          "",
          "How to use:",
          "Click it for up/down arrows and a zoom slider for the whole tab; outside notes, also a Fit button.",
          "Outside notes, Ctrl + wheel zooms 5% per notch.",
        ],
        requires: [DOCX_PART, EPUB_PART],
        css: CSS_ZOOM_PANEL,
      },
      {
        key: "wordCountDetails",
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
      },
      {
        key: "gitMenu",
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
    items: [
      {
        key: "pdfViewportMarker",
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
      },
    ],
  },
  {
    name: "Figures and MOCs",
    vault: true,
    items: [
      {
        key: "sideFigures",
        name: "Side figures",
        desc: [
          "![[fig|left]] and ![[fig|right]] float the figure beside the text.",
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
        desc: [
          "Notes with side figures stay rendered in full, so scrolling does not jump.",
          "",
          "Needs notes with side figures.",
        ],
      },
      {
        key: "mocLeftAlign",
        name: "Left-align MOC notes",
        desc: [
          "Notes tagged moc stay left-aligned and unhyphenated.",
          "",
          "Tag the MOC notes with moc in their frontmatter tags.",
        ],
        css: CSS_MOC_LEFT,
      },
      {
        // CSS only: the folders stay on disk, so image embeds and links keep working (2026-12-01).
        // data-path is the folder's vault path: "img" at the root, "<parent>/img" anywhere below.
        key: "hideImgFolders",
        name: "Hide img folders",
        short: "Every img folder hidden from the file explorer.",
        desc: [
          "Hides every folder named img, at any depth, from the file explorer.",
          "The images inside still show in notes.",
          "",
          "Keep the images in folders named img; other folder names stay visible.",
        ],
        css: hide(
          '.nav-folder:has(> .nav-folder-title[data-path="img"]), .nav-folder:has(> .nav-folder-title[data-path$="/img"])'
        ),
      },
    ],
  },
  {
    name: "Progress",
    vault: true,
    items: [
      {
        key: "doneMarks",
        name: "Done marks",
        short: "A green check before done notes in the file explorer.",
        desc: [
          "A green check before notes with done: true in the file explorer.",
          "",
          "How to use:",
          "Set it from the right-click menu or the command Toggle done.",
        ],
      },
      {
        key: "exerciseChecks",
        name: "Exercise checks",
        short: "A check to click before each exercise in exercise notes.",
        desc: [
          "In exercise notes, in Reading view: a circle before each **N.** exercise.",
          "Click it to check and dim the exercise. All checked marks the note done.",
          "",
          "Put the exercise notes in a folder named exercitii or exercises (at any depth).",
          "Start each exercise with a **N.** line, N its number.",
          "The checks are saved as done_ex in the note's frontmatter.",
        ],
        css: CSS_EXERCISE_CHECKS,
      },
      {
        key: "exerciseCounts",
        name: "Exercise counts",
        short: "[checked/total] before each exercise note in the file explorer.",
        desc: [
          "In the file explorer, [checked/total] before each exercise note.",
          "Once all are checked, the count gives way to the done check.",
          "",
          "Needs the exercise notes described under Exercise checks.",
        ],
      },
    ],
  },
  {
    name: "Tickets",
    vault: true,
    items: [
      {
        key: "ticketBoardButton",
        name: "Ticket board button",
        short: "A ribbon button that opens the ticket board.",
        desc: [
          "A board icon in the left ribbon that opens the ticket queue's Kanban board (sire/tickets/ticket-queue.md).",
          "",
          "Needs the Kanban plugin and a board at sire/tickets/ticket-queue.md; the path is fixed in the plugin (BOARD_PATH).",
        ],
        requires: [KANBAN_PLUGIN, TICKET_BOARD_FILE],
      },
      {
        key: "ticketBoardLock",
        name: "Read-only ticket board",
        short: "No edits on the ticket board, which tickets.py rewrites.",
        desc: [
          "Blocks dragging and editing the cards of the ticket board, and hides the edit buttons.",
          "Its two lanes also share the full width.",
          "",
          "Why:",
          "tickets.py rewrites the board after every change, so a change made here would be lost. Tickets change only in the terminal.",
          "",
          "Needs the same board file; meant for a board a script rewrites.",
        ],
        requires: [KANBAN_PLUGIN, TICKET_BOARD_FILE],
        css: CSS_BOARD_LOCK,
      },
      {
        key: "kanbanCompactHeader",
        name: "Compact Kanban lane headers",
        short: "Kanban lane titles on one line.",
        desc: [
          "The lane titles (Open, Blocked) take one line instead of several, on every Kanban board.",
          "",
          "Works on any Kanban board; only the Kanban plugin is needed.",
        ],
        requires: [KANBAN_PLUGIN],
        css: CSS_KANBAN_COMPACT_HEADER,
      },
    ],
  },
];

const ITEMS = GROUPS.flatMap((group) => group.items);

// The sliders, text fields and dropdowns shown under an item's toggle
const subSettings = (item) => [...(item.sliders || []), ...(item.texts || []), ...(item.dropdowns || [])];

/* Default value of every settings key: a dropdown starts on its `default`
   option, a toggle is on unless its item says `default: false`, a slider,
   a text field or a dropdown under a toggle has its own `default`. */
const DEFAULTS = Object.fromEntries([
  ...ITEMS.map((item) => [item.key, item.type === "dropdown" ? item.default : item.default !== false]),
  ...ITEMS.flatMap((item) => subSettings(item).map((sub) => [sub.key, sub.default])),
]);

// Folder-list settings and the language each one sets, in tie-break order (Romanian first)
const HYPH_FOLDER_LISTS = [
  ["romanianFolders", "ro"],
  ["englishFolders", "en"],
];

// A comma-separated folders setting as clean folder paths, without empty entries or edge slashes
const folderList = (text) =>
  String(text || "")
    .split(",")
    .map((folder) => folder.trim().replace(/^\/+|\/+$/g, ""))
    .filter(Boolean);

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
const BOARD_VIEW_TYPE = "kanban"; // the Kanban plugin's view type (main.js getViewType)
const BOARD_ICON = "square-kanban"; // a Lucide icon Obsidian 1.15.1 ships (the Kanban plugin's own lucide-trello is not in it)
const BOARD_LOCK_CLASS = "interface-tweaks-locked-board"; // on the board view while locked
/* Events that start a drag, an edit or a menu on a Kanban board. They are
   stopped in the capture phase, before the plugin's own handlers see them;
   click is left alone, so links on the cards still open. */
const BOARD_BLOCKED_EVENTS = ["pointerdown", "mousedown", "touchstart", "dragstart", "drop", "dblclick", "contextmenu", "keydown", "paste"];
// Controls that only change the view, never the file: they keep working
const BOARD_ALLOWED = ".kanban-plugin__search-wrapper, .kanban-plugin__lane-collapse";
const RERENDER_DELAY_MS = 400; // wait for a slider drag to settle before re-rendering
const MOC_TAG = "moc";
const MOC_CLASS = "moc-note"; // the class CSS_MOC_LEFT selects
const DONE_KEY = "done"; // the frontmatter property that marks a note as done
const EXPLORER_DELAY_MS = 200; // a rename or a batch of edits fires many events: rebuild once
const MOC_KEY = "moc"; // mocs.md: this frontmatter key stays last

const EX_KEY = "done_ex"; // frontmatter list of the checked exercise numbers
const EX_FOLDERS = ["exercitii", "exercises"]; // exercise checks only in notes inside these
const EX_START = /^\*\*(\d+)\.\*\*/; // the line that starts exercise N
const EX_END = /^(#{1,6}\s|-{3,}\s*$)/; // a heading or a --- rule ends the exercise above it
const CODE_FENCE = /^\s*(```|~~~)/; // inside a code block, # and --- are code, not structure
const EX_ATTR = "data-interface-tweaks-ex"; // on a rendered section: the exercise it belongs to
const EX_CHECK_CLASS = "interface-tweaks-ex-check";
const EX_DONE_CLASS = "interface-tweaks-ex-done";

/* Settings saved by 2.1.0 had a justifiedText toggle; 2.2.0 has the textAlign
   dropdown. Carry the old choice over, then drop the old key. */
function migrateOldSettings(data) {
  if ("justifiedText" in data && !("textAlign" in data)) {
    data.textAlign = data.justifiedText ? "justified" : "ragged";
  }
  delete data.justifiedText;
  // 2.3.0 briefly opened every file at a saved zoom; dropped the same day (2026-11-13)
  delete data.zoomValue;
  // The minimap's Reading view slider was saved as minimapReadingLightness before 2.10.0
  if ("minimapReadingLightness" in data && !("minimapTrackingLightness" in data)) {
    data.minimapTrackingLightness = data.minimapReadingLightness;
  }
  delete data.minimapReadingLightness;
}

/* mocs.md wants `moc` last in the frontmatter, but a key added by
   processFrontMatter goes after it: take moc out and put it back at the end. */
function keepMocLast(frontmatter) {
  if (!(MOC_KEY in frontmatter)) return;
  const moc = frontmatter[MOC_KEY];
  delete frontmatter[MOC_KEY];
  frontmatter[MOC_KEY] = moc;
}

/* Read a note's exercises (see the header: Exercise checks).
   owners: for each line, the number of the exercise it belongs to, or null;
   numbers: the exercise numbers, in the order their **N.** lines appear. */
function scanExercises(text) {
  const owners = [];
  const numbers = [];
  let current = null;
  let inCode = false;
  for (const line of text.split("\n")) {
    if (CODE_FENCE.test(line)) {
      inCode = !inCode;
    } else if (!inCode) {
      const start = line.match(EX_START);
      if (start) {
        current = Number(start[1]);
        numbers.push(current);
      } else if (EX_END.test(line)) {
        current = null;
      }
    }
    owners.push(current);
  }
  return { owners, numbers };
}

/* Flip exercise `number` in a frontmatter object, in place:
   - done_ex gains or loses it, stays sorted, and is deleted when empty, so an
     untouched note carries no empty list;
   - done is true when every exercise of the note (allNumbers) is checked,
     and deleted otherwise;
   - moc stays the last key. */
function setExerciseChecked(frontmatter, number, allNumbers) {
  const checked = new Set(toNumbers(frontmatter[EX_KEY]));
  if (checked.has(number)) {
    checked.delete(number);
  } else {
    checked.add(number);
  }

  if (checked.size > 0) {
    frontmatter[EX_KEY] = [...checked].sort((a, b) => a - b);
  } else {
    delete frontmatter[EX_KEY];
  }

  const allChecked = allNumbers.length > 0 && allNumbers.every((n) => checked.has(n));
  if (allChecked) {
    frontmatter[DONE_KEY] = true;
  } else {
    delete frontmatter[DONE_KEY];
  }
  keepMocLast(frontmatter);
}

// True for a note inside a folder named like one of EX_FOLDERS, at any depth
function isInExerciseFolder(path) {
  if (!path || !path.endsWith(".md")) return false;
  const folders = path.split("/").slice(0, -1);
  return folders.some((folder) => EX_FOLDERS.includes(folder));
}

// The checked exercise numbers in a frontmatter value (a YAML list, or one number)
function toNumbers(value) {
  if (value === undefined || value === null) return [];
  const list = Array.isArray(value) ? value : [value];
  return list.map(Number).filter(Number.isInteger);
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

/* The side figures tweak needs two internal fields of the Reading view
   renderer. If an Obsidian update renames them, the renderer is left alone. */
function isPatchable(renderer) {
  return typeof renderer.renderExtraMinPx === "number" && typeof renderer.set === "function";
}

module.exports = class InterfaceTweaks extends Plugin {
  // Start: load the settings, then set up every tweak
  async onload() {
    const data = (await this.loadData()) || {};
    migrateOldSettings(data);
    this.settings = Object.assign({}, DEFAULTS, data);
    this.patchedRenderers = new Set(); // renderers changed by patchRenderer()
    this.styleEls = new Map(); // key -> <style>, only for tweaks that are on

    this.setUpHyphenation();

    this.applyCss();
    this.registerEvent(
      this.app.workspace.on("layout-change", () => {
        this.patchAll();
        this.markMocAll();
      })
    );
    this.registerEvent(this.app.workspace.on("file-open", () => this.markMocAll()));
    this.registerEvent(this.app.metadataCache.on("changed", () => this.markMocAll()));
    this.setUpExplorerMarks();
    this.setUpExerciseChecks();
    this.setUpTicketBoard();
    this.addSettingTab(new InterfaceTweaksTab(this.app, this));

    this.addRibbonButton();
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
    // Viewport marker in PDF thumbnails: finds each PDF's viewer through the zoom button
    this.pdfViewportMarkers = new PdfViewportMarkers(this);
    this.app.workspace.onLayoutReady(() => this.pdfViewportMarkers.setEnabled(this.settings.pdfViewportMarker));
    // Minimap for notes: one strip per note tab while on
    this.noteMinimaps = new NoteMinimaps(this);
    this.app.workspace.onLayoutReady(() => this.noteMinimaps.setEnabled(this.settings.noteMinimap));
    // Paragraph numbers: a post-processor numbers the paragraphs, a header button per note tab shows them
    this.paragraphNumbers = new ParagraphNumbers(this);
    this.app.workspace.onLayoutReady(() => this.paragraphNumbers.setEnabled(this.settings.paragraphNumbers));
    /* Last, after every setup above: enabled while Obsidian runs, the layout
       is already ready and onLayoutReady calls back at once, so apply()
       must find the exercise counts, the font size button and the rest in
       place (2026-12-02: turning the plugin on crashed with
       "exerciseNumbersByPath is not iterable") */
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
    this.rerenderSoon = debounce(() => this.rerenderAll(), RERENDER_DELAY_MS, true);
    this.lastHyphSignature = this.hyphSignature();
  }

  /* Ribbon button (left bar) that opens this plugin's settings tab. app.setting
     is internal; open() + openTabById(id) is how Obsidian 1.15.0's own app.js
     opens a given tab (2026-11-07). Added once (Obsidian removes it on
     unload); the toggle only shows or hides it, in apply(). */
  addRibbonButton() {
    this.ribbonEl = this.addRibbonIcon("sliders-horizontal", "Interface tweaks settings", () => {
      this.app.setting.open();
      this.app.setting.openTabById(this.manifest.id);
    });
    this.updateRibbonButton();
  }

  updateRibbonButton() {
    if (!this.ribbonEl) return;
    this.ribbonEl.style.display = this.settings.ribbonSettingsButton ? "" : "none";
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

  // Bring every tweak in line with the current settings
  apply() {
    this.applyCss();
    if (this.settings.sideFiguresFullRender) {
      this.patchAll();
    } else {
      this.unpatchAll();
    }
    this.markMocAll();
    this.updateExplorerMarks();
    this.updateRibbonButton();
    this.updateBoardButton();
    this.markBoardAll();
    if (this.fontSizeButton) this.fontSizeButton.setVisible(this.settings.fontSizeButton);
    if (this.zoomButton) this.zoomButton.setEnabled(this.settings.zoomButton);
    if (this.gitMenu) this.gitMenu.setEnabled(this.settings.gitMenu);
    if (this.wordCountDetails) this.wordCountDetails.setEnabled(this.settings.wordCountDetails);
    if (this.keepEditingToolbar) this.keepEditingToolbar.setEnabled(this.settings.keepEditingToolbar);
    if (this.pdfViewportMarkers) this.pdfViewportMarkers.setEnabled(this.settings.pdfViewportMarker);
    if (this.noteMinimaps) this.noteMinimaps.setEnabled(this.settings.noteMinimap);
    if (this.paragraphNumbers) this.paragraphNumbers.setEnabled(this.settings.paragraphNumbers);

    const signature = this.hyphSignature();
    if (signature !== this.lastHyphSignature) {
      this.lastHyphSignature = signature;
      this.rerenderSoon();
    }
  }

  async save() {
    await this.saveData(this.settings);
    this.apply();
  }

  // ---- Hyphenation ----

  /* The settings that decide what the post-processors add (soft hyphens,
     exercise circles); apply() re-renders when this changes */
  hyphSignature() {
    const settings = this.settings;
    return JSON.stringify([
      settings.hyphenation,
      settings.hyphMinWord,
      settings.romanianFolders,
      settings.englishFolders,
      settings.otherNotesLanguage,
      settings.mocLeftAlign,
      settings.exerciseChecks,
      settings.paragraphNumbers,
    ]);
  }

  // Render every open note again in Reading view, which runs the post-processor again
  rerenderAll() {
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (view instanceof MarkdownView && view.previewMode) view.previewMode.rerender(true);
    });
  }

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
     post-processor asks for every rendered block, so the pairs are split
     once and kept until one of the two settings changes. */
  hyphFolders() {
    const source = HYPH_FOLDER_LISTS.map(([key]) => this.settings[key]);
    const unchanged = this.hyphFoldersSource && source.every((text, index) => text === this.hyphFoldersSource[index]);
    if (!unchanged) {
      this.hyphFoldersSource = source;
      this.hyphFoldersCache = HYPH_FOLDER_LISTS.flatMap(([key, listLanguage]) =>
        folderList(this.settings[key]).map((folder) => [folder, listLanguage])
      );
    }
    return this.hyphFoldersCache;
  }

  // Markdown post-processor: put soft hyphens into the text of one rendered block
  hyphenateEl(el, path) {
    if (!this.settings.hyphenation || !path) return;
    const file = this.app.vault.getAbstractFileByPath(path);
    if (this.settings.mocLeftAlign && file && this.isMoc(file)) return;
    // Kanban cards are too narrow for hyphens. The post-processor runs before
    // the card sits in the board, so the board is known by its file, not its DOM
    if (file && this.isKanbanBoard(file)) return;

    const language = this.hyphLanguage(path);
    if (language === "none") return;
    const hyphenator = this.hyphenators[language] ?? this.hyphenators.ro; // an unknown saved value falls back to Romanian
    const longWord = new RegExp(`\\p{L}{${this.settings.hyphMinWord},}`, "gu");
    for (const textNode of textNodesOf(el)) {
      if (!textNode.parentElement || textNode.parentElement.closest(HYPH_SKIP)) continue;
      const text = textNode.nodeValue;
      const hyphenated = text.replace(longWord, (word) =>
        hasInnerCapital(word) ? word : hyphenator.hyphenate(word)
      );
      if (hyphenated !== text) textNode.nodeValue = hyphenated;
    }
  }

  // ---- Left-align MOC notes: the class moc-note ----

  // Set or clear the class on every open note
  markMocAll() {
    const enabled = !!this.settings.mocLeftAlign;
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (!(view instanceof MarkdownView)) return;
      const isMocNote = enabled && !!view.file && this.isMoc(view.file);
      view.containerEl.classList.toggle(MOC_CLASS, isMocNote);
    });
  }

  // True when the note's frontmatter tags include moc (a list, or one string)
  isMoc(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    let tags = (cache && cache.frontmatter && cache.frontmatter.tags) || [];
    if (!Array.isArray(tags)) tags = String(tags).split(/[ ,]+/);
    return tags.map((tag) => String(tag).replace(/^#/, "")).includes(MOC_TAG);
  }

  // ---- File explorer marks: the done check and the exercise count ----

  // Events that keep the marks in line with the vault, then the ways to set done
  setUpExplorerMarks() {
    this.explorerStyleEl = null; // the <style> of the marks, only while some note has one
    this.exerciseNumbersByPath = new Map(); // exercise note path -> its exercise numbers
    this.updateExplorerSoon = debounce(() => this.updateExplorerMarks(), EXPLORER_DELAY_MS, true);
    // "resolved" covers the first full read of the vault at start, after onLayoutReady
    this.registerEvent(this.app.metadataCache.on("resolved", () => this.updateExplorerSoon()));
    this.app.workspace.onLayoutReady(() => this.countAllExercises());
    // An edit can add or remove exercises: count the note again, then redraw
    this.registerEvent(
      this.app.metadataCache.on("changed", (file) => {
        this.recountExercises(file).then(() => this.updateExplorerSoon());
      })
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        this.exerciseNumbersByPath.delete(oldPath);
        this.recountExercises(file).then(() => this.updateExplorerSoon());
      })
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        this.exerciseNumbersByPath.delete(file.path);
        this.updateExplorerSoon();
      })
    );
    this.addDoneMenuAndCommand();
    this.addPaletteCommands();
  }

  /* Command palette entries for the tweaks' buttons (2026-12-02), so
     each can get a hotkey. Obsidian puts the plugin's name before each one
     ("Interface Tweaks: Toggle minimap"; 1.15.1 app.js, addCommand). A
     command is listed only while its tweak is on and has something to act
     on (checkCallback), and does what the button does. Toggle done and Open
     the ticket board are added with their own features. */
  addPaletteCommands() {
    const activeNote = () => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      return view?.file ? view : null;
    };
    // id, name, whether it can run now, what it does
    const commands = [
      [
        "toggle-minimap",
        "Toggle minimap",
        () => this.noteMinimaps?.enabled && activeNote(),
        () => this.noteMinimaps.toggleView(activeNote()),
      ],
      [
        "toggle-paragraph-numbers",
        "Toggle paragraph numbers",
        () => this.paragraphNumbers?.enabled && activeNote(),
        () => this.paragraphNumbers.toggleNote(activeNote()),
      ],
      [
        "font-size-increase",
        "Increase font size",
        () => this.settings.fontSizeButton,
        () => this.fontSizeButton.stepSize(FONT_SIZE_STEP),
      ],
      [
        "font-size-decrease",
        "Decrease font size",
        () => this.settings.fontSizeButton,
        () => this.fontSizeButton.stepSize(-FONT_SIZE_STEP),
      ],
      [
        "font-size-reset",
        "Reset font size",
        () => this.settings.fontSizeButton,
        () => this.fontSizeButton.setSize(FONT_SIZE_DEFAULT),
      ],
      // Zoom: the tab the zoom button works on (ZoomButton.view: the last tab that shows a file, not a canvas)
      ["zoom-in", "Zoom in", () => this.zoomButton?.view, () => this.zoomButton.stepZoom(ZOOM_STEP)],
      ["zoom-out", "Zoom out", () => this.zoomButton?.view, () => this.zoomButton.stepZoom(-ZOOM_STEP)],
      ["zoom-reset", "Reset zoom", () => this.zoomButton?.view, () => this.zoomButton.setZoom(ZOOM_DEFAULT)],
      [
        "zoom-fit",
        "Fit to page",
        // A note wraps to the tab already, so it has no Fit (as in the zoom panel)
        () => this.zoomButton?.view && this.zoomButton.view.file?.extension !== NOTE_EXTENSION,
        () => this.zoomButton.fitToPage(),
      ],
    ];
    for (const [id, name, canRun, run] of commands) {
      this.addCommand({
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

  // The right-click menu item in the file explorer and the command Toggle done
  addDoneMenuAndCommand() {
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!this.canMarkDone(file)) return;
        const done = this.isDone(file);
        menu.addItem((item) =>
          item
            .setTitle(done ? "Mark as not done" : "Mark as done")
            .setIcon(done ? "x" : "check")
            .onClick(() => this.toggleDone(file))
        );
      })
    );

    this.addCommand({
      id: "toggle-done",
      name: "Toggle done",
      // Listed only while the toggle is on and the active file is a note
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!this.canMarkDone(file)) return false;
        if (!checking) this.toggleDone(file);
        return true;
      },
    });
  }

  // True for a note (a .md file) while the Done marks toggle is on
  canMarkDone(file) {
    return !!this.settings.doneMarks && file instanceof TFile && file.extension === "md";
  }

  // True when the note's frontmatter has done: true (a checkbox property)
  isDone(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    return !!(cache && cache.frontmatter && cache.frontmatter[DONE_KEY] === true);
  }

  /* Set done: true, or delete the key when it is already set, so a note
     that is not done has no leftover "done: false". The metadata cache
     then fires "changed", which redraws the marks. */
  async toggleDone(file) {
    try {
      await this.app.fileManager.processFrontMatter(file, (frontmatter) => {
        if (frontmatter[DONE_KEY] === true) {
          delete frontmatter[DONE_KEY];
        } else {
          frontmatter[DONE_KEY] = true;
        }
        keepMocLast(frontmatter);
      });
    } catch (error) {
      // processFrontMatter throws on a frontmatter that is not valid YAML
      new Notice(`Could not change the done mark of ${file.name}: ${error.message}`);
    }
  }

  // Paths of every done note, sorted so the CSS text changes only when the set does
  donePaths() {
    return this.app.vault
      .getMarkdownFiles()
      .filter((file) => this.isDone(file))
      .map((file) => file.path)
      .sort();
  }

  // Read every exercise note once at start, then draw the counts
  async countAllExercises() {
    const notes = this.app.vault.getMarkdownFiles().filter((file) => isInExerciseFolder(file.path));
    await Promise.all(notes.map((file) => this.recountExercises(file)));
    this.updateExplorerMarks();
  }

  // Store the exercise numbers of one note; a note outside the exercise folders is dropped
  async recountExercises(file) {
    if (!(file instanceof TFile) || !isInExerciseFolder(file.path)) return;
    try {
      const text = await this.app.vault.cachedRead(file);
      this.exerciseNumbersByPath.set(file.path, scanExercises(text).numbers);
    } catch (error) {
      // The file went away between the event and the read: nothing to count
      this.exerciseNumbersByPath.delete(file.path);
    }
  }

  /* The count label of every exercise note that is not done yet:
     { path, label: "[checked/total]" }, sorted by path like donePaths(). */
  exerciseCounts() {
    const counts = [];
    for (const [path, numbers] of this.exerciseNumbersByPath) {
      if (numbers.length === 0) continue;
      const file = this.app.vault.getAbstractFileByPath(path);
      // A done note shows the green check instead of its count
      if (!(file instanceof TFile) || this.isDone(file)) continue;
      const checked = this.checkedExercises(file);
      // Count only numbers the note still has, in case done_ex holds a stale one
      const checkedCount = numbers.filter((number) => checked.has(number)).length;
      counts.push({ path, label: `[${checkedCount}/${numbers.length}]` });
    }
    return counts.sort((a, b) => a.path.localeCompare(b.path));
  }

  /* Rebuild the <style> of the explorer marks (done checks, exercise counts);
     remove it while both toggles are off or nothing is marked */
  updateExplorerMarks() {
    let css = "";
    if (this.settings.doneMarks) css += CSS_DONE_MARKS(this.donePaths());
    if (this.settings.exerciseCounts) css += CSS_EXERCISE_COUNTS(this.exerciseCounts());
    if (!css) {
      this.removeExplorerMarks();
      return;
    }
    if (!this.explorerStyleEl) {
      this.explorerStyleEl = document.createElement("style");
      this.explorerStyleEl.id = STYLE_ID_PREFIX + "explorerMarks";
      document.head.appendChild(this.explorerStyleEl);
    }
    if (this.explorerStyleEl.textContent !== css) this.explorerStyleEl.textContent = css;
  }

  removeExplorerMarks() {
    if (!this.explorerStyleEl) return;
    this.explorerStyleEl.remove();
    this.explorerStyleEl = null;
  }

  // ---- Exercise checks: a circle before each exercise, checked and dimmed once done ----

  setUpExerciseChecks() {
    this.registerMarkdownPostProcessor((el, context) => this.markExerciseSection(el, context));
    // A frontmatter change does not render the body again: update the open marks in place
    this.registerEvent(this.app.metadataCache.on("changed", (file) => this.refreshExerciseMarks(file)));
  }

  // True for a note in an exercise folder while the Exercise checks toggle is on
  isExerciseNote(path) {
    return !!this.settings.exerciseChecks && isInExerciseFolder(path);
  }

  // The checked exercise numbers of a note, from its frontmatter
  checkedExercises(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    return new Set(toNumbers(cache && cache.frontmatter && cache.frontmatter[EX_KEY]));
  }

  /* The exercises of a note text. Every section of one render gets the same
     text, so the last scan is kept: a note is scanned once per render, not
     once per section. */
  scanExercisesCached(text) {
    if (!this.lastScan || this.lastScan.text !== text) {
      this.lastScan = { text, result: scanExercises(text) };
    }
    return this.lastScan.result;
  }

  /* Markdown post-processor: tag one rendered section with the exercise it
     belongs to, dim it if that exercise is checked, and put the clickable
     circle on the section that starts it. */
  markExerciseSection(el, context) {
    if (!this.isExerciseNote(context.sourcePath)) return;
    const info = context.getSectionInfo(el);
    const file = this.app.vault.getAbstractFileByPath(context.sourcePath);
    if (!info || !(file instanceof TFile)) return;
    const number = this.scanExercisesCached(info.text).owners[info.lineStart];
    if (number === null || number === undefined) return;

    el.setAttribute(EX_ATTR, String(number));
    el.classList.toggle(EX_DONE_CLASS, this.checkedExercises(file).has(number));

    const firstLine = info.text.split("\n", info.lineStart + 1)[info.lineStart];
    const paragraph = el.querySelector("p");
    if (EX_START.test(firstLine) && paragraph) paragraph.prepend(this.createExerciseCheck(file, number));
  }

  // The circle before an exercise number; a click checks or unchecks the exercise
  createExerciseCheck(file, number) {
    const check = createSpan({ cls: EX_CHECK_CLASS, attr: { "aria-label": `Exercise ${number} done` } });
    check.addEventListener("click", (event) => {
      // The click must not open a link or start a selection under the circle
      event.preventDefault();
      event.stopPropagation();
      this.toggleExercise(file, number);
    });
    return check;
  }

  // Check or uncheck one exercise in the note's frontmatter (rules: setExerciseChecked)
  async toggleExercise(file, number) {
    try {
      const allNumbers = scanExercises(await this.app.vault.cachedRead(file)).numbers;
      await this.app.fileManager.processFrontMatter(file, (frontmatter) =>
        setExerciseChecked(frontmatter, number, allNumbers)
      );
    } catch (error) {
      // processFrontMatter throws on a frontmatter that is not valid YAML
      new Notice(`Could not check exercise ${number} in ${file.name}: ${error.message}`);
    }
  }

  // Bring the dimming of every open copy of the note in line with its frontmatter
  refreshExerciseMarks(file) {
    if (!this.isExerciseNote(file.path)) return;
    const checked = this.checkedExercises(file);
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (!(view instanceof MarkdownView) || !view.file || view.file.path !== file.path) return;
      for (const section of view.containerEl.querySelectorAll(`[${EX_ATTR}]`)) {
        section.classList.toggle(EX_DONE_CLASS, checked.has(Number(section.getAttribute(EX_ATTR))));
      }
    });
  }

  // ---- Side figures fully rendered ----

  // Patch the renderer of every open note that is not patched yet
  patchAll() {
    if (!this.settings.sideFiguresFullRender) return;
    this.app.workspace.iterateAllLeaves((leaf) => {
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

  // ---- Ticket board: ribbon button and read-only lock ----

  // True for a Kanban board: the plugin marks its files with kanban-plugin in the frontmatter
  isKanbanBoard(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    return !!(cache && cache.frontmatter && cache.frontmatter["kanban-plugin"]);
  }

  setUpTicketBoard() {
    // Added once (Obsidian removes it on unload); the toggle shows or hides it
    this.boardButtonEl = this.addRibbonIcon(BOARD_ICON, "Open the ticket board", () => this.openTicketBoard());
    this.updateBoardButton();
    this.addCommand({ id: "open-ticket-board", name: "Open the ticket board", callback: () => this.openTicketBoard() });
    this.lockedContainers = new WeakSet(); // board containers that already have the listeners
    // The Kanban view sets its file after the leaf opens, so every layout step re-marks
    this.registerEvent(this.app.workspace.on("layout-change", () => this.markBoardAll()));
    this.registerEvent(this.app.workspace.on("file-open", () => this.markBoardAll()));
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.markBoardAll()));
  }

  updateBoardButton() {
    if (!this.boardButtonEl) return;
    this.boardButtonEl.style.display = this.settings.ticketBoardButton ? "" : "none";
  }

  // Bring an open board to the front, or open it in a new tab
  async openTicketBoard() {
    const file = this.app.vault.getAbstractFileByPath(BOARD_PATH);
    if (!(file instanceof TFile)) {
      new Notice("No ticket board yet. Run: tickets.py board");
      return;
    }
    let boardLeaf = null;
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (leaf.view.file && leaf.view.file.path === BOARD_PATH) boardLeaf = leaf;
    });
    if (boardLeaf) {
      this.app.workspace.setActiveLeaf(boardLeaf, { focus: true });
      return;
    }
    // The Kanban plugin turns the leaf into its board view: the file's frontmatter has kanban-plugin: board
    await this.app.workspace.getLeaf("tab").openFile(file);
  }

  // Set or clear the lock class on every open view of the board
  markBoardAll() {
    const locked = !!this.settings.ticketBoardLock;
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      const isBoard =
        view.getViewType() === BOARD_VIEW_TYPE && !!view.file && view.file.path === BOARD_PATH;
      view.containerEl.classList.toggle(BOARD_LOCK_CLASS, locked && isBoard);
      if (locked && isBoard) this.addBoardListeners(view.containerEl);
    });
  }

  /* The listeners stay on the container once added, so a view that leaves the
     board (another file opened in its tab) is unlocked by its class alone:
     each event checks the class before blocking anything. */
  addBoardListeners(containerEl) {
    if (this.lockedContainers.has(containerEl)) return;
    this.lockedContainers.add(containerEl);
    const block = (event) => {
      if (!containerEl.classList.contains(BOARD_LOCK_CLASS)) return;
      if (event.target instanceof Element && event.target.closest(BOARD_ALLOWED)) return;
      event.stopPropagation();
      // A pointer press keeps its default, so scrolling and text selection still work
      if (!event.type.startsWith("pointer") && !event.type.startsWith("mouse") && event.type !== "touchstart") {
        event.preventDefault();
      }
    };
    for (const type of BOARD_BLOCKED_EVENTS) {
      this.registerDomEvent(containerEl, type, block, { capture: true });
    }
  }

  // Stop: undo every tweak
  onunload() {
    // The status bar item goes away with the plugin; the open panel does not
    if (this.fontSizeButton) this.fontSizeButton.collapse();
    // Takes back the CSS zoom of images and other views; a PDF keeps its scale
    if (this.zoomButton) this.zoomButton.setEnabled(false);
    if (this.gitMenu) this.gitMenu.collapse();
    // A document listener Obsidian does not know about
    if (this.wordCountDetails) this.wordCountDetails.setEnabled(false);
    if (this.keepEditingToolbar) this.keepEditingToolbar.setEnabled(false);
    // Removes every marker and the PDF listeners, which Obsidian does not know about
    if (this.pdfViewportMarkers) this.pdfViewportMarkers.setEnabled(false);
    // Removes every strip, header button, listener and observer, and gives back the reserved width
    if (this.noteMinimaps) this.noteMinimaps.setEnabled(false);
    // Removes every header button and the class that shows the numbers
    if (this.paragraphNumbers) this.paragraphNumbers.setEnabled(false);
    for (const styleEl of this.styleEls.values()) styleEl.remove();
    this.styleEls.clear();
    this.removeExplorerMarks();
    this.app.workspace.iterateAllLeaves((leaf) => leaf.view.containerEl.classList.remove(MOC_CLASS, BOARD_LOCK_CLASS));
    this.unpatchAll();
    if (this.settings.hyphenation) {
      this.settings.hyphenation = false; // the post-processor stays registered until unload ends
      this.rerenderAll();
    }
  }
};

const SUB_SETTING_INDENT = "2em"; // sliders, text fields and dropdowns sit indented under their toggle
const SUB_SETTING_BAR = "3px solid var(--interactive-accent)"; // left edge that ties a sub-setting to its toggle
const TEXT_INPUT_WIDTH = "22em";
const RESET_ICON = "lucide-rotate-ccw";
const MISSING_PLUGIN_OPACITY = "0.5"; // a row with a missing requirement

const TAB_GAP = "6px"; // space between the tab buttons
const TAB_BAR_MARGIN = "12px"; // space under the search bar and under the tab bar
const ACTIVE_TAB_CLASS = "mod-cta"; // Obsidian's accent button (1.15.1 app.css)
const INFO_ICON = "info"; // the button whose tooltip holds a setting's full explanation (Lucide, in Obsidian 1.15.1)
const INFO_TOOLTIP_DELAY_MS = 500; // hover time before that tooltip shows (2026-12-02)
const WIDE_TOOLTIP_CLASS = "mod-wide"; // Obsidian's wider tooltip, 400 px (1.15.1 app.css: .tooltip.mod-wide)
const WARNING_BUTTON_CLASS = "mod-warning"; // Obsidian's red button (1.15.1 app.css: button.mod-warning)

/* The confirmation asked after a click on "Reset all settings" (2026-12-01: a red button, checked after the press). An Obsidian Modal, not
   window.confirm(), so it looks like the rest of the app. onConfirm runs only
   on the red button; Cancel, Esc or a click outside close it with no change. */
class ResetAllModal extends Modal {
  constructor(app, onConfirm) {
    super(app);
    this.onConfirm = onConfirm;
  }

  onOpen() {
    this.titleEl.setText("Reset all Interface Tweaks settings?");
    this.contentEl.createEl("p", {
      text: "Every toggle, slider, dropdown and text field goes back to its default, including the Romanian and English folder lists. This cannot be undone.",
    });
    const buttons = this.contentEl.createDiv({ cls: "modal-button-container" }); // Obsidian's modal button row
    buttons.createEl("button", { text: "Cancel" }).addEventListener("click", () => this.close());
    const confirmButton = buttons.createEl("button", { text: "Reset all", cls: WARNING_BUTTON_CLASS });
    confirmButton.addEventListener("click", async () => {
      this.close();
      await this.onConfirm();
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

/* A setting's explanation as text: GROUPS gives it as an array of lines
   (what it does, then titled blocks, "" between blocks); "" for none */
const descText = (desc) => (Array.isArray(desc) ? desc.join("\n") : desc || "");

// Whether a search finds this item: its group, name, description or a sub-setting's name
function itemMatches(group, item, query) {
  const texts = [group.name, item.name, item.short || "", descText(item.desc), ...subSettings(item).map((sub) => sub.name)];
  return texts.some((text) => text.toLowerCase().includes(query));
}

/* The Settings > Interface Tweaks tab, drawn from GROUPS (2026-11-22:
   one tab per group, so each page stays short). At the top, always shown
   (2026-12-01): a search field over every group and a red "Reset all
   settings" button. Under it the body (bodyEl): with an empty search, a bar
   with one button per group, then the open group's items; with a search, the
   matching items of every group under their group's heading. A row per item,
   and under an item that is on, a row per dropdown, text field and slider,
   each with a reset button. The open tab and the search text are remembered
   while Obsidian runs (activeGroup, query), not saved. Typing redraws only
   the body, so the search field keeps the focus. 2026-12-02: the
   tabs stand in one row, the groups with vault: true
   (built on this vault's layout) last (addTabBar); every row
   shows a one-line summary, and its info button the full explanation on
   hover (describeRow). */
class InterfaceTweaksTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.activeGroup = 0; // index in GROUPS of the open tab
    this.query = ""; // text in the search field
    this.bodyEl = null; // everything under the top bar, redrawn by drawBody()
    this.itemsEl = null; // where the setting rows go (the body)
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    this.addTopBar();
    this.bodyEl = containerEl.createDiv();
    this.drawBody();
  }

  // Search field and reset button: built once per display(), never by drawBody()
  addTopBar() {
    const bar = this.containerEl.createDiv();
    bar.style.display = "flex";
    bar.style.alignItems = "center";
    bar.style.gap = TAB_GAP;
    bar.style.marginBottom = TAB_BAR_MARGIN;

    const search = new SearchComponent(bar)
      .setPlaceholder("Search all settings")
      .setValue(this.query)
      .onChange((value) => {
        this.query = value;
        this.drawBody();
      });
    search.containerEl.style.flexGrow = "1"; // the field takes the width the button leaves

    const resetButton = bar.createEl("button", { text: "Reset all settings", cls: WARNING_BUTTON_CLASS });
    resetButton.addEventListener("click", () => new ResetAllModal(this.app, () => this.resetAll()).open());
  }

  // With a search: the matches of every group. Without: the tab bar, then the open group's settings
  drawBody() {
    this.bodyEl.empty();
    this.itemsEl = this.bodyEl;
    const query = this.query.trim().toLowerCase();
    if (query) {
      this.drawSearchResults(query);
      return;
    }
    this.addTabBar();
    for (const item of GROUPS[this.activeGroup].items) this.addItem(item);
  }

  // Matching items of every group, each group under its own heading
  drawSearchResults(query) {
    let found = 0;
    for (const group of GROUPS) {
      const items = group.items.filter((item) => itemMatches(group, item, query));
      if (items.length === 0) continue;
      found += items.length;
      new Setting(this.itemsEl).setName(group.name).setHeading();
      for (const item of items) this.addItem(item);
    }
    if (found === 0) this.itemsEl.createEl("p", { text: `No setting matches "${this.query.trim()}".` });
  }

  addItem(item) {
    this.addMainRow(item);
    // Sub-settings only while the toggle is on, indented under it
    if (!this.plugin.settings[item.key]) return;
    for (const dropdown of item.dropdowns || []) this.addDropdownRow(dropdown);
    for (const textField of item.texts || []) this.addTextRow(textField);
    for (const slider of item.sliders || []) this.addSliderRow(slider);
  }

  /* Every key back to DEFAULTS. The settings object is changed in place, not
     replaced, so any code that read plugin.settings earlier sees the new values. */
  async resetAll() {
    const settings = this.plugin.settings;
    const noteState = settings[NOTE_STATE_KEY]; // per-note flags are not settings (NoteFlags): kept
    for (const key of Object.keys(settings)) delete settings[key];
    Object.assign(settings, DEFAULTS);
    if (noteState) settings[NOTE_STATE_KEY] = noteState;
    await this.plugin.save();
    this.display();
    new Notice("Interface Tweaks: all settings reset to their defaults.");
  }

  /* One button per group, in one row; the open one is highlighted, a click
     opens another. The general groups come first, then, evenly spaced,
     the groups for this vault's own layout (2026-12-02). A narrow
     window wraps the buttons instead of overflowing. */
  addTabBar() {
    const bar = this.bodyEl.createDiv();
    bar.style.display = "flex";
    bar.style.flexWrap = "wrap";
    bar.style.alignItems = "center";
    bar.style.gap = TAB_GAP;
    bar.style.marginBottom = TAB_BAR_MARGIN;
    GROUPS.forEach((group, index) => {
      const button = bar.createEl("button", { text: group.name });
      if (index === this.activeGroup) button.addClass(ACTIVE_TAB_CLASS);
      button.addEventListener("click", () => {
        this.activeGroup = index;
        this.display();
      });
    });
  }

  async setAndSave(key, value) {
    this.plugin.settings[key] = value;
    await this.plugin.save();
  }

  // The item's own row: a dropdown, or else a toggle, with its explanation (describeRow)
  addMainRow(item) {
    const row = new Setting(this.itemsEl).setName(item.name);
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
        toggle.setValue(this.plugin.settings[item.key]).onChange(async (value) => {
          await this.setAndSave(item.key, value);
          if (subSettings(item).length > 0) this.display(); // show or hide its sub-settings
        })
      );
    }
    this.markRequirements(row, item);
  }

  /* The requirements of a tweak (see `requires` above GROUPS) as tooltip
     lines, after its explanation (2026-12-02: moved from the title
     into the info button): a "Requires:" block and an "Optional:" block
     ("docx with X", for a `part`), each line ending in a check or an x,
     which StyledTooltips colours green or red. Checked each time the tab
     is drawn, so reopening the tab is enough. */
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
     setting row no look of its own, hence the opacity. */
  markRequirements(row, item) {
    const missing = (item.requires || []).some((requirement) => !requirement.part && !requirement.isMet(this.app));
    if (!missing) return;
    row.settingEl.style.opacity = MISSING_PLUGIN_OPACITY;
    row.setDisabled(true); // Setting.setDisabled also disables the toggle or dropdown
  }

  /* A sub-setting row (dropdown, text field, slider) under its toggle.
     2026-12-01: the indent alone did not show they belong to the
     toggle, because the theme draws each row as its own card. So the whole
     card moves right (margin, not padding) and gets an accent bar on its
     left edge. */
  markSubRow(row) {
    row.settingEl.style.marginInlineStart = SUB_SETTING_INDENT;
    row.settingEl.style.borderInlineStart = SUB_SETTING_BAR;
  }

  /* A row's explanation (2026-12-02: a clean page): one line, the
     summary (short) or else the explanation's first line, cut with "..."
     if the window is narrow; and an info button whose tooltip, after
     INFO_TOOLTIP_DELAY_MS, holds the full explanation (setTooltip's delay
     option, 1.15.1 app.js), laid out by StyledTooltips in Obsidian's wide
     tooltip (mod-wide, 1.15.1 app.css). While searching, the full text
     shows in the row instead, since the match may be in it. Added before
     the row's control, so the button sits left of it. desc: the item's
     explanation, an array of lines (see GROUPS). */
  describeRow(row, short, desc) {
    const full = descText(desc);
    if (!full) return;
    if (this.query.trim()) {
      row.setDesc(full);
      row.descEl.style.whiteSpace = "pre-line"; // keep its line breaks
      return;
    }
    const oneLine = short ?? full.split("\n")[0];
    row.setDesc(oneLine);
    // Nothing more to say (2026-12-02): no info button, and the line may wrap, since nothing else shows the rest
    if (full === oneLine) return;
    const descStyle = row.descEl.style;
    descStyle.whiteSpace = "nowrap";
    descStyle.overflow = "hidden";
    descStyle.textOverflow = "ellipsis";
    row.infoEl.style.minWidth = "0"; // lets the text column shrink below its one-line width, so the "..." shows
    row.addExtraButton((button) =>
      button.setIcon(INFO_ICON).setTooltip(full, {
        delay: INFO_TOOLTIP_DELAY_MS,
        classes: [STYLED_TOOLTIP_CLASS, WIDE_TOOLTIP_CLASS],
      })
    );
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

  addTextRow(textField) {
    const row = new Setting(this.itemsEl).setName(textField.name);
    this.markSubRow(row);
    this.describeRow(row, textField.short, textField.desc);
    row.addText((text) => {
      text
        .setValue(this.plugin.settings[textField.key])
        .onChange((value) => this.setAndSave(textField.key, value));
      text.inputEl.style.width = TEXT_INPUT_WIDTH;
    });
    this.addResetButton(row, textField);
  }

  // A choice between a few options, under its toggle (e.g. the PDF viewport marker's style)
  addDropdownRow(dropdown) {
    const row = new Setting(this.itemsEl).setName(dropdown.name);
    this.markSubRow(row);
    this.describeSubRow(row, dropdown, dropdown.options[dropdown.default]);
    row.addDropdown((control) =>
      control
        .addOptions(dropdown.options)
        .setValue(this.plugin.settings[dropdown.key])
        .onChange((value) => this.setAndSave(dropdown.key, value))
    );
    this.addResetButton(row, dropdown);
  }

  addSliderRow(slider) {
    // The row's name shows the current value, so it is rebuilt on every change
    const label = () => `${slider.name}: ${this.plugin.settings[slider.key]} ${slider.unit}`;
    const row = new Setting(this.itemsEl).setName(label());
    this.markSubRow(row);
    this.describeSubRow(row, slider, `${slider.default} ${slider.unit}`);
    row.addSlider((control) =>
      control
        .setLimits(slider.min, slider.max, slider.step)
        .setValue(this.plugin.settings[slider.key])
        .setInstant(true)
        .setDynamicTooltip()
        .onChange(async (value) => {
          this.plugin.settings[slider.key] = value;
          row.setName(label());
          await this.plugin.save();
        })
    );
    this.addResetButton(row, slider);
  }

  // A button that puts a slider, a text field or a dropdown back to its default
  addResetButton(row, subSetting) {
    row.addExtraButton((button) =>
      button
        .setIcon(RESET_ICON)
        .setTooltip("Reset to default")
        .onClick(async () => {
          await this.setAndSave(subSetting.key, subSetting.default);
          this.display();
        })
    );
  }
}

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
   16 px. setBaseFontSize ends in updateFontSize(), which fires the workspace
   event "css-change"; listening to it keeps the label right when the size is
   changed in Appearance or with Ctrl + mouse wheel. */

// Same limits and default as Obsidian's Appearance slider (1.15.0 app.js)
const FONT_SIZE_MIN = 10; // px
const FONT_SIZE_MAX = 30; // px
const FONT_SIZE_STEP = 1; // px
const FONT_SIZE_DEFAULT = 16; // px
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

class FontSizeButton {
  constructor(plugin) {
    this.app = plugin.app;
    this.panelEl = null; // the open panel; null while collapsed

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

  // Show or hide the button (the settings toggle); hiding also collapses the panel
  setVisible(visible) {
    this.buttonEl.style.display = visible ? "" : "none";
    if (!visible) this.collapse();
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
    this.titleEl.setText(`Font size: ${size} px`);
    this.sliderEl.value = String(size);
  }

  setSize(size) {
    this.app.setBaseFontSize(size); // also fires css-change, which calls updateLabel()
  }

  // One arrow click: the size plus delta, kept inside the slider's limits
  stepSize(delta) {
    const size = this.currentSize();
    const next = Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, size + delta));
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

  /* Build the panel: the up and down arrows in a column on the left; on the
     right a title with a reset button, and the slider under them */
  expand() {
    this.panelEl = document.body.createDiv({ cls: "interface-tweaks-font-panel" });
    const bodyEl = this.panelEl.createDiv({ cls: "interface-tweaks-font-body" });

    const stepsEl = bodyEl.createDiv({ cls: "interface-tweaks-font-steps" });
    createStepButton(stepsEl, STEP_UP_ICON, "Larger font", () => this.stepSize(FONT_SIZE_STEP));
    createStepButton(stepsEl, STEP_DOWN_ICON, "Smaller font", () =>
      this.stepSize(-FONT_SIZE_STEP)
    );

    const mainEl = bodyEl.createDiv({ cls: "interface-tweaks-font-main" });
    const row = mainEl.createDiv({ cls: "interface-tweaks-font-row" });
    this.titleEl = row.createSpan();
    const resetEl = row.createEl("button", { text: `Reset (${FONT_SIZE_DEFAULT})` });
    resetEl.addEventListener("click", () => this.setSize(FONT_SIZE_DEFAULT));

    // The class "slider" gives the input Obsidian's own slider look
    this.sliderEl = mainEl.createEl("input", { cls: "slider" });
    this.sliderEl.type = "range";
    this.sliderEl.min = String(FONT_SIZE_MIN);
    this.sliderEl.max = String(FONT_SIZE_MAX);
    this.sliderEl.step = String(FONT_SIZE_STEP);
    // "input" fires on every step of the drag, so the text resizes live
    this.sliderEl.addEventListener("input", () => this.setSize(Number(this.sliderEl.value)));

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

/* Zoom button in the status bar (2026-11-13).

   Shown while the most recent tab shows a file that is not a .canvas (which
   has its own zoom): a note, PDF, image, docx, epub and the like. Notes were
   skipped until the owner asked for a whole-note zoom (2026-12-01); in a note it
   scales text, figures and margins together, beside the font size button,
   which changes only the text. It shows the zoom-in icon and the tab's zoom
   in percent. A click opens a panel with up/down arrows on the left, one
   ZOOM_STEP each (2026-12-01), with a Fit button under them for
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

   Every other tab: CSS zoom on each child of the view's content element,
   remembered per tab while the tab stays open. The 100% button, turning the
   toggle off or disabling the plugin removes it.

   No zoom is applied on its own: every file opens the way Obsidian shows it,
   and the panel changes only the current tab (2026-11-13, after a
   saved zoom applied to every file was tried and dropped). */

const ZOOM_MIN = 25; // %
const ZOOM_MAX = 400; // %
const ZOOM_STEP = 5; // %
const ZOOM_DEFAULT = 100; // %
const ZOOM_PRESETS = [100, 150, 200]; // % (2026-11-13): one button each, under the slider
const ZOOM_ICON = "zoom-in"; // Lucide icon shipped with Obsidian 1.15.1
// A canvas has its own zoom, so it does not get this one
const ZOOM_SKIP_EXTENSIONS = ["canvas"];
const PDF_VIEW_TYPE = "pdf";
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

class ZoomButton {
  constructor(plugin) {
    this.app = plugin.app;
    this.enabled = false; // the settings toggle, set by setEnabled()
    // Path of the file in this.view: a new file in the same tab keeps the view
    this.path = null;
    this.view = null; // the tab the button works on; null while hidden
    this.panelEl = null; // the open panel; null while collapsed
    this.cssZoom = new Map(); // view -> zoom in %, only for tabs zoomed with CSS
    this.pdfBus = null; // eventBus of the PDF whose scale changes we listen to
    this.pdfRetries = 0; // looks so far for the viewer of a PDF still loading
    this.onPdfScale = () => this.updateLabel();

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
    plugin.registerDomEvent(document, "mousedown", (event) => this.collapseIfOutside(event));
    plugin.registerDomEvent(document, "keydown", (event) => {
      if (event.key === "Escape") this.collapse();
    });
  }

  // The settings toggle; off also takes back every CSS zoom
  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      for (const view of this.cssZoom.keys()) this.applyCssZoom(view, ZOOM_DEFAULT);
      this.cssZoom.clear();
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
      window.setTimeout(() => this.refresh(), PDF_RETRY_MS);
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
    this.titleEl.setText(`Zoom: ${zoom}%`);
    this.sliderEl.value = String(zoom);
  }

  // A zoom chosen in the panel, for the current tab only
  setZoom(zoom) {
    const pdfViewer = this.pdfViewerOf(this.view);
    if (pdfViewer) {
      pdfViewer.currentScale = zoom / 100; // fires scalechanging, which calls updateLabel()
      return;
    }
    // A PDF still loading has nothing to zoom yet
    if (this.isPdf(this.view)) return;

    this.storeCssZoom(this.view, zoom);
    this.updateLabel();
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
    if (imageEl && imageEl.naturalWidth) {
      ratio = Math.min(
        areaEl.clientWidth / imageEl.naturalWidth,
        areaEl.clientHeight / imageEl.naturalHeight
      );
    } else if (pageEl && pageEl.offsetWidth) {
      ratio = areaEl.clientWidth / pageEl.offsetWidth;
    }
    // Rounded down, so the fit never spills over by a fraction of a percent
    const zoom = Math.floor(ratio * 100);
    return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));
  }

  /* Ctrl + wheel over a file that is not a note (2026-12-01): one
     ZOOM_STEP per wheel notch, like the arrows. A touchpad pinch sends many
     small Ctrl + wheel events, so movement adds up until WHEEL_STEP_DELTA;
     meant to be one mouse notch. In a note Ctrl + wheel stays
     Obsidian's font size. */
  onCtrlWheel(event) {
    if (!event.ctrlKey || !this.view) return;
    if (this.view.file?.extension === NOTE_EXTENSION) return;
    if (!this.view.contentEl.contains(event.target)) return;
    event.preventDefault(); // no page scroll, no Electron zoom
    event.stopPropagation(); // no PDF.js zoom of its own

    this.wheelDelta += event.deltaY;
    if (Math.abs(this.wheelDelta) < WHEEL_STEP_DELTA) return;
    // Wheel up (negative deltaY) zooms in
    const direction = this.wheelDelta < 0 ? 1 : -1;
    this.wheelDelta = 0;
    this.stepZoom(direction * ZOOM_STEP);
  }

  // One arrow click: the zoom plus delta, kept inside the slider's limits
  stepZoom(delta) {
    const zoom = this.currentZoom();
    const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom + delta));
    if (next !== zoom) this.setZoom(next);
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

  // CSS zoom on each child of the tab's content; 100% removes it
  applyCssZoom(view, zoom) {
    const value = zoom === ZOOM_DEFAULT ? "" : String(zoom / 100);
    for (const child of view.contentEl.children) child.style.zoom = value;
  }

  // A click on the button: open the panel, or close it when it is open
  toggle() {
    if (this.panelEl) {
      this.collapse();
    } else {
      this.expand();
    }
  }

  /* Build the panel: the up and down arrows in a column on the left; on the
     right the title, the slider, then one button per preset zoom. The
     arrow classes get their look from CSS_ZOOM_PANEL, copied from the font
     size panel's. */
  expand() {
    this.panelEl = document.body.createDiv({ cls: "interface-tweaks-zoom-panel" });
    const bodyEl = this.panelEl.createDiv({ cls: "interface-tweaks-zoom-body" });

    const stepsEl = bodyEl.createDiv({ cls: "interface-tweaks-zoom-steps" });
    createStepButton(stepsEl, STEP_UP_ICON, "Zoom in", () => this.stepZoom(ZOOM_STEP));
    createStepButton(stepsEl, STEP_DOWN_ICON, "Zoom out", () => this.stepZoom(-ZOOM_STEP));
    // Fit, under the arrows (2026-12-01); a note wraps to the tab already, so it has none
    if (this.view.file?.extension !== NOTE_EXTENSION) {
      const fitEl = stepsEl.createEl("button", { text: "Fit" });
      fitEl.setAttribute("aria-label", "Fit to page");
      fitEl.addEventListener("click", () => this.fitToPage());
    }

    const mainEl = bodyEl.createDiv({ cls: "interface-tweaks-zoom-main" });
    this.titleEl = mainEl.createDiv();

    // The class "slider" gives the input Obsidian's own slider look
    this.sliderEl = mainEl.createEl("input", { cls: "slider" });
    this.sliderEl.type = "range";
    this.sliderEl.min = String(ZOOM_MIN);
    this.sliderEl.max = String(ZOOM_MAX);
    this.sliderEl.step = String(ZOOM_STEP);
    // "input" fires on every step of the drag, so the zoom follows the mouse
    this.sliderEl.addEventListener("input", () => this.setZoom(Number(this.sliderEl.value)));

    // One click jumps to a preset; 100% also takes back a CSS zoom
    const presetsEl = mainEl.createDiv({ cls: "interface-tweaks-zoom-row" });
    for (const zoom of ZOOM_PRESETS) {
      const presetEl = presetsEl.createEl("button", { text: `${zoom}%` });
      presetEl.addEventListener("click", () => this.setZoom(zoom));
    }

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
// Hover time before the tooltip shows (2026-12-01); setTooltip stores it in data-tooltip-delay
const WORD_COUNT_TOOLTIP_DELAY_MS = 1000;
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

/* Tooltips with a layout (2026-12-02): the word count's counts and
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
   watched (not its subtree, which would see every change in the app). */
const STYLED_TOOLTIP_CLASS = "interface-tweaks-styled-tooltip";

class StyledTooltips {
  constructor(plugin) {
    this.tooltipEl = null; // the styled tooltip being watched for new text
    this.bodyObserver = new MutationObserver((mutations) => this.onBodyChange(mutations));
    this.tooltipObserver = new MutationObserver(() => this.styleTooltip(this.tooltipEl));
    this.bodyObserver.observe(document.body, { childList: true });
    plugin.register(() => {
      this.bodyObserver.disconnect();
      this.tooltipObserver.disconnect();
    });
  }

  // A styled tooltip was added: style it and watch it for new text while it shows
  onBodyChange(mutations) {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof HTMLElement) || !node.classList.contains(STYLED_TOOLTIP_CLASS)) continue;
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
      // A requirement line ends in a check or an x (InterfaceTweaksTab.requirementLines): green or red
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
      delay: WORD_COUNT_TOOLTIP_DELAY_MS,
      classes: [STYLED_TOOLTIP_CLASS], // its lines laid out by StyledTooltips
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

  // Build the panel: the branch name as title, then one button per action
  expand(branchEl) {
    this.anchorEl = branchEl;
    this.panelEl = document.body.createDiv({ cls: "interface-tweaks-git-panel" });
    this.panelEl.createDiv({ text: `Branch: ${branchEl.textContent}` });

    const actionsEl = this.panelEl.createDiv({ cls: "interface-tweaks-git-actions" });
    for (const action of GIT_ACTIONS) {
      const actionEl = actionsEl.createEl("button");
      setIcon(actionEl.createSpan(), action.icon);
      actionEl.createSpan({ text: action.label });
      actionEl.addEventListener("click", () => this.run(action.command));
    }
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
    const styleClass = VIEWPORT_MARKER_STYLE_CLASS[this.plugin.settings.pdfViewportMarkerStyle] ?? VIEWPORT_MARKER_STYLE_CLASS.frame;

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
      markerEl.className = `${VIEWPORT_MARKER_CLASS} ${styleClass}`;
      const area = page.visibleArea ?? { minX: 0, minY: 0, maxX: pageWidth, maxY: pageHeight };
      markerEl.style.top = percentOf(area.minY, pageHeight);
      markerEl.style.height = percentOf(area.maxY - area.minY, pageHeight);
      // The bar takes its left edge and width from CSS; only the frame follows the width
      const isFrame = styleClass === VIEWPORT_MARKER_STYLE_CLASS.frame;
      markerEl.style.left = isFrame ? percentOf(area.minX, pageWidth) : "";
      markerEl.style.width = isFrame ? percentOf(area.maxX - area.minX, pageWidth) : "";
      placedEls.add(markerEl);
    }

    for (const markerEl of thumbnailViewEl.querySelectorAll(`.${VIEWPORT_MARKER_CLASS}`)) {
      if (!placedEls.has(markerEl)) markerEl.remove();
    }
  }
}

/* Minimap for notes (2026-12-01).

   A strip on the left or right edge (Side setting) of every note tab (Markdown view), in editing
   and in Reading view, like the minimap of Sublime Text or VS Code but on
   the left by default, where a PDF tab has its thumbnails. It is drawn on a <canvas>
   from the note's text: each source line is a bar as long as the line,
   wrapped onto more rows past MINIMAP_WRAP_CHARS the way the editor wraps a
   long paragraph. Headings, code blocks, quotes and callouts, and the
   frontmatter get their own colour, read from the theme's CSS variables, so
   the strip follows light and dark mode. A frame with the PDF marker's look
   covers the lines on screen, from the top line to the bottom one
   (minimapFrameHeight), and glides to a new place or size; a note just
   opened in the tab shows its frame only once in place (openingStep). Lines the note
   does not show (a collapsed callout's body, a folded heading or list,
   %% comments in Reading view) take no rows on the strip, so the strip
   matches the screen (NoteMinimaps.applyLayout). When the note is taller
   than the strip, the strip scrolls with the note (as in VS Code), so the
   frame always stays on it. A click centres the frame on the pointer;
   dragging moves the frame, and the note with it; the wheel over the strip
   scrolls the note. A label beside the strip names the heading above the
   pointer, and in editing mode a bar marks the text cursor's line.

   Place: the strip sits in the view's container (.workspace-leaf-content,
   position: relative in Obsidian 1.15.1 app.css), at the top and height of
   the view's content (.view-content). The content gets the strip's width
   as inline padding on the strip's side (paddingInlineStart or End), so no text is hidden under the strip: app.css
   gives a markdown view's .view-content padding: 0, which an inline style
   overrides, and box-sizing is border-box everywhere. The strip is not
   inside the content on purpose: the zoom button sets CSS zoom on every
   child of the content (ZoomButton.applyCssZoom), which would scale the
   strip past its reserved width.

   Which line is at the top of the tab:
   - Editing (Source and Live Preview): exact, from CodeMirror 6. The
     editor's EditorView is view.editor.cm (1.15.1 app.js: the Editor's
     init sets this.cm = t.cm). The document's visible height range starts
     at scrollDOM.scrollTop minus contentDOM.offsetTop; lineBlockAtHeight
     turns a height into a line block (a folded block spans several
     lines). Obsidian's own source-mode getScroll() measures the same way
     (app.js).
   - Reading view: exact once rendered. The scroll container is the
     renderer's previewEl (.markdown-preview-view), and the renderer's
     getScroll() returns the fractional source line at its top, counted
     over its sections, so a tall figure or formula does not throw it off;
     applyScroll(line) is the inverse (1.15.1 app.js; the view's own
     getScroll and applyScroll call these). Before the sections are
     measured getScroll returns null, and the scroll fraction times the
     number of source lines stands in. getScroll costs real work per call,
     so the "Reading view tracking" slider sets how often it runs while scrolling;
     in between the line is estimated (readingViewport).
   All are internal fields, checked before use: if an update renames them,
   that mode shows no frame (Reading view: falls back to the scroll
   fraction) and nothing breaks.

   When it updates:
   - text: the workspace "editor-change" event (app.js fires it when the
     editor's document changed) and the vault "modify" event read the text
     again once it has been still for MINIMAP_TEXT_DELAY_MS, so the lines
     are parsed once per change, never per keystroke or per frame;
   - another note in the tab, tabs opened, closed or moved, a popout
     opened or closed: "file-open", "layout-change", "active-leaf-change",
     "window-open", "window-close";
   - mode switch: MarkdownView.setMode ends by setting data-mode on the
     view's container (app.js), which a MutationObserver sees;
   - size: a ResizeObserver on the content and on the strip, which also
     catches a tab measured at 0 px while its popout was still being laid
     out;
   - theme: "css-change", which app.js fires when the theme, a snippet or
     dark/light mode changes; the colours are read again then;
   - scroll: the scroll events of the editor and of the Reading view;
   - text cursor: an editor update that set the selection (an
     EditorView.updateListener registered as an editor extension).
   Each of these only marks its tab as changed; one requestAnimationFrame
   then moves the frame and the canvas (both by transform), and paints the
   canvas again only when the lines or the size changed or the strip's own
   scroll left the painted margin (canvasPlacement); sizes are measured
   only then too (measureSize). Frames, observers, colours
   and pixel ratio come from the tab's own window, so a note in a popout
   works too (windowOf, WindowFrames).

   Header button: view.addAction (app.js: it puts a
   button.clickable-icon.view-action first among the header's actions) with
   lucide-layout-list, the icon of the PDF toolbar's sidebar toggle
   (app.js). While the strip shows, the button has is-active, the class the
   PDF toggle gets, which app.css colours with --icon-color-active. Hiding
   is per note and saved (NoteFlags, 2026-12-02; was per tab while
   Obsidian ran): a hidden note shows no strip in any tab, after a restart
   too; every other note shows it. */

const MARKDOWN_VIEW_TYPE = "markdown"; // MarkdownView's view type (1.15.1 app.js: var Zs="markdown")
const MINIMAP_CLASS = "interface-tweaks-minimap"; // the strip, styled by CSS_NOTE_MINIMAP
const MINIMAP_FRAME_CLASS = "interface-tweaks-minimap-frame";
const MINIMAP_CURSOR_CLASS = "interface-tweaks-minimap-cursor"; // the text cursor's line, editing mode only
const MINIMAP_LABEL_CLASS = "interface-tweaks-minimap-label"; // the heading label beside the strip
const MINIMAP_LABEL_SHOWN_CLASS = "interface-tweaks-minimap-label-shown";
const MINIMAP_OVER_FRAME_CLASS = "interface-tweaks-minimap-over-frame"; // pointer over the frame: grab cursor
const MINIMAP_DRAGGING_CLASS = "interface-tweaks-minimap-dragging"; // frame held: grabbing cursor
const MINIMAP_OPENING_CLASS = "interface-tweaks-minimap-opening"; // a new note: frame hidden until placed (openingStep)
// px per line for a wheel that reports lines (deltaMode 1); a chosen value, one wheel line of text
const MINIMAP_WHEEL_LINE_PX = 40;
// Time constant of the frame's glide (glideStep): 95% of the way in 210 ms (2026-12-02: was 50, smoother)
const MINIMAP_GLIDE_MS = 70;
const MINIMAP_GLIDE_SNAP_PX = 0.5; // closer than this, the glide ends on its target
// Longest time one glide step counts (glideStep): two frames at 60 fps, so a scroll from rest starts gently
const MINIMAP_GLIDE_MAX_STEP_MS = 34;
// Light end of the Reading view slider: an exact top line at most this often while scrolling (a chosen value)
const MINIMAP_TRACKING_MAX_INTERVAL_MS = 150;
// Canvas drawn this far above and below the strip (CSS px), so a scroll of up to this much needs no new paint; a chosen value
const MINIMAP_PAINT_MARGIN_PX = 400;
// The frame's CSS transition between two updates (CSS_NOTE_MINIMAP); a chosen value, a few frames at 60 fps
const MINIMAP_FRAME_TRANSITION_MS = 80;
const MINIMAP_ICON = "lucide-layout-list"; // the PDF toolbar's sidebar toggle icon (1.15.1 app.js)
const MINIMAP_BUTTON_TITLE = "Show or hide the minimap";
const MINIMAP_ACTIVE_CLASS = "is-active"; // app.css: .clickable-icon.is-active gets the active icon colour
const MINIMAP_MODE_ATTRIBUTE = "data-mode"; // set by MarkdownView.setMode (see above)
const MINIMAP_ROW_PX = 3; // height of one row of the strip (CSS px)
const MINIMAP_BAR_PX = 2; // height of a text bar in its row; the rest is the gap to the next row
const MINIMAP_WRAP_CHARS = 90; // characters per row; a longer line wraps onto more rows
const MINIMAP_MAX_INDENT = 45; // indent cap in characters, so a deeply indented line keeps room for its text
const MINIMAP_TAB_CHARS = 4; // a tab in the indent counts as this many characters
const MINIMAP_PAD_PX = 4; // free space left and right of the bars
const MINIMAP_EDGE_PX = 2; // the accent edge left of quote and callout lines
const MINIMAP_FRAME_MIN_PX = 6; // the frame never gets thinner, so it stays visible and easy to grab
const MINIMAP_TEXT_DELAY_MS = 300; // typing: the lines are read again once the text has been still this long
// Reads of a tab that still returns "" for a non-empty file, one per MINIMAP_TEXT_DELAY_MS (about 6 s in all)
const MINIMAP_EMPTY_READ_RETRIES = 20;
const MINIMAP_HEADING = /^#{1,6}\s/;
// A heading's leading #s and a closing run of #s, if any: not part of its label
const MINIMAP_HEADING_MARKS = /^#{1,6}\s+|\s+#+\s*$/g;
const MINIMAP_QUOTE = /^\s*>/; // a quote or a callout line (a callout is a quote that starts with [!type])
const MINIMAP_TOP_QUOTE = /^>/; // a top-level quote line (no indent), where a foldable callout and its body sit
// A collapsible callout's first line: "> [!type]+" or "> [!type]-" (data-callout-fold, 1.15.1 app.js)
const MINIMAP_CALLOUT_START = /^>\s*\[![^\]]+\]([+-])/;
const MINIMAP_FRONTMATTER_FENCE = /^---\s*$/; // first and last line of the frontmatter

/* How each kind of line is drawn: the theme variable of its colour, its
   opacity and its bar height. Plain text is fainter, so headings, code and
   callouts stand out; a heading's bar fills its whole row, like bold text.
   These opacities are the look at 100% of the text opacity slider, which
   scales them all (2026-12-01: default 30%, a subtler strip). */
const MINIMAP_LINE_LOOK = {
  text: { color: "--text-normal", alpha: 0.45, bar: MINIMAP_BAR_PX },
  heading: { color: "--text-accent", alpha: 1, bar: MINIMAP_ROW_PX },
  code: { color: "--code-normal", alpha: 0.45, bar: MINIMAP_BAR_PX },
  quote: { color: "--blockquote-border-color", alpha: 0.7, bar: MINIMAP_BAR_PX },
  frontmatter: { color: "--text-faint", alpha: 0.6, bar: MINIMAP_BAR_PX },
};
const MINIMAP_CODE_BAND = "--code-background"; // behind every line of a code block
const MINIMAP_EDGE_COLOR = "--blockquote-border-color"; // left edge of quote and callout lines
// Every theme variable the drawing reads (once per theme change; all checked in 1.15.1 app.css)
const MINIMAP_COLOR_VARIABLES = [
  ...new Set([...Object.values(MINIMAP_LINE_LOOK).map((look) => look.color), MINIMAP_CODE_BAND, MINIMAP_EDGE_COLOR]),
];

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/* Set one inline style only when it differs from the last value set here.
   Compared with that remembered value, not with el.style: the browser may
   store a value in another form (a long decimal rounded), which would
   look changed every time. Weak, so a removed element is not kept. */
const lastStyles = new WeakMap(); // element -> { property: value }
function setStyle(el, property, value) {
  let styles = lastStyles.get(el);
  if (!styles) {
    styles = {};
    lastStyles.set(el, styles);
  }
  if (styles[property] === value) return;
  styles[property] = value;
  el.style[property] = value;
}

/* The kind of every source line: a key of MINIMAP_LINE_LOOK, or "blank".
   Fences toggle code blocks (CODE_FENCE, as in scanExercises); a --- on the
   first line opens the frontmatter, the next --- closes it. */
function minimapKinds(sources) {
  let inCode = false;
  let inFrontmatter = false;
  return sources.map((source, index) => {
    if (index === 0 && MINIMAP_FRONTMATTER_FENCE.test(source)) {
      inFrontmatter = true;
      return "frontmatter";
    }
    if (inFrontmatter) {
      if (MINIMAP_FRONTMATTER_FENCE.test(source)) inFrontmatter = false;
      return "frontmatter";
    }
    if (CODE_FENCE.test(source)) {
      inCode = !inCode;
      return "code";
    }
    if (inCode) return "code";
    if (source.trim() === "") return "blank";
    if (MINIMAP_HEADING.test(source)) return "heading";
    if (MINIMAP_QUOTE.test(source)) return "quote";
    return "text";
  });
}

/* Read a note's text into the minimap's lines, once per text change.
   lines[i]: kind, indent and length in characters, and rows (how many strip
   rows line i fills). rowStart[i]: the row where line i starts;
   rowStart[lines.length] is the total number of rows, every line shown
   (NoteMinimaps.applyLayout gives hidden lines 0 rows). headings: the line
   and text of every heading, in order, for the hover label. callouts: the
   collapsible callouts, { start, end, fold } (header and last line, "+" or
   "-"). commentLines: the lines of %% comments, which Reading view does
   not show. */
function parseMinimap(text) {
  const sources = text.split("\n");
  const kinds = minimapKinds(sources);
  const rowStart = [0];
  const headings = [];
  const lines = sources.map((source, index) => {
    const leading = source.match(/^[ \t]*/)[0];
    const indent = Math.min(leading.replace(/\t/g, " ".repeat(MINIMAP_TAB_CHARS)).length, MINIMAP_MAX_INDENT);
    const length = source.trim().length;
    const rows = Math.max(1, Math.ceil(length / (MINIMAP_WRAP_CHARS - indent)));
    rowStart.push(rowStart[index] + rows);
    if (kinds[index] === "heading") headings.push({ line: index, text: source.replace(MINIMAP_HEADING_MARKS, "") });
    return { kind: kinds[index], indent, length, rows };
  });
  return { lines, rowStart, headings, callouts: minimapCallouts(sources, kinds), commentLines: minimapCommentLines(sources, kinds) };
}

/* The collapsible callouts: a top-level quote line "> [!type]+" or
   "> [!type]-" and the quote lines right after it. Nested ones (> > [!x])
   fold with their parent. */
function minimapCallouts(sources, kinds) {
  const callouts = [];
  for (let start = 0; start < sources.length; start++) {
    const match = kinds[start] === "quote" ? sources[start].match(MINIMAP_CALLOUT_START) : null;
    if (!match) continue;
    let end = start;
    while (end + 1 < sources.length && kinds[end + 1] === "quote" && MINIMAP_TOP_QUOTE.test(sources[end + 1])) end++;
    callouts.push({ start, end, fold: match[1] });
    start = end;
  }
  return callouts;
}

/* The lines of %% comments outside code and frontmatter: a line that is
   only %% opens or closes a block; a line that starts and ends with %% is
   a comment by itself. */
function minimapCommentLines(sources, kinds) {
  const comment = [];
  let inside = false;
  sources.forEach((source, index) => {
    if (kinds[index] === "code" || kinds[index] === "frontmatter") return;
    const trimmed = source.trim();
    const wholeLine = trimmed.length > 4 && trimmed.startsWith("%%") && trimmed.endsWith("%%");
    if (inside || trimmed.startsWith("%%")) comment.push(index);
    if (trimmed.startsWith("%%") && !wholeLine) inside = !inside;
    if (inside && trimmed.endsWith("%%") && trimmed.length > 2 && !trimmed.startsWith("%%")) inside = false;
  });
  return comment;
}

/* rowStart (see parseMinimap) with the given lines hidden: each takes 0
   rows, so the strip shows what the note shows */
function minimapRowStart(lines, hidden) {
  const rowStart = [0];
  lines.forEach((line, index) => rowStart.push(rowStart[index] + (hidden.has(index) ? 0 : line.rows)));
  return rowStart;
}

// The body lines of the collapsed callouts (its header stays); isCollapsed(callout) says which
function collapsedCalloutLines(callouts, isCollapsed) {
  const hidden = [];
  for (const callout of callouts) {
    if (!isCollapsed(callout)) continue;
    for (let line = callout.start + 1; line <= callout.end; line++) hidden.push(line);
  }
  return hidden;
}

// The text of the last heading at or above a fractional line, or null above the first one
function headingAbove(headings, linePos) {
  let found = null;
  for (const heading of headings) {
    if (heading.line > linePos) break;
    found = heading.text;
  }
  return found;
}

/* A position in the note as a fractional source line (12.5 = halfway
   through the 13th line, 0-based 12) -> a fractional row of the strip */
function rowAtLine(rowStart, linePos) {
  const lineCount = rowStart.length - 1;
  const clamped = clamp(linePos, 0, lineCount);
  const index = Math.min(Math.floor(clamped), lineCount - 1);
  return rowStart[index] + (clamped - index) * (rowStart[index + 1] - rowStart[index]);
}

// The inverse: a fractional row -> a fractional source line (binary search over rowStart)
function lineAtRow(rowStart, row) {
  const lineCount = rowStart.length - 1;
  const clamped = clamp(row, 0, rowStart[lineCount]);
  let low = 0;
  let high = lineCount - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (rowStart[middle] <= clamped) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }
  // A hidden line has 0 rows (applyLayout): its position is its start
  const span = rowStart[low + 1] - rowStart[low];
  return span > 0 ? low + (clamped - rowStart[low]) / span : low;
}

const minimapTotalPx = (rowStart) => rowStart[rowStart.length - 1] * MINIMAP_ROW_PX;

/* The frame's height (CSS px): the strip rows of the lines on screen, from
   line viewTop to line viewBottom, at least MINIMAP_FRAME_MIN_PX and at
   most the strip. 2026-12-02: it follows what the screen shows (a
   figure is one row, a page of text many), as the owner preferred; a hidden
   line takes 0 rows (applyLayout), so a collapsed callout or a fold does
   not stretch it; and it glides to a new height (draw), so a size change
   never pops. (A constant height, the share of the note the tab shows,
   was tried the same day and dropped: collapsed callouts and content that
   changed height made it cover lines not on screen.) */
function minimapFrameHeight(rowStart, viewTop, viewBottom, stripHeight) {
  const height = (rowAtLine(rowStart, viewBottom) - rowAtLine(rowStart, viewTop)) * MINIMAP_ROW_PX;
  return Math.min(Math.max(height, MINIMAP_FRAME_MIN_PX), stripHeight);
}

/* Where the strip shows the note when line viewTop (fractional) is at the
   top of the tab: offset = how far the strip's content is scrolled up, top
   and height = the frame on the strip, all in CSS px. The frame's top
   marks viewTop's row. The strip scrolls by the same fraction as the frame
   travels, so the frame's top on the strip is
   fraction * (min(strip, content) - frame). Near the note's end the visible
   lines may take fewer rows than the frame: its top is then held inside
   the strip. */
function minimapGeometry(rowStart, viewTop, frameHeight, stripHeight) {
  return minimapGeometryAt(rowStart, rowAtLine(rowStart, viewTop) * MINIMAP_ROW_PX, frameHeight, stripHeight);
}

// The same, from the frame's top in the strip's content (CSS px from its first row), as the glide gives it
function minimapGeometryAt(rowStart, contentTop, frameHeight, stripHeight) {
  const totalPx = minimapTotalPx(rowStart);
  const overflow = Math.max(totalPx - stripHeight, 0);
  const travel = totalPx - frameHeight;
  /* Exact, not whole px: the frame's top is taken from it, and a rounded
     offset made the frame step back and forth by up to 1 px while gliding
     (2026-12-02). The canvas paint rounds it to device px (draw). */
  const offset = travel > 0 ? clamp(contentTop / travel, 0, 1) * overflow : 0;
  const stripTravel = Math.max(Math.min(stripHeight, totalPx) - frameHeight, 0);
  return { offset, top: clamp(contentTop - offset, 0, stripTravel), height: frameHeight };
}

/* Where the taller canvas goes for strip offset `offset` (CSS px), when it
   was last painted around paintedOffset (null: never). paintAt: the offset
   to paint it around now (rounded to device px, so its bars stay sharp),
   or null when it still covers the strip: not forced, painted before, and
   less than MINIMAP_PAINT_MARGIN_PX away. shift: the translateY that puts
   the painted content in place, in whole device px. */
function canvasPlacement(paintedOffset, offset, ratio, force) {
  const toDevicePx = (px) => Math.round(px * ratio) / ratio;
  const covered = paintedOffset !== null && Math.abs(offset - paintedOffset) <= MINIMAP_PAINT_MARGIN_PX;
  const paintAt = force || !covered ? toDevicePx(offset) : null;
  return { paintAt, shift: toDevicePx((paintAt ?? paintedOffset) - offset) };
}

/* One step of the frame's glide (2026-12-02: the frame jittered on a
   fast scroll). The line at the top of the tab moves unevenly on the strip:
   a figure is one row but half the tab, and the editor and the Reading view
   correct the heights of lines they had only estimated a frame after
   drawing them, which pulls the top line back. Instead of jumping there,
   the frame covers the share 1 - e^(-elapsed / MINIMAP_GLIDE_MS) of the
   way each frame: the same speed at any frame rate, 95% of the way after
   3 * MINIMAP_GLIDE_MS. Within MINIMAP_GLIDE_SNAP_PX it arrives.
   The elapsed time is capped at MINIMAP_GLIDE_MAX_STEP_MS. 2026-12-02: a fast scroll from rest jumped on its first frame, because
   the time since the last draw was the whole pause, and the share of the
   way for it nearly all of it. */
function glideStep(current, target, elapsedMs) {
  const share = 1 - Math.exp(-Math.min(elapsedMs, MINIMAP_GLIDE_MAX_STEP_MS) / MINIMAP_GLIDE_MS);
  const next = current + (target - current) * share;
  return Math.abs(target - next) < MINIMAP_GLIDE_SNAP_PX ? target : next;
}

/* Dragging: the line the frame's top must show for the frame to sit at
   frameTop on the strip; the inverse of minimapGeometry. */
function lineForFrameTop(rowStart, frameTop, frameHeight, stripHeight) {
  const totalPx = minimapTotalPx(rowStart);
  const travel = totalPx - frameHeight;
  const stripTravel = Math.min(stripHeight, totalPx) - frameHeight;
  if (travel <= 0 || stripTravel <= 0) return 0;
  const fraction = clamp(frameTop / stripTravel, 0, 1);
  return lineAtRow(rowStart, (fraction * travel) / MINIMAP_ROW_PX);
}

/* Dragging: the strip's offset and the frame's place while the pointer
   holds the frame's top at frameTop. It is the placement minimapGeometry
   gives once the note has scrolled there (top = fraction * stripTravel,
   offset = fraction * overflow), computed from the pointer instead of the
   note's scroll, so the frame follows the pointer exactly. Measured from the
   note, it would lag a frame behind and wobble where CodeMirror estimates
   the height of lines it has not rendered yet. Null when nothing can move. */
function dragGeometry(rowStart, frameTop, frameHeight, stripHeight) {
  const totalPx = minimapTotalPx(rowStart);
  const stripTravel = Math.min(stripHeight, totalPx) - frameHeight;
  if (stripTravel <= 0) return null;
  const fraction = clamp(frameTop / stripTravel, 0, 1);
  const overflow = Math.max(totalPx - stripHeight, 0);
  return { offset: fraction * overflow, top: fraction * stripTravel, height: frameHeight };
}

// The CodeMirror fields the minimap reads (see above); missing after an update: no frame while editing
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

// A height in the editor's document (px from its first line) -> a fractional source line
function editorLineAtHeight(cm, height) {
  const block = cm.lineBlockAtHeight(Math.max(height, 0));
  const doc = cm.state.doc;
  const first = doc.lineAt(block.from).number - 1;
  const last = doc.lineAt(block.to).number - 1;
  const fraction = block.height > 0 ? clamp((height - block.top) / block.height, 0, 1) : 0;
  return first + fraction * (last - first + 1);
}

// The inverse: a fractional source line -> its height in the editor's document
function editorHeightAtLine(cm, linePos) {
  const doc = cm.state.doc;
  const clamped = clamp(linePos, 0, doc.lines);
  const index = Math.min(Math.floor(clamped), doc.lines - 1);
  const block = cm.lineBlockAt(doc.line(index + 1).from);
  const first = doc.lineAt(block.from).number - 1;
  const last = doc.lineAt(block.to).number - 1;
  return block.top + ((clamped - first) / (last - first + 1)) * block.height;
}

// Editing mode: the fractional source lines at the top and bottom of the tab (exact, see above)
function editorViewport(cm) {
  const docTop = cm.scrollDOM.scrollTop - cm.contentDOM.offsetTop;
  return {
    top: editorLineAtHeight(cm, docTop),
    bottom: editorLineAtHeight(cm, docTop + cm.scrollDOM.clientHeight),
  };
}

/* Reading view: the fractional source line at height y of the scroller's
   content, the way the renderer's getScroll walks its sections (1.15.1
   app.js): topSpace counts as part of the first section, a hidden section
   (folded under a heading, shown false) has no height, and a section's
   lines share its height evenly. null before the sections are measured. */
function readingLineAtHeight(renderer, y) {
  const sections = renderer?.sections;
  if (!Array.isArray(sections) || sections.length === 0) return null;
  let line = 0;
  let top = 0;
  for (let index = 0; index < sections.length; index++) {
    const section = sections[index];
    if (!section.computed) return null;
    const height = (section.shown ? section.height : 0) + (index === 0 ? renderer.topSpace || 0 : 0);
    if (y < top + height) return line + ((y - top) / height) * section.lines;
    line += section.lines;
    top += height;
  }
  return line; // below the last section
}

/* Reading view: the renderer's getScroll, the fractional source line at
   the top of the tab, counted over its sections (exact, see above); null
   before it has measured them, or when an update removed the method. */
function rendererTopLine(renderer) {
  const line = typeof renderer?.getScroll === "function" ? renderer.getScroll() : null;
  return typeof line === "number" && !isNaN(line) ? line : null;
}

// Reading view: the line at the top of the tab, by the scroll fraction until the renderer can tell it
function previewViewTop(renderer, lineCount) {
  const line = rendererTopLine(renderer);
  if (line !== null) return line;
  const { scrollTop, scrollHeight } = renderer.previewEl;
  return scrollHeight ? (scrollTop / scrollHeight) * lineCount : null;
}

/* Reading view between two exact reads (2026-12-02: the light side
   of the "Reading view tracking" slider). getScroll walks the rendered sections
   and measures the list items of the one at the top, every call; light
   mode calls it at most every few frames and, in between, moves the last
   exact line by the scroll since then, at the speed (source lines per px)
   measured between the last two exact reads. */
function estimateTrackedLine(sample, linesPerPx, scrollTop, lineCount) {
  return clamp(sample.line + (scrollTop - sample.scrollTop) * linesPerPx, 0, lineCount);
}

/* The speed for estimateTrackedLine from two exact reads, or null when
   they cannot give one: the scroll moved less than a px, or the line did
   not move the same way (the page was rendered again in between) */
function trackedLinesPerPx(previous, line, scrollTop) {
  const moved = scrollTop - previous.scrollTop;
  if (Math.abs(moved) < 1) return null;
  const rate = (line - previous.line) / moved;
  return rate > 0 ? rate : null;
}

/* Draw one source line on the strip, its first row at y = top (CSS px):
   the band of a code line, the edge of a quote line, then one bar per row,
   as long as the characters in that row. opacity (0 to 1, the text
   opacity slider) scales every alpha of MINIMAP_LINE_LOOK, the band and
   the edge alike. */
function paintMinimapLine(context, line, top, width, charPx, colors, opacity) {
  const height = line.rows * MINIMAP_ROW_PX;
  context.globalAlpha = opacity;
  if (line.kind === "code") {
    context.fillStyle = colors[MINIMAP_CODE_BAND];
    context.fillRect(0, top, width, height);
  }
  if (line.kind === "quote") {
    context.fillStyle = colors[MINIMAP_EDGE_COLOR];
    context.fillRect(0, top, MINIMAP_EDGE_PX, height);
  }

  const look = MINIMAP_LINE_LOOK[line.kind];
  if (look && line.length > 0) {
    context.globalAlpha = look.alpha * opacity;
    context.fillStyle = colors[look.color];
    const left = MINIMAP_PAD_PX + line.indent * charPx;
    const charsPerRow = MINIMAP_WRAP_CHARS - line.indent;
    for (let row = 0; row < line.rows; row++) {
      const chars = Math.min(line.length - row * charsPerRow, charsPerRow);
      context.fillRect(left, top + row * MINIMAP_ROW_PX, chars * charPx, look.bar);
    }
  }
  context.globalAlpha = 1;
}

/* Per-note on/off flags kept across restarts (2026-12-02): the paths
   of the notes that have a flag, saved in data.json under
   settings[NOTE_STATE_KEY][name]. They are not settings, so "Reset all"
   keeps them (InterfaceTweaksTab.resetAll). A renamed note keeps its flag,
   a deleted one loses it. Used by the minimap (hidden notes) and the
   paragraph numbers (notes with numbers on). */
const NOTE_STATE_KEY = "noteState";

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
    this.plugin.saveData(settings).catch((error) => console.error("Interface Tweaks: could not save", error));
  }
}

class NoteMinimaps {
  constructor(plugin) {
    this.app = plugin.app;
    this.plugin = plugin;
    this.enabled = false; // the settings toggle, set by setEnabled()
    // view -> its strip, button, listeners and parsed lines (see follow()): the note tabs being followed
    this.followed = new Map();
    // Notes whose strip the header button hid, saved; a renamed one stays hidden
    this.hiddenNotes = new NoteFlags(plugin, "minimapHidden", () => this.refreshVisibility());
    // Tabs to draw on the next frame of their window; the flag: repaint the canvas too, not only the frame
    this.frames = new WindowFrames((view, repaint) => this.draw(view, repaint));
    this.textChangedViews = new Set(); // tabs whose text is read again when the timer fires
    this.textTimer = null; // the pending text read, or null
    this.colors = new WeakMap(); // window -> theme variable -> colour; weak, so a closed popout is not kept

    const workspace = this.app.workspace;
    const onWorkspaceChange = () => this.refresh();
    plugin.registerEvent(workspace.on("layout-change", onWorkspaceChange));
    plugin.registerEvent(workspace.on("active-leaf-change", onWorkspaceChange));
    // A popout opened or closed: follow its note tabs, or drop them (see windowOf)
    plugin.registerEvent(workspace.on("window-open", onWorkspaceChange));
    plugin.registerEvent(workspace.on("window-close", onWorkspaceChange));
    plugin.registerEvent(
      workspace.on("file-open", (file) => {
        this.refresh();
        // The view may load the new file's text a moment after the event: read the tabs showing it again shortly
        for (const view of this.followed.keys()) {
          if (view.file === file) this.queueText(view);
        }
      })
    );
    plugin.registerEvent(
      workspace.on("editor-change", (editor, info) => {
        for (const view of this.followed.keys()) {
          if (view === info || view.editor === editor) this.queueText(view);
        }
      })
    );
    plugin.registerEvent(
      this.app.vault.on("modify", (file) => {
        for (const view of this.followed.keys()) {
          if (view.file === file) this.queueText(view);
        }
      })
    );
    plugin.registerEvent(
      workspace.on("css-change", () => {
        this.colors = new WeakMap();
        for (const view of this.followed.keys()) this.markChanged(view, true);
      })
    );
    /* updateListener runs after every update of an editor (1.15.1 app.js);
       here it serves two jobs for the tab with that editor:
       - a new note loaded: read its text now. 2026-12-02: the strip
         showed up a moment after the note. MarkdownView.setViewData(data,
         true) gives a new file to every mode, and the source mode builds a
         new editor state holding the text and installs it with
         cm.setState, which sends no update; the "file-open" fallback then
         read it only after MINIMAP_TEXT_DELAY_MS. The same set() then
         dispatches two updates with effects only (scroll to the top), so
         an update whose document is another object than the last one seen,
         with no change in it, is a document replaced wholesale. Its text is
         read from that document: the editor gets it in the Reading view
         too, and getViewData() may still return the old note there until
         the Reading view's own set() runs (both 1.15.1 app.js).
       - the text cursor moved (selectionSet: one of the update's
         transactions set the selection): move the cursor marker;
       - a heading or a list folded or unfolded (foldedRanges returns a new
         set): lay the strip out again (relayout). */
    plugin.registerEditorExtension(
      EditorView.updateListener.of((update) => {
        if (!this.enabled) return;
        for (const [view, state] of this.followed) {
          if (state.cm !== update.view) continue;
          const replaced = !update.docChanged && state.cmDoc !== null && update.state.doc !== state.cmDoc;
          state.cmDoc = update.state.doc;
          if (replaced) {
            this.readText(state, update.state.doc.toString(), true);
            continue;
          }
          if (update.selectionSet) this.markChanged(view, false);
          // A heading or list folded or unfolded: a new set of folded ranges (foldedRanges)
          if (foldedRanges && foldedRanges(update.state) !== foldedRanges(update.startState)) this.relayout(view);
        }
      })
    );
  }

  /* The settings toggle. On: follow every note tab and apply the width (the
     slider may have changed). Off: remove every strip, button, listener,
     observer, pending frame and timer, and give back the reserved width. */
  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      for (const view of [...this.followed.keys()]) this.unfollow(view);
      this.frames.cancelAll();
      if (this.textTimer !== null) window.clearTimeout(this.textTimer);
      this.textTimer = null;
      this.colors = new WeakMap();
      return;
    }
    this.refresh();
    for (const state of this.followed.values()) this.applyVisibility(state);
  }

  // Follow the note tabs open now, drop the ones that closed, read the text of a tab showing another note
  refresh() {
    if (!this.enabled) return;
    const views = this.app.workspace
      .getLeavesOfType(MARKDOWN_VIEW_TYPE)
      .map((leaf) => leaf.view)
      // A tab not shown yet holds a placeholder view until it is opened (then layout-change runs this again)
      .filter((view) => view instanceof MarkdownView);

    for (const view of [...this.followed.keys()]) {
      if (!views.includes(view)) this.unfollow(view);
    }
    for (const view of views) {
      const state = this.followed.get(view);
      if (!state) {
        this.follow(view);
      } else if (
        state.cm !== this.editorOf(view) ||
        state.previewEl !== this.previewElOf(view) ||
        state.win !== windowOf(view.containerEl)
      ) {
        // The editor or the Reading view was replaced, or the tab moved to another window: start over
        this.unfollow(view);
        this.follow(view);
      } else if (state.path !== (view.file?.path ?? null)) {
        this.readText(state);
      }
    }
  }

  // The tab's CodeMirror EditorView, or null (see above)
  editorOf(view) {
    const cm = view.editor?.cm;
    return isUsableEditor(cm) ? cm : null;
  }

  // The Reading view's scroll container, or null (see above)
  previewElOf(view) {
    return view.previewMode?.renderer?.previewEl ?? null;
  }

  // Add a tab's strip, header button, listeners and observers
  follow(view) {
    const cm = this.editorOf(view);
    const previewEl = this.previewElOf(view);
    const win = windowOf(view.containerEl); // the main window or a popout: its frames, observers and style
    const stripEl = view.containerEl.createDiv({ cls: MINIMAP_CLASS });
    const state = {
      view,
      win,
      cm,
      previewEl,
      renderer: view.previewMode?.renderer ?? null, // the Reading view's renderer: getScroll, applyScroll
      stripEl,
      canvasEl: stripEl.createEl("canvas"),
      cursorEl: stripEl.createDiv({ cls: MINIMAP_CURSOR_CLASS }), // under the frame, so the frame stays readable
      frameEl: stripEl.createDiv({ cls: MINIMAP_FRAME_CLASS }),
      // Beside the strip, not in it: the strip is narrow and clips what overflows it
      labelEl: view.containerEl.createDiv({ cls: MINIMAP_LABEL_CLASS }),
      buttonEl: view.addAction(MINIMAP_ICON, MINIMAP_BUTTON_TITLE, () => this.toggleView(view)),
      // One abort() removes every DOM listener below (MDN: addEventListener, option signal)
      abort: new AbortController(),
      resizeObserver: new win.ResizeObserver(() => this.markChanged(view, true)),
      modeObserver: new win.MutationObserver(() => this.onModeChange(view)),
      // A callout, heading or list folded or unfolded in the note (see onFoldChange)
      foldObserver: new win.MutationObserver((mutations) => this.onFoldChange(view, mutations)),
      // The content's inline paddings to give back; the strip's side gets its width
      padding: { start: view.contentEl.style.paddingInlineStart, end: view.contentEl.style.paddingInlineEnd },
      path: null, // the note whose lines are parsed
      parsed: null, // parseMinimap() of its text
      emptyReads: 0, // reads in a row that found "" in a non-empty file (see readText)
      text: null, // the text parsed last, so an unchanged read is skipped (see readText)
      geometry: null, // the strip's offset and frame as last drawn; null without a frame
      paintedOffset: null, // the strip offset the canvas was painted around (see draw)
      size: null, // { top, width, height } of the strip in CSS px, measured on a repaint (measureSize)
      stripClientTop: null, // the strip's top in the window (getBoundingClientRect), or null: measure on use (stripY)
      // Reading view's last exact viewport: { time, top, bottom, scrollTop } (readingViewport)
      trackSample: null,
      trackRate: null, // source lines per scrolled px between the last two exact reads, or null
      settleTimer: null, // the exact read due once a light-mode scroll stops, or null
      cmDoc: cm?.state.doc ?? null, // the editor's document last seen, to spot a new note loaded (see the constructor)
      // Callouts folded or unfolded by a click, as seen in the note: header line -> collapsed (see scanCallouts)
      calloutFolds: new Map(),
      hiddenKey: "", // the hidden lines the strip is laid out with, as text (see applyLayout)
      shownTop: null, // the frame's top in the strip's content as shown, gliding toward the top line (see draw)
      frameHeight: null, // the frame's height as shown, gliding toward the rows on screen (minimapFrameHeight)
      glideTime: null, // when the glide last moved (performance.now, ms)
      glideMode: null, // the mode the glide ran in; a switch jumps
      opening: null, // a new note's step until its frame shows (openingStep), or null
      // While dragging: { grab, height, frameTop } (see onPointerDown); null otherwise
      drag: null,
    };

    const signal = state.abort.signal;
    const onScroll = () => this.markChanged(view, false);
    if (cm) cm.scrollDOM.addEventListener("scroll", onScroll, { signal, passive: true });
    if (previewEl) previewEl.addEventListener("scroll", onScroll, { signal, passive: true });
    stripEl.addEventListener("pointerdown", (event) => this.onPointerDown(state, event), { signal });
    stripEl.addEventListener("pointermove", (event) => this.onPointerMove(state, event), { signal });
    for (const type of ["pointerup", "pointercancel"]) {
      stripEl.addEventListener(type, () => this.onPointerUp(state), { signal });
    }
    stripEl.addEventListener("pointerleave", () => this.onPointerLeave(state), { signal });
    // passive: false, or preventDefault is ignored (MDN: addEventListener, option passive)
    stripEl.addEventListener("wheel", (event) => this.onWheel(state, event), { signal, passive: false });
    /* A tab laid out after it is followed (a popout being created) is first
       measured at 0 px and not drawn; the observer fires again once the
       content gets its height, or the strip its width from the CSS. */
    state.resizeObserver.observe(view.contentEl);
    state.resizeObserver.observe(stripEl);
    state.modeObserver.observe(view.containerEl, { attributes: true, attributeFilter: [MINIMAP_MODE_ATTRIBUTE] });
    // Old values too, so a change can be tested for is-collapsed added or removed
    state.foldObserver.observe(view.contentEl, {
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
      attributeOldValue: true,
    });

    this.followed.set(view, state);
    this.readText(state);
    this.applyVisibility(state);
  }

  // Remove everything follow() added and give back the content's padding
  unfollow(view) {
    const state = this.followed.get(view);
    if (state.settleTimer !== null) state.win.clearTimeout(state.settleTimer);
    state.abort.abort();
    state.resizeObserver.disconnect();
    state.modeObserver.disconnect();
    state.foldObserver.disconnect();
    state.stripEl.remove();
    state.labelEl.remove();
    state.buttonEl.remove();
    view.contentEl.style.paddingInlineStart = state.padding.start;
    view.contentEl.style.paddingInlineEnd = state.padding.end;
    this.followed.delete(view);
    this.frames.forget(view);
    this.textChangedViews.delete(view);
  }

  // The header button: show or hide the strip of this tab's note, in every tab that has it
  toggleView(view) {
    const path = view.file?.path;
    if (!path) return;
    this.hiddenNotes.toggle(path);
    this.refreshVisibility();
  }

  refreshVisibility() {
    for (const state of this.followed.values()) this.applyVisibility(state);
  }

  // True when the tab's note is one whose strip was hidden
  isHidden(view) {
    return !!view.file && this.hiddenNotes.has(view.file.path);
  }

  // Show the strip and reserve its width, or hide it and give the width back; the button follows
  applyVisibility(state) {
    const hidden = this.isHidden(state.view);
    state.stripEl.style.display = hidden ? "none" : "";
    // The strip's side gets its width, the other side its own padding back (the Side setting may have changed)
    const stripSide = this.plugin.settings.minimapSide === "right" ? "end" : "start";
    for (const side of ["start", "end"]) {
      const reserved = !hidden && side === stripSide;
      const property = side === "start" ? "paddingInlineStart" : "paddingInlineEnd";
      state.view.contentEl.style[property] = reserved ? `${this.plugin.settings.minimapWidth}px` : state.padding[side];
    }
    state.buttonEl.classList.toggle(MINIMAP_ACTIVE_CLASS, !hidden);
    state.drag = null;
    this.hideLabel(state);
    if (!hidden) this.markChanged(state.view, true);
  }

  /* Parse the tab's text now (getViewData: the editor's text, or the
     Reading view's). 2026-12-01: a tab in a popout being created is
     followed before its note is loaded, so getViewData() returns "" and the
     strip stayed blank (1 line parsed, 131 in the same note in the main
     window). An empty read of a file that is not empty on disk is therefore
     read again shortly, up to MINIMAP_EMPTY_READ_RETRIES times. text: the
     note's text when the caller already has it (a new note loaded into
     the editor, see the constructor). newDocument: that text is a note
     just loaded, so its strip opens (openingStep) even when the path is
     the one parsed last. 2026-12-02: after a click in the file
     explorer, Reading view showed a frame over most of the strip until a
     scroll. The explorer calls openFile and, without waiting for it,
     setActiveLeaf; loadFile sets view.file before it reads the text
     (1.15.1 app.js), so "file-open" ran readText with the new path and
     the old note's text, and the new text then came as the same note:
     drawn at once from an emptied Reading view (see openingStep). */
  readText(state, text = state.view.getViewData(), newDocument = false) {
    const path = state.view.file?.path ?? null;
    // Typing reads the same text twice (editor-change, then the autosave's modify): parse it once
    if (text !== "" && text === state.text && path === state.path) {
      state.emptyReads = 0;
      return;
    }
    const otherNote = path !== state.path;
    state.path = path;
    state.text = text;
    state.parsed = parseMinimap(text);
    if (otherNote) state.calloutFolds.clear(); // those were another note's callouts
    state.hiddenKey = ""; // the new parse shows every line: lay it out again
    this.scanCallouts(state, this.modeOf(state));
    this.applyLayout(state);
    const fileHasText = (state.view.file?.stat?.size ?? 0) > 0;
    if (text === "" && fileHasText && state.emptyReads < MINIMAP_EMPTY_READ_RETRIES) {
      state.emptyReads++;
      this.queueText(state.view);
    } else {
      state.emptyReads = 0;
    }
    // Frame hidden until its restored scroll is in place (openingStep)
    if (otherNote || newDocument) {
      state.opening = "load";
      state.stripEl.classList.add(MINIMAP_OPENING_CLASS);
    }
    // Another note in the tab: it may be one whose strip is hidden (applyVisibility also asks for a draw)
    if (otherNote) {
      this.applyVisibility(state);
    } else {
      this.markChanged(state.view, true);
    }
  }

  // Read the tab's text again once it has been still for MINIMAP_TEXT_DELAY_MS (one timer for all tabs)
  queueText(view) {
    if (!this.followed.has(view)) return;
    this.textChangedViews.add(view);
    if (this.textTimer !== null) window.clearTimeout(this.textTimer);
    this.textTimer = window.setTimeout(() => {
      this.textTimer = null;
      for (const changedView of this.textChangedViews) {
        const state = this.followed.get(changedView);
        if (state) this.readText(state);
      }
      this.textChangedViews.clear();
    }, MINIMAP_TEXT_DELAY_MS);
  }

  // Ask for the tab's strip to be drawn on the next frame of its window; repaint: the canvas too, not only the frame
  markChanged(view, repaint) {
    const state = this.followed.get(view);
    if (state) this.frames.request(state.win, view, repaint);
  }

  // "source", "preview", or null when that mode's internal fields are missing
  modeOf(state) {
    const mode = state.view.getMode();
    if (mode === "source" && state.cm) return "source";
    if (mode === "preview" && state.previewEl) return "preview";
    return null;
  }

  /* Lay the strip out as the note shows now: the lines the mode hides
     (hiddenLines) take 0 rows (2026-12-02: with collapsed callouts
     the frame covered lines that were not on screen). Returns true when
     the layout changed; the caller then repaints. */
  applyLayout(state) {
    const mode = this.modeOf(state);
    const hidden = this.hiddenLines(state, mode);
    const key = [...hidden].sort((a, b) => a - b).join(",");
    if (key === state.hiddenKey) return false;
    state.hiddenKey = key;
    state.parsed.rowStart = minimapRowStart(state.parsed.lines, hidden);
    return true;
  }

  /* The source lines the note does not show in this mode:
     - Reading view: the body of a collapsed callout, the sections under a
       folded heading (shown false), and %% comments;
     - Live Preview: the body of a collapsed callout and the editor's folds
       (headings and lists);
     - Source mode: the editor's folds only (callouts are plain text). */
  hiddenLines(state, mode) {
    const hidden = new Set();
    const add = (lines) => lines.forEach((line) => hidden.add(line));
    const { parsed } = state;
    if (mode === "preview" || this.isLivePreview(state, mode)) {
      add(collapsedCalloutLines(parsed.callouts, (callout) => this.calloutCollapsed(state, callout)));
    }
    if (mode === "preview") {
      add(parsed.commentLines);
      add(this.readingHiddenSectionLines(state));
    }
    if (mode === "source") add(this.editorFoldedLines(state));
    return hidden;
  }

  // Live Preview, not plain Source mode: CodeMirror's container has is-live-preview (1.15.1 app.css)
  isLivePreview(state, mode) {
    return mode === "source" && !!state.cm.dom.closest(".markdown-source-view")?.classList.contains("is-live-preview");
  }

  /* Whether a callout is collapsed: as last seen in the note (scanCallouts),
     else as its source says ("-" starts collapsed). A callout not drawn yet
     (Reading view and the editor draw only near the screen) has the state
     it will be drawn with. */
  calloutCollapsed(state, callout) {
    return state.calloutFolds.get(callout.start) ?? callout.fold === "-";
  }

  /* Read the collapsed state of the callouts the note shows now: the
     .callout elements with data-callout-fold, collapsed with is-collapsed
     (1.15.1 app.js), each matched to its header line (calloutLine). */
  scanCallouts(state, mode) {
    const containerEl = mode === "preview" ? state.previewEl : state.cm?.contentDOM;
    if (!containerEl) return;
    for (const calloutEl of containerEl.querySelectorAll(".callout[data-callout-fold]")) {
      const line = this.calloutLine(state, mode, calloutEl);
      if (line !== null) state.calloutFolds.set(line, calloutEl.classList.contains("is-collapsed"));
    }
  }

  /* The header line of a drawn callout, or null (a nested one: it folds
     with its parent). Reading view: the renderer's section that holds it
     directly, its first line counted over the sections before it (as
     getScroll counts). Live Preview: CodeMirror's position of the element
     (EditorView.posAtDOM). */
  calloutLine(state, mode, calloutEl) {
    let line = null;
    if (mode === "preview") {
      let start = 0;
      for (const section of state.renderer?.sections ?? []) {
        if (section.el === calloutEl.parentElement) {
          line = start;
          break;
        }
        start += section.lines;
      }
    } else {
      try {
        line = state.cm.state.doc.lineAt(state.cm.posAtDOM(calloutEl)).number - 1;
      } catch (error) {
        return null; // an element CodeMirror does not map
      }
    }
    // Only the header of a top-level collapsible callout
    return state.parsed.callouts.some((callout) => callout.start === line) ? line : null;
  }

  // Reading view: the lines of the sections a folded heading hides (shown false, 1.15.1 app.js)
  readingHiddenSectionLines(state) {
    const lines = [];
    let start = 0;
    for (const section of state.renderer?.sections ?? []) {
      if (section.shown === false) for (let line = start; line < start + section.lines; line++) lines.push(line);
      start += section.lines;
    }
    return lines;
  }

  /* The editor's folded lines: each folded range (foldedRanges) starts at
     the end of the line that stays (a heading, a list item) and hides the
     lines after it up to its end */
  editorFoldedLines(state) {
    if (!foldedRanges || !state.cm) return [];
    const lines = [];
    const doc = state.cm.state.doc;
    foldedRanges(state.cm.state).between(0, doc.length, (from, to) => {
      const first = doc.lineAt(from).number; // 1-based number of the kept line = 0-based index of the next
      const last = doc.lineAt(to).number - 1;
      for (let line = first; line <= last; line++) lines.push(line);
    });
    return lines;
  }

  // Something in the note folded or unfolded: read the callouts again, lay the strip out again
  relayout(view) {
    const state = this.followed.get(view);
    if (!state?.parsed) return;
    const mode = this.modeOf(state);
    this.scanCallouts(state, mode);
    if (this.applyLayout(state)) this.markChanged(view, true);
  }

  /* A class changed in the note: lay out again only when is-collapsed came
     or went (a callout, a heading or a list folded in the note), not for
     the many other class changes of the editor */
  onFoldChange(view, mutations) {
    const folded = mutations.some((mutation) => {
      const was = (mutation.oldValue ?? "").split(" ").includes("is-collapsed");
      return was !== mutation.target.classList?.contains("is-collapsed");
    });
    if (!folded) return;
    this.relayout(view);
    // Reading view may mark the sections a heading hides (shown) after the class: look once more on the next frame
    const state = this.followed.get(view);
    state?.win.requestAnimationFrame(() => this.relayout(view));
  }

  /* The mode changed (data-mode): each mode draws its own callouts with
     their default state, so the states seen in the other one are dropped */
  onModeChange(view) {
    const state = this.followed.get(view);
    if (!state) return;
    state.calloutFolds.clear();
    this.relayout(view);
    this.markChanged(view, false);
  }

  // The element that scrolls the note in this mode
  scrollerOf(state, mode) {
    return mode === "source" ? state.cm.scrollDOM : state.previewEl;
  }

  // The fractional source lines at the top and bottom of the tab, or null; exact: no estimate (a new text or size)
  viewportOf(state, mode, exact) {
    if (mode === "source") return editorViewport(state.cm);
    if (mode === "preview") return this.readingViewport(state, exact);
    return null;
  }

  /* Reading view's lines at the top and bottom of the tab, read exactly at
     most once per interval set by the "Reading view tracking" slider (0%:
     every frame; 100%: MINIMAP_TRACKING_MAX_INTERVAL_MS) and estimated in
     between (estimateTrackedLine moves the top; the bottom keeps its
     distance from it). An estimate also books one exact read for when the
     scroll stops, so the frame never rests on an estimate. Editing mode
     needs none of this: CodeMirror keeps its line heights in memory, so its
     exact read costs next to nothing (2026-12-02: the slider stays
     for Reading view only). */
  readingViewport(state, exact) {
    const lineCount = state.parsed.lines.length;
    const { scrollTop, scrollHeight } = state.previewEl;
    const now = state.win.performance.now();
    const intervalMs = (this.plugin.settings.minimapTrackingLightness / 100) * MINIMAP_TRACKING_MAX_INTERVAL_MS;
    const last = state.trackSample;
    if (exact || !last || now - last.time >= intervalMs) {
      const viewport = this.readingExactViewport(state);
      if (!viewport) return null;
      if (last) state.trackRate = trackedLinesPerPx(last, viewport.top, scrollTop) ?? state.trackRate;
      state.trackSample = { time: now, line: viewport.top, span: viewport.bottom - viewport.top, scrollTop };
      return viewport;
    }
    this.settleLater(state, intervalMs);
    // No speed measured yet: the note's average (source lines per px of its whole height)
    const fallbackRate = scrollHeight > 0 ? lineCount / scrollHeight : 0;
    const top = estimateTrackedLine(last, state.trackRate ?? fallbackRate, scrollTop, lineCount);
    return { top, bottom: Math.min(top + last.span, lineCount) };
  }

  /* Reading view's exact top and bottom lines, or null before the renderer
     can tell. The bottom: from the sections (readingLineAtHeight), or the
     top plus the share of the note the tab shows when they are not
     measured yet. */
  readingExactViewport(state) {
    const lineCount = state.parsed.lines.length;
    const { scrollTop, clientHeight, scrollHeight } = state.previewEl;
    const top = previewViewTop(state.renderer, lineCount);
    if (top === null) return null;
    const measuredBottom = readingLineAtHeight(state.renderer, scrollTop + clientHeight);
    const bottom = measuredBottom ?? top + (scrollHeight > 0 ? (clientHeight / scrollHeight) * lineCount : 0);
    // measured: false when the bottom is the scroll-fraction stand-in (openingStep waits for the render then)
    return { top, bottom, measured: measuredBottom !== null };
  }

  // Draw once more after intervalMs without a new estimate: that draw reads the line exactly
  settleLater(state, intervalMs) {
    if (state.settleTimer !== null) state.win.clearTimeout(state.settleTimer);
    state.settleTimer = state.win.setTimeout(() => {
      state.settleTimer = null;
      this.markChanged(state.view, false);
    }, intervalMs);
  }

  /* Place the strip over the content's height, move the frame and the
     cursor marker, and paint the canvas when asked or when the size or the
     strip's scroll changed */
  draw(view, repaint) {
    const state = this.followed.get(view);
    if (!state || !state.parsed || this.isHidden(view)) return;
    const { frameEl, canvasEl } = state;
    if (repaint || !state.size) this.measureSize(state);
    if (!state.size) return; // a tab in the background has no size
    const { width, height } = state.size;

    const mode = this.modeOf(state);
    const opening = state.opening !== null; // a new note: exact reads, and the frame snaps (openingStep)
    const viewport = this.viewportOf(state, mode, repaint || opening);
    const { rowStart } = state.parsed;
    const hasView = viewport !== null;
    // While dragging, the frame sits where the pointer holds it (see dragGeometry)
    const dragged = state.drag && hasView ? dragGeometry(rowStart, state.drag.frameTop, state.drag.height, height) : null;
    const targetTop = rowAtLine(rowStart, viewport?.top ?? 0) * MINIMAP_ROW_PX;
    const targetHeight = minimapFrameHeight(rowStart, viewport?.top ?? 0, viewport?.bottom ?? 0, height);
    const modeChanged = mode !== state.glideMode;
    this.glide(state, targetTop, targetHeight, {
      /* The top jumps on a new text or size, a mode switch, a drag; the
         height on a mode switch; both while a new note opens, so it shows
         with its own size, not the last note's growing into it */
      jumpTop: repaint || modeChanged || !!dragged || opening,
      jumpHeight: modeChanged || opening,
      holdHeight: !!dragged, // under the pointer the frame keeps the size it was grabbed with
    });
    state.glideMode = mode;
    // The glide goes on from where the pointer left the frame, so a release does not move it
    if (dragged) state.shownTop = dragged.top + dragged.offset;
    const measured = minimapGeometryAt(rowStart, state.shownTop, state.frameHeight, height);
    const geometry = dragged ?? measured;
    state.geometry = hasView ? geometry : null;
    /* Each style written only when it changed: a write, even of the same
       value, makes the browser check the frame's style again, and this
       runs every frame of a scroll. A transform, not top: it moves by
       fractions of a px without a new layout (the CSS gives the frame its
       own layer). */
    setStyle(frameEl, "display", hasView ? "" : "none");
    setStyle(frameEl, "transform", `translateY(${geometry.top}px)`);
    setStyle(frameEl, "height", `${geometry.height}px`);

    /* The canvas holds the strip's content from paintedOffset - margin to
       paintedOffset + height + margin. It is painted again only when asked,
       resized, or scrolled more than the margin away from paintedOffset;
       otherwise a transform moves it, by whole device px so its bars stay
       sharp (the frame is off by at most half of one). */
    const ratio = this.pixelRatio(state);
    const canvasHeight = height + 2 * MINIMAP_PAINT_MARGIN_PX;
    const mustPaint = repaint || this.canvasSizeChanged(state, width, canvasHeight);
    const placement = canvasPlacement(state.paintedOffset, geometry.offset, ratio, mustPaint);
    if (placement.paintAt !== null) {
      state.paintedOffset = placement.paintAt;
      this.paint(state, width, canvasHeight, placement.paintAt - MINIMAP_PAINT_MARGIN_PX);
    }
    setStyle(canvasEl, "transform", `translateY(${placement.shift}px)`);
    this.placeCursor(state, mode, state.paintedOffset - placement.shift);
    if (opening) this.openingStep(state, mode, viewport);
  }

  /* A new note in the tab, shown only once in place (2026-12-02:
     going back to a note showed the strip at the top, then moving to where
     the note had been scrolled; and the frame changed size right after
     every switch, gliding from the last note's height). Obsidian restores a
     note's scroll after loading its text: the leaf's setViewState awaits
     view.setState, which loads the text (setViewData, where readText sees
     the new note), then calls setEphemeralState({ scroll }) (1.15.1
     app.js). Editing mode scrolls there in CodeMirror's next measure
     (applyScroll: scrollIntoView, then scrollTop in a nested
     requestMeasure, all in the same measure pass), an animation frame that
     may run after this draw's; Reading view scrolls once its render is
     done (applyScrollDelayed -> renderer.onRendered). So while opening the
     frame is hidden (MINIMAP_OPENING_CLASS; the lines show), every draw snaps
     (draw), and each draw takes one step:
     - "load", the first draw: wait for the restore. Reading view with a
       render pending: behind Obsidian's own scroll callback (onRendered
       runs its callbacks in order); otherwise the next frame, which comes
       after CodeMirror's measure of this one. While the text is still ""
       (a note still loading, readText reads it again), wait for it here:
       the text's arrival draws again (2026-12-02: a new tab in
       Reading view showed the empty strip, then a frame over the whole
       strip until a scroll. Read before its first render, the Reading
       view has no sections and scrolls no further than it shows, so the
       fallback in readingExactViewport puts the bottom line at the note's
       end; once the strip is shown, nothing draws again when that render
       ends).
     - "restore": the scroll is in place and this draw snapped to it. Show
       the frame one frame later, not now: a transition takes its duration
       from the style after the change (CSS Transitions 1, "Starting of
       transitions"), so removing the class along with a snap would slide
       the frame there after all. Except in Reading view when this draw's
       viewport is not measured (readingExactViewport fell back to the
       scroll fraction) and a render is pending again: wait for that render
       once more ("remeasure"), then go on. 2026-12-02: after every
       switch the frame was about twice too tall until a scroll. The
       renderer can mark every section unmeasured right after a render it
       completed and render once more: its clear(), run on every note
       loaded, zeroes renderedWidth, so the next renderer.onResize (the
       workspace's requestResize, a 0 ms timer) runs resetCompute and
       queueRender (1.15.1 app.js); nothing draws the strip again when
       that render ends.
     - "reveal": show it.
     The renderer's rendered and onRendered are internal: without them,
     the next frame. */
  openingStep(state, mode, viewport) {
    // Draw again once a pending Reading view render ends; false (nothing booked) when none is pending
    const afterRender = () => {
      const renderer = state.renderer;
      const renderPending =
        mode === "preview" && Array.isArray(renderer?.rendered) && typeof renderer.onRendered === "function";
      if (renderPending) renderer.onRendered(() => this.markChanged(state.view, false));
      return renderPending;
    };
    if (state.opening === "load") {
      if (state.emptyReads > 0) return; // still loading (see above)
      state.opening = "restore";
      if (!afterRender()) this.markChanged(state.view, false);
    } else if (state.opening === "restore" && viewport?.measured === false && afterRender()) {
      state.opening = "remeasure";
    } else if (state.opening === "restore" || state.opening === "remeasure") {
      state.opening = "reveal";
      this.markChanged(state.view, false);
    } else {
      state.opening = null;
      state.stripEl.classList.remove(MINIMAP_OPENING_CLASS);
    }
  }

  /* Place the strip over the content and measure both. Only on a repaint
     (a resize, a new text, the theme, showing the strip), never per scroll
     frame: a scroll changes no size, and reading one makes the browser lay
     out the page in the middle of the editor's own work on that thread. */
  measureSize(state) {
    const contentEl = state.view.contentEl;
    const height = contentEl.offsetHeight;
    state.stripEl.style.top = `${contentEl.offsetTop}px`; // the strip sits where the content starts
    state.stripEl.style.height = `${height}px`;
    const width = state.stripEl.clientWidth;
    // A tab in the background measures 0: measured again on the next draw
    state.size = width && height ? { top: contentEl.offsetTop, width, height } : null;
    state.stripClientTop = null; // its place in the window too: measured again on the next pointer event (stripY)
  }

  /* One glide step of the frame's shown top and height toward their
     targets (CSS px, see glideStep); while either has not arrived, ask for
     the next frame. jumpTop, jumpHeight: go straight there (as on the first
     draw); holdHeight: keep the height (while dragging). */
  glide(state, targetTop, targetHeight, { jumpTop, jumpHeight, holdHeight }) {
    const now = state.win.performance.now();
    const elapsed = state.glideTime === null ? 0 : now - state.glideTime;
    state.glideTime = now;
    const step = (shown, target, jump) => (jump || shown === null ? target : glideStep(shown, target, elapsed));
    state.shownTop = step(state.shownTop, targetTop, jumpTop);
    if (!holdHeight) state.frameHeight = step(state.frameHeight, targetHeight, jumpHeight);
    const moving = state.shownTop !== targetTop || (!holdHeight && state.frameHeight !== targetHeight);
    if (moving) this.markChanged(state.view, false);
  }

  /* Editing mode: a bar over the rows of the text cursor's line
     (selection.main.head: the moving end of the main selection, CodeMirror
     6). Hidden in the Reading view, and when the parsed text is behind the
     editor's (it is read again MINIMAP_TEXT_DELAY_MS after typing stops). */
  placeCursor(state, mode, offset) {
    const { cursorEl, cm } = state;
    const { rowStart } = state.parsed;
    const line = mode === "source" ? cm.state.doc.lineAt(cm.state.selection.main.head).number - 1 : -1;
    if (line < 0 || line >= rowStart.length - 1) {
      setStyle(cursorEl, "display", "none");
      return;
    }
    // Runs every frame of a scroll: each style written only when it changed (setStyle)
    setStyle(cursorEl, "display", "");
    setStyle(cursorEl, "top", `${rowStart[line] * MINIMAP_ROW_PX - offset}px`);
    setStyle(cursorEl, "height", `${(rowStart[line + 1] - rowStart[line]) * MINIMAP_ROW_PX}px`);
  }

  // The canvas is sized in device pixels, so it is sharp on a HiDPI screen (MDN: Window.devicePixelRatio)
  pixelRatio(state) {
    return state.win.devicePixelRatio || 1;
  }

  canvasSizeChanged(state, width, height) {
    const ratio = this.pixelRatio(state);
    return state.canvasEl.width !== Math.round(width * ratio) || state.canvasEl.height !== Math.round(height * ratio);
  }

  // Paint the strip's content from offset px down, height px tall (offset may be below 0: blank above the first row)
  paint(state, width, height, offset) {
    const { canvasEl } = state;
    const ratio = this.pixelRatio(state);
    // Setting a size clears the canvas and its transform, so only when it changed
    if (canvasEl.width !== Math.round(width * ratio)) canvasEl.width = Math.round(width * ratio);
    if (canvasEl.height !== Math.round(height * ratio)) canvasEl.height = Math.round(height * ratio);
    const context = canvasEl.getContext("2d");
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0); // draw in CSS px
    context.clearRect(0, 0, width, height);

    const colors = this.themeColors(state);
    const opacity = this.plugin.settings.minimapTextOpacity / 100;
    const charPx = (width - 2 * MINIMAP_PAD_PX) / MINIMAP_WRAP_CHARS;
    const { lines, rowStart } = state.parsed;
    const bottomRow = (offset + height) / MINIMAP_ROW_PX;
    // Only the lines on the strip: from the one at its top edge to the last one starting above its bottom
    const firstLine = Math.floor(lineAtRow(rowStart, offset / MINIMAP_ROW_PX));
    for (let index = firstLine; index < lines.length && rowStart[index] < bottomRow; index++) {
      if (rowStart[index + 1] === rowStart[index]) continue; // a hidden line (applyLayout) has no rows to draw
      paintMinimapLine(context, lines[index], rowStart[index] * MINIMAP_ROW_PX - offset, width, charPx, colors, opacity);
    }
  }

  /* The theme's colours in the tab's window, read once per theme change
     (MDN: getComputedStyle(el).getPropertyValue("--name")). A popout gets
     its styles copied in as it opens (app.js), so a read with a variable
     still empty is not kept: the next paint reads again. */
  themeColors(state) {
    const cached = this.colors.get(state.win);
    if (cached) return cached;
    const style = state.win.getComputedStyle(state.stripEl);
    const colors = Object.fromEntries(MINIMAP_COLOR_VARIABLES.map((name) => [name, style.getPropertyValue(name).trim()]));
    if (Object.values(colors).every((value) => value !== "")) this.colors.set(state.win, colors);
    return colors;
  }

  /* Scroll the note so a fractional source line is at the top of the tab.
     Reading view: the renderer's applyScroll, the inverse of its getScroll
     (1.15.1 app.js: it sets previewEl.scrollTop at once and returns false
     before its sections are measured); the scroll fraction stands in when
     it cannot. */
  scrollToLine(state, linePos) {
    const mode = this.modeOf(state);
    if (mode === "source") {
      state.cm.scrollDOM.scrollTop = state.cm.contentDOM.offsetTop + editorHeightAtLine(state.cm, linePos);
    } else if (mode === "preview") {
      const applied = typeof state.renderer?.applyScroll === "function" && state.renderer.applyScroll(linePos);
      if (!applied) {
        state.previewEl.scrollTop = (linePos / state.parsed.lines.length) * state.previewEl.scrollHeight;
      }
      // The line is known exactly here: light mode estimates from it, not from the line before the jump
      if (applied) {
        const span = state.trackSample?.span ?? 0; // the bottom keeps its last distance from the top
        state.trackSample = { time: state.win.performance.now(), line: linePos, span, scrollTop: state.previewEl.scrollTop };
      }
    }
  }

  /* The pointer's height on the strip, in CSS px from its top. The strip's
     place in the window is measured on the first pointer event after the
     sizes (measureSize, on a resize or a new text) and reused on every
     pointer move after it, which then needs no layout read; a press
     (fresh) measures it again, so a click or a drag is exact even after
     the pane moved without changing size. */
  stripY(state, event, fresh = false) {
    if (fresh || state.stripClientTop === null) state.stripClientTop = state.stripEl.getBoundingClientRect().top;
    return event.clientY - state.stripClientTop;
  }

  /* Press on the frame: start dragging it from where it was grabbed. Press
     elsewhere: centre the frame on the pointer at once and keep dragging
     from its middle. 2026-12-02: the press used to scroll to the line
     drawn under the pointer; in a note longer than the strip, the strip
     shows only the part around the frame, so each click moved the note by
     at most one strip of lines. Now a press and a drag share one mapping
     (the strip's height stands for the whole note, like a scrollbar), so a
     click reaches any part of the note and the first move does not jump. */
  onPointerDown(state, event) {
    if (event.button !== 0 || !state.geometry) return;
    event.preventDefault(); // no text selection, no focus taken from the editor
    const y = this.stripY(state, event, true);
    const { top, height } = state.geometry;
    const onFrame = y >= top && y <= top + height;
    const grab = onFrame ? y - top : height / 2;
    state.drag = { grab, height, frameTop: top };
    state.stripEl.classList.add(MINIMAP_DRAGGING_CLASS);
    if (!onFrame) this.dragTo(state, y);
    // Moves outside the strip keep coming here until the button is released (MDN: setPointerCapture)
    state.stripEl.setPointerCapture(event.pointerId);
  }

  // Drag the frame, or show which cursor a press would get; the heading label follows the pointer either way
  onPointerMove(state, event) {
    if (!state.geometry) return;
    const y = this.stripY(state, event);
    if (state.drag) {
      this.dragTo(state, y);
    } else {
      const { top, height } = state.geometry;
      state.stripEl.classList.toggle(MINIMAP_OVER_FRAME_CLASS, y >= top && y <= top + height);
    }
    this.showLabel(state, y);
  }

  // Put the frame's top under the pointer, minus the grab, and scroll the note to match
  dragTo(state, y) {
    const { drag } = state;
    drag.frameTop = y - drag.grab;
    const line = lineForFrameTop(state.parsed.rowStart, drag.frameTop, drag.height, state.size?.height ?? 0);
    this.scrollToLine(state, line);
    // A scroll already at the note's end fires no scroll event; the frame still follows the pointer
    this.markChanged(state.view, false);
  }

  // Released: the frame goes back to showing the note's measured viewport
  onPointerUp(state) {
    if (!state.drag) return;
    state.drag = null;
    state.stripEl.classList.remove(MINIMAP_DRAGGING_CLASS);
    this.markChanged(state.view, false);
  }

  // The pointer left the strip (during a drag, only once the button is released: pointer capture)
  onPointerLeave(state) {
    if (state.drag) return;
    state.stripEl.classList.remove(MINIMAP_OVER_FRAME_CLASS);
    this.hideLabel(state);
  }

  /* The wheel over the strip scrolls the note, as over the note itself.
     deltaMode says the unit of deltaY: px, lines or pages (MDN:
     WheelEvent.deltaMode). Ctrl + wheel is left alone: it is the zoom
     (ZoomButton, and Obsidian's own). */
  onWheel(state, event) {
    const mode = this.modeOf(state);
    if (!mode || event.ctrlKey) return;
    event.preventDefault();
    const scrollEl = this.scrollerOf(state, mode);
    const unitPx = [1, MINIMAP_WHEEL_LINE_PX, scrollEl.clientHeight][event.deltaMode] ?? 1;
    scrollEl.scrollTop += event.deltaY * unitPx;
  }

  /* The label beside the strip: the last heading at or above the line
     under the pointer, so a click's target is known before the click.
     Hidden above the first heading. Its top is the pointer's height; the
     CSS puts it beside the strip and centres it on that height. */
  showLabel(state, y) {
    const { labelEl, geometry, parsed } = state;
    const line = lineAtRow(parsed.rowStart, (y + geometry.offset) / MINIMAP_ROW_PX);
    const text = headingAbove(parsed.headings, line);
    if (text === null) {
      this.hideLabel(state);
      return;
    }
    if (labelEl.textContent !== text) labelEl.textContent = text;
    labelEl.style.top = `${state.size.top + clamp(y, 0, state.size.height)}px`;
    labelEl.classList.add(MINIMAP_LABEL_SHOWN_CLASS);
  }

  hideLabel(state) {
    state.labelEl.classList.remove(MINIMAP_LABEL_SHOWN_CLASS);
  }
}

/* Paragraph numbers (2026-12-01). The look is CSS_PARAGRAPH_NUMBERS.

   Numbering: Reading view renders only the blocks near the viewport and
   detaches the rest (see "Side figures fully rendered" in the header), so a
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
    plugin.registerEvent(this.app.metadataCache.on("changed", (file, data) => this.refreshEditors(file, data)));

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
