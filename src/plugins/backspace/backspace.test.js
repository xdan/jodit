/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

// https://github.com/xdan/jodit/issues/1583
describe('Delete and Backspace without a selection in the editor', () => {
	it('Should leave the content alone', () => {
		const editor = getJodit({ history: { timeout: 0 } });

		editor.value = '<p>one</p><p>two</p>';
		editor.s.focus();

		// As WebKit leaves it after a click on an embed: focused, with no range
		editor.s.isFocused = () => true;
		editor.s.sel.removeAllRanges();

		simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

		expect(editor.value).equals('<p>one</p><p>two</p>');
	});
});

describe('Disable cases via delete.disableCases (#1060)', () => {
	it('Should not merge paragraphs when join-neighbors is disabled', () => {
		const editor = getJodit({
			history: { timeout: 0 },
			delete: { disableCases: new Set(['join-neighbors']) }
		});

		editor.value = '<p>one</p><p>|two</p>';
		setCursorToChar(editor);
		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

		expect(editor.value).equals('<p>one</p><p>two</p>');
	});

	it('Should still merge paragraphs by default', () => {
		const editor = getJodit({ history: { timeout: 0 } });

		editor.value = '<p>one</p><p>|two</p>';
		setCursorToChar(editor);
		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

		expect(editor.value).equals('<p>onetwo</p>');
	});

	it('Should still remove a character when an unrelated case is disabled', () => {
		const editor = getJodit({
			history: { timeout: 0 },
			delete: { disableCases: new Set(['join-neighbors']) }
		});

		editor.value = '<p>ab|c</p>';
		setCursorToChar(editor);
		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

		expect(editor.value).equals('<p>ac</p>');
	});
});

describe('Backspace/Delete next to a table (#1064)', () => {
	describe('Backspace at the start of a block after a table (#1668)', () => {
		const table =
			'<table><tbody><tr><td>x</td><td>y</td></tr></tbody></table>';

		[
			[table + '<p>|tail</p>', table + '<p>|tail</p>'],
			[table + '<h2>|Title</h2>', table + '<h2>|Title</h2>'],
			[
				table + '<p>|<br></p><p>tail</p>',
				table.replace('<td>y<', '<td>y|<') + '<p>tail</p>'
			]
		].forEach(([source, result]) => {
			it(`Should keep the text out of the table: ${source} => ${result}`, () => {
				const editor = getJodit({ history: { timeout: 0 } });
				editor.value = source;
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
				replaceCursorToChar(editor);

				expect(sortAttributes(editor.value)).equals(result);
			});
		});
	});

	describe('Delete at the end of a paragraph before a table', () => {
		it('Should merge the text into the first table cell, not into the <table> element', () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value =
				'<p>head|</p><table><tbody><tr><td>x</td><td>y</td></tr></tbody></table>';
			setCursorToChar(editor);

			simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

			expect(sortAttributes(editor.value)).equals(
				'<table><tbody><tr><td>headx</td><td>y</td></tr></tbody></table>'
			);
		});
	});
});

describe('Backspace/Delete at the edge of a block nested in another block', () => {
	[
		['<p>One</p><div class="box"><p>|Two</p></div>', '<p>One|Two</p>'],
		[
			'<p>One</p><div class="box"><p>|Two</p><p>Three</p></div>',
			'<p>One|Two</p><div class="box"><p>Three</p></div>'
		],
		['<p>One</p><blockquote><p>|Two</p></blockquote>', '<p>One|Two</p>'],
		[
			'<div class="box"><p>One</p></div><p>|Two</p>',
			'<div class="box"><p>One|Two</p></div>'
		],
		[
			'<div class="box"><p>One</p></div><div class="box"><p>|Two</p></div>',
			'<div class="box"><p>One|Two</p></div>'
		],
		[
			'<div class="box"><ul><li>One</li></ul></div><p>|Two</p>',
			'<div class="box"><ul><li>One|Two</li></ul></div>'
		],
		[
			'<table><tbody><tr><td>One</td><td><p>|Two</p></td></tr></tbody></table>',
			'<table><tbody><tr><td>One</td><td><p>|Two</p></td></tr></tbody></table>'
		],
		[
			'<p>One|</p><div class="box"><p>Two</p></div>',
			'<div class="box"><p>One|Two</p></div>',
			Jodit.KEY_DELETE
		],
		[
			'<div class="box"><p>One|</p></div><p>Two</p>',
			'<p>One|Two</p>',
			Jodit.KEY_DELETE
		],
		[
			'<table><tbody><tr><td><p>One|</p></td><td>Two</td></tr></tbody></table>',
			'<table><tbody><tr><td><p>One|</p></td><td>Two</td></tr></tbody></table>',
			Jodit.KEY_DELETE
		]
	].forEach(([source, result, key = Jodit.KEY_BACKSPACE]) => {
		it(`Should turn ${source} into ${result} on ${key}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent('keydown', key, editor.editor);
			replaceCursorToChar(editor);

			expect(sortAttributes(editor.value)).equals(result);
		});
	});
});

describe('Delete at the end of a block next to a list', () => {
	[
		['<ul><li>One|</li></ul><p>After</p>', '<ul><li>One|After</li></ul>'],
		[
			'<p>Before|</p><ul><li>One</li><li>Two</li></ul>',
			'<p>Before|One</p><ul><li>Two</li></ul>'
		],
		['<p>Before|</p><ul><li>One</li></ul>', '<p>Before|One</p>'],
		[
			'<ul><li>One|</li></ul><ol><li>Two</li><li>Three</li></ol>',
			'<ul><li>One|Two</li></ul><ol><li>Three</li></ol>'
		],
		[
			'<ul><li>a<ul><li>b|</li></ul></li></ul><p>c</p>',
			'<ul><li>a<ul><li>b|c</li></ul></li></ul>'
		],
		[
			'<p>Before|</p><ul><li>One<ul><li>Sub</li></ul></li></ul>',
			'<p>Before|One</p><ul><li><ul><li>Sub</li></ul></li></ul>'
		]
	].forEach(([source, result]) => {
		it(`Should pull the next line up: ${source} => ${result}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
			replaceCursorToChar(editor);

			expect(sortAttributes(editor.value)).equals(result);
		});
	});
});

describe('Delete at the end of a line next to a box, with a list on either side (#1704)', () => {
	[
		[
			'<p>One|</p><div class="box"><ul><li>Two</li><li>Three</li></ul></div>',
			'<div class="box"><p>One|Two</p><ul><li>Three</li></ul></div>'
		],
		[
			'<ul><li>One|</li></ul><div class="box"><p>Two</p></div>',
			'<div class="box"><ul><li>One|Two</li></ul></div>'
		],
		[
			'<p>One|</p><blockquote><ul><li>Two</li><li>Three</li></ul></blockquote>',
			'<blockquote><p>One|Two</p><ul><li>Three</li></ul></blockquote>'
		],
		[
			'<ul><li>One|</li></ul><blockquote><p>Two</p></blockquote>',
			'<blockquote><ul><li>One|Two</li></ul></blockquote>'
		],
		[
			'<ul><li>One|</li></ul><div class="box"><p>Two</p><p>Three</p></div>',
			'<div class="box"><ul><li>One|Two</li></ul><p>Three</p></div>'
		],
		[
			'<ul><li>Zero</li><li>One|</li></ul><div class="box"><p>Two</p></div>',
			'<ul><li>Zero</li></ul><div class="box"><ul><li>One|Two</li></ul></div>'
		],
		[
			'<ol><li>Zero</li><li>One|</li></ol><div class="box"><p>Two</p></div>',
			'<ol><li>Zero</li></ol><div class="box"><ol start="2"><li>One|Two</li></ol></div>'
		],
		[
			'<ul><li>One|</li></ul><div class="box"><ul><li>Two</li><li>Three</li></ul></div>',
			'<div class="box"><ul><li>One|Two</li><li>Three</li></ul></div>'
		],
		[
			'<div class="box"><ul><li>One|</li></ul></div><p>Two</p>',
			'<ul><li>One|Two</li></ul>'
		],
		[
			'<div class="box"><p>Zero</p><ul><li>One|</li></ul></div><p>Two</p>',
			'<div class="box"><p>Zero</p></div><ul><li>One|Two</li></ul>'
		],
		[
			'<blockquote><p>Before|</p></blockquote><ul><li>One</li><li>Two</li></ul>',
			'<p>Before|One</p><ul><li>Two</li></ul>'
		],
		[
			'<div class="box"><ul><li>One|</li></ul></div><ul><li>Two</li><li>Three</li></ul>',
			'<ul><li>One|Two</li><li>Three</li></ul>'
		]
	].forEach(([source, result]) => {
		it(`Should put the joined line where the next line was: ${source} => ${result}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
			replaceCursorToChar(editor);

			expect(sortAttributes(editor.value)).equals(result);
		});
	});
});

describe('Backspace/Delete next to a non-editable block (#1708)', () => {
	const block = '<div contenteditable="false">X</div>';

	[
		[`<ul><li>One|</li></ul>${block}`, '<ul><li>One|</li></ul>'],
		[
			`<ul><li>One|</li></ul>${block}<p>Two</p>`,
			'<ul><li>One|Two</li></ul>'
		],
		[
			'<ul><li>One|</li></ul><p contenteditable="false">X</p>',
			'<ul><li>One|</li></ul>'
		],
		[`<p>One|</p>${block}`, '<p>One|</p>'],
		[`<p>One|</p>${block}<p>Two</p>`, '<p>One|Two</p>'],
		[
			`<div class="box"><p>One|</p></div>${block}`,
			'<div class="box"><p>One|</p></div>'
		],
		[
			'<ul><li>One|</li><li contenteditable="false">X</li><li>Two</li></ul>',
			'<ul><li>One|Two</li></ul>'
		],
		[
			'<ul><li>One|</li><li contenteditable="false">X</li></ul><p>Two</p>',
			'<ul><li>One|Two</li></ul>'
		],
		[`${block}<p>|Two</p>`, '<p>|Two</p>', Jodit.KEY_BACKSPACE],
		[
			`<ul><li>One</li></ul>${block}<p>|Two</p>`,
			'<ul><li>One|Two</li></ul>',
			Jodit.KEY_BACKSPACE
		],
		[
			`${block}<div class="box"><p>|Two</p></div>`,
			'<div class="box"><p>|Two</p></div>',
			Jodit.KEY_BACKSPACE
		],
		// The bullet comes off first, as at the start of any list item
		[
			`${block}<ul><li>|Two</li></ul>`,
			`${block}<p>|Two</p>`,
			Jodit.KEY_BACKSPACE
		]
	].forEach(([source, result, key = Jodit.KEY_DELETE]) => {
		it(`Should remove the block and join the lines beside it: ${source} => ${result}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent('keydown', key, editor.editor);
			replaceCursorToChar(editor);

			expect(sortAttributes(editor.value)).equals(result);
		});
	});
});

