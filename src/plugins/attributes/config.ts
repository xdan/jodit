/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/attributes
 */

import type { IControlType, IJodit } from 'jodit/types';
import { Dom } from 'jodit/core/dom/dom';
import { Icon } from 'jodit/core/ui/icon';
import { Config } from 'jodit/config';

import attributesIcon from './attributes.svg';

Icon.set('attributes', attributesIcon);

Config.prototype.controls.attributes = {
	tooltip: 'Attributes',
	exec(editor: IJodit, current): void {
		const element = Dom.isElement(current)
			? current
			: Dom.up(current, Dom.isElement, editor.editor);

		if (element && element !== editor.editor) {
			editor.e.fire('openAttributesDialog', element);
		}
	}
} as IControlType;
