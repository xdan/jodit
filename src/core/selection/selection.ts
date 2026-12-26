/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:core/selection/README.md]]
 * @packageDocumentation
 * @module selection
 */

import type {
	HTMLTagNames,
	IDictionary,
	IJodit,
	ISelect,
	IStyleOptions,
	MarkerInfo,
	Nullable
} from 'jodit/types';
import * as consts from 'jodit/core/constants';
import {
	INSEPARABLE_TAGS,
	INVISIBLE_SPACE,
	IS_PROD
} from 'jodit/core/constants';
import { autobind } from 'jodit/core/decorators';
import { Dom } from 'jodit/core/dom/dom';
import {
	$$,
	attr,
	css,
	error,
	getScrollParent,
	scrollIntoViewIfNeeded,
	size,
	toArray
} from 'jodit/core/helpers';
import { isFunction, isMarker, isString } from 'jodit/core/helpers/checker';
import { getAlignClasses, hAlignElement } from 'jodit/core/helpers/utils/align';
import { assert } from 'jodit/core/helpers/utils/assert';
import { moveTheNodeAlongTheEdgeOutward } from 'jodit/core/selection/helpers/move-the-node-along-the-edge-outward';

import './interface';

import { CommitStyle } from './style/commit-style';
import {
	composedRanges,
	cursorInTheEdgeOfString,
	findCorrectCurrentNode
} from './helpers';

/**
 * A text node that is empty or holds only invisible caret placeholders.
 */
function isBlankTextNode(node: Node): boolean {
	return (
		Dom.isText(node) &&
		(node.nodeValue ?? '').replace(consts.INVISIBLE_SPACE_REG_EXP(), '')
			.length === 0
	);
}

/**
 * The DOM `Selection`. The class below is called `Selection` too, so the global
 * one cannot be named directly in this file.
 */
type DomSelection = NonNullable<ReturnType<Window['getSelection']>>;

export class Selection implements ISelect {
	constructor(readonly jodit: IJodit) {
		jodit.e.on('removeMarkers', () => {
			this.removeMarkers();
		});
	}

	/**
	 * Short alias for this.jodit
	 */
	private get j(): this['jodit'] {
		return this.jodit;
	}

	/**
	 * Throw Error exception if parameter is not Node
	 */
	private errorNode(node: unknown): void {
		if (!Dom.isNode(node)) {
			throw error('Parameter node must be instance of Node');
		}
	}

	/**
	 * Return current work place - for Jodit is Editor
	 */
	private get area(): HTMLElement {
		return this.j.editor;
	}

	/**
	 * Editor Window - it can be different for iframe mode
	 */
	private get win(): Window {
		return this.j.ew;
	}

	/**
	 * Current jodit editor doc
	 */
	private get doc(): Document {
		return this.j.ed;
	}

	/**
	 * Shadow root the edited content is in. In iframe mode only the iframe is
	 * inside it: the content and its selection belong to the iframe's document
	 */
	private get __shadowRoot(): Nullable<ShadowRoot> {
		return (!this.j.iframe && this.j.o.shadowRoot) || null;
	}

	/**
	 * Return current selection object
	 */
	get sel(): ISelect['sel'] {
		const shadowRoot = this.__shadowRoot;

		if (shadowRoot) {
			if (isFunction(shadowRoot.getSelection)) {
				return shadowRoot.getSelection();
			}

			const composed = this.__composedSelection(shadowRoot);

			if (composed) {
				return composed;
			}
		}

		return this.win.getSelection();
	}

	/**
	 * Selection of a shadow tree in a browser without `ShadowRoot.getSelection`.
	 *
	 * `ShadowRoot.getSelection()` is a non-standard method that WebKit never
	 * implemented, and `window.getSelection()` stops at the shadow boundary: for
	 * a caret inside the shadow tree it reports the host, or the document
	 * itself. Everything downstream then works on the wrong tree, which is why
	 * Backspace used to throw `HierarchyRequestError` and Enter did nothing when
	 * the editor lived in a shadow root in Safari.
	 *
	 * The standard replacement is `Selection.getComposedRanges()`, which does
	 * reach into a shadow tree it is given. It hands back `StaticRange`s, and
	 * the editor mutates ranges constantly, so they are turned into live ones.
	 *
	 * Reads are answered from those ranges; everything else, including the
	 * writes (`addRange`, `removeAllRanges`, `setBaseAndExtent`), goes to the
	 * real selection, which does accept nodes inside a shadow tree. Reading is
	 * the only side the browser blocks.
	 *
	 * @returns `null` when the browser offers neither API, so the caller falls
	 * back to the plain window selection.
	 */
	private __composedSelection(
		shadowRoot: ShadowRoot
	): Nullable<DomSelection> {
		const selection = this.win.getSelection();

		if (!selection) {
			return null;
		}

		// Firefox has no `ShadowRoot.getSelection` either, but its window
		// selection does see into a shadow tree. Where the plain selection
		// already points at the right node there is nothing to work around, and
		// taking it over would change behaviour that works today.
		const { anchorNode } = selection;

		if (anchorNode && Dom.isOrContains(shadowRoot, anchorNode)) {
			return null;
		}

		const ranges = composedRanges(selection, shadowRoot);

		if (!ranges) {
			return null;
		}

		const live = ranges.map(staticRange => {
			const range = this.createRange();
			range.setStart(staticRange.startContainer, staticRange.startOffset);
			range.setEnd(staticRange.endContainer, staticRange.endOffset);
			return range;
		});

		const first = live[0];

		const overrides: IDictionary<unknown> = {
			rangeCount: live.length,
			getRangeAt: (index: number): Range | undefined => live[index],
			isCollapsed: live.every(range => range.collapsed),
			// Without these the editor asks the window selection where the
			// caret is, is told "outside the editable area", and resets the
			// caret to the start of it — which is the focus loss that shows up
			// right after a successful Backspace.
			anchorNode: first ? first.startContainer : null,
			anchorOffset: first ? first.startOffset : 0,
			focusNode: first ? first.endContainer : null,
			focusOffset: first ? first.endOffset : 0,
			toString: (): string => live.map(range => range.toString()).join('')
		};

		return new Proxy(selection, {
			get(target: DomSelection, property: string | symbol): unknown {
				if (isString(property) && property in overrides) {
					return overrides[property];
				}

				const value = Reflect.get(target, property, target);

				return isFunction(value) ? value.bind(target) : value;
			}
		});
	}