describe('Backspace keeps the text after the caret when wrap-nodes wraps the line (#1722)', () => {
	it('Should keep the text of the paragraph it joins', () => {
		const editor = getJodit({ history: { timeout: 0 } });
		editor.value =
			'<p>Before</p><span style="font-family:Tahoma">Intro<p>|Welcome</p></span>';
		setCursorToChar(editor);

		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
		replaceCursorToChar(editor);

		expect(sortAttributes(editor.value)).equals(
			'<p>Before</p><p><span style="font-family:Tahoma">Intro|Welcome</span></p>'
		);
	});
});

describe('Delete or Backspace beside an inline element round a block keeps the block (#1724)', () => {
	const span = '<span style="font-family:Tahoma">';

	[
		[`<div>Intro|${span}<p>Welcome</p></span></div>`, 'Delete'],
		[`<div>${span}<p>Welcome</p></span>|After</div>`, 'Backspace'],
		[
			`<table><tbody><tr><td>Intro|${span}<p>Welcome</p></span></td></tr></tbody></table>`,
			'Delete'
		],
		[
			`<div>Intro|${span}<ul><li>One</li><li>Two</li></ul></span></div>`,
			'Delete'
		],
		['<div>Intro|<strong><p>Bold</p></strong></div>', 'Delete']
	].forEach(([source, key]) => {
		it(`Should not delete it: ${key} in ${source}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent(
				'keydown',
				key === 'Delete' ? Jodit.KEY_DELETE : Jodit.KEY_BACKSPACE,
				editor.editor
			);

			// The lines can join (#1781), but all the text stays
			const text = html => html.replace(/<[^>]+>|\|/g, '');
			expect(text(editor.value)).equals(text(source));
		});
	});
});

describe('Delete or Backspace beside an inline element round a block joins the lines, as the browsers do (#1781)', () => {
	const span = '<span style="font-family:Tahoma">';

	[
		[
			`<div>Intro|${span}<p>Welcome</p></span></div>`,
			'Delete',
			`<div>Intro|${span}Welcome</span></div>`
		],
		[
			`<div>${span}<p>Welcome</p></span>|After</div>`,
			'Backspace',
			`<div><p>${span}Welcome|</span>After</p></div>`
		],
		[
			'<div>Intro|<strong><p>Bold</p></strong></div>',
			'Delete',
			'<div>Intro|<strong>Bold</strong></div>'
		],
		[
			`<div>Intro|${span}<strong><p>Welcome</p></strong></span></div>`,
			'Delete',
			`<div>Intro|${span}<strong>Welcome</strong></span></div>`
		],
		[
			`<div>Intro|${span}<p>Welcome</p><p>Second</p></span></div>`,
			'Delete',
			`<div>Intro|${span}Welcome</span><p>${span}Second</span></p></div>`
		],
		[
			`<div>Intro|${span}<ul><li>One</li></ul></span></div>`,
			'Delete',
			`<div>Intro|${span}<ul><li>One</li></ul></span></div>`
		],
		[
			`<table><tbody><tr><td>Intro|${span}<p>Welcome</p></span></td></tr></tbody></table>`,
			'Delete',
			`<table><tbody><tr><td>Intro|${span}<p>Welcome</p></span></td></tr></tbody></table>`
		]
	].forEach(([source, key, result]) => {
		it(`Should give ${result}: ${key} in ${source}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent(
				'keydown',
				key === 'Delete' ? Jodit.KEY_DELETE : Jodit.KEY_BACKSPACE,
				editor.editor
			);
			replaceCursorToChar(editor);

			expect(sortAttributes(editor.value)).equals(sortAttributes(result));
		});
	});
});

describe('Joining a line with a paragraph inside an inline element (#1720)', () => {
	const span = '<span style="font-family:Tahoma">';

	[
		[
			`<p>Before|</p>${span}<p>Welcome</p></span><p>After</p>`,
			'Delete',
			`<p>Before|${span}Welcome</span></p><p>After</p>`
		],
		[
			`<p>Before|</p>${span}<p>Welcome</p><p>Second</p></span>`,
			'Delete',
			`<p>Before|${span}Welcome</span></p><p>${span}Second</span></p>`
		],
		[
			'<p>Before|</p><strong><p>Bold</p></strong>',
			'Delete',
			'<p>Before|<strong>Bold</strong></p>'
		],
		[
			`<p>Before|</p>${span}<strong><p>Both</p></strong></span>`,
			'Delete',
			`<p>Before|${span}<strong>Both</strong></span></p>`
		],
		[
			`<p>Before|</p>${span}<ul><li>One</li><li>Two</li></ul></span>`,
			'Delete',
			`<p>Before|${span}One</span></p><ul><li>${span}Two</span></li></ul>`
		],
		[
			`${span}<p>Welcome|</p></span><p>After</p>`,
			'Delete',
			`<p>${span}Welcome|</span>After</p>`
		],
		[
			`<p>Before</p>${span}<p>|Welcome</p></span><p>After</p>`,
			'Backspace',
			`<p>Before|${span}Welcome</span></p><p>After</p>`
		],
		[
			`${span}<p>Welcome</p></span><p>|After</p>`,
			'Backspace',
			`<p>${span}Welcome|</span>After</p>`
		],
		[
			`${span}<p>One</p><p>|Two</p></span>`,
			'Backspace',
			`${span}<p>One|Two</p></span>`
		],
		[
			`<p>Before|</p>${span}<p>Welcome</p><br><p>Second</p></span>`,
			'Delete',
			`<p>Before|${span}Welcome</span></p><p>${span}<br></span></p><p>${span}Second</span></p>`
		],
		[
			`<p>Before|</p>${span}<img src="a.png"><p>Welcome</p></span>`,
			'Delete',
			`<p>Before|${span}<img src="a.png"></span></p><p>${span}Welcome</span></p>`
		],
		[
			`<p>Before</p><div>${span}<p>|Welcome</p></span></div>`,
			'Backspace',
			`<p>Before|${span}Welcome</span></p>`
		],
		[
			'<div><p>Before|</p><span class="fr-video"><iframe src="about:blank"></iframe></span></div>',
			'Delete',
			'<div><p>Before|<span class="fr-video"><iframe src="about:blank"></iframe></span></p></div>'
		]
	].forEach(([source, key, result]) => {
		it(`Should keep each line's own styles: ${key} in ${source} => ${result}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent(
				'keydown',
				key === 'Delete' ? Jodit.KEY_DELETE : Jodit.KEY_BACKSPACE,
				editor.editor
			);
			replaceCursorToChar(editor);

			expect(sortAttributes(editor.value)).equals(result);
		});
	});
});

describe('After a join the caret is where typing goes (#1726)', () => {
	[
		[
			'<p>Before</p><p><span style="font-family:Tahoma">|Welcome</span></p>',
			'<p>BeforeX<span style="font-family:Tahoma">Welcome</span></p>'
		],
		[
			'<p>Before</p><p><strong>|Bold</strong></p>',
			'<p>BeforeX<strong>Bold</strong></p>'
		],
		[
			'<p><strong>Bold</strong></p><p>|Plain</p>',
			'<p><strong>BoldX</strong>Plain</p>'
		],
		[
			'<p><a href="/page">Link</a></p><p>|Plain</p>',
			'<p><a href="/page">Link</a>XPlain</p>'
		],
		[
			'<p>One<span contenteditable="false">N</span></p><p>|Two</p>',
			'<p>One<span contenteditable="false">N</span>XTwo</p>'
		]
	].forEach(([source, result]) => {
		it(`Should insert there: Backspace in ${source}, then X => ${result}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
			editor.s.insertHTML('X');

			expect(sortAttributes(editor.value)).equals(result);
		});
	});

	it('Should keep the caret after a text node of non-breaking spaces', () => {
		const editor = getJodit({ history: { timeout: 0 } });
		editor.value = '<p>Name:</p>';
		const paragraph = editor.editor.firstChild;
		paragraph.appendChild(editor.createInside.text('\u00a0\u00a0'));
		paragraph.appendChild(editor.createInside.text('X'));
		editor.s.setCursorAfter(paragraph.lastChild);

		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
		editor.s.insertHTML('Y');

		expect(editor.value).equals('<p>Name:&nbsp;&nbsp;Y</p>');
	});
});

