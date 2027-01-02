/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * Editor options. These can be configured upon the creation of the editor.
 * ```javascript
 * const editor = Jodit.make('#editor', {
 * 	 toolbar: true,
 * 	 buttons: ['bold', 'italic', 'underline']
 * 	 // other options
 * 	 // ...
 * });
 * ```
 * @packageDocumentation
 * @module config
 */

import * as consts from 'jodit/core/constants';
import {
	globalDocument,
	globalWindow,
	INSERT_AS_HTML
} from 'jodit/core/constants';

import type {
	Attributes,
	ButtonsOption,
	Controls,
	HAlignClasses,
	IAsyncStorageOptions,
	IControlType,
	IDictionary,
	IExtraPlugin,
	ImageHAlign,
	InsertMode,
	IUIButtonState,
	IViewOptions,
	NodeFunction,
	Nullable
} from './types';

let ConfigPrototype = {};

/**
 * Default Editor's Configuration.
 *
 * This class holds all default option values for the Jodit editor.
 * It uses a **private constructor** and a **lazy singleton** pattern — the single instance
 * is created on the first access to {@link Config.defaultOptions} (also available as `Jodit.defaultOptions`).
 *
 * ## How options are resolved
 *
 * When you create an editor with `Jodit.make('#editor', userOptions)`, the library
 * calls {@link ConfigProto}(userOptions, Config.defaultOptions). `ConfigProto` does
 * **not** deep-clone the defaults. Instead it creates a new object whose JavaScript
 * prototype is `Config.defaultOptions`:
 *
 * ```
 * userOptions  ──[[Prototype]]──►  Config.defaultOptions
 * ```
 *
 * Any key present in `userOptions` shadows the default;
 * any key **not** present falls through to `Config.defaultOptions` via the prototype chain.
 * Nested plain objects are recursively prototyped in the same way, so partial overrides
 * of nested options work automatically:
 *
 * ```js
 * // Only override `dialogWidth`; all other `image.*` defaults are still available
 * Jodit.make('#editor', {
 *   image: { dialogWidth: 500 }
 * });
 * ```
 *
 * ## How plugins extend the config
 *
 * Each plugin adds its own defaults by assigning to `Config.prototype` and augmenting
 * the TypeScript type with `declare module`:
 *
 * ```ts
 * // 1. Type augmentation (compile-time)
 * declare module 'jodit/config' {
 *   interface Config {
 *     toolbarSticky: boolean;
 *   }
 * }
 *
 * // 2. Runtime default
 * Config.prototype.toolbarSticky = true;
 * ```
 *
 * Because the constructor runs `Object.assign(this, ConfigPrototype)` (where
 * `ConfigPrototype` is captured as `Config.prototype` after the class definition),
 * all prototype-level values — including those added by plugins — are materialized
 * as own properties on the singleton. This means `Config.defaultOptions` always
 * contains every registered option as an own, enumerable property.
 *
 * ## Changing global defaults
 *
 * You can modify `Jodit.defaultOptions` **before** creating editors to change
 * defaults globally:
 *
 * ```js
 * Jodit.defaultOptions.language = 'de';
 * Jodit.defaultOptions.theme = 'dark';
 *
 * // Both editors inherit the new defaults
 * Jodit.make('#editor1');
 * Jodit.make('#editor2');
 * ```
 *
 * ## `Jodit.atom` — preventing deep merge
 *
 * By default, `ConfigProto` deep-merges nested plain objects and arrays.
 * Wrap a value with `Jodit.atom(value)` to make it **atomic** — it will completely
 * replace the default instead of being merged:
 *
 * ```js
 * Jodit.make('#editor', {
 *   controls: {
 *     fontsize: {
 *       // Replace the entire list rather than merging with the default one
 *       list: Jodit.atom([8, 9, 10])
 *     }
 *   }
 * });
 * ```
 *
 * `Jodit.atom` calls {@link markAsAtomic}, which sets a non-enumerable
 * `isAtom` flag on the object. `ConfigProto` checks this flag and skips
 * recursive merging when it is present. Note: top-level arrays (depth 0)
 * are always treated as atomic — they replace rather than merge.
 *
 * @see {@link ConfigProto} for the full merge algorithm
 * @see {@link markAsAtomic} / {@link isAtom} for the atom marker implementation
 */
class Config implements IViewOptions {
	private constructor() {
		Object.assign(this, ConfigPrototype);
	}

	/**
	 * When enabled, the editor caches the results of expensive computations (e.g. toolbar rebuilds)
	 * to improve performance. Disable for debugging or when options change frequently at runtime.
	 */
	cache: boolean = true;