	/**
	 * How many ranges the browser's own selection holds right now, as opposed
	 * to the composed view that [[sel]] may answer from.
	 */
	private __nativeRangeCount(): number {
		const shadowRoot = this.__shadowRoot;

		if (shadowRoot && isFunction(shadowRoot.getSelection)) {
			return shadowRoot.getSelection()?.rangeCount ?? 0;
		}

		return this.win.getSelection()?.rangeCount ?? 0;
	}

	/**
	 * Return first selected range or create new
	 */
	get range(): Range {
		const sel = this.sel;

		return sel && sel.rangeCount ? sel.getRangeAt(0) : this.createRange();
	}

	/**
	 * Checks if the selected text is currently inside the editor
	 */
	get isInsideArea(): boolean {
		const { sel } = this;
		if (!sel?.rangeCount) {
			return false;
		}
		for (let i = 0; i < sel.rangeCount; i += 1) {
			if (
				!Dom.isOrContains(
					this.area,
					sel.getRangeAt(i).commonAncestorContainer
				)
			) {
				return false;
			}
		}
		return true;
	}

	/**
	 * Return current selection object
	 * @param select - Immediately add in selection
	 */
	@autobind
	createRange(select: boolean = false): Range {
		const range = this.doc.createRange();

		if (select) {
			this.selectRange(range);
		}

		return range;
	}

	/**
	 * Remove all selected content
	 */
	remove(): void {
		const sel = this.sel,
			current = this.current();

		if (sel && current) {
			for (let i = 0; i < sel.rangeCount; i += 1) {
				const range = sel.getRangeAt(i);
				if (
					Dom.isOrContains(this.area, range.commonAncestorContainer)
				) {
					range.deleteContents();
					range.collapse(true);
				}
			}
		}
	}

	/**
	 * Clear all selection
	 */
	clear(): void {
		if (this.sel?.rangeCount) {
			this.sel?.removeAllRanges();
		}
	}

	/**
	 * Remove node element from editor
	 */
	removeNode(node: Node): void {
		if (!Dom.isOrContains(this.j.editor, node, true)) {
			throw error(
				"Selection.removeNode can remove only editor's children"
			);
		}

		Dom.safeRemove(node);
		this.j.e.fire('afterRemoveNode', node);
	}

	/**
	 * Insert the cursor to any point x, y
	 *
	 * @param x - Coordinate by horizontal
	 * @param y - Coordinate by vertical
	 * @returns false - Something went wrong
	 */
	insertCursorAtPoint(x: number, y: number): boolean {
		try {
			const range = this.createRange();
			const position = this.doc.caretPositionFromPoint?.(x, y);
			const caret = position
				? null
				: this.doc.caretRangeFromPoint?.(x, y);
			if (position) {
				range.setStart(position.offsetNode, position.offset);
			} else if (caret) {
				range.setStart(caret.startContainer, caret.startOffset);
			} else {
				return false;
			}
			if (!Dom.isOrContains(this.area, range.startContainer)) {
				return false;
			}
			range.collapse(true);
			this.removeMarkers();
			this.selectRange(range);
			return true;
		} catch {}
		return false;
	}

	/**
	 * Check if editor has selection markers
	 */
	get hasMarkers(): boolean {
		return Boolean(this.markers.length);
	}

	/**
	 * Check if editor has selection markers
	 */
	get markers(): HTMLElement[] {
		return $$('span[data-' + consts.MARKER_CLASS + ']', this.area);
	}

	/**
	 * Remove all markers
	 */
	removeMarkers(): void {
		Dom.safeRemove(...this.markers);
	}

	/**
	 * Create marker element
	 */
	marker(atStart = false, range?: Range): HTMLSpanElement {
		let newRange: Range | null = null;

		if (range) {
			newRange = range.cloneRange();
			newRange.collapse(atStart);
		}

		const marker = this.j.createInside.span();

		marker.id =
			consts.MARKER_CLASS +
			'_' +
			Number(new Date()) +
			'_' +
			String(Math.random()).slice(2);

		css(marker, {
			lineHeight: '0',
			display: 'none'
		});

		Dom.markTemporary(marker);
		attr(marker, 'data-' + consts.MARKER_CLASS, atStart ? 'start' : 'end');

		Dom.append(marker, this.j.createInside.text(consts.INVISIBLE_SPACE));

		if (newRange) {
			if (
				Dom.isOrContains(
					this.area,
					atStart ? newRange.startContainer : newRange.endContainer
				)
			) {
				const { startContainer: node, startOffset: offset } = newRange;

				// At either end of a text node the marker goes beside it. Splitting
				// the node there would leave the selection's boundary in an empty
				// text node, and WebKit neither repaints a selection that leaves one
				// nor moves a selection that follows one when it's removed.
				if (Dom.isText(node) && offset === 0) {
					Dom.before(node, marker);
				} else if (
					Dom.isText(node) &&
					offset === node.nodeValue?.length
				) {
					Dom.after(node, marker);
				} else {
					// Here need do unsafe inserting
					// Deny Dom.safeInsertNode(newRange, marker);
					// Apply style -> Test Style module -> Base apply -> For selection <p><strong>|test|</strong></p> apply style {"element":"em","style":{"fontStyle":"italic"}}
					newRange.insertNode(marker);
				}
			}
		}

		return marker;
	}

	/**
	 * Restores user selections using marker invisible elements in the DOM.
	 */
	restore(): void {
		const markers = this.markers;
		const byId = new Map(markers.map(marker => [marker.id, marker]));
		const ranges: Range[] = [];
		let backward = false;

		for (let i = 0; i < markers.length; i += 1) {
			const start = markers[i];
			if (attr(start, 'data-' + consts.MARKER_CLASS) !== 'start') {
				continue;
			}
			backward ||= attr(start, 'data-selection-backward') === 'true';
			const endId = attr(start, 'data-selection-end');
			let end = endId ? byId.get(endId) : undefined;
			if (
				!endId &&
				markers[i + 1] &&
				attr(markers[i + 1], 'data-' + consts.MARKER_CLASS) === 'end'
			) {
				end = markers[i + 1];
			}
			const range = this.createRange();
			if (end) {
				range.setStartAfter(start);
				range.setEndBefore(end);
			} else {
				const previous = start.previousSibling;
				if (Dom.isText(previous)) {
					range.setStart(previous, previous.nodeValue?.length ?? 0);
				} else {
					range.setStartBefore(start);
				}
				range.collapse(true);
			}
			ranges.push(range);
		}
		Dom.safeRemove(...markers);
		if (ranges.length) {
			this.__selectRanges(ranges, backward);
		}
	}

	private __fakeSelections = new WeakMap<
		Node,
		{ pairs: Node[][]; backward: boolean }
	>();

