/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:plugins/add-new-line/README.md]]
 * @packageDocumentation
 * @module plugins/add-new-line
 */

import type { HTMLTagNames, IJodit, Nullable } from 'jodit/types';
import { KEY_DOWN, KEY_LEFT, KEY_RIGHT, KEY_UP } from 'jodit/core/constants';
import { autobind, throttle, watch } from 'jodit/core/decorators';
import { pluginSystem } from 'jodit/core/global';
import {
	call,
	offset,
	position,
	scrollIntoViewIfNeeded
} from 'jodit/core/helpers';
import { css } from 'jodit/core/helpers/utils/css';
import { Dom, Icon, Plugin } from 'jodit/modules';

import './config';

import './add-new-line.less';

const ns = 'addnewline';

/**
 * Create helper for adding new paragraph(Jodit.defaultOptions.enter tag) before iframe, table or image
 */
export class addNewLine extends Plugin {
	private __line = this.j.c.fromHTML<HTMLDivElement>(
		`<div role="button" tabindex="-1" title="${this.j.i18n(
			'Break'
		)}" class="jodit-add-new-line"><span>${Icon.get('enter')}</span></div>`
	);

	private __isMatchedTag = (node: Nullable<Node>): boolean =>
		Boolean(
			node &&
			this.j.o.addNewLineTagsTriggers.includes(
				node.nodeName.toLowerCase() as HTMLTagNames
			)
		);

	private __timeout!: number;
	private __isBeforeContent: boolean = false;
	private __current!: HTMLElement | false;
	private __lineInFocus: boolean = false;
	private __isShown: boolean = false;

	private __show(): void {
		if (this.j.o.readonly || this.j.isLocked) {
			return;
		}

		this.j.async.clearTimeout(this.__timeout);

		if (this.__isShown) {
			return;
		}

		this.__isShown = true;

		Dom.append(this.j.container, this.__line);
		css(this.__line, 'width', this.j.container.clientWidth);
	}

	private __hideForce = (): void => {
		if (!this.__isShown) {
			return;
		}

		this.__isShown = false;
		this.j.async.clearTimeout(this.__timeout);
		this.__lineInFocus = false;
		Dom.safeRemove(this.__line);
		this.__line.style.setProperty('--jd-anl-handle-offset', '0');
	};

	@watch(':lock')
	protected onLock(isLocked: true): void {
		if (isLocked && this.__isShown) {
			this.__hideForce();
		}
	}

	@autobind
	private __hide(): void {
		if (!this.__isShown || this.__lineInFocus) {
			return;
		}

		this.__timeout = this.j.async.setTimeout(this.__hideForce, {
			timeout: 500,
			label: 'add-new-line-hide'
		});
	}

	private __canGetFocus = (elm: Node | null): boolean => {
		return (
			elm != null &&
			Dom.isBlock(elm) &&
			!/^(img|table|iframe|hr)$/i.test(elm.nodeName)
		);
	};

	protected afterInit(editor: IJodit): void {
		if (!editor.o.addNewLine) {
			return;
		}

		editor.e
			.on(this.__line, 'mousemove', (e: MouseEvent) => {
				e.stopPropagation();
			})
			.on(this.__line, 'mousedown touchstart', this.__onClickLine)
			.on('change', this.__hideForce)
			.on(this.__line, 'mouseenter', () => {
				this.j.async.clearTimeout(this.__timeout);
				this.__lineInFocus = true;
			})
			.on(this.__line, 'mouseleave', () => {
				this.__lineInFocus = false;
			})
			.on('changePlace', this.__addEventListeners.bind(this));

		this.__addEventListeners();
	}

	private __addEventListeners(): void {
		const editor = this.j;

		editor.e
			.off(editor.editor, '.' + ns)
			.off(editor.container, '.' + ns)
			.off('.' + ns)
			.on(
				[editor.ow, editor.ew, editor.editor],
				'scroll' + '.' + ns,
				this.__hideForce
			)
			.on('finishedCleanHTMLWorker' + '.' + ns, this.__hideForce)
			.on(editor.editor, 'click' + '.' + ns, this.__hide)
			.on(editor.container, 'mouseleave' + '.' + ns, this.__hide)
			.on(editor.editor, 'mousemove' + '.' + ns, this.__onMouseMove);
	}

	/**
	 * An empty line with a `<br>`, as Enter makes, so it keeps its height
	 * without clean-html's fillEmptyParagraph (#1807)
	 */
	private __newLine(): HTMLElement {
		const { j } = this;
		const line = j.createInside.element(j.o.enter);

		if (!Dom.isTag(line, 'br')) {
			Dom.append(line, j.createInside.element('br'));
		}

		return line;
	}

	private __onClickLine = (e: MouseEvent): void => {
		const editor = this.j;
		const p = this.__newLine();

		if (
			this.__isBeforeContent &&
			this.__current &&
			this.__current.parentNode
		) {
			if (this.__current === editor.editor) {
				Dom.prepend(editor.editor, p);
			} else {
				Dom.before(this.__current, p);
			}
		} else {
			Dom.append(editor.editor, p);
		}

		editor.s.setCursorIn(p);
		scrollIntoViewIfNeeded(p, editor.editor, editor.ed);

		editor.synchronizeValues();
		this.__hideForce();

		e.preventDefault();
	};

