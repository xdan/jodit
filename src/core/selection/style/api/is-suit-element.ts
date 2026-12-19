/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */
import type { ICommitStyle, IStyle, Nullable } from 'jodit/types';
import { Dom } from 'jodit/core/dom/dom';

import { hasSameStyle, hasSameStyleKeys } from './has-same-style';
import { isNormalNode } from './is-normal-node';

/**
 * Checks if an item is suitable for applying a commit. The element suits us if it
 *  - has the same styles as in the commit (commitStyle.options.style)
 *  - has the same tag as in the commit (commitStyle.options.element)
 *
 * @param commitStyle - style commit
 * @param elm - checked item
 * @param strict - strict mode - false - the default tag is suitable for us if it is also in the commit
 * @param strictStyle - strict style mode - true - the element must have the same style keys AND values
 * as in the commit, false - matching style keys are enough
 * @private
 */
export function isSuitElement(
	commitStyle: ICommitStyle,
	elm: Nullable<Node>,
	strict: boolean,
	strictStyle: boolean = true
): elm is HTMLElement {
	if (!elm || !isNormalNode(elm)) {
		return false;
	}

	const { elementIsDefault, options } = commitStyle;

	if (Dom.isList(elm) && commitStyle.elementIsList) {
		return true;
	}

	const elmIsSame = Dom.isTag(elm, commitStyle.elementTags);

	if (elmIsSame && !(elementIsDefault && strict)) {
		return true;
	}

	const elmHasSameStyle = Boolean(
		options.attributes?.style &&
		(strictStyle
			? hasSameStyle(elm, options.attributes.style as IStyle)
			: hasSameStyleKeys(elm, options.attributes.style as IStyle))
	);

	if (elmHasSameStyle && !commitStyle.elementIsList) {
		return true;
	}

	return !elmIsSame && !strict && elementIsDefault && Dom.isInlineBlock(elm);
}

/**
 * @private
 */
export function suitableClosest(
	commitStyle: ICommitStyle,
	element: HTMLElement,
	root: HTMLElement
): Nullable<HTMLElement> {
	return Dom.closest(
		element,
		node => isSuitElement(commitStyle, node, true, false),
		root
	);
}

/**
 * Inside the parent element there is a block with the same styles
 * @example
 * For selection:
 * ```html
 * <p>|test<strong>test</strong>|</p>
 * ```
 * Apply `{element:'strong'}`
 * @private
 */
export function isSameStyleChild(
	commitStyle: ICommitStyle,
	elm: Nullable<Node>
): elm is HTMLElement {
	const { element, options } = commitStyle;

	if (!elm || !isNormalNode(elm)) {
		return false;
	}

	const elmIsSame = elm.nodeName.toLowerCase() === element;

	const elmHasSameStyle = Boolean(
		options.attributes?.style &&
		hasSameStyleKeys(elm, options.attributes?.style as IStyle)
	);

	return elmIsSame && elmHasSameStyle;
}