	/**
	 * Timeout of all asynchronous methods
	 */
	defaultTimeout: number = 100;

	/**
	 * Prefix used for CSS class names and local-storage keys to avoid collisions
	 * when multiple editor instances or applications share the same page.
	 */
	namespace: string = '';

	/**
	 * Editor loads completely without plugins. Useful when debugging your own plugin.
	 */
	safeMode: boolean = false;

	/**
	 * Editor's width
	 *
	 * ```javascript
	 * Jodit.make('.editor', {
	 *    width: '100%',
	 * })
	 * ```
	 * ```javascript
	 * Jodit.make('.editor', {
	 *    width: 600, // equivalent for '600px'
	 * })
	 * ```
	 * ```javascript
	 * Jodit.make('.editor', {
	 *    width: 'auto', // autosize
	 * })
	 * ```
	 */
	width: number | string = 'auto';

	/**
	 * Editor's height
	 *
	 * ```javascript
	 * Jodit.make('.editor', {
	 *    height: '100%',
	 * })
	 * ```
	 * ```javascript
	 * Jodit.make('.editor', {
	 *    height: 600, // equivalent for '600px'
	 * })
	 * ```
	 * ```javascript
	 * Jodit.make('.editor', {
	 *    height: 'auto', // default - autosize
	 * })
	 * ```
	 */
	height: number | string = 'auto';

	/**
	 * List of plugins that will be initialized in safe mode.
	 *
	 * ```js
	 * Jodit.make('#editor', {
	 * 	safeMode: true,
	 * 	safePluginsList: ['about'],
	 * 	extraPlugins: ['yourPluginDev']
	 * });
	 * ```
	 */
	safePluginsList: string[] = [
		'about',
		'enter',
		'backspace',
		'size',
		'bold',
		'hotkeys'
	];

	commandToHotkeys!: IDictionary<string | string[]>;

	/**
	 * Reserved for the paid version of the editor
	 */
	license: string = '';

	/**
	 * The name of the preset that will be used to initialize the editor.
	 * The list of available presets can be found here Jodit.defaultOptions.presets
	 * ```javascript
	 * Jodit.make('.editor', {
	 * 	preset: 'inline'
	 * });
	 * ```
	 */
	preset: string = 'custom';

	/**
	 * Dictionary of named configuration presets. Each key is a preset name and the value
	 * is a partial options object that will be merged into the editor config when
	 * {@link Config.preset} matches the key.
	 *
	 * ```javascript
	 * // Use a built-in preset
	 * Jodit.make('#editor', {
	 *     preset: 'inline'
	 * });
	 * ```
	 *
	 * ```javascript
	 * // Define and use a custom preset
	 * Jodit.defaultOptions.presets.myCompact = {
	 *     toolbarButtonSize: 'small',
	 *     showCharsCounter: false,
	 *     showWordsCounter: false,
	 *     showXPathInStatusbar: false
	 * };
	 *
	 * Jodit.make('#editor', {
	 *     preset: 'myCompact'
	 * });
	 * ```
	 */
	presets: IDictionary = {
		inline: {
			inline: true,
			toolbar: false,
			toolbarInline: true,
			toolbarInlineForSelection: true,
			showXPathInStatusbar: false,
			showCharsCounter: false,
			showWordsCounter: false,
			showPlaceholder: false
		}
	};

	/**
	 * The Document object the editor operates within. Defaults to the current `document`.
	 * Override when the editor is created inside an iframe or a different browsing context.
	 */
	ownerDocument: Document = globalDocument;

	/**
	 * Allows you to specify the window in which the editor will be created. Default - window
	 * This is necessary if you are creating the editor inside an iframe but the code is running in the parent window
	 */
	ownerWindow: Window = globalWindow;

	/**
	 * Shadow root if Jodit was created in it
	 *
	 * ```html
	 * <div id="editor"></div>
	 * ```
	 *
	 * ```js
	 * const app = document.getElementById('editor');
	 * app.attachShadow({ mode: 'open' });
	 * const root = app.shadowRoot;
	 *
	 * root.innerHTML = `
	 * <link rel="stylesheet" href="./build/jodit.css"/>
	 * <h1>Jodit example in Shadow DOM</h1>
	 * <div id="edit"></div>
	 * `;
	 *
	 * const editor = Jodit.make(root.getElementById('edit'), {
	 * 	globalFullSize: false,
	 * 	shadowRoot: root
	 * });
	 * editor.value = '<p>start</p>';
	 * ```
	 */
	shadowRoot: Nullable<ShadowRoot> = null;

