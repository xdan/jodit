# Changelog

> **Tags:**
>
> - :boom: [Breaking Change]
> - :rocket: [New Feature]
> - :bug: [Bug Fix]
> - :memo: [Documentation]
> - :house: [Internal]
> - :nail_care: [Polish]

## 4.22.5

#### :bug: Bug Fix

- Formatting now applies to the selected text when the editor runs in an iframe inside a shadow root ([#1927](https://github.com/xdan/jodit/issues/1927), [#1928](https://github.com/xdan/jodit/pull/1928)).

## 4.22.4

#### :bug: Bug Fix

- Corrected the Ukrainian tooltips for increasing and decreasing indentation ([#1919](https://github.com/xdan/jodit/pull/1919)).

## 4.22.3

#### :bug: Bug Fix

- Indent and outdent now work on multi-line selections when both `iframe` and `editHTMLDocumentMode` are enabled ([#1885](https://github.com/xdan/jodit/issues/1885), [#1904](https://github.com/xdan/jodit/pull/1904)).

## 4.22.2

#### :bug: Bug Fix

- Applying image properties now preserves custom dimensions when the image loads again ([#1886](https://github.com/xdan/jodit/issues/1886), [#1900](https://github.com/xdan/jodit/pull/1900)).

## 4.22.1

#### :bug: Bug Fix

- In Safari, replacing editor content in a shadow root now falls back to the native selection when the browser returns stale range boundaries. Reported by a Jodit OEM customer.
- Autofocus now preserves focus in external fields, including fields in the same shadow root ([#1897](https://github.com/xdan/jodit/pull/1897)).
- When `enter: 'br'`, group orphaned list items in a list while preserving surrounding text and line breaks ([#1890](https://github.com/xdan/jodit/pull/1890)).

#### :house: Internal

- Update the LESS parser used by the development tools ([#1867](https://github.com/xdan/jodit/pull/1867)) and refresh development dependencies and CI tooling ([#1893](https://github.com/xdan/jodit/pull/1893), [#1894](https://github.com/xdan/jodit/pull/1894)).

Thanks @brendon and @aksbhaskar for the editor fixes.

## 4.22.0

#### :rocket: New Feature

- Add `link.list` to offer a searchable list of links in the URL field. [Configuration](src/plugins/link/README.md#list) ([#1855](https://github.com/xdan/jodit/pull/1855)).
- Add `table.leaveStylesToPage` to let the host page style editor tables. [Table plugin](src/plugins/table/README.md) ([#1856](https://github.com/xdan/jodit/pull/1856)).

#### :bug: Bug Fix

- When inserting a table column, preserve header cells and copy the selected column’s appearance across row spans. In tables with consistent explicit widths, make room for the new column proportionally ([#1854](https://github.com/xdan/jodit/pull/1854), [#1875](https://github.com/xdan/jodit/pull/1875), [#1877](https://github.com/xdan/jodit/pull/1877)).
- Avoid repeating an input’s label as a tooltip and preserve external accessible labels when updating the input ([#1872](https://github.com/xdan/jodit/pull/1872)).

#### :house: Internal

- Keep the first-run dialog from taking focus in headless Firefox tests ([#1880](https://github.com/xdan/jodit/pull/1880)).

Thanks @brendon for these contributions.

## 4.21.2

#### :rocket: New Feature

- Add `Create.inertHTML(html)` for plugins that need to inspect or clean markup before displaying it. It returns the body of a temporary document without a window. Callers apply cleanup explicitly. [Create module](src/core/create/README.md#parsing-html-before-insertion)

#### :house: Internal

- When packaging Jodit PRO, set the minimum compatible Jodit version to the core version used for that build. Previously the published dependency range always started at 4.0.1.

## 4.21.1

#### :bug: Bug Fix

- Keep the Update button's text styling when editing a link ([#1851](https://github.com/xdan/jodit/pull/1851)).
- Avoid inserting a visible space when moving the caret out of inline formatting with the right arrow key ([#1857](https://github.com/xdan/jodit/pull/1857)).

Thanks [@brendon](https://github.com/brendon).

## 4.21.0

#### :rocket: New Feature

- [#1802](https://github.com/xdan/jodit/issues/1802) A horizontal line is selected whole, as an image is. A click on a line, or an arrow key that comes to one, selects it with a frame, and the click opens the new `hr` popup with Delete. With a line selected, Delete and Backspace remove only the line, Enter adds an empty paragraph after it and Shift+Enter one before it, and typing starts a new paragraph after it. The arrow keys no longer stop beside a line, where typing started a stray paragraph. A line in a list item or a table cell, and an editor with `enter: 'br'`, keep the old arrow keys. A selection of a single line no longer opens the selection toolbar.
- [#1830](https://github.com/xdan/jodit/pull/1830), [#1780](https://github.com/xdan/jodit/issues/1780) Clean paste preserves merged table cells, image descriptions, link targets and styled bold/italic text, including nested resets; configure retained attributes with `pasteKeepAttributes`.
- [#1832](https://github.com/xdan/jodit/pull/1832), [#1785](https://github.com/xdan/jodit/issues/1785) Set `link.selectKeepOtherClassNames: true` to preserve classes not offered by a select-mode link form; the default remains unchanged.
- [#1844](https://github.com/xdan/jodit/pull/1844), [#1843](https://github.com/xdan/jodit/issues/1843) Configure special-character picker columns with `specialCharactersColumns`; invalid values fall back to 17 for layout and navigation.

Thanks [@brendon](https://github.com/brendon).

#### :boom: Breaking Change

- Horizontal-rule selection now has its own popup and keyboard handling; integrations that customized selection toolbars for a single horizontal rule should configure `popup.hr` instead. Clean paste now retains the documented formatting and attributes; set `pasteKeepAttributes: ['src', 'href', 'rel', 'content']` to retain the earlier attribute list.

#### :memo: Documentation

- Remove the unsupported Internet Explorer 11 compatibility claim; use a supported modern browser with Jodit 4.

## 4.20.5

#### :bug: Bug Fix

- Preserve nested markup and icon-only links when changing their URL, and update an existing link when selecting a document instead of inserting a nested link.
- Add opt-in `link.contentMode: 'html'` with synchronous cleaning before insertion; active document elements, event handlers and executable URLs are removed or neutralized even when the clean-html plugin is disabled.
- Add all-icons dialog screenshots in light and dark themes.

## 4.20.4

#### :bug: Bug Fix

- Restore the speech recognition toolbar icon in light and dark themes and add strict screenshot coverage for both themes.

## 4.20.3

#### :bug: Bug Fix

- [#1831](https://github.com/xdan/jodit/pull/1831), [#1784](https://github.com/xdan/jodit/issues/1784) Backspace and Delete over a whole formatted word preserve its formatting for the next letter. Links, noneditable elements and temporary wrappers are not carried into the typing position. Thanks [@brendon](https://github.com/brendon).
- [#1836](https://github.com/xdan/jodit/pull/1836), [#1834](https://github.com/xdan/jodit/issues/1834) An anchor counts as content even without text, so the placeholder disappears when it is the only content in the editor.
- [#1837](https://github.com/xdan/jodit/pull/1837), [#1835](https://github.com/xdan/jodit/issues/1835) Toolbar selects follow `allowTabNavigation`, with the same tabindex on their button and trigger as other toolbar buttons.
- [#1839](https://github.com/xdan/jodit/pull/1839), [#1838](https://github.com/xdan/jodit/issues/1838) The file browser preview removes its loader and shows navigation when an image fails to load; the image's alt text is the file name.
- [#1842](https://github.com/xdan/jodit/pull/1842), [#1841](https://github.com/xdan/jodit/issues/1841) Choosing a style on an empty line no longer leaves an invisible text node after the formatted element, which could make Right or End move the caret out of the formatting.

## 4.20.2

#### :bug: Bug Fix

- [#1827](https://github.com/xdan/jodit/pull/1827) Toolbar buttons expose `aria-pressed` only when their control has `isActive`, `tags` or `css`; selects and action buttons have none. The surrounding list item no longer has it. Custom toolbar controls that set `state.activated` through `update` also need `isActive` to retain toggle semantics. For styles on the wrapper, use `.jodit-toolbar-button_activated_true`; read `aria-pressed` from the nested button.
- [#1829](https://github.com/xdan/jodit/pull/1829) Color swatches and Remove are native buttons, with the current color exposed as pressed. Arrow keys follow the palette's layout in LTR and RTL, and Enter or Space applies a color. Custom styles or integrations selecting swatches as `span` elements should use `.jodit-color-picker__color-item` instead.

- [#1824](https://github.com/xdan/jodit/pull/1824) Pasted anchors with names already in use get the next free suffix, and links in the same paste follow the copy. This includes a DOM anchor returned by `processPaste`, with either `id` or the older `name` attribute. Thanks [@brendon](https://github.com/brendon).
- [#1825](https://github.com/xdan/jodit/pull/1825) Anchor markers stay within editors with the anchor plugin enabled; another editor on the page with the plugin disabled no longer shows them.
- [#1826](https://github.com/xdan/jodit/pull/1826) Anchor markers use the registered anchor icon and the theme's icon color, including the dark theme, with a default color in iframe mode.
- [#1828](https://github.com/xdan/jodit/pull/1828) Toolbar selects announce both their control and current value, such as "Font size, 16px", and update the name as the caret moves.

## 4.20.1

#### :bug: Bug Fix

- [#1815](https://github.com/xdan/jodit/issues/1815) Accessibility: items of a toolbar list drawn by a template (the Paragraph list) are named by their text ("Heading 1", "Quote"), not by their tag, and a labelled input takes its label as `aria-label`, so the link form's and the image properties dialog's fields have names. Thanks [@brendon](https://github.com/brendon).
- [#1816](https://github.com/xdan/jodit/issues/1816) A tap on an image on an iPad, which sends no `click`, shows the resize handles as a click does.
- [#1817](https://github.com/xdan/jodit/issues/1817) The link form's URL field is a `type="url"` input, so touch keyboards leave the address as typed, with no capital letter or autocorrection; addresses without a scheme and anchors still go in.

## 4.20.0

#### :rocket: New Feature

- [#1715](https://github.com/xdan/jodit/issues/1715) Anchors: the new `anchor` plugin's Insert anchor button puts `<a id="name"></a>` at the caret, refusing a name with spaces or one already used. Each anchor shows as a marker in the editor only, and a click on it opens a form to rename the anchor, which updates the links to it, or to remove it. Older empty `<a name>` anchors count too and keep `name`. The link popup's URL field lists the document's anchors in a dropdown under "On this page", and picking one fills in its `#name`. Thanks [@brendon](https://github.com/brendon).
- The default toolbar gains the Insert anchor button, in the `insert` group, so every editor with the default `buttons` shows it. `removeButtons: ['anchor']` leaves it out.
- Empty `<a id>` and `<a name>` anchors already in a document now show a marker in the editor, and a click on one opens the anchor form. `disablePlugins: ['anchor']` leaves them as they were.
- [#1752](https://github.com/xdan/jodit/issues/1752) Upload and file browser handlers get `items`, one `{ file, isImage, name }` object per file. `uploader.process` and servers can answer with `items` instead of `files` and `isImages`. Thanks @brendon.
- [#1741](https://github.com/xdan/jodit/issues/1741) A button in an element's popup (cells, image, media, link, the selection toolbar) leaves that popup open beside its element and closes only the list it opened; the popup still closes on a click outside, on a key that moves the caret off the element and when a button removes the element. The new option `toolbarInlineKeepOpen` (default `true`) turns it off.

#### :boom: Breaking Change

- Inline popups no longer close after one of their buttons runs. Set `toolbarInlineKeepOpen: false` to get the old behaviour, where every button fired `closeAllPopups`.

#### :house: Internal

- [#1752](https://github.com/xdan/jodit/issues/1752) Deprecated: `files`, `isImages` and `fileNames` in the data upload and file browser handlers get. Use `items`. They will be removed in 5.0. Until then they win over `items` while `files` is set, so a handler that edits `items` and passes the data on to a default handler deletes `files` first. Thanks @brendon.

#### :bug: Bug Fix

- [#1768](https://github.com/xdan/jodit/issues/1768) A double click past the end of a line, or a drag from there to the start of the next, no longer selects only the line break (the caret goes to the end of the line and the selection toolbar does not open), and a drag that does not pass a video or iframe on its own line leaves it out; a selected video gets the selection tint over its own box.

## 4.19.14

#### :bug: Bug Fix

- Security: an SVG animation could write a `javascript:` URL into a link after the sanitizer had run. `<svg><a><animate attributeName="href" values="javascript:…">` passed `safeHTML`, which checked only the static URL attributes, and a click on the link ran the script in Chromium and Safari (CWE-79, stored XSS in the default configuration). The `values`, `from`, `to` and `by` of `<animate>`, `<set>`, `<animateMotion>` and `<animateTransform>` now go through the same scheme check and are dropped when one of them holds a dangerous URL. Reported by David Vieira Kurz (HiSolutions AG), GHSA-6wrw-v5gj-6xg7.
- Security: `extendLang()` merged a language pack with `Object.assign` and no key filter, so a pack parsed from untrusted JSON with a `__proto__` key wrote into `Object.prototype` (CWE-1321). The keys `__proto__`, `constructor` and `prototype` are skipped on both levels, as `set()` and `Jodit.configure()` already did; the helper is also reachable as `Jodit.extendLang`. Reported by zx, GHSA-6gxg-6pj3-m22j.
- ESM build: a language file whose dictionary holds a `default` entry (`no.js`, "Standard") was taken for a module, so the Norwegian pack was replaced by that string, and the `default` of a CommonJS pack a plugin imports overwrote the translation. Both now unwrap a module only when `default` is a dictionary.

## 4.19.12

#### :bug: Bug Fix

- [#1804](https://github.com/xdan/jodit/issues/1804) A drag over a table nested in a cell keeps the browser's own selection and marks the cell that holds the nested table, and releasing the mouse over the nested table still opens the cells popup; a cell Firefox selects whole is cleared instead of removed. Thanks @brendon.
- [#1803](https://github.com/xdan/jodit/issues/1803) An arrow key with the caret directly in the editor, beside a horizontal line, no longer adds a paragraph at the top.
- [#1807](https://github.com/xdan/jodit/issues/1807) The empty line the HR command and the add-new-line bar add gets a `<br>`, as Enter's does, so it keeps its height once the caret leaves it.
- [#1809](https://github.com/xdan/jodit/issues/1809) A wrapped iframe, video or audio shows in the editor where its line aligns it (`text-align: center/right`), as in the saved HTML.
- [#1811](https://github.com/xdan/jodit/issues/1811) Tooltips show for a toolbar placed outside the editor with the `toolbar` option.
- [#1812](https://github.com/xdan/jodit/issues/1812) Popups, dialogs and messages keep the page's text colour, weight, line height and alignment out; content with no style of its own now gets a normal line height and `text-align: start`.

## 4.19.11

#### :bug: Bug Fix

- Security: `isHtmlFromWord` and `isHTML`, which run on every paste, used regexes that backtracked quadratically on crafted clipboard HTML (a long run of `<meta` or `<a`), so a 256 KB paste froze the tab for half a minute (CWE-1333, ReDoS). Both are single `indexOf` scans now, as are the other tag searches on the paste and value paths: the `<meta>` and Word wrapper clean-up, the selection marker, temporary element, media and iframe wrapper removal, the iframe document marker clean-up, `trim` and the `mso-` style filter. Reported by Jiawei Guo.

## 4.19.10

#### :bug: Bug Fix

- [#1783](https://github.com/xdan/jodit/issues/1783) Deleting a selection that starts or ends in a table cell keeps the space left at the cell's edge visible, as a deletion inside a block already did, also around a nested table and in the block the selection reached into. Thanks @brendon.

## 4.19.9

#### :bug: Bug Fix

- [#1792](https://github.com/xdan/jodit/issues/1792) `inView` goes by the document's `scroll-padding-top` and `scroll-padding-bottom` (in pixels or percent), as `scrollIntoView` already does, so a caret under a fixed bar on such a page is scrolled into view. Thanks @brendon.
- [#1790](https://github.com/xdan/jodit/issues/1790) A digit key held with Shift is matched by its key code, so the list shortcuts (Ctrl+Shift+7, Ctrl+Shift+8) work on Windows, where Shift sends the symbol as the key. A hotkey registered on the shifted symbol itself (`ctrl+shift+&`) now has to be written with the digit. Thanks @brendon.
- [#1796](https://github.com/xdan/jodit/issues/1796) `insertNode` removes the invisible character left beside an inserted block (hr, table, list), which showed as an empty line until the next clean-up. Thanks @brendon.
- [#1788](https://github.com/xdan/jodit/issues/1788) The font size select shows the editor's own size until there is a selection, and keeps the size of the last selection after it is gone, as the font select does. The icon button stays unpressed without a selection. Thanks @brendon.
- [#1794](https://github.com/xdan/jodit/issues/1794) Shift+Enter brings the caret's own line into view, not the line above it. Thanks @brendon.

## 4.19.8

#### :rocket: New Feature

- `uploader.promptOnExists` (on by default): when the connector answers `409`, an uploaded name is already taken (the `error` value of `saveSameFileNameStrategy`; jodit-nodejs 2.1.1, PHP 3.0.61, jodit-python), the uploader asks for another name in a prompt and sends the file again under it, before the error handler gets a say. `uploader.promptOnExistsSuggestName(name)` fills the prompt in (default: the same name), Cancel drops the file, a batch is sent again one file at a time so only the taken names ask. Requested by Kevin Sormann (li-life web+it).
- A refused upload reaches the error handler as an `UploadError`: `message` is the connector's text as before, plus `answer`, `code` (`data.code`), the sent `files` and `retry(plan)` to send them again with other files or extra request fields such as `onExists: 'replace'`, without running `beforeUpload` twice. The file browser's data provider throws an `AnswerError` with `answer` and `code` for its requests.
- `uploader.beforeUpload` may return a promise, and may hand back the files to send instead of the dropped ones (renamed, or some left out) or `{ files, data }` that also adds fields to the request. Returning `false` still cancels.

#### :bug: Bug Fix

- `Ajax` dropped the body of a connector answer sent with a status outside `successStatuses` (403, 409) and rejected with the reason phrase, so the file browser and uploader showed "Forbidden" or "Conflict" instead of the connector's own message. An answer whose body is the JSON envelope (`{"success": false, "data": {"code", "messages"}}`) is now resolved whatever the status and judged by `success` and `data.code`; only a body that is not such an envelope (an HTML error page) still rejects with the status text. Groundwork for the Finder dialog on an uploaded name that is already taken (connectors answer 409 since jodit-nodejs 2.1.1 and PHP 3.0.61).

## 4.19.7

#### :bug: Bug Fix

- [#1774](https://github.com/xdan/jodit/issues/1774) A drag from a table cell let go outside the table ends there: the editor is unlocked, the cells stay marked with their popup open, and moving over the table afterwards marks nothing.
- [#1778](https://github.com/xdan/jodit/issues/1778) A drag across table cells marks them as soon as the mouse enters another cell, and no resize handle shows during the drag.
- [#1757](https://github.com/xdan/jodit/issues/1757) Tables in the editor's starting value get their resize handles at once, not after the first edit. Readonly editors show no handle.
- [#1770](https://github.com/xdan/jodit/issues/1770) A click to the right of a table row puts the caret at the end of that row, as Word does, instead of after the table.
- [#1772](https://github.com/xdan/jodit/issues/1772) Subscript on superscript text (and the reverse) replaces the one with the other instead of nesting them.
- [#1775](https://github.com/xdan/jodit/issues/1775) Delete in an empty line puts the caret at the start of the next line.
- [#1781](https://github.com/xdan/jodit/issues/1781) Delete or Backspace beside an inline element that holds a block joins the lines, as the browsers do.
- [#1522](https://github.com/xdan/jodit/issues/1522) Deleting a selection that leaves a space at the edge of the text keeps the space visible, which also keeps the space a Vietnamese IME (EVKey) replaces a letter next to.
- [#1006](https://github.com/xdan/jodit/issues/1006) Safari: the Enter or Backspace that ends an IME composition (Japanese, Chinese, Korean) is left to the input method instead of adding a paragraph or deleting a character.
- The select plugin's listeners are removed on destruct (they were re-added by mistake).

#### :house: Internal

- Column and table edge resize writes only the changed widths while dragging.
- The image caption popup test waits for the reopened popup instead of a fixed delay.

Thanks to Brendon Muir for all of the above.

## 4.19.6

#### :rocket: New Feature

- [#1712](https://github.com/xdan/jodit/issues/1712) `link.processTypedLink` (off by default) makes a link out of an address as it is typed, once Space, Enter or Tab follows it: a URL with a scheme, `www.`, an email address (`mailto:`) and a bare domain whose ending is a two-letter one, a common generic one or one listed in `link.typedLinkTlds`; endings in `link.typedLinkFileEndings` (`md`, `zip`, ...) stay text. The link is its own history step, so Undo or Backspace straight after takes it off and keeps the text. Thanks to Brendon Muir.

#### :bug: Bug Fix

- Backspace right after a link, bold text or any inline element followed by a non-breaking space at the end of a line removed the element's last letter instead of the space; Delete before one did the same.

## 4.19.5

#### :bug: Bug Fix

- Insert file with text selected now makes the selected text the link, as the Link button does, instead of replacing it with the file's name or URL; this covers the popup's URL tab, the file browser and uploads. With nothing selected the name or the URL is the text, as before.

## 4.19.4

#### :house: Internal

- 4.19.1 to 4.19.3 did not publish: the Firefox skip of the image caption click test matched on a user agent the test harness fakes; it now uses a feature check.

## 4.19.3

#### :house: Internal

- 4.19.2 was tagged with a formatting error in a test and did not publish; this is the same change.

## 4.19.2

#### :house: Internal

- The image caption test that opens the popup after a click is skipped in Firefox, where the synthetic press does not move the focus off the caption in CI; it still runs in Chrome and WebKit.

## 4.19.1

#### :house: Internal

- The image caption test that opens the popup after a click waits for the popup instead of a fixed delay, which the CI Firefox jobs of the PRO release missed.

## 4.19.0

#### :rocket: New Feature

- [#1714](https://github.com/xdan/jodit/issues/1714) Image captions: a Caption button in the image popup and a checkbox in the image properties dialog wrap the image in `<figure>` with an editable `<figcaption>`. The tags are configurable with `imageCaption.wrapper`, `inner` and `caption`. Thanks [@brendon](https://github.com/brendon).
- [#1713](https://github.com/xdan/jodit/issues/1713) A Header row toggle in the table cell popup moves the first row into `<thead>` as `<th scope="col">` cells, and back. Thanks [@brendon](https://github.com/brendon).
- [#952](https://github.com/xdan/jodit/issues/952) Table rows can be resized by dragging the border between them, with the height kept on the `<tr>`, and rows and columns now resize live while dragging. Thanks [@brendon](https://github.com/brendon).
- [#1728](https://github.com/xdan/jodit/issues/1728) `tab.spaces` (off by default) makes Tab outside lists and tables insert that many spaces at the caret, Shift+Tab remove them, and a selection indent or outdent; Escape then Tab leaves the editor. Thanks [@brendon](https://github.com/brendon).
- [#1710](https://github.com/xdan/jodit/issues/1710) `formatBlock.previewProperties` (empty by default) lists the CSS properties each entry of the Paragraph list copies from the content's own styles, so a theme's heading fonts and colours show in the list. Thanks [@brendon](https://github.com/brendon).
- [#1089](https://github.com/xdan/jodit/issues/1089) Images read as base64 (`insertImageAsBase64URI`) pass their file names to the upload success handler as `fileNames`. Thanks [@brendon](https://github.com/brendon).

#### :bug: Bug Fix

- [#1735](https://github.com/xdan/jodit/issues/1735) The eraser with just a caret inside a word clears the whole word, as Word does, instead of splitting the format and leaving what is typed next formatted; a line break or an image ends a word. Thanks [@brendon](https://github.com/brendon).
- [#1742](https://github.com/xdan/jodit/issues/1742) Dragging across table cells no longer loses the marked cells on release. Thanks [@brendon](https://github.com/brendon).
- [#1747](https://github.com/xdan/jodit/issues/1747) In iframe mode, dragging an image's resize handle follows the pointer instead of being offset by the iframe. Thanks [@brendon](https://github.com/brendon).
- [#1749](https://github.com/xdan/jodit/issues/1749) Opening the Link, Image, File or Video popup puts the caret in its first field, so typing fills in the URL instead of replacing the selected text. Thanks [@brendon](https://github.com/brendon).

#### :house: Internal

- `glob` 14 in the test tooling.

## 4.18.12

#### :bug: Bug Fix

- [#1733](https://github.com/xdan/jodit/issues/1733) Changing a list's type with just a caret converts the whole list, not only the caret's item, as Word does, and a numbered list carries its numbering on past items taken out of it. Thanks [@brendon](https://github.com/brendon).

## 4.18.11

#### :bug: Bug Fix

- [#1708](https://github.com/xdan/jodit/issues/1708) Backspace and Delete next to a non-editable block remove the block whole and join the lines either side of it, as the spec's tests do. Before, Delete at the end of a list item pulled the block's text into the item, a line in a box could move into the block, and the caret could be left outside any block. Adjacent non-editable blocks go one per key press, and a non-editable list item is removed before the bullet comes off the next one. Thanks [@brendon](https://github.com/brendon).
- [#1716](https://github.com/xdan/jodit/issues/1716) `wrap-nodes` no longer puts an inline element that holds a block, such as a `<span>` round a `<p>`, inside a paragraph, so the value stays the same when it is parsed again. Thanks [@brendon](https://github.com/brendon).
- [#1718](https://github.com/xdan/jodit/issues/1718) `wrap-nodes` keeps a `<br>` with the loose lines it breaks instead of turning them into separate paragraphs with a blank line between. Thanks [@brendon](https://github.com/brendon).
- [#1720](https://github.com/xdan/jodit/issues/1720) Delete or Backspace next to a paragraph inside an inline element, such as `<span style="…"><p>…</p></span>`, joins the lines and keeps each line's styles, instead of nesting one paragraph in the other or dropping the styles. Thanks [@brendon](https://github.com/brendon).
- [#1722](https://github.com/xdan/jodit/issues/1722) Backspace no longer deletes the text after the caret when `wrap-nodes` wraps the line it joins. Thanks [@brendon](https://github.com/brendon).
- [#1724](https://github.com/xdan/jodit/issues/1724) Delete or Backspace beside an inline element that holds a block no longer deletes the whole block as if it were a character. Thanks [@brendon](https://github.com/brendon).
- [#1726](https://github.com/xdan/jodit/issues/1726) After Backspace or Delete the caret goes where the browser types, at the end of the text before it on its line, so a paste and the toolbar agree with what is typed. Thanks [@brendon](https://github.com/brendon).
- [#1729](https://github.com/xdan/jodit/issues/1729) The arrow keys can take the caret past an embed that ends the content, or before one that starts it: a new line is added there. Thanks [@brendon](https://github.com/brendon).
- [#1731](https://github.com/xdan/jodit/issues/1731) `Async.clear()` and `destruct()` now clear timeouts set with a label (and debounced or throttled ones), so they no longer run after the editor is destroyed. Thanks [@brendon](https://github.com/brendon).
- [#1222](https://github.com/xdan/jodit/issues/1222) Popups and tooltips stay at their target in pinch-zoomed Safari. Thanks [@brendon](https://github.com/brendon).

## 4.18.10

#### :bug: Bug Fix

- [#1704](https://github.com/xdan/jodit/issues/1704) Delete at the end of a line next to a box or quote, with a list on either side, joins the two lines as Word does: the joined line keeps its kind, list item or paragraph, and goes where the next line was. Before, a paragraph could gain a bullet, and a list item could lose its bullet or move above its list. Thanks [@brendon](https://github.com/brendon).

## 4.18.9

#### :bug: Bug Fix

- [#1700](https://github.com/xdan/jodit/issues/1700) Hovering a dialog no longer shows its title as a tooltip at the window's left edge, and the file browser's Upload button shows its tooltip under the button again. Thanks [@brendon](https://github.com/brendon).
- [#1702](https://github.com/xdan/jodit/issues/1702) A dialog's close button shows "Close" as its tooltip, in the editor's language, instead of "close". The AI assistant's icon buttons show "Submit" and "Try Again" instead of "ai-assistant" and "update", and the Subscript and Superscript tooltips are capitalised. Thanks [@brendon](https://github.com/brendon).

## 4.18.8

#### :bug: Bug Fix

- [#1691](https://github.com/xdan/jodit/issues/1691) Backspace at the start of any list item takes the bullet off and turns the item into a paragraph where it was, as it already did for the first item and as Word does. A split numbered list carries its numbering on with `start`. `delete.disableCases: new Set(['unwrap-list-item'])` restores the old join. Thanks [@brendon](https://github.com/brendon).
- [#1693](https://github.com/xdan/jodit/issues/1693) Backspace at the start of a paragraph that follows bare text in the same list item, box or quote joins the paragraph to the text instead of deleting its last character, and Delete at the end of such a paragraph pulls the text up. Bare text right after a block joins the block the same way (`<div><p>a</p>|b</div>` gives `<div><p>a|b</p></div>`). Thanks [@brendon](https://github.com/brendon).
- [#1694](https://github.com/xdan/jodit/issues/1694) Enter in a paragraph inside a blockquote starts a new paragraph in the quote, as it does elsewhere, instead of inserting a line break. Thanks [@brendon](https://github.com/brendon).
- [#1698](https://github.com/xdan/jodit/issues/1698) A dialog dragged towards the edge of the window stops there at its own size, instead of narrowing, wrapping its title and leaving the window. Thanks [@brendon](https://github.com/brendon).

## 4.18.7

#### :bug: Bug Fix

- [#1656](https://github.com/xdan/jodit/issues/1656) The adaptive toolbar chooses its buttons by the editor's own width, not its parent's, so an editor beside a label gets the set that fits it. Thanks [@brendon](https://github.com/brendon).
- [#1683](https://github.com/xdan/jodit/issues/1683) On macOS, Cmd+Backspace, Ctrl+Backspace, Ctrl+Option+Backspace and Cmd+Option+Backspace are no longer bound by default, so they do what macOS binds them to: Cmd+Backspace deletes to the start of the line instead of the next character. An empty hotkey list (`Jodit.atom([])`, or `commandToHotkeys: { cmd: [] }`) turns the key off instead of throwing. Thanks [@brendon](https://github.com/brendon).
- [#1685](https://github.com/xdan/jodit/issues/1685) Popups update their position at most once per 10ms while the page scrolls, as intended, where before they did it several times for each wheel event. Thanks [@brendon](https://github.com/brendon).
- [#1687](https://github.com/xdan/jodit/issues/1687) Ctrl+Backspace keeps the space before the deleted word, as the browsers do on Windows, and with the caret after a space it deletes the word before it instead of only the space. Thanks [@brendon](https://github.com/brendon).
- [#1689](https://github.com/xdan/jodit/issues/1689) The image properties dialog takes focus when it opens, and closing it reselects the image and gives the editor focus back. Escape now closes it in iframe mode. Thanks [@brendon](https://github.com/brendon).

## 4.18.6

> 4.18.5 was tagged but not published to npm: its release run failed on the Firefox jobs. Everything listed under 4.18.5 ships in this version.

#### :bug: Bug Fix

- In iframe mode the placeholder is now shown in Firefox. Firefox pads an empty editable body with a bare `<br>`, which the placeholder took for content.

## 4.18.5

#### :rocket: New Feature

- [#1657](https://github.com/xdan/jodit/issues/1657) Lists pasted from Word, with Keep or Clean, are now `<ul>`/`<ol>` lists, nested by level and keeping lettered and roman numbering and a `start` number, instead of paragraphs without their bullets or numbers. `stripTags` (Insert only Text, the plain-text copy) now puts every list item on its own line. Thanks [@brendon](https://github.com/brendon).
- [#1661](https://github.com/xdan/jodit/issues/1661) The numbered list dropdown has "Start at...", which sets the number of the list's first item. Thanks [@brendon](https://github.com/brendon).

#### :bug: Bug Fix

- [#1643](https://github.com/xdan/jodit/issues/1643) Moving the caret with the keyboard now does what a click there would: the table's marked cell, popup and resize frame follow it from cell to cell and come back when the caret returns to the table, a link's popup opens when the caret moves into the link, and all of them close when the caret leaves. Thanks [@brendon](https://github.com/brendon).
- [#1648](https://github.com/xdan/jodit/issues/1648) Choosing an alignment from an image's or media's popup keeps the popup open beside the element, and ([#1650](https://github.com/xdan/jodit/issues/1650)) the resize frame stays on the element while its popup is used. Thanks [@brendon](https://github.com/brendon).
- [#1659](https://github.com/xdan/jodit/issues/1659) Choosing a list style from the `ol`/`ul` dropdown restyles the whole list in place, keeping its items and its `start`, instead of moving the caret's item into a new list. Thanks [@brendon](https://github.com/brendon).
- [#1665](https://github.com/xdan/jodit/issues/1665) Backspace or Delete next to a paragraph inside a `<div>` or `<blockquote>` joins the two paragraphs instead of putting one inside the other, and a paragraph at the start of a table cell is no longer joined with the cell before it. Thanks [@brendon](https://github.com/brendon).
- [#1666](https://github.com/xdan/jodit/issues/1666) Backspace or Delete over a selection from one table cell into another clears the selected text and keeps the cells, and ([#1667](https://github.com/xdan/jodit/issues/1667)) a selection that starts or ends in a table keeps the table's cells and the rest of the paragraph after it, instead of moving it into the `<table>` element. Thanks [@brendon](https://github.com/brendon).
- [#1668](https://github.com/xdan/jodit/issues/1668) Backspace at the start of a paragraph after a table no longer moves the paragraph into the last cell. Thanks [@brendon](https://github.com/brendon).
- [#1669](https://github.com/xdan/jodit/issues/1669) Delete at the end of a list's last item joins the next line to the item, and Delete at the end of a paragraph before a list joins the first item's text to the paragraph, as the browsers do. Thanks [@brendon](https://github.com/brendon).
- [#1670](https://github.com/xdan/jodit/issues/1670) Deleting a selection that ends inside a list item joins the rest of the item to the line where the selection started. Thanks [@brendon](https://github.com/brendon).
- [#1632](https://github.com/xdan/jodit/issues/1632) Typing into an empty block no longer leaves its `<br>` after the text (`<p>test<br></p>`), for example in a cleared editor or in a heading made in an empty table cell. Thanks [@brendon](https://github.com/brendon).
- [#1634](https://github.com/xdan/jodit/issues/1634) In iframe mode, the cover that lets a click select an embed and the highlight of a selected image no longer depend on `iframeStyle`, so a custom `iframeStyle` keeps them. Thanks [@brendon](https://github.com/brendon).
- [#1636](https://github.com/xdan/jodit/issues/1636) The Left arrow at the start of a table's first cell moves the caret out of the table instead of adding a row above it. Thanks [@brendon](https://github.com/brendon).
- [#1638](https://github.com/xdan/jodit/issues/1638) In iframe mode the placeholder measures the content again once the `iframeCSSLinks` stylesheets load, and takes the content's font. Thanks [@brendon](https://github.com/brendon).
- [#1640](https://github.com/xdan/jodit/issues/1640) A toolbar button's dropdown arrow is drawn in the icons' colour, so it no longer disappears when the text round the editor is light. Thanks [@brendon](https://github.com/brendon).
- [#1645](https://github.com/xdan/jodit/issues/1645) Resizing a dialog in Safari no longer selects the text inside it, and ([#1646](https://github.com/xdan/jodit/issues/1646)) a resized dialog can be made narrower again, down to the width its header and buttons need. Thanks [@brendon](https://github.com/brendon).
- [#1652](https://github.com/xdan/jodit/issues/1652) Selecting cells by dragging across a large table no longer stalls the page. Thanks [@brendon](https://github.com/brendon).
- [#1654](https://github.com/xdan/jodit/issues/1654) With `autofocus`, a click or key in the editor before the delayed autofocus runs keeps its caret instead of having it moved to the start or end. Thanks [@brendon](https://github.com/brendon).
- [#1663](https://github.com/xdan/jodit/issues/1663) The `singleQuotesInFontFamily` test accepts Firefox 158's unquoted font name. Thanks [@brendon](https://github.com/brendon).

## 4.18.4

#### :rocket: New Feature

- [#1530](https://github.com/xdan/jodit/issues/1530) The media popup has an Edit button that opens a video properties dialog: the size, poster, Autoplay, Loop, Muted and Controls of a video, the size of an embed and the playback settings of audio. Autoplay also mutes the video and lets it play inline, and Controls can only be turned off while Autoplay is on. New `videoProperties` plugin, opened with `editor.events.fire('openVideoProperties', media)`. Thanks [@brendon](https://github.com/brendon).
- [#1530](https://github.com/xdan/jodit/issues/1530) The media popup has a Replace button that opens the video popup's Upload, Link and Code tabs. What's inserted takes the old media's place and keeps its classes, size and playback settings, in one undo step. Thanks [@brendon](https://github.com/brendon).
- [#1530](https://github.com/xdan/jodit/issues/1530) Videos can be resized with the resize frame: `allowResizeTags` and `resizer.useAspectRatio` now include `video`. A video with no height of its own is given only a width, so it keeps its ratio. Media in `jodit-media` or in a `mediaWrappers` wrapper is resized through its wrapper, and an embed through its own `jodit` wrapper. Thanks [@brendon](https://github.com/brendon).

#### :bug: Bug Fix

- [#1577](https://github.com/xdan/jodit/issues/1577) The resize frame stays on its image, table or embed while the editor's content or the page scrolls, clipped at the edge of the editing area, instead of being hidden on the first scroll. Thanks [@brendon](https://github.com/brendon).
- [#1620](https://github.com/xdan/jodit/issues/1620) Pressing on an embed or a video in a wrapper no longer paints its whole line with the selection highlight in Safari. Thanks [@brendon](https://github.com/brendon).

#### :house: Internal

- `imageAlignClasses` is deprecated in favour of `alignClasses.img`, which takes the same value; when `alignClasses.img` isn't set the editor copies `imageAlignClasses` into it, so existing configs keep working. Thanks [@brendon](https://github.com/brendon).

## 4.18.3

#### :bug: Bug Fix

- [#1601](https://github.com/xdan/jodit/issues/1601) `history.timeout` now groups changes into undo steps. A step holds the changes made within `history.timeout` (1000ms by default) of its first change, so typing is undone about a second at a time instead of a letter or two. The option had had no effect since 3.4.1. Thanks [@brendon](https://github.com/brendon).
- [#1605](https://github.com/xdan/jodit/issues/1605) Blocks pasted or inserted in the middle of a paragraph or heading now split it at the caret instead of going after it, and ([#1606](https://github.com/xdan/jodit/issues/1606)) a horizontal line inserted in a list item or table cell stays in it, with the caret right after it. Thanks [@brendon](https://github.com/brendon).
- [#1603](https://github.com/xdan/jodit/issues/1603) Inserting a table from the toolbar in a table cell, a list item or a `<div>` now puts the new table inside it, instead of splitting the table, list or `<div>` in two. Thanks [@brendon](https://github.com/brendon).
- [#1608](https://github.com/xdan/jodit/issues/1608) A heading, quote or list made in an empty table cell no longer gets an empty second line. Thanks [@brendon](https://github.com/brendon).
- [#1593](https://github.com/xdan/jodit/issues/1593) Cells added by Insert row, Insert column and Tab, a cell merged from empty cells and an emptied cell now hold a `<br>`, so they keep their height when `cleanHTML.fillEmptyParagraph` is off. Tab into an empty cell puts the caret in it. Thanks [@brendon](https://github.com/brendon).
- [#1595](https://github.com/xdan/jodit/issues/1595) After Delete row or Delete column, the caret moves to the nearest remaining cell. It was left between rows, where Safari typed into the table's markup. Thanks [@brendon](https://github.com/brendon).
- [#1597](https://github.com/xdan/jodit/issues/1597) Deleting a table's last row or column deletes the table instead of leaving an empty one, and deleting a table puts the caret where it was. Thanks [@brendon](https://github.com/brendon).
- [#1591](https://github.com/xdan/jodit/issues/1591) Enter at the start or end of a link no longer leaves an empty link on one of the lines, and in Safari the text typed next goes on the new line. Thanks [@brendon](https://github.com/brendon).
- [#1589](https://github.com/xdan/jodit/issues/1589) Pasting from Google Docs no longer puts the pasted blocks inside a `<strong>`, and a cleaned paste (`INSERT_CLEAR_HTML`) of Docs content is no longer all bold. Thanks [@brendon](https://github.com/brendon).
- [#1587](https://github.com/xdan/jodit/issues/1587) `<b>` and `<i>` in a value set with `editor.value` are now replaced with `<strong>` and `<em>` straight away, so Bold and Italic recognise them. When the background cleaner replaces old tags that arrive later, as in pasted content, the caret stays where it was. Thanks [@brendon](https://github.com/brendon).
- [#1583](https://github.com/xdan/jodit/issues/1583) In Safari, Backspace removes a clicked embed, and Delete and Backspace no longer throw when the editor has focus but no selection. Thanks [@brendon](https://github.com/brendon).
- [#1584](https://github.com/xdan/jodit/issues/1584) Clicking an embed no longer rewrites its `width` and `height` attributes, which became pixel values with `px`; resizing it writes plain numbers. Thanks [@brendon](https://github.com/brendon).
- [#1576](https://github.com/xdan/jodit/issues/1576) Delete and Backspace remove a clicked video with its wrapper, instead of joining the next line to it. A clicked media wrapper is now selected, as a clicked image is. Thanks [@brendon](https://github.com/brendon).
- [#1575](https://github.com/xdan/jodit/issues/1575) The inline popup for an image, embed or video opens clear of the resize frame's handles, which it used to cover. Thanks [@brendon](https://github.com/brendon).
- [#1610](https://github.com/xdan/jodit/issues/1610) In iframe mode a click on an embedded video selects it, as it does without `iframe: true`, instead of going to the player. Thanks [@brendon](https://github.com/brendon).
- [#1599](https://github.com/xdan/jodit/issues/1599) A YouTube or Vimeo link pasted as an embed now goes in its `mediaWrappers` wrapper and is aligned with `mediaDefaultAlign`, as the video popup's embed is. Thanks [@brendon](https://github.com/brendon).
- [#1612](https://github.com/xdan/jodit/issues/1612) A click on a video or audio in a `mediaWrappers` wrapper selects it and opens the media popup, as one in `jodit-media` does, rather than playing it. Thanks [@brendon](https://github.com/brendon).
- [#1613](https://github.com/xdan/jodit/issues/1613) The media popup opens beside the media in a `mediaWrappers` wrapper, not at the edge of a wrapper that fills the line. Thanks [@brendon](https://github.com/brendon).
- [#1614](https://github.com/xdan/jodit/issues/1614) The video popup's Upload tab label is no longer cut off. Thanks [@brendon](https://github.com/brendon).

## 4.18.2

#### :lock: Security

- Stored XSS through the initial value of a `<textarea>`: the content the editor is created on went into the live editing area before the clean-html plugin had attached its handlers (they were bound with `@watch`, which attaches once the plugin is ready, after `afterInit`), so an event handler such as `<img onerror>` in stored HTML ran in the editing user's browser, in iframe mode as well, and stayed in the value until the background pass removed it. Values set later through `editor.value` were not affected. The plugin now binds its `safeHTML`, `beforeSetNativeEditorValue` and `afterSetNativeEditorValue` handlers in its constructor, before the editor reads the element, and the background pass starts at `afterInit` instead of waiting for the first key or click. Reported by Brendon Muir ([@brendon](https://github.com/brendon)).

## 4.18.1

#### :bug: Bug Fix

- [#1315](https://github.com/xdan/jodit/issues/1315) Pasting blocks into an empty line no longer leaves the caret on a line of its own below them, and with `enter: 'DIV'` the pasted blocks replace the empty line instead of going inside it. Thanks [@brendon](https://github.com/brendon).
- [#1573](https://github.com/xdan/jodit/issues/1573) Blocks pasted into a list item stay inside it instead of landing directly in the list (`li`, `dd` and `dt` joined `dtd.blockLimits`), and a pasted list adds its items to the list it is pasted into. Thanks [@brendon](https://github.com/brendon).

## 4.18.0

#### :rocket: New Feature

- [#1559](https://github.com/xdan/jodit/issues/1559) Typing in a toolbar dropdown list moves the focus to the item whose label starts with what was typed, as in an open `<select>`: case and accents do not matter, repeating one letter cycles through the items that start with it, and the typed text starts again after a second. While a dropdown list opened with the mouse is open, typing in the editor searches the list as well instead of writing into the content. Thanks [@brendon](https://github.com/brendon).
- [#1562](https://github.com/xdan/jodit/issues/1562) Toolbar selects can be given a fixed width with the `--jd-toolbar-select-width` CSS variable, or per control with `--jd-toolbar-select-font-width`, `--jd-toolbar-select-fontsize-width` and `--jd-toolbar-select-paragraph-width`, and shorten a longer value with an ellipsis. Without the variables a select keeps its previous sizing. Thanks [@brendon](https://github.com/brendon).
- [#1561](https://github.com/xdan/jodit/issues/1561) The font family dropdown can offer the Google Fonts library, with the theme's fonts and the fonts the content uses at the top, through the new `font.googleFonts.url` option (the Google Fonts Developer API, or a proxy of it). The fonts the content uses are loaded into the editing document. For that, a list control whose `popup` returns content now shows that content in its dropdown in place of the list's buttons. Thanks [@brendon](https://github.com/brendon).
- [#1530](https://github.com/xdan/jodit/issues/1530) New `mediaWrappers` option keeps video, audio and embeds in a wrapper from the content, by tag name, such as Froala's `<span class="fr-video">`, in place of the editor-only `jodit-media`; the media popup's Align and Delete act on the wrapper. Thanks [@brendon](https://github.com/brendon).
- [#1530](https://github.com/xdan/jodit/issues/1530) New `alignClasses` option aligns elements with class names by tag (`img`, `video`, `audio`, `iframe`), including media wrappers, and `mediaDefaultAlign` aligns the media the video popup inserts. An alignment in it or in `imageAlignClasses` can list several class sets to recognise, writing the first. Thanks [@brendon](https://github.com/brendon).

## 4.17.6

#### :bug: Bug Fix

- [#1546](https://github.com/xdan/jodit/issues/1546) Pasting after a space that follows a tag (`<b>test</b> |`) dropped the space: after inserting a node the selection removed the text nodes around it that it took for empty, and a node holding only a space counted as empty. Only a text node with nothing in it, apart from invisible caret placeholders, is removed now.
- [#1537](https://github.com/xdan/jodit/issues/1537) After switching to the source view and back, the first undo emptied the editor and the next one restored it, and redo did the same in reverse. ACE reports its own `setValue` as two changes, the removal of the old text and the insertion of the new one, and both were fed back into the editor as `content -> ''` and `'' -> content`. The ACE engine no longer sends its own `setValue` back. The switch itself also added a step that changed nothing but the selection (the selection markers put in before it), so undo appeared to do nothing once; a change that moves only the selection is no longer a history step, the next step just starts from that selection.
- [#1569](https://github.com/xdan/jodit/issues/1569) Saving the selection at the edge of a text node no longer leaves an empty text node, which made Safari leave an old highlight on screen after a blur and start a selection at the end of the first line after a line height. Thanks [@brendon](https://github.com/brendon).
- [#1565](https://github.com/xdan/jodit/issues/1565) Setting the line height of an empty paragraph no longer replaces its `<br>` with an invisible character, which put Safari's caret over the last letter typed. Thanks [@brendon](https://github.com/brendon).
- [#1566](https://github.com/xdan/jodit/issues/1566) The placeholder follows a line height or block format applied to an empty editor when `cleanHTML.collapseEmptyValueToEmptyString` is on. Thanks [@brendon](https://github.com/brendon).

## 4.17.5

#### :bug: Bug Fix

- Safari, editor inside a shadow root: Backspace deleted the character but the caret vanished, and the next Backspace threw `HierarchyRequestError: The operation would yield an incorrect node tree.`. By specification `Selection.addRange()` ignores a range whose root is not the document, which is every range inside a shadow tree; Chrome takes them through its non-standard `ShadowRoot.getSelection()`, but Safari only has the window selection, so `removeAllRanges()` followed by the ignored `addRange()` left no selection at all. When the browser's own selection is empty after `addRange()`, the range is now applied with `setBaseAndExtent()`, which does accept nodes inside a shadow tree. Follow-up to 4.17.2. Reported by Ralf Pichler (Jodit OEM).
- Chrome and Edge: selecting the URL in the link editing popup by dragging the mouse and releasing it just outside the popup closed the popup together with the inline toolbar. Chrome reports a drag that starts in one element and ends in another as a `click` on their common ancestor, and the `select` plugin took that click on the page body for a click outside the editor and fired `outsideClick`. A click whose press started inside a popup no longer counts as one. Reported by Ralf Pichler (Jodit OEM).

## 4.17.4

#### :bug: Bug Fix

- File browser: removing several selected files sent one `fileRemove` per file and the data provider aborted every request but the last, because it keeps a single in-flight request per action and replaces it when the same action is asked for again. Aborting a request that changes server state does not undo it, the caller just never learns the result, so only the last file was ever removed. The replace-on-repeat behaviour now applies only to listings (`items`, `folder`, `permissions`, `getLocalFileByUrl`); every other action runs side by side and finishes. Reported by an OEM customer through the FileBrowserPro delete flow (fixed on the PRO side in jodit-pro 4.17.5 as well).

## 4.17.3

#### :bug: Bug Fix

- Security: mutation XSS on value assignment through a `<noscript>` carrier. The value is sanitized in an inert document, where scripting is off and `<noscript>` content is parsed as markup, then serialized and assigned to the live editor, where scripting is on and the same bytes are parsed as raw text ending at the first `</noscript>`. An `<img onerror>` hidden as inert text inside `<noscript><style>` therefore passed the sanitizer unchanged and became a live element whose handler fired as soon as the content loaded. `safeHTML` now removes `<noscript>` outright, and the editor fires a new synchronous `afterSetNativeEditorValue` event right after the assignment, on which `cleanHTML` sanitizes the live tree once more before any task can run, so other parse-context differences cannot leave a live handler either. Reported by Tan-JunWei.

## 4.17.2

#### :bug: Bug Fix

- Safari: with the editor inside a shadow root, Backspace threw `HierarchyRequestError: The operation would yield an incorrect node tree.` and Enter did nothing. `Selection.sel` reached into the shadow tree only through `ShadowRoot.getSelection()`, a non-standard method WebKit never implemented, and fell back to `window.getSelection()`, which stops at the shadow boundary and reports the host. The selection layer now resolves the caret through the standard `Selection.getComposedRanges()` when that happens, including the argument shape Safari shipped first, and answers `anchorNode` / `focusNode` from it so the editor no longer decides it has lost focus and resets the caret after an edit. Browsers whose window selection already sees into the shadow tree, such as Firefox, keep the previous path. Reported by Ralf Pichler (Jodit OEM).

## 4.17.1

#### :bug: Bug Fix

- [GHSA-jhhp-r3r7-v2cg](https://github.com/xdan/jodit/security/advisories/GHSA-jhhp-r3r7-v2cg) Security: `cleanHTML.removeEventAttributes` was not enforced by the background sanitizing pass — `sanitizeHTMLElement()` only stripped `onerror`, so any other `on*` handler survived on markup that reached the editable area without `safeHTML`, and a drop from another window was inserted by the browser natively, unsanitized, because the drop handler was only armed after a `dragstart` seen in the same window. The background pass now strips every `on*` attribute, and drops always go through the paste plugin's sanitizing path. Reported by David Vieira Kurz (HiSolutions AG).

## 4.17.0

#### :boom: Breaking Change

- [#1523](https://github.com/xdan/jodit/issues/1523) The file popup's Upload tab inserts every uploaded file as a link — an image too, since the file button was chosen over the image button. Before, an uploaded image went in as `<img>` through `uploader.defaultHandlerSuccess`. The new `file.defaultHandlerSuccess` option replaces what the tab inserts; to keep the old behaviour: `file: { defaultHandlerSuccess(data) { this.o.uploader.defaultHandlerSuccess.call(this, data); } }`. Thanks [@brendon](https://github.com/brendon).

#### :rocket: New Feature

- [#1509](https://github.com/xdan/jodit/issues/1509) The video popup has an Upload tab when an uploader is configured (`uploader.url` or `uploader.customUploadFunction`, unless `uploader.showTabInFileSelector` is `false`). Each uploaded file goes in as `<video controls src>`, and the new `video.defaultHandlerSuccess` option replaces that insertion. The tab is built by the new `UploadTab` helper, which the image and file popups use as well. Thanks [@brendon](https://github.com/brendon).
- [#1531](https://github.com/xdan/jodit/issues/1531) The image popup's align button shows the alignment of the image's line for an image with no alignment of its own, instead of always the left icon. Thanks [@brendon](https://github.com/brendon).

#### :bug: Bug Fix

- Opening the source view before ACE has loaded shows a plain textarea; when ACE arrives it now takes over that textarea's text, selection and focus as they are. Before, it was refilled from the WYSIWYG value, which dropped what had been typed since the last sync and normalised half-typed markup. Likewise js-beautify, arriving after the source view opened, formats the view right away when nothing has been typed into it, and leaves it alone otherwise.

## 4.16.1

#### :bug: Bug Fix

- [#1526](https://github.com/xdan/jodit/issues/1526) Text typed into the source view is no longer replaced when js-beautify finishes loading after the source view opens; the beautifier formats the source view from the next time it opens. Thanks [@brendon](https://github.com/brendon).
- [#1528](https://github.com/xdan/jodit/issues/1528) In Safari, selecting a block image with text after it no longer highlights the rest of the image's line, and no highlight is left behind after changing the image's alignment. Thanks [@brendon](https://github.com/brendon).

## 4.16.0

#### :boom: Breaking Change

- The ACE source editor (`sourceEditor: 'ace'`) and js-beautify (`beautifyHTML: true`) CDN scripts are no longer downloaded when the editor starts in WYSIWYG mode. They are fetched the first time the source (or split) view is opened, so a page that only ever shows WYSIWYG no longer loads ~500 KiB of third-party JavaScript. Consequently `sourceEditorReady` fires when the source view is first opened, not right after `new Jodit()`, and `window.ace` is not defined until then. Code that relied on either has to open the source mode first (or use `defaultMode: Jodit.MODE_SOURCE`).
- ARIA roles: `UIGroup` containers default to `role="group"` instead of `role="list"` (toolbar button groups created by `UIList` keep `role="list"`); `ToolbarContent` items use `role="listitem"` instead of the invalid `role="content"` and no longer carry `aria-pressed`. Selectors relying on `[role="list"]` for generic groups or on `[role="content"]` have to be updated.

#### :nail_care: Polish

- Accessibility: an icon-only button without a tooltip gets an `aria-label` from its name, the native `<input type="file">` of the upload button is labelled, and a dialog opened with a text title gets an `aria-label`. Together with the role changes this clears the Lighthouse `aria-roles`, `aria-allowed-attr`, `aria-required-children`, `button-name`, `label` and `aria-dialog-name` audits for the editor and the file browser.

## 4.15.18

#### :rocket: New Feature

- [#1518](https://github.com/xdan/jodit/issues/1518) New `imageAlignClasses` option aligns images with class names instead of an inline `float` or margins, in the image popup and the image properties dialog, and new `imageDefaultAlign` aligns newly inserted images. Thanks [@brendon](https://github.com/brendon).
- [#1517](https://github.com/xdan/jodit/issues/1517) The image popup's align button shows the image's current alignment, and its list marks it. Thanks [@brendon](https://github.com/brendon).

## 4.15.17

#### :bug: Bug Fix

- [#1510](https://github.com/xdan/jodit/issues/1510) The image properties dialog no longer overwrites a margin set by a stylesheet with `margin: 0px` when the margins are left unchanged. Thanks [@brendon](https://github.com/brendon).
- [#1512](https://github.com/xdan/jodit/issues/1512) Clicking an image just after inserting it no longer leaves Safari highlighting the rest of the image's line. Thanks [@brendon](https://github.com/brendon).
- [#1514](https://github.com/xdan/jodit/issues/1514) Clicking back into the editor after it lost focus puts the caret where you clicked in Chrome, instead of restoring the previous selection. Thanks [@brendon](https://github.com/brendon).
- [#1516](https://github.com/xdan/jodit/issues/1516) The image popup's vertical align button is disabled for a floated or block image, where `vertical-align` has no effect. Thanks [@brendon](https://github.com/brendon).

## 4.15.16

#### :bug: Bug Fix

- [#1493](https://github.com/xdan/jodit/issues/1493) Removing a color from a table cell, or from the element at the caret, no longer leaves an empty `style=""` attribute behind. Thanks [@brendon](https://github.com/brendon).
- [#1495](https://github.com/xdan/jodit/issues/1495) The placeholder no longer moves down shortly after the editor appears when paragraphs have a top margin; it is placed by the empty paragraph added after init. Thanks [@brendon](https://github.com/brendon).
- [#1496](https://github.com/xdan/jodit/issues/1496) With `cleanHTML.collapseEmptyValueToEmptyString`, a value holding only a video, audio, object or other element that is content in itself is no longer collapsed to an empty string; only an empty text block is. Thanks [@brendon](https://github.com/brendon).

## 4.15.15

#### :rocket: New Feature

- The paste dialog ("Keep / Insert as text / Insert only text") now fires `beforeClosePasteDialog` and `afterClosePasteDialog` on the editor, with the dialog as the argument, next to the existing `beforeOpenPasteDialog` / `afterOpenPasteDialog`. Requested by Ralf Pichler (Jodit OEM).

## 4.15.14

#### :rocket: New Feature

- [#1488](https://github.com/xdan/jodit/issues/1488) The color picker has a button that removes the text or background color, or a table cell's color. It calls the picker's callback with an empty string. Thanks [@brendon](https://github.com/brendon).
- [#1491](https://github.com/xdan/jodit/issues/1491) The number of color picker columns can be set with the `--jd-color-picker-columns` CSS variable (10 by default), alongside `--jd-color-picker-cell-size`. Thanks [@brendon](https://github.com/brendon).

#### :bug: Bug Fix

- [#1487](https://github.com/xdan/jodit/issues/1487) A flat `colors` array now wraps into rows in the color picker, like a named group, instead of putting every color on its own line. Thanks [@brendon](https://github.com/brendon).

#### :nail_care: Polish

- The hover border of the color picker swatches and of the remove-color button follows the theme text color instead of a hardcoded black, so it is visible in the dark theme too.

## 4.15.13

#### :rocket: New Feature

- [#1423](https://github.com/xdan/jodit/issues/1423) New `toolbar-navigation` plugin: the toolbar is now reachable from the keyboard. `Alt+F10` moves the focus from the editable area into the toolbar, the arrow keys walk the buttons (wrapping at the ends, reversed in RTL), `Home`/`End` jump to the ends, `Enter`/`Space` activate a button and `Escape` gives the focus back to the editor; disabled buttons are skipped. This follows the WAI-ARIA authoring practices for a `role="toolbar"` widget, and the focus is moved programmatically, so it also works with the default `allowTabNavigation: false`, where the buttons take no part in the page tab order. On a button with a dropdown, `ArrowDown` opens it and focuses the first item, `ArrowDown`/`ArrowUp` walk the items, and `Escape` or `ArrowUp` on the first item close it and return to the button. Reaching the toolbar is the regular `focusToolbar` command, so it can be remapped like any other (`commandToHotkeys: { focusToolbar: 'alt+0' }`) or called with `execCommand`. Requested by [@cut2run](https://github.com/cut2run).

#### :bug: Bug Fix

- A toolbar button focused from the keyboard right after a mouse click showed no highlight in Chrome: a modifier shortcut such as `Alt+F10` does not switch the browser to keyboard modality, so `:focus-visible` never matched. Toolbar buttons are never focused by the mouse (`mousedown` is prevented to keep the selection), so they now highlight plain `:focus`.

## 4.15.10

#### :bug: Bug Fix

- [#1184](https://github.com/xdan/jodit/issues/1184) Clicking an image wrapped in a `contenteditable="false"` element (for example `<picture contenteditable="false"><img></picture>`) left the caret stuck: the arrow keys could not move it past the image. Selecting a node put the range inside that non-editable island — the browser cannot place a caret there, so there was nothing for the arrow keys to move. `select()` now selects the outermost non-editable ancestor instead, so the range stays in editable content and the caret steps over the element as usual. Selecting an editable node, and `select(node, true)`, are unchanged.

## 4.15.9

#### :bug: Bug Fix

- [#1485](https://github.com/xdan/jodit/issues/1485) In inline mode the `change` event fired on every value synchronisation, even when nothing had changed: the source element is the editor container there, so the editor compared the value with its own markup and the difference never went away. Among other effects, clicking a button in the table cells popup closed the popup (`select-cells` hides it on `change`) before the button's click arrived. The value last synchronised to an inline container is now tracked separately, so `change` fires only on a real change; standard mode is unchanged. Thanks to [@brendon](https://github.com/brendon) ([#1486](https://github.com/xdan/jodit/pull/1486)).

## 4.15.8

#### :bug: Bug Fix

- [#1482](https://github.com/xdan/jodit/issues/1482) `cleanHTML.removeEmptyElements` removed empty `<a name>` anchors and empty elements with an `id`, silently breaking in-page (`#fragment`) links in existing content on the first clean pass. Those fragment targets are now kept; other empty inline elements are still removed. Thanks to [@brendon](https://github.com/brendon) ([#1484](https://github.com/xdan/jodit/pull/1484)).
- [#1481](https://github.com/xdan/jodit/issues/1481) The adaptive toolbar chose its button set (`buttons`/`buttonsMD`/`buttonsSM`/`buttonsXS`) by the editor's width even when `toolbar` pointed at an external container, so a wide toolbar above a narrow editor showed the smallest set. It now uses that container's width and falls back to the editor's parent when the container has no width. Thanks to [@brendon](https://github.com/brendon) ([#1483](https://github.com/xdan/jodit/pull/1483)).

## 4.15.7

#### :bug: Bug Fix

- [#1455](https://github.com/xdan/jodit/issues/1455) Dragging an element inside an `iframe` editor showed the drag ghost far away from the pointer. The ghost is a `position: fixed` clone in the top document, but the `mousemove` coordinates come from the iframe document, so the ghost trailed the pointer by exactly the iframe's offset on the page. The iframe's position is now added to the ghost coordinates; the caret still uses the iframe-relative point.

#### :rocket: New Feature

- [#1438](https://github.com/xdan/jodit/issues/1438) New `cleanHTML.removeTrailingBr` option (default `false`). Browsers keep a trailing `<br>` inside a block after typing into an empty one (`<p>test<br></p>`) and it ends up in the value. With the option on, the value getter drops a `<br>` that is the last node of a block — or of the whole value in `enter: 'br'` mode — and follows other content; empty blocks (`<p><br></p>`) and deliberate empty lines (`text<br><br>`) are kept.

## 4.15.6

#### :bug: Bug Fix

- Link dialog: a brand-new link inserted at a collapsed caret was left _selected_ after the dialog closed. Safari does not paint that selection, so the link looked plain and the next Enter silently replaced it instead of starting a new line (Chrome/Firefox showed the same selection, just visibly). The caret is now placed right after the freshly inserted link; making a link out of a text selection keeps the selection as before. Reported by an OEM customer via the support tracker.

## 4.15.5

#### :bug: Bug Fix

- Quoted font names in inline styles came out of the editor with double quotes (`style="font-family: &quot;Open Sans&quot;, sans-serif"`), which is how the DOM serialises them. Back ends that HTML-decode the value before storing it turned that into `style="font-family: "Open Sans", sans-serif"` — broken markup that the editor could no longer read back. The value getter now rewrites such names with single quotes (`font-family: 'Open Sans', sans-serif`), which survive the round trip; names that already contain an apostrophe are left untouched. Controlled by the new `cleanHTML.singleQuotesInFontFamily` option (default `true`). Reported by Gavin Foley (Educa, Jodit OEM).

## 4.15.4

#### :bug: Bug Fix

- File browser: a connector answer without a `data.sources` array (or with `sources` as an object keyed by source name, as the old PHP connector README showed) crashed the browser with a bare `TypeError: Cannot read properties of undefined (reading 'forEach')` and no hint about which of the three requests was at fault. The `files` and `folders` answers are now validated as soon as they arrive: a malformed answer fails with a message that names the action, the `filebrowser.*` option and the missing field, sources without a `files` / `folders` list are treated as empty, and a `permissions` answer without a `data` object no longer throws. The module README and the PHP connector README now document the real answer format (`data.sources` is an array) instead of the legacy Jodit 2 `{files, path, baseurl, error, msg}` shape.

## 4.15.3

#### :bug: Bug Fix

- [#1474](https://github.com/xdan/jodit/issues/1474) An iframe lost its box when the editor was created inside a hidden container. The resizer wraps every iframe in a `<jodit>` element and copied `offsetWidth`/`offsetHeight` into it, but both are `0` while an ancestor has `display:none`, so the wrapper was pinned to `0x0` and never corrected once the container became visible. The following content then painted over the video. The wrapper now falls back to the iframe's own `width`/`height` attributes when the element cannot be measured, and is left to size itself when there is nothing to fall back to. Relative values such as `width="100%"` are not turned into a fixed pixel box.

## 4.15.2

#### :bug: Bug Fix

- Enter inside a table cell always inserted a `<br>`, even when the cell already contained a block. The cell check in the Enter plugin walked all the way up to the `<td>`/`<th>` and ignored any `<p>` or heading in between, so every line of a cell stayed inside one block and applying a block style restyled all of them at once. A cell that holds a real block is now split like anywhere else, while bare cell content keeps inserting a `<br>` (a cell cannot be split into two cells) and Shift+Enter still inserts a `<br>` everywhere. Reported by Kevin Sormann (li-life web+it, Jodit OEM).

## 4.15.1

#### :bug: Bug Fix

- File browser: the "Sort by" select painted its dropdown caret over the option text. The `.jodit-select` caret rule was overridden by the more specific `.jodit .jodit-input` padding, so there was no room for the icon; the rule now lives inside `.jodit`, the caret is sized like a regular icon and the option labels use plain `↑`/`↓` instead of `⬆`/`⬇`, which macOS renders as colour emoji.

## 4.15.0

#### :nail_care: Polish

- Redrew the 82 built-in toolbar, dialog and image-editor icons as a consistent, compact SVG family with balanced strokes and rounded corners.
- Improved small-size readability of lists, alignment and line-height controls; distinguished row and column insertion, clarified cell merging and splitting, and restored spacing in font-size and source-code icons.
- Preserved theme colors and the text-color indicator, enlarged dropdown chevrons and refined the assistant icon. Updated visual regression snapshots for the new icon family.

#### :house: Internal

- Allow an explicit release version through `make newversion releaseVersion=4.15.0`; the default remains a patch increment.

## 4.14.7

#### :bug: Bug Fix

- **File browser**: the **Download** item of the file context menu showed the _upload_ icon (arrow pointing up into a tray). Added a dedicated `download` icon (arrow pointing down, same Font Awesome style as the rest of the set — also available via `Jodit.modules.Icon.get('download')`) and used it for that item. Fixes [#1472](https://github.com/xdan/jodit/issues/1472).

## 4.14.6

#### :bug: Bug Fix

- **Security / iframe (`editHTMLDocumentMode`, stored XSS, CWE-79)**: with `iframe: true` and `editHTMLDocumentMode: true` a full HTML document assigned to `editor.value` was written straight into the live iframe document with `document.write()`, and `safeHTML` was only applied afterwards. Inline `<script>` elements and `on*` handlers therefore executed while the document was being parsed — before the sanitizer could remove them — in an iframe that is same-origin with the host page by default (`iframeSandbox: null`), so an attacker-supplied document could run script in the host application's origin as soon as another user opened it. The document is now parsed in an inert `DOMParser` document (no browsing context: nothing executes, no sub-resources are fetched), sanitized there via the `safeHTML` event, and only then adopted into the live iframe document; nodes coming from an inert parser are flagged "already started", so even a `<script>` the cleaner is configured to keep never executes — the same guarantee `innerHTML` gives in the regular mode. A partial value (no `<html>`/`<body>`) in that mode was also assigned to `doc.body.innerHTML` unsanitized before `clean-html` ran, which fired e.g. `<img onerror>`; it now goes through the regular sanitized path. Affected all versions with `editHTMLDocumentMode` through 4.14.5. Responsibly reported by [@bp0lr](https://github.com/bp0lr) (GHSA-w3xv-x3fm-59ph).

## 4.14.5

#### :house: Internal

- Upgraded ESLint 9 to 10 and `@eslint/js` 9 to 10. Replaced the unmaintained `eslint-plugin-import` with ESLint 10-compatible `eslint-plugin-import-x` 4, removed the obsolete compatibility wrapper, and upgraded `eslint-plugin-mocha` to 12 and Mocha to 12.
- Migrated the release/build scripts from the vulnerable `replace` package to `replace-in-file` 9. ESLint 10's new checks removed redundant assignments and test errors now preserve their original `cause`.
- Updated the screenshot-test image and its packages to Playwright 1.63.0 and refreshed affected browser snapshots. Fixed the Make target so `updateTests=false` no longer enables snapshot updates. Forced the patched `qs` 6.16.0 for Karma's server dependencies; `npm audit` now reports no known vulnerabilities.
- Kept TypeScript at 6.0.3 because typescript-eslint does not yet support TypeScript 7 and the project build tools use the compiler API removed from TypeScript 7. Kept `cssnano-preset-advanced` at 8.0.10 because version 9 fails while loading its `caniuse-api` dependency under the TypeScript Webpack configuration.

## 4.14.4

#### :house: Internal

- Updated development dependencies within their existing version ranges and refreshed transitive dependencies in `package-lock.json`. Highlights: Playwright 1.63.0, SWC 1.16.2, TypeScript 6.0.3, typescript-eslint 8.70.0, Less 4.9.1, PostCSS 8.5.28, Stylelint 17.15.0 and Webpack 5.110.3.
- Major upgrades are handled separately: ESLint remains on 9, Mocha on 11 and cssnano-preset-advanced on 8 in this release.

## 4.14.3

#### :bug: Bug Fix

- **Selection**: `save()`, `fakes()`, `remove()` and `wrapInTag()` leave selections crossing the editor boundary untouched. `isInsideArea` checks both boundaries, and `restoreFakes()` ignores nodes moved outside the editor.
- **Selection / caret**: `current()` resolves the last text descendant when the caret follows a nested element and no longer returns a `<br>` outside the editor. Edge checks use the correct selection endpoint, including selections across blocks.
- **Selection / ranges and history**: preserve backward selections through save/restore, formatting, expansion and undo/redo, including iframe editors. Restore and format all native disjoint ranges in Firefox; selected HTML and node iteration include all ranges without duplicate callbacks. Existing history snapshots remain supported.
- **Selection / insertion**: invalid or unsupported cursor point lookups preserve the selection. Selecting the editor root selects its contents; positioning a cursor outside the root is rejected. Splitting validates the block, caret and optional edge before changing DOM. An empty sanitized fragment no longer deletes selected content, and insertion uses the surviving final child after hooks.
- **Selection / Shadow DOM**: `save()` finds markers inside the editor's shadow tree and keeps the saved selection active.
- **Formatting**: splitting a text node preserves live element offsets, so mixed text/element selection boundaries no longer omit part of the selected content. Temporary wrappers are cleaned up when callbacks throw or iteration stops early; `ApplyStyle` also restores the selection after a hook throws. Removed fragments are skipped when hooks replace or delete DOM, and formatting stops safely when a hook destroys the editor.
- **Formatting / CSS**: explicit property resets such as `color: null` no longer throw. Wrapper cleanup runs after all attributes have been applied, preserving subsequent CSS rules, classes and unrelated attributes. Applying styles across nested elements overrides overlapping properties without discarding other styles. Formatting skips `contenteditable="false"` blocks and preserves styles inside protected inline content.
- **Formatting / links**: extracting selected text no longer removes links from adjacent, unselected images by treating image-only fragments as empty.
- **Formatting / classes and lists**: `class` and `className` accept multiple class tokens. Adjacent lists are matched correctly with multiple classes and numeric or boolean attributes. Removing a class fires `afterToggleAttribute` even when other classes remain.
- **TypeScript**: corrected the declared argument order of `beforeToggleList` and the modes/return type of `beforeUnwrapList` to match existing runtime behavior. Runtime hook signatures are unchanged.
- **Languages**: added missing Azerbaijani translations for `Line height`, `Spellcheck`, `Speech Recognize` and `newline`.

#### :house: Internal

- Simplified style iteration with `for…of` and guaranteed selection cleanup, removed intermediate array copies from caret edge checks, reused CSS reset rules across nested elements, and reused one scratch DOM Range during containment traversal instead of allocating one per node.
- Added 92 selection and style regression/edge-case tests, including Shadow DOM, iframe, undo/redo, disjoint and backward selections, hook mutations, protected content, nested lists, CSS/attribute combinations and documents up to 3000 paragraphs. Browser suites verified in Chrome and Firefox; Chromium skips native multi-range cases it does not support.

## 4.14.2

#### :house: Internal

- Dev dependencies: webpack 5.109.2, less-loader 13, webpack-dev-middleware 8, eslint-plugin-simple-import-sort 14 (imports re-sorted), @types/node 26, synchronous-promise 2.0.18, cssnano-preset-advanced 8.0.10 ([#1446](https://github.com/xdan/jodit/pull/1446), [#1447](https://github.com/xdan/jodit/pull/1447), [#1448](https://github.com/xdan/jodit/pull/1448), [#1450](https://github.com/xdan/jodit/pull/1450), [#1452](https://github.com/xdan/jodit/pull/1452), [#1454](https://github.com/xdan/jodit/pull/1454), [#1456](https://github.com/xdan/jodit/pull/1456)). eslint 10 / eslint-plugin-mocha 12 stay on hold until `eslint-plugin-import` allows eslint 10; TypeScript 7 needs a tsconfig migration first.

## 4.14.1

#### :house: Internal

- Release pipeline: the `jodit-react` and `jodit-pro` release triggers, paused for the 4.14.0 rollout, are back on. Both wrappers were bumped to a new minor by hand (`jodit-react` 5.5.0, `jodit-pro` 4.14.0, `jodit-pro-react` 5.6.0); this release lets the bots publish their first builds on top of it.

## 4.14.0

#### :house: Internal

- **DOM access goes through the `Dom` module only.** Groundwork for virtual-DOM editing, no public API changes: parameter types are widened, return types untouched. New `src/types/vdom.d.ts` describes the structural subset of the browser DOM the editor relies on (`VNode`, `VElement`, `VHTMLElement`, `VStyle`, `VDocument`); browser nodes satisfy it, so existing call sites compile unchanged. The `Dom` mutation/structural core (`append`, `prepend`, `after`, `before`, `appendChildFirst`, `detach`, `unwrap`, `moveContent`, `sibling`, `hide`/`show`) is typed against that subset and deduplicated (`first`/`last` share one traversal, `prevWithClass`/`nextWithClass` share one helper). A new _Virtual DOM contract_ suite in `dom.test.js` runs `Dom` against a non-browser VNode implementation, pinning the invariant at runtime. Across `core`, `modules`, `plugins` and `jodit.ts`: no direct `appendChild`/`insertBefore`/`removeChild`/`replaceChild` left outside `Dom` (was ~207 call sites), `.style.x =` → `css()`/`VStyle`, `get`/`setAttribute` → `attr()`, `querySelector` reduced to the sanctioned boundaries (user-supplied selectors in `selector.ts`, pasted stylesheet selectors in `apply-styles.ts`, the `BASE_PATH` bootstrap in `constants.ts`, the sanitizers). [#1441](https://github.com/xdan/jodit/pull/1441)
- **Dialog**: open dialogs are tracked in a static registry; `setMaxZIndex`/`getMaxZIndexDialog` read it instead of scanning the whole `destination` subtree (usually `document.body`) on every open and mousedown.

#### :rocket: New Feature

- **`cssInline(element, key)`**: exact inline read of a CSS property (the `style` attribute) — no computed style, no layout access, no number/color normalization. `css(element, key, true)` still works but is deprecated: its result goes through `normalizeCssValue` (`'0px'` → `0`, `bold` → `700`), which made it unusable for exact comparisons and save/restore. Internal call sites (popup/dialog z-index, indent, resizer, media, image properties readers, table widths) migrated.
- **`attrRaw(element, name, value?)`**: attribute access with the name taken verbatim — no camelCase → kebab-case conversion, no `data-` fallback, no `px` stripping. Used by the sanitizers (`safeHTML`, `cleanHTML.allowTags`, `cleanFromWord`) and attribute comparison, where `attr()`'s name normalization must never apply (`onLoad`, `viewBox`, `xlink:href`).
- **`VTokenList.length`** added to the VNode subset.

#### :bug: Bug Fix

- **Paste from Word**: attribute cleanup on inline SVG (`viewBox`, `preserveAspectRatio`, …) silently skipped those attributes because the removal went through `attr()`, which kebab-cased the names. Uses `attrRaw` now.
- **Uploader**: `bind(form)` matches `<input type="FILE">` again (attribute selectors are case-insensitive, the `attr()` comparison was not).
- **Dialog / Resize cells**: dialog position and the cell resize handle keep fractional pixels; the numeric `css()` setter truncated them to integers.
- **Resizer**: an image with an inline `width: 0px` is treated as having an inline size again (`cssInline` keeps the raw `'0px'` where `css(..., true)` returned `0`).

#### :nail_care: Polish

- `Dom.temporaryList` is no longer deprecated: it is the history snapshot cleanup and is a plain tree walk (no selector engine, works on `VNode`).
- `alignElement` looks the command up in a `Map` instead of a plain object (no prototype keys).
- Toolbar/plugin tag sets (`Dom.isTag(node, Set)`) hoisted to module constants instead of being allocated per visited node.
- `element.innerHTML = ''` clears replaced with `Dom.detach(element)` (table rows, tooltip, paste storage, delete, debug, inline container).

## 4.13.27

#### :rocket: New Feature

- **Formatting / Lists**: applying a CSS style (text color, background, font size, font family) to a fully selected list item now puts the style on the `<li>` itself instead of wrapping the content in a `<span>`, so the bullet or number gets the same color and size as the text. Partially selected items, items with a nested list and element formats such as bold/italic keep wrapping the content as before; applying the same style again toggles it off the item. [#1460](https://github.com/xdan/jodit/issues/1460)

## 4.13.26

#### :bug: Bug Fix

- **Color picker**: pressing Enter in the hex input applied the color and closed the popup, but Chrome then fired `change` on the removed, still-focused input, so the same color was applied a second time and toggled off again. The widget now applies a typed value only once. [#1459](https://github.com/xdan/jodit/issues/1459)
- **Toolbar**: closing a button popup by clicking outside while the hex input had focus threw `NotFoundError: Failed to execute 'removeChild'`. Chrome fires `blur`/`change` in the middle of `removeChild`, the color callback re-entered the button's close routine, and it destructed the popup while the outer removal was still running. `ToolbarButton` now detaches the popup before closing it so a re-entrant close is a no-op, and `Popup.close()` blurs a focused control before removing the container so that Chrome and Firefox both run those handlers while the popup is still in the DOM (Firefox never fired them for a removed element, so the typed color was silently dropped there). [#1458](https://github.com/xdan/jodit/issues/1458)

## 4.13.25

#### :bug: Bug Fix

- **Decorators**: `@cacheHTML` (used by `UIButton.createContainer` and `ToolbarButton.createContainer`) kept a single template element per class for the whole page lifetime, keyed only by the constructor. When an editor was created inside an iframe (`ownerDocument`/`ownerWindow` options) and that iframe was later removed, every subsequent editor received `cloneNode` copies of a template that belonged to the destroyed document, and its toolbar buttons rendered but never reacted to clicks. The cache is now keyed by the owner document first and only then by the class, so each document builds its own templates. [#1457](https://github.com/xdan/jodit/issues/1457)

## 4.13.24

#### :bug: Bug Fix

- **Selection**: applying a block format while the selection sat in bare text inside a container block (e.g. a `<div>` that also holds paragraphs) replaced the whole container with the new element, merging all its blocks into one heading. The nearest-block search now skips container blocks that have block-level children and wraps the selected text island in a new block inside the container instead. Additionally, toggling a block format off inside a container (an `<h3>` inside a `<div>`) used to bare-unwrap the element, leaving orphan inline text that the `wrapNodes` plugin only restores at the editor root; such a block is now replaced with the default paragraph tag. Reported by Kevin Sormann (li-life web+it, Jodit PRO).

## 4.13.23

#### :bug: Bug Fix

- **Clean HTML**: the plugin's asynchronous walker stole focus back from an element the user had navigated to. Shift+Tab moved focus out of the editor, but when the walker then removed an empty text node left near the old caret position, it restored the selection — and selecting re-focuses the editor, yanking focus away from the target element a fraction of a second later. The caret is now only restored while the editor still owns focus; cleaning is unchanged. Reported by Ralf Pichler (Uniquare, Jodit OEM).

## 4.13.22

#### :bug: Bug Fix

- **Image processor**: an image with a percent-encoded data URI (`<img src="data:image/svg+xml,%3Csvg...">`) made `dataURItoBlob` call `atob` on a payload that is not base64, so the editor threw `InvalidCharacterError` out of the change handler — on every change while such an image was in the content. Percent-encoded payloads are now decoded as well, and a data URI that still cannot be decoded leaves the image untouched instead of breaking the editor. The plugin's private copy of the helper is gone; both paths share `modules/uploader/helpers/data-uri-to-blob`.

## 4.13.21

#### :bug: Bug Fix

- **Helpers**: when the caret line can only be revealed by scrolling the page itself (e.g. the editor is half-visible in a small viewport), `scrollIntoViewIfNeeded` fell back to `scrollIntoView()` with the default `block: 'start'` — the element was aligned to the viewport top and the page jumped as if PageDown was pressed on every Enter. The fallback now uses `block: 'nearest'` and scrolls the minimal distance, one line at a time, like a native textarea. Reported by Ralf Pichler (Uniquare, Jodit OEM).

## 4.13.20

#### :bug: Bug Fix

- **Search**: the next/previous/close/replace buttons of the search bar could be reached with Tab but did nothing on Enter/Space — the handlers listened only to `pointerdown`, while keyboard activation of a native button fires `click`. Keyboard-initiated clicks (`detail === 0`, which also covers screen readers) are now handled; pointer behaviour is unchanged. Fixes [#1440](https://github.com/xdan/jodit/issues/1440).

## 4.13.19

#### :bug: Bug Fix

- **Accessibility / toolbar**: split-button dropdown triggers (list type, color, etc.) now participate in Tab navigation and open with Enter/Space, as their `role="button"` promises. Thanks [@Sakshamm-Goyal](https://github.com/Sakshamm-Goyal) ([#1420](https://github.com/xdan/jodit/pull/1420), fixes [#1419](https://github.com/xdan/jodit/issues/1419)).
- **Accessibility / table**: the table-size picker is exposed as an ARIA grid with a single Tab stop — move the active cell with bounded arrow keys (the size preview stays in sync), insert the table with Enter, close the picker with Escape. Mouse and touch keep the same insertion path. Thanks [@Sakshamm-Goyal](https://github.com/Sakshamm-Goyal) ([#1421](https://github.com/xdan/jodit/pull/1421), fixes [#1418](https://github.com/xdan/jodit/issues/1418)).

#### :house: Internal

- **CI**: the greeting workflow failed on every new issue/PR — `actions/first-interaction` v3 renamed its inputs to snake_case (`issue_message`/`pr_message`/`repo_token`).
- **Dependencies (dev/build only)**: `webpack-cli` 7.2.2, `less` 4.8.1, `@swc/core` 1.15.47, `@playwright/test` 1.62.1, `js-yaml` 4.3.1, `@tony.ganchev/eslint-plugin-header` 3.4.4, `mini-css-extract-plugin` 2.10.2, `axios` 1.19.0, `dotenv` 17.4.2, `serialize-javascript` 7.0.7 ([#1424](https://github.com/xdan/jodit/pull/1424)–[#1439](https://github.com/xdan/jodit/pull/1439)); GitHub Actions: `actions/checkout` v7, `actions/stale` v11, `actions/labeler` v7, `softprops/action-gh-release` v3. The `@eslint/js` 10 bump was declined — it pairs with ESLint 10 while the repo is on ESLint 9 ([#1432](https://github.com/xdan/jodit/pull/1432)).

## 4.13.18

#### :bug: Bug Fix

- **Helpers/`inView`**: `getBoundingClientRect` returns fractional values while scroll offsets are integers, so a container scrolled right up to its limit could still appear to clip the element by a fraction of a pixel — `scrollIntoViewIfNeeded` then needlessly fell through to `elm.scrollIntoView()` and scrolled the whole page (breaking e.g. Perfect Scrollbar integrations). Elements clipped by less than a pixel are now treated as visible. Reported by Ralf Pichler (Uniquare, Jodit OEM).

## 4.13.17

#### :bug: Bug Fix

- **Uploader**: with `uploader.insertImageAsBase64URI: true` the `filesWereUploaded` event was never fired — images read as data-URI skip the server branch of `sendFiles`, which was the only place emitting the event. Now it also fires once all dropped/pasted images have been read and inserted as base64. Reported by Ralf Pichler (Uniquare, Jodit OEM).

## 4.13.16

#### :bug: Bug Fix

- **Enter**: pressing Enter with the caret at the bottom of a fixed-height (scrollable) editor left the new line clipped below the visible area — the view only caught up once you started typing. Three stacked causes: after splitting a paragraph the scroll targeted the left (already visible) half instead of the block that keeps the caret; `inView` treated a line clipped by the container's bottom edge as visible; and Chrome's scroll anchoring shifted the scroll position during the split. The editor now keeps the scroll stable across the split and follows the caret, scrolling the minimal distance (new line aligned to the bottom edge instead of jumping to the top). Fixes [#1300](https://github.com/xdan/jodit/issues/1300).

## 4.13.15

#### :rocket: New Feature

- **Uploader / insert popup**: new option `uploader.showTabInFileSelector` (default `true`). Set it to `false` to hide the _Upload_ (drag-and-drop) tab in the image/file insert popup while keeping the uploader configured for the file browser — previously any configured uploader forced the tab to appear. Fixes [#1406](https://github.com/xdan/jodit/issues/1406).

## 4.13.14

#### :nail_care: Polish

- **Languages**: Slovak locale polish — consistent capitalization (`Premenovať`, `Ukážka`, `Stiahnuť`) and translations for the file-browser actions (`Upload file`, `Remove file`, `Update file list`, `Select file`, `Edit image`, `Tiles view`, `List view`). Thanks [@KamikX](https://github.com/KamikX) ([#1417](https://github.com/xdan/jodit/pull/1417)).

## 4.13.13

#### :rocket: New Feature

- **Color picker**: the palette popup now has a text input for the color value — paste or type a hex code (`#FF0000`, `FF0000`, short `#F00`) or an `rgb()`/`rgba()` value and press Enter (or blur) to apply it. Previously the only way to pick a non-palette color was the native browser picker. Invalid values are ignored. Requested in [jodit-react#310](https://github.com/jodit/jodit-react/issues/310).

#### :house: Internal

- Regression tests: applying styles/commands (`color`, `fontsize`, `bold`) to a fully selected list hits every `<li>`, not just one (reported in [jodit-react#313](https://github.com/jodit/jodit-react/issues/313) against an older jodit; not reproducible on current code).

## 4.13.12

#### :house: Internal

- **Dependencies**: dev/build-only bumps — `webpack-dev-server` 6.0.0 ([#1400](https://github.com/xdan/jodit/pull/1400)), `fast-uri` 3.1.5 and `socket.io-parser` 4.2.7 (security, [#1416](https://github.com/xdan/jodit/pull/1416), [#1415](https://github.com/xdan/jodit/pull/1415)), `prettier` 3.9.6 with the repo reformatted to its new union-type wrapping (#1403), `terser-webpack-plugin` 5.6.1 (#1402) — the minimizer config now uses the `format` key instead of its deprecated `output` alias: the new plugin merges its own `format` on top of the user options, and passing both crashed the SWC minifier with ``duplicate field `format` ``. No runtime changes.

## 4.13.11

#### :rocket: New Feature

- **Languages**: Slovak (`sk`) localization — thanks [@KamikX](https://github.com/KamikX) ([#1412](https://github.com/xdan/jodit/pull/1412)). Also wired up the Persian (`fa`) and Swedish (`sv`) locales: both files have existed in `src/langs/` for years but were never registered in `src/languages.ts`, so `language: 'fa'` / `language: 'sv'` silently fell back to English. Swedish additionally got the missing `Spellcheck`/`Speech Recognize` plugin translations.

#### :bug: Bug Fix

- **File browser / i18n**: the "create directory" prompt reused the same `type name` translation key as file rename, so both prompts always showed the same text; it now uses its own `type dir name` key (translated in every locale). The French `type name` translation was also wrong — it read "type de fichier" ("file type") instead of a "enter the name" prompt. Thanks [@AntoineRoue](https://github.com/AntoineRoue) ([#1405](https://github.com/xdan/jodit/pull/1405)).

#### :house: Internal

- **Dependencies**: dev/build-only Dependabot bumps — `postcss` 8.5.25, `shell-quote`+`concurrently` (security), `http-proxy-middleware` 2.0.10 (security), `eslint-plugin-mocha` 11.3.0, `cssnano-preset-advanced` 8.0.2, `eslint-plugin-prettier` 5.5.6, `autoprefixer` 10.5.4, `@eslint/compat` 2.1.0, `@eslint/eslintrc` 3.3.6, `tsx` 4.23.1 (#1413, #1410, #1409, #1404, #1401, #1399, #1398, #1397, #1396, #1395); GitHub Actions bumps `setup-node` 7, `first-interaction` 3, `upload-pages-artifact` 5, `deploy-pages` 5, `sticky-pull-request-comment` 3 (#1390–#1394).

## 4.13.10

#### :house: Internal

- **Repository**: added a `funding` field (and a GitHub Sponsor button) pointing to Jodit PRO, refreshed the README header, pinned all GitHub Actions to commit SHAs, and added Dependabot (actions + npm), a PR path-labeler, a first-interaction greeting, a surgical stale-issue bot and release-note categories. No runtime changes.

## 4.13.9

#### :bug: Bug Fix

- **Mobile / adaptive toolbar**: with a custom `buttons` list and the default `buttonsMD`/`buttonsSM`/`buttonsXS`, resizing the editor narrower surfaced buttons that were never requested — the breakpoint sets are group-based defaults independent of `buttons`. The responsive breakpoint set is now constrained to `buttons`: resizing only ever drops buttons, never adds ones outside `buttons`. Set `buttonsMD`/`buttonsSM`/`buttonsXS` explicitly if you want a different per-breakpoint set. The default configuration (where `buttons` is the full superset) is unchanged. Fixes [#1389](https://github.com/xdan/jodit/issues/1389).

## 4.13.8

#### :house: Internal

- **Dependencies**: security/maintenance bumps — `axios` 1.18.0, `webpack-dev-server` 5.2.6, `tar` 7.5.21, `svgo` 4.0.2, `fast-uri` 3.1.4 (Dependabot). All dev/build-only. (#1384, #1385, #1386, #1387, #1388)

## 4.13.7

#### :bug: Bug Fix

- **Dialog**: event handlers passed via `options.events` are now attached to the dialog's emitter (as `FileBrowser` already does). A dialog fires `afterOpen`/`beforeClose` on its own emitter — unlike popups, which fire on the editor emitter — so those events were previously unreachable from the editor. Plugins that open dialogs (e.g. the PRO Button Generator) can now forward the editor's `events` config so `afterOpen`/`beforeClose` can be observed. Reported by Ralf Pichler (uniquare.com, Jodit OEM).

## 4.13.6

#### :bug: Bug Fix

- **Security / clean-html**: a `<script>` nested directly inside `<svg>` (or MathML) is now removed by `denyTags`. The deny/allow tag filter matched `node.nodeName` against an upper-cased hash, but foreign-namespaced elements keep their original case (an SVG `<script>` reports `"script"`, not `"SCRIPT"`), so the script slipped through the default `denyTags` and executed when the value was loaded into the editor. The lookup now normalises the tag name to upper case, so namespace can't bypass the filter — while still honouring `allowTags`. Fixes GHSA-45qg-252v-3f7p. Thanks to Roman Kis for the report.
- **Toolbar**: fixed `TypeError: Cannot redefine property: component` thrown when the editor is created with `cache: false`. `ToolbarButton.createContainer` (decorated with `@cacheHTML`) defined the `component` back-reference on the button element without `configurable`, i.e. non-configurable. With caching enabled the container is cloned (which drops the property), hiding the problem; with `cache: false` the container isn't cloned, so a button built after an editor became ready reached the constructor still carrying that non-configurable property and the constructor's redefine threw. The property is now defined as configurable, matching the base `UIElement`.

## 4.13.5

#### :house: Internal

- **Build**: pin the ESM build to the project's TypeScript (`node_modules/.bin/tsc`) instead of a bare `tsc` resolved from `PATH`. The `4.13.4` publish build broke after the GitHub runner image began shipping a newer global TypeScript that rejects options (`baseUrl`, `downlevelIteration`, `moduleResolution: "node"`) which the project's pinned TypeScript 6.0.2 still accepts. This re-releases the 4.13.4 security fixes, which never reached npm.

## 4.13.4

#### :bug: Bug Fix

- **Security / clean-html**: HTML smuggled into MathML/SVG (e.g. `<math><mglyph><html><body onload>`) is now stripped even when clean-html parses the fragment in a disconnected sandbox (`useIframeSandbox: false`). The guard used `isConnected`, which is `false` for a detached parse box, so the smuggled node slipped through; it now uses `box.contains()`. Fixes GHSA-rxcw-mc6f-6hr3 (mutation XSS via MathML/style rawtext carrier). Thanks @MatrixNeoKozak (#1380).
- **safeHTML**: guard `location` access when neutralising `javascript:` links so `sanitizeHTMLElement` no longer throws a `ReferenceError` in SSR / Node environments where `location` is undefined (#1380).

#### :house: Internal

- **Dependencies**: security bumps for `tar` 7.5.16, `form-data` 4.0.6, `js-yaml` 4.3.0, `launch-editor` 2.14.1, `webpack-dev-server` 5.2.5 (+ `http-proxy-middleware` 2.0.9), `ws` 8.21.1 / `engine.io` 6.6.9 / `socket.io-adapter` 2.5.8, and `websocket-driver` 0.7.5 (Dependabot alerts #189–#197). All dev/test-only. (#1373, #1374, #1375, #1376, #1377, #1382, #1383)

## 4.13.3

#### :rocket: New Feature

- **AsyncStorage**: `AsyncStorage.makeStorage(persistentOrStrategy, suffix, options?)` now accepts a third `options` argument with a `defaultProvider` field that overrides which provider backs the storage — `'local'` (localStorage), `'memory'`, or a custom `IAsyncStorage` implementation. When omitted the behaviour is unchanged (persistent IndexedDB with an in-memory fallback). The same option is exposed on the editor as the `asyncStorage` config option (`Jodit.make('#editor', { asyncStorage: { defaultProvider: 'local' } })`), so `jodit.asyncStorage` can be pointed at localStorage, memory, or your own backend without subclassing.
- **Slots**: a new `above` workplace slot (`editor.currentPlace.slots.above`) that always stays **above the toolbar** — the spot Google-Docs-style presence bars and banners live in. The toolbar box used to re-pin itself as the container's first child on every `toolbarContainer` access; it now keeps itself below any container children flagged with the `data-jodit-above-toolbar` attribute (the new slot carries the flag). The slot renders as nothing while empty and gets the standard border-bottom once filled, like the other slots.

#### :bug: Bug Fix

- **Storage**: `LocalStorageProvider.delete(key)` removed the entire storage scope (every key sharing the same `rootKey`/suffix) instead of just the requested key — `delete` behaved identically to `clear`. It now reads the JSON blob, drops only that key and writes the rest back. Affects `Jodit.modules.Storage`/`buffer`/`storage` and the `@persistent` decorator when a single key is deleted.

#### :house: Internal

- **Selection**: `Select.wrapInTagGen` no longer relies on the browser's `document.execCommand('fontSize', false, '7')` to split a non-collapsed selection into wrappable inline fragments. It now uses a pure-DOM implementation that splits the boundary text nodes and wraps every contiguous run of selected inline content (grouped per block) into a `<font>` element. This removes one more dependency on the deprecated `execCommand` API and makes selection wrapping (`commitStyle`, bold/italic/font/color, `wrapInTag`) behave identically across Chrome and Firefox. No public API or output change; covered by new `wrapInTag` tests.

## 4.12.42

#### :bug: Bug Fix

- **Insert YouTube/Vimeo video**: an inserted video was shown for a moment and then immediately removed. Since 4.11.2 `cleanHTML.denyTags` includes `iframe` by default, and the plugin's async cleanup walker (which runs ~300 ms after every change) stripped the freshly inserted embed — so the built-in Video button produced nothing that survived. Recognized YouTube/Vimeo player iframes (the output of the Video button / `convertMediaUrlToVideoEmbed`) are now exempt from the `denyTags` sweep and from the automatic empty `sandbox=""` (which would have blocked playback anyway); arbitrary and bare `<iframe>` elements are still removed as before. Fixes [#1381](https://github.com/xdan/jodit/issues/1381).

## 4.12.40

#### :nail_care: Polish

- **Insert image / file popup**: the tabs of the insert-image / insert-file popup now size to their labels, so long localized captions — e.g. the German "Datei hochladen" / "Durchsuchen" — are no longer clipped and the popup widens to fit. Previously each tab was forced to an equal column width, which cut off longer translations. The change is scoped to a new `jodit-file-selector` class, so other tab popups (link, video …) keep their fixed equal-column layout.

## 4.12.39

#### :bug: Bug Fix

- **Fullsize / global fullscreen**: exiting fullsize scrolled the whole page back to the top. Entering global fullsize puts `<html>` into `position: fixed`, which makes the browser reset the page scroll to `0`; that position was never restored on exit. The scroll offset is now saved when entering fullsize and restored with `window.scrollTo()` when leaving it. Fixes [#1255](https://github.com/xdan/jodit/issues/1255).
- **Scroll into view / Search**: `inView` (used by `scrollIntoViewIfNeeded`) only checked that an element wasn't below the viewport bottom, not that it wasn't above the top. An element scrolled **above** the visible area was therefore reported as visible, so navigating to it never scrolled — most visibly, cycling through search results and wrapping around to a match near the top of the page did not scroll up to it. `inView` now also requires the element's bottom to be at or below the viewport top. Fixes [#1279](https://github.com/xdan/jodit/issues/1279).

#### :rocket: New Feature

- **Link dialog / `link.deriveUrlFromText`**: new opt-in option (default `false`). When the link dialog is opened for a new link with an empty URL field, the URL is pre-filled from the selected text when it looks like a URL or email — a bare domain gets `https://` (`example.com` → `https://example.com`), an email gets `mailto:`, an already-schemed URL is kept as is, and plain text is left untouched. Requested in [#1248](https://github.com/xdan/jodit/issues/1248) / [#1323](https://github.com/xdan/jodit/issues/1323).
- **CSP `nonce` support**: added a `nonce` option that is applied to every `<style>`, `<script>` and `<link>` element Jodit injects at runtime (plugin styles, CDN scripts for ACE/beautify, downloaded stylesheets). Setting it to the nonce from your `Content-Security-Policy` header lets the editor run under a strict `style-src`/`script-src` policy without `'unsafe-inline'`. Requested in [#1276](https://github.com/xdan/jodit/issues/1276).

    ```js
    Jodit.make('#editor', { nonce: 'r4nd0m' });
    ```

#### :memo: Documentation

- **Getting started / CDN**: bumped the pinned Jodit version in the cdnjs/unpkg snippets in `README.md` and `docs/getting-started.md` from the stale `4.7.6` to `4.12.37`. Refs [#1208](https://github.com/xdan/jodit/issues/1208).

#### :house: Internal

- **Enter tests**: added a regression test asserting that pressing Enter with the caret at the bottom of a scrollable editing area scrolls to follow the cursor (and does not scroll when the caret line is already visible). Covers the scenario from [#1300](https://github.com/xdan/jodit/issues/1300), which works on the current version.

## 4.12.37

#### :bug: Bug Fix

- **Source mode / ACE options**: only a fixed set of `sourceEditorNativeOptions` (`theme`, `mode`, `wrap`, `showGutter`, `highlightActiveLine`) was applied to the ACE editor — any other native option, such as `fontSize`, `tabSize` or `useSoftTabs`, was silently dropped, so `sourceEditorNativeOptions: { fontSize: '30px' }` had no effect. The whole options object is now forwarded to ACE's `editor.setOptions()`, and the type accepts arbitrary native keys. Fixes [#1285](https://github.com/xdan/jodit/issues/1285).

## 4.12.36

#### :bug: Bug Fix

- **Lists / `enter: 'br'` mode**: converting a list type (`ul ↔ ol`, or applying a class/style that forces the REPLACE path) destroyed the list — `unwrapList` extracted the `li` content into a `DocumentFragment` that was dissolved on insertion, so `wrapList` received an empty detached node and the new `<ol>`/`<ul>` was never inserted into the document; the content was left as bare inline nodes. In the REPLACE path the `li` now stays in the document and is re-wrapped directly.
- **commitStyle / attributes**: a `number`/`boolean` attribute value (e.g. `commitStyle({ element: 'a', attributes: { tabindex: 2 } })`) could never be toggled off — the `attr()` getter returns a string, so the strict comparison against the raw value always failed and every re-apply took the CHANGE branch instead of UNSET. The value is normalized to a string before comparison now.
- **Selection**: `cursorInTheEdge()` (and its `cursorOnTheLeft`/`cursorOnTheRight` wrappers) threw `IndexSizeError` when the document had no selection ranges — `getRangeAt(0)` was called without checking `rangeCount`. It returns `null` now, as documented.
- **Selection**: `eachSelection()` threw `TypeError` when the selection root was an empty editor (`childNodes[-1]` produced an `undefined` start node).
- **Dom.isFragment**: fragments belonging to an inert document (`template.content`, `DOMParser` output) were not recognized because of a stale `defaultView` requirement — same class of problem already fixed for `Dom.isElement` earlier.
- **Dom.between**: when `end` was an ancestor of `start`, the ascent skipped over it and the callback kept firing for nodes far outside the intended range, up to the end of the tree.
- **Dom.replaceTemporaryFromString**: the regular expression hardcoded the `data-jodit-temp` attribute name instead of using the `TEMP_ATTR` constant and did not match a temporary element whose marker attribute has no value (`<span data-jodit-temp>`).
- **LazyWalker**: stopping a walk did not really cancel it — `stop()` called `cancelIdleCallback` with an id that was never assigned (dead code left from the pre-`scheduler.postTask` implementation) and the scheduler's `AbortController` was never aborted. Also, `setWork()` called before the first chunk had started did not cancel the previously scheduled pass. Repeated `setWork()` calls (the `clean-html` plugin does this on every change) piled up concurrent loops pumping the same generator, defeating the chunked-walk throttling. The pending task is now aborted in `stop()`.
- **LazyWalker**: the `affect` flag was not reset when a pass was interrupted via `break()`, so the next pass reported `end(affect = true)` even if it had not changed anything (a false `synchronizeValues` trigger for `clean-html`). It also processed `timeoutChunkSize + 1` nodes per chunk instead of the configured size.

#### :house: Internal

- **Dom**: the `Dom.replace(elm, 'p')` overload without a `create` instance is removed from the type surface — it always failed at runtime on an assertion (`Need create instance for new tag`); `create` is now required whenever the replacement is defined by a tag name or an HTML string. `Dom.isList` is honestly typed as `HTMLUListElement | HTMLOListElement`, `Dom.isComment` accepts `Nullable<Node>`, `isSameAttributes` no longer pretends to be a type predicate, `CommitStyle.isApplied` returns a real boolean.
- **Dom**: `nextGen` builds its sibling stack with `push` + `reverse` instead of `unshift` in a loop (was O(n²) on wide sibling lists); `isTag` computes the upper-case tag name lazily; the temporary-element regexp is compiled once at the module level.
- **Docs**: fixed the misleading/inverted JSDoc for `Dom.between`, `Dom.up` (root-check asymmetry), `Dom.safeInsertNode`, `LazyWalker` options and events, `cursorInTheEdgeOfString`, `isSuitElement` (`strictStyle` description was inverted), the `LazyWalker` example in the DOM module README (options object, not a number), and the `Dom.replace` example (missing `create` argument).
- **Tests**: new coverage for `Dom.between`, `Dom.isFragment` (inert documents), `Dom.replace`, `Dom.replaceTemporaryFromString`, wide sibling traversal order in `Dom.find`, `LazyWalker` restart/affect-flag reset, `cursorInTheEdge` without a selection, `eachSelection` on an empty editor, `ul → ol` conversion in `enter: 'br'` mode, and toggling a numeric attribute via `commitStyle`.
- **Tests / hermetic images**: the resize, image-editor and image-properties karma tests that wait for a real image load no longer fetch `https://xdsoft.net/jodit/files/artio.jpg`/`th.jpg` from the live server — they use the byte-identical `tests/artio.jpg` already served by karma, so a slow or unreachable xdsoft.net can't time these tests out anymore (~17 tests were flaking on degraded networks). The `onLoadImage` test helper now also rejects with a clear `failed to load "<src>"` message on an image `error` event instead of hanging until the mocha timeout.

## 4.12.35

#### :bug: Bug Fix

- **Ajax / GET requests**: when a request URL already contained a query string (e.g. `filebrowser.ajax.url: '/connector/index.php?uid=123'`), `prepareRequest` corrupted it — `parseQuery` received the whole URL instead of just its query part, so the URL path was glued into the first parameter name (`index.php?connector%2Findex.php%3Fuid=123&...`) and the baked-in parameters were duplicated instead of being merged with (and overridden by) the request data. The query part is now extracted before parsing, so URL parameters merge cleanly and `data` keys take priority. Reported by a customer (EventSystemPro, Jodit Multi PRO).

## 4.12.34

#### :rocket: New Feature

- **Image editor / `openImageEditor` save contract**: `ImageEditorActionBox.action` now also accepts `'saved'` (plus an optional `newPath`). A replacement image editor (e.g. the Jodit PRO one, which uploads the fully edited blob itself through the connector's `imageSave` action) can report "the file is already persisted" — the core then skips the server `resize`/`crop` request and only runs the success wiring (file browser refresh, in-content `<img>` swap via `onSuccess(newPath)`). Previously every save was forced through `dataProvider.resize`/`crop`, which produced a redundant request that could 404 ("Source not found") when the editor was opened from the Image properties dialog.

#### :bug: Bug Fix

- **Dialog**: destructing a dialog from its own `afterClose` handler (a common pattern for one-shot dialogs, e.g. the finder preview lightbox) made `close()` throw `TypeError: Need subject` — after the handler ran, `close()` still fired `joditCloseDialog` on `this.ow`, which the destructor had already cleared. `close()` now skips that fire when the dialog is being destructed.

## 4.12.33

#### :bug: Bug Fix

- **Image properties / edit remote image**: when downloading an external image to the host failed, the alert displayed the raw template `There was an error loading %s` — the error message was passed as `alert`'s second argument (the callback slot) instead of being substituted into the placeholder. The message is now formatted through `i18n('There was an error loading %s', error.message)`, so the alert shows the actual (translated) error.

#### :house: Internal

- **ESM build**: `@jodit/image-editor` added to the `allowPackages` allowlist of the alias-imports resolver, so the ESM build keeps the package as an external import — groundwork for the Jodit PRO image editor built on it.
- **Image editor tests**: expanded crop/resize scenarios (with and without aspect ratio) and new acceptance tests for the `afterImageEditorSave` event (correct `action`/`box` payload on Save / Save as).

## 4.12.32

#### :bug: Bug Fix

- **Editor size / external toolbar**: when the `toolbar` option points to an external element (the toolbar renders outside the editor container), the workplace height was still computed as `container height − toolbar height`, so the editing area was wrongly shrunk by the height of a toolbar that wasn't inside the container. The toolbar height is now subtracted only when the toolbar actually lives inside the container. Reported in [#920](https://github.com/xdan/jodit/discussions/920).

## 4.12.31

#### :bug: Bug Fix

- **Security / sanitizeHTMLElement (`javascript:` link XSS, CWE-79/83)**: the `href` safety check used a bare `href.trim().indexOf('javascript') === 0` — unlike the `isDangerousUrl` normalization applied to every other URL attribute, it was case-sensitive and did not strip control bytes, tabs or newlines. So a dangerous `href` survived sanitization (and persisted in the stored `editor.value`) when the scheme was upper/mixed-case (`JAVASCRIPT:`), prefixed by a C0 control byte (`\x01javascript:`), or split by an embedded tab/newline (`java\tscript:`) — all of which a browser still resolves to `javascript:` on click, executing attacker script in any page that renders the stored value. `href` is now routed through the same `isDangerousUrl` normalization (strips control characters and lowercases before matching the scheme), so these obfuscations are neutralized like every other URL attribute. Affected all versions through 4.12.30. Responsibly reported by Younghun Ko of AhnLab ([@koyokr](https://github.com/koyokr)) (GHSA-j839-gqq4-gf9j).

## 4.12.30

#### :bug: Bug Fix

- **Paste from Excel / "Keep" formatting**: content copied from MS Excel (and other apps that wrap the clipboard in a bare `<html>` tag) lost all styling — table cells styled by class in a `<style>` block (e.g. `.xl31 { background:#FCE4D6 }`, the typical Excel export) came in with no background, fonts or alignment. `applyStyles` (the _Paste as HTML → Keep_ path) only inlined `<style>` rules when the opening tag carried attributes (`<html …>`, as Word emits); Excel emits a bare `<html>`, so the rules were never inlined and were dropped together with the `<style>` block. The opening `<html>` tag is now matched with or without attributes, so class-based styling is inlined onto the cells and survives. Reported in [#1362](https://github.com/xdan/jodit/issues/1362).

## 4.12.29

#### :bug: Bug Fix

- **Event emitter (memory hygiene in SPA / Shadow DOM)**: `EventEmitter` stores its per-subject handler namespaces under a `__JoditEventEmitterNamespaces<timestamp>` property, but on `off()`/`destruct()` it only set that property to `undefined` instead of removing it. On long-lived subjects such as `window`, repeatedly creating and destroying editors in a single-page application left a growing pile of leftover `undefined` keys on the object. The property is now `delete`d on cleanup, so nothing lingers after `destruct()`. Reported by Ralf Pichler (uniquare.com, Jodit OEM).

## 4.12.28

#### :bug: Bug Fix

- **Security / clean-html (mutation XSS, CWE-79)**: the HTML sanitizer (`safeHTML`) walked the parsed value as elements, but a handler smuggled as `<style>` rawtext inside a MathML/SVG foreign-content carrier (e.g. `math > mtext > table > mglyph > style` hiding an `<img onload=…>`) was never an element during that walk. A later serialize-reparse then hoisted the `<img>` out of `<style>` into a live HTML node with its `on*` handler intact, so an application that re-rendered `editor.value` could execute attacker script with no user interaction — a stored XSS in the default config affecting all 3.x/4.x through 4.12.27. The fix drops the smuggled HTML at the source: any HTML-namespace element the parser placed inside `<math>`/`<svg>` outside an integration point (`foreignObject`/`annotation-xml`/`desc`/`title`) is removed before the walk, which also covers carriers nested one level deeper without a re-parse loop. Legitimate MathML/SVG content and top-level `<style>`/`<script>` are preserved. Responsibly reported by Younghun Ko of AhnLab ([@koyokr](https://github.com/koyokr)) (GHSA-rxcw-mc6f-6hr3).

## 4.12.26

#### :bug: Bug Fix

- **Security / Helpers (prototype pollution)**: `Jodit.modules.Helpers.set(chain, value, obj)` walked the dot-separated `chain` and created/followed each segment without filtering prototype-mutating keys, so a chain such as `__proto__.polluted` (e.g. `set('__proto__.polluted', 'yes', {})`) could reach and mutate `Object.prototype` (CWE-1321). `set` now bails out when any segment is `__proto__`, `constructor`, or `prototype`, reusing the same guard added for `Jodit.configure()` in 4.12.18. Responsibly reported by Junming Wu.

## 4.12.25

#### :bug: Bug Fix

- **Source mode / complex scripts (Thai, Arabic, Hindi, Hebrew, Persian)**: the ACE source editor was loaded from CDN at version **1.4.2 (2018)**, which predates working bidirectional-text and combining-character support — complex-script text rendered misaligned with the underlying code ("invisible characters" after lines), the caret/selection landed on the wrong characters and copying lost as many characters as there were combining marks. The default `sourceEditorCDNUrlsJS` now points to **ACE 1.43.3**, which ships an automatic per-line bidi handler and years of complex-script rendering fixes; all existing source-mode integration tests pass against the new build, plus new regression tests for the Thai round-trip and the bidi layer.

## 4.12.24

#### :rocket: New Feature

- **Link dialog**: new opt-in option `link.ariaLabelInput` (default `false`) adds an **Aria label** text field to the Insert/Edit link form. It reads the existing `aria-label` when editing and writes it to the `<a>` on submit (clearing it when empty) — useful for accessibility when several links share the same visible text (e.g. multiple "here" links a screen reader can't tell apart). Addresses [#1204](https://github.com/xdan/jodit/issues/1204).
- **Image editor**: new `afterImageEditorSave` event, fired when the user clicks **Save** / **Save as** in the image editor (crop/resize). The handler receives the action box `{ action: 'resize' | 'crop', box }` (and the new name for _Save as_), so you can react to the applied crop/resize — e.g. update the image's aspect ratio or set its real size. The existing `afterImageEditor` only fired when the editor _opened_. Addresses [#820](https://github.com/xdan/jodit/issues/820).
- **Uploader**: new `uploader.beforeUpload(files)` hook, called with the file list right before upload (or base64 read). Return `false` to abort — useful for client-side validation of size/type/count; `this` is the uploader (so `this.j` is the editor). Addresses [#1329](https://github.com/xdan/jodit/issues/1329).
- **Table / Select cells**: **Ctrl/Cmd + click** now toggles individual cells into a non-contiguous selection (clicking an already-selected cell removes it), in addition to the existing click-and-drag rectangular selection. The cell properties popup opens for the accumulated selection, and toolbar actions (background color, etc.) apply to every selected cell. Previously each Ctrl+click reset the selection to the single clicked cell. Fixes [#1163](https://github.com/xdan/jodit/issues/1163).
- **Backspace/Delete**: new option `delete.disableCases` (a `Set<string>`) lets you turn off individual Backspace/Delete cleanup behaviors that the plugin applies after the native deletion — e.g. `delete: { disableCases: new Set(['join-neighbors']) }` stops Backspace at the start of a paragraph from merging it into the previous one. Available keys: `remove-unbreakable`, `remove-not-editable`, `remove-char`, `table-cell`, `remove-empty-parent`, `remove-empty-neighbor`, `join-two-lists`, `join-neighbors`, `unwrap-first-list-item`. Addresses [#1060](https://github.com/xdan/jodit/issues/1060).
- **Clean HTML**: new opt-in option `cleanHTML.collapseEmptyValueToEmptyString` (default `false`). When the editor holds only a single empty block — e.g. `<p><br></p>` left in the DOM after the user deletes all content (contenteditable keeps that caret container) — `editor.value` and the synced source element now return an empty string `''` instead of `<p><br></p>`, which is what forms usually expect on submit. Real content (including a `<p><br></p>` followed by other blocks) is never collapsed. Addresses [#1149](https://github.com/xdan/jodit/issues/1149).

#### :bug: Bug Fix

- **Font select button**: with the font control rendered as a select (`controls: { font: { component: 'select' } }`), unstyled text showed the editor's raw default font stack (e.g. `-apple-system`) on the button instead of `Default`. The font control's `value` now returns an empty value when the computed font-family equals the editor's own default, so the button shows the `Default` list entry. Fixes [#1370](https://github.com/xdan/jodit/issues/1370).

## 4.12.23

#### :bug: Bug Fix

- **Search (Ctrl+F)**: pressing Enter in the search input **submitted the parent `<form>`** instead of jumping to the next match — the `preventDefault()` for Enter lived inside a debounced handler, so it ran only after the browser had already dispatched the form submission. Enter is now canceled synchronously, while the search logic itself stays debounced. Fixes [#918](https://github.com/xdan/jodit/issues/918).
- **i18n / language bundles**: translations for keys that were missing from `ar.js` never reached the build — the master i18n key list was generated **only from `ar.js`**, and every other language is serialized as an array indexed by that list, so existing translations for the ordered-list menu items (_Lower Alpha_, _Lower Greek_, _Lower Roman_, _Upper Alpha_, _Upper Roman_ — translated in de/es/fi/it/ja/pt_br) and a dozen other keys were silently dropped from every bundle. The key list is now built as the **union of all language files**. Fixes [#997](https://github.com/xdan/jodit/issues/997).
- **Custom `ownerWindow` (editor created inside an iframe)**: UI components (toolbar collection, popups, dialogs) always kept the **global** `window` as their owner window instead of the configured one. Popup/dropdown outside-click close handlers were therefore bound to the wrong window — clicks inside the iframe never reached them, so toolbar dropdowns did not close on an outside click. `ViewComponent` now inherits the owner window from its parent view. Fixes [#965](https://github.com/xdan/jodit/issues/965).
- **Toolbar content controls (`getContent`)**: controls rendered through `getContent` (e.g. the FileBrowser **Upload** button) never ran the status calculation, so their `isDisabled`/`isActive`/`update` callbacks were silently ignored — the Upload button stayed enabled even when the backend permissions (`canI('FileUpload')`) said otherwise. `ToolbarContent.update()` now evaluates the control's status like regular toolbar buttons and also propagates the disabled state to nested form controls (the file `<input>` of the Upload button). Thanks @WatchfulEyeOfZod for the diagnosis and the patch draft. Fixes [#1094](https://github.com/xdan/jodit/issues/1094).
- **Inline toolbar / Iframe mode**: with `iframe: true` the selection toolbar (`toolbarInlineForSelection`) opened far away from the selected text — the popup was positioned by `range.getBoundingClientRect()`, whose coordinates are **iframe-local**, while the popup itself lives in the host document. The iframe offset is now added to the selection bound. Fixes [#1058](https://github.com/xdan/jodit/issues/1058).
- **Paste toolbar button**: the _Paste from clipboard_ toolbar button inserted only the **plain text** flavor of the clipboard, while Ctrl+V pasted the full HTML — the button explicitly requested `text/plain` from `navigator.clipboard.read()` even when `text/html` was available. The button now prefers the HTML flavor (falling back to plain text), so both paste paths behave the same. Fixes [#1061](https://github.com/xdan/jodit/issues/1061).
- **Format block (H1–H6 / paragraph)**: applying a heading to a block pasted from an external source seemed to do nothing — the tag actually changed, but leftover inline styles like `font-weight: normal; font-size: 24px` visually overrode the new format, so an `<h2>` looked exactly like the old text. When a block format is applied, the conflicting `font-size`/`font-weight` inline styles are now removed from the block (other styles like color stay). Fixes [#1063](https://github.com/xdan/jodit/issues/1063).
- **Backspace/Delete next to a table**: pressing Backspace at the start of a paragraph that follows a table (or Delete at the end of a paragraph before one) merged the paragraph's text **into the `<table>` element itself** — it landed after `</tbody>`, which is invalid HTML; on the next parse the browser foster-parents such content out of the table, corrupting the document and causing follow-up DOM errors (the `Failed to execute 'appendChild'` console spam from the report). The join logic now merges the text into the edge table **cell** (last cell for Backspace, first for Delete). Covers [#1064](https://github.com/xdan/jodit/issues/1064).
- **Paste from Word (`askBeforePasteFromWord`)**: office content was frequently mis-detected as plain HTML, so the generic _Paste as HTML_ dialog appeared instead of the Word one. The detector only matched a `Microsoft Word N` meta generator or `mso-` styles in **double** quotes combined with `<font>` tags — while the raw Word clipboard fragment uses **single-quoted** `style='mso-…'`, unquoted `class=MsoNormal`, an unquoted `ProgId` meta and office XML namespaces (and modern Word emits no `<font>` at all); LibreOffice/OpenOffice content was never detected. The detector now also recognizes all of these markers. Fixes [#1078](https://github.com/xdan/jodit/issues/1078).
- **Drag and drop (`enableDragAndDropFileToEditor: false`)**: dropping a file (e.g. a JPG from another window) into the editor still embedded it — with the option off no handler was bound to the `drop` event, nothing called `preventDefault`, and Firefox inserted the dropped image **natively**. With the option disabled the editor now cancels file drops, so they do nothing — as the option promises. Fixes [#1077](https://github.com/xdan/jodit/issues/1077).
- **AI Assistant**: the _Insert After_ button placed the generated text after the **first** node of the selection — with several selected paragraphs the result landed inside/after the first paragraph instead of after the whole selection. The insertion point is now the collapsed **end** of the selection, so the result follows everything that was selected; single-word/sentence behavior is unchanged. Fixes [#1263](https://github.com/xdan/jodit/issues/1263).
- **Color / Select cells**: applying a text or background color from the main toolbar to table cells selected with the `select-cells` plugin (click or drag-select a cell — typical for tables pasted from Word) silently did nothing: the cell selection drops or collapses the native range, so the color was committed as a pending caret format in an empty `<span>` **outside** the table. When cells are selected and the native selection is collapsed, the `forecolor`/`background` commands now recolor the content of every selected cell (including nested spans carrying their own Word colors). Fixes [#1250](https://github.com/xdan/jodit/issues/1250).
- **Shadow DOM / Table**: clicking a table cell inside a Shadow DOM editor (the `shadowRoot` option, e.g. a Stencil/web component integration) never opened the cell properties popup (background, vertical align, split/merge, add/remove row & column). `document.elementFromPoint` does not pierce shadow boundaries — it returns the shadow **host** — so the `select-cells` plugin could not find the clicked cell on `mouseup`. The hit-testing now starts from the configured shadow root in `select-cells` (cell selection on click and drag-select), `add-new-line` (the _Break_ line over tables/images) and `Popup.getKeepBound`. Fixes [#1312](https://github.com/xdan/jodit/issues/1312).

## 4.12.22

#### :bug: Bug Fix

- **Clipboard (copy/cut inside the editor)**: copying or cutting a selection that sat **entirely inside the text** of a formatted element (e.g. selecting part of a bold-italic word with the mouse) put the bare text into the clipboard — the `<strong>`/`<em>`/… context was lost, so pasting it elsewhere dropped the formatting. Native browser copy keeps that context, but Jodit intercepts copy/cut and serialized only the range contents. The copied fragment is now wrapped in shallow clones of the selection's inline ancestors, like browsers do. Fixes [#1202](https://github.com/xdan/jodit/issues/1202).
- **Source mode / multiple editors**: switching an editor into source mode focused its code mirror **unconditionally** — when the switch happened programmatically (e.g. a Vue/React wrapper re-initializing the editor) it pulled the focus out of the editor the user was typing in. The mirror is now focused only when the focus is not already inside another editor or control. Fixes [#1356](https://github.com/xdan/jodit/issues/1356) (follow-up to [#1313](https://github.com/xdan/jodit/issues/1313)).
- **Limit (`limitChars` + `countTextSpaces`)**: the character limiter never counted spaces — even with `countTextSpaces: true` the limit applied to non-space characters only (`limitChars: 10` allowed `I   am    only     8` because only 8 visible characters were counted), while the status-bar counter showed the space-inclusive number. With `countTextSpaces: true` the limiter now counts characters the same way as the counter — including spaces. Fixes [#1144](https://github.com/xdan/jodit/issues/1144).
- **Value assignment re-requested images (jodit-react)**: every `editor.value = …` assignment parsed the HTML into a helper element of the **live** document to sanitize it, so the browser issued a network request for every `<img>` in the value — with wrappers that sync the value on each change (e.g. jodit-react `onChange`), the image URLs were re-requested on every click/keystroke. The sanitize sandbox is now an **inert document** (`implementation.createHTMLDocument`), which never loads sub-resources; `Dom.isElement`/`Dom.isHTMLElement` no longer require a browsing context (`defaultView`), so the sanitizer keeps working on inert nodes. The internal `safeHTML` hook is now fired as an event for extensibility. Fixes [#1237](https://github.com/xdan/jodit/issues/1237).
- **Inline toolbar (`toolbarInlineForSelection`)**: clicking a button in the selection toolbar (e.g. _Bold_) applied the command but closed the toolbar, even though the selection was still active — applying several formats required re-selecting the same text again and again. After a command fired from inside the popup, the selection toolbar is now reopened while the selection is not collapsed. Fixes [#1238](https://github.com/xdan/jodit/issues/1238).
- **Clean HTML (`allowTags`)**: when `cleanHTML.allowTags` was configured as a map with per-tag attribute rules (e.g. `{p: true, a: {href: true}}`) and the content contained a tag **outside** the list that had attributes (e.g. `<meta charset="utf-8">` from pasted e-mail HTML), the cleanup worker threw `TypeError: Cannot read properties of undefined` on every pass — the editor "crashed" on the first click and disallowed tags were never removed. The attribute filter now skips tags that are not in the allow list (the tags filter removes them). Fixes [#1224](https://github.com/xdan/jodit/issues/1224).
- **Paste (plain text)**: pasting plain text containing a stray `<` (e.g. `TD}gy{<KMj3ScW1[efbi`) lost everything after the bracket — the clipboard text was inserted through the HTML path, so `<KMj3…` was parsed as an unclosed tag and swallowed the rest of the string. When the clipboard contains **only** `text/plain` (and it is not actual HTML), special characters are now escaped before insertion, so `<`, `>` and `&` survive as literal text; the `nl2brInPlainText` line-break conversion still applies after escaping. Fixes [#1227](https://github.com/xdan/jodit/issues/1227).
- **i18n (Turkish)**: the Word/Excel paste prompt ("The pasted content is coming from a Microsoft Word/Excel document…") was shown in **German** when the editor language was set to Turkish — `langs/tr.js` contained a copy of the German translation for that key. Replaced with the proper Turkish text. Fixes [#1245](https://github.com/xdan/jodit/issues/1245).
- **Dialog**: a dialog (e.g. _Paste as HTML_) could be resized by its corner handle to a size smaller than its own header, content and footer, so the footer buttons ended up rendered outside the dialog box. Interactive resizing is now clamped to a minimum size: `dialog.minWidth`/`dialog.minHeight` options when set, otherwise the sum of the header, the content's CSS `min-height` and the footer (and the footer buttons' row width). Fixes [#1262](https://github.com/xdan/jodit/issues/1262).
- **Resize handler / Iframe**: resizing the **editor itself** by the statusbar handle was jerky in `iframe` mode — while dragging, the editor height jumped between two values. Same root cause as the image-resizer fix below: `mousemove` events proxied from the editor's iframe carry iframe-viewport coordinates and were mixed as-is with host-window ones; they are now shifted into the host coordinate space (checked via `e.view`). Fixes [#1287](https://github.com/xdan/jodit/issues/1287).
- **Resizer / Iframe**: resizing an image (or table) by its handles was jerky in `iframe` mode (e.g. with `editHTMLDocumentMode`) — the size jumped while dragging, making it impossible to set precisely. During a drag, `mousemove` events arrive both from the host window (pointer over the resize frame) and proxied from the editor's iframe (pointer over the content), but the iframe-viewport coordinate correction was applied to **all** of them, so host-window events were shifted by the workplace offset. The correction is now applied only to events that originate from the iframe window (`e.view`). Fixes [#1264](https://github.com/xdan/jodit/issues/1264).

#### :house: Internal

- **Popup tests**: added a regression test asserting that with `allowTabNavigation: true` an inner popup (a dropdown opened from a button inside another popup — e.g. the image _Horizontal align_ list) is positioned next to its trigger button. With that option the inner popup is appended into the button inside the outer popup, whose CSS `transform` shifts `position: fixed` coordinates; covers [#1265](https://github.com/xdan/jodit/issues/1265) (already fixed in 4.12.8 by the `getFixedPositionOffset` containing-block compensation from [#1350](https://github.com/xdan/jodit/issues/1350)).
- **Shadow DOM tests**: added regression tests asserting that with the `shadowRoot` option the image **resizer frame**, the **image properties dialog** (double click) and the **inline popup** all open correctly inside the shadow root. Covers the scenario from [#1109](https://github.com/xdan/jodit/issues/1109), which does not reproduce with a vanilla Shadow DOM.
- **Tooltip tests**: added a regression test asserting that buttons inside the table-cell inline popup show their tooltip on hover. Covers [#1141](https://github.com/xdan/jodit/issues/1141), fixed back in 4.2.40.
- **Image-processor tests**: added regression tests asserting that a base64 (`data:`) image is replaced with a `blob:` URL **only in the view** and never leaks into `editor.value`, the source element, the controlled-value loop (value re-assigned on every change, as jodit-react does) or the value left after `destruct()` (React remount). Covers the scenario from [#1244](https://github.com/xdan/jodit/issues/1244), which does not reproduce in the core editor.
- **Selection tests**: added a regression test asserting that `editor.selection.insertHTML()` called after the editor lost focus (e.g. from a click handler on a non-focusable page element) inserts at the previously saved caret position instead of the start of the editor. Covers the scenario from [#1239](https://github.com/xdan/jodit/issues/1239), which does not reproduce on the current version in Chrome or Firefox.
- **Color tests**: added a regression test asserting that applying a font color over a selection that includes a whole table recolors the text in **every** cell — including cells whose color sits on the `<td>` itself (as Word produces) rather than on inner spans. Covers the scenario from [#1221](https://github.com/xdan/jodit/issues/1221), which does not reproduce on the current version.
- **Select-cells tests**: added a regression test asserting that the table cells popup stays open after a fast drag-select — including a pending trailing throttled `mousemove`, the Firefox redraw-hack cleanup, debounced history changes and the browser's `click` dispatched on the common `TR` ancestor. Covers the scenario from [#1174](https://github.com/xdan/jodit/issues/1174), which does not reproduce on the current version in Chrome or Firefox.
- **Paste tests**: added regression tests asserting that Word's inter-word spaces placed in their own spans (`<span style="letter-spacing:-.5pt"> </span>`) survive pasting in every mode (_keep_, _clean_, _text_). Covers the scenario from [#1230](https://github.com/xdan/jodit/issues/1230), which does not reproduce on the current version (verified with the full table HTML from the issue).
- **Resizer tests**: added a regression test asserting that in `iframe: true` + `editHTMLDocumentMode: true` mode the image resize frame is hidden when the iframe content is scrolled (the `iframe` plugin proxies the inner window's `scroll` event into the main window, where the `resizer` plugin listens). Covers the scenario from [#1266](https://github.com/xdan/jodit/issues/1266), which does not reproduce on the current version.

## 4.12.21

#### :bug: Bug Fix

- **Security (stored XSS)**: the HTML sanitizer (`safeHTML`) stripped `on*` event handlers and `javascript:` links but left several executable constructs in the serialized editor value, so an application that re-rendered `editor.value` as trusted HTML could execute attacker script. It now also: drops `iframe[srcdoc]`; removes `data:text/html` / `data:application/xhtml` (and SVG `data:` URLs in `iframe`/`object`/`embed`/`frame`) sources; and strips `javascript:`/`vbscript:`/`livescript:`/`mocha:` from every URL-bearing attribute (`src`, `data`, `action`, `formaction`, `poster`, `background`, `xlink:href`), not just `<a href>`. Safe `data:image/*` sources (e.g. base64 PNG/SVG used in `<img>`) are preserved. Responsibly reported by Yuji Tounai ([@yousukezan](https://x.com/yousukezan)).
- **Paste (Insert as Text)**: pasting multi-line content with the _Insert as Text_ option lost its line breaks — the escaped text kept raw newlines that collapse to spaces when rendered. The _Insert as Text_ path now converts newlines to `<br>` (gated on `nl2brInPlainText`, like the plain-text paste path). Fixes [#1093](https://github.com/xdan/jodit/issues/1093).
- **Hotkeys**: the default keyboard shortcut for _Insert Unordered List_ (`Ctrl/Cmd+Shift+8`) never fired — both variants were written as a single comma-joined string `'ctrl+shift+8, cmd+shift+8'` instead of two separate array entries, so the combined value never matched a real keypress. Fixes [#1079](https://github.com/xdan/jodit/issues/1079).
- **Color / Brush button**: the brush (text/background color) button never reflected the color under the caret. Its `update` handler computed the current color into the icon fill but then **unconditionally** reset `icon.fill` to an empty string on every toolbar update, discarding it — which also made the icon render invisibly against some themes (`editorCssClass`). The computed fill is now kept when a color is present (and only cleared when there is none). Fixes [#195](https://github.com/xdan/jodit/issues/195) and [#182](https://github.com/xdan/jodit/issues/182).
- **Toolbar / Selection**: when a text selection was started inside the editor and the mouse button was released **outside** of the editable area (a drag-select that ends over the page), the editor never received the `mouseup` event, so the active state of toolbar buttons (Bold, Italic, etc.) was not recalculated and stayed stale. A document-level `mouseup` listener now re-fires `changeSelection` when the selection still belongs to the editor, so the toolbar updates correctly. Fixes [#1251](https://github.com/xdan/jodit/issues/1251).
- **Media embed (YouTube & Vimeo)**: real-world share URLs were not converted to an embedded player. For YouTube, short links of the form `https://youtu.be/<id>?si=…` (the _Share_ button format) and `?t=` timestamp links were inserted as plain text — the video id sits in the path but was only read when there was no query string — and `/shorts/<id>` / `/live/<id>` produced a broken `embed/shorts/<id>` src. For Vimeo, `?share=copy` tracking params and `channels/<name>/<id>` / `groups/<name>/videos/<id>` URLs produced a broken `video/channels/…` src. `convertMediaUrlToVideoEmbed` now extracts the video id (and the unlisted Vimeo hash) from the URL path, ignoring tracking params and channel/group/`embed`/`shorts`/`live` prefixes, and also recognises the `m.youtube.com` (mobile) and `music.youtube.com` hosts. Fixes [#1209](https://github.com/xdan/jodit/issues/1209).
- **Indent / Lists**: the _Decrease Indent_ (outdent) toolbar button stayed disabled when the cursor was inside a nested list item, even though `Shift+Tab` could un-nest it. The button's enabled state only considered an inline indent margin and ignored list nesting. It is now also enabled when the cursor sits in a list whose parent is another list item (matching the `tab` plugin's outdent behaviour). Fixes [#1247](https://github.com/xdan/jodit/issues/1247).
- **Uploader (base64)**: with `uploader.insertImageAsBase64URI = true`, dropping or pasting images in formats outside the default `imagesExtensions` list — notably `.svg`, `.bmp`, `.webp` — failed with `Need Url for Ajax Request` instead of being inlined as a data URI (the file fell through to the server-upload path). The default `imagesExtensions` now also includes `webp`, `bmp`, `svg`, `tiff` and `avif`. Fixes [#1228](https://github.com/xdan/jodit/issues/1228).
- **Paste (Insert only Text)**: pasting multi-paragraph HTML with the _Insert only Text_ option collapsed everything into a single paragraph — block boundaries became spaces, so the text could no longer be split into list items or separate blocks. `stripTags` gained an opt-in `blockBr` mode and the _Insert only Text_ path now uses it (gated on `nl2brInPlainText`), so paragraphs are separated by `<br>`. The default `stripTags` behaviour (space-joined single-line plain text) is unchanged. Fixes [#1232](https://github.com/xdan/jodit/issues/1232).
- **Paste from Word**: list items pasted from Microsoft Word kept their auto-generated marker text — the bullet glyph or the literal item number (`1.`, `2.`, …) leaked into the content as plain text. Word emits these markers inside `<span style="mso-list:Ignore">` elements that are explicitly flagged as display-only; both paste paths now drop those spans entirely instead of just stripping their attributes — `cleanFromWord` (the _Clean_ / _As text_ options) and `applyStyles` (the _Keep_ / insert-as-HTML option). Fixes [#948](https://github.com/xdan/jodit/issues/948).

#### :house: Internal

- **Accessibility tests**: added a regression test asserting that a toolbar button's `aria-label` is placed on the interactive `<button>` element (not only on the wrapper `<span>`), covering the toolbar-specific case of [#1261](https://github.com/xdan/jodit/issues/1261) (already fixed in 4.9.7).
- **Color tests**: added a regression test for applying a single font color over a selection that already contains several different colors — every part of the text must be recolored, none left without a color, covering [#169](https://github.com/xdan/jodit/issues/169) (already fixed in the v4 style engine).

## 4.12.18

#### :rocket: New Feature

- **Drag and drop element**: added a `startDragElement` event so another plugin can begin dragging a specific element programmatically — e.g. from a dedicated drag handle/anchor shown next to a block. Fire `editor.e.fire('startDragElement', element, mouseEvent)`; the element does **not** need to be listed in `draggableTags` (the listener is registered even when that list is empty), so handles can move elements such as `<pre>` code blocks that are not auto-draggable.

#### :bug: Bug Fix

- **Formatting / Selection**: toggling Bold/Italic/Underline (etc.) on a collapsed cursor and then clicking in the editor lost one or more of the pending formats. The click placed the caret just before the empty marker elements, so `clean-html` removed them. The caret is now moved back into the innermost pending marker on click, and `clean-html` keeps empty inline elements that hold the live caret, so the next typed character keeps every format. Fixes [#1291](https://github.com/xdan/jodit/issues/1291).
- **History / Enter**: pressing Enter while a selection was active (e.g. Ctrl+A then Enter) required two Ctrl+Z presses to undo — the first only reverted to an intermediate empty state. The delete-of-selection and the new block are now a single history transaction, so one undo restores the original content. Fixes [#1292](https://github.com/xdan/jodit/issues/1292).
- **Security / Config (prototype pollution)**: `Jodit.configure()` — and the internal `ConfigMerge`/`ConfigProto` helpers — merged user-supplied options without filtering prototype-mutating keys, so a payload nested under an existing plain-object option such as `controls` (e.g. `{"controls":{"__proto__":{"polluted":"yes"}}}`) could reach and mutate `Object.prototype` (CWE-1321). Merging now rejects `__proto__`, `constructor`, and `prototype` at every nesting level. Responsibly reported by Junming Wu.

#### :nail_care: Polish

- **Drag and drop element**: dropping a non-editable block (e.g. a `<pre>` code sample) no longer leaves an invisible filler text node (`﻿`) next to it. Previously this stray node showed up as an extra empty line until `clean-html` removed it later; it is now stripped in `onDrop` right after insertion.

## 4.12.17

#### :bug: Bug Fix

- **Lists / Selection**: in a multi-level bulleted/numbered list, clicking to the right of an item that has a nested list put the caret at the **start** of the line instead of the end (a Blink/WebKit contenteditable quirk; Firefox was already correct). A `:click` handler now moves the caret to the end of the item's own text in that case. Fixes [#1296](https://github.com/xdan/jodit/issues/1296).

## 4.12.16

#### :bug: Bug Fix

- **DTD / Formatting**: applying an inline style (bold, underline, etc.) with the cursor on an empty line removed a `<br>` line break. The `removeExtraBr` cleanup (run after the style marker is inserted) deleted the following `<br>` even when real content followed it. It now only removes a _trailing_ `<br>` (with nothing meaningful after it), so line breaks in the middle of a block are preserved. Fixes [#1302](https://github.com/xdan/jodit/issues/1302).

## 4.12.15

#### :bug: Bug Fix

- **Table / Cell selection**: pressing Backspace or Delete with several table cells selected threw `HierarchyRequestError: ... insertNode ... #document` (the normal delete ran against a collapsed, document-level range). Backspace/Delete on a multi-cell selection now clears the content of the selected cells instead. Fixes [#1273](https://github.com/xdan/jodit/issues/1273).

## 4.12.14

#### :bug: Bug Fix

- **Backspace / Lists**: pressing Backspace at the start of a nested list item deleted the last character of the parent item instead of removing the nesting. `checkRemoveChar` walked out of the nested `<li>`/list and removed a character from the parent item's text. It no longer crosses a list-item boundary, so the list cases handle the operation cleanly. Fixes [#1277](https://github.com/xdan/jodit/issues/1277).

## 4.12.13

#### :bug: Bug Fix

- **Backspace**: pressing Backspace at the start of a styled inline run (e.g. `<em><strong><u>…</u></strong></em>`) that was preceded by a `<br>` deleted the entire run instead of just the line break. `checkJoinNeighbors` walked up to the inline element and tried to merge its content into the preceding `<br>` (a void element), which removed the whole element. It now removes the `<br>` as a single unit. Fixes [#1282](https://github.com/xdan/jodit/issues/1282).

## 4.12.12

#### :bug: Bug Fix

- **Fullsize**: after entering fullsize mode, resizing the browser window, and then exiting fullsize, the editor kept the fullscreen width/height instead of returning to its original size. The `resize` handler (bound to `window.resize` when `globalFullSize` is on) re-saved the "original" size on every window resize, so it captured the fullscreen size. The original size is now stored only once when entering fullsize and restored on exit. Fixes [#1278](https://github.com/xdan/jodit/issues/1278).

## 4.12.11

#### :bug: Bug Fix

- **Color / Apply style**: applying the black font color (`#000000`) did nothing when the editor's default text color had been changed. The redundancy check in `toggleAttributes` measured the element's "native" value inside an isolated iframe, where the default text color is always the browser black — so black always matched and was skipped. The probe now inherits the editor's effective text color (the editor default is `#222`, not pure black), so an explicitly chosen color is applied correctly. Fixes [#1311](https://github.com/xdan/jodit/issues/1311). (Note: applying black to a link now keeps the anchor **and** sets the color, which matches the original intent of [#936](https://github.com/xdan/jodit/issues/936).)

## 4.12.9

#### :bug: Bug Fix

- **Table / Cell selection**: dragging and dropping the contents of several table cells into another cell threw `TypeError: Cannot read properties of undefined (reading 'Infinity')`. When the drag left a stale selection anchor and the drop target was no longer part of the table's formal matrix, `getSelectedBound` returned its `Infinity` sentinel and `__onStopSelection` dereferenced an out-of-range matrix slot. It now bails out gracefully when the selected cells can't be resolved in the table. Fixes [#1357](https://github.com/xdan/jodit/issues/1357).

## 4.12.8

#### :bug: Bug Fix

- **Tooltip / Popup**: tooltips and dropdown popups were mis-positioned (offset away from their button) when the editor was placed inside an ancestor with a CSS `transform` — e.g. a modal/flyout. Both elements use `position: fixed`, and a transformed ancestor becomes their containing block, so the viewport coordinates were shifted by that ancestor's top-left corner. Added a `getFixedPositionOffset` helper that returns the containing-block offset (`{0, 0}` when there is no transformed ancestor, so normal usage is unaffected) and subtracted it when positioning the tooltip and popup. Fixes [#1350](https://github.com/xdan/jodit/issues/1350).

## 4.12.7

#### :bug: Bug Fix

- **Table**: deleting a row could throw `NotFoundError: Failed to execute 'insertBefore' on 'Node'` for tables with mixed rowspans (e.g. after inserting a column and repeatedly splitting/merging cells). When a row with a rowspan cell was removed, the cell was moved into the next row and inserted before the cell that logically follows it — but that reference cell can physically belong to an earlier `<tr>` (when it spans down from a row above), which is not a child of the target row. `__removeRow` now picks the first following cell that actually belongs to the next row (falling back to `appendChild`). Fixes [#1358](https://github.com/xdan/jodit/issues/1358).

## 4.12.6

#### :house: Internal

- **CI / Screenshot tests**: the Playwright screenshot job started failing with `browserType.launch: Executable doesn't exist` after Playwright 1.60.0 was published. The screenshots Docker image was pinned to the `v1.58.0-jammy` base but installed `playwright` / `@playwright/test` **unpinned**, so the runner jumped to 1.60.0 while the image only shipped the 1.58 browser binaries. Bumped the base image to `v1.60.0-jammy`, pinned the install to `1.60.0`, and aligned `@playwright/test` in `package.json` to `^1.60.0` so the runner and the bundled browsers always match.

## 4.12.5

#### :house: Internal

- **Dependencies**: `npm ci` failed with an `ERESOLVE` error because `typescript@^6.0.2` clashed with the peer range of `@typescript-eslint/*@8.57` (`>=4.8.4 <6.0.0`). Bumped `@typescript-eslint/eslint-plugin` and `@typescript-eslint/parser` to `^8.60.1`, whose peer range (`>=4.8.4 <6.1.0`) allows TypeScript 6, and regenerated the lockfile so a clean `npm ci` install succeeds. Fixes [#1368](https://github.com/xdan/jodit/issues/1368).

## 4.12.4

#### :bug: Bug Fix

- **Speech Recognize**: the recognition confirmation "beep" created a new `AudioContext` on every result and never closed it. During continuous dictation these piled up — leaking until the browser's per-page limit was hit and the overlapping audio turned into a "roar" that could crash the tab. The sound helper now reuses a single `AudioContext` per recognizer and releases it on `destruct`. Recognizer cleanup is also tied to the editor lifecycle (previously the toolbar button's `beforeDestruct`), so it survives toolbar rebuilds and is freed when the editor is destroyed.

## 4.12.0

#### :rocket: New Feature

- Add `Jodit.configure()` static method for deep-merging partial options into global defaults without losing existing keys. Previously, overriding nested defaults like `controls` or `createAttributes` required setting each property individually. Now you can patch only the keys you need:

    ```js
    // Add a button without losing existing controls
    Jodit.configure({
    	controls: {
    		myButton: { icon: 'pencil', command: 'selectall' }
    	}
    });

    // Partially update createAttributes
    Jodit.configure({
    	createAttributes: {
    		div: { class: 'my-class' }
    	}
    });
    ```

#### :house: Internal

- Upgrade TypeScript from 5.9 to 6.0
- Replace `ts-node` with `tsx` for running TypeScript tooling scripts
- Add `ignoreDeprecations: "6.0"` to tsconfig files for TS 6 compatibility
- Add `declare module '*.less'` for TS 6 stricter side-effect import checks
- Fix `--update-snapshots` flag not being passed to Playwright in `make screenshots-update`

## 4.11.15

#### :house: Internal

- Add data-ref attributes to image buttons in UIImageMainTab

## 4.11.14

#### :rocket: New Feature

- Add `stream()` method to `Ajax` class for SSE (Server-Sent Events) streaming over XMLHttpRequest. Returns an `AsyncGenerator<string>` that yields parsed `data:` fields incrementally via `onprogress`.

    ```js
    const ajax = new Jodit.modules.Ajax({
    	method: 'POST',
    	url: '/api/ai/stream',
    	contentType: 'application/json',
    	data: { prompt: 'Hello' }
    });

    try {
    	for await (const data of ajax.stream()) {
    		const event = JSON.parse(data);
    		editor.s.insertHTML(event.text);
    	}
    } finally {
    	ajax.destruct();
    }
    ```

#### :memo: Documentation

- Rewrite `src/core/request/README.md` with full API reference, usage examples, SSE streaming guide, AbortController integration, and real-world patterns (FileBrowser, Uploader, plugins).

## 4.11.12

#### :rocket: New Feature

- Add `link.openInNewTabCheckboxDefaultChecked` option to set default state of "Open in new tab" checkbox when inserting a new link ([#1289](https://github.com/xdan/jodit/issues/1289))

#### :bug: Bug Fix

- Fix pasting table into table cell creating invalid nesting and trailing empty paragraph ([#1314](https://github.com/xdan/jodit/issues/1314))
- Fix font size module misbehavior in pt mode: duplicated unit display, incorrect active state, and wrong px/pt conversion ([#1197](https://github.com/xdan/jodit/issues/1197))
- Fix focus competition between multiple editor instances in Source mode ([#1313](https://github.com/xdan/jodit/issues/1313))
- Fix tooltip clipped by viewport when toolbar is near the bottom of the page ([#1150](https://github.com/xdan/jodit/issues/1150))

## 4.11.7

#### :rocket: New Feature

- Implement custom highlight styling for search results ([#1343](https://github.com/xdan/jodit/issues/1343))
- Add `backSpaceAfterDelete` event triggered after backspace operations
- Add `Dom.findFirstMatchedNode()` method for retrieving first matched node in DOM tree

#### :nail_care: Polish

- Improve cursor positioning in `wrapNodes` plugin after backspace
- Improve readability of selection marker queries and add focus condition check

#### :house: Internal

- Enhance test coverage for undo/redo, backspace, search, and other plugins

## 4.11.6

#### :house: Internal

- Release workflow now populates GitHub Release notes from CHANGELOG.md instead of relying on auto-generated notes

## 4.11.5

#### :rocket: New Feature

- `ProgressBar.showFileUploadAnimation(from?, to?)` — animated file icon that flies from a given point and fades out. Coordinates are relative to the editor container. Both `from` and `to` are optional with sensible defaults. The animation is automatically cleaned up on `destruct()`.
    ```js
    const editor = Jodit.make('#editor');
    jodit.progressbar.showFileUploadAnimation();
    ```

## 4.11.4

#### :boom: Breaking Change

- `.jodit-icon` `transform-origin` changed from `0 0 !important` to `var(--jd-icon-transform-origin)` (default `center`), and the `!important` flag was removed. If your layout depends on the old top-left origin, restore it via CSS:
    ```css
    :root {
    	--jd-icon-transform-origin: 0 0 !important;
    }
    ```

#### :rocket: New Feature

- `IUIIconState` now supports `scale` property — when set, applies `transform: scale(...)` to the SVG icon element, overriding the CSS variable
- `IControlType.icon` now accepts `string | IUIIconState` — allows setting icon name, fill, iconURL, and scale directly from toolbar button config

    Per-button scale example:

    ```javascript
    Jodit.make('#editor', {
    	buttons: Jodit.atom([
    		'bold',
    		{
    			name: 'big-italic',
    			icon: { name: 'italic', fill: '', iconURL: '', scale: 1.5 },
    			tooltip: 'Italic (large icon)'
    		},
    		'underline'
    	])
    });
    ```

- CSS custom properties `--jd-icon-transform-origin` and `--jd-icon-transform-scale` for global icon scaling. Override them to resize all editor icons at once. Per-button `scale` in `IUIIconState` takes priority over the CSS variable.

    Global scale override via CSS:

    ```css
    :root {
    	--jd-icon-transform-scale: 1.3;
    	--jd-icon-transform-origin: center;
    }
    ```

## 4.11.2

#### :boom: Breaking Change

- `cleanHTML.denyTags` default changed from `'script'` to `'script,iframe,object,embed'` — iframes, objects, and embeds are now blocked by default
- `cleanHTML.removeOnError` is deprecated in favor of `cleanHTML.removeEventAttributes` — all `on*` event handler attributes (`onerror`, `onclick`, `onload`, `onmouseover`, etc.) are now removed by default, not just `onerror`
- `cleanHTML.safeLinksTarget` is now `true` by default — links with `target="_blank"` automatically get `rel="noopener noreferrer"`
- `cleanHTML.sandboxIframesInContent` is now `true` by default — all `<iframe>` elements in editor content get `sandbox=""` attribute
- `cleanHTML.convertUnsafeEmbeds` is now `['object', 'embed']` by default — listed elements are converted to sandboxed `<iframe>`

#### :house: Internal

- Add Statoscope for webpack bundle size analysis and build comparison
- refactor: replace setAttribute and removeAttribute with attr helper in multiple files

#### :rocket: New Feature

- New option `cleanHTML.removeEventAttributes` — removes all `on*` event handler attributes for comprehensive XSS protection (onerror, onclick, onload, onmouseover, onfocus, etc.)
- New option `cleanHTML.safeLinksTarget` — automatically adds `rel="noopener noreferrer"` to `target="_blank"` links to prevent `window.opener` attacks
- New option `cleanHTML.allowedStyles` — whitelist of allowed CSS properties in `style` attributes, prevents CSS injection attacks (e.g. data exfiltration via `background-image: url(...)`)
- New option `cleanHTML.sanitizer` — hook for external sanitizer integration (e.g. DOMPurify). Called before Jodit's built-in sanitization
- New option `cleanHTML.sandboxIframesInContent` — adds `sandbox=""` to all `<iframe>` in editor content
- New option `cleanHTML.convertUnsafeEmbeds` (`false | string[]`) — converts listed tags to sandboxed `<iframe>`, customizable list

#### :memo: Documentation

- New comprehensive security guide: `docs/security.md` covering XSS protection, CSP, Trusted Types, HTML Sanitizer API, server-side sanitization, and hardened configuration examples

## 4.10.1

#### :boom: Breaking Change

- Fix custom cell popup buttons not working when referenced by string name (e.g. `popup: { cells: Jodit.atom(['valign', 'deleteTable', ...]) }`) [#1328](https://github.com/xdan/jodit/issues/1328)
- Rename cell popup button `delete` → `deleteTable` to avoid conflict with `document.execCommand('delete')`

## 4.9.18

#### :bug: Bug Fix

- Fix table column operations (insert before/after, delete) affecting wrong column when cells are merged [#1334](https://github.com/xdan/jodit/issues/1334)
- Fix Browse button text clipped in image popup when filebrowser is configured [#1318](https://github.com/xdan/jodit/issues/1318)

#### :nail_care: Polish

- Make form inputs stretch to full width inside UIBlock (link popup, image popup)

## 4.9.17

#### :bug: Bug Fix

- Fix for https://github.com/jodit/jodit-react/issues/319

## 4.9.16

#### :house: Internal

- Downgrade Node.js version in .nvmrc to 22

## 4.9.15

#### :bug: Bug Fix

- Enhance image editor and file browser functionality with new path handling and update tests

## 4.9.14

#### :bug: Bug Fix

- Enhance image editor functionality with 'Save as' prompt and refactor button definitions

## 4.9.12

#### :rocket: New Feature

- Enhance accessibility by adding role attributes to UI elements and updating related tests

## 4.9.11

#### :rocket: New Feature

- The `getRole():string` method has been added to `UIElement`. This allows you to set container roles for accessibility.
- The `UIGroup` role is set to list.

## 4.9.7

#### :rocket: New Feature

- feat: add aria-label handling to UIButton and corresponding tests

## 4.9.1

#### :house: Internal

feat: Bump version to 4.9.0 and add new dependency

refactor: Enhance component decorators with component registry and retrieval functions

refactor: Move getPropertyDescriptor utility to a shared location

refactor: Improve DOM utility functions and introduce isMarker method in Dom class

refactor: Update lazy-walker to use specific autobind decorator

refactor: Refactor observable to use shared getPropertyDescriptor utility

refactor: Update global event emitter to use a dedicated instance

refactor: Deprecate isAbort in favor of isAbortError

refactor: Clean up attribute utility imports

refactor: Simplify error handling utilities

refactor: Update selector utility imports for consistency

refactor: Add getPropertyDescriptor utility to shared utils

refactor: Enhance plugin system to accept a getContainer function

refactor: Update selection style transactions to use new constants

refactor: Refactor button component to utilize new component registry

refactor: Update UI element to support closest method for component retrieval

refactor: Clean up toolbar button and collection imports

fix: Update about plugin to correctly display license information

feat: Introduce global event emitter instance

feat: Create utility functions for file browser builders

## 4.8.8

#### :house: Internal

- feat: add issue templates for bug reports and feature requests

## 4.8.8

#### :house: Internal

- fix: ensure tags are ignored on push events in tests workflow

## 4.8.6

#### :house: Internal

- refactor: reorganize workflow jobs to separate linting and building steps

## 4.8.3

#### :house: Internal

- feat: enhance editor functionality with MutationObserver and refactor initialization methods

## 4.8.1

#### :rocket: New Feature

- **AsyncStorage API with IndexedDB support**
    - Added `AsyncStorage` class for asynchronous storage operations
    - Implemented `IndexedDBProvider` for persistent browser storage with async API
    - Support for multiple storage strategies: `indexedDB`, `localStorage`, `sessionStorage`, and in-memory fallback
    - Comprehensive test coverage for all storage providers and async operations
    - `canUseIndexedDB()` utility function to check IndexedDB availability

#### :house: Internal

- **Enhanced storage system**
    - Refactored storage providers to support both sync and async interfaces
    - Added workplace slots layout system for improved editor structure
    - Comprehensive test suites for storage functionality (`storage.test.js`, `async-storage.test.js`)
    - Added slot system tests (`slots.test.js`) for UI layout validation
    - Improved CSS variable handling for slot dimensions
    - Updated build configuration to use esbuild for ESM minification

#### :bug: Bug Fix

- **Fixed IndexedDB store name handling in AsyncStorage**
    - Correctly construct database names with suffix for proper isolation
    - Use consistent `keyValueStore` as the object store name

## 4.7.6

#### :boom: Breaking Change

- **`@autobind` decorator now only supports methods, not classes**
    - Replaced external `autobind-decorator` dependency with internal implementation
    - The old package is no longer maintained (last release was 7 years ago)
    - **Migration Option 1** (Recommended): Apply `@autobind` to individual methods:
        ```typescript
        // Before (no longer supported):
        @autobind
        class MyClass {
        	method1() {}
        	method2() {}
        }

        // After:
        class MyClass {
        	@autobind
        	method1() {}

        	@autobind
        	method2() {}
        }
        ```
    - **Migration Option 2** (If you need class-level binding): Install and use the original package directly:
        ```bash
        npm install autobind-decorator
        ```
        ```typescript
        import autobind from 'autobind-decorator';

        @autobind
        class MyClass {
        	method1() {}
        	method2() {}
        }
        ```
        Note: `autobind-decorator` package is no longer maintained, but it still works if you need class-level binding.
    - Internal affected files: `data-provider.ts`, `resize-handler.ts`, `size.ts`, `recognize-manager.ts`

## 4.7.5

#### :rocket: New Feature

- Added method `uploader.customUploadFunction`. This method can be used to replace the function of uploading files
    ```javascript
    Jodit.make('#editor', {
    	uploader: {
    		customUploadFunction: (requestData, showProgress) =>
    			fetch(requestData).then(res => {
    				showProgress(100);
    				return res.json();
    			})
    	}
    });
    ```

## 4.7.1

#### :boom: Breaking Change

- For es5 build, polyfills are not included by default anymore.
  You can include them manually by importing `jodit/es5/polyfills.min.js`
- Use `swc-loader` for build instead of `ts-loader` for better performance and smaller bundle size.

#### :house: Internal

```
 @eslint/compat                      ^1.3.2  →    ^1.4.0
 @eslint/js                         ^9.35.0  →   ^9.38.0
 @playwright/test                   ^1.55.1  →   ^1.56.1
 @types/node                        ^24.5.1  →   ^24.9.1
 @typescript-eslint/eslint-plugin   ^8.44.0  →   ^8.46.2
 @typescript-eslint/parser          ^8.44.0  →   ^8.46.2
 chai                                ^6.0.1  →    ^6.2.0
 core-js                            ^3.45.1  →   ^3.46.0
 cross-env                          ^10.0.0  →   ^10.1.0
 dotenv                             ^17.2.2  →   ^17.2.3
 eslint                             ^9.35.0  →   ^9.38.0
 eslint-plugin-mocha                ^11.1.0  →   ^11.2.0
 less                                ^4.4.1  →    ^4.4.2
 mocha                              ^11.7.2  →   ^11.7.4
 stylelint                         ^16.24.0  →  ^16.25.0
 stylelint-config-standard          ^39.0.0  →   ^39.0.1
 tsx                                ^4.20.5  →   ^4.20.6
 typescript                          ^5.9.2  →    ^5.9.3
 webpack                            5.101.3  →   5.102.1
 webpack-dev-middleware              ^7.4.3  →    ^7.4.5
```

## 4.6.18

#### :bug: Bug Fix

- Enhance class name handling in link plugin
- Improved appearance of the multiple choice select

## 4.6.17

#### :bug: Bug Fix

- Fixed issue with adding class names to links when multiple selection options were involved.
- Corrected the logic for selecting multiple class names from a dropdown.
- Ensured that links are created with all selected class names applied.
- Updated tests to verify the correct behavior of link creation with multiple class names.

## 4.6.16

#### :bug: Bug Fix

- blank lines are being inserted[#1294](https://github.com/xdan/jodit/issues/1294)

## 4.6.15

#### :rocket: New Feature and :boom: Breaking Change

- Added `table.splitBlockOnInsertTable` option to control table insertion behavior ([#1295](https://github.com/xdan/jodit/issues/1295))
    - When `true` (default): splits the current block when inserting a table
    - When `false`: inserts table after the current block without splitting it

## 4.6.14

- Add lineHeight support to copy-format plugin and update tests

## 4.6.13

#### :bug: Bug Fix

- Fixed HTML structure destruction when applying inline styles to partial text selections within block elements
    - Prevented block elements (divs, paragraphs) from being split into multiple fragments when applying inline styles
    - Modified style application to create proper span wrappers inside existing elements instead of extracting parts
    - Preserves block element structure while allowing style application (PR #1284)

## 4.6.12

#### :boom: Breaking Change

Remove reconcileArrays functionality and associated tests

## 4.6.7

#### :rocket: New Feature

- Added ability to insert UI elements at specific index positions in UIGroup using the `append` method
    - `group.append(element, 0)` - inserts at the beginning
    - `group.append(element, index)` - inserts at specific position
    - Maintains backward compatibility with existing `append(element, distElement)` usage

- Added array reconciliation utilities in `core/helpers/array`
    - `reconcileArrays` - compares two arrays and returns differences (added, removed, kept, moved items)
    - `applyArrayReconciliation` - applies reconciliation patches to transform one array into another
    - Supports both primitive arrays and object arrays with custom key functions
    - Useful for efficient list updates and state management

## 4.6.6

#### :house: Internal

- Updated Playwright version to 1.55.0
- Updated screenshot snapshots for message and link popup tests

## 4.6.5

#### :house: Internal

- Translation improvements and updates

## 4.6.4

#### :house: Internal

- Refactor translation files for improved readability and consistency
- Added missing translations and language updates

## 4.6.3

#### :house: Internal

- Community contributions and localization improvements

## 4.6.2

#### :house: Internal

- When the option is turned on `extraPlugins`. If the plugin module does not find the desired plugin, then it tries to load it from the same folder where the plugin itself.
  For example, if you connect the Jodit script from `./node_moudules/jodit/es2018/jodit.js` and you have a plugin `./node_moudules/jodit/es2018/plugins/my-plugin/`

    ````js
    Jodit.make ('#Editor', {
      extraPlugins: ['my-plugin'] // Will Be Loaded from ./node_modules/jodit/plugins/my-plugin/my-plugin.js
    });
    `` `

    But now if you connect Jodit from `./node_moudules/jodit/es2018/jodit.min.js`
    then the plugin will be loaded from `./node_modules/jodit/es2018/plugins/my-plugin/my-plugin.min.js`

    ```js
    Jodit.make ('#Editor', {
      extraPlugins: ['my-plugin'] // Will Be Loaded from ./node_modules/jodit/plugins/my-plugin/my-plugin.min.js
    });
    `` `
    ````

## 4.6.1

#### :boom: Breaking Change

- ESM assembly uses the flag fat_mode = true

Before in ESM build:

```js
console.log(Jodit.constants.FAT_MODE); // false`
console.log(Jodit.fatMode); // false`
```

Now:

```js
console.log(Jodit.constants.FAT_MODE); // true`
console.log(Jodit.fatMode); // true`
```

## 4.5.20

#### :house: Internal

```
 @eslint/eslintrc                     ^3.3.0  →     ^3.3.1
 @eslint/js                          ^9.22.0  →    ^9.23.0
 @playwright/test                    ^1.51.0  →    ^1.51.1
 @swc/core                           ^1.11.8  →   ^1.11.12
 @types/node                       ^22.13.10  →  ^22.13.11
 @typescript-eslint/eslint-plugin    ^8.26.1  →    ^8.27.0
 @typescript-eslint/parser           ^8.26.1  →    ^8.27.0
 axios                                ^1.8.2  →     ^1.8.4
 eslint                              ^9.22.0  →    ^9.23.0
 stylelint                          ^16.15.0  →   ^16.16.0
```

## 4.5.19

#### :house: Internal

```
 @eslint/compat                      ^1.2.6  →     ^1.2.7
 @eslint/eslintrc                    ^3.2.0  →     ^3.3.0
 @eslint/js                         ^9.20.0  →    ^9.22.0
 @playwright/test                   ^1.50.1  →    ^1.51.0
 @swc/core                         ^1.10.16  →    ^1.11.8
 @types/node                       ^22.13.4  →  ^22.13.10
 @typescript-eslint/eslint-plugin   ^8.24.0  →    ^8.26.1
 @typescript-eslint/parser          ^8.24.0  →    ^8.26.1
 autoprefixer                      ^10.4.20  →   ^10.4.21
 axios                               ^1.7.9  →     ^1.8.2
 core-js                            ^3.40.0  →    ^3.41.0
 css-minimizer-webpack-plugin        ^7.0.0  →     ^7.0.2
 eslint                             ^9.20.1  →    ^9.22.0
 eslint-config-prettier             ^10.0.1  →    ^10.1.1
 globals                           ^15.15.0  →    ^16.0.0
 postcss                            >=8.5.2  →    >=8.5.3
 prettier                            ^3.5.1  →     ^3.5.3
 stylelint                         ^16.14.1  →   ^16.15.0
 terser-webpack-plugin              ^5.3.11  →    ^5.3.14
 tsx                                ^4.19.2  →    ^4.19.3
 typescript                          ^5.7.3  →     ^5.8.2
```

## 4.5.17

### :rocket: New Feature

- In Readonly mode, the ability to disable navigation by links has been added. By default, the option is enabled.

```js
const editor = Jodit.make('#editor', {
	readonly: true,
	link: {
		preventReadOnlyNavigation: true
	}
});
```

## 4.5.12

#### :house: Internal

```
 @eslint/compat                      ^1.2.3  →    ^1.2.6
 @eslint/js                         ^9.16.0  →   ^9.20.0
 @playwright/test                   ^1.49.0  →   ^1.50.1
 @swc/core                         ^1.10.11  →  ^1.10.16
 @types/node                       ^22.10.1  →  ^22.13.4
 @typescript-eslint/eslint-plugin   ^8.16.0  →   ^8.24.0
 @typescript-eslint/parser          ^8.16.0  →   ^8.24.0
 axios                               ^1.7.8  →    ^1.7.9
 compression                         ^1.7.5  →    ^1.8.0
 core-js                            ^3.39.0  →   ^3.40.0
 dotenv                             ^16.4.5  →   ^16.4.7
 eslint                             ^9.16.0  →   ^9.20.1
 eslint-config-prettier              ^9.1.0  →   ^10.0.1
 eslint-plugin-prettier              ^5.2.1  →    ^5.2.3
 glob                               ^11.0.0  →   ^11.0.1
 globals                           ^15.12.0  →  ^15.15.0
 less                                ^4.2.1  →    ^4.2.2
 mocha                              ^10.8.2  →   ^11.1.0
 postcss                           >=8.4.49  →   >=8.5.2
 prettier                            ^3.4.1  →    ^3.5.1
 stylelint                         ^16.11.0  →  ^16.14.1
 stylelint-config-standard          ^36.0.1  →   ^37.0.0
 stylelint-prettier                  ^5.0.2  →    ^5.0.3
 terser-webpack-plugin              ^5.3.10  →   ^5.3.11
 ts-loader                           ^9.5.1  →    ^9.5.2
 typescript                          ^5.7.2  →    ^5.7.3
 webpack                             5.96.1  →    5.98.0
 webpack-cli                         ^5.1.4  →    ^6.0.1
 webpack-dev-server                  ^5.1.0  →    ^5.2.0
```

## 4.5.10

#### :house: Internal

- Shit of the Chai JS module to the browser because the developers decided not to support the assembly for browsers anymore

### :rocket: New Feature

- Added API launching tasks for schedule with a reference on https://wicg.github.io/scheduling-apis/
- [LazyWalker](https://xdsoft.net/jodit/docs/modules/dom.html#lazywalker) module now uses the new API for scheduling tasks

```js
const editor = Jodit.make('#editor');
editor.schedulePostTask(
	() => {
		console.log('Task 1');
	},
	{ priority: 'user-blocking' }
);
```

## 4.5.5

### :rocket: New Feature

- Added the ability to add their html inserts to the plugin `paste`

```js
Jodit.make('#editor', {
	events: {
		onCustomPasteHTMLOption: (action, html) => {
			if (action === 'custom') {
				const div = document.createElement('div');
				div.innerHTML = html;
				const spans = div.querySelectorAll('span');
				for (let i = 0; i < spans.length; i++) {
					const span = spans[i];
					const p = document.createElement('p');
					p.innerHTML = span.innerHTML;
					span.parentNode.replaceChild(p, span);
				}
				return div.innerHTML;
			}
		}
	},
	pasteHTMLActionList: [
		{
			text: 'Custom',
			value: 'custom'
		}
	]
});
```

## 4.5.4

#### :house: Internal

- ESM build is going to the ES2018 target, not ES2020. This is due to the fact that the ES2020 target is not supported by all browsers. The ES2018 target is supported by all modern browsers. If you need to support older browsers, you can use the ES5 build.

## 4.5.2

### :rocket: New Feature

- Added plugins/all.js for ESM build

```js
import { Jodit } from 'jodit/esm/index.js';
console.log(Jodit.plugins.size); // 21 See. https://github.com/xdan/jodit/blob/main/tools/utils/resolve-alias-imports.ts#L81
import 'jodit/esm/plugins/all.js';
console.log(Jodit.plugins.size); // 62 and more in the future
```

## 4.5.1

#### :boom: Breaking Change

- If the `cleanHTML.allowTags` option was set, then this did not affect `cleanHTML.denyTags`. Now if both options are set,
  then `cleanHTML.denyTags` will only be applied to those tags that are not indicated in `cleanHTML.allowTags`

```js
Jodit.make('#editor', {
	cleanHTML: {
		allowTags: 'script,p', // Only Script and P tags will be allowed
		denyTags: 'script,img' // This option is completely ignored
	}
});
```

## 4.4.8

### :bug: Bug Fix

- Fixed an error when in Jodit in the line transfer mode BR, when the indent button pressed the element was removed

## 4.3.1

#### :boom: Breaking Change

- Added the `popupRoot` option for all `IViewBased` classes (`Dialog`, `Jodit`, `FileBrowser`). Allows you to specify the parental element of dialogs and popup windows.
- If the option is not specified, then when creating a dialogue, there is a bypass of a tree, starting with the editor. If an element is found `dialog` or eny element with `position: fixed` or `position: absolute`, then it is used as a parent.
- Also, `shadowRoot` can be used as a `popupRoot`

Those. Parent search priorities:

1. `popupRoot` option
2. `shadowRoot` option
3. The closest element `dialog` or with style `position: fixed` or `position: absolute`
4. document.body

This is necessary in cases where Jodit is displayed inside the dialog windows with a focus interception.
For example, when inserting in [mui dialog] (https://mui.com/material-ui/react-dialog/)

If this is your situation, then in most cases you won't need to do anything, as Jodit will find the correct parent element on its own.
But if your code logic was configured specifically to insert into `document.body`, then you will need to explicitly specify `popupRoot: document.body`

```typescript
const editor = Jodit.make('#editor', {
	popupRoot: document.body
});
```

## 4.2.48

### :bug: Bug Fix

- [Source code mode: When the text area is resized, the number of visible code view lines does not dynamically adjust #1206](https://github.com/xdan/jodit/issues/1206)

#### :house: Internal

- Use typings for `options` in `Jodti.make(element, options)` method

Before:

```typescript
class Jodit {
	static make(element: HTMLElement | string, options?: object): Jodit {
		//...
	}
}
```

After:

```typescript
class Jodit {
	static make(
		element: HTMLElement | string,
		options?: DeepPartial<Config>
	): Jodit {
		//...
	}
}
```

## 4.2.45

- Fixed bug with RTL mode when all dialogs were opened without RTL mode

## 4.2.44

### :rocket: New Feature

- Added method `Jodit.modules.Helpers.ConfigDeepFlatten` it allows make plain object from prototype chain object.

```typescript
const editor = Jodit.make('#editor', {
	image: {
		dialogWidth: 500
	}
});

console.log(editor.o.image.openOnDblClick); // true
// But you can't get all options in plain object
console.log(JSON.stringify(editor.o.image)); // {"dialogWidth":500}

const plain = Jodit.modules.Helpers.ConfigDeepFlatten(editor.o.image);
console.log(JSON.stringify(plain)); // {"dialogWidth":500, "openOnDblClick": true, "editSrc": true, ...}
```

#### :house: Internal

- Update dependencies

```plain
 @eslint/compat                      ^1.2.2  →    ^1.2.3
 @eslint/eslintrc                    ^3.1.0  →    ^3.2.0
 @eslint/js                         ^9.14.0  →   ^9.16.0
 @playwright/test                   ^1.48.2  →   ^1.49.0
 @types/mocha                       ^10.0.9  →  ^10.0.10
 @types/node                        ^22.8.7  →  ^22.10.1
 @typescript-eslint/eslint-plugin   ^8.12.2  →   ^8.16.0
 @typescript-eslint/parser          ^8.12.2  →   ^8.16.0
 axios                               ^1.7.7  →    ^1.7.8
 eslint                             ^9.14.0  →   ^9.16.0
 eslint-plugin-tsdoc                 ^0.3.0  →    ^0.4.0
 globals                           ^15.11.0  →  ^15.12.0
 less                                ^4.2.0  →    ^4.2.1
 postcss                           >=8.4.47  →  >=8.4.49
 prettier                            ^3.3.3  →    ^3.4.1
 stylelint                         ^16.10.0  →  ^16.11.0
 typescript                          ^5.6.3  →    ^5.7.2
```

## 4.2.42

### :rocket: New Feature

- With the symbols plugin you can use the Shift key to select multiple symbols.
  [special character #1194](https://github.com/xdan/jodit/issues/1194)

### :bug: Bug Fix

- Fixed a bug in the logic of the ControlType.popup method; if the method did not return anything,
  it could be used as an alternative to `exec`. But when called again it did not work.
- Fixed logic in the symbols plugin
- [Does it have an API for closing record operations #1193](https://github.com/xdan/jodit/issues/1193)

## 4.2.41

### :rocket: New Feature

- Related issue: [The video plugin only support content from youtube and vimeo #1170](https://github.com/xdan/jodit/issues/1170)
  Added options `video.defaultWidth`, `video.defaultHeight`, and `video.parseUrlToVideoEmbed` to the video plugin. The `parseUrlToVideoEmbed` option allows you to add your own video parser.

    ```ts
    Jodit.make('#editor', {
    	buttons: 'video',
    	video: {
    		defaultWidth: 560, // Default: 400
    		defaultHeight: 315, // Default: 345
    		parseUrlToVideoEmbed: (url, size) => {
    			// Add your own video provider
    			if (/https:\/\/sitename\.com/.test(url)) {
    				return `<iframe width="${size.width}" height="${size.height}" src="${url}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    			}

    			return Jodit.modules.Helpers.convertMediaUrlToVideoEmbed(
    				url,
    				size
    			);
    		}
    	},
    	controls: {
    		video: {
    			tooltip: 'Insert video'
    		}
    	}
    });
    ```

## 4.2.40

### :bug: Bug Fix

- [Toolbar Customization Issue When Selecting Text Inside Table Cells](https://github.com/xdan/jodit/issues/1131)
- Fixed a bug when the tooltip remained on the screen when its popup was already closed
- [Inline popup tooltips are not visible #1141](https://github.com/xdan/jodit/issues/1141)
- Fixed a bug in the Enter plugin where inside a table you had to press Enter twice to create a new row

## 4.2.39

#### :house: Internal

- Chai.js switched to ESM from version 5.0.0, which led to problems with tests inside browser.
  To solve the problem, we abandoned node_modules version and switched to jsdelivr+esm
  We are not removing the dependency yet, see `./test/tests/chai-loader.js`

- Update dependencies

```plain
 @eslint/compat                       ^1.2.0  →   ^1.2.2
 @eslint/js                          ^9.12.0  →  ^9.14.0
 @playwright/test                    ^1.48.0  →  ^1.48.2
 @types/karma                         ^6.3.8  →   ^6.3.9
 @types/node                       ^20.16.11  →  ^22.8.7
 @typescript-eslint/eslint-plugin     ^8.8.1  →  ^8.12.2
 @typescript-eslint/parser            ^8.8.1  →  ^8.12.2
 compression                          ^1.7.4  →   ^1.7.5
 core-js                             ^3.38.1  →  ^3.39.0
 eslint                              ^9.12.0  →  ^9.14.0
 mini-css-extract-plugin              ^2.9.1  →   ^2.9.2
 mocha                               ^10.7.3  →  ^10.8.2
 tslib                                ^2.7.0  →   ^2.8.1
 tsx                                 ^4.19.1  →  ^4.19.2
 webpack                              5.95.0  →   5.96.1
```

## 4.2.38

### :bug: Bug Fix

- Fixed behavior of form submit with its own validation

## 4.2.37

### :bug: Bug Fix

- [Bug: this.j.o.resizer is undefined in jodit version 4 #1166](https://github.com/xdan/jodit/issues/1166)

## 4.2.35

### :bug: Bug Fix

- [Edit Link bugg when there is a iframe #1176](https://github.com/xdan/jodit/issues/1176)

## 4.2.34

### :bug: Bug Fix

- [Bug UL and OL list not working corretly with option "enter":"BR" #1178](https://github.com/xdan/jodit/issues/1178)

## 4.2.33

### :bug: Bug Fix

- Fixed bug inside Search plugin with Highlight API. When selection was not cleared

## 4.2.32

### :rocket: New Feature

- Added option `iframeSandbox: string | null = null;` Apply the `sandbox` attribute to the iframe element. The value of the attribute is a space-separated list of directives. See https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe#attr-sandbox
  Issue: https://github.com/xdan/jodit/issues/1186

```typescript
Jodit.make('#editor', {
	iframe: true,
	iframeSandbox: 'allow-scripts allow-same-origin'
});
```

#### :house: Internal

- Move to ESLint 9
- Update dependencies

```plain
 @playwright/test                   ^1.45.0  →   ^1.48.0
 @types/mocha                       ^10.0.7  →   ^10.0.9
 @types/node                       ^20.14.9  →   ^22.7.5
 @types/yargs                      ^17.0.32  →  ^17.0.33
 @typescript-eslint/eslint-plugin   ^7.14.1  →    ^8.8.1
 @typescript-eslint/parser          ^7.14.1  →    ^8.8.1
 autoprefixer                      ^10.4.19  →  ^10.4.20
 axios                               ^1.7.2  →    ^1.7.7
 core-js                            ^3.37.1  →   ^3.38.1
 cssnano-preset-advanced             ^7.0.3  →    ^7.0.6
 eslint                             ^8.57.0  →   ^9.12.0
 eslint-plugin-import               ^2.29.1  →   ^2.31.0
 eslint-plugin-mocha                ^10.4.3  →   ^10.5.0
 eslint-plugin-prettier              ^5.1.3  →    ^5.2.1
 eslint-plugin-simple-import-sort   ^12.1.0  →   ^12.1.1
 glob                               ^10.4.2  →   ^11.0.0
 karma                               ^6.4.3  →    ^6.4.4
 mini-css-extract-plugin             ^2.9.0  →    ^2.9.1
 mocha                              ^10.5.1  →   ^10.7.3
 node-jq                             ^4.4.0  →    ^6.0.1
 postcss                           >=8.4.38  →  >=8.4.47
 prettier                            ^3.3.2  →    ^3.3.3
 stylelint                          ^16.6.1  →  ^16.10.0
 stylelint-prettier                  ^5.0.0  →    ^5.0.2
 tslib                               ^2.6.3  →    ^2.7.0
 typescript                          ^5.5.2  →    ^5.6.3
 webpack                             5.92.1  →    5.95.0
 webpack-dev-middleware              ^7.2.1  →    ^7.4.2
 webpack-dev-server                  ^5.0.4  →    ^5.1.0
```

## 4.2.28

### :rocket: New Feature

- Added option `countTextSpaces: boolean = false;` Issue https://github.com/xdan/jodit/issues/1144

```typescript
Jodit.make('#editor', {
	countTextSpaces: true
});
```

### :bug: Bug Fix

- [Menu Item Popups Hidden when Jodit is inside an <dialog> element #1146](https://github.com/xdan/jodit/issues/1146)

#### :house: Internal

- Use node 20 for build
- Update dependencies

```plain
 @playwright/test                   ^1.43.1  →   ^1.45.0
 @types/mocha                       ^10.0.6  →   ^10.0.7
 @types/node                       ^20.12.5  →  ^20.14.9
 @typescript-eslint/eslint-plugin    ^7.5.0  →   ^7.14.1
 @typescript-eslint/parser           ^7.5.0  →   ^7.14.1
 axios                               ^1.6.8  →    ^1.7.2
 core-js                            ^3.36.1  →   ^3.37.1
 css-loader                          ^7.0.0  →    ^7.1.2
 css-minimizer-webpack-plugin        ^6.0.0  →    ^7.0.0
 cssnano-preset-advanced             ^6.1.2  →    ^7.0.3
 eslint-plugin-mocha                ^10.4.1  →   ^10.4.3
 eslint-plugin-simple-import-sort   ^12.0.0  →   ^12.1.0
 eslint-plugin-tsdoc                ^0.2.17  →    ^0.3.0
 glob                              ^10.3.12  →   ^10.4.2
 mini-css-extract-plugin             ^2.8.1  →    ^2.9.0
 mocha                              ^10.4.0  →   ^10.5.1
 node-jq                             ^4.3.1  →    ^4.4.0
 prettier                            ^3.2.5  →    ^3.3.2
 style-loader                        ^3.3.4  →    ^4.0.0
 stylelint                          ^16.3.1  →   ^16.6.1
 stylelint-config-standard          ^36.0.0  →   ^36.0.1
 tslib                               ^2.6.2  →    ^2.6.3
 typescript                          ^5.4.5  →    ^5.5.2
 webpack                             5.91.0  →    5.92.1
```

## 4.2.26

### :bug: Bug Fix

- [Table dragging creates an issue #1128](https://github.com/xdan/jodit/issues/1128)
- AddNewLine plugin shown incorrect position after CleanHTML plugin
- Inserting a new table - added extra spaces before the table
- When merging multiple table cells after the TR tag, the CleanHTML plugin added `<br>`
- [Inline popup tooltips are not visible #1141](https://github.com/xdan/jodit/issues/1141)
- [space key issues #1143](https://github.com/xdan/jodit/issues/1143)

## 4.2.25

### :rocket: New Feature

- [add ukrainian localization #1142](https://github.com/xdan/jodit/pull/1142)

## 4.2.22

### :bug: Bug Fix

- [Try to fix Unable to use Speech Recognition #1139](https://github.com/xdan/jodit/issues/1139)

## 4.2.21

#### :house: Internal

- Improved appearance of tabs
- Fixed a bug when hovering over a button. The tooltip sometimes did not disappear

## 4.2.19

- Fixed the lag between setting the activity to a list item when opening it.

## 4.2.18

#### :house: Internal

- When connecting third-party scripts, two attributes are now added to the script tag.
  [Jodit not hiding the raw textarea #1086](https://github.com/xdan/jodit/issues/1086)

    ```json
    {
    	"crossorigin": "anonymous",
    	"referrerpolicy": "no-referrer"
    }
    ```

    - [crossorigin](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin)
    - [referrerpolicy](https://developer.mozilla.org/en-US/docs/Web/API/HTMLScriptElement/referrerPolicy)

## 4.2.17

#### :house: Internal

- Removed conversion of list arrays into objects when creating a button in the toolbar. Previously the code looked like:

    ```js
    Jodit.make('#editor', {
    	constrols: {
    		lineHeight: {
    			list: [1, 1.1, 1.2, 1.3, 1.4, 1.5, 2]
    		}
    	}
    });
    ```

    was implicitly transformed into an object of the form:

    ```js
    Jodit.make('#editor', {
    	constrols: {
    		lineHeight: {
    			list: {
    				1: '1',
    				2: '2',
    				1.1: '1.1',
    				1.2: '1.2',
    				1.3: '1.3',
    				1.4: '1.4',
    				1.5: '1.5'
    			}
    		}
    	}
    });
    ```

    Thus, due to the nature of integer keys, the order of the elements was lost. Now such a transformation does not occur.
    In your code you clearly need to check what came into `list` and if it is an array, then use it as is.

    ```js
    Jodit.make('#editor', {
      constrols: {
        lineHeight: {
          list: [1, 1.1, 1.2, 1.3, 1.4, 1.5, 2],
          update(editor: IJodit, button): boolean {
            if (Array.isArray(button.control)) {
              // Work with array
            }
          }
        }
      }
    });
    ```

### :bug: Bug Fix

- [Backspacing in the editor with preadded styling or added styling is not retained #1120](https://github.com/xdan/jodit/issues/1120)
- [missing generation of inferface.js and interface.d.ts in esm build path esm\plugins\image-properties #1117](https://github.com/xdan/jodit/issues/1117)

## 4.2.13

### :bug: Bug Fix

- [Table inline popup buttons issue #1129](https://github.com/xdan/jodit/issues/1129)

## 4.2.8

### :rocket: New Feature

- Controls have a new field `isVisible(editor: IJodit): boolean`, which allows you to completely hide the button in some situations.

```typescript
Jodit.make('#editor', {
	controls: {
		undo: {
			isVisible(editor: IJodit): boolean {
				return editor.history.canUndo();
			}
		}
	}
});
```

## 4.2.1

### :bug: Bug Fix

- [Size of picture is not correct when changin a picture #1107](https://github.com/xdan/jodit/issues/1107)
- [Selection by triple click removes close tag + open tag of next paragraph #1101](https://github.com/xdan/jodit/issues/1101)
  Added options `select.normalizeTripleClick: boolean = true` to normalize selection after triple click
  For disable this behavior set `select.normalizeTripleClick: false`

    ```js
    Jodit.make('#editor', {
    	select: {
    		normalizeTripleClick: false
    	}
    });
    ```

## 4.1.12

#### :boom: Breaking Change

- Removed the default export from the watch decorator. We refrain from using default exports in this project (refer to CONTRIBUTING.md for more details).

Before:

```js
import watch, { watch as watch2 } from 'jodit/core/decorators/watch/watch';
```

Now only:

```js
import { watch } from 'jodit/core/decorators/watch/watch';
```

### :bug: Bug Fix

- [FileBrowser - Permissions Incorrect during Open of Dialog #1095](https://github.com/xdan/jodit/issues/1095)

## 4.1.11

- Fixed a bug within the FileBrowser module. The issue was due to the import order; the Ajax configuration was applied after the module had been initialized.

## 4.1.9

- Added `AbortError` to the `Jodit.modules` namespace. This is a custom error that is thrown when the user cancels the operation.

```js
const jodit = Jodit.make('#editor');
jodit.async
	.promise((res, rej) => fetch('./test.php').then(res).catch(rej))
	.catch(error => {
		if (Jodit.modules.Helpers.isAbortError(error)) {
			console.log('Operation was aborted');
		}
	});
jodit.destruct();
```

## 4.1.7

- [Wrong generation of es5 bundle - polyfills missing #1105](https://github.com/xdan/jodit/issues/1105)

## 4.1.1

- Added plugin AI Assistant. https://github.com/xdan/jodit/pull/1088 Thanks @huizarmx

#### :house: Internal

- Update dependencies

```plain

@tsconfig/node18                    ^18.2.2  →   ^18.2.4
@types/node                       ^20.11.25  →  ^20.12.2
@typescript-eslint/eslint-plugin     ^7.1.1  →    ^7.5.0
@typescript-eslint/parser            ^7.1.1  →    ^7.5.0
autoprefixer                       ^10.4.18  →  ^10.4.19
axios                                ^1.6.7  →    ^1.6.8
core-js                             ^3.36.0  →   ^3.36.1
cssnano-preset-advanced              ^6.1.0  →    ^6.1.2
eslint-plugin-mocha                 ^10.4.0  →   ^10.4.1
glob                               ^10.3.10  →  ^10.3.12
mocha                               ^10.3.0  →   ^10.4.0
open                                ^10.0.4  →   ^10.1.0
postcss                            >=8.4.35  →  >=8.4.38
stylelint                           ^16.2.1  →   ^16.3.1
typescript                           ^5.4.2  →    ^5.4.3
webpack                              5.90.3  →    5.91.0
webpack-dev-middleware               ^7.0.0  →    ^7.2.0
webpack-dev-server                   ^5.0.2  →    ^5.0.4
```

- Update dependencies

```plain
@types/node                       ^20.10.7  →  ^20.11.25
@typescript-eslint/eslint-plugin   ^6.18.0  →     ^7.1.1
@typescript-eslint/parser          ^6.18.0  →     ^7.1.1
autoprefixer                      ^10.4.16  →   ^10.4.18
axios                               ^1.6.5  →     ^1.6.7
core-js                            ^3.35.0  →    ^3.36.0
css-loader                          ^6.8.1  →    ^6.10.0
css-minimizer-webpack-plugin        ^5.0.1  →     ^6.0.0
cssnano-preset-advanced             ^6.0.3  →     ^6.1.0
eslint                             ^8.56.0  →    ^8.57.0
eslint-plugin-mocha                ^10.2.0  →    ^10.4.0
eslint-plugin-prettier              ^5.1.2  →     ^5.1.3
karma                               ^6.4.2  →     ^6.4.3
karma-firefox-launcher              ^2.1.2  →     ^2.1.3
less-loader                        ^11.1.4  →    ^12.2.0
mini-css-extract-plugin             ^2.7.6  →     ^2.8.1
mocha                              ^10.2.0  →    ^10.3.0
node-jq                             ^4.2.2  →     ^4.3.1
open                               ^10.0.3  →    ^10.0.4
postcss                           >=8.4.33  →   >=8.4.35
postcss-loader                      ^7.3.4  →     ^8.1.1
prettier                            ^3.1.1  →     ^3.2.5
style-loader                        ^3.3.3  →     ^3.3.4
stylelint                          ^16.1.0  →    ^16.2.1
typescript                          ^5.3.3  →     ^5.4.2
webpack                             5.89.0  →     5.90.3
webpack-dev-server                 ^4.15.1  →     ^5.0.2
webpack-hot-middleware             ^2.26.0  →    ^2.26.1
```

## 4.0.15

- Fixed bug in `beforeInit` hook. If the hook returned a promise, and the editor was destroyed after that,
  then after resolving the promise, the editor continued the initialization procedure

## 4.0.8

- Fixed a bug in the plugins module when extra plugins did not cause the editor to be redrawn after initialization

## 4.0.7

- Added `search.useCustomHighlightAPI` option to the "Search" plugin to use the built-in text highlighting API https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API
  If the browser does not support this API, then standard text highlighting will be used by wrapping it in the `<span jd-tmp-selection>` tag.
- Added Finnish (Suomi) translation https://github.com/xdan/jodit/pull/1081

## 4.0.2

- [BUG: FileBrowser Context Menu Grows Infinitely](https://github.com/xdan/jodit/issues/1059)

## 4.0.1

- [See changelog](https://github.com/xdan/jodit/releases)

## 4.0.0-beta.121

#### :boom: Breaking Change

- All static methods of the `Jodit.modules.Table` module have been removed and replaced with methods of an instance of the `Table` class with the same name.

    ```js
    const jodit = Jodit.make('#editor');

    // Before
    Jodit.modules.Table.mergeSelected(jodit.editor.firstChild, jodit);

    // Now
    jodit.getInstance('Table').mergeSelected(jodit.editor.firstChild);
    ```

- `.jodit-filebrowser` class prefix was renamed to `.jodit-file-browser`
- CSS key `--color-background-filebrowser-folders` was removed from global scope.

### :bug: Bug Fix

- [Folder renames not working if "space" is added in folder name #1054](https://github.com/xdan/jodit/issues/1054)

#### :house: Internal

- Update dependencies

    ```plain
     stylelint-config-idiomatic-order    v9.0.0  →   v10.0.0
     stylelint-config-standard          ^34.0.0  →   ^36.0.0
     stylelint-prettier                  ^4.1.0  →    ^4.4.0
     terser-webpack-plugin               ^5.3.9  →   ^5.3.10
     ts-node                            ^10.9.1  →   ^10.9.2
     typescript                          ^5.3.2  →    ^5.3.3
     webpack-dev-middleware              ^6.1.1  →    ^7.0.0
     webpack-hot-middleware             ^2.25.4  →   ^2.26.0
    ```

### :rocket: New Feature

- The `Jodit.getInstance` method can accept a module constructor instead of its name:

    ```js
    const jodit = Jodit.make('#editor');
    const table = jodit.getInstance(Jodit.modules.Table);
    const table2 = jodit.getInstance('Table'); // It still works
    console.log(table === table2); // true
    ```

## 4.0.0-beta.119

- [Even though I disable some editor plugins, they are displayed on mobile #243](https://github.com/jodit/jodit-react/issues/243)

## 4.0.0-beta.118

### :bug: Bug Fix

- [fix import #1046](https://github.com/xdan/jodit/pull/1046)

#### :house: Internal

- Fixed colors for selected toolbar elements in the dark theme

## 4.0.0-beta.117

### :bug: Bug Fix

- [Marking a line with shift "pos1 or end" and pressing del removes too much and destroys structure #1038](https://github.com/xdan/jodit/issues/1038)

## 4.0.0-beta.108

### :bug: Bug Fix

- [Comment block in the template throws error "Cannot read properties of undefined (reading 'font-weight')" #1044](https://github.com/xdan/jodit/issues/1044)

#### :house: Internal

```plain
@types/ace                         ^0.0.50  →   ^0.0.52
@types/fs-extra                    ^11.0.3  →   ^11.0.4
@types/karma                        ^6.3.6  →    ^6.3.8
@types/node                        ^20.8.7  →  ^20.10.3
@types/postcss-css-variables       ^0.18.2  →   ^0.18.3
@types/yargs                      ^17.0.29  →  ^17.0.32
@typescript-eslint/eslint-plugin    ^6.8.0  →   ^6.13.2
@typescript-eslint/parser           ^6.8.0  →   ^6.13.2
axios                               ^1.5.1  →    ^1.6.2
core-js                            ^3.33.1  →   ^3.34.0
eslint                             ^8.52.0  →   ^8.55.0
eslint-config-prettier              ^9.0.0  →    ^9.1.0
eslint-plugin-import               ^2.28.1  →   ^2.29.0
node-jq                             ^4.0.1  →    ^4.2.2
postcss                           >=8.4.31  →  >=8.4.32
prettier                            ^3.0.3  →    ^3.1.0
stylelint-prettier                  ^4.0.2  →    ^4.1.0
ts-loader                           ^9.5.0  →    ^9.5.1
typescript                          ^5.2.2  →    ^5.3.2
```

## 4.0.0-beta.108

- Fixed a bug in the UITextArea UI component. Instead of adding a textarea element, it was incorrectly adding an input element.

## 4.0.0-beta.107

### :rocket: New Feature

- Introduced the pasteExcludeStripTags option. This is a list of tags that won't be removed from the pasted HTML
  when in INSERT_AS_TEXT mode. By default, it includes `['br', 'hr']`.
  See https://github.com/xdan/jodit/issues/1033 for more details.

    ```js
    Jodit.make('#editor', {
    	pasteExcludeStripTags: ['br', 'style']
    });
    ```

- [copy pasting twitter or istagram or etc. not as expected #1032](https://github.com/xdan/jodit/issues/1032)

## 4.0.0-beta.97

#### :house: Internal

- Calls to setTimout without the async module have been removed from autotests, and most of the asynchronous tests have been rewritten from done to async/await

## 4.0.0-beta.96

#### :boom: Breaking Change

- Removed `Jodit.modules.Helpers.val` method

## 4.0.0-beta.95

### :bug: Bug Fix

- Fixed the logic of the file upload module. When HTTP errors were simply ignored.

## 4.0.0-beta.93

### :bug: Bug Fix

- Fixed a bug with the `editor.selection.setCursorIn(box)` method, which could set the cursor inside a <br>.

## 4.0.0-beta.91

### :bug: Bug Fix

- Issues with ESM #1029, icons were not included in the esm build
  Issue: https://github.com/xdan/jodit/issues/1029

- Use node 18.17.1 for build
- Update

```
@types/ace                         ^0.0.49  →   ^0.0.50
@types/fs-extra                    ^11.0.2  →   ^11.0.3
@types/karma                        ^6.3.5  →    ^6.3.6
@types/node                        ^20.8.3  →   ^20.8.7
@types/postcss-css-variables       ^0.18.1  →   ^0.18.2
@types/yargs                      ^17.0.28  →  ^17.0.29
@typescript-eslint/eslint-plugin    ^6.7.4  →    ^6.8.0
@typescript-eslint/parser           ^6.7.4  →    ^6.8.0
core-js                            ^3.33.0  →   ^3.33.1
eslint                             ^8.51.0  →   ^8.52.0
eslint-plugin-prettier              ^5.0.0  →    ^5.0.1
lint-staged                        ^14.0.1  →   ^15.0.2
stylelint                         ^15.10.3  →  ^15.11.0
webpack                             5.88.2  →    5.89.0
```

## 4.0.0-beta.89

### :rocket: New Feature

- Improved UX of dialog boxes. Added two options `closeOnEsc` defaulting to `true` and `closeOnClickOverlay` defaulting to `false`.
    ```js
    Jodit.make('#editor', {
    	dialog: {
    		closeOnEsc: true,
    		closeOnClickOverlay: false
    	}
    });
    // or
    const editor = Jodit.make('#editor');
    editor.alert('Hello world'); // closeOnEsc = true, closeOnClickOverlay = true
    editor
    	.dlg({
    		closeOnEsc: false,
    		closeOnClickOverlay: true
    	})
    	.open();
    ```

## 4.0.0-beta.88

### :bug: Bug Fix

- Fixed a bug where the cursor, when positioned at the start of the h1 tag and a style was applied to the h1 tag, would move up one tag level.
- [Firefox specific execCommands no longer needed #1028](https://github.com/xdan/jodit/issues/1028)

## 4.0.0-beta.78

- Update

```
 @types/ace                         ^0.0.48  →   ^0.0.49
 @types/fs-extra                    ^11.0.1  →   ^11.0.2
 @types/karma                        ^6.3.4  →    ^6.3.5
 @types/node                        ^20.5.7  →   ^20.8.3
 @types/postcss-css-variables       ^0.18.0  →   ^0.18.1
 @types/yargs                      ^17.0.24  →  ^17.0.28
 @typescript-eslint/eslint-plugin    ^6.5.0  →    ^6.7.4
 @typescript-eslint/parser           ^6.5.0  →    ^6.7.4
 autoprefixer                      ^10.4.15  →  ^10.4.16
 axios                               ^1.5.0  →    ^1.5.1
 chai                                ^4.3.8  →   ^4.3.10
 core-js                            ^3.32.1  →   ^3.33.0
 eslint                             ^8.48.0  →   ^8.51.0
 eslint-plugin-mocha                ^10.1.0  →   ^10.2.0
 glob                               ^10.3.3  →  ^10.3.10
 postcss                           >=8.4.28  →  >=8.4.31
 prettier                            ^3.0.2  →    ^3.0.3
 ts-loader                           ^9.4.4  →    ^9.5.0

```

## 4.0.0-beta.78

- Update

```
 @types/karma                        ^6.3.3  →    ^6.3.4
 @types/node                        ^20.1.0  →   ^20.5.0
 @typescript-eslint/eslint-plugin   ^5.59.2  →    ^6.4.0
 @typescript-eslint/parser          ^5.59.2  →    ^6.4.0
 autoprefixer                      ^10.4.14  →  ^10.4.15
 core-js                            ^3.30.2  →   ^3.32.0
 css-loader                          ^6.7.3  →    ^6.8.1
 css-minimizer-webpack-plugin        ^5.0.0  →    ^5.0.1
 eslint                             ^8.40.0  →   ^8.47.0
 eslint-config-prettier              ^8.8.0  →    ^9.0.0
 eslint-plugin-import               ^2.27.5  →   ^2.28.0
 eslint-plugin-prettier              ^4.2.1  →    ^5.0.0
 glob                               ^10.2.2  →   ^10.3.3
 less                                ^4.1.3  →    ^4.2.0
 less-loader                        ^11.1.0  →   ^11.1.3
 lint-staged                        ^13.2.2  →   ^14.0.0
 mini-css-extract-plugin             ^2.7.5  →    ^2.7.6
 node-jq                             ^2.3.5  →    ^4.0.1
 postcss                           >=8.4.23  →  >=8.4.27
 postcss-loader                      ^7.3.0  →    ^7.3.3
 prettier                            ^2.8.8  →    ^3.0.1
 style-loader                        ^3.3.2  →    ^3.3.3
 stylelint                          ^15.6.1  →  ^15.10.2
 stylelint-config-standard          ^33.0.0  →   ^34.0.0
 stylelint-prettier                  ^3.0.0  →    ^4.0.2
 synchronous-promise                 2.0.15  →    2.0.17
 terser-webpack-plugin               ^5.3.8  →    ^5.3.9
 ts-loader                           ^9.4.2  →    ^9.4.4
 tslib                               ^2.5.0  →    ^2.6.1
 typescript                          ^5.0.4  →    ^5.1.6
 webpack                             5.82.0  →    5.88.2
 webpack-cli                         ^5.1.0  →    ^5.1.4
 webpack-dev-middleware              ^6.1.0  →    ^6.1.1
 webpack-dev-server                 ^4.15.0  →   ^4.15.1
 webpack-hot-middleware             ^2.25.3  →   ^2.25.4
```

## 4.0.0-beta.77

### :bug: Bug Fix

- [Image duplication issue #993](https://github.com/xdan/jodit/issues/993)
- Fixed an issue where the inline popup was not hidden after deleting an image

### :rocket: New Feature

- [When cursor is not in view and paste is done, editor doesn't scroll to the pasted content automatically #983](https://github.com/xdan/jodit/issues/983)
  Added [scrollToPastedContent](https://xdsoft.net/jodit/docs/classes/config.Config.html#scrollToPastedContent)
- After inserting the HTML, the cursor will be inserted inside the block element

## 4.0.0-beta.52

#### :boom: Breaking Change

- Removed deprecated selection.applyStyle method
- Change Creates. Sandbox signature to return body,iframe tuple
- In the plugin system, the requirement field has been removed from instances,
  only the field in the constructor has been left
    ```js
    class somePlugin extends Jodit.modulules.Plugin {
    	static requires = ['hotkeys']; // It still works
    	requires = ['hotkeys']; // Now it does not work
    }
    ```
- Deprecated were removed
    - `Dom.isTag` does not support array
    - `Select.applyStyle` method was removed
    - `history.observer` was removed
    - `editorCssClass` removed

- `wrapNodes.exclude` changed from array to set
- `allowResizeTags` changed from array to set
- `resizer.useAspectRatio` changed from array to set

- All css variables renamed to kebab-case

## 4.0.0-beta.42

- Remove all languages from lang/index.js for ESM build
- Only base plugins list in plugins/index.js for ESM build
- Remove polyfills from ESM build
- Remove `composer.json`

## 4.0.0-beta.10

```plain
@types/node                       ^18.15.12  →  ^20.1.0
@typescript-eslint/eslint-plugin    ^5.59.0  →  ^5.59.2
@typescript-eslint/parser           ^5.59.0  →  ^5.59.2
axios                                ^1.3.6  →   ^1.4.0
core-js                             ^3.30.1  →  ^3.30.2
cssnano-preset-advanced              ^6.0.0  →   ^6.0.1
eslint                              ^8.38.0  →  ^8.40.0
glob                                ^10.2.1  →  ^10.2.2
karma                                ^6.4.1  →   ^6.4.2
lint-staged                         ^13.2.1  →  ^13.2.2
open                                 ^8.4.2  →   ^9.1.0
postcss-loader                       ^7.2.4  →   ^7.3.0
prettier                             ^2.8.7  →   ^2.8.8
puppeteer                          ^19.10.0  →  ^20.1.1
stylelint                           ^15.5.0  →  ^15.6.1
terser-webpack-plugin                ^5.3.7  →   ^5.3.8
webpack                              5.80.0  →   5.82.0
webpack-cli                          ^5.0.1  →   ^5.1.0
webpack-dev-middleware               ^6.0.2  →   ^6.1.0
webpack-dev-server                  ^4.13.3  →  ^4.15.0
yargs                               ^17.7.1  →  ^17.7.2
```

## 4.0.0.beta-0

#### :boom: Breaking Change

- !!! Build files removed from repository and only available in npm package !!!
- !!! bowers.json was removed !!!
- server.js was removed
- All build js files was rewritten to typescript
- `build-system` was renamed as `tools`
- Removed `exludeLangs` build option. Instead use `--includeLanguages=en` option.
- Default target for build was changed to es2015
- Build in es2018 target was removed, instead es2021 was added
- Event `getIcon` was removed. Use option `getIcon` instead

```ts
Jodit.make('#editor', {
	getIcon: (name: string, clearName: string) => {
		if (name === 'bold') {
			return '<svg>...</svg>';
		}

		return null;
	}
});
```

- Removed `errorMessage` event. Use `module.messages` instead

    ```js
    Jodit.make('#editor').message.info('Hello world');
    ```

#### :rocket: New Feature

- Added `Jodit.modules.Dom.isList` method
- Added `Jodit.modules.Dom.isLeaf` method
- Added plugin `delete` for correct delete content with command `delete`

#### :house: Internal

```plain
@types/node                       ^18.13.0  →  ^18.15.12
@typescript-eslint/eslint-plugin   ^5.50.0  →    ^5.59.0
@typescript-eslint/parser          ^5.50.0  →    ^5.59.0
autoprefixer                      ^10.4.13  →   ^10.4.14
axios                               ^1.3.3  →     ^1.3.6
core-js                            ^3.28.0  →    ^3.30.1
css-minimizer-webpack-plugin        ^4.2.2  →     ^5.0.0
cssnano-preset-advanced             ^5.3.9  →     ^6.0.0
eslint                             ^8.34.0  →    ^8.38.0
eslint-config-prettier              ^8.6.0  →     ^8.8.0
expect-mocha-image-snapshot         ^3.0.1  →    ^3.0.13
glob                                ^8.1.0  →    ^10.2.1
karma-chrome-launcher               ^3.1.1  →     ^3.2.0
lint-staged                        ^13.1.2  →    ^13.2.1
mini-css-extract-plugin             ^2.7.2  →     ^2.7.5
postcss                           >=8.4.21  →   >=8.4.23
postcss-css-variables              ^0.18.0  →    ^0.19.0
postcss-loader                      ^7.0.2  →     ^7.2.4
prettier                            ^2.8.4  →     ^2.8.7
puppeteer                          ^19.7.0  →   ^19.10.0
style-loader                        ^3.3.1  →     ^3.3.2
stylelint                          ^15.1.0  →    ^15.5.0
stylelint-config-standard          ^30.0.1  →    ^33.0.0
stylelint-prettier                  ^2.0.0  →     ^3.0.0
terser-webpack-plugin               ^5.3.6  →     ^5.3.7
tsc-alias                           ^1.8.2  →     ^1.8.5
typescript                          ^4.9.5  →     ^5.0.4
webpack                             5.76.0  →     5.80.0
webpack-dev-middleware              ^6.0.1  →     ^6.0.2
webpack-dev-server                 ^4.11.1  →    ^4.13.3
yargs                              ^17.6.2  →    ^17.7.1
```

## 3.24.6

#### :house: Internal

- `Jodit.modules.Helpers.htmlspecialchars` marked as deprecated. Instead use `Jodit.modules.Helpers.stripTags`
- `Jodit.modules.Helpers.stripTags` added third argument for excluding tags

```js
Jodit.modules.Helpers.stripTags(
	'<p>test <strong>po<br/>p</strong><br/>stop <em>lop</em><br/></p>',
	document,
	new Set(['p', 'br'])
);
// <p>test po<br>p<br>stop lop<br></p>
```

- Inside `safeMode` will init only `safePluginsList` plugins. It used to init `extraPlugins` too.
- `size` plugin was added in default `safePluginsList`

```js
const editor = Jodit.make('#editor', {
	safeMode: true,
	safePluginsList: ['enter', 'backspace']
});
console.log(editor.__plugins); // only 'enter', 'backspace'
```

## 3.24.5

#### :bug: Bug Fix

- [Wrong new empty paragraph location when cursor is set after a table and <Enter> key is pressed #953](https://github.com/xdan/jodit/issues/953)
- The PluginSystem module has been refactored: now asynchronous plugins do not block the initialization of the editor and it is ready to work without them.
- [Remove anchor element when set black text color. #936](https://github.com/xdan/jodit/issues/936)
- [Insert_only_text makes mistakes when i copy a text html that includes a style tag #934](https://github.com/xdan/jodit/issues/934)
- [Selected font styling reverts to default style after removing the added text using the backspace key #925](https://github.com/xdan/jodit/issues/925)

#### :house: Internal

```
core-js                             ^3.27.2  →   ^3.28.0
@types/node                       ^18.11.19  →  ^18.13.0
axios                                ^1.3.2  →    ^1.3.3
eslint                              ^8.33.0  →   ^8.34.0
karma-sourcemap-loader               ^0.3.8  →    ^0.4.0
lint-staged                         ^13.1.0  →   ^13.1.2
open                                 ^8.4.0  →    ^8.4.1
prettier                             ^2.8.3  →    ^2.8.4
puppeteer                           ^19.6.3  →   ^19.7.0
stylelint                          ^14.16.1  →   ^15.1.0
stylelint-config-prettier            ^9.0.4  →    ^9.0.5
stylelint-config-standard           ^29.0.0  →   ^30.0.1
synchronous-promise                  2.0.15  →    2.0.17
```

## 3.24.4

#### :boom: Breaking Change

- Options to hide the functionality of editing directories and files `filebrowser.createNewFolder`, `filebrowser.editImage`,
  `filebrowser.deleteFolder`,`filebrowser.renameFolder`,`filebrowser.moveFolder`,`filebrowser.moveFile` were marked as deprecated.
- Instead added `filebrowser.permissionsPresets: Partial<IPermissions>` option.

Before:

```js
Jodit.make('#editor', {
	filebrowser: {
		createNewFolder: false,
		deleteFolder: false,
		renameFolder: false,
		moveFolder: false,
		moveFile: false,
		editImage: false,
		ajax: {
			url: 'https://xdsoft.net/jodit/finder/'
		}
	}
});
```

Now

```js
Jodit.make('#editor', {
	filebrowser: {
		permissionsPresets: {
			allowFiles: false,
			allowFileMove: false,
			allowFileUpload: false,
			allowFileUploadRemote: false,
			allowFileRemove: false,
			allowFileRename: false,
			allowFolders: false,
			allowFolderCreate: false,
			allowFolderMove: false,
			allowFolderRemove: false,
			allowFolderRename: false,
			allowImageResize: false,
			allowImageCrop: false
		},
		ajax: {
			url: 'https://xdsoft.net/jodit/finder/'
		}
	}
});
```

## 3.24.3

#### :house: Internal

```plain
 core-js                            ^3.26.1  →    ^3.27.2
 @types/node                       ^18.11.9  →  ^18.11.19
 @typescript-eslint/eslint-plugin   ^5.45.0  →    ^5.50.0
 @typescript-eslint/parser          ^5.45.0  →    ^5.50.0
 axios                               ^1.2.0  →     ^1.3.2
 css-loader                          ^6.7.2  →     ^6.7.3
 eslint                             ^8.28.0  →    ^8.33.0
 eslint-config-prettier              ^8.5.0  →     ^8.6.0
 eslint-plugin-import               ^2.26.0  →    ^2.27.5
 expect-mocha-image-snapshot        ^2.0.14  →     ^3.0.1
 glob                                ^8.0.3  →     ^8.1.0
 husky                               ^8.0.2  →     ^8.0.3
 lint-staged                        ^13.0.4  →    ^13.1.0
 mini-css-extract-plugin             ^2.7.0  →     ^2.7.2
 mocha                              ^10.1.0  →    ^10.2.0
 nock                               ^13.2.9  →    ^13.3.0
 postcss                           >=8.4.19  →   >=8.4.21
 postcss-loader                      ^7.0.1  →     ^7.0.2
 prettier                            ^2.8.0  →     ^2.8.3
 puppeteer                          ^19.3.0  →    ^19.6.3
 stylelint                         ^14.15.0  →   ^14.16.1
 synchronous-promise                 2.0.15  →     2.0.17
 ts-loader                           ^9.4.1  →     ^9.4.2
 tsc-alias                           ^1.7.1  →     ^1.8.2
 tslib                               ^2.4.1  →     ^2.5.0
 typescript                          ^4.9.3  →     ^4.9.5
 webpack-cli                         ^5.0.0  →     ^5.0.1
```

## 3.24.2

#### :rocket: New Feature

- [Fix #909 Add option to provide pre-defined classes for img elements. #910](https://github.com/xdan/jodit/pull/910)

## 3.24.1

#### :boom: Breaking Change

- Constant array `MAY_BE_REMOVED_WITH_KEY` was replaced on set `INSEPARABLE_TAGS`

#### :rocket: New Feature

- Method `Select.applyStyle` marked as deprecated. Use `Select.commitStyle` instead.

Before:

```js
jodit.select.applyStyle(
	{ color: red },
	{
		element: 'strong'
	}
);
```

Now:

```js
jodit.s.commitStyle({
	element: 'strong',
	attributes: {
		style: {
			color: 'red'
		}
	}
});
```

- In the options of the `Select`.`commitStyle` method, the `attributes` property has been added, which allows you to
  also set attributes when applying a style.

```js
jodit.s.commitStyle({
	element: 'a',
	attributes: {
		href: 'https://stename.ru'
	}
});
```

Wraps the selected text into a link with the specified address.

- When inserting a url, if the text is selected, it will automatically be replaced with a link

- In Tab plugin allow use shift+tab for lists

#### :bug: Bug Fix

- [Safari custom color picker errors out on browser check #906](https://github.com/xdan/jodit/issues/906)

#### :house: Internal

- Fixed deletion of the asserts function from the production code, instead of regular expressions, transformers are used\*\*\*\*

## 3.23.3

#### :rocket: New Feature

- Added option `IControlType.childExec` Allows you to set a separate handler for list items

```javascript
Jodit.make('.editor', {
	buttons: [
		{
			name: 'add-date',
			iconURL: 'stuf/dummy.png',
			list: {
				options: 'Open options'
			},
			exec(editor, current, control) {
				editor.s.insertHTML(new Date().toString());
			},
			childExec(editor, current, control) {
				if (control.args[0] === 'options') {
					editor.alert('Options');
				}
			}
		}
	]
});
```

## 3.23.2

#### :bug: Bug Fix

- [Insert link in Safari adds link to the beginning of the text #900](https://github.com/xdan/jodit/issues/900)

#### :house: Internal

- Deleted ajax.dataType option, because it was not used

## 3.23.1

#### :boom: Breaking Change

- Remove `IJodit` from first argument of `Ajax` constructor.

#### :rocket: New Feature

- The focus method and the isFocused property have been added to the `IJodit` interface.
  These are just aliases for the same methods and properties of the `Select` module.

```js
const editor = Jodit.make('#editor');
editor.focus();
```

- The `IJodit.fetch` method has been added to the `IJodit` interface,
  which is similar in signature to the `fetch` method in the browser

```js
const editor = Jodit.make('#editor');
const data = await editor.fetch('https://somesite.com?type=json');
```

#### :bug: Bug Fix

- Fixed error when using `superscript` and `subscript` commands. If the cursor was inside sub or sup tags, then nothing happened.
- Fixed a bug in the placeholder plugin when indent styles were set for the edit area,
  they were not taken into account in the positioning of the placeholder. As a result, it was shifted relative to the focus.

## 3.22.1

#### :boom: Breaking Change

- `ISnapshot.isBlocked` - is readonly now
- `IHistory.snapshot` - is readonly now
- `IHistory.processChanges` and `IHistory.upTick` were removed.
- Instead of `IHistory.snapshot.isBlocked=true...IHistory.snapshot.isBlocked=false` should be used `IHistory.snapshot.transaction(() => {...})`
- `IJodit.registerCommand<C extends string>` - is generic now
- `IJodit.getNativeEditorValue` - marked as internal, please do not use it in your code
- To class `.jodit-container` was added `background-color: var(--color-background-light-gray);`
- To class `.jodit-workplace` was added `background-color: var(--color-background-default);`
- Selection markers now are marked as temporary with `Dom.markTemporary`
- Search plugin move selection to the next found element after replacing. See bug fix section
- WrapNodes plugin added `emptyBlockAfterInit=true` option. After the editor is initialized, if it is empty, an empty block will be added to it.

#### :bug: Bug Fix

- [Select text formatting before writing #894](https://github.com/xdan/jodit/issues/894)

#### :house: Internal

```
core-js                            ^3.25.5  →   ^3.26.0
@types/node                       ^18.11.0  →  ^18.11.9
@typescript-eslint/eslint-plugin   ^5.40.0  →   ^5.42.0
@typescript-eslint/parser          ^5.40.0  →   ^5.42.0
autoprefixer                      ^10.4.12  →  ^10.4.13
cssnano-preset-advanced             ^5.3.8  →    ^5.3.9
eslint                             ^8.25.0  →   ^8.26.0
puppeteer                          ^19.0.0  →   ^19.2.1
replace                             ^1.2.1  →    ^1.2.2
tslib                               ^2.4.0  →    ^2.4.1
yargs                              ^17.6.0  →   ^17.6.1
```

## 3.21.5

- [Unnecessary message showing after reaching the limit](https://xdsoft.net/jodit/pro/cab/issues/380e8a02-00c5-4aa0-8923-5b957d503eb1)

## 3.21.4

#### :bug: Bug Fix

- [Font Style Change when removing Bold or Italics](https://xdsoft.net/jodit/pro/cab/issues/6ef20dc4-fabe-43c3-a299-86797d328bdf)

#### :house: Internal

@types/node ^18.8.3 → ^18.11.0
axios ^1.1.2 → ^1.1.3
css-minimizer-webpack-plugin ^4.2.1 → ^4.2.2
mocha ^10.0.0 → ^10.1.0
postcss >=8.4.17 → >=8.4.18
puppeteer ^18.2.1 → ^19.0.0
stylelint ^14.13.0 → ^14.14.0
stylelint-config-standard ^28.0.0 → ^29.0.0

## 3.21.1

#### :boom: Breaking Change

- Filebrowser adds a timestamp to the image preview url, now it will be the same as the server returned the `changed` field in the response.
  This is necessary for better caching in the browser.
- `cleanHTML.denyTags` default equal `script` Those. script tags are disabled by default. If you need them then turn off this rule:

```js
Jodit.make('#editor', {
	cleanHTML: {
		denyTags: false
	}
});
```

- The order of the hotkeys plugin keys has been changed to a more popular one.
  It used to be: `b+meta`, `b+ctrl`
  Now: `meta+b`, `ctrl+b`
  This is expressed in the installation of handlers for keyboard shortcuts:

```js
Jodit.make('#editor', { disablePlugins: ['bold'] }).e.on('meta+b', () => {
	alert('Do smth with text');
	return false;
});
```

#### :house: Internal

- Remove `assert` calls from production build.
- Update deps

```
core-js                            ^3.24.1  →   ^3.25.5
@types/node                        ^18.7.3  →   ^18.8.3
@typescript-eslint/eslint-plugin   ^5.33.0  →   ^5.39.0
@typescript-eslint/parser          ^5.33.0  →   ^5.39.0
autoprefixer                       ^10.4.8  →  ^10.4.12
axios                              ^0.27.2  →    ^1.1.2
css-minimizer-webpack-plugin        ^4.0.0  →    ^4.2.1
eslint                             ^8.22.0  →   ^8.25.0
eslint-plugin-tsdoc                ^0.2.16  →   ^0.2.17
express                            ^4.18.1  →   ^4.18.2
karma                               ^6.4.0  →    ^6.4.1
less-loader                        ^11.0.0  →   ^11.1.0
postcss                           >=8.4.16  →  >=8.4.17
puppeteer                          ^17.0.0  →   ^18.2.1
stylelint                         ^14.10.0  →  ^14.13.0
stylelint-config-idiomatic-order    v8.1.0  →    v9.0.0
stylelint-config-standard          ^27.0.0  →   ^28.0.0
synchronous-promise                ^2.0.15  →   ^2.0.16
terser-webpack-plugin               ^5.3.4  →    ^5.3.6
ts-loader                           ^9.3.1  →    ^9.4.1
typescript                          ^4.8.2  →    ^4.8.4
webpack                             5.73.0  →    5.74.0
webpack-dev-server                  ^4.9.3  →   ^4.11.1
webpack-hot-middleware             ^2.25.1  →   ^2.25.2
yargs                              ^17.5.1  →   ^17.6.0
```

## 3.20.4

#### :house: Internal

- Move `error-messages` functionality to `messages` module.
- Improved appearance of popup messages in the [messages](https://xdsoft.net/jodit/docs/modules/modules_messages.html) module.

#### :bug: Bug Fix

- Fixed a bug in the limit plugin. When the limit was reached, he checked the limits strictly,
  when entering from the keyboard. Therefore, every time I change the input focus.
- Events are added to the same plugin when limits are reached.
  More details can be found in the documentation [limit](https://xdsoft.net/jodit/docs/modules/plugins_limit.html)

## 3.20.3

#### :house: Internal

- En lang is loaded as is
- Fix types generation:
    - Remove styles
    - Replace aliases

#### :bug: Bug Fix

- [After reaching the maximum character limit unable to copy the content from the editor](https://xdsoft.net/jodit/pro/cab/issues/e72690fa-6dea-4586-82fb-30b0e8d53d4a)

## 3.20.2

#### :house: Internal

- Tooltip plugin functionality moved to `ui/button/tooltip` so that it can be used not only with the editor

#### :bug: Bug Fix

- Fixed bug in add-new-line in iframe-mode

## 3.20.1

#### :rocket: New Feature

- Removed Panel and IPanel
- Made IDlgs and Dlgs traits
- Added @derive decorator
- Mods/Elms/Dlgs traits now uses with @derive
- Added `dtd` plugin. [Read more](https://xdsoft.net/jodit/docs/modules/plugins_dtd.html)

#### :house: Internal

- Added documentation for [Image properties - Input fields are not clickable ( react + material ui ) #879](https://github.com/xdan/jodit/issues/879)

#### :bug: Bug Fix

- [After adding hyperlink and hit enter the hyperlink added to first letter of the next word.](https://xdsoft.net/jodit/pro/cab/issues/a6ccc696-313f-4195-bed6-59ef28af2643)
- [After reaching the maximum character limit unable to copy the content from the editor.(eg:- if limit is 50000 then we are able to copy only 49999)](https://xdsoft.net/jodit/pro/cab/issues/e72690fa-6dea-4586-82fb-30b0e8d53d4a)
- [When typing Japanese characters in Jodit editor, extra characters are being added to the beginning of the first word.](https://xdsoft.net/jodit/pro/cab/issues/4c468c09-837d-40c6-b487-3746aecc470a)
  Same [Composing japanese text is decided unintentionally. #870](https://github.com/xdan/jodit/issues/870)

## 3.19.5

#### :rocket: New Feature

- Added `cleanHTML.disableCleanFilter:Set<string>` options. Node filtering rules that do not need to be applied to content
  The full list of rules is generated dynamically from the folder
  https://github.com/xdan/jodit/tree/main/src/plugins/clean-html/helpers/visitor/filters
- Added `allowCommandsInReadOnly:string[]` options. Allow execute commands in readonly mode.
  [activeButtonsInReadOnly: ['source', 'preview'] is not working. #878](https://github.com/xdan/jodit/issues/878)
    ```js
    const editor = Jodit.make('#editor', {
    	readonly: true,
    	allowCommandsInReadOnly: ['alert']
    });
    editor.registerCommand('alert', (_, _2, text) => {
    	alert(text);
    });
    editor.execCommand('alert', '', 'Hello!');
    ```

#### :bug: Bug Fix

- [Pasting html breaks full screen mode #864](https://github.com/xdan/jodit/issues/864)
- [Using BR tag as enter element results reset of cursor while typing in newlines. #860](https://github.com/xdan/jodit/issues/860)
  Fixed bugs with invisible aand empty nodes.
- [Adding paragraph when copying and pasting with little text #851](https://github.com/xdan/jodit/issues/851)
  Options `select.normalizeSelectionBeforeCutAndCopy` now default is false
- [Jodit-selection-marker span appears after clicking Undo button. #880](https://github.com/xdan/jodit/issues/880)

## 3.19.4

#### :rocket: New Feature

- Added [[IUploader.getDisplayName]] option. Allow change file name before display it inside editor.
  [Can we customize uploaded file's name? #869](https://github.com/xdan/jodit/issues/869)

```javascript
Jodit.make('#editor', {
	uploader: {
		url: 'https://sitename.net/jodit/connector/index.php?action=fileUpload',
		getDisplayName: (_, name) => 'File:' + name
	}
});
```

- Added `cleanHTML.useIframeSandbox`:`boolean` option(default: false). Use iframe[sandbox] to paste HTML code into the editor to check it for safety.
  Allows you not to run scripts and handlers, but it works much slower

#### :bug: Bug Fix

- [applyLink event is only fired when link is inserted via menu button but not when it is pasted #874](https://github.com/xdan/jodit/issues/874)
- [Dialogs don't work inside Shadow DOM #866](https://github.com/xdan/jodit/issues/866)
- [Popups don't work inside Shadow DOM #865](https://github.com/xdan/jodit/issues/865)
- [Pb with cleanHTML.safeJavaScriptLink option #862](https://github.com/xdan/jodit/issues/862)

## 3.19.3

#### :bug: Bug Fix

- Quick fix bug with webpack output.clean=true.

## 3.19.2

#### :bug: Bug Fix

- Big bugfix in es2021 version, sideEffect cut all styles and configs

## 3.19.1

#### :house: Internal

- Plugin icons moved to their respective plugins
- Used plugin `webpack.ids.DeterministicModuleIdsPlugin` for more reliable sharing of exported module names between builds.
  Now you can include plugins from 'es5' in the assembly for 'es2021.en'.
- Deps
    ```
     @types/node                       ^17.0.36  →  ^17.0.41
     @typescript-eslint/eslint-plugin   ^5.27.0  →   ^5.27.1
     @typescript-eslint/parser          ^5.27.0  →   ^5.27.1
     cssnano-preset-advanced             ^5.3.6  →    ^5.3.7
     eslint                             ^8.16.0  →   ^8.17.0
     lint-staged                        ^12.4.3  →   ^13.0.0
     terser-webpack-plugin               ^5.3.1  →    ^5.3.3
     typescript                          ^4.7.2  →    ^4.7.3
     webpack                            ^5.72.1  →   ^5.73.0
     webpack-dev-server                  ^4.9.0  →    ^4.9.2
     core-js                            ^3.22.7  →   ^3.22.8
    ```

## 3.18.7

#### :rocket: New Feature

- Allow custom resizing with Alt btn [How to resize image with the handle bars without fixed aspect ratio #839](https://github.com/xdan/jodit/issues/839)

#### :bug: Bug Fix

- [Multiple modals 'Paste as HTML' after longer pressing ctrl+v #849](https://github.com/xdan/jodit/issues/849)
- [All added videos are deleted when you click Delete or Backspace #847](https://github.com/xdan/jodit/issues/847)

## 3.18.6

#### :rocket: New Feature

- Separate plugin for voice recognition and input of recognized text into the editor.
  [Feature Request: Add ability for user to dictate using local device microphone as input #828](https://github.com/xdan/jodit/issues/828)
    > This plugin is not included in the main Jodit build. It must be connected separately [Read more](./src/plugins/speech-recognize/README.md)

## 3.18.5

#### :boom: Breaking Change

- Added default table style to `createAttributes` option:

```js
Jodit.defaultOptions.createAttributes = {
	table: {
		style: 'border-collapse:collapse;width: 100%;'
	}
};
```

#### :bug: Bug Fix

- Fixed a bug where the download cancellation business exceptions were shown as errors in the file browser. Also fixed uncatchable exceptions inside Async.promise
- [Fixed Eraser delete "<a>" tag! #705 #845](https://github.com/xdan/jodit/pull/845) Thanks @s-renier-taonix-fr
- [Update Docker Env #844](https://github.com/xdan/jodit/pull/844) Thanks @s-renier-taonix-fr
- Fixed table default styles [Jodit doesn't keep table borders #295](https://github.com/xdan/jodit/issues/295)
- [All td elements got double border style. #842](https://github.com/xdan/jodit/issues/842)

## 3.18.4

#### :rocket: New Feature

- Added option `uploader.processFileName` - The method can be used to change the name of the uploaded file

```js
Jodit.make('#editor', {
	uploader: {
		url: 'some-connector.php',
		processFileName: (key, file, name) => {
			return [key, file, 'some-prefix_' + name];
		}
	}
});
```

- Fixed file naming error when uploading to server

## 3.18.3

#### :bug: Bug Fix

- Fixed a bug where pressing `Esc` did not close the dialog

## 3.18.2

#### :boom: Breaking Change

The on/one/off methods of the Jodit Event System have been greatly simplified:

instead:

```js
editor.e.on(
	'click',
	() => {
		alert('Clicked!');
	},
	undefined,
	true
);
```

Now:

```js
editor.e.on(
	'click',
	() => {
		alert('Clicked!');
	},
	{
		top: true
	}
);
```

Also, the methods now support an array of events:

```js
editor.e.on('click mousedown mouseup', () => {
	alert('Some event!');
});
editor.e.on(['click', 'mousedown', 'mouseup'], () => {
	alert('Some event!');
});
```

#### :rocket: New Feature

- All components have their own instance of the Async module. What used to be `this.j.async` is now `this.async`.
- New option `resizer.useAspectRatio` [How to resize image with the handle bars without fixed aspect ratio](https://github.com/xdan/jodit/issues/839)
- Added event `applyLink` for issue [change default target for all links #841](https://github.com/xdan/jodit/issues/841)

#### :bug: Bug Fix

- Fixed non-removal of the event handler on destruct
- Extra br are not removed
- [Bold removing line break in table #838](https://github.com/xdan/jodit/issues/838)
- [Cleans <br> that should be there #835](https://github.com/xdan/jodit/issues/835)
- [Cursor goes out of edit box when moving to a new line #824](https://github.com/xdan/jodit/issues/824)
- [Couldn't click next line button, when table is resized. #831](https://github.com/xdan/jodit/issues/831)
- [Unable to add line height for Html pasted content. #830](https://github.com/xdan/jodit/issues/830)

#### :house: Internal

- Instead of a self-written truncated polyfill for `Array.from`, the core-js module is used
- Moved the test files to the appropriate directories
- Update deps

    ```
     @types/node                       ^17.0.23  →  ^17.0.31
     @typescript-eslint/eslint-plugin   ^5.19.0  →   ^5.22.0
     @typescript-eslint/parser          ^5.19.0  →   ^5.22.0
     autoprefixer                       ^10.4.4  →   ^10.4.7
     axios                              ^0.26.1  →   ^0.27.2
     eslint                             ^8.13.0  →   ^8.14.0
     express                            ^4.17.3  →   ^4.18.1
     karma                              ^6.3.17  →   ^6.3.19
     lint-staged                        ^12.3.7  →   ^12.4.1
     mocha                               ^9.2.2  →   ^10.0.0
     postcss                           >=8.4.12  →  >=8.4.13
     stylelint                          ^14.6.1  →   ^14.8.2
     ts-loader                           ^9.2.8  →    ^9.3.0
     tslib                               ^2.3.1  →    ^2.4.0
     typescript                          ^4.6.3  →    ^4.6.4
     webpack-dev-server                  ^4.8.1  →    ^4.9.0
     core-js                            ^3.21.1  →   ^3.22.4
    ```

## 3.17.1

#### :boom: Breaking Change

Some minifier configurations do not correctly handle inheritance in the `component` decorator,
we added some helper code earlier to make this work correctly.
We tried to determine belonging by the name of the component and not by its constructor or prototype.
Because in some build system(ex. create-react-app):

```js
@component
class A extends Component {
	className() {
		return 'A';
	}
}
const a = new A();
a instanceof Component; // false - only in some cases
elm.className() === A.prototype.className(); // true
```

In most cases, this entailed new bugs, so in 3.17 we decided to remove this heuristic.
If something broke in your assembly, please create an [issue on github](https://github.com/xdan/jodit/issues/new).

#### :bug: Bug Fix

- Fixed processing of inserting videos from YouTube. Now you can start playing the video.
- [selection.insertHTML causes infinite blur loop when Jodit editor not active](https://github.com/xdan/jodit/issues/819) Added `insertCursorAfter` argument.
- [Preview missing non styled content in a paragraph when there is any styled text in that paragraph #823](https://github.com/xdan/jodit/issues/823)
- [Image hyperlink is not working without https:// #821](https://github.com/xdan/jodit/issues/821)

```js
const editor = Jodit.make('#editor');
editor.s.insertHTML('test', false);
```

#### :house: Internal

- Update

```
@typescript-eslint/eslint-plugin  ^5.16.0  →  ^5.19.0
@typescript-eslint/parser         ^5.16.0  →  ^5.19.0
cssnano-preset-advanced            ^5.3.1  →   ^5.3.3
eslint                            ^8.12.0  →  ^8.13.0
eslint-plugin-tsdoc               ^0.2.14  →  ^0.2.16
prettier                           ^2.6.1  →   ^2.6.2
webpack                           ^5.70.0  →  ^5.72.0
webpack-dev-server                 ^4.7.4  →   ^4.8.1
yargs                             ^17.4.0  →  ^17.4.1
```

## 3.16.6

#### :bug: Bug Fix

- [Keyboard Trap in Source Code mode #817](https://github.com/xdan/jodit/issues/817) Author: @haruanm
- ["Uncaught TypeError: Cannot redefine property: \_\_activeTab" occurs when I use 'brush' button twice in inline-popup for a element. #815](https://github.com/xdan/jodit/issues/815)

## 3.16.5

#### :rocket: New Feature

- imageProcessor.replaceDataURIToBlobIdInView
  The `imageProcessor` plugin has added the functionality of replacing data-uri objects in the `src` of images with `blob-url`.
  This allows you to more conveniently work with an HTML document without loading the processor.
  Checks if the `imageProcessor.replaceDataURIToBlobIdInView` option is enabled then converts image src which has `data:base64`
  to [blob-object-uri](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL)

In this case, `Jodit.value` returns images with `data-uri`. And original `textarea` itself does the reverse replacement take place.

```js
const editor = Jodit.make('#editor', {
	imageProcessor: {
		replaceDataURIToBlobIdInView: true // This is the default value, but for examples we set it
	}
});

editor.value =
	'<p><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVQYV2NgYAAAAAMAAWgmWQ0AAAAASUVORK5CYII="/></p>';
console.log(editor.value); // <p><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVQYV2NgYAAAAAMAAWgmWQ0AAAAASUVORK5CYII="/></p>
console.log(editor.getElementValue()); // '<p><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVQYV2NgYAAAAAMAAWgmWQ0AAAAASUVORK5CYII="/></p>'
console.log(editor.getNativeEditorValue()); // <p><img src="blob:http://localhost:2000/03377cf0-6260-4351-82ad-8a8901ea104f"></p>
```

- Method `Jodit.setElementValue` marked us deprecated and will be removed in next major release.

#### :house: Internal

- Update

```
@types/node                       ^17.0.21  →  ^17.0.23
@typescript-eslint/eslint-plugin   ^5.14.0  →   ^5.16.0
@typescript-eslint/parser          ^5.14.0  →   ^5.16.0
autoprefixer                       ^10.4.2  →   ^10.4.4
cssnano-preset-advanced             ^5.2.4  →    ^5.3.1
eslint                             ^8.11.0  →   ^8.12.0
lint-staged                        ^12.3.5  →   ^12.3.7
postcss                            >=8.4.8  →  >=8.4.12
prettier                            ^2.5.1  →    ^2.6.1
stylelint                          ^14.5.3  →   ^14.6.1
typescript                          ^4.6.2  →    ^4.6.3
yargs                              ^17.3.1  →   ^17.4.0
```

## 3.16.4

#### :bug: Bug Fix

- [Sass compile error Css3 min() #809](https://github.com/xdan/jodit/issues/809)
- [The preview popup has double scrollbars #808](https://github.com/xdan/jodit/issues/808)
- Fixed bug with sync editor size with iframe mode (Works only with [ResizeObserver](https://caniuse.com/resizeobserver))

## 3.16.3

- Fixed composition `wait` and `debounce` decorators

## 3.16.2

#### :bug: Bug Fix

- ["Uncaught TypeError: this.setEditorValue is not a function" with Japanese input method #807](https://github.com/xdan/jodit/issues/807)

## 3.16.1

#### :rocket: New Feature

- Added `spellcheck` plugin.
- Added `Config.pasteHTMLActionList` and `Config.pasteFromWordActionList` options https://github.com/xdan/jodit/issues/802.
- Added `Jodit.synchronizeValues()` method. The method synchronizes the WYSIWYG values of the editor
- and the original input field. The method works through `Async.throttle`.
- Added a new class for working with DOM without blocking the main thread `LazyWalker`
- Search engine replace on `LazyWalker`
- CleanHTML plugin engine replace on `LazyWalker`
- Search plugin now highlights all found options https://github.com/xdan/jodit/issues/798
- Added `Jodit.constants` https://github.com/xdan/jodit/issues/806

#### :boom: Breaking Change

- Renamed `wrap-text-nodes` plugin to `wrap-nodes`
- Option `spellcheck` = false by default. This is due to the fact that the built-in spell check slows down the editor very much on large tests.
- Enabled `@typescript-eslint/explicit-function-return-type` in eslint

#### :bug: Bug Fix

- Fixed a bug in the `watch` decorator, when multiple watchers were set, it used only one context
- [Default is not working for insert ordered list and insert unordered list #799](https://github.com/xdan/jodit/issues/799)
- [In print preview, table border color and background color is not showing #803](https://github.com/xdan/jodit/issues/803)

#### :house: Internal

- `clean-html` plugin now works via `requestIdleCallback` and doesn't slow down the browser

## 3.15.3

#### :boom: Breaking Change

- `Observer` module renamed to `History`, accessed via `Jodit.history`
- `Jodit.observer` field deprecated and will be removed in future releases
- Changed to `history` in `observer` settings. The `observer` field has been deprecated.
- Removed `stack` field from `History` class (former `Observer`).
- Separated default editor timeout and `history.timeout`. Now the second setting is just for history.
  Timeouts for all asynchronous operations in Jodit now apply the `defaultTimeout` setting

Before:

```js
const editor = Jodit.make({
	observer: {
		timeout: 122,
		maxHistoryLength: 100
	}
});
console.log(editor.defaultTimeout); // 122
editor.observer.stack.clear();
```

Now:

```js
const editor = Jodit.make({
	defaultTimeout: 122,
	history: {
		timeout: 1000,
		maxHistoryLength: 100
	}
});
console.log(editor.defaultTimeout); // 122
editor.history.clear();
```

- When adding information to the editor via `Jodit.value`, the history of changes will be process immediately,
  without a timeout. Read more https://github.com/xdan/jodit/issues/792

#### :bug: Bug Fix

- [Colors popup closes when I select the secondary tab (Text) #171](https://github.com/jodit/jodit-react/issues/171)

## 3.15.2

- Fixed a bug when it was impossible to select a normal font after selecting any other
- [Dropdowns not hiding when clicking again on the arrow #791](https://github.com/xdan/jodit/issues/791)
- [The problem that the selected text disappears #790](https://github.com/xdan/jodit/issues/790)

## 3.15.1

#### :rocket: New Feature

- When copying elements, their hierarchy is taken into, for example, if you selected `<ul><li><span>|test|</span></li></ul>`,
  then when copying to the clipboard, the selection will be expanded to root element `UL`.
  For this, the [[Select.expandSelection]] method has been added to the [[Select]] class.
  [Ordered Bullets are getting changed to unordered bullets after copy and pasting within the editor #789](https://github.com/xdan/jodit/issues/789)
    > Method called before copy/cut/selectall operations

#### :house: Internal

- The [[Dom.isNode]] method now uses Duck Typing instead of inctanceof, this seems to be enough
- Update
  @types/node ^17.0.18 → ^17.0.21
  @typescript-eslint/eslint-plugin ^5.12.0 → ^5.13.0
  @typescript-eslint/parser ^5.12.0 → ^5.13.0
  cssnano-preset-advanced ^5.1.12 → ^5.2.1
  eslint ^8.9.0 → ^8.10.0
  eslint-config-prettier ^8.4.0 → ^8.5.0
  karma ^6.3.16 → ^6.3.17
  mini-css-extract-plugin ^2.5.3 → ^2.6.0
  postcss >=8.4.6 → >=8.4.7
  stylelint ^14.5.1 → ^14.5.3
  ts-loader ^9.2.6 → ^9.2.7
  typescript ^4.5.5 → ^4.6.2
  webpack ^5.69.1 → ^5.70.0

## 3.14.2

#### :rocket: New Feature

- Added an experimental module for working with VDom<->Dom, an attempt to switch to this technology in the editor

#### :house: Internal

- @types/node ^17.0.15 → ^17.0.18
- @typescript-eslint/eslint-plugin ^5.10.2 → ^5.12.0
- @typescript-eslint/parser ^5.10.2 → ^5.12.0
- axios ^0.25.0 → ^0.26.0
- cssnano-preset-advanced ^5.1.11 → ^5.1.12
- eslint ^8.8.0 → ^8.9.0
- eslint-config-prettier ^8.3.0 → ^8.4.0
- express ^4.17.2 → ^4.17.3
- karma ^6.3.15 → ^6.3.16
- lint-staged ^12.3.3 → ^12.3.4
- mocha ^9.2.0 → ^9.2.1
- stylelint ^14.3.0 → ^14.5.1
- stylelint-config-standard ^24.0.0 → ^25.0.0
- webpack ^5.68.0 → ^5.69.1
- core-js ^3.21.0 → ^3.21.1

## 3.14.1

#### :house: Internal

- [(change) improved a few german translations #783](https://github.com/xdan/jodit/pull/783)

#### :boom: Breaking Change

- Changed the positions of some buttons on different resolutions for greater density
- Disabled the ability to drag and drop elements on mobile devices as it affected page scrollability

#### :bug: Bug Fix

- [Cannot format table cells in PRO version #786](https://github.com/xdan/jodit/issues/786) -[Build error: Property or signature expected. #174](https://github.com/jodit/jodit-react/issues/174)

## 3.13.5

#### :bug: Bug Fix

- [Unable to drag and drop image between table cells #782](https://github.com/xdan/jodit/issues/782)

## 3.13.4

#### :rocket: New Feature

- Plugin for setting line spacing

#### :bug: Bug Fix

- [Previewing data not showing table content #780](https://github.com/xdan/jodit/issues/780)

## 3.13.2

#### :rocket: New Feature

- Added a plugin to handle pressing the Tab key, it added the functionality of processing a keystroke inside the UL/li
  element and allows you to add tree-like lists.
- Added static `Jodit.isJoditAssigned` method: Checks if the element has already been initialized when for Jodit

```js
const area = document.getElementById('editor');
(Jodit.make(area) === Jodit.make(area)) === Jodit.make(area);
console.log(Jodit.isJoditAssigned(area)); // true
const editor = Jodit.make(area);
editor.destruct();
console.log(Jodit.isJoditAssigned(area)); // false
```

#### :bug: Bug Fix

- Fixed a bug when switching between source and wysiwyg mode, the FORM tag was wrapped in P
- [Not maintaining styles set when switching format blocks #773](https://github.com/xdan/jodit/issues/773)

## 3.13.1

#### :boom: Breaking Change

- `ObserveObject` removed
- Added `observable` function which makes object observable. In this case, the function returns the same object.

```js
const obj = {
	a: 1,
	b: {
		c: 5
	}
};

const obsObj = Jodit.modules.observable(obj);
console.log(obj === obsObj); // true
obsObj.on('change', () => {
	console.log('Object changed');
});
obsObj.on('change.a', () => {
	console.log('Key a changed');
});
obsObj.on('change.b.c', () => {
	console.log('Key b.c changed');
});

obj.a = 6;
// Object changed
// Key a changed

obj.b = { c: 6 };
// Object changed

obj.b.c = 8;
// Object changed
// Key b.c changed
```

#### :bug: Bug Fix

- Fixed autotest in Chrome on Windows

## 3.12.5

#### :rocket: New Feature

- Added options `safeMode:boolean` and `safePluginsList:string[]` for debugging

```js
Jodit.make('#editor', {
	safeMode: true,
	safePluginsList: ['about']
});
```

Only one plugin will be activated. Convenient for debugging and your plugins, you can turn off all the others.

#### :bug: Bug Fix

- Fixed a bug due to which Jodit did not work in ie11, + added a polyfill for the iterator

## 3.12.3

- [Fixed Full Screen showing elements not part of editable content #763](Issue: https://github.com/xdan/jodit/issues/763)

#### :rocket: New Feature

- Added `monospace` button in format list https://github.com/xdan/jodit/issues/767
- In plugin `paste` added `memorizeChoiceWhenPasteFragment` option: when the user inserts a piece of HTML, the plugin will ask - How to insert it.
  If after that user insert the same fragment again, the previous option will be used without extra question.

> memorizeChoiceWhenPasteFragment = false, by default, it is Breaking change

## 3.12.1

#### :boom: Breaking Change

- `ObserveObject` renamed to `ObservableObject`

```js
const obj = { a: 1, b: 2 };
const observed = Jodit.modules.ObservableObject.create(obj);

observed.on('change', (oldV, newV) => console.log(oldV, newV));
observed.a = 5;
```

- [Replace additional newlines by HTML line breaks. #770](https://github.com/xdan/jodit/pull/770)

#### :bug: Bug Fix

- [New lines are removed when pasting plain text in the jodit editor #755](https://github.com/xdan/jodit/issues/755)

#### :rocket: New Feature

- In addition to the preinstalled editors, the source plugin adds the ability to use its own implementation. You can read more in the [documentation](https://xdsoft.net/jodit/docs/modules/plugins_source.html)

## 3.11.2

#### :bug: Bug Fix

- Fixed a bug when resizing images whose size was specified in the style attribute - the size did not change

## 3.11.1

#### :boom: Breaking Change

- Plugin `Delete` renamed to` Backspace`. And it is highly refractory.

#### :rocket: New Feature

- Open localhost in browser on `npm start`
- Added `Async.prototype.delay` method

```js
await editor.async.delay(1000);
alert('Alert after 1s');
```

- Added `Ajax.options.responseType` option `XMLHttpRequestResponseType`
- Added `Response.prototype.blob()` method

```js
const ajax = new Jodit.modules.Ajax({ responseType: 'blob' });
await ajax.send().then(resp => resp.blob());
```

#### :bug: Bug Fix

- Added handling of `contenteditable = false` elements to the plugin` Backspace`.
- [es2021 build don't works properly starting from jodit 3.9.4 #758](https://github.com/xdan/jodit/issues/758)
- [shadow dom support only partly fixed #746](https://github.com/xdan/jodit/issues/746)

## 3.10.2

#### :boom: Breaking Change

- The hotkeys have been castled in the Delete plugin:
  Was:

```js
const hotkeys = {
	delete: ['delete', 'cmd+backspace'],
	deleteWord: ['ctrl+delete', 'cmd+alt+backspace', 'ctrl+alt+backspace'],
	backspace: ['backspace'],
	backspaceWord: ['ctrl+backspace']
};
```

But the setting was called incorrectly, when the combination was pressed, not one word was deleted, but a whole sentence.
Now added one more setting:

```js
const hotkeys = {
	delete: ['delete', 'cmd+backspace'],
	deleteWord: ['ctrl+delete', 'cmd+alt+backspace', 'ctrl+alt+backspace'],
	deleteSentence: ['ctrl+shift+delete', 'cmd+shift+delete'],
	backspace: ['backspace'],
	backspaceWord: ['ctrl+backspace'],
	backspaceSentence: ['ctrl+shift+backspace', 'cmd+shift+backspace']
};
```

#### :bug: Bug Fix

- fixed sync between WYSIWYG and source editor

## 3.10.1

#### :boom: Breaking Change

- Update `TypeScript@4.5.2`
- In `IJodit.getEditorValue` added second argument for using with `afterGetValueFromEditor` event.
  You can see example in `source` plugin.
- In UIButton `state.status` changed to `state.variant`
- `beforeClose` event can prevent closing the dialog

```js
const dialog = new Jodit.modules.Dialog();
dialog.setContent('Hello world!').open();
dialog.e.on('beforeClose', () => confirm('Are you sure?'));
```

#### :bug: Bug Fix

- fix: Proxy blur event to parent triggered on the ACE editor

## 3.9.5

#### :rocket: New Feature

- [Feature request: Open the inline toolbar without having to highlight text. #600](https://github.com/xdan/jodit/issues/600)
  Allow open inline toolbar. This feature is implemented on the basis of the `inline-popup` plugin, a setting has been
  added to it: `popup.toolbar`, which lists the buttons that will be shown in such a toolbar. Added the `showInline`
  method to the `ToolbarEditorCollection` itself:

```js
const editor = Jodit.make('#editor', {
	preset: 'inline',
	popup: {
		toolbar: Jodit.atom(['bold', 'italic', 'image'])
	}
});
editor.s.focus();

editor.toolbar.showInline();
// or
editor.e.fire('showInlineToolbar');
```

Also added `ToolbarCollection.hide` and `ToolbarCollection.show` methods.

```js
const editor = Jodit.make('#editor');
editor.toolbar.hide();
editor.toolbar.show();
```

- Allow use prototype as component name

```js
console.log(Jodit.modules.UIButton.getFullElName('element')); // jodit-ui-button__element
console.log(Jodit.modules.UIButton.componentName); // jodit-ui-button
```

- [Remember last opened folder with FileBrowser #675](https://github.com/xdan/jodit/issues/675)
  Boolean option `filebrowser.saveStateInStorage` split to dictionary:

```typescript
interface IFileBrowserOptions {
	saveStateInStorage:
		| false
		| {
				storeLastOpenedFolder?: boolean;
				storeView?: boolean;
				storeSortBy?: boolean;
		  };
}
```

By default:

```js
opt = {
	saveStateInStorage: {
		storeLastOpenedFolder: true,
		storeView: true,
		storeSortBy: true
	}
};
```

Disable it:

```js
Jodit.make('#editor', {
	filebrowser: {
		saveStateInStorage: false
	}
});

// or

Jodit.make('#editor', {
	filebrowser: {
		saveStateInStorage: {
			storeLastOpenedFolder: false
		}
	}
});
```

- [Spacer in Button Toolbar](https://github.com/xdan/jodit/issues/713)
  In addition to the `|` metacharacters and `\n` which stand for separator and newline, the `---` metacharacter has
  appeared, which allows you to add a spacer element which pushes all buttons behind the spacer to the right side of the
  toolbar and creates space in the middle.

```js
Jodit.make('#editor', {
	buttons: [
		'source',
		'bold',
		'|',
		'---',
		'|',
		'brush',
		'about',
		'\n',
		'italic'
	]
});
```

## 3.9.4

#### :rocket: New Feature

- Changed style resize rectangle for resize image or table
- Added link `POWERED BY JODIT` in statusbar
- Changed icon for resize handle in the bottom right corner

#### :bug: Bug Fix

- Fixed popup color for dark theme
- [Change html tags when list style on/off #738](https://github.com/xdan/jodit/issues/738)
- [order list/unorder list in source view #732](https://github.com/xdan/jodit/issues/732)
- [dots supplementary buttons shown incorrectly #692](https://github.com/xdan/jodit/issues/692)
- [Jodit adds unexpected <span> tag when user lefts cursor inside <script> tag #687](https://github.com/xdan/jodit/issues/687)

## 3.9.3

#### :boom: Breaking Change

- The style `table-layout: fixed` has been removed from tables. When inserting a table, the width of the columns is
  immediately set for it.

## 3.9.1

#### :boom: Breaking Change

- Removed `Travis.CI` 👋👋👋
- `EventsNative` module - renamed to `EventEmitter`

```js
const editor = Jodit.make('#editor');

console.log(editor.e instanceof Jodit.modules.EventEmitter); // true
console.log(editor.events instanceof Jodit.modules.EventEmitter); // true
console.log(editor.events instanceof Jodit.modules.EventsNative); // true, deprecated
```

- BOOM: Move Ajax class into `request` folder.

```js
import { Ajax } from 'jodit/core/request';
```

- Changed the signature of the send method in the Ajax API and is closer to the fetch () API

```js
const editor = Jodit.make('#editor');

// Before
await new Ajax(editor, {
	url: 'index.php'
}).send(); // {success: true, data: ...}

// Now
await new Ajax(editor, {
	url: 'index.php'
})
	.send()
	.then(resp => resp.json()); // {success: true, data: ...}
```

- In `.npmignore` added:
    - build-system/
    - test.html
    - .eslintrc.js
    - .eslintignore
    - .editorconfig
    - .gitignore
    - .prettierrc.json
    - .stylelintrc
    - app.css
    - composer.json

#### :rocket: New Feature

In `Dom` module added `nextGen` and `eachGen` methods. These methods return generators:

```js
const editor = Jodit.make('#editor');
editor.value = '<ul><li><img>1</li><li>2</li><li>3</li></ul>';

const gen = Dom.nextGen(editor.editor.querySelector('img'), editor.editor);
let next = gen.next();

while (!next.done) {
	console.log(next.value); // 1, LI, 2, LI, 3
	next = gen.next();
}

const gen2 = Dom.eachGen(editor.editor);
let next2 = gen2.next();

while (!next2.done) {
	console.log(next2.value); // UL, LI, 1, LI, 2, LI, 3
	next2 = gen2.next();
}
```

#### :bug: Bug Fix

- [Indent doesn't work in table cell #729](https://github.com/xdan/jodit/issues/729)
- [cleanHTML replaceOldTags doesn't seem to do anything #728](https://github.com/xdan/jodit/issues/728)
- [Fixed Resize column table #712](https://github.com/xdan/jodit/issues/712)
- [Font and font size settings are not applied to all text if part of it has been changed earlier #706](https://github.com/xdan/jodit/issues/706)
- [Delete multi rows and colums #690](https://github.com/xdan/jodit/issues/690)
- [When {"enter": "BR"} option is enabled, adding a heading to the text causes it to become wrapped by a "h\*" tag #547](https://github.com/xdan/jodit/issues/547)
- [Issue with clear format on <p> tags #680](https://github.com/xdan/jodit/issues/680)

## 3.8.5

#### :house: Internal

- The build system is divided into modules and is now located in the 'build-system' folder, the `src/utils` folder has
  been moved to it.

#### :bug: Bug Fix

- [When I merged some cells by dragging it to change its width. #737](https://github.com/xdan/jodit/issues/737)
- [Color dropdown looks broken #736](https://github.com/xdan/jodit/issues/736)
- [all popups and dialogs are outside shadow dom #731](https://github.com/xdan/jodit/issues/731)
- [shadow dom browser support #730](https://github.com/xdan/jodit/issues/730)
- [fix removal of attributes width and height when editing images](https://github.com/xdan/jodit/pull/733)
- Fixed work in IE11
- [toolbar menus are almost not visible on IE11 #458](https://github.com/xdan/jodit/issues/458)

## 3.8.4

#### :rocket: New Feature

- The methods added to Eventemitter:
    - `mute(event?: string)` Doesn't start any handler;
    - `isMuted(event?: string)` No handlers are triggered for the event
    - `unmute(event?: string)` Returns event handling

```js
const editor = Jodit.make('#editor');

editor.events.on('change', () => {
	console.log(editor.value);
});
editor.value = '1'; // Console '1'

editor.events.mute('change');
editor.value = '2'; // Nothing
editor.events.unmute('change');
editor.value = '3'; // Console '3'
```

## 3.8.3

#### :boom: Breaking Change

- beforeSetNativeEditorValue - get object {value: string} and can change value
- Added `resizer.forImageChangeAttributes=true` option. Issue: https://github.com/xdan/jodit/issues/696

```js
// Disable
Jodit.make('#editor', {
	resizer: {
		forImageChangeAttributes: false
	}
});
```

#### :house: Internal

- The Source button has been moved to the depth of the toolbar as it is not cool for the WYSIWYG editor

#### :bug: Bug Fix

- [Trying to get in touch regarding a security issue #702](https://github.com/xdan/jodit/issues/702)
- [Scrolling to top of editor bug in Safari. #715](https://github.com/xdan/jodit/issues/715)
- [Refused to run the JavaScript URL because it violates the following Content Security Policy directive #716](https://github.com/xdan/jodit/issues/716)
- [Popup doesn't follow the toolbar on scroll #703](https://github.com/xdan/jodit/issues/703)
- Fixed the link dialog: the unlink button does not work in some cases, and the selection is not restored

## 3.8.1

#### :boom: Breaking Change

- Rename `Style` to `CommitStyle`

```js
const editor = Jodit.make('#editor');

const style = new Jodit.ns.CommitStyle({
	style: {
		color: 'red'
	}
});

editor.execCommand('selectall');
style.apply(editor);
```

- `Dom` refactoring: from `isNode`,`isElement`,`isHTMLElement` removed `Window` argument.

Before

```js
const editor = Jodit.make('#editor', { iframe: true });
Dom.isNode({}, editor.ow); // false
Dom.isNode(document.body, window); // true
Dom.isNode(document.body, editor.ow); // true
Dom.isNode(editor.od.body, editor.ow); // true
Dom.isNode(editor.ed.body, editor.ow); // false
```

Now

```js
const editor = Jodit.make('#editor', { iframe: true });
Dom.isNode({}); // false
Dom.isNode(document.body); // true
Dom.isNode(document.body); // true
Dom.isNode(editor.od.body); // true
Dom.isNode(editor.ed.body); // true
```

#### :rocket: New Feature

- Added `KeyArrowOutside`, allowing to go outside an inline element if there is no other element after that.
- Dictionary of variable values in css, a complete list can be found
  here https://github.com/xdan/jodit/blob/main/src/styles/variables.less#L25
    ```js
    const editor = Jodit.make('#editor', {
    	styleValues: {
    		'color-icon': '#0f0',
    		'color-text': 'red',
    		colorBorder: 'black',
    		'color-panel': 'blue'
    	}
    });
    ```

#### :bug: Bug Fix

- [Toolbar buttons are not read by screen reader correctly #725](https://github.com/xdan/jodit/issues/725)
- [Bug : table & background color #722](https://github.com/xdan/jodit/issues/722)
- [Video links are not reliably converted to an IFrame. #714](https://github.com/xdan/jodit/issues/714)
- [Eraser delete "<a>" tag! #705](https://github.com/xdan/jodit/issues/705)

## 3.7.1

#### :boom: Breaking Change

- Update Typescript 4.3.2 - and used override keyword.
- `noImplicitOverride` set true.
- Enable `@typescript-eslint/explicit-module-boundary-types`
- Remove `type` helper. Buy `jQuery` - it was your last part.

#### :bug: Bug Fix

- [hovering over the text editor triggers hover over source button instantly #138](https://github.com/jodit/jodit-react/issues/138)
- Allow insert in image dialog - relative path

#### :rocket: New Feature

- Added `idle` decorator - allow wrap class method in `requestIdleCallback`

```ts
@component
class UIInput extends UIElement {
	@idle()
	onSomeEvent() {
		console.log('Some data');
	}
}

const elm = new UIInput(jodit);
elm.onSomeEvent();
for (let i = 0; i < 5; i += 1) {
	console.log(i);
}
```

Output

```
1
2
3
4
Some data
```

## 3.6.18

#### :bug: Bug Fix

- Fixed table cells selection
- [isUrl add rtmp schema #677](https://github.com/xdan/jodit/issues/677)
- [The editor is very slow when working with tables in IE #673](https://github.com/xdan/jodit/issues/673)

## 3.6.17

#### :rocket: New Feature

- Added `IJodit.waitForReady(): Promise<IJodit>` method.

```js
const jodit = Jodit.make('#editor', {
	extraPlugins: ['myPlugin']
});

await jodit.waitForReady(); // wait for all plugins will be initialised

jodit.e.fire('someAsyncLoadedPluginEvent', test => {
	alert(test);
});
```

## 3.6.16

#### :bug: Bug Fix

- Fixed selection restoring after blur and set source mode.

## 3.6.15

#### :bug: Bug Fix

- Fixed bug with fixed width and auto height resizing

## 3.6.13

#### :bug: Bug Fix

- Hot fix `focus` plugin + `Select`.`save` deny set focus in another place.

#### :rocket: New Feature

- Added `Select`.`hasMarkers` method.

## 3.6.12

#### :rocket: New Feature

- Added `cursorAfterAutofocus=end` option inside `autofocus` plugin. Allow change default autofocus position. Possible
  values `start`, `end`.
  [autofocus plugin should focus on the end of the text #649](https://github.com/xdan/jodit/issues/649)

- Added `saveSelectionOnBlur=true` option inside `autofocus` plugin. Allow restore position after editor has focus after
  blur.

#### :house: Internal

- Renamed `autofocus` > `focus` plugin.

#### :boom: Breaking Change

- The `Dom`.`wrap` method changed signature - instead IJodit call with ICreate.
- The `Select`.`restore` method is called with no arguments. It finds the range using the data attribute selector. In
  the `Select`.`save` method added `silent=false` argument.

Earlier

```js
const editor = Jodit.make('#editor');
const info = editor.s.save();
// Change code
editor.s.restore(info);
```

Now

```js
const editor = Jodit.make('#editor');

editor.s.save(true); // Do not change current range
// Change code
editor.s.restore();
```

#### :bug: Bug Fix

- ['allowResizeX' option does not work without 'height' option #668](https://github.com/xdan/jodit/issues/668)
- [Pasting link with a colon (:) crashes the browser/makes it unresponsive #667](https://github.com/xdan/jodit/issues/667)
- [Inserting images/videos scrolls user to top of text area #644](https://github.com/xdan/jodit/issues/644)
- [Change event is fired twice after inserting a link #636](https://github.com/xdan/jodit/issues/636)
- [iPhone is out of text selection #632](https://github.com/xdan/jodit/issues/632)
- [Pasting an MS Excel cell inserts the cell as image #474](https://github.com/xdan/jodit/issues/474)
- Fixed a bug when FONT was inserted into the change history

## 3.6.10

#### :rocket: New Feature

- [Video alignment request #646](https://github.com/xdan/jodit/issues/646)
- Set `component` property for source textarea with Jodit instance.

```html
<textarea id="editor" cols="30" rows="10"></textarea>
<script>
	Jodit.make('#editor');
	console.log(document.getElementById('editor').component.value);
	document.getElementById('editor').component.filebrowser.open();
</script>
```

#### :bug: Bug Fix

- Hide popup after deleting target node with key press.
- [image-editor : onChangeSizeInput #663](https://github.com/xdan/jodit/issues/663)
- [image-editor : switcher #662](https://github.com/xdan/jodit/issues/662) Replace buttons to switcher
- [Error from ESlint, please fix it #658](https://github.com/xdan/jodit/issues/658)
- [Support Mobile platform’s slide to type feature. #654](https://github.com/xdan/jodit/issues/654)
- [The Jodit eraser tool doesn't work for <p> tags #652](https://github.com/xdan/jodit/issues/652)
- [Links at the end of editor after unlink #648](https://github.com/xdan/jodit/issues/648)

## 3.6.7

#### :bug: Bug Fix

- When deleting a file via the context menu - the list of files was not updated.

#### :rocket: New Feature

- Added the ability to open a file browser and any dialog in a new window. To do this, you need to define
  the `ownerWindow` field. For example, this can be done so that the file browser opens in a separate popup window.

```js
const editor = Jodit.make('#editor', {
	uploader: {
		url: 'https://xdsoft.net/jodit/connector/index.php?action=fileUpload'
	},
	filebrowser: {
		ajax: {
			url: 'https://xdsoft.net/jodit/connector/index.php'
		}
	}
});

// Rewrite default filebrowser instance
editor.e.on('getInstanceFileBrowser', options => {
	const win = window.open(
		'about:blank',
		'File Browser',
		'location=0,menubar=0,status=0,toolbar=0,titlebar=0,width=700,height=500'
	);

	win.document.open();
	// Need append css for Jodit
	win.document.write(
		'<html><head><title>File Browser!</title><link rel="stylesheet" type="text/css" href="./build/es2015/jodit.min.css"></head><body></body></html>'
	);
	win.document.close();

	const browser = new Jodit.modules.FileBrowser({
		ownerWindow: win, // set window which will be used for opening
		headerButtons: [], // disable buttns - close and fullscreen
		fullsize: true,
		events: {
			beforeOpen: () => {
				win.focus();
			},
			afterClose: () => {
				win.close();
			}
		},
		ajax: options.ajax
	});

	browser.noCache = true; // Becouse window can be closed - create instance on every getInstanceFileBrowser

	return browser;
});
```

## 3.6.5

#### :boom: Breaking Change

- Removed options: `useIframeResizer`, `useImgResizer`, `useTableResizer` from `resizer` plugin. Instead,
  added `allowResizeTags`.

```js
Config.prototype.allowResizeTags = ['img', 'iframe', 'table', 'jodit'];
```

## 3.6.2

#### :bug: Bug Fix

- [Error when resizing tables and tables cells](https://github.com/xdan/jodit/issues/611)
- [Image and video resizing in the table does not work correctly](https://github.com/xdan/jodit/issues/528)
- [The link popup closes when trying to add it to an image inside a table. #524](https://github.com/xdan/jodit/issues/524)
- Fixed a bug when command `emptyTable` didn't work.

## 3.6.1

#### :bug: Bug Fix

- [<style> tag wrapping problem #620](https://github.com/xdan/jodit/issues/620)
- [Disable Link Checking #618](https://github.com/xdan/jodit/issues/618)
- [Changing text style undoes text alignment #614](https://github.com/xdan/jodit/issues/614)
- [<section> tag is always wraped <p></p> once when toggle the wysiwyg/source mode #612](https://github.com/xdan/jodit/issues/612)
- [Error when resizing tables and tables cells. #611](https://github.com/xdan/jodit/issues/611)
- [Backspace and Delete have an errant character #597](https://github.com/xdan/jodit/issues/597)

#### :rocket: New Feature

- Added `classSpan` plugin. Applying some className to selected text. Thanks https://github.com/s-renier-taonix-fr

```js
const editor = new Jodit('#editor', {
	controls: {
		classSpan: {
			list: {
				class1: 'Classe 1',
				class2: 'Classe 2',
				class3: 'Classe 3',
				class4: 'Classe 4',
				class5: 'Classe 5'
			}
		}
	}
});
```

- Added `UIFileInput` element.
- Added `UIButtonGroup` element.

```ts
const group = new UIButtonGroup(jodit, {
	label: 'Theme',
	name: 'theme',
	value: this.state.theme,
	radio: true,
	options: [
		{ value: 'default', text: 'Light' },
		{ value: 'dark', text: 'Dark' }
	],
	onChange: values => {
		this.state.theme = values[0].value as string;
	}
});
```

#### :house: Internal

- Enabled `"importsNotUsedAsValues": "error"` in `tsconfig`
- Refactoring `Filebrowser` module
- Refactoring `Dialog` module
- Added "stylelint-config-idiomatic-order" in style linter
- Added "en" bundle without another languages.
- Replaced `Config` system. You can change default setting in you extensions.

```js
// before
const a = new Jodit();
a.options.allowResizeY; // true
Jodit.defaultOptions.allowResizeY = false;
a.options.allowResizeY; // true

// Now
const a = new Jodit();
a.options.allowResizeY; // true
Jodit.defaultOptions.allowResizeY = false;
a.options.allowResizeY; // false
```

- Added `promisify` mode in `debounce` and `throttle` decorators.
- Removed `src/core/ui/form/validators/key-validator.ts`.
- Added `Async`.`requestIdlePromise` method.
- Removed `Helpers`.`extend` method.
- Added `Helpers`.`loadImage` method.
- Changed `render` method in state/ui system.

```js
// Before
@component
class UIBtn extends UIElement {
	className() {
		return 'UIBtn';
	}

	createContainer() {
		const button = this.j.c.element('button');
		button.style.color = 'red';

		button.classList.add(this.getFullElName('button'));

		this.j.e.on('click', button, this.onClick);
		return button;
	}

	@autobind onClick() {
		alert('click');
	}
}

// Now
@component
class UIBtn extends UIElement {
	className() {
		return 'UIBtn';
	}

	render() {
		return `<button class="&__button" style="color:red"></button>`;
	}

	@watch('container:click') onClick() {
		alert('click');
	}
}
```

and styles

```css
.jodit-ui-btn__button {
	border: 1px solid #ccc;
}
```

## 3.5.4

#### :bug: Bug Fix

- [From Jodit 3.5.1 on, popup z-index is lower than the modal (Ant Design) z-index #587](https://github.com/xdan/jodit/issues/587)

## 3.5.3

#### :bug: Bug Fix

- Fixed es2021 version https://github.com/xdan/jodit/issues/585

## 3.5.2

#### :house: Internal

- Added `async.requestIdleCallback` method https://developer.mozilla.org/en-US/docs/Web/API/Window/requestIdleCallback.
- Focused inputs have box shadow.

#### :bug: Bug Fix

- [The link and image popup closes automatically on the inline preset. #582](https://github.com/xdan/jodit/issues/582)
- [Preset:inline / Link Popup Closes #515](https://github.com/xdan/jodit/issues/515)
- [Missing autobind-decorator types on the latest release #583](https://github.com/xdan/jodit/issues/583)
- [link does not carry when dragging/dropping #581](https://github.com/xdan/jodit/issues/581)
- [When editor is disabled/readonly (both), list controls are still available by using the arrow bug #572](https://github.com/xdan/jodit/issues/572)

#### :rocket: New Feature

##### New option `link.hotkeys: string[] = ['ctrl+k', 'cmd+k']`

Execute new command `openLinkDialog`. Related: https://github.com/xdan/jodit/issues/576

## 3.5.1

#### :house: Internal

- Removed `useAceEditor` option. [https://github.com/xdan/jodit/issues/544](https://github.com/xdan/jodit/issues/544)
- Added `component` and `persistent` decorators

```typescript
import { component, persistent } from './src/core/decorators';

@component
class Item extends UIElement {
	@persistent
	options = {
		some: true
	};
}

const item = new Item(jodit);
console.log(item.options); // {some: true}

item.options = {
	some: false
};

const item2 = new Item(jodit); // or reload page
console.log(item.options); // {some: false}
```

- In `UIInput` added `autocomplete`, `clearButton`, `icon` options.

#### :bug: Bug Fix

- [Clear formatting control does not clear all styles (keeps underline and strikethrough) #575](https://github.com/xdan/jodit/issues/575)
- [Reset in size change not rescaling image #568](https://github.com/xdan/jodit/issues/568)
- [Backspace in beginning of a _
  styled_ line does not affect the line positioning #567](https://github.com/xdan/jodit/issues/567)
- [Table cell elements are always left-aligned #550](https://github.com/xdan/jodit/issues/550)
- [editor.destruct throws error #543](https://github.com/xdan/jodit/issues/543)
- [How I can get Iframe without parent element <jodit>...</jodit> #540](https://github.com/xdan/jodit/issues/540)
- [Layout bug and drag&drop image loading #536](https://github.com/xdan/jodit/issues/536)
- [Popups are not showing at all on Legacy Edge #531](https://github.com/xdan/jodit/issues/531)
- Fixed a bug when the search bar was shown in the scrolling editor, the editor was scrolled up. And the search box was
  not in sticky mode.

#### :rocket: New Feature

##### Jodit.atom

`Jodit.Array` and `Jodit.Object` marked as deprecated. In `3.5` they will be removed. Instead, use `Jodit.atom`.

```
const editor = Jodit.make('#editor', {
    buttons: Jodit.atom(['bold', 'italic']),
    popup: {
        img: Jodit.atom({
            // full rewrite
        })
    }
});
```

##### New option `observer.maxHistoryLength: number = Infinity`

Related with https://github.com/xdan/jodit/issues/574. In some cases need to limit size of undo history.

##### New options in `link.plugin`

- @property {"input"|"select"|""} link.modeClassName="input" Use an input text to ask the classname or a select or not
  ask
- @property {boolean} link.selectMultipleClassName=true Allow multiple choises (to use with modeClassName="select")
- @property {number} link.selectSizeClassName=3 The size of the select (to use with modeClassName="select")
- @property {IUIOption[]} link.selectOptionsClassName=[] The list of the option for the select (to use with
  modeClassName="select")
- ex: [
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         	{ value: "", text: "" },
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         	{ value: "val1", text: "text1" },
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         	{ value: "val2", text: "text2" },
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         	{ value: "val3", text: "text3" }
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         ]
    PR: https://github.com/xdan/jodit/pull/577 Thanks @s-renier-taonix-fr

##### New option `statusbar: boolean = true`

Issue https://github.com/xdan/jodit/issues/535

```
const editor = Jodit.make('#editor', {
   statusbar: false
});
console.log(editor.statusbar.isShown); // false
editor.statusbar.show();
console.log(editor.statusbar.isShown); // true
```

##### Buttons groups

The `buttons` option can contain named groups of buttons. Each plugin decides which button belongs to which group. Thus,
if you turn off the plugin, then its buttons will not be shown either. Available
groups: ["source", "font-style", "script", "list", "indent", "font", "color", "media", "state", "clipboard", "insert", "history", "search", "other", "info"]
;

```js
const editor = Jodit.make('#editor', {
	buttons: [
		{
			group: 'custom',
			buttons: []
		},
		'bold'
	]
});

Jodit.defaultOptions.controls.someButton = {
	icon: 'pencil',
	command: 'selectall'
};

Jodit.plugins.add('somePlugin', function (editor) {
	editor.registerButton({
		name: 'someButton',
		group: 'custom'
	});
});
```

##### Hotkeys for BackSpace and Delete and remove part of text

Added hotkey settings for Delete and Backspace buttons. And added hotkey `ctrl+backspace` for removing left part of
text. Issue: [https://github.com/xdan/jodit/issues/532](https://github.com/xdan/jodit/issues/532)

```js
Jodit.make('#editor', {
	delete: Jodit.atom({
		hotkeys: {
			delete: ['delete', 'cmd+backspace'],
			deleteWord: [
				'ctrl+delete',
				'cmd+alt+backspace',
				'ctrl+alt+backspace'
			],
			backspace: ['backspace'],
			backspaceWord: ['ctrl+backspace']
		}
	})
});
```

##### Added `one` method in event system

```js
const editor = Jodit.make('#editor');

editor.events
	.one('keydown', () => {
		console.log('Fire only one time');
	})
	.on('keydown', () => {
		console.log('Fire everytime');
	});
```

## 3.4.28

#### :bug: Bug Fix

- [#526 Editor disable in ifram with split_mode](https://github.com/xdan/jodit/issues/526)
- [#519 Insert link scrolls user to top of text area](https://github.com/xdan/jodit/issues/519)

#### :rocket: New Feature

Added `extraIcons` option. By default, you can only install an icon from the Jodit suite. You can add your icon to the
set using the `Jodit.modules.Icon.set (name, svg Code)` method. But for a declarative declaration, you can use this
option.

```js
Jodit.modules.Icon.set('someIcon', '<svg><path.../></svg>');
const editor = Jodit.make({
	extraButtons: [
		{
			name: 'someButton',
			icon: 'someIcon'
		}
	]
});
```

```js
const editor = Jodit.make({
	extraIcons: {
		someIcon: '<svg><path.../></svg>'
	},
	extraButtons: [
		{
			name: 'someButton',
			icon: 'someIcon'
		}
	]
});
```

```js
const editor = Jodit.make({
	extraButtons: [
		{
			name: 'someButton',
			icon: '<svg><path.../></svg>'
		}
	]
});
```

## 3.4.27

- https://github.com/xdan/jodit/issues/514
  Run command insertUnorderedList & insertOrderedList should replace all headings (h1, h2, etc.) to ul>li

## 3.4.26

#### :bug: Bug Fix

- https://github.com/xdan/jodit/issues/506
- https://github.com/xdan/jodit/issues/505
- https://github.com/xdan/jodit/issues/503
- https://github.com/xdan/jodit/issues/501
- https://github.com/xdan/jodit/issues/500
- https://github.com/xdan/jodit/issues/496
- https://github.com/xdan/jodit/issues/495
- https://github.com/xdan/jodit/issues/490

#### :rocket: New Feature

- https://github.com/xdan/jodit/issues/513 allow set percentage and another points inside width and height inputs

## 3.4.25

- https://github.com/xdan/jodit/issues/422
- https://github.com/xdan/jodit/issues/375
- https://github.com/xdan/jodit/issues/343

### Features

- https://github.com/xdan/jodit/issues/489
  In textIcons - besides `boolean`, you can put `function(key: string): boolean`;

```js
const editor = Jodit.make('#editor', {
	textIcons: key => key !== 'bold'
});
```

## 3.4.24

### Bug fixes

- https://github.com/xdan/jodit/issues/487
- https://github.com/xdan/jodit/issues/486
- https://github.com/xdan/jodit/issues/485
- https://github.com/xdan/jodit/issues/483
- https://github.com/xdan/jodit/issues/478
- https://github.com/xdan/jodit/issues/476
- https://github.com/xdan/jodit/issues/475
- https://github.com/xdan/jodit/issues/473

## 3.4.22

- https://github.com/xdan/jodit/issues/467
- https://github.com/xdan/jodit/issues/466

### Features

Added `maxHeight` option.

```js
const jodit = Jodit.make('#editor', {
	minHeight: 200,
	maxHeight: 500
});
```

## 3.4.18

- https://github.com/xdan/jodit/issues/463
- https://github.com/xdan/jodit/issues/446
- https://github.com/xdan/jodit/issues/342
- https://github.com/xdan/jodit/issues/340

## 3.4.16

### Bug fixes

- Fixed https://github.com/xdan/jodit/issues/456
- Fixed https://github.com/xdan/jodit/issues/454
- Fixed https://github.com/xdan/jodit/issues/453
- Fixed https://github.com/xdan/jodit/issues/451
- Fixed https://github.com/xdan/jodit/issues/444
- Fixed https://github.com/xdan/jodit/issues/428
- Fixed https://github.com/xdan/jodit/issues/427
- Fixed https://github.com/xdan/jodit/issues/426
- Fixed https://github.com/xdan/jodit/issues/222

### Features

- Added Find and Preview buttons
- https://github.com/xdan/jodit/issues/417
  Added `defaultFontSizePoints` options. Possible values `pt` or `px`. By default: `px`

```js
const editor = new Jodit('#editor', {
	defaultFontSizePoints: 'pt'
});
```

- https://github.com/xdan/jodit/issues/449
  Added `showCharsCounter` options.

```js
const editor = new Jodit('#editor', {
	language: 'en',
	showCharsCounter: true,
	countHTMLChars: true
});

editor.value = '<p>Simple text</p><p>Simple text</p>';
const statusbar = editor.container.querySelector('.jodit-status-bar');

expect(statusbar.textContent.match(/Chars: 36/)).is.not.null;
```

## 3.4.15

- Fixed https://github.com/xdan/jodit/issues/441
- Fixed https://github.com/xdan/jodit/issues/437
- Fixed https://github.com/xdan/jodit/issues/435
- Fixed https://github.com/xdan/jodit/issues/431

## 3.4.13

### Bug fixes

- https://github.com/xdan/jodit/issues/379

## 3.4.12

### Bug fixes

- https://github.com/xdan/jodit/issues/424
  Fixed `allowTabNavigation` By default: `false`.

```js
const jodit = new Jodit('#editor', {
	allowTabNavigation: true // enable tab navigation between toolbar's buttons
});
```

- https://github.com/xdan/jodit/issues/421
- https://github.com/xdan/jodit/issues/420
- https://github.com/xdan/jodit/issues/419
- https://github.com/xdan/jodit/issues/418#issuecomment-651145548
- https://github.com/xdan/jodit/issues/415

## 3.4.2

### Bug fixes

https://github.com/xdan/jodit/issues/359

## 3.4

### Bug fixes

- https://github.com/xdan/jodit/issues/408
- https://github.com/xdan/jodit/issues/405
- https://github.com/xdan/jodit/issues/404 See more in Features
- https://github.com/xdan/jodit/issues/400
- https://github.com/xdan/jodit/issues/398
- https://github.com/xdan/jodit/issues/396
- https://github.com/xdan/jodit/issues/393
- https://github.com/xdan/jodit/issues/392
- https://github.com/xdan/jodit/issues/391
- https://github.com/xdan/jodit/issues/385
- https://github.com/xdan/jodit/issues/378
- https://github.com/xdan/jodit/issues/369
- https://github.com/xdan/jodit/issues/360
- https://github.com/xdan/jodit/issues/352
- Fixed unde-redo subsystem for source mode

### Features

- All `less` variables were replaced to css custom properties for modern browsers.
- Added `WrapNodes` plugin - it wrap all alone text node(or inline elements) inside `options.enter` element. You can
  disable this behaviour:

```js
const editor = Jodit.make('#editor', {
	disablePlugins: ['WrapNodes']
});
```

- Added `shadowRoot` option for ShadowDom support.
    > ACE source editor does not support Shadow Dom

```html
<div id="editor"></div>
```

```js
const app = document.getElementById('editor');
app.attachShadow({ mode: 'open' });
const root = app.shadowRoot;

root.innerHTML = `
<link rel="stylesheet" href="./build/jodit.css"/>
<h1>Jodit example in Shadow DOM</h1>
<div id="edit"></div>
`;

const editor = Jodit.make(root.getElementById('edit'), {
	globalFullSize: false,
	shadowRoot: root
});
editor.value = '<p>start</p>';
```

- From `NativeEvent.on` method was removed `selector` argument. It was `jQuery.live` style. Example:

```html
<div class="test">
	<button>1</button>
	<button>2</button>
</div>
```

Earlier, you can use something like this

```js
editor.events.on(
	document.querySelector('div'),
	'click',
	function () {
		alert(this.innerText);
	},
	'button'
);
```

Now, you should use `event.target`

```js
editor.events.on(document.querySelector('div'), 'click', function (e) {
	alert(e.target.innerText);
});
```

- `Select.applyCSS` was renamed to `Select.applyStyle`

```js
const editor = Jodit.make('#editor');
editor.s.applyStyle({ color: 'red' }); // will add to all selection text - red color
```

- `FileBrowser`, `Dialog` etc. modules which extend `View` has only one argument in the constructor - options. Before:

```js
const editor = Jodit.make('#editor');
const fb = Jodit.modules.FileBrowser(editor, {
	ajax: {
		url: 'https://xdsoft.net'
	}
});
fb.open();
fb.close();

editor.destruct();
fb.open(); // error, fb is already destructed
```

Now:

```js
const editor = Jodit.make('#editor');
const fb = Jodit.modules.FileBrowser({
	ajax: {
		url: 'https://xdsoft.net'
	}
});
fb.open();
fb.close();

editor.destruct();
fb.open(); // Normal

fb.destruct();
//or
editor.e.on('beforeDestruct', () => {
	fb.destruct();
});
```

- Split `table` plugin on `select-cells` and `resize-cells` plugins. `useTableProcessor` was removed. Instead, use

```js
Jodit.make('#editor', {
	table: {
		allowCellSelection: true,
		selectionCellStyle: 'border: 1px double #1e88e5 !important;',

		allowCellResize: true,
		useExtraClassesOptions: true
	}
});
```

- All `less` files were moved near with TS. Class naming was changed closer to BEM.
- Removed `PopupList` and `Popup`. Instead, use only `PopupMenu`.
- Added `ui.button` and `ui.list` for working with buttons. `toolbar.button` extends `ui.button`. UIButton - is
  reactive:

```js
const button = new UIButton();
button.state.activated = true; // will automatically change setAttribute('area-pressed', 'true')
button.state.icon = 'plus'; // will add `svg` icon in container

// or use `setState`
button
	.setState({
		text: 'Click me'
	})
	.onAction(() => {
		Jodit.Alert('Click');
	})
	.appendTo(document.body); // will append it inside the body
```

- In `tsconfig` added decorators supports. Methods that need binding binds with `@autobind` decorator.
- Added `watch` decorator.
- All filenames were renamed to kebab-case.
- Added short aliases for. Can be used as chain - `this.j.e.on`
    - `this.jodit` => `this.j`
    - `this.options` => `this.o`
    - `this.selection` => `this.s`
    - `this.create` => `this.c`
    - `this.events` => `this.e`
    - `this.ownerDocument` => `this.od`
    - `this.ownerWindow` => `this.ow`
    - `this.editorDocument` => `this.ed`
    - `this.editorWindow` => `this.ew`
- Change name `Dialog`.`setTitle` to `Dialog`.`setHeader`
- Remove `Create.inside` field and instead added `Jodit.createInside`
- In popups added position strategies: `'leftBottom' | 'rightBottom' | 'leftTop' | 'rightTop'` etc.

## 3.3.24

### BugFix

- [342](https://github.com/xdan/jodit/issues/342)
- [343](https://github.com/xdan/jodit/issues/343)

## 3.3.23

### BugFix

- [#325](https://github.com/xdan/jodit/issues/325) [#239](https://github.com/xdan/jodit/issues/239)
- [#327](https://github.com/xdan/jodit/issues/327)
- [#292](https://github.com/xdan/jodit/issues/292)
- [#203](https://github.com/xdan/jodit/issues/203)
- [#339](https://github.com/xdan/jodit/issues/339)

### Feature

- Added `Dom`.`isTag` method

```js
const editor = Jodit.make('#editor');

const a = editor.createInside.element('a');
const br = document.createElement('br');

Jodit.modules.Dom.isTag(a, 'a'); // true
Jodit.modules.Dom.isTag(br, 'br'); // true
```

- Added `Helpers`.`call` method

```js
const f = Math.random();
Jodit.modules.Helpers.call(f > 0.5 ? Math.ceil : Math.floor, f);
```

- Added `Helpers`.`position` method - Helper function to get an element's exact position

```js
console.log(Jodit.modules.Helpers.position(editor.editor.querySelector('p')));
```

## 3.3.19

### BugFix

- Fixed a lots of bugs inside `link` plugin
  [#331](https://github.com/xdan/jodit/issues/331)
  [#334](https://github.com/xdan/jodit/issues/334)
  [#334](https://github.com/xdan/jodit/issues/334)
  [#235](https://github.com/xdan/jodit/issues/235)

### Feature

- In `link` plugin added `formTemplate` and `formClassName` options [#333](https://github.com/xdan/jodit/issues/333)

```js
const editor = getJodit({
	link: {
		formTemplate: function () {
			return '<form class="form_url"><input ref="url_input" type="url"><button>save</button></form>';
		},
		formClassName: 'some_class'
	}
});
```

- Added deprecated mechanism. Some methods will not be removed and only will be marked as deprecated until major
  release. [#330](https://github.com/xdan/jodit/issues/330)

## 3.3.16

Added `createAttributes` option [#243](https://github.com/xdan/jodit/issues/243)
All elements which will be inserted in editor will be created with these attributes

```js
const editor2 = Jodit.make('#editor', {
	createAttributes: {
		div: {
			class: 'test'
		},
		ul: function (ul) {
			ul.classList.add('ui-test');
		}
	}
});

const div2 = editor2.createInside.div();
expect(div2.className).equals('test');

const ul = editor2.createInside.element('ul');
expect(ul.className).equals('ui-test');
```

## 3.3.15

### Bugfix

Fixed SPLIT_MODE

### Feature

Added `editHTMLDocumentMode` in order to allow the user to edit the entire
document [#241](https://github.com/xdan/jodit/issues/241).

Also added `iframeTitle` and `iframeDoctype` options

```js
const editor = Jodit.make('#editor', {
	iframe: true,
	iframeTitle: 'Hello world!',
	iframeDoctype: '<!DOCTYPE html>',
	editHTMLDocumentMode: true,
	iframeStyle: ''
});

console.log(editor.value);

// <html dir="" class="jodit" lang="en" spellcheck="true" style="min-height: 113px;">
// <head>
//     <title>Hello world!</title>
// </head>
// <body class="jodit-wysiwyg" style="outline:none">test test <a href="#">test</a></body>
// </html>
```

## 3.3.14

### Bugfix

Fixed https://github.com/xdan/jodit/issues/316
Fixed bug when Jodit was initialized inside iframe.

```js
const iframe = document.createElement('iframe');
document.body.appendChild(iframe);

const win = iframe.contentWindow;
const doc = win.document;
doc.open();
doc.write(
	'<html><body><textarea id="editor"></textarea><' +
		'script src="./build/jodit.js"><' +
		'/script></body></html>'
);
doc.close();

Jodit.make('#editor', {
	ownerWindow: win,
	ownerDocument: doc
});
```

Fixed bug with ProgressBar - it simply does not work(

### Feature

Source plugin was separated on several classes. Now you can choose SourceEditor or make
yourself (https://github.com/xdan/jodit/issues/242)

> Before

```js
Jodit.make('#editor', {
	useAceEditor: true
});
```

> Now

```js
Jodit.make('#editor', {
	sourceEditor: 'area' || 'ace' // || 'mirror' in PRO
});
```

In PRO version you can choose mirrror&

- Added Async module for control asynchronous operations

```javascript
const editor = new Jodit('#editor');
setTimeout(() => {
	editor.s.insertHTML('Hello!');
}, 1000);

editor.async.setTimeout(() => {
	editor.s.insertHTML('World!');
}, 1000);

editor.destruct();
```

After destruct the first timeout will throw the error, but second will be cleared.

Added two methods setPanel and addPlace

```html
<textarea id="editor"></textarea>
<textarea id="editor2"></textarea>
<textarea id="editor3"></textarea>
<div id="toolbar"></div>
```

```js
const editor = new Jodit('#editor');
editor.setPanel('#toolbar');
//add id instance to editor
editor.addPlace('#editor2');
editor.addPlace('#editor3');
```

### Events

Added `afterRemoveNode` event

```js
const editor = new Jodit('#editor');
editor.events.on('afterRemoveNode', node => {
	if (node.nodeName === 'IMG') {
		fetch('delete.php', { image: node.src });
	}
});
```

## 3.3.8

### Plugin system was changed

> Before

```javascript
Jodit.plugins.insertText = function (editor) {
	editor.events.on('someEvent', function (text) {
		editor.s.insertHTMl('Hello ' + text);
	});
};
```

> Now

```javascript
Jodit.plugins.add('insertText', function (editor) {
	editor.events.on('someEvent', function (text) {
		editor.s.insertHTMl('Hello ' + text);
	});
});
console.log(Jodit.plugins.get('insertText'));
Jodit.plugins.remove('insertText');
```

### `extraPlugins` options

Inside plugin, you can use several fields:

```js
// emoji.js

class Emoji {
	hasStyle = true; //
	requires = ['autocomplete'];

	init(editor) {
		// this code will be execute only after autocomplete.init
	}
}

Jodit.plugins.add('emoji', Emoji);
```

And inside you init code

```javascript
Jodit.make('#editor', {
	basePath: 'https://sitename.com/somepath/',
	extraPlugins: ['emoji']
});
```

It will try to download

```
https://sitename.com/somepath/plugins/emoji/emoji.js
```

`hasStyle = true;` means try download and include in page style file:

```
https://sitename.com/somepath/plugins/emoji/emoji.css
```

In `plugins/example` folder you can find an example.

extraPlugins option allows appending in editor extra plugins from npm, bower etc.

### Build System

In Build system was added gulp subsystem to build extra plugins. You can make extra plugins like `plugins/example` and
after build, this plugin will not be inside `jodit.min.js` file. It will be in separate folder (
eg `build/plugins/emoji/`).

Also in root you can find `make.js` file for install your plugin in build system.

---

### 2.5.61

Added `zIndex` option

```javascript
var editor = new Jodir('.editor', {
	zIndex: 10000
});
```

### 2.5.60

- Fix table editor in iframe mode
- Fix styles

### 2.5.57

- Added `useIframeResizer` option for resize IFRAME tag
  ![Iframe resizer](https://xdsoft.net/jodit/stuf/iframe-resizer.jpg)
- Added `offsetTopForAssix` option. For example, in Joomla, the top menu bar closes Jodit toolbar when scrolling.
  Therefore, it is necessary to move the toolbar Jodit by this amount

```javascript
const editor = Jodit.make('#editor', {
	offsetTopForAssix: 74
});
```

Without affix offset
![Without affix](https://xdsoft.net/jodit/stuf/joomla-exampla-affix-bad.jpg)
With affix offset
![Withou affix](https://xdsoft.net/jodit/stuf/joomla-exampla-affix-good.jpg)

### 2.5.55

Added `Embed video` button. Added `vimeo` or `youtube` video embeded code.

### 2.5.54

When you insert text into the editor from another site, all the images are from a remote site. Before Jodit, it was
quite uncomfortable: first I had to download the image from a remote resource, and then upload it to your site, then
replace the image in the editor. In 2.5.54 it can be done in 3 clicks

![Upload remote image](https://xdsoft.net/jodit/stuf/upload-remote-image.jpg)

> `Note`. Need update [PHP Connector](https://github.com/xdan/jodit-connectors)

### 2.5.53

Added [Jodit.focus](https://xdsoft.net/jodit/docs/modules/jodit.html#.focus) method

```javascript
const editor = Jodit.make('.redactor');
editor.focus();
```

### 2.5.52

Added `OK` button in Alert dialog

#### More About dialogs

#### Alert

```javascript
Jodit.Alert('File was uploaded');
Jodit.Alert('File was uploaded', 'Message');
Jodit.Alert('File was uploaded', function () {
	$('form').hide();
});
Jodit.Alert("File wasn't uploaded", 'Error', function () {
	$('form').hide();
});
```

#### Promt

![Promt dialog](https://xdsoft.net/jodit/stuf/promt.jpg)

```javascript
Jodit.Promt('Enter your name', function (name) {
	if (name.length < 3) {
		Jodit.Alert('The name must be at least 3 letters');
		return false;
	}
	// do something
});
Jodit.Promt('Enter your name', 'Promt Dialog', function (name) {
	if (name.length < 3) {
		Jodit.Alert('The name must be at least 3 letters');
		return false;
	}
	// do something
});
```

#### Confirm

![Confirm dialog](https://xdsoft.net/jodit/stuf/confirm.jpg)

```javascript
Jodit.Confirm('Are you sure?', function (yes) {
	if (yes) {
		// do something
	}
});
```

### 2.5.49

First step for Mobile-friendly [sizeLG,sizeMD,sizeSM](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#sizeLG) and
sets of buttons for different sizes editors.

> `Note`. this is not the width of the device, the width of the editor

- buttons The list of buttons that appear in the editor's toolbar on large places (≥ options.sizeLG).
- buttonsMD The list of buttons that appear in the editor's toolbar on medium places (≥ options.sizeMD).
- buttonsSM The list of buttons that appear in the editor's toolbar on small places (≥ options.sizeSM).
- buttonsXS The list of buttons that appear in the editor's toolbar on tiny places (< options.sizeSM).

```javascript
const editor = Jodit.make('#some-editor', {
	sizeLG: 900,
	sizeMD: 700,
	sizeSM: 400,

	buttons: [
		'source',
		'|',
		'bold',
		'italic',
		'|',
		'ul',
		'ol',
		'|',
		'font',
		'fontsize',
		'brush',
		'paragraph',
		'|',
		'image',
		'table',
		'link',
		'|',
		'left',
		'center',
		'right',
		'justify',
		'|',
		'undo',
		'redo',
		'|',
		'hr',
		'eraser',
		'fullsize',
		'about'
	],
	buttonsMD: [
		'source',
		'|',
		'bold',
		'italic',
		'|',
		'ul',
		'ol',
		'|',
		'font',
		'fontsize',
		'brush',
		'paragraph',
		'|',
		'image',
		'table',
		'link',
		'|',
		'left',
		'center',
		'right',
		'justify',
		'|',
		'undo',
		'redo',
		'|',
		'hr',
		'eraser',
		'fullsize'
	],
	buttonsSM: [
		'bold',
		'italic',
		'|',
		'ul',
		'ol',
		'|',
		'fontsize',
		'brush',
		'paragraph',
		'|',
		'image',
		'table',
		'link',
		'|',
		'left',
		'center',
		'right',
		'|',
		'undo',
		'redo',
		'|',
		'eraser',
		'fullsize'
	],
	buttonsXS: [
		'bold',
		'image',
		'|',
		'brush',
		'paragraph',
		'|',
		'left',
		'center',
		'right',
		'|',
		'undo',
		'redo',
		'|',
		'eraser'
	]
});
```

### 2.5.46

- More comfortable colorpicker

![More comfortable colorpicker](https://xdsoft.net/jodit/stuf/colorpicker.jpg)

- Added [Helper.normalizeColor](https://xdsoft.net/jodit/docs/modules/helpers_normalize.html#normalizecolor)
- Fixed [Helper.colorToHex](https://xdsoft.net/jodit/docs/modules/helpers_color.html#colortohex) now for transparent color it
  will return NaN

### 2.5.45

- Fixed bug in Image Resizer when border was less than Image
- Rename Selection.setCursorTo to Selection.moveCursorTo
- Fixed style for Dialog resizer

### 2.5.42

Fix a few bugs in [JJE](https://xdsoft.net/jodit/#extesions)

### 2.5.40

- In [Helper](https://xdsoft.net/jodit/docs/modules/helpers.html) module added [isHTML] method. Used plugin `insertHTML`
- Added simple plugin `insertHTML` and him option `askBeforePasteHTML` - Ask before paste HTML in WYSIWYG mode. Try
  insert in WYSIWYG mode some HTML source

```javascript
(function ($) {
	'use strict';
	Jodit.defaultOptions = $.extend(true, Jodit.defaultOptions, {
		/**
		 * @property {boolean} askBeforePasteHTML=true Ask before paste HTML in WYSIWYG mode
		 */
		askBeforePasteHTML: true
	});

	/**
	 * Ask before paste HTML source
	 */
	Jodit.plugins.insertHTML = function (parent) {
		if (parent.options.askBeforePasteHTML) {
			parent.events.on('beforePaste', function (event) {
				if (
					event &&
					event.clipboardData &&
					event.clipboardData.getData &&
					event.clipboardData.types[0] === 'text/plain'
				) {
					var html = event.clipboardData.getData('text/plain');
					if (parent.helper.isHTML(html)) {
						Jodit.Confirm(
							'Your code is similar to HTML. Paste as HTML?',
							'Paste as HTML',
							function (agree) {
								if (agree) {
									parent.s.insertHTML(html);
								} else {
									parent.s.insertHTML(
										parent.helper.htmlspecialchars(html)
									);
								}
								parent.syncCode(true);
							}
						);
						return false;
					}
				}
			});
		}
	};
})(Jodit.modules.Dom);
```

### 2.5.39

Fix [#issue 11](https://github.com/xdan/jodit/issues/11) in `file:` mode CDN CodeMirror not working

### 2.5.38

- Added `Filter` in FileBrowser
- Added `SortBy` in FileBrowser

### 2.5.37

- Fixed bug in [`Beautifier`](https://xdsoft.net/jodit/docs/classes/config.Config.html#beautifyhtmlcdnurlsjs) plugin. When in `source` mode, start
  comment enter `<!--` Browser stops responding.
- Added `tiles` and `list` switcher in filebrowser

### 2.5.36

- In PHP FileBrowser connector added MaxFileSize option
- Fixed popap error in filebrowser

### 2.5.30

Fix Splitmode autohaight
![Autoheight in Split mode Jodit](https://xdsoft.net/jodit/stuf/split-mode.jpg)
Fix syncronize code in TableProcessor module

### 2.5.28

Fix bug in Dialog.Confirm

```javascript
Jodit.Confirm('Are you sure?', 'Confirm', function (success) {
	if (success) {
		alert('Agree');
	}
});
```

### 2.5.27

- Fixed IE11's
  bug [https://xdsoft.net/jodit/docs/classes/jodit.Jodit.html#comment-2866837441](https://xdsoft.net/jodit/docs/classes/jodit.Jodit.html#comment-2866837441)
- Added [textIcons](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#texticons) options - Use text instead of
  icons. In IE9 it is default - true [Example](https://xdsoft.net/jodit/#example-text-icons)

```javascript
const editor = Jodit.make('#example2_0', {
	textIcons: true,
	removeButtons: [
		'hr',
		'ol',
		'about',
		'italic',
		'format',
		'fullsize',
		'justify'
	]
});
```

![Text icons](https://xdsoft.net/jodit/stuf/texticons.jpg)
![Text icons in filebrowser](https://xdsoft.net/jodit/stuf/texticons-filebrowser.jpg)

### 2.5.26

Dom Module is now compatible with jQuery objects

```javascript
var a = jQuery('<a href="#link">Link</a>');
jodit.modules.Dom('.selector').append(a);
jodit.modules.Dom(jQuery('#someid')).val();
jodit.modules.Dom('#someid').val();
```

But you must remember that Jodit.modules.Dom! = JQuery

### 2.5.23

- Added `expand button` In filebrowser
- Added [fullsize](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#dialog)
  and [fullsizeButton](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#dialog) options

### 2.5.20

- Fix [Dom.prev](https://xdsoft.net/jodit/docs/modules/dom.html#prev) method
- Added navigation and select in preview
  ![Navigation and select buttons](https://xdsoft.net/jodit/stuf/preview_navigation.jpg)
- Added [showSelectButtonInPreview](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#filebrowser)
  and [showPreviewNavigation](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#filebrowser)

### 2.5.19

Added [cleanHTML.allowTags](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#cleanhtml) option.

```javascript
var editor = Jodit.make('#editor', {
	allowTags: 'p,a[href],table,tr,td, img[src=1.png]' // allow only <p>,<a>,<table>,<tr>,<td>,<img> tags and for <a> allow only `href` attribute and <img> allow only `src` atrribute == '1.png'
});
editor.val(
	'Sorry! <strong>Goodby</strong> <span>mr.</span> <a style="color:red" href="http://xsoft.net">Freeman</a>'
);
console.log(editor.val()); //Sorry! <a href="http://xsoft.net">Freeman</a>
```

Or you can use PlainObject. This code equivalent to the top

```javascript
var editor = Jodit.make('#editor', {
	allowTags: {
		p: true,
		a: {
			href: true
		},
		table: true,
		tr: true,
		td: true,
		img: {
			src: '1.png'
		}
	}
});
```

### 2.5.18

Fixed bug in Image plugin

### 2.5.17

Fixed bug in JJE

### 2.5.16

- Fixed a few styles

### 2.5.15

- Fixed `package.json`

### 2.5.13

- Added in FileBrowser [sort](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#filebrowser) options
- Jodit.Promt and Jodit.Alert by default set focus to OK button

```javascript
Jodit.Promt('Enter your name', function (name) {
	if (!name.length) {
		Jodit.Alert('You need enter 3 chars');
		return false;
	}
	//... some logic
});
```

- Fix `$config` bug in [JJE](https://xdsoft.net/jodit/release/joomla.zip)
- Added a few options in JJE plugin

### 2.5.12

Added edit button in Image Properties Dialog
![Edit button](https://xdsoft.net/jodit/stuf/editbutton.jpg)

### 2.5.11

- Added file info in filebrowser
  ![Filebrowser file info](https://xdsoft.net/jodit/stuf/filebrowsernames.jpg)
- Added [showFileName,showFileSize,showFileChangeTime](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#filebrowser)

### 2.5.1

- Dom module was rewritten and was fixed afew bugs
- In [OEM and Pro](https://xdsoft.net/jodit/#download)
  added [Image Editor module](https://xdsoft.net/jodit/docs/modules/modules_image_editor.html) resize and crop image. You can
  try [here](https://xdsoft.net/jodit/)
  ![Crop Image](https://xdsoft.net/jodit/stuf/crop.jpg)
  ![Resize Image](https://xdsoft.net/jodit/stuf/resize.jpg)

### 2.4.22

- Added contextmenu module.
- Added context menu in FileBrowser
- Added preview in FilwBrowser

### 2.4.21

- Fixed TableProcessor's bugs. In a situation did not appear resizer cells and the resizer throughout the table.

### 2.4.20

- Fixed z-index Popap
- Fixed behavior of selection table cells

### 2.4.17

Fixed copy-paste html behavior

### 2.4.16

Fixed bug on after type `Enter`

### 2.4.15

Fixed bug with insert `OL` tag and Fixed Dom module work with Text node

### 2.4.12

Added [toolbarButtonSize](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#toolbarbuttonsize) Size of icons in the
toolbar (can be "small", "middle", "large")

```javascript
const editor = Jodit.make('#editor', {
	toolbarButtonSize: 'small'
});
```

### 2.4.10

- Added node.create method

```javascript
const editor = Jodit.make('.jodit'),
	node = editor.node.create('text', 'Hellow world');
editor.s.insertNode(node);
```

- Added [link](https://xdsoft.net/jodit/docs/modules/plugins_link.html) plugin. And its options
    - [processPastedLink](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#link) Wrap inserted link
      in `<a href="link">link</a>`
    - [openLinkDialogAfterPost](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#link) Open Link dialog after post
    - [removeLinkAfterFormat](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#link) When the button is pressed to
      clean format, if it was done on the link is removed like command `unlink`
- Replace format icon

### 2.4.8

Fixed Base icons [issue](https://gist.github.com/leonderijke/c5cf7c5b2e424c0061d2)

### 2.4.6

Fast Fixed in JJE Fixed a lot of bugs in Jodit

### 2.4.1

- Fixed a lot of bugs in Dom module
- Fixed a lot of bugs in TableProcessor module
- Replace PNG icon on SVG sprite
- Added new module Icons
- Added theme `Dark`
- Fixed bug Popap's module
- Divide one less file by modules

### 2.3.59

- Added Cookie module
- Added [saveModeInCookie](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#savemodeincookie) if it is true that
  the current mode is saved in a cookie , and is restored after a reload of the page
- In Joomla Jodit Editor(JJE) added corresponding option
  saveModeInCookie [Download Jodit Joomla editor](https://xdsoft.net/jodit/release/joomla.zip)

### 2.3.57

- Fixed issue with `input[type=checkbox]` and [Dom.attr](https://xdsoft.net/jodit/docs/modules/dom.html#attr) method
- Release Joomla Jodit Editor (JJE) [Download JJE](https://xdsoft.net/jodit/release/joomla.zip)

### 2.3.53

- Added option [cleanHTML.cleanOnPaste](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#cleanhtml) The
  plugin [cleanHTML](https://xdsoft.net/jodit/docs/modules/plugins_clean_html.html) automatically cleans up content from Microsoft
  Word and other HTML sources to ensure clean, compliant content that matches the look and feel of the site.
- Added [beforePaste](https://xdsoft.net/jodit/docs/classes/jodit.Jodit.html#~event:beforePaste),[processPaste](https://xdsoft.net/jodit/docs/classes/jodit.Jodit.html#~event:processPaste),[afterPaste](https://xdsoft.net/jodit/docs/classes/jodit.Jodit.html#~event:afterPaste)
  events

### 2.3.49

Added [iframeBaseUrl](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#iframebaseurl) option - Base URL where the
root directory for [iframe](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#iframe) mode

### 2.3.48

Added [spellcheck](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#spellcheck) option specifies whether the editor
is to have its spelling and grammar checked or not

### 2.3.47

Added [removeEmptyBlocks](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#removeemptyblocks) option - Remove empty
blocks

```javascript
const editor = Jodit.make('#editor', {
	removeEmptyBlocks: false
});
editor.val(' '); // add space in editor
console.log(editor.val()); //<p>&nbsp;</p>

editor.options.removeEmptyBlocks = true;
editor.val(' ');
console.log(editor.val()); //''
```

### 2.3.46

- Fixed critical bug in Safari (window.performance)
- Fixed bug when editor can get selection from another place

### 2.3.44

Added [direction](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#direction) option. The writing direction of the
language which is used to create editor content. Allowed values are:

- '' (an empty string) – Indicates that content direction will be the same as either the editor UI direction or the page
  element direction.
- 'ltr' – Indicates a Left-To-Right text direction (like in English).
- 'rtl' – Indicates a Right-To-Left text direction (like in Arabic).

### 2.3.43

Fixed styles bugs

### 2.3.41

When [filebrowser.showFoldersPanel](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#filebrowser) === false show 4
colums in filelist

### 2.3.40

- Added [filebrowser.moveFolder](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#filebrowser) option. Allow/deny
  move folder
- Added [filebrowser.moveFile](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#filebrowser) option. Allow/deny
  move file
- Added [filebrowser.showFoldersPanel](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#filebrowser) option.
  Hide/show folders panel in filebrowser

### 2.3.39

Fixed [Filebrowser](https://xdsoft.net/jodit/docs/modules/modules_file_browser.html) uploader's options bug. Previously , you had to
either use a general [Uploader](https://xdsoft.net/jodit/docs/modules/modules_uploader.html) module settings , or override them
completely

```javascript
const editor = Jodit.make('.redactor', {
	filebrowser: {
		uploader: null
	},
	uploader: {
		url: 'uploader.php',
		format: 'json'
	}
});

// or
const editor = Jodit.make('.redactor', {
	filebrowser: {
		uploader: {
			url: 'uploader.php',
			format: 'json',
			filesVariableName: 'fils'
			//... all options from [uploader](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#uploader)
		}
	}
});
```

Now you can just override some of your settings

```javascript
const editor = Jodit.make('.redactor', {
	filebrowser: {
		uploader: {
			url: 'uploader2.php'
		}
	},
	uploader: {
		url: 'uploader.php'
	}
});
```

### 2.3.38

- Fixed i18n bug
- [useSplitMode](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#usesplitmode) set default false
- Fixed toolbar width after fullsize mode
- Fixed [#issue5](https://github.com/xdan/jodit/issues/5)

### 2.3.37

Fast fix

### 2.3.36

- Added plugin `Fullsize`. Now you can change fullsize mode

```javascript
const editor = Jodit.make();
editor.events.fire('toggleFullsize');
editor.events.fire('toggleFullsize', [true]); // fullsize
editor.events.fire('toggleFullsize', [false]); // usual mode
```

- Added [globalFullsize](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#globalFullsize) (default `true`) if true,
  after `fullsize` - all parents element get `jodit_fullsize_box` class (z-index: 100000 !important;)
- Fixed focus bug

### 2.3.35

- Fixed placeholder style
- Fixed [Dom.css](https://xdsoft.net/jodit/docs/modules/dom.html#~css) then

```html
<div class="idclass" style="margin-top:20px;"></div>
```

```javascript
Jodit.modules.Dom('.idclass').css('margin-top'); //has returned string `20px`
Jodit.modules.Dom('.idclass').css('margin-top'); //now it returns int `20`
```

### 2.3.33

- Fixed placeholder style. Placeholder placed in a separate
  module [Placeholder](https://xdsoft.net/jodit/docs/modules/plugins_placeholder.html#root)
- Added [showPlaceholder](https://xdsoft.net/jodit/docs/modules/plugins_placeholder.html#root#showplaceholder) option
- Added [useInputsPlaceholder](https://xdsoft.net/jodit/docs/modules/plugins_placeholder.html#root#useinputsplaceholder) option
- Added [placeholder](https://xdsoft.net/jodit/docs/modules/plugins_placeholder.html#root#placeholder) option

### 2.3.32

Added [uploader.data](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#uploader) option. Data to be sent to the
server like POST parameters

### 2.3.31

Added [editorCssClass](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#editorcssclass) option - Class name that
can be appended to the editor Fixed internacionalization

### 2.3.30

Added [triggerChangeEvent](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#triggerchangeevent) option Fixed
uploader's options - When the uploader is not configured, the editor still displays images upload button

### 2.3.29

Add [Dom.defaultAjaxOptions.async](https://xdsoft.net/jodit/docs/modules/dom.html#.__.defaultAjaxOptions) By default, all
requests are sent asynchronously (i.e. this is set to true by default). If you need synchronous requests, set this
option to false

### 2.3.28

Added `headers` option in [[FileBrowser]] and [[Uploader]]. But primarily in [[Dom]]

```javascript
var token = document
		.querySelector('meta[name="csrf-token"]')
		.getAttribute('content'),
	editor = new Jodit('#redactor', {
		uploader: {
			url: '../connector/index.php?action=upload',
			headers: {
				'X-CSRF-Token': token
			}
		},
		filebrowser: {
			ajax: {
				url: '../connector/index.php',
				headers: {
					'X-CSRF-Token': token
				}
			}
		}
	});
// or replace global options
Jodit.modules.Dom.defaultAjaxOptions.headers = {
	headers: {
		'X-CSRF-Token': token
	}
};
```

```javascript
Jodit.modules.Dom.ajax({
	url: 'data.json',
	headers: {
		'Accept-Language': 'en-US,en;q=0.8,ru;q=0.6,de;q=0.4,ja;q=0.2'
	},
	success: function (resp) {
		console.log(resp);
	}
});
```

### 2.3.27

Fixed [#issues1](https://github.com/xdan/jodit/issues/1)

### 2.3.24

Fixed dialog's module when was opened Promt window, after Enter submit the form and the page reloaded. Fixed connector's
bugs Update [Jodit.i18n](https://xdsoft.net/jodit/docs/classes/jodit.Jodit.html#.i18n) method. Now it can be used staticly

```javascript
const editor = Jodit.make('#redactor', {
	langusage: 'ru'
});
console.log(editor.i18n('Cancel')); //Отмена;

Jodit.defaultOptions.language = 'ru';
console.log(Jodit.prototype.i18n('Cancel')); //Отмена

Jodit.lang.cs = {
	Cancel: 'Zrušit'
};
Jodit.defaultOptions.language = 'cs';
console.log(Jodit.prototype.i18n('Cancel')); //Zrušit

Jodit.lang.cs = {
	'Hello world': 'Hello 1$ Good 2$'
};
Jodit.defaultOptions.language = 'cs';
console.log(Jodit.prototype.i18n('Hello world', 'mr.Perkins', 'day')); //Hello mr.Perkins Good day
```

Fixed [Jodit.destroy](https://xdsoft.net/jodit/docs/classes/jodit.Jodit.html#.destroy) method

```javascript
const editor = Jodit.make('.jodit');
editor.destroy();
```

### 2.3.22

Fixed bug when Dialog module was used without Jodit context

```javascript
Jodit.Alert('Hello world!!!');
```

### 2.3.20

Fixed dialog's module zIndex manage. Fixed [Dom.css](https://xdsoft.net/jodit/docs/modules/dom.html#~css) method bug. That
example has not worked.

```javascript
Jodit.modules.Dom('.someelement').css('z-index', 1000);
```

### 2.3.19

Fixed bug in Uploader module when `http://sitename.net/jodit///files/fg.jpg` was
replaced `http:/sitename.net/jodit/files/fg.jpg`

### 2.3.18

Added `afterInsertImage` event - triggered after image was
inserted [selection.insertImage](https://xdsoft.net/jodit/docs/modules/selection.html#-insertImage__anchor). This method
can execute from [Filebrowser](https://xdsoft.net/jodit/docs/modules/modules_file_browser.html)
or [Uploader](https://xdsoft.net/jodit/docs/modules/modules_uploader.html)

```javascript
const editor = Jodit.make('#redactor');
editor.events.on('afterInsertImage', function (image) {
	image.className = 'bloghead4';
});
```

### 2.3.15

Fixed bug with inserting table

### 2.3.14

Work with table became faster

### 2.3.12

- Fixed filbrowser bug. When a new file is uploaded file list has not been updated
- Added [dialog.zIndex](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.dialog) option

### 2.3.11

Fixed toolbar width fot fullsize mode

### 2.3.10

- Fixed CodeMirror bug on download XML parser
- Fixed CodeMirror bug endless cycle
- Fixed overflow behavior in fullsize mode

### 2.3.8

Fixed connector problem and Fixed item's style in filebrowser

### 2.3.3

Switched on FontAwesome icons

### 2.3.0

Added copy-paste image file for FireFox

### 2.2.6

Fixed copy-paste for FireFox

### 2.2.5

Added copy-paste support by clipboard image. [Try](https://xdsoft.net/jodit) paste print screen.

### 2.2.4

Added the ability in the file browser to obtain data about the file not as a string and as an object with parameters
{file: 'name.jpg', thumb: '\_thumbs/name.jpg'}

### 2.2.3

Fixed conflict between textProcessor and Beatyfier plugins

### 2.2.2

Fixed BACKSPACE entering behavior. And Fixed ie10 support

### 2.2.0

Added [iframe](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.iframe)
, [iframeStyle](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.iframeStyle)
, [iframeIncludeJoditStyle](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.iframeIncludeJoditStyle)
, [iframeCSSLinks](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.iframeCSSLinks)
, [width](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.width)
, [height](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.height)
, [minHeight](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.minHeight).
`iframe` by default false. When this option is enabled, the editor's content will be placed in an iframe and isolated
from the rest of the page.
`width` and `height` you can set size fot editor

### 2.1.0

Added internationalization. Read more https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.language

### 2.0.9

Added Split mode. Added [useSplitMode](https://xdsoft.net/jodit/docs/classes/view.View.html#defaultoptions#.useSplitMode) options (
default true) Example [here](https://xdsoft.net/jodit/#splitmode)

### 2.0.8

Fixed dialog bug

### 2.0.4

Added CodeMirror plugin. Enable by default [[Config.codeMirror]]

### 2.0.0

We got rid of jQuery

### 1.2.1

Fixed bug in filebrowser

### 1.2.0

Fixed bug when [selection.insertHTML](https://xdsoft.net/jodit/docs/modules/selection.html#-inner-insertHTML__anchor)
doesn't work without focus

### 1.1.0

Fixed bug with uploader and filebrowser

### 1.0.6

If source `textarea` has `placeholder` attribute then Jodit use it how placeholder

### 1.0.4

Added About button

### 1.0.1

First release