describe('Delete in an empty line puts the caret at the start of the next one (#1775)', () => {
	[
		['<p>One</p><p>|<br></p><p>Two</p>', '<p>One</p><p>XTwo</p>'],
		['<p>|<br></p><p>Two</p>', '<p>XTwo</p>'],
		['<p>One</p><p>|<br></p><h2>Two</h2>', '<p>One</p><h2>XTwo</h2>'],
		[
			'<p>One</p><p>|<br></p><ul><li>Two</li></ul>',
			'<p>One</p><ul><li>XTwo</li></ul>'
		],
		[
			'<p>One</p><p>|<br></p><p><strong>Two</strong></p>',
			'<p>One</p><p><strong>XTwo</strong></p>'
		]
	].forEach(([source, result]) => {
		it(`Should insert there: Delete in ${source}, then X => ${result}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
			editor.s.insertHTML('X');

			expect(sortAttributes(editor.value)).equals(result);
		});
	});

	it('Should still go to the end of the line before with Backspace', () => {
		const editor = getJodit({ history: { timeout: 0 } });
		editor.value = '<p>One</p><p>|<br></p><p>Two</p>';
		setCursorToChar(editor);

		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
		editor.s.insertHTML('X');

		expect(editor.value).equals('<p>OneX</p><p>Two</p>');
	});
});

// moveNodeInsideStart puts the caret into the element first, but not past
// a non-breaking space, which is text
describe('Backspace and Delete beside an inline element', () => {
	[
		[
			'Backspace',
			'<p><a href="https://x.com">Link</a>&nbsp;|</p>',
			'<p><a href="https://x.com">Link</a>|</p>'
		],
		[
			'Backspace',
			'<p><strong>Bold</strong>&nbsp;|</p>',
			'<p><strong>Bold|</strong></p>'
		],
		[
			'Delete',
			'<p>|&nbsp;<a href="https://x.com">Link</a></p>',
			'<p>|<a href="https://x.com">Link</a></p>'
		],
		[
			'Backspace',
			'<p><strong>Bold</strong>&nbsp;<span contenteditable="false">X</span>|</p>',
			'<p><strong>Bold</strong>&nbsp;|</p>'
		],
		[
			'Delete',
			'<p>|<span contenteditable="false">X</span>&nbsp;<strong>Bold</strong></p>',
			'<p>|&nbsp;<strong>Bold</strong></p>'
		],
		[
			'Backspace',
			'<p><strong>Bold</strong><span contenteditable="false">X</span>|</p>',
			'<p><strong>Bold|</strong></p>'
		],
		[
			'Backspace',
			'<p><strong>Bold</strong>|</p>',
			'<p><strong>Bol|</strong></p>'
		],
		[
			'Backspace',
			`<p><strong>Bold</strong>${Jodit.INVISIBLE_SPACE}|</p>`,
			'<p><strong>Bol|</strong></p>'
		],
		[
			'Backspace',
			'<p><strong>Bold</strong> |</p>',
			'<p><strong>Bol|</strong> </p>'
		],
		[
			'Delete',
			'<p>|<strong>Bold</strong></p>',
			'<p><strong>|old</strong></p>'
		]
	].forEach(([key, source, result]) => {
		it(`Should give ${result} after ${key} in ${source}`, () => {
			const editor = getJodit();
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent(
				'keydown',
				key === 'Backspace' ? Jodit.KEY_BACKSPACE : Jodit.KEY_DELETE,
				editor.editor
			);

			replaceCursorToChar(editor);
			expect(editor.value).equals(result);
		});
	});
});

// https://github.com/xdan/jodit/issues/1683
describe('Backspace with modifiers that macOS binds itself', () => {
	[
		['Cmd+Backspace', { metaKey: true }],
		['Ctrl+Backspace', { ctrlKey: true }],
		['Ctrl+Option+Backspace', { ctrlKey: true, altKey: true }],
		['Cmd+Option+Backspace', { metaKey: true, altKey: true }]
	].forEach(([keys, modifiers]) => {
		it(`Should leave ${keys} to the browser on macOS, and handle it elsewhere`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = '<p>One two thr|ee four</p>';
			setCursorToChar(editor);

			const notPrevented = simulateEvent(
				'keydown',
				Jodit.KEY_BACKSPACE,
				editor.editor,
				() => modifiers
			);

			expect(notPrevented).equals(Jodit.constants.IS_MAC);
			expect(editor.value === '<p>One two three four</p>').equals(
				Jodit.constants.IS_MAC
			);
		});
	});

	it('Should accept an empty list to leave a key to the browser', () => {
		const editor = getJodit({
			history: { timeout: 0 },
			// A plain [] would be merged with the default list
			delete: { hotkeys: { backspaceWord: Jodit.atom([]) } }
		});
		editor.value = '<p>One two thr|ee four</p>';
		setCursorToChar(editor);

		const notPrevented = simulateEvent(
			'keydown',
			Jodit.KEY_BACKSPACE,
			editor.editor,
			() => ({ ctrlKey: true })
		);

		expect(notPrevented).is.true;
		expect(editor.value).equals('<p>One two three four</p>');
	});
});

describe('Backspace/Delete key', function () {
	let editor, range, area;

	beforeEach(() => {
		area = appendTestArea(undefined, false);
		unmockPromise();
		editor = getJodit({}, area);
		editor.value = '<p>test</p>';
		range = editor.s.createRange(true);
	});

	afterEach(() => {
		editor.destruct();
		area.remove();
		editor = null;
		range = null;
	});

	describe('More cases', function () {
		[
			'<p>test</p><p><strong>p|</strong></p> => <p>test</p><p><strong>|</strong></p>',
			'<p>test</p><p><a href="#">p|</a></p> => <p>test</p><p>|<br></p>',
			'<p>test</p><p>|pop|</p><p>stop</p> => <p>test</p><p>|<br></p><p>stop</p>',
			'<ul><li>test</li><li>|pop|</li><li>stop</li></ul> => <ul><li>test</li><li>|<br></li><li>stop</li></ul>',
			'<blockquote>t|est</blockquote><ol><li>test2</li><li>te|st3</li><li><a>test4</a></li></ol> => <blockquote>t|st3</blockquote><ol><li><a>test4</a></li></ol>',
			'<blockquote>t|est</blockquote><ol><li>test2</li><li>test3|</li><li><a>test4</a></li></ol> => <blockquote>t|</blockquote><ol><li><a>test4</a></li></ol>',
			'<ol><li>test2</li><li>test3|</li><li><a>test4</a></li></ol><blockquote>t|est</blockquote> => <ol><li>test2</li><li>test3|est</li></ol>',
			'<ol><li>test2</li><li>test3|</li><li><a>test4</a></li></ol><p>t|est</p> => <ol><li>test2</li><li>test3|est</li></ol>',
			'<ul><li>test2</li><li>test3|</li><li><a>test4</a></li></ul><p>t|est</p> => <ul><li>test2</li><li>test3|est</li></ul>',
			'<p>t|est</p><ul><li>test2</li><li>test3|</li><li><a>test4</a></li></ul> => <p>t|</p><ul><li><a>test4</a></li></ul>',
			'<p>t|est</p><ul><li>test2|</li><li>test3</li><li><a>test4</a></li></ul> => <p>t|</p><ul><li>test3</li><li><a>test4</a></li></ul>',
			'<p>t|est</p><table><tbody><tr><td>test2|</td><td>test3</td></tr><tr><td><a>test4</a></td><td><a>test4</a></td></tr></tbody></table> => <p>t|</p><table><tbody><tr><td><br></td><td>test3</td></tr><tr><td><a>test4</a></td><td><a>test4</a></td></tr></tbody></table>',
			'<table><tbody><tr><td>|test|</td><td>1</td></tr></tbody></table> => <table><tbody><tr><td>|<br></td><td>1</td></tr></tbody></table>',
			'<p>a | bc</p><p>de | fg</p> => <p>a | fg</p>',
			'<p>a | bc</p><div>de | fg</div> => <p>a | fg</p>',
			'<p>a | bc</p><div>de fg</div><p>|<br></p> => <p>a |<br></p>',
			'<p>first | stop</p><p>second | stop</p> => <p>first | stop</p>',
			'<p><em>p</em></p><p><em>a|</em></p> => <p><em>p</em></p><p><em>|</em></p>',
			'<p><em>|a|</em></p> => <p>|<br></p>',
			'<p><span>|a|</span></p> => <p>|<br></p>',
			'<p><strong>|a|</strong></p> => <p>|<br></p>',
			// The next letter keeps the bold deleted whole (#1784)
			'<p><em>italic</em><strong>|a|</strong></p> => <p><em>italic</em><strong>|</strong></p>',
			// #1282: backspace at the start of a styled run preceded by a <br>
			// must remove only the line break, not the whole run.
			'<p>text<br><br><em><strong><u>|Accident History!</u></strong></em></p> => <p>text<br><em><strong><u>|Accident History!</u></strong></em></p>',
			'<p>a<br><strong>|b</strong></p> => <p>a|<strong>b</strong></p>',
			'<p><em>ab</em><em>|cd</em></p> => <p><em>a|</em><em>cd</em></p>',
			'<table><tbody><tr><td>|ab</td></tr></tbody></table> => <table><tbody><tr><td>|ab</td></tr></tbody></table>',
			'<table><tbody><tr><td>ab</td><td>|ab</td></tr></tbody></table> => <table><tbody><tr><td>ab</td><td>|ab</td></tr></tbody></table>',
			'<p>ab|cd</p> => <p>a|cd</p>',
			'<p>ab<strong>cd</strong>|ef</p> => <p>ab<strong>c|</strong>ef</p>',
			'<p>ab<img src="tests/artio.jpg">|cd</p> => <p>ab|cd</p>',
			'<p>ab<span contenteditable="false">test</span>|cd</p> => <p>ab|cd</p>',
			'<p>ab<span contenteditable="false">test</span><strong>|cd</strong></p> => <p>ab|<strong>cd</strong></p>',
			'<p>ab</p><div contenteditable="false">test</div><p>|cd</p> => <p>ab|cd</p>',
			'<p>ab</p>\n <p>|<br></p> => <p>ab|</p>\n ',
			'<p>ab</p><p>|cd</p> => <p>ab|cd</p>',
			'<p>ab</p>\n<blockquote>|cd</blockquote> => <p>ab|cd</p>\n',
			'<p>ab</p>\n<h1>|cd</h1> => <p>ab|cd</p>\n',
			'<h1>cd</h1><p>|ab</p> => <h1>cd|ab</h1>',
			'<p>ab</p>\n\n\n<p><strong>|cd</strong></p> => <p>ab|<strong>cd</strong></p>\n\n\n',
			'<p>ab</p><p><strong>|cd</strong><em>ef</em></p> => <p>ab|<strong>cd</strong><em>ef</em></p>',
			'<p><strong>ab</strong></p><p><strong>|cd</strong></p> => <p><strong>ab|</strong><strong>cd</strong></p>',
			'<p><strong>ab</strong></p><p><strong><em>|cd</em></strong></p> => <p><strong>ab|</strong><strong><em>cd</em></strong></p>',
			'<p><strong>ab</strong></p><p><strong>|cd</strong><em>e</em></p> => <p><strong>ab|</strong><strong>cd</strong><em>e</em></p>',
			'<p><a>ab</a></p><p><strong>|cd</strong><em>e</em></p> => <p><a>ab</a><strong>|cd</strong><em>e</em></p>',
			'<ol><li>|ab</li><li>cd</li></ol> => <p>|ab</p><ol><li>cd</li></ol>',
			'<ol><li>ab</li><li>cd|</li></ol> => <ol><li>ab</li></ol><p>cd|</p> => Delete',
			'<ol><li>ab</li></ol><p>|cd</p> => <ol><li>ab|cd</li></ol>',
			'<p>ab</p><ol><li>|cd</li></ol> => <p>ab</p><p>|cd</p>',
			// #1691: a later item loses its bullet, as the first one does
			'<ol><li>ab</li><li>|cd</li></ol> => <ol><li>ab</li></ol><p>|cd</p>',
			// #1277: backspace at the start of a nested list item must not delete
			// a character from the parent item across the list boundary.
			'<ol><li>power<ol><li>|child</li></ol></li></ol> => <ol><li>power<p>|child</p></li></ol>',
			'<ul><li>power<ul><li>|child</li></ul></li></ul> => <ul><li>power<p>|child</p></li></ul>',
			'test<br>|plot => test|plot =>  => {"enter": "br"}',
			'test<br>|plot => testtext|plot =>  => {"enter": "br"}  => text',
			'test<br>p|lot => test<br>|lot =>  => {"enter": "br"}',
			'test<br>p| => test<br>|<br> =>  => {"enter": "br"}',
			'<ol><li>ab</li></ol><ul><li>|cd</li><li>e</li></ul> => <ol><li>ab</li></ol><p>|cd</p><ul><li>e</li></ul>',
			'<ul><li><h1>|1</h1></li><li><h1>2</h1></li><li><h1>3|</h1></li></ul> => <p>|<br></p>'
		].forEach(function (pars) {
			const [key, value, button, options, insert] = pars.split(' => ');

			describe(
				`For key "${key}"` +
					(options ? ' with options: ' + options : ''),
				function () {
					it(`Should be ${value}`, async () => {
						let jodit = editor;

						if (options) {
							editor.destruct();

							jodit = getJodit(
								(options && JSON.parse(options)) || {},
								area
							);
						}

						jodit.focus();
						jodit.value = key;

						setCursorToChar(jodit);
						simulateEvent(
							'keydown',
							button || Jodit.KEY_BACKSPACE,
							jodit.editor
						);
						// jodit.focus();
						// await jodit.async.requestIdlePromise();

						if (insert) {
							jodit.s.insertNode(jodit.createInside.text(insert));
						}
						// jodit.focus();
						replaceCursorToChar(jodit);

						const EXPECTED = sortAttributes(jodit.value).replace(
							/<span style="background-color:var\(--jd-color-background-default\)">([^<]+?)<\/span>/,
							'$1'
						);

						if (EXPECTED !== value) {
							strCompare(EXPECTED, value);
						}

						expect(EXPECTED).equals(value);
					});
				}
			);
		});
	});

	describe('For non collapsed range', function () {
		describe('Select part of text inside P element', function () {
			it('Should remove only selected range', function () {
				range.setStart(editor.editor.firstChild.firstChild, 2);
				range.setEnd(editor.editor.firstChild.firstChild, 4);

				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				expect('<p>te</p>').equals(editor.value);
			});
		});

		describe('Position after backspace', () => {
			it('Should be correct', async () => {
				editor.destruct();
				area.remove();
				area = appendTestArea(undefined, false);
				editor = getJodit(
					{
						disablePlugins: ['wrapNodes']
					},
					area
				);
				editor.value = '<p>test</p>';
				range = editor.s.createRange(true);
				editor.focus();
				editor.value =
					'<p><strong><span>&nbsp;</span></strong><br></p><p><strong><span>|&nbsp;</span></strong><br></p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				await editor.async.requestIdlePromise();

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				await editor.async.requestIdlePromise();

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
				await editor.async.requestIdlePromise();
				replaceCursorToChar(editor);
				expect('|').equals(editor.value);
			});
		});

		describe('Select whole text inside an element', function () {
			describe('Inside P', function () {
				it('Should remove selected range and remove this P', function () {
					range.selectNodeContents(editor.editor.firstChild);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect('<p><br></p>').equals(editor.value);
				});
			});

			describe('Inside table cell', function () {
				it('Should only remove selected range', function () {
					editor.value =
						'<table><tbody><tr><td>|test|</td><td>1</td></tr></tbody></table>';

					setCursorToChar(editor);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					replaceCursorToChar(editor);
					expect(sortAttributes(editor.value)).equals(
						'<table><tbody><tr><td>|<br></td><td>1</td></tr></tbody></table>'
					);
				});
			});

			describe('Nested table inside TD with trailing empty paragraph', function () {
				it('Should remove only the empty paragraph, not the nested table', function () {
					editor.value =
						'<table><tbody><tr><td><table><tbody><tr><td>nested</td></tr></tbody></table><p>|<br></p></td></tr></tbody></table>';

					setCursorToChar(editor);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(sortAttributes(editor.value)).equals(
						'<table><tbody><tr><td><table><tbody><tr><td>nested</td></tr></tbody></table></td></tr></tbody></table>'
					);
				});
			});
		});
	});

	describe('Unicode sequences', function () {
		describe('BackSpace', function () {
			it('Should remove previous unicode sequence before cursor', function () {
				editor.value = '<p>a阪😄👌|test</p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
				expect(editor.value).equals('<p>a阪😄test</p>');

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
				expect(editor.value).equals('<p>a阪test</p>');

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
				expect(editor.value).equals('<p>atest</p>');

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
				expect(editor.value).equals('<p>test</p>');
			});
		});

		describe('Delete', function () {
			it('Should remove previous unicode sequence before cursor', function () {
				editor.value = '<p>stop👌|😄阪test</p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
				expect(editor.value).equals('<p>stop👌阪test</p>');

				simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
				expect(editor.value).equals('<p>stop👌test</p>');

				simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
				expect(editor.value).equals('<p>stop👌est</p>');
			});
		});
	});

	describe('Edit simple text', function () {
		describe('BackSpace', function () {
			it('Should remove previous char before cursor', function () {
				range.setStart(editor.editor.firstChild.firstChild, 2);
				range.collapse(true);
				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				expect(editor.value).equals('<p>tst</p>');
			});

			describe('With spaces', function () {
				it('Should remove previous char before cursor', function () {
					editor.value = '<p>a b c |d e</p>';
					setCursorToChar(editor);

					for (let i = 1; i <= 4; i += 1) {
						simulateEvent(
							['keydown', 'keyup', 'keypress'],
							Jodit.KEY_BACKSPACE,
							editor.editor
						);
					}

					expect(editor.value).equals('<p>a d e</p>');
				});
			});

			describe('Text after SPAN and cursor on the left edge of a text', function () {
				it('Should remove char inside span', function () {
					editor.value = '<p><span>AAA</span>test</p>';

					range.setStart(editor.editor.firstChild.lastChild, 0);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(sortAttributes(editor.value)).equals(
						'<p><span>AA</span>test</p>'
					);
				});
			});

			describe('Cursor in the outside some element', function () {
				it('Should remove last char in the previous element', function () {
					editor.value = '<p><strong>123</strong></p>';

					range.setStartAfter(editor.editor.firstChild.firstChild);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(editor.value).equals('<p><strong>12</strong></p>');

					editor.s.insertHTML(' 1 ');
					expect(editor.value).equals(
						'<p><strong>12 1 </strong></p>'
					);
				});
			});

			describe('With pressed `ctrl/cmd`', function () {
				it('Should remove previous word before cursor', function () {
					if (Jodit.constants.IS_MAC) {
						// macOS leaves Ctrl+Backspace to the browser (#1683)
						this.skip();
					}

					editor.value = '<p>Hello evil| world</p>';
					setCursorToChar(editor);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor,
						function (opt) {
							opt.ctrlKey = true;
						}
					);

					expect(editor.value).equals('<p>Hello&nbsp; world</p>');
				});

				describe('Delete`', function () {
					it('Should remove next word text after cursor', function () {
						editor.value = '<p>Hello |evil world</p>';

						setCursorToChar(editor);

						simulateEvent(
							'keydown',
							Jodit.KEY_DELETE,
							editor.editor,
							function (opt) {
								opt.ctrlKey = true;
							}
						);

						expect(editor.value).equals('<p>Hello world</p>');
					});
				});
			});

			describe('With pressed `SHIFT`', function () {
				it('Should remove previous whole part of text before cursor', function () {
					editor.value = '<p>Hello evil| world</p>';
					setCursorToChar(editor);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor,
						function (opt) {
							opt.ctrlKey = true;
							opt.shiftKey = true;
						}
					);

					expect(editor.value).equals('<p> world</p>');
				});

				describe('Delete`', function () {
					it('Should remove next whole part of text after cursor', function () {
						editor.value = '<p>Hello |evil world</p>';

						setCursorToChar(editor);

						simulateEvent(
							'keydown',
							Jodit.KEY_DELETE,
							editor.editor,
							function (opt) {
								opt.ctrlKey = true;
								opt.shiftKey = true;
							}
						);

						expect(editor.value).equals('<p>Hello </p>');
					});
				});
			});
		});

		describe('Delete', function () {
			it('Should remove next char after cursor', function () {
				range.setStart(editor.editor.firstChild.firstChild, 2);
				range.collapse(true);
				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

				expect(editor.value).equals('<p>tet</p>');
			});
		});

		describe('Near with invisible char', function () {
			describe('BackSpace', function () {
				it('Should remove previous char and invisible char before cursor', function () {
					editor.value = '<p>te' + Jodit.INVISIBLE_SPACE + 'st</p>';

					range.setStart(editor.editor.firstChild.firstChild, 3);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(editor.value).equals('<p>tst</p>');
				});
			});

			describe('Delete', function () {
				it('Should remove next char and invisible char after cursor', function () {
					editor.value = '<p>te' + Jodit.INVISIBLE_SPACE + 'st</p>';

					range.setStart(editor.editor.firstChild.firstChild, 2);
					editor.s.selectRange(range);

					simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

					expect(editor.value).equals('<p>tet</p>');
				});
			});

			describe('After BackSpace/Delete left empty node', function () {
				describe('BackSpace', function () {
					it('Should remove the whole node', function () {
						editor.value = '<p>' + Jodit.INVISIBLE_SPACE + 's</p>';

						range.setStart(editor.editor.firstChild.firstChild, 2);
						editor.s.selectRange(range);

						simulateEvent(
							'keydown',
							Jodit.KEY_BACKSPACE,
							editor.editor
						);

						expect(editor.getNativeEditorValue()).equals(
							'<p><br></p>'
						);
					});
				});

				describe('Delete', function () {
					it('Should remove the whole node', function () {
						editor.value = '<p>d' + Jodit.INVISIBLE_SPACE + '</p>';

						range.setStart(editor.editor.firstChild.firstChild, 0);
						editor.s.selectRange(range);

						simulateEvent(
							'keydown',
							Jodit.KEY_DELETE,
							editor.editor
						);

						expect(editor.getNativeEditorValue()).equals(
							'<p><br></p>'
						);
					});
				});
			});
		});

		describe('Cursor after empty text node', function () {
			describe('BackSpace', function () {
				it('Should remove this empty text node and first normal char in the previous node', function () {
					const p = editor.editor.firstChild;

					p.appendChild(
						editor.createInside.text(
							Jodit.INVISIBLE_SPACE.repeat(4)
						)
					);

					p.appendChild(
						editor.createInside.text(
							Jodit.INVISIBLE_SPACE.repeat(4) + 'stop'
						)
					);

					expect(p.childNodes.length).equals(3);

					range.setStart(p.lastChild, 4);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(p.childNodes.length).equals(2);
					expect(editor.getNativeEditorValue()).equals(
						'<p>tesstop</p>'
					);
				});
			});

			describe('Delete', function () {
				it('Should remove this empty text node and first normal char in the next node', function () {
					const p = editor.editor.firstChild;

					p.appendChild(
						editor.createInside.text(
							Jodit.INVISIBLE_SPACE.repeat(4)
						)
					);

					p.appendChild(
						editor.createInside.text(
							Jodit.INVISIBLE_SPACE.repeat(4) + 'stop'
						)
					);

					expect(p.childNodes.length).equals(3);

					range.setStart(p.firstChild, 4);
					editor.s.selectRange(range);

					simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

					expect(p.childNodes.length).equals(2);
					expect(editor.getNativeEditorValue()).equals(
						'<p>testtop</p>'
					);
				});
			});
		});
	});

	describe('Near with some inseparable element', function () {
		describe('Backspace', function () {
			it('Should remove this element like simple char', function () {
				editor.value = '<p>test<img/>test</p>';

				range.setStartAfter(
					editor.editor.firstChild.firstChild.nextSibling
				);
				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				expect(editor.value).equals('<p>testtest</p>');
			});

			describe('Previous element has contenteditable false', function () {
				it('Should remove this element like simple char', function () {
					editor.value =
						'<p>test<a href="#" contenteditable="false">pop</a>|test</p>';

					setCursorToChar(editor);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					replaceCursorToChar(editor);
					expect(editor.value).equals('<p>test|test</p>');
				});
			});
		});

		describe('Delete', function () {
			it('Should remove this element like simple char', function () {
				editor.value = '<p>test<img/>test</p>';

				range.setStartBefore(
					editor.editor.firstChild.firstChild.nextSibling
				);
				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

				expect(editor.value).equals('<p>testtest</p>');
			});

			describe('Next element has contenteditable false', function () {
				it('Should remove this element like simple char', function () {
					editor.value =
						'<p>test<a href="#" contenteditable="false">pop</a>test</p>';

					range.setStartBefore(
						editor.editor.firstChild.firstChild.nextSibling
					);
					editor.s.selectRange(range);

					simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

					expect(editor.value).equals('<p>testtest</p>');
				});
			});
		});
	});

	describe('inside empty P', function () {
		describe('Backspace', function () {
			it('Should remove empty tag', function () {
				editor.destruct();
				area.remove();
				area = appendTestArea(undefined, false);
				editor = getJodit(
					{
						disablePlugins: ['wrapNodes']
					},
					area
				);
				editor.focus();
				editor.value = '<p>|<br></p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				editor.s.insertNode(editor.createInside.text(' 2 '));

				expect(editor.value).equals(' 2 ');
			});

			describe('Near has an element', function () {
				it('Should remove empty tag and set cursor in a previous element', function () {
					editor.value =
						'<table><tbody>' +
						'<tr><td>1</td></tr>' +
						'</tbody></table><p><br></p>';

					const range = editor.s.createRange();

					range.setStartBefore(editor.editor.lastChild.firstChild);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					editor.s.insertNode(editor.createInside.text(' 2 '));

					expect(editor.value).equals(
						'<table><tbody>' +
							'<tr><td>1 2 </td></tr>' +
							'</tbody></table>'
					);
				});

				describe('For formatted HTML', function () {
					it('Should work same', function () {
						editor.value = '<p>asdas</p>\n' + '<p><br></p>';

						const range = editor.s.createRange(true);

						range.setStartBefore(
							editor.editor.lastChild.firstChild
						);

						simulateEvent(
							'keydown',
							Jodit.KEY_BACKSPACE,
							editor.editor
						);

						editor.s.insertNode(editor.createInside.text(' 2 '));

						expect(editor.value).equals('<p>asdas 2 </p>\n');
					});
				});

				describe('Inside this element and this element empty', function () {
					it('Should remove this empty element', function () {
						editor.value = '<p>|<br></p>';
						setCursorToChar(editor);
						// editor.s.focus();

						simulateEvent(
							'keydown',
							Jodit.KEY_ENTER,
							editor.editor
						);

						editor.s.insertHTML('b');
						replaceCursorToChar(editor);
						expect(editor.value).equals('<p><br></p><p>b|</p>');
						setCursorToChar(editor);

						simulateEvent(
							'keydown',
							Jodit.KEY_BACKSPACE,
							editor.editor
						);
						replaceCursorToChar(editor);
						expect(editor.value).equals('<p><br></p><p>|<br></p>');
						setCursorToChar(editor);

						simulateEvent(
							'keydown',
							Jodit.KEY_BACKSPACE,
							editor.editor
						);

						expect(editor.value).equals('<p><br></p>');

						simulateEvent(
							'keydown',
							Jodit.KEY_BACKSPACE,
							editor.editor
						);

						expect(editor.value).equals('<p><br></p>');

						simulateEvent(
							'keydown',
							Jodit.KEY_BACKSPACE,
							editor.editor
						);

						expect(editor.value).equals('<p><br></p>');
					});
				});
			});
		});

		describe('Delete', function () {
			it('Should remove empty tag', function () {
				editor.destruct();
				area.remove();
				area = appendTestArea(undefined, false);
				editor = getJodit(
					{
						disablePlugins: ['wrapNodes']
					},
					area
				);
				editor.value = '<p>|<br></p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

				editor.s.insertNode(editor.createInside.text(' 2 '));

				expect(editor.value).equals(' 2 ');
			});

			describe('Near has element', function () {
				it('Should remove empty tag and set cursor in next element', function () {
					editor.value =
						'<p><br>|</p><table><tbody>' +
						'<tr><td></td></tr>' +
						'</tbody></table>';

					setCursorToChar(editor);

					simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

					editor.s.insertNode(editor.createInside.text(' 2 '));

					expect(editor.value).equals(
						'<table><tbody>' +
							'<tr><td> 2 </td></tr>' +
							'</tbody></table>'
					);
				});
			});
		});
	});

	describe('near empty tag', function () {
		describe('BR before P', function () {
			it('Should simple remove BR but cursor should leave inside P', function () {
				editor.value = '<br><p>test</p>';

				// set cursor in start of element

				range.setStartBefore(editor.editor.lastChild.firstChild);
				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				editor.s.insertNode(editor.createInside.text(' 2 '));
				expect(editor.value).equals('<p> 2 test</p>');
			});
		});

		describe('HR before P', function () {
			it('Should simply remove HR but the cursor should leave inside P', function () {
				editor.value = '<p>lets</p><hr><p>|test</p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				editor.s.insertNode(editor.createInside.text(' 2 '));
				expect(editor.value).equals('<p>lets</p><p> 2 test</p>');
			});

			describe('HR has different display style', function () {
				it('Should also remove HR but the cursor should leave inside P', function () {
					editor.destruct();
					const jodit = getJodit(
						{
							iframe: true,
							iframeStyle:
								Jodit.defaultOptions.iframeStyle +
								'hr {display: inline-block;}'
						},
						area
					);

					jodit.value = '<p>lets</p><hr><p>test</p>';

					const range = jodit.s.createRange();

					// set cursor in start of an element

					range.selectNodeContents(jodit.editor.lastChild);
					range.collapse(true);
					jodit.s.selectRange(range);

					simulateEvent('keydown', Jodit.KEY_BACKSPACE, jodit.editor);

					jodit.s.insertNode(jodit.createInside.text(' 2 '));
					expect(jodit.value).equals('<p>lets</p><p> 2 test</p>');
				});
			});
		});

		describe('The neighbor is empty H1', function () {
			describe('Backspace', function () {
				it('Should simply remove this H1', function () {
					editor.value = '<h1></h1><p>test</p>';

					range.setStartBefore(editor.editor.lastChild.firstChild);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(editor.value).equals('<p>test</p>');
				});

				describe('H1 with BR', function () {
					it('Should simply remove this H1', function () {
						editor.value = '<h1><br></h1><p>|test</p>';
						setCursorToChar(editor);

						simulateEvent(
							'keydown',
							Jodit.KEY_BACKSPACE,
							editor.editor
						);

						expect(editor.value).equals('<p>test</p>');
					});
				});
			});

			describe('Delete', function () {
				it('Should simply remove this H1', function () {
					editor.value = '<p>test|</p><h1></h1>';
					setCursorToChar(editor);

					simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

					expect(editor.value).equals('<p>test</p>');
				});

				describe('H1 with BR', function () {
					it('Should simply remove this H1', function () {
						editor.value = '<p>test|</p><h1><br></h1>';
						setCursorToChar(editor);
						simulateEvent(
							'keydown',
							Jodit.KEY_DELETE,
							editor.editor
						);

						expect(editor.value).equals('<p>test</p>');
					});
				});
			});
		});
	});

	describe('inside empty TD', function () {
		it('Should do nothing', function () {
			editor.value =
				'<table><tbody>' + '<tr><td></td></tr>' + '</tbody></table>';

			editor.s.setCursorIn(editor.editor.querySelector('td'));

			simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
			expect(
				'<table><tbody>' + '<tr><td></td></tr>' + '</tbody></table>'
			).equals(editor.value);

			editor.s.focus();
			editor.s.insertNode(editor.createInside.text(' 2 '));

			expect(
				'<table><tbody>' + '<tr><td> 2 </td></tr>' + '</tbody></table>'
			).equals(editor.value);
		});
	});

	describe('after last char inside tag', function () {
		describe('inside A', () => {
			it('Should remove empty tag and set cursor in a previous element', () => {
				editor.value = '<p><a href="#test">t|</a></p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				expect(editor.value).equals('<p><br></p>');
			});
		});

		describe('inside STRONG', () => {
			beforeEach(async () => {
				editor.value = '<p><strong>t|</strong></p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				await editor.async.requestIdlePromise();
			});

			it('Should stay inside empty tag', async () => {
				replaceCursorToChar(editor);
				expect(editor.value).equals('<p><strong>|</strong></p>');

				// INVISIBLE_SPACE
				expect(editor.getNativeEditorValue()).equals(
					'<p><strong>\ufeff|</strong></p>'
				);
			});

			describe('After enter text. This strong', () => {
				it('Should have only that text', async () => {
					editor.s.insertNode(editor.createInside.text(' a '));
					await waitingForEvent(editor, 'finishedCleanHTMLWorker');
					replaceCursorToChar(editor);
					expect(editor.value).equals('<p><strong> a |</strong></p>');
					// TODO: May be sometimes. Need fix clean-html.remove-inv-text-nodes
					// expect(editor.getNativeEditorValue()).equals(
					// 	'<p><strong> a |</strong></p>'
					// );
				});
			});
		});

		describe('inside P', function () {
			it('Should not remove empty tag', function () {
				editor.value = '<p>r</p><p>t</p>';

				editor.s.setCursorIn(editor.editor.lastChild, false);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				expect(editor.value).equals('<p>r</p><p><br></p>');
			});
		});
	});

	describe('Cursor after/before element', function () {
		describe('Backspace key', function () {
			it('Should remove that element', function () {
				editor.value = '<p><img src="tests/artio.jpg"/>|test</p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				expect('<p>test</p>').equals(editor.value);

				editor.s.insertNode(editor.createInside.text(' a '));
				expect('<p> a test</p>').equals(editor.value);
			});

			describe('After P before Table', function () {
				it('Should remove P', function () {
					editor.value =
						'<p><br></p><table><tbody><tr><td>1</td></tr></tbody></table>';

					const range = editor.s.createRange();

					range.setStartAfter(editor.editor.firstChild);
					range.collapse(true);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(editor.value).equals(
						'<table><tbody><tr><td>1</td></tr></tbody></table>'
					);

					editor.s.insertNode(editor.createInside.text(' a '));
					expect(editor.value).equals(
						'<p> a </p><table><tbody><tr><td>1</td></tr></tbody></table>'
					);
				});
			});
		});

		describe('Delete key', function () {
			it('Should remove that element', function () {
				editor.value = '<p>test|<img src="tests/artio.jpg"/></p>';
				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

				expect('<p>test</p>').equals(editor.value);

				editor.s.insertNode(editor.createInside.text(' a '));
				expect('<p>test a </p>').equals(editor.value);
			});
		});
	});

	describe('After contenteditable false', () => {
		it('Should remove this element', () => {
			editor.value =
				'<div data-jodit-page-break="true" contenteditable="false">Page break</div><p>|<br></p>';
			setCursorToChar(editor);

			simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

			expect('<p><br></p>').equals(editor.value);
		});
	});

	describe('On the edge of two tags', function () {
		describe('Backspace', function () {
			it('Should connect both elements in one element', function () {
				editor.value = '<p>Test</p><p>Test</p>';

				range.setStart(editor.editor.lastChild.firstChild, 0);
				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				expect(sortAttributes(editor.value)).equals('<p>TestTest</p>');

				editor.s.insertHTML(' a ');
				expect(editor.value).equals('<p>Test a Test</p>');
			});

			describe('inline elements', function () {
				it('Should move the cursor inside a first element', function () {
					editor.value =
						'<div><span style="color: rgb(0, 0, 255);">This is</span></div>\n' +
						'<div><span style="color: rgb(0, 0, 255);">my line</span></div>';

					range.setStart(
						editor.editor.querySelectorAll('span')[1].firstChild,
						0
					);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(sortAttributes(editor.value)).equals(
						'<div><span style="color:#0000FF">This is</span><span style="color:#0000FF">my line</span></div>\n'
					);

					editor.s.insertHTML(' a ');
					expect(sortAttributes(editor.value)).equals(
						'<div><span style="color:#0000FF">This is a </span><span style="color:#0000FF">my line</span></div>\n'
					);
				});
			});

			describe('Several elements', function () {
				it('Should connect both elements in one element and move all children in previous element', function () {
					editor.value =
						'<div><span>This is</span></div>\n' +
						'<div><span>|my line</span><strong>test</strong></div>';

					setCursorToChar(editor);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(sortAttributes(editor.value)).equals(
						'<div><span>This is</span><span>my line</span><strong>test</strong></div>\n'
					);
				});

				describe('Different elements', function () {
					it('Should move content', function () {
						editor.value =
							'<div><span>This is</span></div>\n' +
							'<div><strong>|my line</strong><strong>test</strong></div>';

						setCursorToChar(editor);

						simulateEvent(
							'keydown',
							Jodit.KEY_BACKSPACE,
							editor.editor
						);

						expect(sortAttributes(editor.value)).equals(
							'<div><span>This is</span><strong>my line</strong><strong>test</strong></div>\n'
						);
					});
				});
			});

			describe('P after UL and cursor on the left edge of P', function () {
				it('Should remove P and move all this content inside last LI', function () {
					editor.value =
						'<p>AAA</p>\n' +
						'<ul>\n' +
						'    <li>BBB</li>\n' +
						'    <li>BBB</li>\n' +
						'    <li>BBB</li>\n' +
						'</ul><p>CCC</p>';

					range.setStart(editor.editor.lastChild.firstChild, 0);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(sortAttributes(editor.value)).equals(
						'<p>AAA</p>\n' +
							'<ul>\n' +
							'    <li>BBB</li>\n' +
							'    <li>BBB</li>\n' +
							'    <li>BBBCCC</li>\n' +
							'</ul>'
					);

					editor.s.insertHTML(' a ');
					expect(editor.value).equals(
						'<p>AAA</p>\n' +
							'<ul>\n' +
							'    <li>BBB</li>\n' +
							'    <li>BBB</li>\n' +
							'    <li>BBB a CCC</li>\n' +
							'</ul>'
					);
				});
			});

			describe('H1 after P and cursor on the left edge of H1', function () {
				it('Should remove H1 and move all this content inside last P', function () {
					editor.value = '<p>AAA</p><h1>CCC</h1>';

					range.setStart(editor.editor.lastChild.firstChild, 0);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(sortAttributes(editor.value)).equals(
						'<p>AAACCC</p>'
					);
				});
			});

			describe('Space between two elements', function () {
				it('Should connect both elements in one element', function () {
					editor.value = '<p>Test</p> \n <p>Test</p>';

					range.setStart(editor.editor.lastChild.firstChild, 0);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(sortAttributes(editor.value)).equals(
						'<p>TestTest</p> \n '
					);

					editor.s.insertHTML(' a ');
					expect(editor.value).equals('<p>Test a Test</p> \n ');
				});
			});
		});

		describe('Delete', function () {
			it('Should connect both elements in one element', function () {
				editor.value = '<p>Test</p><p>Test</p>';

				range.setStartAfter(editor.editor.firstChild.firstChild);
				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

				expect(sortAttributes(editor.value)).equals('<p>TestTest</p>');

				editor.s.insertHTML(' a ');
				expect(editor.value).equals('<p>Test a Test</p>');
			});
		});
	});

	describe('In the middle of two UL elements', function () {
		describe('Backspace', function () {
			describe('In first LI of second UL', function () {
				it('Should move the content of this LI and put it inside new P', function () {
					editor.value =
						'<ul><li>Test</li></ul><ul><li>|Some text</li></ul>';

					setCursorToChar(editor);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(sortAttributes(editor.value)).equals(
						'<ul><li>Test</li></ul><p>Some text</p>'
					);

					editor.s.insertNode(editor.createInside.text(' a '));

					expect(sortAttributes(editor.value)).equals(
						'<ul><li>Test</li></ul><p> a Some text</p>'
					);
				});
			});

			describe('In the P element', function () {
				it('Should connect both UL in one element', function () {
					editor.value =
						'<ul><li>Test</li></ul><p>|<br></p><ul><li>Some text</li></ul>';

					setCursorToChar(editor);

					editor.s.focus();

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect(sortAttributes(editor.value)).equals(
						'<ul><li>Test</li><li>Some text</li></ul>'
					);

					editor.s.focus();
					editor.s.insertNode(editor.createInside.text(' a '));
					expect(editor.value).equals(
						'<ul><li>Test a </li><li>Some text</li></ul>'
					);
				});
			});
		});

		describe('Delete', function () {
			describe('In last LI of first UL', function () {
				it('Should connect both UL in one element', function () {
					editor.value =
						'<ul><li>Test|</li></ul><ul><li>Some text</li></ul>';

					setCursorToChar(editor);

					simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

					expect(sortAttributes(editor.value)).equals(
						'<ul><li>TestSome text</li></ul>'
					);

					editor.s.insertNode(editor.createInside.text(' a '));

					expect(sortAttributes(editor.value)).equals(
						'<ul><li>Test a Some text</li></ul>'
					);
				});
			});

			describe('In the P element', function () {
				it('Should connect both UL in one element', function () {
					editor.value =
						'<ul><li>Test</li><li> </li><li>Some text</li></ul>';

					range.setStart(editor.editor.firstChild.childNodes[1], 0);
					editor.s.selectRange(range);

					simulateEvent('keydown', Jodit.KEY_ENTER, editor.editor);

					expect(sortAttributes(editor.value)).equals(
						'<ul><li>Test</li></ul><p><br></p><ul><li>Some text</li></ul>'
					);

					editor.s.focus();
					simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);

					expect(sortAttributes(editor.value)).equals(
						'<ul><li>Test</li><li>Some text</li></ul>'
					);

					editor.s.focus();
					editor.s.insertNode(editor.createInside.text(' a '));
					expect(editor.value).equals(
						'<ul><li>Test</li><li> a Some text</li></ul>'
					);
				});
			});
		});
	});

	describe('Enter backspace/delete in the start of some LI', function () {
		describe('in first LI', function () {
			describe('Enter backspace', function () {
				it('Should remove this LI and move all content in P', function () {
					editor.value = '<ul><li>Test</li><li>Some text</li></ul>';

					range.setStart(
						editor.editor.firstChild.firstChild.firstChild,
						0
					);
					editor.s.selectRange(range);

					simulateEvent(
						'keydown',
						Jodit.KEY_BACKSPACE,
						editor.editor
					);

					expect('<p>Test</p><ul><li>Some text</li></ul>').equals(
						editor.value
					);

					editor.s.insertNode(editor.createInside.text(' a '));
					expect('<p> a Test</p><ul><li>Some text</li></ul>').equals(
						editor.value
					);
				});
			});

			describe('Enter delete', function () {
				it('Should remove all text content and after this remove that LI', function () {
					editor.value =
						'<ul><li>' +
						Jodit.INVISIBLE_SPACE +
						'</li><li>Some text</li></ul>';

					range.setStart(
						editor.editor.firstChild.firstChild.firstChild,
						0
					);
					editor.s.selectRange(range);

					simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
					expect('<ul><li>Some text</li></ul>').equals(editor.value);

					editor.s.insertNode(editor.createInside.text(' a '));
					expect('<ul><li> a Some text</li></ul>').equals(
						editor.value
					);
				});
			});
		});

		describe('in alone LI', function () {
			it('Should remove this LI and UL and move all content in P', function () {
				editor.value = '<ul><li>Test</li></ul>';

				range.setStart(
					editor.editor.firstChild.childNodes[0].firstChild,
					0
				);
				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

				expect('<p>Test</p>').equals(editor.value);

				editor.s.insertNode(editor.createInside.text(' a '));
				expect('<p> a Test</p>').equals(editor.value);
			});
		});

		it('Should take the bullet off this LI (#1691)', function () {
			editor.value = '<ul><li>Test</li><li>Some text</li></ul>';

			range.setStart(
				editor.editor.firstChild.childNodes[1].firstChild,
				0
			);

			editor.s.selectRange(range);

			simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);

			expect(editor.value).equals(
				'<ul><li>Test</li></ul><p>Some text</p>'
			);

			editor.s.insertNode(editor.createInside.text(' a '));
			expect(editor.value).equals(
				'<ul><li>Test</li></ul><p> a Some text</p>'
			);
		});

		describe('And a second Backspace, then Enter', function () {
			it('Should split this LI in two again', function () {
				editor.value = '<ul><li>Test</li><li>Some text</li></ul>';

				range.setStart(
					editor.editor.firstChild.childNodes[1].firstChild,
					0
				);
				editor.s.selectRange(range);

				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
				simulateEvent('keyup', Jodit.KEY_BACKSPACE, editor.editor);
				simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
				simulateEvent('keyup', Jodit.KEY_BACKSPACE, editor.editor);

				expect('<ul><li>TestSome text</li></ul>').equals(editor.value);

				simulateEvent('keydown', Jodit.KEY_ENTER, editor.editor);

				expect(editor.value).equals(
					'<ul><li>Test</li><li>Some text</li></ul>'
				);
			});
		});
	});
});