	/**
	 * CSP nonce applied to every `<style>`, `<script>` and `<link>` element
	 * Jodit injects at runtime (plugin styles, CDN scripts for ACE/beautify,
	 * downloaded stylesheets). Set it to the same nonce your server puts in the
	 * `Content-Security-Policy` header so a strict `style-src`/`script-src`
	 * policy does not block the editor.
	 *
	 * ```js
	 * Jodit.make('#editor', {
	 * 	nonce: 'r4nd0m'
	 * });
	 * ```
	 */
	nonce: string = '';

	/**
	 * Base CSS `z-index` for the editor UI (toolbar, popups, dialogs).
	 * Set to a higher value when other page elements overlap the editor.
	 * `0` means no explicit z-index is applied.
	 */
	zIndex: number = 0;

	/**
	 * Change the read-only state of the editor
	 */
	readonly: boolean = false;

	/**
	 * Change the disabled state of the editor
	 */
	disabled: boolean = false;

	/**
	 * In readOnly mode, some buttons can still be useful, for example, the button to view source code or print
	 */
	activeButtonsInReadOnly: string[] = [
		'source',
		'fullsize',
		'print',
		'about',
		'dots',
		'selectall'
	];

	/**
	 * When the editor is in read-only mode, some commands can still be executed:
	 * ```javascript
	 * const editor = Jodit.make('.editor', {
	 * 	 allowCommandsInReadOnly: ['selectall', 'preview', 'print']
	 * 	 readonly: true
	 * });
	 * editor.execCommand('selectall');// will be selected all content
	 * editor.execCommand('delete');// but content will not be deleted
	 * ```
	 */
	allowCommandsInReadOnly: string[] = ['selectall', 'preview', 'print'];

	/**
	 * Size of icons in the toolbar (can be "small", "middle", "large")
	 *
	 * ```javascript
	 * const editor = Jodit.make(".dark_editor", {
	 *      toolbarButtonSize: "small"
	 * });
	 * ```
	 */
	toolbarButtonSize: IUIButtonState['size'] = 'middle';

	/**
	 * Allow navigation in the toolbar of the editor by Tab key
	 */
	allowTabNavigation: boolean = false;

	/**
	 * When enabled, the editor renders without its own container chrome (toolbar, borders, statusbar).
	 * The editable area becomes the element itself. Typically combined with
	 * `toolbarInline: true` so a floating toolbar appears on selection.
	 */
	inline: boolean = false;

	/**
	 * Theme (can be "dark")
	 *
	 * ```javascript
	 * const editor = Jodit.make(".dark_editor", {
	 *      theme: "dark"
	 * });
	 * ```
	 */
	theme: string = 'default';

	/**
	 * if set true, then the current mode is saved in a cookie, and is restored after a reload of the page
	 */
	saveModeInStorage: boolean = false;

	/**
	 * Configure the provider that backs {@link IViewBased.asyncStorage}.
	 *
	 * By default the editor's `asyncStorage` uses persistent `IndexedDB` (with an
	 * in-memory fallback when it is unavailable). Set `defaultProvider` to override it:
	 * - `'local'` — persist in `localStorage`;
	 * - `'memory'` — keep everything in memory (nothing survives a reload);
	 * - a custom {@link IAsyncStorage} implementation — plug in your own backend.
	 *
	 * ```javascript
	 * Jodit.make('#editor', {
	 *    asyncStorage: { defaultProvider: 'local' }
	 * });
	 *
	 * // or a fully custom backend
	 * Jodit.make('#editor', {
	 *    asyncStorage: { defaultProvider: myAsyncStorage }
	 * });
	 * ```
	 */
	asyncStorage: IAsyncStorageOptions = {};

	/**
	 * Class name that can be appended to the editable area
	 *
	 * @see {@link Config.iframeCSSLinks}
	 * @see {@link Config.iframeStyle}
	 *
	 * ```javascript
	 * Jodit.make('#editor', {
	 *    editorClassName: 'some_my_class'
	 * });
	 * ```
	 * ```html
	 * <style>
	 * .some_my_class p{
	 *    line-height: 16px;
	 * }
	 * </style>
	 * ```
	 */
	editorClassName: false | string = false;

	/**
	 * Class name that can be appended to the main editor container
	 *
	 * ```javascript
	 * const jodit = Jodit.make('#editor', {
	 *    className: 'some_my_class'
	 * });
	 *
	 * console.log(jodit.container.classList.contains('some_my_class')); // true
	 * ```
	 * ```html
	 * <style>
	 * .some_my_class {
	 *    max-width: 600px;
	 *    margin: 0 auto;
	 * }
	 * </style>
	 * ```
	 */
	className: false | string = false;

