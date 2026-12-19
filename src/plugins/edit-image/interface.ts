/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/edit-image
 */

import type { IDictionary } from 'jodit/types';

/**
 * The parts of `@jodit/image-editor`'s state the plugin reads
 */
export interface ImageEditorState {
	status: 'idle' | 'loading' | 'ready' | 'exporting' | 'error';
	source: {
		width: number;
		height: number;
		name: string | null;
		mimeType: string;
	} | null;
}

/**
 * An `ImageEditor` from `@jodit/image-editor`
 */
export interface ImageEditorInstance {
	readonly state: ImageEditorState;
	readonly store: {
		subscribe(listener: (state: ImageEditorState) => void): () => void;
	};
	update(patch: IDictionary): this;
	fromBlob(blob: Blob): Promise<this>;
	toBlob(options?: { type?: string; quality?: number }): Promise<Blob>;
	destroy(): void;
}

/**
 * The parts of the `@jodit/image-editor` module the plugin uses
 */
export interface ImageEditorModule {
	ImageEditor: new (props: IDictionary) => ImageEditorInstance;
	selectors: {
		selectCanUndo(state: ImageEditorState): boolean;
		selectCanRedo(state: ImageEditorState): boolean;
		selectOutputSize(
			state: ImageEditorState
		): { width: number; height: number } | null;
	};
}

export interface EditImageOptions {
	/**
	 * Where `@jodit/image-editor` loads from, as an ES module, the first time
	 * an image is edited
	 */
	editorUrl: string;

	/**
	 * Loads `@jodit/image-editor` in place of `editorUrl`, such as from your
	 * own bundle. The ES5 build can't load an ES module itself, so there the
	 * Edit image button shows only with this set.
	 *
	 * @example
	 * ```js
	 * Jodit.make('#editor', {
	 * 	editImage: {
	 * 		loadEditor: () => import('@jodit/image-editor')
	 * 	}
	 * });
	 * ```
	 */
	loadEditor: (() => Promise<ImageEditorModule>) | null;

	/**
	 * Passed to `new ImageEditor()`, such as `locales` and `locale`, `fonts`
	 * or `palette`
	 */
	editorOptions: IDictionary;

	/**
	 * The dialog's size
	 */
	dialogWidth: number | string;
	dialogHeight: number | string;
}
