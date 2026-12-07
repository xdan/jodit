/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/table-properties
 */

import type { IControlType, IJodit } from 'jodit/types';
import { Dom } from 'jodit/core/dom/dom';
import { Icon } from 'jodit/core/ui/icon';
import { Config } from 'jodit/config';

// The button goes in the cell popup's list
import 'jodit/plugins/inline-popup/config/config';

import tableIcon from './table.svg';

Icon.set('tableProperties', tableIcon);

const { controls, popup } = Config.prototype;

controls.tableProperties = {
	tooltip: 'Table properties',
	// Asks the plugin, so the button goes when it's disabled
	isVisible: (editor: IJodit): boolean =>
		editor.e.fire('canEditTable') === true,
	exec: (editor: IJodit, table): void => {
		if (Dom.isTag(table, 'table')) {
			editor.e.fire('openTableProperties', table);
		}
	}
} as IControlType;

const cells = popup.cells as Array<IControlType | string>;

cells.splice(cells.indexOf('\n'), 0, 'tableProperties');