	/**
	 * The internal styles of the editable area. They are intended to change
	 * not the appearance of the editor, but to change the appearance of the content.
	 *
	 * ```javascript
	 * Jodit.make('#editor', {
	 * 		style: {
	 * 		 font: '12px Arial',
	 * 		 color: '#0c0c0c'
	 * 		}
	 * });
	 * ```
	 */
	style: false | IDictionary = false;

	/**
	 * Inline CSS styles applied to the outer editor container element.
	 * Use this to style the editor wrapper (borders, background, etc.) without affecting content.
	 *
	 * ```javascript
	 * Jodit.make('#editor', {
	 * 		containerStyle: {
	 * 		 border: '1px solid #ccc',
	 * 		 background: '#f9f9f9'
	 * 		}
	 * });
	 * ```
	 */
	containerStyle: false | IDictionary = false;

	/**
	 * Dictionary of variable values in css, a complete list can be found here
	 * https://github.com/xdan/jodit/blob/main/src/styles/variables.less#L25
	 *
	 * ```js
	 * const editor = Jodit.make('#editor', {
	 *   styleValues: {
	 *		'color-text': 'red',
	 *		colorBorder: 'black',
	 *		'color-panel': 'blue'
	 *   }
	 * });
	 * ```
	 */
	styleValues: IDictionary = {};

	/**
	 * When enabled, the editor dispatches a native `change` event on the original
	 * `<textarea>` element whenever the content changes, so standard DOM listeners work.
	 *
	 * ```javascript
	 * const editor = Jodit.make('#editor');
	 * document.getElementById('editor').addEventListener('change', function () {
	 *      console.log(this.value);
	 * })
	 * ```
	 */
	triggerChangeEvent: boolean = true;

	/**
	 * The writing direction of the language which is used to create editor content. Allowed values are: ''
	 * (an empty string) – Indicates that content direction will be the same as either the editor UI direction or
	 * the page element direction. 'ltr' – Indicates a Left-To-Right text direction (like in English).
	 * 'rtl' – Indicates a Right-To-Left text direction (like in Arabic).
	 *
	 * ```javascript
	 * Jodit.make('.editor', {
	 *    direction: 'rtl'
	 * })
	 * ```
	 */
	direction: 'rtl' | 'ltr' | '' = '';

	/**
	 * Language by default. if `auto` language set by document.documentElement.lang ||
	 * (navigator.language && navigator.language.substr(0, 2)) ||
	 * (navigator.browserLanguage && navigator.browserLanguage.substr(0, 2)) || 'en'
	 *
	 * ```html
	 * <!-- include in you page lang file -->
	 * <script src="jodit/lang/de.js"></script>
	 * <script>
	 * var editor = Jodit.make('.editor', {
	 *    language: 'de'
	 * });
	 * </script>
	 * ```
	 */
	language: string = 'auto';

	/**
	 * if true all Lang.i18n(key) return `{key}`
	 *
	 * ```html
	 * <script>
	 * var editor = Jodit.make('.editor', {
	 *    debugLanguage: true
	 * });
	 *
	 * console.log(editor.i18n("Test")); // {Test}
	 * </script>
	 * ```
	 */
	debugLanguage: boolean = false;

	/**
	 * Collection of language pack data `{en: {'Type something': 'Type something', ...}}`
	 *
	 * ```javascript
	 * const editor = Jodit.make('#editor', {
	 *     language: 'ru',
	 *     i18n: {
	 *         ru: {
	 *            'Type something': 'Начните что-либо вводить'
	 *         }
	 *     }
	 * });
	 * console.log(editor.i18n('Type something')) //Начните что-либо вводить
	 * ```
	 */
	i18n: IDictionary<IDictionary<string>> | false = false;

	/**
	 * The tabindex global attribute is an integer indicating if the element can take
	 * input focus (is focusable), if it should participate to sequential keyboard navigation,
	 * and if so, at what position. It can take several values
	 */
	tabIndex: number = -1;

	/**
	 * Boolean, whether the toolbar should be shown.
	 * Alternatively, a valid css-selector-string to use an element as toolbar container.
	 */
	toolbar: boolean | string | HTMLElement = true;

	/**
	 * Boolean, whether the statusbar should be shown.
	 */
	statusbar: boolean = true;

	/**
	 * Show tooltip after mouse enter on the button
	 */
	showTooltip: boolean = true;

