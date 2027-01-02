/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module selection
 */

import type {
	CommitMode,
	ICommitStyle,
	IDictionary,
	IJodit
} from 'jodit/types';
import { LIST_TAGS } from 'jodit/core/constants';
import { Dom } from 'jodit/core/dom/dom';
import { assert } from 'jodit/core/helpers/utils/assert';
import {
	extractSelectedPart,
	getSuitChild,
	getSuitParent,
	isInsideInvisibleElement,
	suitableClosest,
	toggleAttributes,
	toggleOrderedList,
	unwrapChildren,
	wrap,
	WRAP_NODES
} from 'jodit/core/selection/style/api';
import {
	CHANGE,
	INITIAL,
	REPLACE,
	UNSET,
	UNWRAP,
	WRAP
} from 'jodit/core/selection/style/constants';

export const states = {
	START: 'START',
	ELEMENT: 'ELEMENT',
	UNWRAP: 'UNWRAP',
	UNWRAP_CHILDREN: 'UNWRAP_CHILDREN',
	CHANGE: 'CHANGE',
	REPLACE_DEFAULT: 'REPLACE_DEFAULT',
	LIST: 'LIST',
	TOGGLE_LIST: 'TOGGLE_LIST',
	WRAP: 'WRAP',
	EXTRACT: 'EXTRACT',
	END: 'END'
} as const;

export interface IStyleTransactionValue {
	next: keyof typeof states;
	element: HTMLElement;
	style: ICommitStyle;
	jodit: IJodit;
	mode: CommitMode;
	collapsed: boolean;
}

type IStyleTransactions = IDictionary<
	IDictionary<(value: IStyleTransactionValue) => IStyleTransactionValue>,
	keyof typeof states
>;

export const transactions: IStyleTransactions = {
	[states.START]: {
		exec(value) {
			const { element, jodit, style, mode, collapsed } = value;

			if (
				!Dom.isContentEditable(element, jodit.editor) ||
				isInsideInvisibleElement(element, jodit.editor) ||
				(!collapsed && Dom.isEmptyContent(element))
			) {
				return { ...value, next: states.END };
			}

			const elm =
				getSuitParent(style, element, jodit.editor) ||
				getSuitChild(style, element);

			if (elm) {
				return { ...value, next: states.ELEMENT, element: elm };
			}

			const suit = suitableClosest(style, element, jodit.editor);

			if (style.elementIsList && Dom.isList(suit)) {
				return { ...value, next: states.LIST };
			}

			if (suit) {
				return {
					...value,
					next: states.EXTRACT
				};
			}

			return {
				...value,
				next: mode !== UNWRAP ? states.UNWRAP_CHILDREN : states.END
			};
		}
	},

	[states.LIST]: {
		exec(value) {
			const { element, jodit, mode } = value;

			if (
				mode !== INITIAL &&
				mode !== UNWRAP &&
				mode !== REPLACE &&
				mode !== CHANGE
			) {
				return { ...value, next: states.END };
			}

			const li = Dom.closest(element, 'li', jodit.editor);

			if (!li) {
				return { ...value, next: states.END };
			}

			const list = Dom.closest(element, LIST_TAGS, jodit.editor);

			if (list) {
				return { ...value, element: li, next: states.TOGGLE_LIST };
			}

			return {
				...value,
				next: states.END
			};
		}
	},

	[states.TOGGLE_LIST]: {
		exec(value) {
			return {
				...value,
				mode: toggleOrderedList(
					value.style,
					value.element,
					value.jodit,
					value.mode,
					value.collapsed
				),
				next: states.END
			};
		}
	},

	[states.EXTRACT]: {
		exec(value) {
			const { element, jodit, style } = value;

			const suit = suitableClosest(style, element, jodit.editor);
			assert(suit, 'This place should have an element');

			// If we're applying inline styles to a block element, don't split the block
			const isApplyingInlineStyle =
				!style.elementIsBlock && style.options.attributes?.style;
			const shouldNotSplitBlock =
				isApplyingInlineStyle && Dom.isBlock(suit);

			if (!shouldNotSplitBlock) {
				if (!style.elementIsBlock) {
					extractSelectedPart(suit, element, jodit);
				}

				return {
					...value,
					element: suit,
					next: states.ELEMENT
				};
			}

			// Create a new wrapper instead of splitting the block
			return {
				...value,
				next: states.WRAP
			};
		}
	},

	[states.UNWRAP_CHILDREN]: {
		exec(value) {
			const { element, style } = value;

			if (!unwrapChildren(style, element)) {
				return {
					...value,
					next: states.WRAP
				};
			}

			return {
				...value,
				mode: UNWRAP,
				next: states.END
			};
		}
	},

	[states.WRAP]: {
		exec(value) {
			const { element, jodit, style } = value;

			const wrapper = wrap(style, element, jodit);

			return {
				...value,
				next: style.elementIsList ? states.END : states.CHANGE,
				mode: WRAP,
				element: wrapper
			};
		}
	},

	[states.ELEMENT]: {
		exec(value) {
			const { style, element, jodit } = value;

			if (
				toggleAttributes(style, element, jodit, INITIAL, true) !==
				INITIAL
			) {
				return { ...value, next: states.CHANGE };
			}

			// Apply same color for anchor https://github.com/xdan/jodit/issues/936
			if (!Dom.isTag(element, style.elementTags)) {
				return { ...value, next: states.END };
			}

			return { ...value, next: states.UNWRAP };
		}
	},

	[states.CHANGE]: {
		exec(value) {
			const { style, element, jodit, mode } = value;

			const newMode = toggleAttributes(style, element, jodit, value.mode);

			if (
				mode !== WRAP &&
				newMode === UNSET &&
				!element.attributes.length &&
				Dom.isTag(element, style.elementTags)
			) {
				return { ...value, next: states.UNWRAP };
			}

			return { ...value, mode: newMode, next: states.END };
		}
	},

	[states.UNWRAP]: {
		exec(value) {
			const { element, style, jodit } = value;

			if (
				element.attributes.length &&
				Dom.isTag(element, style.elementTags)
			) {
				return { ...value, next: states.REPLACE_DEFAULT };
			}

			// Unwrapping a block inside a container (e.g. an h3 inside a div)
			// leaves bare inline content there: the wrapNodes plugin restores
			// paragraphs only at the editor root. Replace such a block with
			// the default tag instead.
			const parent = element.parentElement;

			if (
				style.elementIsBlock &&
				!style.elementIsDefault &&
				parent &&
				parent !== jodit.editor &&
				Dom.isBlock(parent) &&
				!Dom.isTag(parent, WRAP_NODES)
			) {
				return { ...value, next: states.REPLACE_DEFAULT };
			}

			Dom.unwrap(element);
			return { ...value, mode: UNWRAP, next: states.END };
		}
	},

	[states.REPLACE_DEFAULT]: {
		exec(value) {
			Dom.replace(
				value.element,
				value.style.defaultTag,
				value.jodit.createInside,
				true
			);
			return { ...value, mode: REPLACE, next: states.END };
		}
	},

	[states.END]: {
		exec(value) {
			return value;
		}
	}
};
