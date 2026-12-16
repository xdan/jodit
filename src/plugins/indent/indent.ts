/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:plugins/indent/README.md]]
 * @packageDocumentation
 * @module plugins/indent
 */

import type { HTMLTagNames, IJodit } from 'jodit/types';
import { BR } from 'jodit/core/constants';
import { Dom } from 'jodit/core/dom';
import { pluginSystem } from 'jodit/core/global';
import { call } from 'jodit/core/helpers/utils';

import './config';

import { applyIndentToBox } from './helpers';

/**
 * Returns the ancestor of the node (or the node itself) that lies directly in the root
 */
function getTopNode(node: Node, root: Node): Node {
	let top = node;

	while (top.parentNode && top.parentNode !== root) {
		top = top.parentNode;
	}

	return top;
}

function isLineBoundary(node: Node | null): boolean {
	return Dom.isTag(node, BR) || Dom.isBlock(node);
}

function containsBr(node: Node): boolean {
	return Dom.isElement(node) && node.querySelector(BR) != null;
}

/**
 * Removes the element and then its parents inside the root while they are empty
 */
function removeEmptyParents(element: Node, root: Node): void {
	let current = element;

	while (
		current !== root &&
		Dom.isElement(current) &&
		!current.textContent &&
		!current.firstElementChild
	) {
		const parent = current.parentNode as Node;
		parent.removeChild(current);
		current = parent;
	}
}

/**
 * Moves the BR directly into the root and splits all its inline parents in two,
 * so `one[BR]two` inside STRONG becomes STRONG, BR and STRONG
 */
function liftBr(br: Node, editor: IJodit): void {
	const root = editor.editor;
	const top = getTopNode(br, root);

	if (top === br) {
		return;
	}

	const rightParent = br.parentNode as Node;

	// extractContents copies the partially selected parents with their attributes
	const range = editor.s.createRange();
	range.setStartBefore(top);
	range.setEndBefore(br);
	Dom.before(top, range.extractContents());
	Dom.before(top, br);

	// Find the copy of the BR parent in the left half
	let leftParent = br.previousSibling as Node;

	for (let node = rightParent; node !== top; node = node.parentNode as Node) {
		leftParent = leftParent.lastChild as Node;
	}

	// When the BR was at the edge, one of the halves has nothing in it
	removeEmptyParents(leftParent, root);
	removeEmptyParents(rightParent, root);
}

/**
 * Wraps the whole line around the node, up to the nearest BR or block
 */
function wrapLine(
	current: Node,
	tag: HTMLTagNames,
	editor: IJodit
): HTMLElement {
	const root = editor.editor;

	// Put the cursor marker first, so that it gets into the wrapper too
	editor.s.save();

	const prev = Dom.prev(current, isLineBoundary, root);
	const next = Dom.next(current, isLineBoundary, root);

	// A BR at the very end of its parents already separates the lines
	if (
		Dom.isTag(prev, BR) &&
		Dom.next(prev, () => true, getTopNode(prev, root) as HTMLElement)
	) {
		liftBr(prev, editor);
	}

	if (Dom.isTag(next, BR)) {
		liftBr(next, editor);
	}

	// Now the whole line lies directly in the editor
	let start = getTopNode(current, root);

	while (
		start.previousSibling &&
		!isLineBoundary(start.previousSibling) &&
		!containsBr(start.previousSibling)
	) {
		start = start.previousSibling;
	}

	return Dom.wrapNextInline(start, tag, editor);
}

/**
 * Indents the line containing the selection or insertion point.
 */
export function indent(editor: IJodit): void {
	editor
		.registerButton({
			name: 'indent',
			group: 'indent'
		})
		.registerButton({
			name: 'outdent',
			group: 'indent'
		});

	const indentCommand = (command: string): void | false => {
		const processedElements: Set<HTMLElement> = new Set();
		const { enter, enterBlock } = editor.o;
		const isBrMode = enter.toLowerCase() === BR;
		const current = editor.s.current();

		if (isBrMode && editor.s.isCollapsed()) {
			if (current) {
				const box =
					Dom.up(current, Dom.isBlock, editor.editor) ||
					wrapLine(current, enterBlock, editor);

				applyIndentToBox(processedElements, box, editor, command);
				return false;
			}
		}

		editor.s.eachSelection((current): false | void => {
			editor.s.save();

			let currentBox = current
				? Dom.up(current, Dom.isBlock, editor.editor)
				: false;

			if (!currentBox && current) {
				currentBox = call(
					!isBrMode ? Dom.wrapInline : Dom.wrapNextInline,
					current,
					!isBrMode ? (enter.toLowerCase() as 'p') : enterBlock,
					editor
				);
			}

			if (!currentBox) {
				editor.s.restore();
				return false;
			}

			applyIndentToBox(processedElements, currentBox, editor, command);

			editor.s.restore();
		});

		editor.synchronizeValues();

		return false;
	};

	editor.registerCommand('indent', {
		exec: indentCommand,
		hotkeys: ['ctrl+]', 'cmd+]']
	});

	editor.registerCommand('outdent', {
		exec: indentCommand,
		hotkeys: ['ctrl+[', 'cmd+[']
	});
}

pluginSystem.add('indent', indent);