	/**
	 * Delay before show tooltip
	 */
	showTooltipDelay: number = 200;

	/**
	 * Instead of creating a custom tooltip, use the browser's native title tooltips
	 */
	useNativeTooltip: boolean = false;

	/**
	 * How pasted content is inserted into the editor by default.
	 * Possible values: `insert_as_html`, `insert_as_text`, `insert_only_text`, `insert_clear_html`.
	 */
	defaultActionOnPaste: InsertMode = INSERT_AS_HTML;

	// TODO
	// autosave: false, // false or url
	// autosaveCallback: false, // function
	// interval: 60, // seconds
	// TODO

	/**
	 * Element that will be created when you press Enter
	 */
	enter: 'p' | 'div' | 'br' = consts.PARAGRAPH;

	/**
	 * When this option is enabled, the editor's content will be placed in an iframe and isolated from the rest of the page.
	 *
	 * ```javascript
	 * Jodit.make('#editor', {
	 *    iframe: true,
	 *    iframeStyle: 'html{margin: 0px;}body{padding:10px;background:transparent;color:#000;position:relative;z-index:2;\
	 *    user-select:auto;margin:0px;overflow:hidden;}body:after{content:"";clear:both;display:block}';
	 * });
	 * ```
	 */
	iframe: boolean = false;

	/**
	 * Allow editing the entire HTML document(html, head)
	 * \> Works together with the iframe option.
	 *
	 * ```js
	 * const editor = Jodit.make('#editor', {
	 *   iframe: true,
	 *   editHTMLDocumentMode: true
	 * });
	 * editor.value = '<!DOCTYPE html><html lang="en" style="overflow-y:hidden">' +
	 * 	'<head><title>Jodit Editor</title></head>' +
	 * 	'<body spellcheck="false"><p>Some text</p><p> a </p></body>' +
	 * 	'</html>';
	 * ```
	 */
	editHTMLDocumentMode: boolean = false;

	/**
	 * Use when you need to insert new block element
	 * use enter option if not set
	 */
	enterBlock: 'p' | 'div' =
		this.enter !== 'br' ? this.enter : consts.PARAGRAPH;

	/**
	 * Jodit.MODE_WYSIWYG The HTML editor allows you to write like MSWord,
	 * Jodit.MODE_SOURCE syntax highlighting source editor
	 *
	 * ```javascript
	 * var editor = Jodit.make('#editor', {
	 *     defaultMode: Jodit.MODE_SPLIT
	 * });
	 * console.log(editor.getRealMode())
	 * ```
	 */
	defaultMode: number = consts.MODE_WYSIWYG;

	/**
	 * When enabled, the editor displays both the WYSIWYG view and the source-code view side by side.
	 */
	useSplitMode: boolean = false;

	/**
	 * The colors in HEX representation to select a color for the background and for the text in colorpicker.
	 * Each group is laid out in rows of `--jd-color-picker-columns` colors (10 by default).
	 *
	 * ```javascript
	 *  Jodit.make('#editor', {
	 *     colors: ['#ff0000', '#00ff00', '#0000ff']
	 * })
	 * ```
	 */
	colors: IDictionary<string[]> | string[] = {
		greyscale: [
			'#000000',
			'#434343',
			'#666666',
			'#999999',
			'#B7B7B7',
			'#CCCCCC',
			'#D9D9D9',
			'#EFEFEF',
			'#F3F3F3',
			'#FFFFFF'
		],
		palette: [
			'#980000',
			'#FF0000',
			'#FF9900',
			'#FFFF00',
			'#00F0F0',
			'#00FFFF',
			'#4A86E8',
			'#0000FF',
			'#9900FF',
			'#FF00FF'
		],
		full: [
			'#E6B8AF',
			'#F4CCCC',
			'#FCE5CD',
			'#FFF2CC',
			'#D9EAD3',
			'#D0E0E3',
			'#C9DAF8',
			'#CFE2F3',
			'#D9D2E9',
			'#EAD1DC',
			'#DD7E6B',
			'#EA9999',
			'#F9CB9C',
			'#FFE599',
			'#B6D7A8',
			'#A2C4C9',
			'#A4C2F4',
			'#9FC5E8',
			'#B4A7D6',
			'#D5A6BD',
			'#CC4125',
			'#E06666',
			'#F6B26B',
			'#FFD966',
			'#93C47D',
			'#76A5AF',
			'#6D9EEB',
			'#6FA8DC',
			'#8E7CC3',
			'#C27BA0',
			'#A61C00',
			'#CC0000',
			'#E69138',
			'#F1C232',
			'#6AA84F',
			'#45818E',
			'#3C78D8',
			'#3D85C6',
			'#674EA7',
			'#A64D79',
			'#85200C',
			'#990000',
			'#B45F06',
			'#BF9000',
			'#38761D',
			'#134F5C',
			'#1155CC',
			'#0B5394',
			'#351C75',
			'#733554',
			'#5B0F00',
			'#660000',
			'#783F04',
			'#7F6000',
			'#274E13',
			'#0C343D',
			'#1C4587',
			'#073763',
			'#20124D',
			'#4C1130'
		]
	};