	/**
	 * A paragraph holding only an embed has no place for the caret, so the
	 * arrow keys can't get past one that ends the content, or before one that
	 * starts it. When an arrow key leaves the caret where it was and there is
	 * content beyond it, a new line goes there, as when the line is clicked.
	 */
	@watch(':keydown')
	protected onArrowKey(e: KeyboardEvent): void {
		const editor = this.j;
		const forward = e.key === KEY_DOWN || e.key === KEY_RIGHT;

		if (
			!editor.o.addNewLine ||
			editor.o.readonly ||
			editor.isLocked ||
			e.shiftKey ||
			!(forward || e.key === KEY_UP || e.key === KEY_LEFT) ||
			!editor.s.isCollapsed()
		) {
			return;
		}

		const { startContainer, startOffset } = editor.s.range;

		// A caret in the editor itself, as beside a horizontal line, is in no
		// paragraph, and the browsers can leave it there with text beyond (#1803)
		if (startContainer === editor.editor) {
			return;
		}

		// Once the browser has moved the caret, if it could. With a 0 timeout
		// Jodit would run this at once, before the browser moves it
		editor.async.setTimeout(() => {
			const { range } = editor.s;
			const block = Dom.closest(
				startContainer,
				Dom.isBlock,
				editor.editor
			);

			if (
				e.defaultPrevented ||
				!editor.s.isInsideArea ||
				!range.collapsed ||
				range.startContainer !== startContainer ||
				range.startOffset !== startOffset ||
				!block ||
				!Dom.findNotEmptyNeighbor(block, !forward, editor.editor)
			) {
				return;
			}

			const p = this.__newLine();
			forward
				? Dom.append(editor.editor, p)
				: Dom.prepend(editor.editor, p);

			editor.s.setCursorIn(p);
			scrollIntoViewIfNeeded(p, editor.editor, editor.ed);
			editor.synchronizeValues();
		}, 1);
	}

	@watch(':dblclick')
	protected onDblClickEditor(e: MouseEvent): void {
		const editor = this.j;

		if (
			!editor.o.readonly &&
			editor.o.addNewLineOnDBLClick &&
			e.target === editor.editor &&
			editor.s.isCollapsed()
		) {
			const editorBound = offset(editor.editor, editor, editor.ed);

			const top = e.pageY - editor.ew.scrollX;

			const p = this.__newLine();

			if (
				Math.abs(top - editorBound.top) <
					Math.abs(top - (editorBound.height + editorBound.top)) &&
				editor.editor.firstChild
			) {
				Dom.prepend(editor.editor, p);
			} else {
				Dom.append(editor.editor, p);
			}

			editor.s.setCursorIn(p);
			editor.synchronizeValues();

			this.__hideForce();
			e.preventDefault();
		}
	}

	@throttle(ctx => ctx.defaultTimeout)
	private __onMouseMove(e: MouseEvent): void {
		const editor = this.j;

		// Inside Shadow DOM `document.elementFromPoint` returns the shadow
		// host, so the lookup must start from the shadow root. In the iframe
		// mode the content is in the iframe document instead
		const root = editor.iframe
			? editor.ed
			: (editor.o.shadowRoot ?? editor.ed);
		let currentElement = root.elementFromPoint(e.clientX, e.clientY);

		if (
			!Dom.isHTMLElement(currentElement) ||
			!Dom.isOrContains(editor.editor, currentElement)
		) {
			return;
		}

		if (
			editor.editor !== currentElement &&
			!this.__isMatchedTag(currentElement)
		) {
			currentElement = Dom.closest<HTMLElement>(
				currentElement,
				this.__isMatchedTag,
				editor.editor
			);
		}

		if (!currentElement) {
			this.__hide();
			return;
		}

		if (this.__isMatchedTag(currentElement)) {
			const parentBox = Dom.up(
				currentElement,
				Dom.isBlock,
				editor.editor
			);

			if (parentBox && parentBox !== editor.editor) {
				currentElement = parentBox;
			}
		}

		const pos = position(currentElement as HTMLElement, this.j);

		let top: false | number = false;

		let { clientY, clientX } = e;

		if (this.j.iframe) {
			const { top, left } = position(this.j.iframe, this.j, true);
			clientY += top;
			clientX += left;
		}

		const delta = this.j.o.addNewLineDeltaShow;

		if (Math.abs(clientY - pos.top) <= delta) {
			top = pos.top;
			this.__isBeforeContent = true;
		} else if (Math.abs(clientY - (pos.top + pos.height)) <= delta) {
			top = pos.top + pos.height;
			this.__isBeforeContent = false;
		}

		const isEditor = editor.editor === currentElement;

		if (
			top !== false &&
			((isEditor && !this.__isBeforeContent) ||
				(!isEditor &&
					!call(
						this.__isBeforeContent ? Dom.prev : Dom.next,
						currentElement,
						this.__canGetFocus,
						editor.editor
					)))
		) {
			css(this.__line, 'top', top);
			this.__current = currentElement as HTMLElement;
			this.__show();
			this.__line.style.setProperty(
				'--jd-anl-handle-offset',
				clientX - pos.left - 10 + 'px'
			);
		} else {
			this.__current = false;
			this.__hide();
		}
	}

	/** @override */
	protected beforeDestruct(): void {
		this.j.async.clearTimeout(this.__timeout);
		this.j.e.off(this.__line).off('changePlace', this.__addEventListeners);

		Dom.safeRemove(this.__line);

		this.j.e
			.off([this.j.ow, this.j.ew, this.j.editor], '.' + ns)
			.off(this.j.container, '.' + ns)
			.off('.' + ns);
	}
}

pluginSystem.add('addNewLine', addNewLine);