// https://github.com/xdan/jodit/issues/1691
describe('Backspace at the start of a later list item', () => {
	[
		[
			'<ul><li>One</li><li>|Two</li><li>Three</li></ul>',
			'<ul><li>One</li></ul><p>|Two</p><ul><li>Three</li></ul>'
		],
		[
			'<ul><li>One</li><li>|Two</li></ul>',
			'<ul><li>One</li></ul><p>|Two</p>'
		],
		[
			'<ol><li>One</li><li>|Two</li><li>Three</li></ol>',
			'<ol><li>One</li></ol><p>|Two</p><ol start="2"><li>Three</li></ol>'
		],
		[
			'<ol start="5"><li>One</li><li>|Two</li><li>Three</li></ol>',
			'<ol start="5"><li>One</li></ol><p>|Two</p><ol start="6"><li>Three</li></ol>'
		],
		[
			'<ul class="tasks"><li>One</li><li>|Two</li><li>Three</li></ul>',
			'<ul class="tasks"><li>One</li></ul><p>|Two</p><ul class="tasks"><li>Three</li></ul>'
		],
		[
			'<ul><li>One</li><li><strong>|Two</strong> three</li></ul>',
			'<ul><li>One</li></ul><p><strong>|Two</strong> three</p>'
		],
		[
			'<ul><li>One<ul><li>A</li><li>|B</li><li>C</li></ul></li></ul>',
			'<ul><li>One<ul><li>A</li></ul><p>|B</p><ul><li>C</li></ul></li></ul>'
		],
		[
			'<ul><li>One<ul><li>A</li><li>|B</li></ul></li></ul>',
			'<ul><li>One<ul><li>A</li></ul><p>|B</p></li></ul>'
		],
		['<ul><li>One</li><li>|</li></ul>', '<ul><li>One|</li></ul>']
	].forEach(([source, result]) => {
		it(`Should take the bullet off: ${source} => ${result}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
			replaceCursorToChar(editor);

			expect(sortAttributes(editor.value)).equals(result);
		});
	});

	it('Should join the paragraph to the item above on the second Backspace', () => {
		const editor = getJodit({ history: { timeout: 0 } });
		editor.value = '<ol><li>One</li><li>|Two</li><li>Three</li></ol>';
		setCursorToChar(editor);

		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
		replaceCursorToChar(editor);

		expect(sortAttributes(editor.value)).equals(
			'<ol><li>One|Two</li></ol><ol start="2"><li>Three</li></ol>'
		);
	});

	it('Should leave Delete at the end of an item alone', () => {
		const editor = getJodit({ history: { timeout: 0 } });
		editor.value = '<ul><li>One|</li><li>Two</li></ul>';
		setCursorToChar(editor);

		simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
		replaceCursorToChar(editor);

		expect(sortAttributes(editor.value)).equals(
			'<ul><li>One|Two</li></ul>'
		);
	});
});

// https://github.com/xdan/jodit/issues/1687
describe('Delete by word, as the browsers do on Windows', () => {
	[
		[
			'backspaceWordButton',
			'<p>One two |three four</p>',
			'<p>One |three four</p>'
		],
		[
			'backspaceWordButton',
			'<p>One two thr|ee four</p>',
			'<p>One two |ee four</p>'
		],
		[
			'backspaceWordButton',
			'<p>One two| three four</p>',
			'<p>One | three four</p>'
		],
		['backspaceWordButton', '<p>Hello, world|</p>', '<p>Hello, |</p>'],
		[
			'backspaceWordButton',
			'<p>One two&nbsp; |three</p>',
			'<p>One |three</p>'
		],
		['backspaceWordButton', '<p>Two|</p>', '<p>|<br></p>'],
		['backspaceWordButton', '<p>One</p><p>|Two</p>', '<p>One|Two</p>'],
		[
			'deleteWordButton',
			'<p>One two |three four</p>',
			'<p>One two |four</p>'
		],
		[
			'deleteWordButton',
			'<p>One two thr|ee four</p>',
			'<p>One two thr|four</p>'
		],
		[
			'deleteWordButton',
			'<p>One two| three four</p>',
			'<p>One two|three four</p>'
		]
	].forEach(([command, source, result]) => {
		it(`Should turn ${source} into ${result} with ${command}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			editor.execCommand(command);
			replaceCursorToChar(editor);

			expect(sortAttributes(editor.value)).equals(result);
		});
	});
});