	/**
	 * The default tab color picker
	 *
	 * ```javascript
	 * Jodit.make('#editor2', {
	 *     colorPickerDefaultTab: 'color'
	 * })
	 * ```
	 */
	colorPickerDefaultTab: 'background' | 'color' = 'background';

	/**
	 * Default width (in pixels) applied to images inserted into the editor
	 */
	imageDefaultWidth: number = 300;

	/**
	 * Alignment given to images inserted into the editor. `'normal'` leaves
	 * them unaligned
	 */
	imageDefaultAlign: ImageHAlign = 'normal';

	/**
	 * @deprecated Use `alignClasses.img`, which takes the same value. When
	 * `alignClasses.img` isn't set, the editor copies this into it.
	 */
	imageAlignClasses: Nullable<HAlignClasses> = null;

	/**
	 * Class names to align elements with, by tag name, instead of an inline
	 * `float` or `margin`: `img`, `video`, `audio` and `iframe` in the media
	 * popup, and `table` in the `table-properties` plugin's dialog. Aligning
	 * an element removes every class listed for its tag and adds the chosen
	 * alignment's, which can be several separated by spaces. An alignment can
	 * also list several such sets, to recognise each of them; aligning writes
	 * the first. A table gets inline styles for an alignment that has no
	 * classes. A media wrapper (see
	 * `mediaWrappers`), and Jodit's own `jodit` and `jodit-media` wrappers,
	 * are aligned with the classes for the media in them, and a captioned
	 * image's wrapper (see `imageCaption`) with those for `img`.
	 *
	 * ```javascript
	 * const media = {
	 *   left: 'media-left',
	 *   right: 'media-right',
	 *   center: 'media-center'
	 * };
	 *
	 * Jodit.make('#editor', {
	 *   alignClasses: {
	 *     img: {
	 *       left: 'align-left',
	 *       right: 'align-right',
	 *       center: ['align-center', 'centered']
	 *     },
	 *     video: media,
	 *     iframe: media
	 *   }
	 * });
	 * ```
	 */
	alignClasses: IDictionary<HAlignClasses> = {};

	/**
	 * Alignment given to the media the video popup inserts. `'normal'` leaves
	 * them unaligned
	 */
	mediaDefaultAlign: ImageHAlign = 'normal';

	/**
	 * Do not display these buttons that are on the list
	 *
	 * ```javascript
	 * Jodit.make('#editor2', {
	 *     removeButtons: ['hr', 'source']
	 * });
	 * ```
	 */
	removeButtons: string[] = [];

	/**
	 * Do not init these plugins
	 *
	 * ```typescript
	 * var editor = Jodit.make('.editor', {
	 *    disablePlugins: 'table,iframe'
	 * });
	 * //or
	 * var editor = Jodit.make('.editor', {
	 *    disablePlugins: ['table', 'iframe']
	 * });
	 * ```
	 */
	disablePlugins: string[] | string = [];

	/**
	 * Init and download extra plugins that are **not** already bundled/registered.
	 *
	 * For every name in this list that is not found in the plugin registry, Jodit
	 * loads it **at runtime over the network** from:
	 *
	 * ```text
	 * <basePath>plugins/<name>/<name>(.min).js
	 * ```
	 *
	 * (see {@link Config.basePath} and {@link Config.minified}). If the plugin is
	 * already registered — e.g. you imported it statically, or you use a bundle
	 * that ships it (such as the `jodit-pro` / `jodit-pro-react` "all plugins"
	 * build) — it is **skipped** and no request is made; in that case you don't
	 * need `extraPlugins` at all, just add the plugin's button.
	 *
	 * ```typescript
	 * // Dynamic loading: fetches <basePath>plugins/emoji/emoji.js
	 * const editor = Jodit.make('.editor', {
	 *    extraPlugins: ['emoji']
	 * });
	 * ```
	 *
	 * You can also pass an explicit URL to bypass the `basePath` convention:
	 *
	 * ```typescript
	 * const editor = Jodit.make('.editor', {
	 *    extraPlugins: [{ name: 'emoji', url: 'https://cdn.example.com/emoji.js' }]
	 * });
	 * ```
	 *
	 * Note: if you see a request to a malformed URL (e.g. `.../src/main.tsx?t=...plugins/emoji/emoji.js`),
	 * it means `basePath` was auto-detected incorrectly under your bundler — set
	 * {@link Config.basePath} explicitly. See the Plugin System docs for details.
	 */
	extraPlugins: Array<string | IExtraPlugin> = [];

