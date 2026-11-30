/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/edit-image
 */

import type { IControlType, IJodit } from 'jodit/types';
import { Dom } from 'jodit/core/dom/dom';
import { isString } from 'jodit/core/helpers/checker/is-string';
import { Config } from 'jodit/config';

// The button goes in the image popup's list
import 'jodit/plugins/inline-popup/config/config';

import type { EditImageOptions } from './interface';

declare module 'jodit/config' {
	interface Config {
		/**
		 * Editing an image in place with `@jodit/image-editor`, from the image
		 * popup's Edit image button. The result is uploaded through `uploader`.
		 */
		editImage: EditImageOptions;
	}
}

Config.prototype.editImage = {
	editorUrl:
		'https://cdn.jsdelivr.net/npm/@jodit/image-editor@0.2.5/dist/jodit-image-editor.es2021.min.js',
	loadEditor: null,
	editorOptions: {},
	dialogWidth: '85%',
	dialogHeight: '85%'
};

const img = Config.prototype.popup.img as Array<IControlType | string>;

img.splice(
	img.findIndex(button => !isString(button) && button.name === 'pencil') + 1,
	0,
	{
		name: 'editImage',
		icon: 'crop',
		tooltip: 'Edit image',
		// Asks the plugin, so the button goes when it's disabled
		isVisible: (editor: IJodit): boolean =>
			editor.e.fire('canEditImage') === true,
		exec: (editor: IJodit, image): void => {
			if (Dom.isTag(image, 'img')) {
				editor.e.fire('editImage', image);
			}
		}
	} as IControlType
);