// https://github.com/xdan/jodit/issues/1693
describe('Backspace/Delete between a block and bare text in the same parent', () => {
	[
		[
			'Backspace',
			'<ul><li>One<p>|Two</p></li></ul>',
			'<ul><li>One|Two</li></ul>'
		],
		[
			'Backspace',
			'<div class="box">One<p>|Two</p></div>',
			'<div class="box">One|Two</div>'
		],
		[
			'Backspace',
			'<blockquote>One<p>|Two</p></blockquote>',
			'<blockquote>One|Two</blockquote>'
		],
		[
			'Backspace',
			'<ul><li>One<strong>!</strong><p>|Two</p></li></ul>',
			'<ul><li>One<strong>!|</strong>Two</li></ul>'
		],
		[
			'Backspace',
			'<ul><li>One<p>|Two</p><p>Three</p></li></ul>',
			'<ul><li>One|Two<p>Three</p></li></ul>'
		],
		[
			'Backspace',
			'<ul><li>One<p>|Two</p>Three</li></ul>',
			'<ul><li>One|Two<br>Three</li></ul>'
		],
		[
			'Delete',
			'<ul><li><p>One|</p>Two</li></ul>',
			'<ul><li><p>One|Two</p></li></ul>'
		],
		[
			'Delete',
			'<div class="box"><p>One|</p>Two</div>',
			'<div class="box"><p>One|Two</p></div>'
		],
		[
			'Delete',
			'<ul><li><p>One|</p>Two<br>Three</li></ul>',
			'<ul><li><p>One|Two</p>Three</li></ul>'
		]
	].forEach(([key, source, result]) => {
		it(`Should join the text on ${key}: ${source} => ${result}`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			simulateEvent(
				'keydown',
				key === 'Delete' ? Jodit.KEY_DELETE : Jodit.KEY_BACKSPACE,
				editor.editor
			);
			replaceCursorToChar(editor);

			expect(sortAttributes(editor.value)).equals(result);
		});
	});

	it('Should join a nested first item to its parent on the second Backspace', () => {
		const editor = getJodit({ history: { timeout: 0 } });
		editor.value = '<ul><li>One<ul><li>|Sub</li></ul></li></ul>';
		setCursorToChar(editor);

		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
		simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
		replaceCursorToChar(editor);

		expect(sortAttributes(editor.value)).equals(
			'<ul><li>One|Sub</li></ul>'
		);
	});
});