	private __isBackward(): boolean {
		const sel = this.sel;
		return Boolean(
			sel &&
			sel.rangeCount === 1 &&
			!sel.isCollapsed &&
			sel.anchorNode === sel.getRangeAt(0).endContainer &&
			sel.anchorOffset === sel.getRangeAt(0).endOffset
		);
	}

	private __ranges(): Range[] {
		const sel = this.sel;
		return sel
			? Array.from({ length: sel.rangeCount }, (_, i) =>
					sel.getRangeAt(i).cloneRange()
				)
			: [];
	}

	/**
	 * Inserts invisible fake nodes on the boundaries of the current selection
	 * and returns the first pair as a restoration handle for all ranges. Unlike [[Select.save]] the selection stays valid while
	 * the DOM around it is being modified. Restore it later with [[Select.restoreFakes]].
	 */
	fakes(): [] | [Node] | [Node, Node] {
		if (!this.isInsideArea) {
			return [];
		}
		const backward = this.__isBackward();
		const ranges = this.__ranges();
		const pairs = ranges.map(range => {
			const collapsed = range.collapsed;
			const left = range.cloneRange();
			left.collapse(true);
			const fakeLeft = this.j.createInside.fake();
			Dom.safeInsertNode(left, fakeLeft);
			range.setStartBefore(fakeLeft);
			const pair: Node[] = [fakeLeft];
			if (!collapsed) {
				const right = range.cloneRange();
				right.collapse(false);
				const fakeRight = this.j.createInside.fake();
				Dom.safeInsertNode(right, fakeRight);
				range.setEndAfter(fakeRight);
				pair.push(fakeRight);
			} else {
				range.collapse(true);
			}
			return pair;
		});
		this.__fakeSelections.set(pairs[0][0], { pairs, backward });
		this.__selectRanges(ranges, backward);
		return pairs[0] as [Node] | [Node, Node];
	}

	/** Restore all ranges associated with the returned fake pair. */
	restoreFakes(fakes: [] | [Node] | [Node, Node]): void {
		if (!fakes.length) {
			return;
		}
		const saved = this.__fakeSelections.get(fakes[0]);
		this.__fakeSelections.delete(fakes[0]);
		if (this.j.isInDestruct) {
			return;
		}
		const ranges: Range[] = [];
		for (const pair of saved?.pairs ?? [fakes]) {
			const nodes = pair.filter(
				n => n.isConnected && Dom.isOrContains(this.area, n, true)
			);
			if (!nodes.length) {
				continue;
			}
			const [left, right] = nodes;
			const range = this.createRange();
			range.setStartAfter(left);
			if (right) {
				range.setEndBefore(right);
			} else {
				range.collapse(true);
			}
			for (const node of nodes) {
				if (
					node.parentNode?.firstChild !== node.parentNode?.lastChild
				) {
					Dom.safeRemove(node);
				}
			}
			ranges.push(range);
		}
		if (ranges.length) {
			this.__selectRanges(ranges, saved?.backward);
		}
	}

	/**
	 * Saves selections using marker invisible elements in the DOM.
	 * @param silent - Do not change current range
	 */
	save(silent: boolean = false): MarkerInfo[] {
		if (this.hasMarkers) {
			return [];
		}

		const sel = this.sel;

		if (!sel || !sel.rangeCount) {
			return [];
		}

		const backward = this.__isBackward();
		const info: MarkerInfo[] = [],
			length: number = sel.rangeCount,
			ranges: Range[] = [];

		for (let i = 0; i < length; i += 1) {
			ranges[i] = sel.getRangeAt(i);
			if (
				!Dom.isOrContains(this.area, ranges[i].commonAncestorContainer)
			) {
				return [];
			}
		}

		for (let i = 0; i < length; i += 1) {
			if (ranges[i].collapsed) {
				const start = this.marker(true, ranges[i]);

				info[i] = {
					startId: start.id,
					collapsed: true,
					startMarker: start.outerHTML
				};
			} else {
				const start = this.marker(true, ranges[i]);
				const end = this.marker(false, ranges[i]);
				if (length > 1) {
					attr(start, 'data-selection-end', end.id);
				}
				if (backward) {
					attr(start, 'data-selection-backward', 'true');
				}

				info[i] = {
					startId: start.id,
					endId: end.id,
					collapsed: false,
					startMarker: start.outerHTML,
					endMarker: end.outerHTML
				};
			}
		}

		if (!silent) {
			sel.removeAllRanges();

			for (let i = length - 1; i >= 0; --i) {
				const startElm = this.area.querySelector('#' + info[i].startId);

				if (!startElm) {
					continue;
				}

				if (info[i].collapsed) {
					ranges[i].setStartAfter(startElm);
					ranges[i].collapse(true);
				} else {
					ranges[i].setStartBefore(startElm);

					if (info[i].endId) {
						const endElm = this.area.querySelector(
							'#' + info[i].endId
						);

						if (endElm) {
							ranges[i].setEndAfter(endElm);
						}
					}
				}

				try {
					sel.addRange(ranges[i].cloneRange());
				} catch {}
			}
		}

		return info;
	}

	/**
	 * Set focus in editor
	 */
	@autobind
	focus(
		options: FocusOptions = {
			preventScroll: true
		}
	): boolean {
		if (!this.isFocused()) {
			const scrollParent = getScrollParent(this.j.container),
				scrollTop = scrollParent?.scrollTop;

			if (this.j.iframe) {
				if (this.doc.readyState === 'complete') {
					this.j.iframe.focus(options);
				}
			}

			this.win.focus();
			this.area.focus(options);

			if (scrollTop && scrollParent?.scrollTo) {
				scrollParent.scrollTo(0, scrollTop);
			}

			const sel = this.sel,
				range = sel?.rangeCount ? sel?.getRangeAt(0) : null;

			if (!range || !Dom.isOrContains(this.area, range.startContainer)) {
				const range = this.createRange();
				range.setStart(this.area, 0);
				range.collapse(true);
				this.selectRange(range, false);
			}

			if (!this.j.editorIsActive) {
				this.j?.events?.fire('focus');
			}

			return true;
		}

		return false;
	}

	/**
	 * Checks whether the current selection is something or just set the cursor is
	 * @returns true Selection does't have content
	 */
	isCollapsed(): boolean {
		const sel = this.sel;

		for (let r: number = 0; sel && r < sel.rangeCount; r += 1) {
			if (!sel.getRangeAt(r).collapsed) {
				return false;
			}
		}

		return true;
	}

