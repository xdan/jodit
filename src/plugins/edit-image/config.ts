/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/edit-image
 */

import { Config } from 'jodit/config';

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
