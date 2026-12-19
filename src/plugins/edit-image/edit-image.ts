/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:plugins/edit-image/README.md]]
 * @packageDocumentation
 * @module plugins/edit-image
 */

import type { IDialog, IJodit } from 'jodit/types';
import { IS_ES_MODERN } from 'jodit/core/constants';
import { watch } from 'jodit/core/decorators';
import { Dom } from 'jodit/core/dom/dom';
import { pluginSystem } from 'jodit/core/global';
import { attr } from 'jodit/core/helpers/utils/attr';
import { css } from 'jodit/core/helpers/utils/css';
import { Plugin } from 'jodit/core/plugin/plugin';
import { Button } from 'jodit/core/ui/button';

import './config';

import type { ImageEditorInstance, ImageEditorModule } from './interface';

import './edit-image.less';

// Formats a canvas can write; anything else is saved as PNG
const OUTPUT_TYPES = /^image\/(jpeg|png|webp)$/;

/**
 * Edits an image in place with `@jodit/image-editor`, from the image popup's
 * Edit image button, and uploads the result through `uploader`
 */
export class editImage extends Plugin {
	private dialog: IDialog | null = null;

	/** @override */
	protected afterInit(): void {}

	/**
	 * Whether the image popup shows the Edit image button: there's somewhere to
	 * upload the result, and a way to load the editor
	 */
	@watch(':canEditImage')
	protected onCanEditImage(): boolean {
		const { uploader, editImage } = this.j.o;

		return Boolean(
			(uploader.url ||
				uploader.customUploadFunction ||
				uploader.insertImageAsBase64URI) &&
			(IS_ES_MODERN || editImage.loadEditor)
		);
	}

	@watch(':editImage')
	protected async onEditImage(image: HTMLImageElement): Promise<void> {
		const { j } = this;
		const o = j.o.editImage;

		if (!this.isEditable(image)) {
			return;
		}

		const container = j.c.div(
			'jodit-edit-image',
			j.c.span('jodit-icon_loader')
		);

		const undo = Button(j, 'undo'),
			redo = Button(j, 'redo'),
			cancel = Button(j, 'cancel', 'Cancel'),
			save = Button(j, 'save', 'Save', 'primary');

		undo.state.tooltip = 'Undo';
		redo.state.tooltip = 'Redo';
		[undo, redo, save].forEach(button => (button.state.disabled = true));

		const dialog = j.dlg({
			buttons: ['fullsize', 'dialog.close']
		});

		dialog.setHeader(j.i18n('Edit image'));
		dialog.setContent(container);
		dialog.setFooter([
			[undo, redo],
			[cancel, save]
		]);
		dialog.setSize(o.dialogWidth, o.dialogHeight);

		let editor: ImageEditorInstance | null = null;

		dialog.e.on(dialog, 'afterClose', () => {
			editor?.destroy();
			editor = null;
			this.dialog = null;
		});

		cancel.onAction(() => dialog.close());
		undo.onAction(() => editor?.update({ history: { step: -1 } }));
		redo.onAction(() => editor?.update({ history: { step: 1 } }));

		this.dialog = dialog.open(true);

		try {
			const [blob, module] = await Promise.all([
				fetchImage(image.src).catch(() => {
					throw new Error(
						j.i18n('There was an error loading %s', image.src)
					);
				}),
				this.loadEditor()
			]);

			if (!dialog.isOpened) {
				return;
			}

			const { ImageEditor, selectors } = module;
			let saving = false;

			Dom.detach(container);

			editor = new ImageEditor({
				...o.editorOptions,
				container,
				state: {
					theme: j.o.theme === 'dark' ? 'dark' : 'light',
					...o.editorOptions.state,
					// The dialog's footer has the buttons
					showToolbar: false
				}
			});

			editor.store.subscribe(state => {
				undo.state.disabled = !selectors.selectCanUndo(state);
				redo.state.disabled = !selectors.selectCanRedo(state);
				save.state.disabled = saving || state.status !== 'ready';
			});

			save.onAction(async () => {
				if (saving || editor?.state.status !== 'ready') {
					return;
				}

				saving = true;
				save.state.disabled = true;

				await this.save(image, editor, module, dialog);

				saving = false;
				save.state.disabled = editor?.state.status !== 'ready';
			});

			await editor.fromBlob(blob);
		} catch (e) {
			if (dialog.isOpened) {
				dialog.close();
				j.alert((e as Error).message);
			}
		}
	}

