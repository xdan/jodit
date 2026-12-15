/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */
describe('Focus test', () => {
	describe('Enable autofocus', () => {
		it('Should set focus inside editor after init', () => {
			const editor = getJodit({
				autofocus: true,
				history: {
					defaultTimeout: 0
				}
			});

			expect(editor.ew.getSelection().getRangeAt(0).startContainer).eq(
				editor.editor
			);
		});

		// https://github.com/xdan/jodit/issues/1896
		it('Should leave the focus in a field outside the editor that has it', () => {
			const input = document.createElement('input');
			document.body.appendChild(input);

			try {
				input.focus();
				getJodit({ autofocus: true });

				expect(document.activeElement).eq(input);
			} finally {
				input.remove();
			}
		});

		describe('Cursor position', () => {
			describe('By default', () => {
				it('Should set cursor after content', () => {
					const area = appendTestArea();

					area.value = '<p>test <span>text</span></p>';

					const editor = getJodit(
						{
							autofocus: true,
							history: {
								defaultTimeout: 0
							}
						},
						area
					);

					editor.s.insertHTML('pop');

					expect(editor.value).eq('<p>test <span>textpop</span></p>');
				});
			});

			describe('In the start', () => {
				it('Should set cursor before content', () => {
					const area = appendTestArea();

					area.value = '<p>test <span>text</span></p>';

					const editor = getJodit(
						{
							autofocus: true,
							cursorAfterAutofocus: 'start',
							history: {
								defaultTimeout: 0
							}
						},
						area
					);

					editor.s.insertHTML('pop');

					expect(editor.value).eq('<p>poptest <span>text</span></p>');
				});
			});
		});

		// https://github.com/xdan/jodit/issues/1654
		describe('With a delay', () => {
			let timers;

			beforeEach(() => {
				timers = mockTimers();
			});

			afterEach(() => {
				timers.cleanup();
			});

			const getDelayedJodit = value => {
				const area = appendTestArea();
				area.value = value;

				return getJodit({ autofocus: true, defaultTimeout: 100 }, area);
			};

			it('Should set cursor after content once the delay has passed', () => {
				const editor = getDelayedJodit('<p>first</p><p>second</p>');

				timers.delay(300);
				editor.s.insertHTML('pop');

				expect(editor.value).eq('<p>first</p><p>secondpop</p>');
			});

			it('Should keep the caret where a click put it during the delay', () => {
				const editor = getDelayedJodit('<p>fi|rst</p><p>second</p>');

				simulateEvent('mousedown', editor.editor.firstChild);
				setCursorToChar(editor);
				timers.delay(300);
				editor.s.insertHTML('pop');

				expect(editor.value).eq('<p>fipoprst</p><p>second</p>');
			});

			it('Should keep a selection made with the keyboard during the delay', () => {
				const editor = getDelayedJodit('<p>f|irs|t</p><p>second</p>');

				simulateEvent(
					'keydown',
					Jodit.KEY_LEFT,
					editor.editor,
					options => {
						options.shiftKey = true;
					}
				);
				setCursorToChar(editor);
				timers.delay(300);

				expect(editor.s.sel.toString()).eq('irs');
			});

			for (const inside of [true, false]) {
				it(`Should respect focus ${inside ? 'inside' : 'outside'} an editor in a shadow root`, () => {
					const root = appendTestDiv().attachShadow({ mode: 'open' });
					const area = document.createElement('textarea');
					const input = document.createElement('input');
					root.append(area, input);
					area.value = '<p>first</p><p>second</p>';

					const editor = getJodit(
						{
							autofocus: true,
							defaultTimeout: 100,
							shadowRoot: root
						},
						area
					);
					(inside ? editor.editor : input).focus();
					timers.delay(300);

					if (inside) {
						expect(editor.s.range.startContainer).eq(
							editor.editor.lastChild.firstChild
						);
						expect(editor.s.range.startOffset).eq(6);
					} else {
						expect(root.activeElement).eq(input);
					}
				});
			}

			// https://github.com/xdan/jodit/issues/1896
			it('Should leave the focus in a field outside the editor that takes it during the delay', () => {
				const input = document.createElement('input');
				document.body.appendChild(input);

				try {
					getDelayedJodit('<p>first</p><p>second</p>');
					input.focus();
					timers.delay(300);

					expect(document.activeElement).eq(input);
				} finally {
					input.remove();
				}
			});
		});

		// https://github.com/xdan/jodit/issues/1654
		describe('With a delay in iframe mode', () => {
			it('Should keep the caret where a click put it during the delay', async () => {
				unmockPromise();

				const area = appendTestArea();
				area.value = '<p>fi|rst</p><p>second</p>';

				const editor = await new Promise(resolve => {
					getJodit(
						{
							autofocus: true,
							defaultTimeout: 100,
							iframe: true,
							events: { afterConstructor: resolve }
						},
						area
					);
				});

				simulateEvent('mousedown', editor.editor.firstChild);
				setCursorToChar(editor);
				await delay(400);
				editor.s.insertHTML('pop');

				expect(editor.value).eq('<p>fipoprst</p><p>second</p>');
			});
		});
	});

	describe('Save cursor position after blur', () => {
		describe('Enable', () => {
			it('Should append special markers on selection range', () => {
				const editor = getJodit();
				editor.value = '<p>t|es|t</p>';
				setCursorToChar(editor);
				simulateEvent('blur', editor);

				expect(
					editor.editor.querySelectorAll(
						'span[data-jodit-selection_marker]'
					).length
				).eq(2);

				expect(
					sortAttributes(editor.getNativeEditorValue()).replace(
						/[0-9]+_[0-9]+/g,
						''
					)
				).eq(
					'<p>t' +
						'<span data-jodit-selection_marker="start" data-jodit-temp="true" id="jodit-selection_marker_" style="display:none;line-height:0"></span>' +
						'es' +
						'<span data-jodit-selection_marker="end" data-jodit-temp="true" id="jodit-selection_marker_" style="display:none;line-height:0"></span>' +
						't</p>'
				);
			});
		});

		// https://github.com/xdan/jodit/issues/1514
		describe('Focus coming back', () => {
			it('Should keep the caret where a click put it', () => {
				const editor = getJodit();
				editor.value = '<p>t|es|t</p><p>second</p>';
				setCursorToChar(editor);
				simulateEvent('blur', editor);

				const second = editor.editor.lastChild;

				// Chrome places the caret for the click before focus fires
				simulateEvent('mousedown', second);
				editor.s.setCursorIn(second.firstChild);
				simulateEvent('focus', editor);

				expect(
					editor.editor.querySelectorAll(
						'span[data-jodit-selection_marker]'
					).length
				).eq(0);
				expect(editor.s.range.startContainer).eq(second.firstChild);
				expect(editor.s.range.collapsed).is.true;
			});

			it('Should restore the selection when it comes back without a click', () => {
				const editor = getJodit();
				editor.value = '<p>t|es|t</p><p>second</p>';
				setCursorToChar(editor);
				simulateEvent('blur', editor);
				simulateEvent('focus', editor);

				expect(editor.s.sel.toString()).eq('es');
			});
		});

		describe('Disable', () => {
			it('Should not append special markers on selection range', () => {
				const editor = getJodit({
					saveSelectionOnBlur: false
				});
				editor.value = '<p>t|es|t</p>';
				setCursorToChar(editor);
				simulateEvent('blur', editor);

				expect(
					editor.editor.querySelectorAll(
						'span[data-jodit-selection_marker]'
					).length
				).eq(0);
			});
		});
	});

	describe('Multiple editors in source mode', () => {
		// https://github.com/xdan/jodit/issues/1356
		it('Should not steal focus when another editor switches to source mode programmatically', () => {
			const editor1 = getJodit({
				defaultMode: Jodit.MODE_SOURCE,
				history: { defaultTimeout: 0 }
			});
			const editor2 = getJodit({
				history: { defaultTimeout: 0 }
			});

			const mirror1 = editor1.container.querySelector(
				'textarea.jodit-source__mirror'
			);
			expect(mirror1).is.not.null;

			// the user works in the first editor's source area
			mirror1.focus();
			expect(document.activeElement).equals(mirror1);

			// the second editor switches to source mode programmatically
			// (e.g. a Vue/React wrapper re-render) — it must not pull
			// the focus out of the first editor
			editor2.setMode(Jodit.MODE_SOURCE);

			expect(document.activeElement).equals(mirror1);
		});

		it('Should not cause focus competition when switching between editors', () => {
			const editor1 = getJodit({
				defaultMode: Jodit.MODE_SOURCE,
				history: { defaultTimeout: 0 }
			});
			const editor2 = getJodit({
				defaultMode: Jodit.MODE_SOURCE,
				history: { defaultTimeout: 0 }
			});

			const mirror1 = editor1.container.querySelector(
				'textarea.jodit-source__mirror'
			);
			const mirror2 = editor2.container.querySelector(
				'textarea.jodit-source__mirror'
			);

			expect(mirror1).is.not.null;
			expect(mirror2).is.not.null;

			// Focus editor 1
			simulateEvent('focus', mirror1);
			expect(editor1.editorIsActive).is.true;

			// Focus editor 2 (should blur editor 1)
			simulateEvent('blur', mirror1);
			simulateEvent('focus', mirror2);

			expect(editor2.editorIsActive).is.true;
			expect(editor1.editorIsActive).is.false;
		});

		it('Should not call s.restore() when in source mode on focus', () => {
			const editor = getJodit({
				history: { defaultTimeout: 0 }
			});

			// Set some content and save selection in WYSIWYG mode
			editor.value = '<p>test</p>';
			editor.s.setCursorIn(editor.editor.firstChild);

			// Switch to source mode
			editor.setMode(Jodit.MODE_SOURCE);

			// Manually insert markers into WYSIWYG area to simulate leftover state
			const marker = editor.c.element('span', {
				'data-jodit-selection_marker': 'start',
				'data-jodit-temp': 'true',
				style: 'display:none;line-height:0'
			});
			editor.editor.appendChild(marker);

			expect(
				editor.editor.querySelectorAll(
					'span[data-jodit-selection_marker]'
				).length
			).eq(1);

			const mirror = editor.container.querySelector(
				'textarea.jodit-source__mirror'
			);

			// Focus the source textarea
			simulateEvent('focus', mirror);

			// Markers should still be in DOM (restore() was not called)
			expect(
				editor.editor.querySelectorAll(
					'span[data-jodit-selection_marker]'
				).length
			).eq(1);
		});
	});
});
