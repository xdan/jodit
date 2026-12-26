/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

describe('Attributes plugin', () => {
	function getEditor(value, options = {}) {
		const editor = getJodit({
			language: 'en',
			showXPathInStatusbar: true,
			history: { timeout: 0 },
			...options
		});

		editor.value = value;

		return editor;
	}

	// Right click on the tag `name` of the statusbar path
	function openFromPath(editor, element, name) {
		editor.s.setCursorIn(element);

		const item = Array.from(
			editor.container.querySelectorAll(
				'.jodit-status-bar .jodit-xpath .jodit-xpath__item a'
			)
		).find(a => a.textContent === name);

		expect(item).is.not.undefined;

		const pos = Jodit.modules.Helpers.position(item);

		simulateEvent('contextmenu', 0, item, o => {
			Object.assign(o, {
				clientX: pos.left + 10,
				clientY: pos.top + 10
			});
		});

		const menu = getOpenedPopup(editor);
		expect(menu).is.not.null;

		clickButton('attributes', menu);

		return getDialog(editor);
	}

	function getDialog(editor) {
		const dialog = getOpenedDialog(editor);
		expect(dialog).is.not.null;

		return dialog;
	}

	function rows(dialog) {
		return Array.from(
			dialog.querySelectorAll('.jodit-ui-attributes-form__row')
		);
	}

	function readRows(dialog) {
		return rows(dialog).map(row => [
			row.querySelector('.jodit-ui-attributes-form__name').value,
			row.querySelector('.jodit-ui-attributes-form__value').value
		]);
	}

	function setRow(row, name, value) {
		row.querySelector('.jodit-ui-attributes-form__name').value = name;
		row.querySelector('.jodit-ui-attributes-form__value').value = value;
	}

	function addRow(dialog, name, value) {
		simulateEvent(
			'click',
			dialog.querySelector('.jodit-ui-attributes-form__add')
		);

		const all = rows(dialog);
		setRow(all[all.length - 1], name, value);
	}

	function apply(dialog) {
		clickButton('ok', dialog);
	}

	describe('Context menu of the statusbar path', () => {
		it('Should have an Attributes action for an element', () => {
			const editor = getEditor('<p>Simple <a href="#top">text</a></p>');

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('a'),
				'a'
			);

			expect(readRows(dialog)).deep.equals([['href', '#top']]);
			expect(
				dialog.querySelector('.jodit-dialog__header').textContent
			).contains('<a>');
		});

		it('Should open the dialog for a parent of the cursor', () => {
			const editor = getEditor(
				'<p id="first" class="intro">Simple <strong>text</strong></p>'
			);

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('strong'),
				'p'
			);

			expect(readRows(dialog)).deep.equals([
				['id', 'first'],
				['class', 'intro']
			]);
		});

		it('Should keep the actions of the xpath plugin first', () => {
			const editor = getEditor('<p>Simple <span>text</span></p>');
			const span = editor.editor.querySelector('span');

			openFromPath(editor, span, 'span');

			// The dialog is open, close it and use Remove from a new menu
			getOpenedDialog(editor).component.close();

			editor.s.setCursorIn(span);
			const item = Array.from(
				editor.container.querySelectorAll('.jodit-xpath__item a')
			).find(a => a.textContent === 'span');

			simulateEvent('contextmenu', 0, item);
			const menu = getOpenedPopup(editor);

			simulateEvent('click', menu.querySelector('button'));
			expect(editor.value).equals('<p>Simple </p>');
		});
	});

	describe('Apply', () => {
		it('Should change, add and remove attributes', () => {
			const editor = getEditor(
				'<p>Simple <a href="#top" title="Top">text</a></p>'
			);

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('a'),
				'a'
			);

			const [href, title] = rows(dialog);
			setRow(href, 'href', '#bottom');
			simulateEvent(
				'click',
				title.querySelector('.jodit-ui-attributes-form__remove')
			);
			addRow(dialog, 'data-id', '12');
			addRow(dialog, 'style', 'color: red');

			apply(dialog);

			expect(editor.value).equals(
				'<p>Simple <a href="#bottom" data-id="12" style="color: red">text</a></p>'
			);
		});

		it('Should ignore the rows without a name', () => {
			const editor = getEditor('<p id="first">Simple text</p>');

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('p'),
				'p'
			);

			addRow(dialog, '  ', 'value');
			apply(dialog);

			expect(editor.value).equals('<p id="first">Simple text</p>');
		});

		it('Should refuse an invalid name and change nothing', () => {
			const editor = getEditor('<p id="first">Simple text</p>');

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('p'),
				'p'
			);

			setRow(rows(dialog)[0], 'id', 'second');
			addRow(dialog, 'not valid', '1');
			apply(dialog);

			expect(editor.value).equals('<p id="first">Simple text</p>');
			expect(getOpenedDialog(editor)).equals(dialog);
		});

		it('Should be undone in one step', () => {
			const editor = getEditor('<p id="first">Simple text</p>');

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('p'),
				'p'
			);

			setRow(rows(dialog)[0], 'id', 'second');
			addRow(dialog, 'lang', 'fr');
			apply(dialog);

			expect(editor.value).equals(
				'<p id="second" lang="fr">Simple text</p>'
			);

			editor.execCommand('undo');
			expect(editor.value).equals('<p id="first">Simple text</p>');
		});
	});

	describe('Event handler attributes', () => {
		it('Should be refused while clean-html removes them', () => {
			const editor = getEditor('<p>Simple text</p>');

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('p'),
				'p'
			);

			addRow(dialog, 'onclick', 'alert(1)');
			apply(dialog);

			expect(editor.value).equals('<p>Simple text</p>');
			expect(getOpenedDialog(editor)).equals(dialog);
		});

		it('Should be refused when only onerror is removed', () => {
			const editor = getEditor('<p>Simple text</p>', {
				cleanHTML: { removeEventAttributes: false }
			});

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('p'),
				'p'
			);

			addRow(dialog, 'onerror', 'alert(1)');
			apply(dialog);

			expect(editor.value).equals('<p>Simple text</p>');
		});

		it('Should be accepted when clean-html keeps them', () => {
			const editor = getEditor('<p>Simple text</p>', {
				cleanHTML: { removeEventAttributes: false }
			});

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('p'),
				'p'
			);

			addRow(dialog, 'onclick', 'go()');
			apply(dialog);

			expect(editor.value).equals('<p onclick="go()">Simple text</p>');
		});

		it('Should leave one that is already there as it is', () => {
			const editor = getEditor('<p>Simple text</p>', {
				cleanHTML: { removeEventAttributes: false }
			});

			editor.editor.firstChild.setAttribute('onclick', 'go()');

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('p'),
				'p'
			);

			expect(readRows(dialog)).deep.equals([['onclick', 'go()']]);

			editor.o.cleanHTML.removeEventAttributes = true;
			addRow(dialog, 'lang', 'fr');
			apply(dialog);

			expect(editor.editor.firstChild.getAttribute('lang')).equals('fr');
		});
	});

	describe('Enter key', () => {
		it('Should apply the attributes and close the dialog', () => {
			const editor = getEditor('<p id="first">Simple text</p>');

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('p'),
				'p'
			);

			setRow(rows(dialog)[0], 'id', 'second');

			simulateEvent(
				'keydown',
				dialog.querySelector('.jodit-ui-attributes-form__value'),
				e => {
					Object.assign(e, { key: Jodit.constants.KEY_ENTER });
				}
			);

			expect(editor.value).equals('<p id="second">Simple text</p>');
			expect(getOpenedDialog(editor)).is.null;
		});
	});

	describe('Selection', () => {
		const markers = editor =>
			editor.editor.querySelectorAll('[data-jodit-selection_marker]');

		it('Should leave no marker after Apply and put the caret back', () => {
			const editor = getEditor('<p>Simple <a href="#top">text</a></p>');
			const a = editor.editor.querySelector('a');

			const dialog = openFromPath(editor, a, 'a');
			setRow(rows(dialog)[0], 'href', '#bottom');
			apply(dialog);

			expect(getOpenedDialog(editor)).is.null;
			expect(markers(editor).length).equals(0);
			expect(editor.editor.innerHTML).equals(
				'<p>Simple <a href="#bottom">text</a></p>'
			);
			expect(editor.s.isCollapsed()).is.true;
			expect(Jodit.modules.Dom.isOrContains(a, editor.s.current())).is
				.true;
		});

		it('Should leave no marker after Cancel', () => {
			const editor = getEditor('<p>Simple <a href="#top">text</a></p>');

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('a'),
				'a'
			);

			clickButton('cancel', dialog);

			expect(getOpenedDialog(editor)).is.null;
			expect(markers(editor).length).equals(0);
			expect(editor.editor.innerHTML).equals(
				'<p>Simple <a href="#top">text</a></p>'
			);
		});

		it('Should leave no marker after a refused Apply and a close', () => {
			const editor = getEditor('<p id="first">Simple text</p>');

			const dialog = openFromPath(
				editor,
				editor.editor.querySelector('p'),
				'p'
			);

			addRow(dialog, 'not valid', '1');
			apply(dialog);
			expect(getOpenedDialog(editor)).equals(dialog);

			dialog.component.close();

			expect(markers(editor).length).equals(0);
		});

		it('Should not nest markers when opened twice in a row', () => {
			const editor = getEditor('<p id="first">Simple text</p>');
			const p = editor.editor.querySelector('p');

			openFromPath(editor, p, 'p');
			editor.e.fire('openAttributesDialog', p);
			getOpenedDialog(editor).component.close();

			expect(markers(editor).length).equals(0);
		});
	});

	describe('Attributes button', () => {
		it('Should open the dialog for the element of the cursor', () => {
			const editor = getEditor('<p>Simple <em lang="en">text</em></p>', {
				buttons: ['attributes']
			});

			editor.s.setCursorIn(editor.editor.querySelector('em'));
			clickButton('attributes', editor);

			expect(readRows(getDialog(editor))).deep.equals([['lang', 'en']]);
		});
	});

	describe('openAttributesDialog event', () => {
		it('Should not open the dialog for the editor itself', () => {
			const editor = getEditor('<p>Simple text</p>');
			const before = getOpenedDialog(editor);

			editor.e.fire('openAttributesDialog', editor.editor);

			expect(getOpenedDialog(editor)).equals(before);
		});
	});
});