	/**
	 * Checks whether the editor currently in focus
	 */
	isFocused(): boolean {
		const active = this.doc.activeElement;

		// An editable element inside the editor, as an image's caption, has the
		// focus while the caret is in it
		return Boolean(
			this.doc.hasFocus &&
			this.doc.hasFocus() &&
			active &&
			(this.area === active ||
				(Dom.isHTMLElement(active) &&
					active.isContentEditable &&
					Dom.isOrContains(this.area, active)))
		);
	}

	/**
	 * Returns the current element under the cursor inside editor
	 */
	current(checkChild: boolean = true): Nullable<Node> {
		if (this.j.getRealMode() !== consts.MODE_WYSIWYG) {
			return null;
		}

		const sel = this.sel;

		if (!sel || sel.rangeCount === 0) {
			return null;
		}

		const range = sel.getRangeAt(0);

		let node = range.startContainer;
		let rightMode: boolean = false;

		if (!Dom.isOrContains(this.area, node)) {
			return null;
		}

		const child = (nd: Node): Node | null =>
			rightMode ? nd.lastChild : nd.firstChild;

		if (Dom.isTag(node, 'br') && sel.isCollapsed) {
			return node;
		}

		if (!Dom.isText(node)) {
			const ret = findCorrectCurrentNode(
				node,
				range,
				rightMode,
				sel.isCollapsed,
				checkChild,
				child
			);

			node = ret.node;
			rightMode = ret.rightMode;
		}

		// check - cursor inside editor
		if (node && Dom.isOrContains(this.area, node)) {
			return node;
		}

		return null;
	}

	/**
	 * Insert element in editor
	 *
	 * @param node - Node for insert
	 * @param insertCursorAfter - After insert, cursor will move after element
	 * @param fireChange - After insert, editor fire change event. You can prevent this behavior
	 */
	insertNode(
		node: Node,
		insertCursorAfter: boolean = true,
		fireChange: boolean = true
	): void {
		this.errorNode(node);

		this.j.e.fire('safeHTML', node);

		let child = Dom.isFragment(node) ? node.lastChild : node;
		if (!child || this.j.isInDestruct) {
			return;
		}

		if (!this.isFocused() && this.j.isEditorMode()) {
			this.focus();
			this.restore();
		}

		const sel = this.sel;

		this.j.history.snapshot.transaction(() => {
			if (!this.isCollapsed()) {
				this.j.execCommand('Delete');
			}

			this.j.e.fire('beforeInsertNode', node);
			child = Dom.isFragment(node) ? node.lastChild : node;
			if (!child || this.j.isInDestruct) {
				return;
			}

			if (sel && sel.rangeCount) {
				const range = sel.getRangeAt(0);

				// A block has no first child outside itself to go by, and what's
				// left beside it would show as a line of its own
				const isBlock = Dom.isBlock(node),
					first = isBlock ? node : node.firstChild;

				if (
					Dom.isOrContains(this.area, range.commonAncestorContainer)
				) {
					Dom.safeInsertNode(range, node);
				} else {
					Dom.append(this.area, node);
				}

				[
					(): Nullable<Node | undefined> => first?.previousSibling,
					(): Nullable<Node | undefined> => first?.previousSibling,
					(): Nullable<Node | undefined> =>
						first?.previousSibling?.lastChild,
					(): Nullable<Node | undefined> =>
						isBlock ? node.nextSibling : null
				].forEach(getChildNode => {
					const childNode = getChildNode();
					// Only a text node left with nothing in it by the split
					// goes; one holding a space is content (`<b>a</b> |`).
					if (childNode && isBlankTextNode(childNode)) {
						Dom.safeRemove(childNode);
					}
				});
			} else {
				Dom.append(this.area, node);
			}

			const setCursor = (node: Node): void => {
				if (Dom.isBlock(node)) {
					const child = node.lastChild;
					if (child) {
						return setCursor(child);
					}
				}

				this.setCursorAfter(node);
			};

			if (insertCursorAfter) {
				if (Dom.isFragment(node)) {
					child && setCursor(child);
				} else {
					setCursor(node);
				}
			}

			if (this.j.o.scrollToPastedContent) {
				scrollIntoViewIfNeeded(child ?? node, this.j.editor, this.doc);
			}
		});

		if (fireChange && this.j.events) {
			this.j.__imdSynchronizeValues();
		}

		if (this.j.events) {
			this.j.e.fire(
				'afterInsertNode',
				Dom.isFragment(node) ? child : node
			);
		}
	}

	/**
	 * Inserts in the current cursor position some HTML snippet
	 *
	 * @param html - HTML The text to be inserted into the document
	 * @param insertCursorAfter - After insert, cursor will move after element
	 * @example
	 * ```javascript
	 * parent.s.insertHTML('<img src="image.png"/>');
	 * ```
	 */
	insertHTML(
		html: number | string | Node,
		insertCursorAfter: boolean = true
	): void {
		if (html === '') {
			return;
		}

		const node = this.j.createInside.div();
		const fragment = this.j.createInside.fragment();

		if (!this.isFocused() && this.j.isEditorMode()) {
			this.focus();
			this.restore();
		}

		if (!Dom.isNode(html)) {
			node.innerHTML = html.toString();
		} else {
			Dom.append(node, html);
		}

		if (
			!this.j.isEditorMode() &&
			this.j.e.fire('insertHTML', node.innerHTML) === false
		) {
			return;
		}

		if (!node.lastChild) {
			return;
		}

		Dom.moveContent(node, fragment);

		this.insertNode(fragment, insertCursorAfter, false);

		// There is no need to use synchronizeValues because you need to apply the changes immediately
		this.j.__imdSynchronizeValues();
	}

	/**
	 * Insert image in editor
	 *
	 * @param url - URL for image, or HTMLImageElement
	 * @param styles - If specified, it will be applied <code>$(image).css(styles)</code>
	 * @param defaultWidth - If specified, it will be applied <code>css('width', defaultWidth)</code>
	 */
	insertImage(
		url: string | HTMLImageElement,
		styles: Nullable<IDictionary<string>> = null,
		defaultWidth: Nullable<number | string> = null
	): void {
		const image = isString(url) ? this.j.createInside.element('img') : url;

		if (isString(url)) {
			attr(image, 'src', url);
		}

		if (defaultWidth != null) {
			let dw: string = defaultWidth.toString();

			if (
				dw &&
				'auto' !== dw &&
				String(dw).indexOf('px') < 0 &&
				String(dw).indexOf('%') < 0
			) {
				dw += 'px';
			}

			attr(image, 'width', dw);
		}

		if (styles && typeof styles === 'object') {
			css(image, styles);
		}

		const { imageDefaultAlign } = this.j.o;

		if (imageDefaultAlign && imageDefaultAlign !== 'normal') {
			hAlignElement(
				image,
				imageDefaultAlign,
				getAlignClasses(this.j, image)
			);
		}

		const onload = (): void => {
			if (
				image.naturalHeight < image.offsetHeight ||
				image.naturalWidth < image.offsetWidth
			) {
				css(image, {
					width: '',
					height: ''
				});
			}

			this.j.e.off(image, 'load', onload);
		};

		this.j.e.on(image, 'load', onload);

		if (image.complete) {
			onload();
		}

		this.insertNode(image);

		/**
		 * Triggered after image was inserted [[Select.insertImage]]. This method can executed from
		 * [[FileBrowser]] or [[Uploader]]
		 * @example
		 * ```javascript
		 * const editor = Jodit.make("#redactor");
		 * editor.e.on('afterInsertImage', function (image) {
		 *     image.className = 'bloghead4';
		 * });
		 * ```
		 */
		this.j.e.fire('afterInsertImage', image);
	}

