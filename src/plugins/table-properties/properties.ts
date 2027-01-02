/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/table-properties
 */

import type { IDictionary, IJodit } from 'jodit/types';
import { toArray } from 'jodit/core/helpers/array/to-array';
import { getAlignClasses } from 'jodit/core/helpers/utils/align';
import { attr } from 'jodit/core/helpers/utils/attr';

import type { Cell, Changes, Field, TableAlign, Values } from './interface';
import {
	changesBorder,
	readBorder,
	readStyles,
	readTableAlign,
	writeBorder,
	writeStyles,
	writeTableAlign
} from './styles';

// A blank line, like an empty field, for a style that isn't set
const NOT_SET: IDictionary<string> = { '': '' };

const border: Field[] = [
	{
		name: 'borderStyle',
		label: 'Border',
		options: {
			...NOT_SET,
			none: 'No border',
			solid: 'Solid',
			dashed: 'Dashed',
			dotted: 'Dotted'
		}
	},
	{ name: 'borderWidth', label: 'Width', property: 'border-top-width' },
	{ name: 'borderColor', label: 'Color', property: 'color' }
];

const background: Field = {
	name: 'background',
	label: 'Background',
	property: 'color'
};

/**
 * The fields of the dialog, row by row
 * @private
 */
export const tableFields: Field[][] = [
	[
		{ name: 'width', label: 'Width', property: 'width' },
		{ name: 'height', label: 'Height', property: 'height' }
	],
	[
		{
			name: 'align',
			label: 'Align',
			options: {
				...NOT_SET,
				left: 'Left',
				center: 'Center',
				right: 'Right'
			}
		},
		{
			name: 'display',
			label: 'Display',
			options: { inline: 'Inline', block: 'Block' }
		},
		background
	],
	border
];

const tableStyles: Parameters<typeof readStyles>[1] = {
	width: ['width', 'width'],
	height: ['height', 'height'],
	background: ['background-color', 'bgcolor']
};

const ownCells = (table: HTMLTableElement): Cell[] =>
	toArray(table.rows).flatMap(row => toArray(row.cells));

const blockAligns: IDictionary<TableAlign> = {
	left: 'blockLeft',
	right: 'blockRight'
};

/** @private */
export function readTable(j: IJodit, table: HTMLTableElement): Values {
	const align = readTableAlign(table, getAlignClasses(j, table));

	return {
		...readStyles([table], tableStyles),
		...readBorder(ownCells(table), table),
		align: align.replace('block', '').toLowerCase(),
		display: align in blockAligns ? 'inline' : 'block'
	};
}

/** @private */
export function writeTable(
	j: IJodit,
	table: HTMLTableElement,
	changes: Changes
): void {
	writeStyles([table], tableStyles, changes);

	if ('align' in changes || 'display' in changes) {
		const { align, display } = { ...readTable(j, table), ...changes };

		writeTableAlign(
			table,
			((display === 'block' && blockAligns[align!]) ||
				align) as TableAlign,
			getAlignClasses(j, table)
		);
	}

	// The cells draw most of a table's lines, and all of them when its borders
	// are collapsed
	if (changesBorder(changes)) {
		// The attribute is the outer line's width. Any but 0 gives the cells
		// 1px, and so does one without a number, as in `<table border>`
		const size = parseInt(attr(table, 'border') ?? '0', 10);
		const oldWidth = isNaN(size) ? 1 : size;

		attr(table, 'border', null);
		writeBorder(table, changes, oldWidth ? oldWidth + 'px' : '');
		ownCells(table).forEach(cell =>
			writeBorder(cell, changes, oldWidth ? '1px' : '')
		);
	}
}
