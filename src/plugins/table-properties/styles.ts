/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/table-properties
 */

import type { HAlignClasses, Nullable } from 'jodit/types';
import { alignClassSets, clearHAlign } from 'jodit/core/helpers/utils/align';
import { attr } from 'jodit/core/helpers/utils/attr';
import { cssInline } from 'jodit/core/helpers/utils/css';

import type { Cell, Changes, TableAlign, Values } from './interface';

/**
 * The value all the items share, or null when they differ
 * @private
 */
export function shared<T>(
	items: T[],
	read: (item: T) => string | null
): string | null {
	const values = items.map(read);
	return values.every(value => value === values[0])
		? (values[0] ?? '')
		: null;
}

/**
 * An inline style, or else the attribute older HTML has for it
 * @private
 */
export function readStyle(
	elm: HTMLElement,
	name: string,
	attribute?: string
): string {
	const old = (attribute && attr(elm, attribute)?.trim()) || '';

	return cssInline(elm, name) || (/^\d+$/.test(old) ? old + 'px' : old);
}

/**
 * Set an inline style, or remove it with an empty value, and the attribute
 * older HTML has for it
 * @private
 */
export function writeStyle(
	elm: HTMLElement,
	name: string,
	value: string,
	attribute?: string
): void {
	elm.style.setProperty(name, value);

	if (attribute) {
		attr(elm, attribute, null);
	}

	if (!attr(elm, 'style')) {
		attr(elm, 'style', null);
	}
}

/**
 * The fields that are a style of their own: its property, and the attribute
 * older HTML has for it
 */
type StyleFields = Record<string, [property: string, attribute?: string]>;

/** @private */
export const readStyles = (elms: HTMLElement[], fields: StyleFields): Values =>
	Object.fromEntries(
		Object.keys(fields).map(name => [
			name,
			shared(elms, elm => readStyle(elm, ...fields[name]))
		])
	);

/** @private */
export const writeStyles = (
	elms: HTMLElement[],
	fields: StyleFields,
	changes: Changes
): void =>
	Object.keys(fields).forEach(name => {
		if (name in changes) {
			const [property, attribute] = fields[name];

			elms.forEach(elm =>
				writeStyle(elm, property, changes[name], attribute)
			);
		}
	});

const ALIGNS = ['left', 'right', 'center', 'blockLeft', 'blockRight'] as const;

/**
 * Where the table sits. `left` and `right` have text beside the table, and
 * `blockLeft` and `blockRight` don't
 * @private
 */
export function readTableAlign(
	table: HTMLTableElement,
	classes: Nullable<HAlignClasses>
): string {
	const byClass = ALIGNS.find(align =>
		alignClassSets(classes?.[align]).some(set =>
			set.every(name => table.classList.contains(name))
		)
	);

	if (byClass) {
		return byClass;
	}

	const float = cssInline(table, 'float');

	if (float) {
		return float;
	}

	const left = cssInline(table, 'margin-left') === 'auto';
	const right = cssInline(table, 'margin-right') === 'auto';

	if (left || right) {
		return left && right ? 'center' : left ? 'blockRight' : 'blockLeft';
	}

	return attr(table, 'align')?.toLowerCase() ?? '';
}

/**
 * @private
 */
export function writeTableAlign(
	table: HTMLTableElement,
	align: TableAlign,
	classes: Nullable<HAlignClasses>
): void {
	clearHAlign(table, classes);

	const [set] = alignClassSets(classes?.[align || 'normal']);

	if (set) {
		table.classList.add(...set);
	}

	const isFloat = align === 'left' || align === 'right';
	const isBlock = align && !isFloat && !set;

	writeStyle(table, 'float', isFloat && !set ? align : '', 'align');
	writeStyle(
		table,
		'margin-left',
		isBlock ? (align === 'blockLeft' ? '0px' : 'auto') : ''
	);
	writeStyle(
		table,
		'margin-right',
		isBlock ? (align === 'blockRight' ? '0px' : 'auto') : ''
	);
}

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
const PARTS = ['Style', 'Width', 'Color'] as const;

type Side = (typeof SIDES)[number];
type Part = (typeof PARTS)[number];

const property = (side: Side, part: Part): string =>
	`border-${side}-${part.toLowerCase()}`;

const isNone = (style: string): boolean =>
	style === 'none' || style === 'hidden';

// What `border: solid` and the like give the parts they leave out
const UNSET = /^(medium|currentcolor|initial)$/i;

const readSides = (elms: HTMLElement[], part: Part): string | null =>
	shared(elms, elm =>
		shared([...SIDES], side => {
			const value = cssInline(elm, property(side, part));

			return isNone(value) ? 'none' : value.replace(UNSET, '');
		})
	);

/**
 * The border the cells share, or the table's own when they have none
 * @private
 */
export const readBorder = (cells: Cell[], table: HTMLTableElement): Values =>
	Object.fromEntries(
		PARTS.map(part => {
			const inner = readSides(cells, part);
			const outer = readSides([table], part);

			return [
				`border${part}`,
				inner === ''
					? outer
					: outer === '' || outer === inner
						? inner
						: null
			];
		})
	);

/**
 * Whether a border field is among the changes
 * @private
 */
export const changesBorder = (changes: Changes): boolean =>
	PARTS.some(part => `border${part}` in changes);

// The widths `border: none` and `border: 0` leave on a border that doesn't show
const HIDDEN_WIDTH = /^(medium|0px)$/;

/**
 * A border that shows keeps its width, unless that's among the changes. A new
 * one is solid and 1px, where the changes don't say
 * @param oldWidth - What the table's `border` attribute gives the element
 * @private
 */
export function writeBorder(
	elm: HTMLElement,
	changes: Changes,
	oldWidth: string
): void {
	const adds = PARTS.some(part => changes[`border${part}`]);

	// A `border` shorthand sets it too, and an image would hide the border
	writeStyle(elm, 'border-image', '');

	SIDES.forEach(side => {
		const read = (part: Part): string =>
			cssInline(elm, property(side, part));
		const write = (part: Part, value: string): void =>
			writeStyle(elm, property(side, part), value);

		const oldStyle = read('Style');
		const shows = oldStyle ? !isNone(oldStyle) : oldWidth !== '';

		if (shows) {
			write('Style', oldStyle || 'solid');
			write('Width', read('Width') || oldWidth);
		} else if (HIDDEN_WIDTH.test(read('Width'))) {
			write('Width', '');
		}

		PARTS.forEach(part => {
			const value = changes[`border${part}`];

			if (value !== undefined) {
				write(part, value);
			}
		});

		const style = read('Style');

		if (changes.borderStyle === '' || isNone(style)) {
			write('Width', '');
			write('Color', '');
			write('Style', style && 'none');
		} else if (!shows && adds) {
			write('Style', style || 'solid');

			if (changes.borderWidth !== '') {
				write('Width', read('Width') || '1px');
			}
		}
	});
}