	/**
	 * Call callback for all selection node
	 */
	eachSelection(callback: (current: Node) => void): void {
		const seen = new Set<Node>();
		for (const range of this.__ranges()) {
			if (!Dom.isOrContains(this.area, range.commonAncestorContainer)) {
				continue;
			}
			this.__eachRange(range, node => {
				if (!seen.has(node)) {
					seen.add(node);
					callback(node);
				}
			});
		}
	}

	private __eachRange(range: Range, callback: (current: Node) => void): void {
		let root = range.commonAncestorContainer;

		if (!Dom.isHTMLElement(root)) {
			root = root.parentElement as HTMLElement;
		}

		const nodes: Node[] = [];
		const startOffset = range.startOffset;
		const length = root.childNodes.length;
		const elementOffset = startOffset < length ? startOffset : length - 1;

		let start: Node =
			range.startContainer === this.area
				? root.childNodes[elementOffset]
				: range.startContainer;

		let end: Node =
			range.endContainer === this.area
				? root.childNodes[range.endOffset - 1]
				: range.endContainer;

		if (
			Dom.isText(start) &&
			start === range.startContainer &&
			range.startOffset === start.nodeValue?.length &&
			start.nextSibling
		) {
			start = start.nextSibling;
		}

		if (
			Dom.isText(end) &&
			end === range.endContainer &&
			range.endOffset === 0 &&
			end.previousSibling
		) {
			end = end.previousSibling;
		}

		const checkElm = (node: Nullable<Node>): void => {
			if (
				node &&
				node !== root &&
				!Dom.isEmptyTextNode(node) &&
				!isMarker(node as HTMLElement)
			) {
				nodes.push(node);
			}
		};

		checkElm(start);

		if (start !== end && Dom.isOrContains(root, start, true)) {
			Dom.find(
				start,
				node => {
					checkElm(node);

					// checks parentElement as well because partial selections are not equal to entire element
					return (
						node === end ||
						(node && node.contains && node.contains(end))
					);
				},
				<HTMLElement>root,
				true,
				false
			);
		}

		const forEvery = (current: Node): void => {
			if (!Dom.isOrContains(this.j.editor, current, true)) {
				return;
			}

			if (current.nodeName.match(/^(UL|OL)$/)) {
				return toArray(current.childNodes).forEach(forEvery);
			}

			if (Dom.isTag(current, 'li')) {
				if (current.firstChild) {
					current = current.firstChild;
				} else {
					const currentB = this.j.createInside.text(INVISIBLE_SPACE);

					Dom.append(current, currentB);
					current = currentB;
				}
			}

			callback(current);
		};

		if (nodes.length === 0) {
			if (Dom.isEmptyTextNode(start)) {
				nodes.push(start);
			}

			// `start` can be undefined for an empty root
			if (start?.firstChild) {
				nodes.push(start.firstChild);
			}
		}

		nodes.forEach(forEvery);
	}

	/**
	 * Checks if the cursor is at the end(start) block
	 *
	 * @param  start - true - check whether the cursor is at the start block
	 * @param parentBlock - Find in this
	 * @param fake - Node for cursor position
	 *
	 * @returns true - the cursor is at the end(start) block, null - cursor somewhere outside
	 */
	cursorInTheEdge(
		start: boolean,
		parentBlock: HTMLElement,
		fake: Node | null = null
	): Nullable<boolean> {
		const end = !start,
			sel = this.sel,
			range = sel?.rangeCount ? sel.getRangeAt(0) : null;

		if (!range) {
			return null;
		}

		const container = start ? range.startContainer : range.endContainer;
		const offset = start ? range.startOffset : range.endOffset;
		fake ??= container;

		if (
			!Dom.isOrContains(parentBlock, container) ||
			!Dom.isOrContains(parentBlock, fake)
		) {
			return null;
		}

		const isSignificant = (elm: Node | null): boolean =>
			Boolean(
				elm &&
				!Dom.isTag(elm, 'br') &&
				!Dom.isEmptyTextNode(elm) &&
				!Dom.isTemporary(elm) &&
				!(
					Dom.isElement(elm) &&
					this.j.e.fire('isInvisibleForCursor', elm) === true
				)
			);

		// check right offset
		if (Dom.isText(container)) {
			if (cursorInTheEdgeOfString(container, offset, start, end)) {
				return false;
			}
		} else {
			const children = container.childNodes;
			const limit = end ? children.length : offset;
			for (let i = end ? offset : 0; i < limit; i += 1) {
				if (isSignificant(children[i])) {
					return false;
				}
			}
		}

		let next: Nullable<Node> = fake;

		while (next && next !== parentBlock) {
			const nextOne = Dom.sibling(next, start);
			if (!nextOne) {
				next = next.parentNode;
				continue;
			}
			next = nextOne;

			if (isSignificant(next)) {
				return false;
			}
		}

		return true;
	}

	/**
	 * Wrapper for cursorInTheEdge
	 */
	cursorOnTheLeft(
		parentBlock: HTMLElement,
		fake?: Node | null
	): Nullable<boolean> {
		return this.cursorInTheEdge(true, parentBlock, fake);
	}

	/**
	 * Wrapper for cursorInTheEdge
	 */
	cursorOnTheRight(
		parentBlock: HTMLElement,
		fake?: Node | null
	): Nullable<boolean> {
		return this.cursorInTheEdge(false, parentBlock, fake);
	}

	/**
	 * Set cursor after the node
	 * @returns fake invisible textnode. After insert it can be removed
	 */
	@autobind
	setCursorAfter(node: Node): Nullable<Text> {
		return this.setCursorNearWith(node, false);
	}

	/**
	 * Set cursor before the node
	 * @returns fake invisible textnode. After insert it can be removed
	 */
	@autobind
	setCursorBefore(node: Node): Nullable<Text> {
		return this.setCursorNearWith(node, true);
	}

