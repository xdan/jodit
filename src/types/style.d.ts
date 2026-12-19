/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module types
 */

import type { HTMLTagNames, IDictionary } from './types';
import { IJodit } from './jodit';

export type StyleValue = number | string | null | undefined;

export type IStyle = IDictionary<StyleValue>;
export type IAttributes = {
	[K in string]: IStyle | string | number | boolean | null;
};

export interface IStyleOptions {
	element?: HTMLTagNames;
	attributes?: IAttributes;
	defaultTag?: HTMLTagNames;
	/**
	 * Tags the element takes the place of: the selection is taken out of
	 * them first, as subscript and superscript take each other's place
	 */
	exclude?: HTMLTagNames[];
	/**
	 * Tags that mean the same as the element, such as `b` for `strong`:
	 * text inside them already has the style, so the commit removes them
	 * as it removes the element
	 */
	sameAs?: HTMLTagNames[];
	hooks?: {
		beforeWrapList?(
			mode: CommitMode,
			li: HTMLElement,
			style: ICommitStyle
		): void;
		afterWrapList?(
			mode: CommitMode,
			li: HTMLElement,
			style: ICommitStyle
		): void;
		beforeToggleList?(
			mode: CommitMode,
			style: ICommitStyle,
			list: HTMLElement
		): void | CommitMode;
		beforeUnwrapList?(
			mode: 'unwrap' | 'replace',
			list: HTMLElement,
			style: ICommitStyle
		): void | HTMLElement;
		afterToggleList?(
			mode: CommitMode,
			list: HTMLElement,
			style: ICommitStyle
		): void;
		afterToggleAttribute?(
			mode: CommitMode,
			elm: HTMLElement,
			key: string,
			value?: string | number | null | boolean
		): void;
	};
}

export interface ICommitStyle {
	isApplied(elm: HTMLElement, key: string): boolean;

	setApplied(elm: HTMLElement, key: string): void;

	readonly elementIsList: boolean;

	readonly element: HTMLTagNames;

	/**
	 * The element and the tags that mean the same (options.sameAs)
	 */
	readonly elementTags: Set<HTMLTagNames>;

	/**
	 * New element is block
	 */
	readonly elementIsBlock: boolean;

	/**
	 * The commit applies the tag change
	 */
	readonly isElementCommit: boolean;

	readonly defaultTag: HTMLTagNames;

	readonly elementIsDefault: Boolean;
	readonly options: IStyleOptions;

	apply(jodit: IJodit): void;
}

export type CommitMode =
	'initial' | 'wrap' | 'unwrap' | 'change' | 'unset' | 'replace';
