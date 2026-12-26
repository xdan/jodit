/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/table-properties
 */

import type { HAlignClasses, IDictionary } from 'jodit/types';

export type Cell = HTMLTableCellElement;

/**
 * What the fields show, by field name. `null` when the cells differ
 */
export type Values = IDictionary<string | null>;

/**
 * The values of the fields that were changed. An empty one removes the style
 */
export type Changes = IDictionary<string>;

export type TableAlign = keyof HAlignClasses | '';

export interface Field {
	name: string;
	label: string;

	/**
	 * The CSS property a typed value has to suit
	 */
	property?: string;

	/**
	 * A list to choose from: the text for each value
	 */
	options?: IDictionary<string>;
}