	/**
	 * Base path used to build the URL for dynamically loaded {@link Config.extraPlugins}
	 * (and their styles): `<basePath>plugins/<name>/<name>(.min).js`.
	 *
	 * When not set, Jodit auto-detects it from `document.currentScript`, then the
	 * last `<script src>` on the page, then `location.href`. That detection works
	 * for classic `<script>` includes, but **fails under ESM bundlers / dev
	 * servers** (Vite, Webpack dev, etc.) where there is no script tag for the
	 * bundle — it falls back to the entry module URL (e.g. `main.tsx`) and produces
	 * a broken plugin URL.
	 *
	 * Fix: host the plugin files at a public location and point `basePath` there
	 * (note the trailing slash):
	 *
	 * ```typescript
	 * const editor = Jodit.make('.editor', {
	 *    basePath: 'https://your-site.com/jodit-assets/',
	 *    extraPlugins: ['emoji']
	 *    // → loads https://your-site.com/jodit-assets/plugins/emoji/emoji.js
	 * });
	 * ```
	 */
	basePath?: string;

	/**
	 * Additional buttons appended to the {@link Config.buttons} list
	 */
	extraButtons: Array<string | IControlType> = [];

	/**
	 * By default, you can only install an icon from the Jodit suite.
	 * You can add your icon to the set using the `Jodit.modules.Icon.set (name, svg Code)` method.
	 * But for a declarative declaration, you can use this option.
	 *
	 * ```js
	 * Jodit.modules.Icon.set('someIcon', '<svg><path.../></svg>');
	 * const editor = Jodit.make({
	 *   extraButtons: [{
	 *     name: 'someButton',
	 *     icon: 'someIcon'
	 *   }]
	 * });
	 * ```
	 *
	 * ```js
	 * const editor = Jodit.make({
	 *   extraIcons: {
	 *     someIcon: '<svg><path.../></svg>'
	 *   },
	 *   extraButtons: [{
	 *     name: 'someButton',
	 *     icon: 'someIcon'
	 *   }]
	 * });
	 * ```
	 *
	 * ```js
	 * const editor = Jodit.make({
	 *   extraButtons: [{
	 *     name: 'someButton',
	 *     icon: '<svg><path.../></svg>'
	 *   }]
	 * });
	 * ```
	 */
	extraIcons: IDictionary<string> = {};

	/**
	 * Default attributes for created inside editor elements
	 *
	 * ```js
	 * const editor2 = Jodit.make('#editor', {
	 * 	createAttributes: {
	 * 		div: {
	 * 			class: 'test'
	 * 		},
	 * 		ul: function (ul) {
	 * 			ul.classList.add('ui-test');
	 * 		}
	 * 	}
	 * });
	 *
	 * const div2 = editor2.createInside.div();
	 * expect(div2.className).equals('test');
	 *
	 * const ul = editor2.createInside.element('ul');
	 * expect(ul.className).equals('ui-test');
	 * ```
	 * Or JSX in React
	 *
	 * ```jsx
	 * import React, {useState, useRef} from 'react';
	 * import JoditEditor from "jodit-react";
	 *
	 * const config = {
	 * 	createAttributes: {
	 * 		div: {
	 * 			class: 'align-center'
	 * 		}
	 * 	}
	 * };
	 *
	 * <JoditEditor config={config}/>
	 * ```
	 */
	createAttributes: IDictionary<Attributes | NodeFunction> = {
		table: {
			style: 'border-collapse:collapse;width: 100%;'
		}
	};

	/**
	 * The width of the editor, accepted as the biggest. Used to the responsive version of the editor
	 */
	sizeLG: number = 900;

	/**
	 * The width of the editor, accepted as the medium. Used to the responsive version of the editor
	 */
	sizeMD: number = 700;

	/**
	 * The width of the editor, accepted as the small. Used to the responsive version of the editor
	 */
	sizeSM: number = 400;