	/**
	 * Add fake node for new cursor position
	 */
	private setCursorNearWith(node: Node, inStart: boolean): Nullable<Text> {
		this.errorNode(node);

		if (!Dom.isOrContains(this.area, node, true)) {
			throw error('Node element must be in editor');
		}

		const range = this.createRange();
		let fakeNode: Nullable<Text> = null;

		if (!Dom.isText(node)) {
			fakeNode = this.j.createInside.fake();

			inStart ? range.setStartBefore(node) : range.setEndAfter(node);

			range.collapse(inStart);

			Dom.safeInsertNode(range, fakeNode);
			range.selectNode(fakeNode);
		} else {
			if (inStart) {
				range.setStart(node, 0);
			} else {
				range.setEnd(node, node.nodeValue?.length ?? 0);
			}
		}

		range.collapse(inStart);
		this.selectRange(range);

		return fakeNode;
	}

	/**
	 * Set cursor in the node
	 * @param node - Node element
	 * @param inStart - set cursor in start of element
	 */
	@autobind
	setCursorIn(node: Node, inStart: boolean = false): Node {
		this.errorNode(node);

		if (
			!Dom.up(
				node,
				(elm: Node | null) =>
					elm === this.area || (elm && elm.parentNode === this.area),
				this.area
			)
		) {
			throw error('Node element must be in editor');
		}

		const range = this.createRange();

		let start: Node | null = node,
			last: Node = node;

		do {
			if (Dom.isText(start) || Dom.isTag(start, INSEPARABLE_TAGS)) {
				break;
			}
			last = start;
			start = inStart ? start.firstChild : start.lastChild;
		} while (start);

		if (!start) {
			const fakeNode = this.j.createInside.text(consts.INVISIBLE_SPACE);

			if (!Dom.isTag(last, INSEPARABLE_TAGS)) {
				Dom.append(last, fakeNode);
				last = fakeNode;
			} else {
				start = last;
			}
		}

		const workElm = start || last;

		if (!Dom.isTag(workElm, INSEPARABLE_TAGS)) {
			range.selectNodeContents(workElm);
			range.collapse(inStart);
		} else {
			inStart || Dom.isTag(workElm, 'br')
				? range.setStartBefore(workElm)
				: range.setEndAfter(workElm);
			range.collapse(inStart);
		}

		this.selectRange(range);

		return last;
	}

	/**
	 * Set range selection
	 */
	selectRange(range: Range, focus: boolean = true): this {
		return this.__selectRanges([range], false, focus);
	}

	private __selectRanges(
		ranges: Range[],
		backward = false,
		focus = true
	): this {
		const sel = this.sel;

		if (focus && !this.isFocused() && this.j.e.current !== 'focus') {
			this.focus();
		}

		if (sel) {
			sel.removeAllRanges();
			ranges.forEach(range => sel.addRange(range));

			if (backward && ranges.length === 1) {
				const range = ranges[0];
				sel.setBaseAndExtent(
					range.endContainer,
					range.endOffset,
					range.startContainer,
					range.startOffset
				);
			} else if (
				ranges.length === 1 &&
				!this.__nativeRangeCount() &&
				isFunction(sel.setBaseAndExtent)
			) {
				// `addRange` is specified to ignore a range whose root is not
				// the document, which is every range inside a shadow tree.
				// Chrome's `ShadowRoot.getSelection()` takes them anyway, but
				// Safari has only the window selection, so after
				// `removeAllRanges` the caret is simply gone: a character was
				// deleted and nothing was left to type into. `setBaseAndExtent`
				// does accept nodes inside a shadow tree.
				const range = ranges[0];
				sel.setBaseAndExtent(
					range.startContainer,
					range.startOffset,
					range.endContainer,
					range.endOffset
				);
			}
		}

		/**
		 * Fired after change selection
		 */
		this.j.e.fire('changeSelection');

		return this;
	}

	/**
	 * Select node
	 * @param node - Node element
	 * @param inward - select all inside
	 */
	select(
		node: Node | HTMLElement | HTMLTableElement | HTMLTableCellElement,
		inward = false
	): this {
		this.errorNode(node);

		if (
			!Dom.up(
				node,
				(elm: Node | null) =>
					elm === this.area || (elm && elm.parentNode === this.area),
				this.area
			)
		) {
			throw error('Node element must be in editor');
		}

		const target = (!inward && this.__closestNotEditable(node)) || node;

		const range = this.createRange();

		range[
			inward || target === this.area ? 'selectNodeContents' : 'selectNode'
		](target);

		return this.selectRange(range);
	}

	/**
	 * The outermost `contenteditable="false"` ancestor of the node inside the
	 * editable area, if there is one.
	 *
	 * A range can be put inside such an island (e.g. on an `<img>` wrapped in a
	 * `<picture contenteditable="false">`), but the browser cannot place a caret
	 * there: the arrow keys then have nothing to move from and the selection
	 * cannot be escaped. Selecting the island itself keeps the range in editable
	 * content, so the caret can step over it. See #1184
	 *
	 * An editable element inside an island, as an image's caption, is editable
	 * content of its own, so the search stops there.
	 */
	private __closestNotEditable(node: Node): Nullable<HTMLElement> {
		const { area } = this;

		let result: Nullable<HTMLElement> = null,
			elm: Nullable<Node> = node.parentNode;

		while (elm && elm !== area && area.contains(elm)) {
			if (Dom.isElement(elm)) {
				const editable = elm.getAttribute('contenteditable');

				if (editable === 'true') {
					break;
				}

				if (editable === 'false') {
					result = elm as HTMLElement;
				}
			}

			elm = elm.parentNode;
		}

		return result;
	}

	/**
	 * Return current selected HTML
	 * @example
	 * ```javascript
	 * const editor = Jodit.make();
	 * console.log(editor.s.html); // html
	 * console.log(Jodit.modules.Helpers.stripTags(editor.s.html)); // plain text
	 * ```
	 */
	get html(): string {
		const sel = this.sel;

		if (sel && sel.rangeCount > 0) {
			const div = this.j.createInside.div();

			this.__ranges().forEach(range =>
				Dom.append(div, range.cloneContents())
			);

			return div.innerHTML;
		}

		return '';
	}