	private isEditable(image: HTMLImageElement): boolean {
		return !this.j.o.readonly && Dom.isOrContains(this.j.editor, image);
	}

	private loadEditor(): Promise<ImageEditorModule> {
		const { loadEditor, editorUrl } = this.j.o.editImage;

		if (loadEditor) {
			return loadEditor();
		}

		// Read from the define, so the ES5 build has no `import()` in it
		return process.env.IS_ES_MODERN
			? import(/* webpackIgnore: true */ /* @vite-ignore */ editorUrl)
			: Promise.reject(new Error('Set editImage.loadEditor'));
	}

	private async save(
		image: HTMLImageElement,
		editor: ImageEditorInstance,
		{ selectors }: ImageEditorModule,
		dialog: IDialog
	): Promise<void> {
		const { j } = this;

		if (!this.isEditable(image)) {
			dialog.close();
			return;
		}

		const { source } = editor.state;
		const size = selectors.selectOutputSize(editor.state);
		const type =
			source && OUTPUT_TYPES.test(source.mimeType)
				? source.mimeType
				: 'image/png';

		try {
			const blob = await editor.toBlob({ type });
			const { baseurl, items } = await j.uploader.upload([
				new File([blob], fileName(image.src, type), { type })
			]);

			// `beforeUpload` can keep the file back
			if (!items?.length || !dialog.isOpened) {
				return;
			}

			// It can have changed during the upload
			if (this.isEditable(image)) {
				keepProportions(j, image, size);
				attr(image, 'src', baseurl + items[0].file);
				// They were the old image's sizes
				attr(image, 'srcset', null);
				attr(image, 'sizes', null);
				j.synchronizeValues();
			}

			dialog.close();
		} catch (e) {
			j.alert((e as Error).message);
		}
	}

	/** @override */
	protected beforeDestruct(): void {
		this.dialog?.close();
	}
}

function fetchImage(url: string): Promise<Blob> {
	return fetch(url).then(response => {
		if (!response.ok) {
			throw new Error(response.statusText);
		}

		return response.blob();
	});
}

// The original's name, with the extension of the type it's saved as
function fileName(url: string, type: string): string {
	const extension = type === 'image/jpeg' ? 'jpg' : type.split('/')[1];
	let name = 'image';

	if (/^https?:/.test(url)) {
		const last = new URL(url).pathname.split('/').pop() || '';

		try {
			name = decodeURIComponent(last) || name;
		} catch {
			name = last || name;
		}
	}

	return name.replace(/\.\w+$/, '') + '.' + extension;
}

// A crop or a turn changes the image's proportions, so a height it's given
// follows its width, rather than stretching it
function keepProportions(
	j: IJodit,
	image: HTMLImageElement,
	size: { width: number; height: number } | null
): void {
	const style = j.ew.getComputedStyle(image);
	const width = parseFloat(style.width);
	const height = parseFloat(style.height);

	if (!size || !width || !height) {
		return;
	}

	const newHeight = Math.round((width * size.height) / size.width);

	if (Math.abs(newHeight - height) <= 1) {
		return;
	}

	if (attr(image, 'height')) {
		attr(image, 'height', newHeight);
	}

	if (image.style.height && image.style.height !== 'auto') {
		css(image, 'height', newHeight);
	}
}

pluginSystem.add('editImage', editImage);