describe('Bare text next to a block in the same parent', function () {
	const cases = [
		['<div><p>a</p>|b</div>', 'backspaceButton', '<div><p>a|b</p></div>'],
		[
			'<div><p>a</p>|b<br>c</div>',
			'backspaceButton',
			'<div><p>a|b</p>c</div>'
		],
		[
			'<blockquote><p>One</p>|Two</blockquote>',
			'backspaceButton',
			'<blockquote><p>One|Two</p></blockquote>'
		],
		['<div>a|<p>b</p>c</div>', 'deleteButton', '<div>a|b<br>c</div>'],
		['<div>a|<p>b</p></div>', 'deleteButton', '<div>a|b</div>'],
		['text<div><p>|x</p></div>', 'backspaceButton', '<p>text|x</p>']
	];

	cases.forEach(([html, command, result]) => {
		it(`Should turn ${html} into ${result} with ${command}`, function () {
			const editor = getJodit();
			editor.value = html;
			setCursorToChar(editor);
			editor.execCommand(command);
			replaceCursorToChar(editor);
			expect(editor.value).equals(result);
		});
	});

	it('Should not give the second half of a split list the id of the first', function () {
		const editor = getJodit();
		editor.value =
			'<ol id="x" class="c"><li>One</li><li>|Two</li><li>Three</li></ol>';
		setCursorToChar(editor);
		editor.execCommand('backspaceButton');
		replaceCursorToChar(editor);
		expect(editor.value).equals(
			'<ol id="x" class="c"><li>One</li></ol><p>|Two</p><ol class="c" start="2"><li>Three</li></ol>'
		);
	});
});