	/**
	 * Splits the boundaries of the current selection and wraps every
	 * contiguous run of selected inline content (grouped by block) into a
	 * `<font>` element, returning those wrappers in document order.
	 *
	 * This is a pure-DOM replacement for the old
	 * `nativeExecCommand('fontsize', false, '7')` trick which relied on the
	 * browser to split the selection into `<font size="7">` fragments.
	 */
	private __wrapSelectionFragments(range: Range): HTMLElement[] {
		this.__splitSelectionBoundaries(range);

		let root: Nullable<Node> = range.commonAncestorContainer;

		if (Dom.isText(root)) {
			root = root.parentNode;
		}

		if (!root) {
			return [];
		}

		return this.__wrapSelectionRuns(
			this.__collectContainedNodes(root, range)
		);
	}

	/**
	 * Splits the text nodes at both ends of the range so that its boundaries
	 * always fall between nodes. Afterwards every node inside the range is
	 * fully (not partially) selected.
	 */
	private __splitSelectionBoundaries(range: Range): void {
		const { endContainer, endOffset } = range;

		if (
			Dom.isText(endContainer) &&
			endOffset > 0 &&
			endOffset < (endContainer.nodeValue?.length ?? 0)
		) {
			endContainer.splitText(endOffset);
		}

		const { startContainer, startOffset } = range;

		if (
			Dom.isText(startContainer) &&
			startOffset > 0 &&
			startOffset < (startContainer.nodeValue?.length ?? 0)
		) {
			const middle = startContainer.splitText(startOffset);
			// splitText updates the live range, including element end offsets.
			// Only the start at the split point needs to move to the new node.
			range.setStart(middle, 0);
		}

		// Normalize text-edge boundaries (e.g. `(text, 0)` or `(text, length)`)
		// to the element level so that containment checks based on
		// `selectNode()` treat a fully selected text node as contained.
		this.__normalizeRangeBoundary(range, true);
		this.__normalizeRangeBoundary(range, false);
	}

	private __normalizeRangeBoundary(range: Range, atStart: boolean): void {
		const container = atStart ? range.startContainer : range.endContainer;

		if (!Dom.isText(container)) {
			return;
		}

		const offset = atStart ? range.startOffset : range.endOffset;
		const length = container.nodeValue?.length ?? 0;

		if (offset === 0) {
			atStart
				? range.setStartBefore(container)
				: range.setEndBefore(container);
		} else if (offset >= length) {
			atStart
				? range.setStartAfter(container)
				: range.setEndAfter(container);
		}
	}

	/**
	 * Collects the highest-level nodes that are completely inside the range,
	 * descending into nodes that are only partially selected.
	 */
	private __collectContainedNodes(
		root: Node,
		range: Range,
		scratch = this.createRange()
	): Node[] {
		const result: Node[] = [];

		toArray(root.childNodes).forEach(child => {
			if (this.__isFullyContained(range, child, scratch)) {
				result.push(child);
			} else if (child.childNodes.length && range.intersectsNode(child)) {
				result.push(
					...this.__collectContainedNodes(child, range, scratch)
				);
			}
		});

		return result;
	}

	private __isFullyContained(
		range: Range,
		node: Node,
		nodeRange: Range
	): boolean {
		nodeRange.selectNode(node);

		return (
			range.compareBoundaryPoints(Range.START_TO_START, nodeRange) <= 0 &&
			range.compareBoundaryPoints(Range.END_TO_END, nodeRange) >= 0
		);
	}

	/**
	 * Wraps every contiguous run of selected inline siblings into a `<font>`
	 * element. Block-level nodes are never wrapped themselves - their inline
	 * content is wrapped instead, keeping every `<font>` inside a single block.
	 */
	private __wrapSelectionRuns(nodes: Node[]): HTMLElement[] {
		const fonts: HTMLElement[] = [];
		let run: Node[] = [];

		const flush = (): void => {
			if (run.length) {
				fonts.push(this.__wrapRunInFont(run));
				run = [];
			}
		};

		nodes.forEach(node => {
			if (Dom.isElement(node) && this.__isOrContainsBlock(node)) {
				flush();
				fonts.push(
					...this.__wrapSelectionRuns(toArray(node.childNodes))
				);
			} else {
				if (
					run.length &&
					run[run.length - 1].parentNode !== node.parentNode
				) {
					flush();
				}

				run.push(node);
			}
		});

		flush();

		return fonts;
	}

	private __isOrContainsBlock(node: Node): boolean {
		if (Dom.isBlock(node)) {
			return true;
		}

		return toArray(node.childNodes).some(child =>
			this.__isOrContainsBlock(child)
		);
	}

	private __wrapRunInFont(run: Node[]): HTMLElement {
		const font = this.j.createInside.element('font');
		const [first] = run;

		Dom.before(first, font);

		run.forEach(node => Dom.append(font, node));

		return font;
	}

	/**
	 * Wrap all selected fragments inside Tag or apply some callback
	 */
	*wrapInTagGen(fakes?: Node[]): Generator<HTMLElement, undefined> {
		if (this.sel?.rangeCount && !this.isInsideArea) {
			return;
		}

		if (this.isCollapsed()) {
			const font = this.jodit.createInside.element(
				'font',
				INVISIBLE_SPACE
			);

			this.insertNode(font, false, false);

			if (fakes && fakes[0]) {
				Dom.append(font, fakes[0]);
			}

			try {
				yield font;
			} finally {
				Dom.unwrap(font);
			}

			return;
		}

		const elms = this.__ranges().flatMap(range =>
			this.__wrapSelectionFragments(range)
		);

		try {
			for (const font of elms) {
				if (
					this.j.isInDestruct ||
					!Dom.isOrContains(this.area, font, true)
				) {
					continue;
				}
				const { firstChild, lastChild } = font;

				if (
					firstChild &&
					firstChild === lastChild &&
					isMarker(firstChild)
				) {
					Dom.unwrap(font);
					continue;
				}

				if (firstChild && isMarker(firstChild)) {
					Dom.before(font, firstChild);
				}

				if (lastChild && isMarker(lastChild)) {
					Dom.after(font, lastChild);
				}

				yield font;
				Dom.unwrap(font);
			}
		} finally {
			// A callback can throw or stop iteration before later wrappers
			// have been visited. None of the temporary fonts should survive.
			elms.forEach(font => Dom.unwrap(font));
		}

		return;
	}

	/**
	 * Wrap all selected fragments inside Tag or apply some callback
	 */
	wrapInTag(
		tagOrCallback: HTMLTagNames | ((font: HTMLElement) => any)
	): HTMLElement[] {
		const result: HTMLElement[] = [];

		for (const font of this.wrapInTagGen()) {
			try {
				if (
					font.firstChild &&
					font.firstChild === font.lastChild &&
					isMarker(font.firstChild)
				) {
					continue;
				}

				if (isFunction(tagOrCallback)) {
					tagOrCallback(font);
				} else {
					result.push(
						Dom.replace(font, tagOrCallback, this.j.createInside)
					);
				}
			} finally {
				const pn = font.parentNode;

				if (pn) {
					Dom.unwrap(font);

					if (Dom.isEmpty(pn)) {
						Dom.unwrap(pn);
					}
				}
			}
		}

		return result;
	}