	/**
	 * The list of buttons that appear in the editor's toolbar on large places (≥ options.sizeLG).
	 * Note - this is not the width of the device, the width of the editor
	 *
	 * ```javascript
	 * Jodit.make('#editor', {
	 *     buttons: ['bold', 'italic', 'source'],
	 *     buttonsMD: ['bold', 'italic'],
	 *     buttonsXS: ['bold', 'fullsize'],
	 * });
	 * ```
	 *
	 * ```javascript
	 * Jodit.make('#editor2', {
	 *     buttons: [{
	 *         name: 'empty',
	 *         icon: 'source',
	 *         exec: function (editor) {
	 *             const dialog = new Jodit.modules.Dialog({}),
	 *                 text = editor.c.element('textarea');
	 *
	 *             dialog.setHeader('Source code');
	 *             dialog.setContent(text);
	 *             dialog.setSize(400, 300);
	 *
	 *             Jodit.modules.Helpers.css(elm, {
	 *                 width: '100%',
	 *                 height: '100%'
	 *             })

	 *             dialog.open();
	 *         }
	 *     }]
	 * });
	 * ```
	 *
	 * ```javascript
	 * Jodit.make('#editor2', {
	 *     buttons: Jodit.defaultOptions.buttons.concat([{
	 *        name: 'listsss',
	 *        iconURL: 'stuf/dummy.png',
	 *        list: {
	 *            h1: 'insert Header 1',
	 *            h2: 'insert Header 2',
	 *            clear: 'Empty editor',
	 *        },
	 *        exec: ({originalEvent, control, btn}) => {
	 *             var key = control.args[0],
	 *                value = control.args[1];
	 *             if (key === 'clear') {
	 *                 this.val('');
	 *                 return;
	 *             }
	 *             this.s.insertNode(this.c.element(key, ''));
	 *             this.message.info('Was inserted ' + value);
	 *        },
	 *        template: function (key, value) {
	 *            return '<div>' + value + '</div>';
	 *        }
	 *  });
	 * ```
	 */
	buttons: ButtonsOption = [
		{
			group: 'font-style',
			buttons: []
		},
		{
			group: 'list',
			buttons: []
		},
		{
			group: 'font',
			buttons: []
		},
		'---',
		{
			group: 'script',
			buttons: []
		},
		{
			group: 'media',
			buttons: []
		},
		'\n',
		{
			group: 'state',
			buttons: []
		},
		{
			group: 'clipboard',
			buttons: []
		},
		{
			group: 'insert',
			buttons: []
		},
		{
			group: 'indent',
			buttons: []
		},
		{
			group: 'color',
			buttons: []
		},
		{
			group: 'form',
			buttons: []
		},
		'---',
		{
			group: 'history',
			buttons: []
		},
		{
			group: 'search',
			buttons: []
		},
		{
			group: 'source',
			buttons: []
		},
		{
			group: 'other',
			buttons: []
		},
		{
			group: 'info',
			buttons: []
		}
	];

	/**
	 * Map of toolbar button names to their control definitions (icon, tooltip, exec handler, etc.).
	 * Plugins extend this object with their own button definitions via `Config.prototype.controls`.
	 */
	controls!: Controls;

	/**
	 * Some events are called when the editor is initialized, for example, the `afterInit` event.
	 * So this code won't work:
	 * ```javascript
	 * const editor = Jodit.make('#editor');
	 * editor.events.on('afterInit', () => console.log('afterInit'));
	 * ```
	 * You need to do this:
	 * ```javascript
	 * Jodit.make('#editor', {
	 * 		events: {
	 * 	  	afterInit: () => console.log('afterInit')
	 * 		}
	 * });
	 * ```
	 * The option can use any Jodit events, for example:
	 * ```javascript
	 * const editor = Jodit.make('#editor', {
	 * 		events: {
	 * 			hello: (name) => console.log('Hello', name)
	 * 		}
	 * });
	 * editor.e.fire('hello', 'Mike');
	 * ```
	 */
	events: IDictionary<(...args: any[]) => any> = {};

	/**
	 * Buttons in toolbar without SVG - only texts
	 */
	textIcons: boolean = false;

	/**
	 * Element for dialog container
	 */
	popupRoot: Nullable<HTMLElement> = null;

	/**
	 * shows a INPUT[type=color] to open the browser color picker, on the right bottom of widget color picker
	 */
	showBrowserColorPicker: boolean = true;

	private static __defaultOptions: Config;

	static get defaultOptions(): Config {
		if (!Config.__defaultOptions) {
			Config.__defaultOptions = new Config();
		}

		return Config.__defaultOptions;
	}
}

ConfigPrototype = Config.prototype;

Config.prototype.controls = {};

export { Config };
