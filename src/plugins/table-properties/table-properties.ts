/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:plugins/table-properties/README.md]]
 * @packageDocumentation
 * @module plugins/table-properties
 */

import type { Table } from 'jodit/modules/table/table';
import { watch } from 'jodit/core/decorators/watch/watch';
import { Dom } from 'jodit/core/dom/dom';
import { pluginSystem } from 'jodit/core/global';
import { markOwner } from 'jodit/core/helpers/utils/utils';
import { Plugin } from 'jodit/core/plugin/plugin';
import { Button } from 'jodit/core/ui/button';
import { focusFormField } from 'jodit/core/ui/helpers/focus-form-field';
import { Icon } from 'jodit/core/ui/icon';

import type { Changes, Field, Values } from './interface';
import { createForm } from './ui/form';
import { readTable, tableFields, writeTable } from './properties';
import tableIcon from './table.svg';

/**
 * A dialog for the size, alignment, borders and background of a table. The cell
 * popup's button opens it:
 *
 * ```javascript
 * editor.events.fire('openTableProperties', table);
 * ```
 */
export class tableProperties extends Plugin {
	/** @override */
	protected override afterInit(): void {}

	/** @override */
	protected override beforeDestruct(): void {}

	/** Shows the button in the cell popup */
	@watch(':canEditTable')
	protected onCanEditTable(): boolean {
		return true;
	}

	@watch(':openTableProperties')
	protected openTable(table: HTMLTableElement): void {
		this.open(
			table,
			'Table properties',
			tableFields,
			readTable(this.j, table),
			changes => writeTable(this.j, table, changes)
		);
	}

	private open(
		table: HTMLTableElement,
		title: string,
		fields: Field[][],
		values: Values,
		write: (changes: Changes) => void
	): void {
		const { j } = this;

		if (j.o.readonly) {
			return;
		}

		const range = j.s.range.cloneRange();
		const tableModule = j.getInstance<Table>('Table', j.o);
		const [cell] = tableModule.getAllSelectedCells();

		const dialog = j.dlg({
			minWidth: Math.min(400, screen.width),
			buttons: ['dialog.close'],
			// They would repeat the fields' labels
			showTooltip: false
		});

		const isEditable = (): boolean =>
			!j.o.readonly && Dom.isOrContains(j.editor, table);

		const form = createForm(j, dialog, fields, values, changes => {
			if (isEditable()) {
				write(changes);
				j.synchronizeValues();
			}

			dialog.close();
		});

		const apply = Button(j, 'ok', 'Apply', 'primary');
		const cancel = Button(j, 'cancel', 'Cancel');

		apply.onAction(() => form.submit());
		cancel.onAction(() => dialog.close());

		dialog.setHeader(j.i18n(title));
		dialog.setContent(form);
		dialog.setFooter([cancel, apply]);
		markOwner(j, dialog.container);

		// The dialog fires `afterClose` on its own emitter, not the editor's
		dialog.e.on(dialog, 'afterClose', () => {
			if (j.isInDestruct) {
				return;
			}

			[form, apply, cancel].forEach(elm => elm.destruct());

			if (!isEditable()) {
				return;
			}

			// Marked cells show the mark in place of their border
			tableModule
				.getAllSelectedCells()
				.forEach(cell => tableModule.removeSelection(cell));

			if (Dom.isOrContains(table, range.startContainer)) {
				j.s.selectRange(range);
			} else if (cell) {
				j.s.setCursorIn(cell);
			}
		});

		dialog.open(true, true);
		focusFormField(dialog.container);
	}
}

Icon.set('tableProperties', tableIcon);

pluginSystem.add('tableProperties', tableProperties);