	/**
	 * Apply some css rules for all selections. It method wraps selections in nodeName tag.
	 * @example
	 * ```js
	 * const editor = Jodit.make('#editor');
	 * editor.value = 'test';
	 * editor.execCommand('selectall');
	 *
	 * editor.s.commitStyle({
	 * 	style: {color: 'red'}
	 * }) // will wrap `text` in `span` and add style `color:red`
	 * editor.s.commitStyle({
	 * 	style: {color: 'red'}
	 * }) // will remove `color:red` from `span`
	 * ```
	 */
	commitStyle(options: IStyleOptions): void {
		assert(size(options) > 0, 'Need to pass at least one option');

		const styleElm = new CommitStyle(options);

		styleElm.apply(this.j);
	}

	/**
	 * Split selection on two parts: left and right
	 */
	splitSelection(currentBox: HTMLElement, edge?: Node): Nullable<Element> {
		if (
			!this.isCollapsed() ||
			!this.isInsideArea ||
			!Dom.isOrContains(this.area, currentBox, true) ||
			!Dom.isOrContains(currentBox, this.range.startContainer) ||
			(edge && !Dom.isOrContains(currentBox, edge, true))
		) {
			return null;
		}

		const leftRange = this.createRange();
		const range = this.range;

		leftRange.setStartBefore(currentBox);

		const cursorOnTheRight = this.cursorOnTheRight(currentBox, edge);
		const cursorOnTheLeft = this.cursorOnTheLeft(currentBox, edge);

		const br = this.j.createInside.element('br'),
			prevFake = this.j.createInside.fake(),
			nextFake = prevFake.cloneNode();

		try {
			if (cursorOnTheRight || cursorOnTheLeft) {
				if (edge) {
					Dom.before(edge, br);
				} else {
					Dom.safeInsertNode(range, br);
				}

				const clearBR = (
					start: Node,
					getNext: (node: Node) => Node | null
				): void => {
					let next = getNext(start);

					while (next) {
						const nextSib = getNext(next);

						if (
							next &&
							(Dom.isTag(next, 'br') || Dom.isEmptyTextNode(next))
						) {
							Dom.safeRemove(next);
						} else {
							break;
						}

						next = nextSib;
					}
				};

				clearBR(br, (n: Node) => n.nextSibling);
				clearBR(br, (n: Node) => n.previousSibling);

				Dom.after(br, nextFake);
				Dom.before(br, prevFake);

				if (cursorOnTheRight) {
					leftRange.setEndBefore(br);
					range.setEndBefore(br);
				} else {
					leftRange.setEndAfter(br);
					range.setEndAfter(br);
				}
			} else {
				leftRange.setEnd(range.startContainer, range.startOffset);
			}

			const fragment = leftRange.extractContents();

			const clearEmpties = (node: Node): boolean =>
				Dom.each(
					node,
					node => Dom.isEmptyTextNode(node) && Dom.safeRemove(node)
				);

			assert(currentBox.parentNode, 'Splitting fails');

			try {
				clearEmpties(fragment);
				clearEmpties(currentBox);
				Dom.before(currentBox, fragment);

				if (!edge && cursorOnTheRight && br?.parentNode) {
					const range = this.createRange();
					range.setStartBefore(br);
					this.selectRange(range);
				}
			} catch (e) {
				if (!IS_PROD) {
					throw e;
				}
			}

			// After splitting some part can be empty
			const fillFakeParent = (fake: Node): void => {
				const parent = fake?.parentNode;

				if (parent && parent.firstChild === parent.lastChild) {
					Dom.append(parent, br.cloneNode());
				}
			};

			fillFakeParent(prevFake);
			fillFakeParent(nextFake);
		} finally {
			Dom.safeRemove(prevFake);
			Dom.safeRemove(nextFake);
		}

		return currentBox.previousElementSibling;
	}

	/**
	 * Expands the non-collapsed selection outward: boundaries positioned on the
	 * edge of their parents are moved out of them (e.g. `<p><b>|test|</b></p>`
	 * becomes `<p>|<b>test</b>|</p>`)
	 */
	expandSelection(): this {
		if (this.isCollapsed() || !this.isInsideArea) {
			return this;
		}
		const backward = this.__isBackward();
		const ranges = this.__ranges().map(range => this.__expandRange(range));
		this.__selectRanges(ranges, backward);
		return this;
	}

	private __expandRange(range: Range): Range {
		const c = range.cloneRange();

		if (
			!Dom.isOrContains(
				this.j.editor,
				range.commonAncestorContainer,
				true
			)
		) {
			return range;
		}

		const moveMaxEdgeFake = (start: boolean): Node => {
			const fake = this.j.createInside.fake();
			const r = range.cloneRange();

			r.collapse(start);
			Dom.safeInsertNode(r, fake);

			moveTheNodeAlongTheEdgeOutward(fake, start, this.j.editor);

			return fake;
		};

		const leftFake = moveMaxEdgeFake(true);
		const rightFake = moveMaxEdgeFake(false);

		c.setStartAfter(leftFake);
		c.setEndBefore(rightFake);

		const leftBox = Dom.findSibling(leftFake, false);
		const rightBox = Dom.findSibling(rightFake, true);

		if (leftBox !== rightBox) {
			const rightInsideLeft =
				Dom.isElement(leftBox) && Dom.isOrContains(leftBox, rightFake);

			const leftInsideRight =
				!rightInsideLeft &&
				Dom.isElement(rightBox) &&
				Dom.isOrContains(rightBox, leftFake);

			if (rightInsideLeft || leftInsideRight) {
				let child: Nullable<Element> = (
						rightInsideLeft ? leftBox : rightBox
					) as Element,
					container = child;

				while (Dom.isElement(child)) {
					child = rightInsideLeft
						? child.firstElementChild
						: child.lastElementChild;

					if (child) {
						const isInside = rightInsideLeft
							? Dom.isOrContains(child, rightFake)
							: Dom.isOrContains(child, leftFake);

						if (isInside) {
							container = child;
						}
					}
				}

				if (rightInsideLeft) {
					c.setStart(container, 0);
				} else {
					c.setEnd(container, container.childNodes.length);
				}
			}
		}

		Dom.safeRemove(leftFake, rightFake);

		if (c.collapsed) {
			throw error('Selection is collapsed');
		}

		return c;
	}
}
