/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/backspace
 */

import type { IJodit, Nullable } from 'jodit/types';
import { INSEPARABLE_TAGS } from 'jodit/core/constants';
import { Dom } from 'jodit/core/dom';

import { checkJoinTwoLists } from './check-join-two-lists';

/**
 * Check if the current empty item can be removed
 *
 * @example
 * ```html
 * <p>first stop</p><p>|<br></p>
 * ```
 * result
 * ```html
 * <p>first stop|</p>
 * ```
 *
 * @private
 */
export function checkRemoveEmptyParent(
	jodit: IJodit,
	fakeNode: Node,
	backspace: boolean
): boolean {
	let found: boolean = false;
	const { setCursorBefore, setCursorIn } = jodit.s;

	let prn: Nullable<Node> = Dom.closest(
		fakeNode,
		Dom.isElement,
		jodit.editor
	);

	if (!prn || !Dom.isEmpty(prn)) {
		return false;
	}

	do {
		if (prn && Dom.isEmpty(prn) && !Dom.isCell(prn)) {
			Dom.after(prn, fakeNode);

			const tmp: Nullable<Node> = Dom.closest(
				prn,
				n => Dom.isElement(n) && n !== prn,
				jodit.editor
			);

			Dom.safeRemove(prn);

			found = true;

			prn = tmp;
		} else {
			break;
		}
	} while (prn);

	if (found && checkJoinTwoLists(jodit, fakeNode, backspace)) {
		return true;
	}

	// Looked for once the empty elements have gone, as the one beside the
	// caret can be in them: the `<br>` that Delete in `<p>|<br></p>` leaves
	const neighbor = Dom.findNotEmptyNeighbor(
		fakeNode,
		backspace,
		jodit.editor
	);

	// setCursorIn falls back to appendChild, which throws for any node that
	// cannot have children (a comment, a processing instruction, a CDATA
	// section), so only hand it a node that can hold them.
	if (
		neighbor &&
		(neighbor.nodeType === Node.ELEMENT_NODE ||
			neighbor.nodeType === Node.DOCUMENT_NODE ||
			neighbor.nodeType === Node.DOCUMENT_FRAGMENT_NODE) &&
		!Dom.isTag(neighbor, INSEPARABLE_TAGS)
	) {
		setCursorIn(neighbor, !backspace);
	} else {
		setCursorBefore(fakeNode);
	}

	return found;
}
