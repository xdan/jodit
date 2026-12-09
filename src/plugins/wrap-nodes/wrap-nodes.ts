/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:plugins/wrap-nodes/README.md]]
 * @packageDocumentation
 * @module plugins/wrap-nodes
 */

import type { IJodit, Nullable } from 'jodit/types';
import { NO_EMPTY_TAGS } from 'jodit/core/constants';
import { autobind } from 'jodit/core/decorators';
import { Dom } from 'jodit/core/dom';
import { pluginSystem } from 'jodit/core/global';
import { isString } from 'jodit/core/helpers/checker/is-string';
import { Plugin } from 'jodit/core/plugin';

import './config';

/**
 * Wrap single text nodes in block wrapper
 */
class wrapNodes extends Plugin {
	/** @override **/
	protected afterInit(jodit: IJodit): void {
		if (!this.isBRMode) {
			jodit.e.on(
				'drop.wtn focus.wtn keydown.wtn mousedown.wtn afterInit.wtn backSpaceAfterDelete.wtn',
				this.preprocessInput,
				{
					top: true
				}
			);
		}

		// A list item outside a list is invalid markup in BR mode too,
		// so the value is still processed there; only the wrapping of
		// loose nodes into blocks is skipped
		jodit.e.on(
			'afterInit.wtn postProcessSetEditorValue.wtn afterCommitStyle.wtn backSpaceAfterDelete.wtn',
			this.postProcessSetEditorValue
		);
	}

	private get isBRMode(): boolean {
		return this.j.o.enter.toLowerCase() === 'br';
	}

	/** @override **/
	protected beforeDestruct(jodit: IJodit): void {
		jodit.e.off('.wtn');
	}

	/**
	 * Process changed value
	 */
	@autobind
	private postProcessSetEditorValue(): void {
		const { jodit } = this;

		if (!jodit.isEditorMode()) {
			return;
		}

		let child: Nullable<Node> = jodit.editor.firstChild;
		let isChanged: boolean = false;

		while (child) {
			child = checkAloneListLeaf(child, jodit);

			if (!this.isBRMode && this.isSuitableStart(child)) {
				if (!isChanged) {
					jodit.s.save();
				}

				isChanged = true;
				const box = jodit.createInside.element(jodit.o.enter);

				Dom.before(child, box);

				// `exclude` keeps a <br> from starting a box, but one between loose lines stays with them
				while (
					child &&
					(this.isSuitable(child) || Dom.isTag(child, 'br'))
				) {
					const next: Nullable<Node> = child.nextSibling;
					Dom.append(box, child);
					child = next;
				}

				box.normalize();
				child = box;
			}

			child = child && child.nextSibling;
		}

		if (isChanged) {
			jodit.s.restore();

			if (jodit.e.current === 'afterInit') {
				jodit.e.fire('internalChange');
			}
		}
	}

	/**
	 * Found Node which should be wrapped
	 */
	private isSuitableStart = (n: Nullable<Node>): boolean =>
		(Dom.isText(n) &&
			isString(n.nodeValue) &&
			(/[^\s]/.test(n.nodeValue) ||
				(n.parentNode?.firstChild === n &&
					this.isSuitable(n.nextSibling)))) ||
		(this.isNotWrapped(n) && !Dom.isTemporary(n));

	/**
	 * Node should add in a block element
	 */
	private isSuitable = (n: Nullable<Node>): boolean =>
		Dom.isText(n) || this.isNotWrapped(n);

	/**
	 * Some element which needs to append in block
	 */
	private isNotWrapped = (n: Nullable<Node>): n is Element =>
		Dom.isElement(n) &&
		!(
			Dom.isBlock(n) ||
			Dom.isTag(n, this.j.o.wrapNodes.exclude) ||
			holdsBlock(n)
		);

	/**
	 * Process input without parent box
	 */
	@autobind
	private preprocessInput(): void {
		const { jodit } = this,
			isAfterInitEvent = jodit.e.current === 'afterInit';

		if (
			!jodit.isEditorMode() ||
			jodit.editor.firstChild ||
			(!jodit.o.wrapNodes.emptyBlockAfterInit && isAfterInitEvent)
		) {
			return;
		}

		const box = jodit.createInside.element(jodit.o.enter);
		const br = jodit.createInside.element('br');
		Dom.append(box, br);
		Dom.append(jodit.editor, box);

		if (jodit.s.isFocused() || jodit.e.current === 'backSpaceAfterDelete') {
			jodit.s.setCursorBefore(br);
		}
		jodit.e.fire('internalChange');
	}
}

/**
 * A block can't go in a paragraph, so neither can an element that holds one,
 * such as a `<span>` round a `<p>`. Embedded content such as an `<iframe>` can.
 */
function holdsBlock(elm: Element): boolean {
	for (const node of Dom.eachGen(elm)) {
		if (Dom.isBlock(node) && !Dom.isTag(node, NO_EMPTY_TAGS)) {
			return true;
		}
	}

	return false;
}

function checkAloneListLeaf(child: Node, jodit: IJodit): Node {
	let result = child;
	let next: Nullable<Node> = child;

	do {
		if (
			Dom.isElement(next) &&
			Dom.isLeaf(next) &&
			!Dom.isList(next.parentElement)
		) {
			const nextChild: Nullable<Node> = Dom.findNotEmptySibling(
				next,
				false
			);
			if (Dom.isTag(result, 'ul')) {
				Dom.append(result, next);
			} else {
				result = Dom.wrap(next, 'ul', jodit.createInside);
			}
			next = nextChild;
		} else {
			break;
		}
	} while (next);

	return result;
}

pluginSystem.add('wrapNodes', wrapNodes);