describe('Non-editable neighbours, follow-ups to #1708', function () {
	const cases = [
		[
			'<p>a|</p><div contenteditable="false">1</div><div contenteditable="false">2</div><p>b</p>',
			'deleteButton',
			'<p>a|</p><div contenteditable="false">2</div><p>b</p>'
		],
		[
			'<p>a</p><div contenteditable="false">1</div><div contenteditable="false">2</div><p>|b</p>',
			'backspaceButton',
			'<p>a</p><div contenteditable="false">1</div><p>|b</p>'
		],
		[
			'<ul><li>A</li><li contenteditable="false">X</li><li>|B</li></ul>',
			'backspaceButton',
			'<ul><li>A</li><li>|B</li></ul>'
		],
		[
			'<ul><li>A|</li><li contenteditable="false">X</li><li>B</li></ul>',
			'deleteButton',
			'<ul><li>A|B</li></ul>'
		]
	];

	cases.forEach(([html, command, result]) => {
		it(`Should turn ${html} into ${result} with ${command}`, function () {
			const editor = getJodit();
			editor.value = html;
			setCursorToChar(editor);
			editor.execCommand(command);
			replaceCursorToChar(editor);
			expect(editor.value).equals(result);
		});
	});
});

// https://github.com/xdan/jodit/issues/1006
describe('Backspace and Delete that an input method (IME) uses', () => {
	const keyDown = (editor, key, keyCode) => {
		const event = new editor.ew.KeyboardEvent('keydown', {
			key,
			keyCode,
			bubbles: true,
			cancelable: true
		});

		editor.editor.dispatchEvent(event);
		return event;
	};

	[
		// Safari: the Backspace that removes the last composed character comes after compositionend
		['<p>abc|</p>', Jodit.KEY_BACKSPACE, true],
		['<p>abc</p><p>|<br></p>', Jodit.KEY_BACKSPACE, true],
		// Safari: a Korean syllable losing a letter, with no composition
		['<p>abc하|</p>', Jodit.KEY_BACKSPACE, false],
		['<p>|abc</p>', Jodit.KEY_DELETE, true]
	].forEach(([source, key, composition]) => {
		it(`Should leave ${key} in ${source} to the input method`, () => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = source;
			setCursorToChar(editor);

			composition && simulateEvent('compositionend', editor.editor);
			const event = keyDown(editor, key, 229);
			replaceCursorToChar(editor);

			expect(event.defaultPrevented).is.false;
			expect(editor.value).equals(source);
		});
	});

	it('Should delete a character on the next Backspace', () => {
		const editor = getJodit({ history: { timeout: 0 } });
		editor.value = '<p>abc|</p>';
		setCursorToChar(editor);

		simulateEvent('compositionend', editor.editor);
		keyDown(editor, Jodit.KEY_BACKSPACE, 229);
		keyDown(editor, Jodit.KEY_BACKSPACE, 8);
		replaceCursorToChar(editor);

		expect(editor.value).equals('<p>ab|</p>');
	});
});

// https://github.com/xdan/jodit/issues/1863
describe('Backspace in an empty paragraph right after a comment', () => {
	it('Should remove the empty paragraph without throwing', () => {
		const editor = getJodit({ history: { timeout: 0 } });

		editor.value = '<!--x--><p>|<br></p>';
		setCursorToChar(editor);

		expect(() => {
			simulateEvent('keydown', Jodit.KEY_BACKSPACE, editor.editor);
		}).does.not.throw();

		expect(editor.value).equals('<!--x-->');
	});
});

// https://github.com/xdan/jodit/issues/1863
describe('Delete in an empty paragraph right before a comment', () => {
	it('Should remove the empty paragraph without throwing', () => {
		const editor = getJodit({ history: { timeout: 0 } });

		editor.value = '<p>|<br></p><!--x-->';
		setCursorToChar(editor);

		expect(() => {
			simulateEvent('keydown', Jodit.KEY_DELETE, editor.editor);
		}).does.not.throw();

		expect(editor.value).equals('<!--x-->');
	});
});
