/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

// https://github.com/xdan/jodit/issues/1767
describe('Table properties plugin', () => {
	const table = (rows, attributes = ' style="border-collapse:collapse"') =>
		`<table${attributes}><tbody>${rows
			.map(cells => `<tr>${cells.join('')}</tr>`)
			.join('')}</tbody></table>`;

	const td = (text, style = '') =>
		style ? `<td style="${style}">${text}</td>` : `<td>${text}</td>`;

	const grid = (rows, columns, style) =>
		Array.from({ length: rows }, (_, i) =>
			Array.from({ length: columns }, (_, j) => td(`${i}${j}`, style))
		);

	const find = (editor, text) =>
		[...editor.editor.querySelectorAll('td, th')].find(
			cell => cell.textContent === text
		);

	function setValue(value, options = {}) {
		const editor = getJodit({ history: { timeout: 0 }, ...options });
		editor.value = value;
		return editor;
	}

	function open(editor) {
		const cell = find(editor, '00');

		editor.getInstance('Table').addSelection(cell);
		editor.e.fire('openTableProperties', cell.closest('table'));

		return getOpenedDialog(editor);
	}

	const field = (dialog, name) => dialog.querySelector(`[name="${name}"]`);

	const values = (dialog, ...names) =>
		names.map(name => field(dialog, name).value);

	function fill(dialog, changes) {
		Object.keys(changes).forEach(name => {
			const input = field(dialog, name);
			input.value = changes[name];
			simulateEvent('change', input);
		});
	}

	function change(editor, changes) {
		const dialog = open(editor);
		fill(dialog, changes);
		clickButton('ok', dialog);
	}

	const sortStyles = value =>
		(value || '')
			.split(';')
			.map(rule => rule.trim())
			.filter(Boolean)
			.sort()
			.join('; ');

	const border = (cell, side) =>
		['width', 'style', 'color']
			.map(part => cell.style.getPropertyValue(`border-${side}-${part}`))
			.join(' ')
			.trim();

	describe('Button', () => {
		it('Should open the dialog from the cell popup', () => {
			const editor = setValue(table(grid(1, 1)));
			simulateEvent('mousedown', find(editor, '00'));
			simulateEvent('mouseup', find(editor, '00'));
			clickButton('tableProperties', getOpenedPopup(editor));

			const dialog = getOpenedDialog(editor);
			expect(dialog.textContent).contains('Table properties');
			expect(editor.ownerDocument.activeElement).equals(
				field(dialog, 'width')
			);
			clickButton('cancel', dialog);
			expect(getOpenedDialog(editor)).is.null;
		});

		it('Should not be in the popup when the plugin is disabled', () => {
			const editor = setValue(table(grid(1, 1)), {
				disablePlugins: ['table-properties']
			});
			simulateEvent('mousedown', find(editor, '00'));
			simulateEvent('mouseup', find(editor, '00'));

			const popup = getOpenedPopup(editor);
			expect(getButton('brushCell', popup)).is.not.null;
			expect(getButton('tableProperties', popup)).is.null;
		});

		it('Should not open in a read-only editor', () => {
			const editor = setValue(table(grid(1, 1)), { readonly: true });
			expect(open(editor)).is.null;
		});
	});

	describe('Apply', () => {
		it('Should leave the table alone when no field was changed', () => {
			const value = table(
				[
					[
						'<td width="50%" bgcolor="red">00</td>',
						td('01', 'width:33.3333%;border:1px solid')
					]
				],
				' border="1" align="center" width="300"'
			);
			const editor = setValue(value);

			change(editor, {});
			expect(editor.value).equals(value);
		});

		it('Should be one history step', () => {
			const value = table(grid(2, 2));
			const editor = setValue(value);

			change(editor, {
				width: '50%',
				borderStyle: 'solid',
				background: 'red'
			});
			expect(editor.value).does.not.equal(value);

			editor.execCommand('undo');
			expect(editor.value).equals(value);
		});

		it('Should apply on Enter in a field', () => {
			const editor = setValue(table(grid(1, 1)));
			const dialog = open(editor);
			fill(dialog, { width: '50%' });
			simulateEvent('keydown', Jodit.KEY_ENTER, field(dialog, 'width'));

			expect(getOpenedDialog(editor)).is.null;
			expect(editor.editor.firstChild.style.width).equals('50%');
		});

		it('Should keep the dialog open on a value that is not valid', () => {
			const value = table(grid(1, 1));
			const editor = setValue(value);

			['width', 'background', 'borderColor'].forEach(name => {
				const dialog = open(editor);
				fill(dialog, { [name]: 'nope' });
				clickButton('ok', dialog);

				expect(getOpenedDialog(editor)).equals(dialog);
				expect(dialog.textContent).contains('Invalid value');
				expect(editor.value).equals(value);

				fill(dialog, { [name]: '' });
				expect(dialog.textContent).does.not.contain('Invalid value');
				clickButton('cancel', dialog);
			});
		});

		it('Should put the caret back and unmark the cells', () => {
			const editor = setValue(table(grid(1, 2)));
			const range = editor.s.createRange();
			range.setStart(find(editor, '01').firstChild, 1);
			range.collapse(true);
			editor.s.selectRange(range);

			change(editor, { width: '50%' });
			expect(editor.getInstance('Table').getAllSelectedCells()).is.empty;

			editor.s.insertHTML('|');
			expect(find(editor, '0|1')).is.ok;
		});

		it('Should not change a table that has gone, or a read-only editor', () => {
			const editor = setValue(table(grid(1, 1)));
			const elm = editor.editor.firstChild;

			let dialog = open(editor);
			fill(dialog, { width: '50%' });
			editor.setReadOnly(true);
			clickButton('ok', dialog);
			expect(elm.style.width).equals('');
			editor.setReadOnly(false);

			dialog = open(editor);
			fill(dialog, { width: '50%' });
			editor.value = '<p>test</p>';
			clickButton('ok', dialog);
			expect(elm.style.width).equals('');
			expect(editor.value).equals('<p>test</p>');
		});
	});

	describe('Table', () => {
		it('Should read and replace the attributes of older HTML', () => {
			const editor = setValue(
				table(
					grid(1, 1),
					' width="300" height="50%" align="right" bgcolor="#ff0000"'
				)
			);

			expect(
				values(open(editor), 'width', 'height', 'align', 'background')
			).deep.equals(['300px', '50%', 'right', '#ff0000']);
			clickButton('cancel', getOpenedDialog(editor));

			change(editor, {
				width: '200',
				height: '',
				align: '',
				background: ''
			});
			expect(editor.value).equals(
				table(grid(1, 1), ' style="width: 200px;"')
			);
		});

		it('Should give the border to the table and its own cells', () => {
			const editor = setValue(
				table([
					[td('00', 'border:2px dotted red'), td(table([[td('in')]]))]
				])
			);

			change(editor, {
				borderStyle: 'solid',
				borderWidth: '1',
				borderColor: '00f'
			});

			const elm = editor.editor.firstChild;
			const blue = '1px solid rgb(0, 0, 255)';

			expect(border(elm, 'top')).equals(blue);
			[...elm.rows[0].cells].forEach(cell =>
				expect(border(cell, 'left')).equals(blue)
			);
			['table', 'td table td'].forEach(selector =>
				expect(border(elm.querySelector(selector), 'top')).equals('')
			);

			expect(
				values(
					open(editor),
					'borderStyle',
					'borderWidth',
					'borderColor'
				)
			).deep.equals(['solid', '1px', '#0000FF']);
		});

		it('Should take the border off the table and its cells', () => {
			const editor = setValue(
				table([[td('00', 'border:1px solid red')]], ' border="1"')
			);

			change(editor, { borderStyle: 'none' });
			expect(editor.value).equals(
				table(
					[[td('00', 'border-style: none;')]],
					' style="border-style: none;"'
				)
			);
			expect(values(open(editor), 'borderStyle')).deep.equals(['none']);
		});

		it("Should show the table's own border when its cells have none", () => {
			const editor = setValue(
				table(grid(1, 2), ' style="border: 2px dashed red"')
			);

			expect(
				values(
					open(editor),
					'borderStyle',
					'borderWidth',
					'borderColor'
				)
			).deep.equals(['dashed', '2px', 'red']);
		});

		it('Should give a border what it needs to show', () => {
			[
				[{ borderWidth: '2' }, '2px solid'],
				[{ borderColor: 'red' }, '1px solid red'],
				[{ borderStyle: 'dashed' }, '1px dashed'],
				[{ borderStyle: 'none', borderWidth: '2' }, 'none']
			].forEach(([changes, expected]) => {
				const editor = setValue(table(grid(1, 1)));
				change(editor, changes);
				expect(border(find(editor, '00'), 'top')).equals(expected);
				editor.destruct();
			});
		});

		it('Should keep the widths of a border attribute', () => {
			[
				[
					'border="5"',
					{ borderColor: 'red' },
					'5px solid red',
					'1px solid red'
				],
				[
					'border="5"',
					{ borderStyle: 'dashed' },
					'5px dashed',
					'1px dashed'
				],
				['border="5"', { borderWidth: '2' }, '2px solid', '2px solid'],
				[
					'border',
					{ borderColor: 'red' },
					'1px solid red',
					'1px solid red'
				],
				[
					'border="0"',
					{ borderColor: 'red' },
					'1px solid red',
					'1px solid red'
				],
				[
					'border="5" style="border-color: red"',
					{ borderColor: '' },
					'5px solid',
					'1px solid'
				]
			].forEach(([attributes, changes, outer, inner]) => {
				const editor = setValue(table(grid(1, 1), ' ' + attributes));
				change(editor, changes);

				const elm = editor.editor.firstChild;
				expect(elm.hasAttribute('border')).is.false;
				expect(border(elm, 'top')).equals(outer);
				expect(border(find(editor, '00'), 'top')).equals(inner);
				editor.destruct();
			});
		});

		it('Should only give a width to a border that did not show', () => {
			[
				['border-style: solid', { borderColor: 'red' }, 'solid red'],
				['border-style: solid', { borderStyle: 'dotted' }, 'dotted'],
				[
					'border: none',
					{ borderStyle: 'solid' },
					'1px solid currentcolor'
				],
				[
					'border: 0',
					{ borderStyle: 'solid' },
					'1px solid currentcolor'
				],
				[
					'border: 0',
					{ borderStyle: 'solid', borderWidth: '2' },
					'2px solid currentcolor'
				]
			].forEach(([style, changes, expected]) => {
				const editor = setValue(table([[td('00', style)]]));
				change(editor, changes);
				expect(border(find(editor, '00'), 'top').toLowerCase()).equals(
					expected
				);
				editor.destruct();
			});
		});

		it('Should leave an emptied width or color unset', () => {
			[
				['border: 2px solid red', { borderWidth: '' }, 'solid red'],
				['border: 2px solid red', { borderColor: '' }, '2px solid'],
				[
					'border: 2px solid red',
					{ borderWidth: '', borderColor: 'blue' },
					'solid blue'
				],
				[
					'border-width: 2px; border-color: red',
					{ borderWidth: '' },
					'red'
				]
			].forEach(([style, changes, expected]) => {
				const editor = setValue(
					table([[td('00', style)]], ` style="${style}"`)
				);
				change(editor, changes);
				expect(border(find(editor, '00'), 'top')).equals(expected);
				expect(border(editor.editor.firstChild, 'top')).equals(
					expected
				);
				editor.destruct();
			});
		});

		it('Should leave out what a border shorthand did not set', () => {
			['solid', 'none'].forEach(borderStyle => {
				const editor = setValue(
					table([[td('00', `border:${borderStyle}`)]])
				);

				expect(
					values(
						open(editor),
						'borderStyle',
						'borderWidth',
						'borderColor'
					)
				).deep.equals([borderStyle, '', '']);
				clickButton('cancel', getOpenedDialog(editor));
				editor.destruct();
			});
		});

		it('Should show an empty field where the cells differ, and leave it', () => {
			const editor = setValue(
				table([
					[
						td('00', 'border:1px solid red'),
						td('01', 'border:2px solid blue')
					]
				])
			);
			const dialog = open(editor);

			expect(
				values(dialog, 'borderStyle', 'borderWidth', 'borderColor')
			).deep.equals(['solid', '', '']);

			fill(dialog, { borderStyle: 'dashed' });
			clickButton('ok', dialog);
			expect(border(find(editor, '00'), 'top')).equals('1px dashed red');
			expect(border(find(editor, '01'), 'top')).equals('2px dashed blue');
		});

		it('Should tell a blank line from a list with nothing chosen', () => {
			const editor = setValue(
				table([[td('00', 'border:1px solid red'), td('01')]], '')
			);
			const list = field(open(editor), 'borderStyle');
			expect(list.selectedIndex).equals(-1);
			expect(list.options[0].text).equals('');

			fill(getOpenedDialog(editor), { borderStyle: '' });
			clickButton('ok', getOpenedDialog(editor));
			expect(editor.value).equals(table(grid(1, 2), ''));
		});

		describe('Alignment', () => {
			const center = 'margin-left: auto; margin-right: auto';

			function align(editor, align, display) {
				change(editor, { align, display });
				expect(values(open(editor), 'align', 'display')).deep.equals([
					align,
					display
				]);
				clickButton('cancel', getOpenedDialog(editor));
			}

			it('Should write and read inline styles', () => {
				const editor = setValue(table(grid(1, 1), ''));
				const elm = editor.editor.firstChild;

				[
					['left', 'inline', 'float: left'],
					['right', 'inline', 'float: right'],
					['center', 'block', center],
					['left', 'block', 'margin-left: 0px; margin-right: auto'],
					['right', 'block', 'margin-left: auto; margin-right: 0px'],
					['', 'block', '']
				].forEach(([side, display, expected]) => {
					align(editor, side, display);
					expect(sortStyles(elm.getAttribute('style'))).equals(
						expected
					);
				});

				expect(editor.value).equals(table(grid(1, 1), ''));
			});

			it('Should only offer Inline at the left or right', () => {
				const editor = setValue(
					table(grid(1, 1), ' style="float: left"')
				);
				const dialog = open(editor);
				const display = field(dialog, 'display');

				[
					['', 'block', true],
					['left', 'inline', false],
					['center', 'block', true],
					['right', 'inline', false]
				].forEach(([side, value, disabled]) => {
					fill(dialog, { align: side });
					expect([display.value, display.disabled]).deep.equals([
						value,
						disabled
					]);
				});

				clickButton('ok', dialog);
				expect(editor.editor.firstChild.style.float).equals('right');

				change(editor, { display: 'block' });
				expect(editor.editor.firstChild.style.float).equals('');
				expect(editor.editor.firstChild.style.marginLeft).equals(
					'auto'
				);
			});

			it('Should write and read alignClasses, and inline styles for an alignment without any', () => {
				const classes = {
					left: ['fr-left', 'old-left'],
					right: 'fr-right',
					blockRight: 'fr-right-no-wrap aligned'
				};
				const editor = setValue(
					table(
						grid(1, 1),
						' class="old-left wide" style="margin-left: 5px"'
					),
					{ alignClasses: { table: classes } }
				);
				const elm = editor.editor.firstChild;
				const result = [];

				expect(values(open(editor), 'align', 'display')).deep.equals([
					'left',
					'inline'
				]);
				clickButton('cancel', getOpenedDialog(editor));

				[
					['right', 'block'],
					['center', 'block'],
					['left', 'inline'],
					['', 'block']
				].forEach(([side, display]) => {
					align(editor, side, display);
					result.push([
						elm.className,
						sortStyles(elm.getAttribute('style'))
					]);
				});

				expect(result).deep.equals([
					['wide fr-right-no-wrap aligned', ''],
					['wide', center],
					['wide fr-left', ''],
					['wide', '']
				]);
			});
		});
	});

	it('Should choose a color in the color picker', () => {
		const editor = setValue(table(grid(1, 1)));
		const dialog = open(editor);
		const button = field(dialog, 'background').nextElementSibling;

		const choose = selector => {
			simulateEvent('click', button);
			simulateEvent(
				'mousedown',
				getOpenedPopup(dialog.component).querySelector(selector)
			);
			expect(getOpenedPopup(dialog.component)).is.null;
		};

		simulateEvent('click', button);
		simulateEvent(
			'keydown',
			Jodit.KEY_ESC,
			getOpenedPopup(dialog.component).querySelector('input')
		);
		expect(getOpenedPopup(dialog.component)).is.null;
		expect(getOpenedDialog(editor)).equals(dialog);

		choose('[data-color="#FF0000"]');
		expect(field(dialog, 'background').value).equals('#FF0000');
		expect(button.style.backgroundColor).equals('rgb(255, 0, 0)');

		clickButton('ok', dialog);
		expect(editor.editor.firstChild.style.backgroundColor).equals(
			'rgb(255, 0, 0)'
		);
	});

	it('Should work in iframe mode', () => {
		const editor = setValue(table(grid(2, 2)), { iframe: true });

		change(editor, { borderStyle: 'solid' });
		expect(border(find(editor, '00'), 'top')).equals('1px solid');

		change(editor, { align: 'center' });
		expect(editor.editor.firstChild.style.marginLeft).equals('auto');
	});
});
