/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

describe('Edit image plugin', () => {
	// 4×2 pixels
	const PNG =
		'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAIAAADwyuo0AAAAEElEQVR4nGP4z8AARwzIHABvqgf5gNwAKAAAAABJRU5ErkJggg==';

	const uploader = {
		url: 'https://xdsoft.net/jodit/connector/index.php?action=fileUpload'
	};

	// Stands in for `@jodit/image-editor`, keeping what the plugin asks of it
	function fakeEditorModule(outputSize = { width: 4, height: 2 }) {
		const editors = [];

		class ImageEditor {
			constructor(props) {
				this.props = props;
				this.updates = [];
				this.listeners = [];
				this.state = {
					status: 'idle',
					source: null,
					canUndo: false,
					canRedo: false
				};
				this.store = {
					subscribe: listener => {
						this.listeners.push(listener);
						return () => {};
					}
				};

				editors.push(this);
			}

			set(state) {
				Object.assign(this.state, state);
				this.listeners.forEach(listener => listener(this.state));
			}

			fromBlob(blob) {
				this.blob = blob;
				this.set({
					status: 'ready',
					source: {
						width: 4,
						height: 2,
						name: null,
						mimeType: blob.type
					}
				});

				return Promise.resolve(this);
			}

			update(patch) {
				this.updates.push(patch);
				return this;
			}

			toBlob(options) {
				this.exported = options;
				return Promise.resolve(
					new Blob(['edited'], { type: options.type })
				);
			}

			destroy() {
				this.destroyed = true;
			}
		}

		return {
			editors,
			loadEditor: () =>
				Promise.resolve({
					ImageEditor,
					selectors: {
						selectCanUndo: state => state.canUndo,
						selectCanRedo: state => state.canRedo,
						selectOutputSize: () => outputSize
					}
				})
		};
	}

	async function until(check) {
		for (let i = 0; i < 200 && !check(); i += 1) {
			await delay(10);
		}

		expect(check()).is.ok;
	}

	function openPopup(editor) {
		editor.s.focus();
		simulateEvent('click', editor.editor.querySelector('img'));

		return getOpenedPopup(editor);
	}

	describe('Edit image button', () => {
		it('Should show only where the result can be uploaded', () => {
			[
				[{}, false],
				[{ uploader }, true],
				[{ uploader: { insertImageAsBase64URI: true } }, true],
				[{ uploader, disablePlugins: ['editImage'] }, false]
			].forEach(([options, shown]) => {
				const editor = getJodit(options);
				editor.value = `<p><img src="${PNG}" alt=""></p>`;

				expect(
					Boolean(getButton('editImage', openPopup(editor)))
				).equals(shown);
			});
		});

		it('Should come after Edit in the image popup', () => {
			const editor = getJodit({ uploader });
			editor.value = `<p><img src="${PNG}" alt=""></p>`;

			const edit = getButton('pencil', openPopup(editor)).closest(
				'.jodit-toolbar-button'
			);

			expect(
				edit.nextElementSibling.classList.contains(
					'jodit-toolbar-button_editImage'
				)
			).is.true;
		});
	});

	describe('Save', () => {
		it('Should upload the edited image and put it in place of the old one', async () => {
			const { editors, loadEditor } = fakeEditorModule();
			const editor = getJodit({ uploader, editImage: { loadEditor } });
			const original =
				'<p><img src="/tests/artio.jpg" alt="Artio" srcset="/tests/artio.jpg 1x, /tests/artio@2x.jpg 2x" sizes="50vw"></p>';

			editor.value = original;
			clickButton('editImage', openPopup(editor));

			await until(() => editors[0]?.state.status === 'ready');

			const [imageEditor] = editors;
			const dialog = getOpenedDialog(editor);

			expect(dialog.contains(imageEditor.props.container)).is.true;
			expect(imageEditor.props.state.showToolbar).is.false;
			expect(imageEditor.blob.type).equals('image/jpeg');

			clickButton('save', dialog);

			await until(() => imageEditor.destroyed);

			expect(imageEditor.exported).deep.equals({ type: 'image/jpeg' });
			expect(editor.value).equals(
				'<p><img src="https://xdsoft.net/jodit/files/artio.jpg" alt="Artio"></p>'
			);

			editor.execCommand('undo');
			expect(editor.value).equals(original);
		});

		it('Should save a format a canvas can not write as PNG', async () => {
			const { editors, loadEditor } = fakeEditorModule();
			const editor = getJodit({
				uploader,
				editImage: { loadEditor }
			});

			editor.value = `<p><img src="${PNG.replace('png', 'gif')}" alt=""></p>`;
			clickButton('editImage', openPopup(editor));

			await until(() => editors[0]?.state.status === 'ready');
			clickButton('save', getOpenedDialog(editor));
			await until(() => editors[0].destroyed);

			expect(editors[0].exported).deep.equals({ type: 'image/png' });
			expect(editor.value).equals(
				'<p><img src="https://xdsoft.net/jodit/files/image.png" alt=""></p>'
			);
		});

		it('Should give an image with a height the new proportions', async () => {
			const { editors, loadEditor } = fakeEditorModule({
				width: 2,
				height: 4
			});
			const editor = getJodit({ uploader, editImage: { loadEditor } });

			editor.value = `<p><img src="${PNG}" alt="" width="100" height="50"></p>`;
			clickButton('editImage', openPopup(editor));

			await until(() => editors[0]?.state.status === 'ready');
			clickButton('save', getOpenedDialog(editor));
			await until(() => editors[0].destroyed);

			expect(editor.value).equals(
				'<p><img src="https://xdsoft.net/jodit/files/image.png" alt="" width="100" height="200"></p>'
			);
		});

		it('Should keep a height that already fits', async () => {
			const { editors, loadEditor } = fakeEditorModule({
				width: 4,
				height: 2
			});
			const editor = getJodit({ uploader, editImage: { loadEditor } });

			editor.value = `<p><img src="${PNG}" alt="" style="width: 100px; height: 50px;"></p>`;
			clickButton('editImage', openPopup(editor));

			await until(() => editors[0]?.state.status === 'ready');
			clickButton('save', getOpenedDialog(editor));
			await until(() => editors[0].destroyed);

			expect(editor.value).equals(
				'<p><img src="https://xdsoft.net/jodit/files/image.png" alt="" style="width: 100px; height: 50px;"></p>'
			);
		});
	});

	describe('Read-only', () => {
		const original = `<p><img src="${PNG}" alt=""></p>`;

		// An upload that's pending needs real promises
		beforeEach(unmockPromise);

		async function openEditor() {
			const { editors, loadEditor } = fakeEditorModule();
			const uploads = [];
			const editor = getJodit({
				editImage: { loadEditor },
				uploader: {
					customUploadFunction: () =>
						new Promise(resolve => {
							uploads.push(() =>
								resolve({
									success: true,
									data: {
										baseurl: 'https://xdsoft.net/',
										files: ['new.png'],
										isImages: [true]
									}
								})
							);
						})
				}
			});

			editor.value = original;
			clickButton('editImage', openPopup(editor));
			await until(() => editors[0]?.state.status === 'ready');

			return { editor, uploads, imageEditor: editors[0] };
		}

		[
			[true, original],
			[false, '<p><img src="https://xdsoft.net/new.png" alt=""></p>']
		].forEach(([readonly, expected]) => {
			it(`Should ${readonly ? 'not ' : ''}change the image when the editor is ${readonly ? 'read-only' : 'editable'} once it's uploaded`, async () => {
				const { editor, uploads, imageEditor } = await openEditor();

				clickButton('save', getOpenedDialog(editor));
				await until(() => uploads.length);

				editor.setReadOnly(readonly);
				uploads[0]();
				await until(() => imageEditor.destroyed);

				expect(editor.value).equals(expected);
			});
		});

		it('Should not upload when the editor is read-only on Save', async () => {
			const { editor, uploads, imageEditor } = await openEditor();

			editor.setReadOnly(true);
			clickButton('save', getOpenedDialog(editor));
			await until(() => imageEditor.destroyed);

			expect(imageEditor.exported).is.undefined;
			expect(uploads).has.length(0);
			expect(editor.value).equals(original);
		});

		it('Should not open', () => {
			const editor = getJodit({ uploader, readonly: true });
			editor.value = original;

			editor.e.fire('editImage', editor.editor.querySelector('img'));

			expect(getOpenedDialog(editor)).is.null;
		});
	});

	describe('Cancel', () => {
		it('Should leave the image as it was', async () => {
			const { editors, loadEditor } = fakeEditorModule();
			const editor = getJodit({ uploader, editImage: { loadEditor } });
			const original = `<p><img src="${PNG}" alt=""></p>`;

			editor.value = original;
			clickButton('editImage', openPopup(editor));

			await until(() => editors[0]?.state.status === 'ready');
			clickButton('cancel', getOpenedDialog(editor));

			expect(editors[0].destroyed).is.true;
			expect(editors[0].exported).is.undefined;
			expect(editor.value).equals(original);
		});
	});

	describe('Undo and redo', () => {
		it('Should step through the image editor history', async () => {
			const { editors, loadEditor } = fakeEditorModule();
			const editor = getJodit({ uploader, editImage: { loadEditor } });

			editor.value = `<p><img src="${PNG}" alt=""></p>`;
			clickButton('editImage', openPopup(editor));

			await until(() => editors[0]?.state.status === 'ready');

			const [imageEditor] = editors;
			const dialog = getOpenedDialog(editor);

			expect(getButton('undo', dialog).hasAttribute('disabled')).is.true;

			imageEditor.set({ canUndo: true });

			expect(getButton('undo', dialog).hasAttribute('disabled')).is.false;
			expect(getButton('redo', dialog).hasAttribute('disabled')).is.true;

			clickButton('undo', dialog);

			expect(imageEditor.updates).deep.equals([
				{ history: { step: -1 } }
			]);
		});
	});

	describe('An image that can not be read', () => {
		it('Should say so and not open the editor', async () => {
			const { editors, loadEditor } = fakeEditorModule();
			const editor = getJodit({ uploader, editImage: { loadEditor } });

			editor.value = '<p><img src="/tests/missing.jpg" alt=""></p>';
			clickButton('editImage', openPopup(editor));

			await until(() =>
				/There was an error loading/.test(
					getOpenedDialog(editor)?.textContent
				)
			);

			expect(getOpenedDialog(editor).textContent).contains(
				'/tests/missing.jpg'
			);
			expect(editors).has.length(0);
		});
	});
});
