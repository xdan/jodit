/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

describe('Link plugin', () => {
	const openLinkFor = (value, options) => {
		const editor = getJodit(options);
		editor.value = value;
		setCursorToChar(editor);

		clickButton('link', editor);
		return { editor, popup: getOpenedPopup(editor) };
	};

	// The list opens in a popup of its own, outside the form
	const list = () => document.querySelector('.jodit-link-anchors');
	const toggle = popup => popup.querySelector('.jodit-link-anchors__toggle');
	const openList = popup => {
		simulateEvent('click', toggle(popup));
		return list();
	};
	const items = () =>
		Array.from(list().querySelectorAll('.jodit-link-anchors__item'));
	const texts = (part, from = items()) =>
		from.map(
			item =>
				item.querySelector('.jodit-link-anchors__' + part)
					?.textContent ?? ''
		);
	const isOpen = popup =>
		Boolean(popup.isConnected && popup.getClientRects().length);

	// https://github.com/xdan/jodit/issues/1715
	describe('Anchors in the document (#1715)', () => {
		const ANCHORS =
			'<h2><a id="fees"></a>School fees</h2>' +
			'<p>Uniform<a name="uniform"></a> is sold on Thursdays.</p>';

		it("should list the document's anchors by the text after them, under a heading, from its arrow", () => {
			const { popup } = openLinkFor('<p>|See the fees|</p>' + ANCHORS);

			expect(list()).is.null;
			expect(toggle(popup).getAttribute('aria-expanded')).equals('false');

			const heading = openList(popup).querySelector(
				'.jodit-link-anchors__heading'
			);

			expect(toggle(popup).getAttribute('aria-expanded')).equals('true');
			expect(heading.textContent).equals('On this page');
			expect(toggle(popup).getAttribute('aria-label')).equals(
				'Link to an anchor'
			);
			expect(heading.parentElement.getAttribute('role')).equals('group');
			expect(
				heading.parentElement.getAttribute('aria-labelledby')
			).equals(heading.id);
			expect(texts('text')).deep.equals([
				'School fees',
				'is sold on Thursdays.'
			]);
			expect(texts('name')).deep.equals(['#fees', '#uniform']);
		});

		it('should fill in the anchor picked, leaving the form open to insert the link', () => {
			const { editor, popup } = openLinkFor(
				'<p>|See the fees|</p>' + ANCHORS
			);

			openList(popup);
			simulateEvent('click', items()[0]);

			expect(popup.querySelector('[ref=url_input]').value).equals(
				'#fees'
			);
			expect(popup.querySelector('[ref=content_input]').value).equals(
				'See the fees'
			);
			expect(list()).is.null;
			expect(isOpen(popup)).is.true;
			expect(editor.value).equals('<p>See the fees</p>' + ANCHORS);

			simulateEvent('submit', popup.querySelector('form'));

			expect(editor.value).equals(
				'<p><a href="#fees">See the fees</a></p>' + ANCHORS
			);
		});

		it('should give a link with no text the text after the anchor', () => {
			const { editor, popup } = openLinkFor('<p>See |</p>' + ANCHORS);

			openList(popup);
			simulateEvent('click', items()[1]);
			simulateEvent('submit', popup.querySelector('form'));

			expect(editor.value).equals(
				'<p>See <a href="#uniform">is sold on Thursdays.</a></p>' +
					ANCHORS
			);
		});

		it('should change the text it filled in when another anchor is picked, but not text typed', () => {
			const { popup } = openLinkFor('<p>See |</p>' + ANCHORS);
			const content = popup.querySelector('[ref=content_input]');

			openList(popup);
			simulateEvent('click', items()[1]);
			openList(popup);
			simulateEvent('click', items()[0]);

			expect(content.value).equals('School fees');

			content.value = 'Fees';
			openList(popup);
			simulateEvent('click', items()[1]);

			expect(content.value).equals('Fees');
		});

		it('should start closed for a link to an anchor too, and mark the anchor in the URL', () => {
			const { popup } = openLinkFor(
				'<p><a href="#uniform">See |the| uniform</a></p>' + ANCHORS
			);

			expect(list()).is.null;

			openList(popup);

			expect(
				items().map(item => item.getAttribute('aria-current'))
			).deep.equals(['false', 'true']);

			simulateEvent('click', items()[0]);
			openList(popup);

			expect(
				items().map(item => item.getAttribute('aria-current'))
			).deep.equals(['true', 'false']);
		});

		it('should keep room for the text beside a long anchor name', () => {
			const { popup } = openLinkFor(
				'<p>|See the fees|</p>' +
					'<h2><a id="fees-for-2027-including-donations-and-camps"></a>Fees for 2027, including donations and camps</h2>' +
					'<h2><a id="uniform"></a>Uniform, hats and shoes, and where to buy them second hand</h2>' +
					'<h2><a id="enrolment-zone-map-and-out-of-zone-ballot"></a>Zone</h2>'
			);

			openList(popup);

			const [long, short, wide] = items().map(item => {
				const part = name =>
					item.querySelector('.jodit-link-anchors__' + name);
				const width = name =>
					part(name).getBoundingClientRect().width / item.clientWidth;

				const cut = name =>
					part(name).scrollWidth > part(name).clientWidth;

				return {
					text: width('text'),
					name: width('name'),
					textCut: cut('text'),
					nameCut: cut('name')
				};
			});

			expect(long.text).is.above(0.5);
			expect(long.name).is.above(0.25).and.at.most(0.35);
			expect(long.nameCut).is.true;
			expect(short.text).is.above(0.5);
			expect(short.nameCut).is.false;
			expect(wide.textCut).is.false;
		});

		it('should close the list from its arrow, keeping the form open', () => {
			const { popup } = openLinkFor('<p>|See the fees|</p>' + ANCHORS);

			openList(popup);
			simulateEvent('mousedown', toggle(popup));
			simulateEvent('click', toggle(popup));

			expect(list()).is.null;
			expect(toggle(popup).getAttribute('aria-expanded')).equals('false');
			expect(isOpen(popup)).is.true;
		});

		it('should keep both open on a click in the list, and close the list on a click in the form', () => {
			const { popup } = openLinkFor('<p>|See the fees|</p>' + ANCHORS);

			openList(popup);
			simulateEvent(
				'mousedown',
				list().querySelector('.jodit-link-anchors__heading')
			);

			expect(list()).is.not.null;
			expect(isOpen(popup)).is.true;

			simulateEvent(
				'mousedown',
				popup.querySelector('[ref=content_input]')
			);

			expect(list()).is.null;
			expect(isOpen(popup)).is.true;
		});

		it('should close the list once an address is typed', () => {
			const { popup } = openLinkFor('<p>|See the fees|</p>' + ANCHORS);
			const url = popup.querySelector('[ref=url_input]');

			openList(popup);
			url.value = 'https://example.com';
			simulateEvent('input', url);

			expect(list()).is.null;
		});

		it('should go into the list with the down arrow, and back with Escape', () => {
			const { popup } = openLinkFor('<p>|See the fees|</p>' + ANCHORS);
			const url = popup.querySelector('[ref=url_input]');
			const press = (key, target) =>
				simulateEvent('keydown', target, options => {
					options.key = key;
				});

			press('ArrowDown', url);
			expect(document.activeElement).equals(items()[0]);

			press('ArrowDown', items()[0]);
			expect(document.activeElement).equals(items()[1]);

			press('ArrowUp', items()[1]);
			expect(document.activeElement).equals(items()[0]);

			press('Escape', items()[0]);
			expect(list()).is.null;
			expect(document.activeElement).equals(url);
			expect(isOpen(popup)).is.true;

			press('ArrowDown', url);
			press('Escape', url);
			expect(list()).is.null;
			expect(isOpen(popup)).is.true;
		});

		it('should leave the list out of a document with no anchors', () => {
			const { popup } = openLinkFor('<p>|See the fees|</p>');

			expect(toggle(popup)).is.null;
			expect(list()).is.null;
			expect(popup.querySelector('[ref=url_input]').placeholder).equals(
				'http://'
			);
		});

		it('should destruct the list with the form, whether it opened or not', () => {
			const { editor, popup } = openLinkFor(
				'<p>|See the fees|</p>' + ANCHORS
			);
			const lists = () =>
				Array.from(editor.components).filter(
					component =>
						component instanceof Jodit.modules.Popup &&
						component.container.querySelector('.jodit-link-anchors')
				);

			expect(lists().length).equals(1);

			editor.e.fire('closeAllPopups');
			expect(isOpen(popup)).is.false;
			expect(lists().length).equals(0);

			clickButton('link', editor);
			openList(getOpenedPopup(editor));
			const [dropdown] = lists();

			editor.e.fire('closeAllPopups');
			expect(list()).is.null;
			expect(lists().length).equals(0);
			expect(dropdown.isDestructed).is.true;
		});
	});

	// https://github.com/xdan/jodit/issues/1755
	describe('Links to choose from (#1755)', () => {
		const ANCHOR = '<h2><a id="fees"></a>Fees for 2027</h2>';
		const LINKS = [
			{ text: 'School fees', url: '/pages/fees', description: 'Page' },
			{ text: 'Enrolment', url: '/forms/enrol', description: 'Form' },
			{ text: 'Term dates', url: '/pages/term-dates' }
		];

		const withLinks = (value, list = LINKS, options = {}) =>
			openLinkFor(value, { link: { list, ...options } });
		const headings = () =>
			Array.from(
				list().querySelectorAll('.jodit-link-anchors__heading')
			).filter(heading => !heading.closest('[hidden]'));
		const shown = () => items().filter(item => !item.closest('[hidden]'));
		const tabs = () =>
			Array.from(list().querySelectorAll('.jodit-link-anchors__tab'));
		const counts = () =>
			tabs().map(
				tab =>
					tab.querySelector('.jodit-link-anchors__count').textContent
			);
		const selectedTab = () =>
			tabs().find(tab => tab.getAttribute('aria-selected') === 'true')
				.firstChild.textContent;
		const type = (url, value, inputType = 'insertText') => {
			url.value = value;
			simulateEvent('input', url, options => {
				options.inputType = inputType;
			});
		};
		const press = (key, target) =>
			simulateEvent('keydown', target, options => {
				options.key = key;
			});

		it('should give the links and the anchors a tab each, links first, with their counts and descriptions', () => {
			const { popup } = withLinks('<p>|See the fees|</p>' + ANCHOR);

			expect(toggle(popup).getAttribute('aria-label')).equals(
				'Choose a link'
			);
			expect(popup.querySelector('[ref=url_input]').placeholder).equals(
				'Search or paste a link'
			);

			openList(popup);

			const [linksTab, anchorsTab] = tabs();

			expect(headings()).deep.equals([]);
			expect(linksTab.parentElement.getAttribute('role')).equals(
				'tablist'
			);
			expect(tabs().map(tab => tab.firstChild.textContent)).deep.equals([
				'Links',
				'On this page'
			]);
			expect(counts()).deep.equals(['3', '1']);
			expect(selectedTab()).equals('Links');
			expect(texts('text', shown())).deep.equals([
				'School fees',
				'Enrolment',
				'Term dates'
			]);
			expect(texts('name', shown())).deep.equals(['Page', 'Form', '']);

			const panel = shown()[0].parentElement;

			expect(panel.getAttribute('role')).equals('tabpanel');
			expect(panel.getAttribute('aria-labelledby')).equals(linksTab.id);
			expect(linksTab.getAttribute('aria-controls')).equals(panel.id);

			simulateEvent('click', anchorsTab);

			expect(selectedTab()).equals('On this page');
			expect(linksTab.getAttribute('aria-selected')).equals('false');
			expect(texts('text', shown())).deep.equals(['Fees for 2027']);
			expect(texts('name', shown())).deep.equals(['#fees']);
			expect(list()).is.not.null;
			expect(isOpen(popup)).is.true;
		});

		it('should give the arrow a title only with useNativeTooltip', () => {
			[true, false].forEach(useNativeTooltip => {
				const { popup } = openLinkFor('<p>|See the fees|</p>', {
					useNativeTooltip,
					link: { list: LINKS }
				});

				expect(toggle(popup).title).equals(
					useNativeTooltip ? 'Choose a link' : ''
				);
			});
		});

		it('should show the arrow for links alone, in a document with no anchors, under a heading', () => {
			const { popup } = withLinks('<p>|See the fees|</p>');

			openList(popup);

			expect(list().querySelector('.jodit-link-anchors__tabs').hidden).is
				.true;
			expect(headings().map(heading => heading.textContent)).deep.equals([
				'Links'
			]);
			expect(texts('text')).deep.equals([
				'School fees',
				'Enrolment',
				'Term dates'
			]);
		});

		it('should fill in the link picked, and give a link with no text its text', () => {
			const { editor, popup } = withLinks('<p>See |</p>');

			openList(popup);
			simulateEvent('click', items()[1]);

			expect(popup.querySelector('[ref=url_input]').value).equals(
				'/forms/enrol'
			);
			expect(popup.querySelector('[ref=content_input]').value).equals(
				'Enrolment'
			);
			expect(list()).is.null;
			expect(isOpen(popup)).is.true;

			simulateEvent('submit', popup.querySelector('form'));

			expect(editor.value).equals(
				'<p>See <a href="/forms/enrol">Enrolment</a></p>'
			);
		});

		it('should mark the link in the URL', () => {
			const { popup } = withLinks(
				'<p><a href="/pages/term-dates">See |the| dates</a></p>'
			);

			openList(popup);

			expect(
				items().map(item => item.getAttribute('aria-current'))
			).deep.equals(['false', 'false', 'true']);
		});

		it('should open on the tab of the place in the URL', () => {
			const { popup } = withLinks(
				'<p><a href="#fees">See |the| fees</a></p>' + ANCHOR
			);

			openList(popup);

			expect(selectedTab()).equals('On this page');
			expect(texts('text', shown())).deep.equals(['Fees for 2027']);
			expect(shown()[0].getAttribute('aria-current')).equals('true');
		});

		it('should open as an address is typed, with the places whose text or address holds it, counted on their tabs', () => {
			const { popup } = withLinks('<p>|See the fees|</p>' + ANCHOR);
			const url = popup.querySelector('[ref=url_input]');

			type(url, 'Fees');

			expect(list()).is.not.null;
			expect(counts()).deep.equals(['1', '1']);
			expect(texts('text', shown())).deep.equals(['School fees']);

			type(url, '/forms');

			expect(counts()).deep.equals(['1', '0']);
			expect(tabs()[1].getAttribute('aria-disabled')).equals('true');
			expect(texts('text', shown())).deep.equals(['Enrolment']);

			press('ArrowDown', url);

			expect(document.activeElement).equals(shown()[0]);

			// A tab with nothing found gives way to one with something
			type(url, '2027');

			expect(counts()).deep.equals(['0', '1']);
			expect(selectedTab()).equals('On this page');
			expect(texts('text', shown())).deep.equals(['Fees for 2027']);

			type(url, 'https://example.com');

			expect(list()).is.null;
		});

		const walk = keys =>
			keys.map(key => {
				press(key, document.activeElement);
				return texts('text', [document.activeElement])[0];
			});

		it('should go up and down through the places found, and stop at the ends', () => {
			const { popup } = withLinks('<p>|See the fees|</p>' + ANCHOR);
			const url = popup.querySelector('[ref=url_input]');

			type(url, '/pages');
			url.focus();

			expect(
				walk([
					'ArrowDown',
					'ArrowDown',
					'ArrowDown',
					'ArrowUp',
					'ArrowUp'
				])
			).deep.equals([
				'School fees',
				'Term dates',
				'Term dates',
				'School fees',
				'School fees'
			]);
		});

		it('should open with everything from the down arrow when nothing was found', () => {
			const { popup } = withLinks('<p>|See the fees|</p>' + ANCHOR);
			const url = popup.querySelector('[ref=url_input]');

			type(url, 'nothing like it');
			url.focus();
			press('ArrowUp', url);

			expect(list()).is.null;
			expect(document.activeElement).equals(url);

			expect(walk(['ArrowDown', 'ArrowDown', 'ArrowUp'])).deep.equals([
				'School fees',
				'Enrolment',
				'School fees'
			]);
			expect(counts()).deep.equals(['3', '1']);
		});

		it('should go to the other tab with the left and right arrows', () => {
			const { popup } = withLinks('<p>|See the fees|</p>' + ANCHOR);

			press('ArrowDown', popup.querySelector('[ref=url_input]'));

			expect(document.activeElement).equals(shown()[0]);

			press('ArrowRight', shown()[0]);

			expect(selectedTab()).equals('On this page');
			expect(document.activeElement).equals(shown()[0]);
			expect(texts('text', [document.activeElement])).deep.equals([
				'Fees for 2027'
			]);

			press('ArrowLeft', document.activeElement);

			expect(selectedTab()).equals('Links');
			expect(texts('text', [document.activeElement])).deep.equals([
				'School fees'
			]);
		});

		it('should open with everything from the arrow, after a search', () => {
			const { popup } = withLinks('<p>|See the fees|</p>' + ANCHOR);
			const url = popup.querySelector('[ref=url_input]');

			type(url, 'enrol');
			simulateEvent('mousedown', toggle(popup));
			simulateEvent('click', toggle(popup));

			expect(list()).is.null;

			openList(popup);

			expect(counts()).deep.equals(['3', '1']);
			expect(shown().length).equals(3);
		});

		it('should close as Tab moves on to the fields it covers', () => {
			const { popup } = withLinks('<p>|See the fees|</p>');
			const url = popup.querySelector('[ref=url_input]');

			type(url, 'fees');
			press('Tab', url);

			expect(list()).is.null;
			expect(isOpen(popup)).is.true;
		});

		it('should leave it closed for a pasted address', () => {
			const { popup } = withLinks('<p>|See the fees|</p>');
			const url = popup.querySelector('[ref=url_input]');

			type(url, '/pages/fees', 'insertFromPaste');

			expect(list()).is.null;
		});

		it('should call a function each time the form opens, and wait for its promise', async () => {
			let calls = 0;
			let resolveLinks;
			const { editor, popup } = withLinks('<p>|See the fees|</p>', () => {
				calls += 1;
				return new Promise(resolve => {
					resolveLinks = resolve;
				});
			});

			expect(calls).equals(1);
			expect(toggle(popup)).is.null;

			resolveLinks(LINKS);
			await Promise.resolve();
			openList(popup);

			expect(texts('text')).deep.equals([
				'School fees',
				'Enrolment',
				'Term dates'
			]);

			editor.e.fire('closeAllPopups');
			clickButton('link', editor);

			expect(calls).equals(2);

			// Too late for a form that has closed
			editor.e.fire('closeAllPopups');
			resolveLinks(LINKS);
			await Promise.resolve();

			expect(list()).is.null;
		});

		describe('Suggestions from the link text', () => {
			const ANCHORS =
				ANCHOR + '<h2><a id="enrolling"></a>How to enrol</h2>';
			const suggest = (value, list = LINKS, options = {}) =>
				withLinks(value, list, { suggestFromText: true, ...options });
			const hint = popup =>
				popup.querySelector('.jodit-link-anchors__hint');
			const suggestions = () =>
				Array.from(
					list().firstElementChild.querySelectorAll(
						'.jodit-link-anchors__item'
					)
				);

			it('should be off by default', () => {
				const { popup } = withLinks(
					'<p>|the enrolment form|</p>' + ANCHORS
				);

				openList(popup);

				expect(hint(popup)).is.null;
				expect(
					Array.from(
						list().querySelectorAll('.jodit-link-anchors__heading')
					).map(heading => heading.textContent)
				).not.includes('Suggested');
			});

			it('should list the places that share words with the text above the tabs, until an address is typed', () => {
				const { popup } = suggest(
					'<p>|the enrolment form|</p>' + ANCHORS
				);
				const url = popup.querySelector('[ref=url_input]');

				openList(popup);

				const group = list().firstElementChild;

				expect(
					group.querySelector('.jodit-link-anchors__heading')
						.textContent
				).equals('Suggested');
				expect(group.hidden).is.false;
				expect(texts('text', suggestions())).deep.equals([
					'Enrolment',
					'How to enrol'
				]);
				expect(texts('name', suggestions())).deep.equals([
					'Form',
					'#enrolling'
				]);
				expect(shown()[0]).equals(suggestions()[0]);
				expect(shown()[1]).equals(suggestions()[1]);
				expect(counts()).deep.equals(['3', '2']);

				press('ArrowDown', url);

				expect(document.activeElement).equals(suggestions()[0]);

				type(url, 'term');

				expect(group.hidden).is.true;

				simulateEvent('mousedown', toggle(popup));
				simulateEvent('click', toggle(popup));
				openList(popup);
				simulateEvent('click', suggestions()[1]);

				expect(url.value).equals('#enrolling');
				expect(popup.querySelector('[ref=content_input]').value).equals(
					'the enrolment form'
				);
			});

			it('should go up and down between the suggestions and the links under them', () => {
				const { popup } = suggest(
					'<p>|the enrolment form|</p>' + ANCHORS
				);

				popup.querySelector('[ref=url_input]').focus();

				expect(
					walk(['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp'])
				).deep.equals([
					'Enrolment',
					'How to enrol',
					'School fees',
					'How to enrol'
				]);
			});

			it('should offer the first under the URL field while the field is empty', () => {
				const { editor, popup } = suggest(
					'<p>|the enrolment form|</p>' + ANCHORS
				);
				const url = popup.querySelector('[ref=url_input]');

				expect(hint(popup).hidden).is.false;
				expect(hint(popup).previousElementSibling).equals(
					url.closest('.jodit-ui-input__wrapper')
				);
				expect(texts('text', [hint(popup)])).deep.equals([
					'Link to Enrolment'
				]);
				expect(texts('name', [hint(popup)])).deep.equals(['Form']);
				expect(hint(popup).querySelector('strong').textContent).equals(
					'Enrolment'
				);

				type(url, 'https://example.com');

				expect(hint(popup).hidden).is.true;

				type(url, '');

				expect(hint(popup).hidden).is.false;

				simulateEvent('click', hint(popup));

				expect(url.value).equals('/forms/enrol');
				expect(hint(popup).hidden).is.true;

				simulateEvent('submit', popup.querySelector('form'));

				expect(editor.value).equals(
					'<p><a href="/forms/enrol">the enrolment form</a></p>' +
						ANCHORS
				);
			});

			it('should leave out the ignored words, and the field of a link with an address', () => {
				const { editor, popup } = suggest(
					'<p><a href="/pages/fees">See |the| fees</a></p>' + ANCHORS
				);

				expect(hint(popup).hidden).is.true;

				openList(popup);

				expect(texts('text', suggestions())).deep.equals([
					'School fees',
					'Fees for 2027'
				]);

				editor.e.fire('closeAllPopups');

				const { popup: other } = suggest(
					'<p>|See the fees|</p>' + ANCHORS,
					LINKS,
					{ suggestIgnoredWords: Jodit.atom(['fees']) }
				);

				expect(hint(other).hidden).is.true;

				openList(other);

				expect(suggestions()).deep.equals([]);
				expect(list().firstElementChild.hidden).is.true;
			});

			it('should match visible text in HTML mode and ignore attribute values', () => {
				const { popup } = suggest('<p>See |</p>', LINKS, {
					contentMode: 'html'
				});
				const content = popup.querySelector('[ref=content_input]');

				content.value = '<strong title="enrolment">term dates</strong>';
				simulateEvent('input', content);
				openList(popup);

				expect(texts('text', suggestions())).deep.equals([
					'Term dates'
				]);
			});

			it('should follow the text as it is typed', () => {
				const { popup } = suggest('<p>See |</p>' + ANCHORS);
				const content = popup.querySelector('[ref=content_input]');

				expect(hint(popup).hidden).is.true;

				content.value = 'term dates';
				simulateEvent('input', content);

				expect(hint(popup).querySelector('strong').textContent).equals(
					'Term dates'
				);

				openList(popup);

				expect(texts('text', suggestions())).deep.equals([
					'Term dates'
				]);
			});

			it('should suggest from the links once their promise settles', async () => {
				let resolveLinks;
				const { popup } = suggest(
					'<p>|the enrolment form|</p>' + ANCHORS,
					() =>
						new Promise(resolve => {
							resolveLinks = resolve;
						})
				);

				expect(hint(popup).querySelector('strong').textContent).equals(
					'How to enrol'
				);

				resolveLinks(LINKS);
				await Promise.resolve();

				expect(hint(popup).querySelector('strong').textContent).equals(
					'Enrolment'
				);
			});
		});
	});

	// https://github.com/xdan/jodit/issues/1204
	describe('Aria label input (#1204)', () => {
		it('Should not show the aria-label input by default', () => {
			const editor = getJodit();
			editor.value = '<p>|here|</p>';
			setCursorToChar(editor);

			clickButton('link', editor);
			const popup = getOpenedPopup(editor);

			expect(popup.querySelector('[ref=aria_label_input]')).is.null;
		});

		it('Should set aria-label on the link when the option is enabled', () => {
			const editor = getJodit({ link: { ariaLabelInput: true } });
			editor.value = '<p>|here|</p>';
			setCursorToChar(editor);

			clickButton('link', editor);
			const popup = getOpenedPopup(editor);

			const aria = popup.querySelector('[ref=aria_label_input]');
			expect(aria).is.not.null;

			popup.querySelector('[ref=url_input]').value = 'https://x.com';
			aria.value = 'Go to X homepage';

			simulateEvent('submit', popup.querySelector('form'));

			expect(sortAttributes(editor.value)).equals(
				'<p><a aria-label="Go to X homepage" href="https://x.com">here</a></p>'
			);
		});

		it('Should read an existing aria-label when editing a link', () => {
			const editor = getJodit({ link: { ariaLabelInput: true } });
			editor.value =
				'<p><a href="https://x.com" aria-label="Existing">here</a></p>';
			editor.s.setCursorIn(editor.editor.querySelector('a').firstChild);

			clickButton('link', editor);
			const popup = getOpenedPopup(editor);

			expect(popup.querySelector('[ref=aria_label_input]').value).equals(
				'Existing'
			);
		});
	});

	describe('Names of the form fields (#1815)', () => {
		it('Should name each text field by its label', () => {
			const editor = getJodit();
			editor.value = '<p>|here|</p>';
			setCursorToChar(editor);

			clickButton('link', editor);
			const popup = getOpenedPopup(editor);

			const name = ref => {
				const input = popup.querySelector(`[ref=${ref}]`);

				return popup.querySelector(
					'#' + input.getAttribute('aria-labelledby')
				).textContent;
			};

			expect(name('url_input')).equals('URL');
			expect(name('content_input')).equals('Text');
		});
	});
	describe('URL field (#1817)', () => {
		it('Should be a URL input, so touch keyboards leave the address as typed', () => {
			const editor = getJodit();
			editor.value = '<p>|here|</p>';
			setCursorToChar(editor);

			clickButton('link', editor);

			expect(
				getOpenedPopup(editor).querySelector('[ref=url_input]').type
			).equals('url');
		});

		it('Should still take an address without a scheme, or an anchor', () => {
			['www.example.com', '#top'].forEach(href => {
				const editor = getJodit();
				editor.value = '<p>|here|</p>';
				setCursorToChar(editor);

				clickButton('link', editor);
				const popup = getOpenedPopup(editor);
				popup.querySelector('[ref=url_input]').value = href;
				simulateEvent('submit', popup.querySelector('form'));

				expect(editor.value).equals(
					`<p><a href="${href}">here</a></p>`
				);
			});
		});
	});

	// https://github.com/xdan/jodit/issues/1749
	describe('Focus in the link popup', () => {
		it('Should put the caret in the URL field of the toolbar popup, and still link the selected text', () => {
			const editor = getJodit();
			editor.value = '<p>Hello |world|</p>';
			setCursorToChar(editor);

			clickButton('link', editor);
			const popup = getOpenedPopup(editor);
			const url = popup.querySelector('[ref=url_input]');

			expect(editor.od.activeElement).equals(url);

			url.value = 'https://example.com';
			simulateEvent('submit', popup.querySelector('form'));

			expect(editor.value).equals(
				'<p>Hello <a href="https://example.com">world</a></p>'
			);
		});

		it('Should give the focus and the selection back to the content when Escape closes the popup', () => {
			const editor = getJodit();
			editor.value = '<p>Hello |world|</p>';
			setCursorToChar(editor);

			clickButton('link', editor);
			const url = getOpenedPopup(editor).querySelector('[ref=url_input]');

			simulateEvent('keydown', Jodit.KEY_ESC, url);

			expect(getOpenedPopup(editor)).is.null;
			expect(editor.od.activeElement).equals(editor.editor);
			expect(editor.s.sel.toString()).equals('world');
			expect(editor.editor.innerHTML).equals('<p>Hello world</p>');
		});

		it("Should put the caret in the URL field of the form a link's own popup opens", () => {
			const editor = getJodit();
			editor.value =
				'<p>Hello <a href="https://example.com">world</a></p>';

			simulateEvent('click', editor.editor.querySelector('a'));
			clickButton('link', getOpenedPopup(editor));
			const url = getOpenedPopup(editor).querySelector('[ref=url_input]');

			expect(url.value).equals('https://example.com');
			expect(editor.od.activeElement).equals(url);
		});
	});

	// https://github.com/xdan/jodit/issues/1248
	describe('deriveUrlFromText', () => {
		const openLinkFor = (value, opts) => {
			const editor = getJodit(opts);
			editor.value = value;
			setCursorToChar(editor);

			clickButton('link', editor);
			const popup = getOpenedPopup(editor);
			return { editor, popup };
		};

		it('Should not touch the URL field by default', () => {
			const { popup } = openLinkFor('<p>|example.com|</p>');
			expect(popup.querySelector('[ref=url_input]').value).equals('');
		});

		describe('When enabled', () => {
			it('Should prefill a bare domain with https://', () => {
				const { popup } = openLinkFor('<p>|example.com|</p>', {
					link: { deriveUrlFromText: true }
				});
				expect(popup.querySelector('[ref=url_input]').value).equals(
					'https://example.com'
				);
			});

			it('Should prefill an email with mailto:', () => {
				const { popup } = openLinkFor('<p>|user@site.com|</p>', {
					link: { deriveUrlFromText: true }
				});
				expect(popup.querySelector('[ref=url_input]').value).equals(
					'mailto:user@site.com'
				);
			});

			it('Should keep an already schemed URL as is', () => {
				const { popup } = openLinkFor('<p>|http://x.com/a|</p>', {
					link: { deriveUrlFromText: true }
				});
				expect(popup.querySelector('[ref=url_input]').value).equals(
					'http://x.com/a'
				);
			});

			it('Should leave plain text untouched', () => {
				const { popup } = openLinkFor('<p>|click here|</p>', {
					link: { deriveUrlFromText: true }
				});
				expect(popup.querySelector('[ref=url_input]').value).equals('');
			});

			it('Should not override the href when editing an existing link', () => {
				const editor = getJodit({ link: { deriveUrlFromText: true } });
				editor.value = '<p><a href="https://x.com">example.com</a></p>';
				editor.s.setCursorIn(
					editor.editor.querySelector('a').firstChild
				);

				clickButton('link', editor);
				const popup = getOpenedPopup(editor);

				expect(popup.querySelector('[ref=url_input]').value).equals(
					'https://x.com'
				);
			});
		});
	});

	// https://xdsoft.net/jodit/pro/cab/issues/ce9fd55c-8c26-4105-a9c7-f694f617923a
	describe('Caret after inserting a new link from a collapsed caret', () => {
		it('Should put the caret after the link instead of selecting it, so Enter starts a new line', () => {
			const editor = getJodit();
			editor.value = '<p>test |</p>';
			setCursorToChar(editor);

			clickButton('link', editor);
			const popup = getOpenedPopup(editor);
			popup.querySelector('[ref=url_input]').value = 'https://x.com';
			simulateEvent('submit', popup.querySelector('form'));

			expect(editor.value).to.include('<a href="https://x.com">');
			expect(editor.s.isCollapsed()).is.true;

			const link = editor.editor.querySelector('a');
			expect(Jodit.modules.Dom.isOrContains(link, editor.s.current())).is
				.false;

			simulateEvent('keydown', Jodit.KEY_ENTER, editor.editor);

			expect(editor.editor.querySelector('a')).is.not.null;
			expect(editor.value).equals(
				'<p>test <a href="https://x.com">https://x.com</a></p><p><br></p>'
			);
		});

		it('Should keep the wrapped text selected when a link is made from a selection', () => {
			const editor = getJodit();
			editor.value = '<p>|test|</p>';
			setCursorToChar(editor);

			clickButton('link', editor);
			const popup = getOpenedPopup(editor);
			popup.querySelector('[ref=url_input]').value = 'https://x.com';
			simulateEvent('submit', popup.querySelector('form'));

			expect(editor.value).equals(
				'<p><a href="https://x.com">test</a></p>'
			);
			expect(editor.s.isCollapsed()).is.false;
		});
	});

	describe('Insert link', () => {
		describe('Insert simple link', () => {
			it('Should insert as simple link', () => {
				const editor = getJodit();
				editor.value = '<p>|</p>';
				setCursorToChar(editor);

				simulatePaste(
					editor.editor,
					'https://www.youtube.com',
					'text/plain'
				);

				expect(editor.value).equal(
					'<p><a href="https://www.youtube.com">https://www.youtube.com</a></p>'
				);
			});

			describe('For not collapsed selection', () => {
				it('Should insert as link with selected content', () => {
					const editor = getJodit();

					editor.value = '<p>test |test|</p>';
					setCursorToChar(editor);

					simulatePaste(
						editor.editor,
						'https://sitename.com',
						'text/plain'
					);

					expect(editor.value).equal(
						'<p>test <a href="https://sitename.com">test</a></p>'
					);
				});
			});

			describe('Disable', () => {
				describe('Disable any convert', () => {
					it('Should not change source link', () => {
						const editor = getJodit({
							link: {
								processPastedLink: false
							}
						});
						editor.value = '<p>|</p>';
						setCursorToChar(editor);

						simulatePaste(editor.editor, 'https://www.youtube.com');
						expect(editor.value).equal(
							'<p>https://www.youtube.com</p>'
						);
					});
				});
			});
		});

		describe('Insert youtube link', () => {
			[
				[
					'https://www.youtube.com/watch?v=Cy1qd16VDhM&ab_channel=КонстантинСёмин',
					'https://www.youtube.com/embed/Cy1qd16VDhM'
				],
				[
					'https://www.youtube.com/watch?v=8Qn_spdM5Zg',
					'https://www.youtube.com/embed/8Qn_spdM5Zg'
				]
			].forEach(function (lnk) {
				describe('Insert link ' + lnk[0], () => {
					it('Should insert iframe with video ' + lnk[1], () => {
						const editor = getJodit();
						editor.value = '<p>|</p>';
						setCursorToChar(editor);

						simulatePaste(editor.editor, lnk[0]);

						expect(sortAttributes(editor.value)).equal(
							sortAttributes(
								'<iframe width="400" height="345" src="' +
									lnk[1] +
									'" frameborder="0" allowfullscreen=""></iframe>'
							)
						);
					});
				});
			});

			describe('With mediaWrappers and mediaDefaultAlign (#1599)', () => {
				it('should wrap and align the embed as the video popup does', () => {
					const editor = getJodit({
						mediaWrappers: {
							iframe: { tag: 'span', className: 'fr-video' }
						},
						alignClasses: {
							iframe: {
								left: 'fr-fvl fr-dvi',
								right: 'fr-fvr fr-dvi',
								center: 'fr-fvc fr-dvb',
								normal: 'fr-fvc fr-dvi'
							}
						},
						mediaDefaultAlign: 'center'
					});

					editor.value = '<p>Hello |world</p>';
					setCursorToChar(editor);

					simulatePaste(
						editor.editor,
						'https://www.youtube.com/watch?v=8Qn_spdM5Zg'
					);

					expect(sortAttributes(editor.value)).equal(
						'<p>Hello <span class="fr-video fr-fvc fr-dvb" contenteditable="false" draggable="true"><iframe allowfullscreen="" frameborder="0" height="345" src="https://www.youtube.com/embed/8Qn_spdM5Zg" width="400"></iframe></span>world</p>'
					);
				});

				it('should align an unwrapped embed with mediaDefaultAlign', () => {
					const editor = getJodit({ mediaDefaultAlign: 'center' });

					editor.value = '<p>|</p>';
					setCursorToChar(editor);

					simulatePaste(
						editor.editor,
						'https://www.youtube.com/watch?v=8Qn_spdM5Zg'
					);

					expect(sortAttributes(editor.value)).equal(
						sortAttributes(
							'<iframe allowfullscreen="" frameborder="0" height="345" src="https://www.youtube.com/embed/8Qn_spdM5Zg" style="display:block;margin-left:auto;margin-right:auto" width="400"></iframe>'
						)
					);
				});
			});

			describe('Disable', () => {
				describe('Disable any convert', () => {
					it('Should not change source link', () => {
						const editor = getJodit({
							link: {
								processPastedLink: false,
								processVideoLink: false
							}
						});
						editor.value = '<p>|</p>';
						setCursorToChar(editor);

						simulatePaste(
							editor.editor,
							'https://www.youtube.com/watch?v=8Qn_spdM5Zg'
						);
						expect(editor.value).equal(
							'<p>https://www.youtube.com/watch?v=8Qn_spdM5Zg</p>'
						);
					});
				});

				describe('Disable video convert', () => {
					it('Should insert video link as simple link', () => {
						const editor = getJodit({
							link: {
								processVideoLink: false
							}
						});
						editor.value = '<p>|</p>';
						setCursorToChar(editor);
						simulatePaste(
							editor.editor,
							'https://www.youtube.com/watch?v=8Qn_spdM5Zg'
						);
						expect(editor.value).equal(
							'<p><a href="https://www.youtube.com/watch?v=8Qn_spdM5Zg">https://www.youtube.com/watch?v=8Qn_spdM5Zg</a></p>'
						);
					});
				});
			});
		});
	});

	describe('Toolbar link', () => {
		describe('Click link button', () => {
			describe('Edit exists link', () => {
				describe('Content input was not changed', () => {
					it('Should save link content', () => {
						const editor = getJodit();

						editor.value =
							'<p>test <a href="#somelink">link <strong>strong</strong></a> open</p>';

						const range = editor.s.createRange();
						range.setStart(
							editor.editor.querySelector('a').firstChild,
							4
						);
						range.collapse(true);
						editor.s.selectRange(range);

						simulateEvent(
							'click',
							editor.editor.querySelector('a')
						);

						const inlinePopup = getOpenedPopup(editor);
						expect(inlinePopup).is.not.null;

						clickButton('link', inlinePopup);

						const popup = getOpenedPopup(editor);
						expect(popup).is.not.null;

						const content = popup.querySelector(
							'[ref=content_input]'
						);
						expect(content).is.not.null;
						expect(content.value).equals('link strong');

						const url = popup.querySelector('[ref=url_input]');
						expect(url).is.not.null;
						expect(url.value).equals('#somelink');

						url.value = 'https://xdan.ru';

						simulateEvent('submit', 0, popup.querySelector('form'));

						expect(editor.value).equals(
							'<p>test <a href="https://xdan.ru">link <strong>strong</strong></a> open</p>'
						);
					});

					describe('For relative link', () => {
						it('Should work same way', () => {
							const editor = getJodit();

							editor.value =
								'<p>test <a href="#somelink">|link <strong>strong</strong></a> open</p>';

							setCursorToChar(editor);

							simulateEvent(
								'click',
								editor.editor.querySelector('a')
							);

							const inlinePopup = getOpenedPopup(editor);
							clickButton('link', inlinePopup);

							const popup = getOpenedPopup(editor);

							const url = popup.querySelector('[ref=url_input]');
							expect(url.value).equals('#somelink');

							url.value = '/jodit/docs/';

							simulateEvent(
								'submit',
								popup.querySelector('form')
							);

							expect(editor.value).equals(
								'<p>test <a href="/jodit/docs/">link <strong>strong</strong></a> open</p>'
							);
						});
					});
				});

				describe('Content input was changed', () => {
					it('Should replace link content', () => {
						const editor = getJodit();

						editor.value =
							'<p>test <a href="#somelink">link <strong>strong</strong></a> open</p>';

						const range = editor.s.createRange();
						range.setStart(
							editor.editor.querySelector('a').firstChild,
							4
						);
						range.collapse(true);
						editor.s.selectRange(range);

						simulateEvent(
							'click',
							editor.editor.querySelector('a')
						);

						const inlinePopup = getOpenedPopup(editor);

						clickButton('link', inlinePopup);

						const popup = getOpenedPopup(editor);

						const content = popup.querySelector(
							'[ref=content_input]'
						);

						content.value = 'some text';

						simulateEvent('submit', 0, popup.querySelector('form'));

						expect(editor.value).equals(
							'<p>test <a href="#somelink">some text</a> open</p>'
						);
					});

					describe('Content stay clear', () => {
						it('Should replace link content to url', () => {
							const editor = getJodit();

							editor.value =
								'<p>test <a href="#somelink">link <strong>strong</strong></a> open</p>';

							const range = editor.s.createRange();
							range.setStart(
								editor.editor.querySelector('a').firstChild,
								4
							);
							range.collapse(true);
							editor.s.selectRange(range);

							simulateEvent(
								'click',
								editor.editor.querySelector('a')
							);

							const inlinePopup = getOpenedPopup(editor);

							clickButton('link', inlinePopup);

							const popup = getOpenedPopup(editor);

							const content = popup.querySelector(
								'[ref=content_input]'
							);

							content.value = '';

							simulateEvent(
								'submit',
								0,
								popup.querySelector('form')
							);

							expect(editor.value).equals(
								'<p>test <a href="#somelink">#somelink</a> open</p>'
							);
						});
					});
				});

				describe('Select some text inside link', () => {
					describe('Content input was not changed', () => {
						it("Should open edit popup with full link's content", () => {
							const editor = getJodit();

							editor.value =
								'<p>test <a href="#somelink">link <strong>strong</strong></a> open</p>';

							const range = editor.s.createRange();
							range.setStart(
								editor.editor.querySelector('a').firstChild,
								2
							);
							range.setEnd(
								editor.editor.querySelector('a').firstChild,
								4
							);
							editor.s.selectRange(range);

							simulateEvent(
								'click',
								editor.editor.querySelector('a')
							);

							const inlinePopup = getOpenedPopup(editor);

							clickButton('link', inlinePopup);

							const popup = getOpenedPopup(editor);

							const content = popup.querySelector(
								'[ref=content_input]'
							);

							expect(content.value).equals('link strong');

							const url = popup.querySelector('[ref=url_input]');
							expect(url).is.not.null;
							expect(url.value).equals('#somelink');

							url.value = 'https://xdan.ru';

							simulateEvent(
								'submit',
								0,
								popup.querySelector('form')
							);

							expect(editor.value).equals(
								'<p>test <a href="https://xdan.ru">link <strong>strong</strong></a> open</p>'
							);
						});
					});

					describe('Content input was changed', () => {
						it("Should open edit popup with full link's content and after submit should replace full link's content", () => {
							const editor = getJodit();

							editor.value =
								'<p>test <a href="#somelink">link <strong>strong</strong></a> open</p>';

							const range = editor.s.createRange();
							range.setStart(
								editor.editor.querySelector('a').firstChild,
								2
							);
							range.setEnd(
								editor.editor.querySelector('a').firstChild,
								4
							);
							editor.s.selectRange(range);

							simulateEvent(
								'click',
								editor.editor.querySelector('a')
							);

							const inlinePopup = getOpenedPopup(editor);

							clickButton('link', inlinePopup);

							const popup = getOpenedPopup(editor);

							const content = popup.querySelector(
								'[ref=content_input]'
							);

							expect(content.value).equals('link strong');

							content.value = 'https://xdan.ru';

							simulateEvent(
								'submit',
								0,
								popup.querySelector('form')
							);

							expect(editor.value).equals(
								'<p>test <a href="#somelink">https://xdan.ru</a> open</p>'
							);
						});
					});
				});

				describe('Press unlink button', () => {
					describe('In inline popup', () => {
						it('Should unwrap existing link', () => {
							const editor = getJodit();

							editor.value =
								'<p>test <a href="#somelink">|link <strong>strong</strong></a> open</p>';
							setCursorToChar(editor);

							simulateEvent(
								'click',
								editor.editor.querySelector('a')
							);

							clickButton('unlink', getOpenedPopup(editor));

							expect(editor.value).equals(
								'<p>test link <strong>strong</strong> open</p>'
							);
						});
					});

					describe('In toolbar popup', () => {
						it('Should unwrap existing link', () => {
							const editor = getJodit();

							editor.value =
								'<p>test <a href="#somelink">|link <strong>strong</strong></a> open</p>';
							setCursorToChar(editor);

							clickButton('link', editor);

							const popup = getOpenedPopup(editor);
							getButton('unlink', popup).focus();
							clickButton('unlink', popup);

							expect(editor.value).equals(
								'<p>test link <strong>strong</strong> open</p>'
							);
						});
					});
				});

				describe('Change behaviour with event', () => {
					it('should apply new attributes after submitting', () => {
						const editor = getJodit({
							link: {
								openInNewTabCheckbox: false
							},
							events: {
								applyLink: (jodit, link) => {
									link.setAttribute('nofollow', true);
									link.setAttribute('target', '_blank');
								}
							}
						});

						editor.value =
							'<p>test <a href="#somelink">|link <strong>strong</strong></a> open</p>';

						setCursorToChar(editor);

						simulateEvent(
							'click',
							editor.editor.querySelector('a')
						);

						const inlinePopup = getOpenedPopup(editor);
						clickButton('link', inlinePopup);
						const popup = getOpenedPopup(editor);

						const target = popup.querySelector(
							'[ref=target_checkbox]'
						);
						expect(target).is.null;

						const url = popup.querySelector('[ref=url_input]');
						url.value = 'https://xdsoft.next';

						simulateEvent('submit', popup.querySelector('form'));

						expect(editor.value).equals(
							'<p>test <a href="https://xdsoft.next" nofollow="true" target="_blank">link <strong>strong</strong></a> open</p>'
						);
					});
				});
			});

			describe('openInNewTabCheckboxDefaultChecked', () => {
				it('Should check "Open in new tab" by default when option is true', () => {
					const editor = getJodit({
						link: {
							openInNewTabCheckboxDefaultChecked: true
						}
					});

					editor.value = '<p>|test</p>';
					setCursorToChar(editor);

					clickButton('link', editor);

					const popup = getOpenedPopup(editor);
					const target = popup.querySelector('[ref=target_checkbox]');

					expect(target).is.not.null;
					expect(target.checked).is.true;
				});

				it('Should not check "Open in new tab" by default when option is false', () => {
					const editor = getJodit({
						link: {
							openInNewTabCheckboxDefaultChecked: false
						}
					});

					editor.value = '<p>|test</p>';
					setCursorToChar(editor);

					clickButton('link', editor);

					const popup = getOpenedPopup(editor);
					const target = popup.querySelector('[ref=target_checkbox]');

					expect(target).is.not.null;
					expect(target.checked).is.false;
				});

				it('Should insert link with target="_blank" when default checked is true', () => {
					const editor = getJodit({
						link: {
							openInNewTabCheckboxDefaultChecked: true
						}
					});

					editor.value = '<p>|test</p>';
					setCursorToChar(editor);

					clickButton('link', editor);

					const popup = getOpenedPopup(editor);
					const url = popup.querySelector('[ref=url_input]');
					url.value = 'https://xdsoft.net';

					simulateEvent('submit', popup.querySelector('form'));

					expect(editor.value).equals(
						'<p><a href="https://xdsoft.net" target="_blank">https://xdsoft.net</a>test</p>'
					);
				});
			});

			describe('In dialog', () => {
				describe('Edit exists link', () => {
					describe('Content input was not changed', () => {
						it('Should save link content', () => {
							const editor = getJodit();

							editor.value =
								'<p>test <a href="#somelink">link| <strong>strong</strong></a> open</p>';

							setCursorToChar(editor);

							simulateEvent(
								'keydown',
								'k',
								editor.editor,
								function (opt) {
									opt.ctrlKey = true;
								}
							);

							const dialog = getOpenedDialog(editor);
							expect(dialog).is.not.null;

							const content = dialog.querySelector(
								'[ref=content_input]'
							);
							expect(content).is.not.null;
							expect(content.value).equals('link strong');

							const url = dialog.querySelector('[ref=url_input]');
							expect(url).is.not.null;
							expect(url.value).equals('#somelink');

							url.value = 'https://xdan.ru';

							simulateEvent(
								'submit',
								0,
								dialog.querySelector('form')
							);

							expect(editor.value).equals(
								'<p>test <a href="https://xdan.ru">link <strong>strong</strong></a> open</p>'
							);
						});
					});
				});
			});

			describe('Open LINK insert dialog and insert new link', () => {
				it('Should insert new link', () => {
					let popup_opened = 0;

					const editor = getJodit({
						events: {
							beforeLinkOpenPopup: () => {
								popup_opened += 1;
							},
							afterLinkOpenPopup: () => {
								popup_opened += 1;
							}
						},
						history: {
							timeout: 0
						}
					});

					editor.value = '<p>|<br></p>';
					setCursorToChar(editor);

					clickButton('link', editor);

					const list = getOpenedPopup(editor);

					expect(popup_opened).equals(2);
					expect(
						editor.ownerWindow.getComputedStyle(list).display
					).equals('block');

					expect(
						list.querySelector('[ref="unlink"]').style.display
					).equals('none');

					const url = list.querySelector('[ref=url_input]');
					expect(url).is.not.null;

					url.focus();
					url.value = ''; // try wrong url
					list.querySelector('[ref=content_input]').value = '123';

					simulateEvent('submit', list.querySelector('form'));

					expect(
						Boolean(url.closest('.jodit-ui-input_has-error_true'))
					).is.true;

					url.focus();
					url.value = 'tests/artio.jpg';
					simulateEvent('submit', list.querySelector('form'));

					expect(sortAttributes(editor.value)).equals(
						'<p><a href="tests/artio.jpg">123</a></p>'
					);

					simulateEvent('mousedown', editor.editor);

					expect(list.parentNode).is.null;
				});

				it('Should fire change event', () => {
					let change = 0;

					const editor = getJodit();

					editor.value = '<p>|<br></p>';
					setCursorToChar(editor);
					editor.events.on('change', () => {
						change += 1;
					});

					clickButton('link', editor);

					const list = getOpenedPopup(editor);
					const url = list.querySelector('input[ref=url_input]');
					url.value = 'tests/artio.jpg';
					simulateEvent('submit', list.querySelector('form'));

					expect(sortAttributes(editor.value)).equals(
						'<p><a href="tests/artio.jpg">tests/artio.jpg</a></p>'
					);

					expect(change).equals(1);
				});

				describe('Set custom popup template', () => {
					it('Should show this template inside popup', () => {
						const tpl =
							'<form class="form_url"><input ref="url_input" type="url"><button>save</button></form>';

						const editor = getJodit({
							link: {
								formTemplate: () => {
									return tpl;
								}
							}
						});

						editor.value = '123';
						editor.s.select(editor.editor.firstChild);

						clickButton('link', editor);

						const popup = getOpenedPopup(editor);

						expect(
							sortAttributes(
								popup.querySelector('form').outerHTML
							)
						).equals(tpl);

						const url = popup.querySelector('[ref=url_input]');
						expect(url).is.not.null;

						url.focus();
						url.value = 'tests/artio.jpg';

						simulateEvent('submit', 0, popup.querySelector('form'));

						expect(sortAttributes(editor.value)).equals(
							'<p><a href="tests/artio.jpg">123</a></p>'
						);
					});

					describe('Use data-ref instead ref', () => {
						it('Should show this template inside popup', () => {
							const tpl =
								'<form class="form_url"><input data-ref="url_input" type="url"><button>save</button></form>';

							const editor = getJodit({
								link: {
									formTemplate: () => {
										return tpl;
									}
								}
							});

							editor.value = '123';
							editor.s.select(editor.editor.firstChild);

							clickButton('link', editor);

							const popup = getOpenedPopup(editor);

							expect(
								sortAttributes(
									popup.querySelector('form').outerHTML
								)
							).equals(tpl);

							const url = popup.querySelector(
								'[data-ref=url_input]'
							);
							expect(url).is.not.null;

							url.focus();
							url.value = 'tests/artio.jpg';

							simulateEvent(
								'submit',
								0,
								popup.querySelector('form')
							);

							expect(sortAttributes(editor.value)).equals(
								'<p><a href="tests/artio.jpg">123</a></p>'
							);
						});
					});

					describe('Add class name in form', () => {
						it('Should show form with this class', () => {
							const editor = getJodit({
								link: {
									formClassName: 'bootstrap_form'
								}
							});

							clickButton('link', editor);

							const form =
								getOpenedPopup(editor).querySelector('form');

							expect(form).is.not.null;
							expect(form.classList.contains('bootstrap_form')).is
								.true;
						});
					});
				});

				describe('On selected content', () => {
					describe('Selected text', () => {
						it('Should wrap selected text in link', () => {
							const editor = getJodit({
								toolbarAdaptive: false
							});

							editor.value =
								'test <span style="color: #ccc;">select </span> stop';

							const range = editor.s.createRange();

							range.setStart(
								editor.editor.querySelector('span').firstChild,
								0
							);
							range.setEnd(
								editor.editor.querySelector('span').firstChild,
								6
							);

							editor.s.selectRange(range);

							clickButton('link', editor);

							const popup = getOpenedPopup(editor);
							expect(popup).is.not.null;

							expect(
								editor.ownerWindow.getComputedStyle(popup)
									.display
							).equals('block');

							expect(
								popup.querySelector('[ref="unlink"]').style
									.display
							).equals('none');

							const url = popup.querySelector('[ref=url_input]');
							expect(url).is.not.null;

							const text = popup.querySelector(
								'[ref=content_input]'
							);
							expect(text).is.not.null;

							expect(text.value).equals('select');

							url.focus();
							url.value = 'tests/artio.jpg';
							simulateEvent(
								'submit',
								0,
								popup.querySelector('form')
							);

							expect(sortAttributes(editor.value)).equals(
								'<p>test <span style="color:#ccc"><a href="tests/artio.jpg">select</a> </span> stop</p>'
							);

							simulateEvent('mousedown', 0, editor.editor);

							expect(popup.parentNode).is.null;
						});
					});

					describe('Selected image', () => {
						describe('On open popup', () => {
							it('Should hide text input', () => {
								const editor = getJodit({
									toolbarAdaptive: false,
									history: {
										timeout: 0
									}
								});

								editor.value =
									'test <img style="width: 100px;height: 100px" src="https://xdsoft.net/jodit/files/artio.jpg" alt=""> stop';

								editor.s.select(
									editor.editor.querySelector('img')
								);

								clickButton('link', editor);

								const popup = getOpenedPopup(editor);

								const text = popup.querySelector(
									'[ref=content_input_box]'
								);

								expect(
									editor.ownerWindow.getComputedStyle(text)
										.display
								).equals('none');
							});
						});

						it('Should wrap selected image in link', () => {
							const editor = getJodit({
								toolbarAdaptive: false,
								history: {
									timeout: 0
								}
							});

							editor.value =
								'test <img style="width: 100px;height: 100px" src="https://xdsoft.net/jodit/files/artio.jpg" alt=""> stop';

							editor.s.select(editor.editor.querySelector('img'));

							clickButton('link', editor);

							const popup = getOpenedPopup(editor);
							expect(popup).is.not.null;
							expect(
								editor.ownerWindow.getComputedStyle(popup)
									.display
							).equals('block');

							const url = popup.querySelector('[ref=url_input]');
							const text = popup.querySelector(
								'[ref=content_input]'
							);

							expect(text.value).equals('');

							url.focus();
							url.value = 'tests/artio.jpg';

							simulateEvent(
								'submit',
								0,
								popup.querySelector('form')
							);

							expect(sortAttributes(editor.value)).equals(
								'<p>test <a href="tests/artio.jpg"><img alt="" src="https://xdsoft.net/jodit/files/artio.jpg" style="height:100px;width:100px"></a> stop</p>'
							);

							simulateEvent('mousedown', 0, editor.editor);

							expect(popup.parentNode).is.null;
						});
					});
				});

				it('Should restore source text after user clicked on Unlink button', async () => {
					const editor = getJodit({
						history: {
							timeout: 0
						}
					});

					editor.value =
						'<a target="_blank" rel="nofollow" href="#test">test</a>';

					const sel = editor.s.sel,
						range = editor.s.createRange();

					range.selectNode(editor.editor.firstChild);
					sel.removeAllRanges();
					sel.addRange(range);

					clickButton('link', editor);

					const popup = getOpenedPopup(editor);

					expect(popup.querySelector('input[name=url]').value).equals(
						'#test'
					);

					expect(popup.querySelector('input[name=target]').checked).is
						.true;

					expect(popup.querySelector('input[name=nofollow]').checked)
						.is.true;

					expect(
						popup.querySelector('[ref="unlink"]').style.display
					).does.not.equal('none');

					await Promise.resolve();

					// In the button's text element, which carries its font
					const insertText = popup.querySelector(
						'[ref=insert] .jodit-ui-button__text'
					);

					expect(insertText && insertText.textContent).equals(
						editor.i18n('Update')
					);

					simulateEvent(
						'click',
						0,
						popup.querySelector('[ref=unlink]')
					);

					expect(sortAttributes(editor.value)).equals('<p>test</p>');
				});
			});

			describe('Was selected part of text', () => {
				it('Should show dialog form with this text', () => {
					const editor = getJodit();

					editor.value = '<p>one green bottle hanging under wall</p>';
					const range = editor.s.createRange();
					range.setStart(editor.editor.firstChild.firstChild, 10);
					range.setEnd(editor.editor.firstChild.firstChild, 16);
					editor.s.selectRange(range);

					clickButton('link', editor);

					const popup = getOpenedPopup(editor);

					const textInput = popup.querySelector(
						'input[ref=content_input]'
					);
					expect(textInput).is.not.null;

					expect(textInput.value).equals('bottle');
				});
			});

			describe('Was selected part of html', () => {
				it('Should show dialog form with selection text content from this HTML', () => {
					const editor = getJodit();

					editor.value =
						'<p>one green <strong>bottle hanging</strong> under wall</p>' +
						'<p>two green <em>bottles hanging</em> under wall</p>';

					const range = editor.s.createRange();
					range.setStart(editor.editor.firstChild.firstChild, 4);
					range.setEnd(editor.editor.lastChild.lastChild, 6);
					editor.s.selectRange(range);

					clickButton('link', editor);

					const popup = getOpenedPopup(editor);

					const textInput = popup.querySelector(
						'input[ref=content_input]'
					);
					expect(textInput).is.not.null;

					expect(textInput.value).equals(
						'green bottle hanging under wall two green bottles hanging under'
					);
				});

				describe('Was selected image', () => {
					describe('Image was inside the Table', () => {
						describe('Edit with contect menu', () => {
							it('Should wrap selected image inside the link', () => {
								const editor = getJodit({
									popup: {
										img: ['link', 'unlink']
									}
								});

								editor.value =
									'<p>test</p>' +
									'<table>' +
									'<tbody>' +
									'<tr>' +
									'<td><img src="https://xdsoft.net/jodit/files/artio.jpg" alt="test"></td>' +
									'</tr>' +
									'</tbody>' +
									'</table>';

								editor.s.select(
									editor.editor.querySelector('img')
								);

								simulateEvent(
									'click',
									editor.editor.querySelector('img')
								);

								const inline = getOpenedPopup(editor);

								clickButton('link', inline);

								const popup = getOpenedPopup(editor);

								const textInput = popup.querySelector(
									'input[ref=content_input]'
								);

								expect(
									textInput.closest('.jodit-ui-block').style
										.display
								).equals('none');

								expect(textInput.value).equals('');

								const urlInput = popup.querySelector(
									'input[ref=url_input]'
								);

								expect(urlInput).is.not.null;
								urlInput.focus();
								urlInput.value = './shapiro';
								urlInput.select();

								simulateEvent(
									'submit',
									popup.querySelector('form')
								);

								expect(sortAttributes(editor.value)).equals(
									'<p>test</p>' +
										'<table>' +
										'<tbody>' +
										'<tr>' +
										'<td><a href="./shapiro"><img alt="test" src="https://xdsoft.net/jodit/files/artio.jpg"></a></td>' +
										'</tr>' +
										'</tbody>' +
										'</table>'
								);
							});
						});
					});

					describe('Image had not anchor parent', () => {
						it('Should show dialog without content input and after submit wrap this image', () => {
							const editor = getJodit();

							editor.value =
								'<p>one green <img src="https://xdsoft.net/jodit/files/artio.jpg" alt="test"> under wall</p>';

							editor.s.select(editor.editor.querySelector('img'));

							clickButton('link', editor);

							const popup = getOpenedPopup(editor);

							const textInput = popup.querySelector(
								'input[ref=content_input]'
							);

							expect(
								textInput.closest('.jodit-ui-block').style
									.display
							).equals('none');

							expect(textInput.value).equals('');

							const urlInput = popup.querySelector(
								'input[ref=url_input]'
							);

							expect(urlInput).is.not.null;
							urlInput.focus();
							urlInput.value = 'https://xdsoft.net';
							urlInput.select();

							simulateEvent(
								'submit',
								popup.querySelector('form')
							);

							expect(sortAttributes(editor.value)).equals(
								'<p>one green <a href="https://xdsoft.net"><img alt="test" src="https://xdsoft.net/jodit/files/artio.jpg"></a> under wall</p>'
							);
						});
					});

					describe('Image had anchor parent', () => {
						it('Should show dialog without content input and after submit wrap this image', () => {
							const editor = getJodit();

							editor.value =
								'<p>one green <a href="https://xdan.ru"><img src="https://xdsoft.net/jodit/files/artio.jpg" alt="test"></a> under wall</p>';

							editor.s.focus({ preventScroll: false });
							editor.s.select(editor.editor.querySelector('img'));

							clickButton('link', editor);

							const popup = getOpenedPopup(editor);

							const textInput = popup.querySelector(
								'input[ref=content_input]'
							);

							expect(
								textInput.closest('.jodit-ui-block').style
									.display
							).equals('none');

							expect(textInput.value).equals('');

							const urlInput = popup.querySelector(
								'input[ref=url_input]'
							);

							expect(urlInput).is.not.null;
							expect(urlInput.value).equals('https://xdan.ru');

							urlInput.focus();
							urlInput.value = 'https://xdsoft.net';
							urlInput.select();

							simulateEvent(
								'submit',
								popup.querySelector('form')
							);

							expect(sortAttributes(editor.value)).equals(
								'<p>one green <a href="https://xdsoft.net"><img alt="test" src="https://xdsoft.net/jodit/files/artio.jpg"></a> under wall</p>'
							);
						});
					});
				});

				describe('After submit this part', () => {
					it('should be wrapped inside anchor', () => {
						const editor = getJodit();

						editor.value =
							'<p>one green <strong>bottle hanging</strong> under wall</p>' +
							'<p>two green <em>bottles hanging</em> under wall</p>';

						const range = editor.s.createRange();
						range.setStart(editor.editor.firstChild.firstChild, 4);
						range.setEnd(editor.editor.lastChild.lastChild, 6);
						editor.s.selectRange(range);

						clickButton('link', editor);

						const popup = getOpenedPopup(editor);

						const form = popup.querySelector('.jodit-ui-form');
						expect(form).is.not.null;

						const input = form.querySelector(
							'input[ref=url_input]'
						);

						expect(input).is.not.null;

						input.value = 'https://xdsoft.net/jodit/';

						simulateEvent('submit', 0, form);

						expect(editor.value).equals(
							'<p>one <a href="https://xdsoft.net/jodit/">green <strong>bottle hanging</strong> under wall</a></p>' +
								'<p><a href="https://xdsoft.net/jodit/">two green <em>bottles hanging</em> under</a> wall</p>'
						);
					});
				});
			});
		});
	});

	describe('Link with class name (modeClassName=input/default)', () => {
		describe('Add class name on link', () => {
			it('Should insert new link with a class name', () => {
				const editor = getJodit();

				editor.value =
					'<p>one green <strong>bottle hanging</strong> under wall</p>' +
					'<p>two green <em>bottles hanging</em> under wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.firstChild.firstChild, 4);
				range.setEnd(editor.editor.lastChild.lastChild, 6);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const input = form.querySelector('input[ref=url_input]');

				expect(input).is.not.null;

				input.value = 'https://xdsoft.net/jodit/';

				const className_input = form.querySelector(
					'input[ref=className_input]'
				);

				expect(className_input).is.not.null;

				className_input.value = 'test';

				simulateEvent('submit', 0, form);

				expect(editor.value).equals(
					'<p>one <a href="https://xdsoft.net/jodit/" class="test">green <strong>bottle hanging</strong> under wall</a></p>' +
						'<p><a href="https://xdsoft.net/jodit/" class="test">two green <em>bottles hanging</em> under</a> wall</p>'
				);
			});
		});

		describe('Vérify class name on link', () => {
			it('Should have link with a class name', () => {
				const editor = getJodit();

				editor.value =
					'<p>one <a href="https://xdsoft.net/jodit/" class="test">green <strong>bottle hanging</strong> under wall</a></p>' +
					'<p><a href="https://xdsoft.net/jodit/" class="test">two green <em>bottles hanging</em> under</a> wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.querySelector('a').firstChild, 4);
				range.collapse(true);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const className_input = form.querySelector(
					'input[ref=className_input]'
				);

				expect(className_input).is.not.null;
				expect(className_input.value).equals('test');
			});
		});

		describe('Modify class name on link', () => {
			it('Should modify link with a new class name', () => {
				const editor = getJodit();

				editor.value =
					'<p>one <a href="https://xdsoft.net/jodit/" class="test">green <strong>bottle hanging</strong> under wall</a></p>' +
					'<p><a href="https://xdsoft.net/jodit/" class="test">two green <em>bottles hanging</em> under</a> wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.querySelector('a').firstChild, 4);
				range.collapse(true);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const className_input = form.querySelector(
					'input[ref=className_input]'
				);

				expect(className_input).is.not.null;

				className_input.value = 'test2';

				simulateEvent('submit', 0, form);

				expect(editor.value).equals(
					'<p>one <a href="https://xdsoft.net/jodit/" class="test2">green <strong>bottle hanging</strong> under wall</a></p>' +
						'<p><a href="https://xdsoft.net/jodit/" class="test">two green <em>bottles hanging</em> under</a> wall</p>'
				);
			});
		});

		describe('Delete class name on link', () => {
			it('Should modify link witout class name', () => {
				const editor = getJodit();

				editor.value =
					'<p>one <a href="https://xdsoft.net/jodit/" class="test">green <strong>bottle hanging</strong> under wall</a></p>' +
					'<p><a href="https://xdsoft.net/jodit/" class="test">two green <em>bottles hanging</em> under</a> wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.querySelector('a').firstChild, 4);
				range.collapse(true);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const className_input = form.querySelector(
					'input[ref=className_input]'
				);

				expect(className_input).is.not.null;

				className_input.value = '';

				simulateEvent('submit', 0, form);

				expect(editor.value).equals(
					'<p>one <a href="https://xdsoft.net/jodit/">green <strong>bottle hanging</strong> under wall</a></p>' +
						'<p><a href="https://xdsoft.net/jodit/" class="test">two green <em>bottles hanging</em> under</a> wall</p>'
				);
			});
		});
	});

	describe('Link with class name (modeClassName=select) and selectKeepOtherClassNames (#1785)', () => {
		const options = [
			{ value: 'no-icon', text: 'No Icon' },
			{ value: 'awesome', text: 'Button' },
			{ value: 'green', text: 'Green' }
		];

		const save = (value, selected, selectKeepOtherClassNames = true) => {
			const editor = getJodit({
				link: {
					modeClassName: 'select',
					selectKeepOtherClassNames,
					selectOptionsClassName: options
				}
			});

			editor.value = value;
			editor.s.setCursorIn(editor.editor.querySelector('a').firstChild);

			clickButton('link', editor);

			const form = getOpenedPopup(editor).querySelector('.jodit-ui-form');
			const select = form.querySelector('select[ref=className_select]');

			Array.from(select.options).forEach(option => {
				option.selected = selected.includes(option.value);
			});

			simulateEvent('submit', 0, form);

			return editor.value;
		};

		it('Should keep a class that is not in the list when another style is chosen', () => {
			expect(
				save(
					'<p><a href="/files/terms.pdf" class="fr-file awesome">Term dates</a></p>',
					['green']
				)
			).equals(
				'<p><a href="/files/terms.pdf" class="fr-file green">Term dates</a></p>'
			);
		});

		it('Should keep it when every style is taken off', () => {
			expect(
				save(
					'<p><a href="/files/terms.pdf" class="fr-file awesome">Term dates</a></p>',
					[]
				)
			).equals(
				'<p><a href="/files/terms.pdf" class="fr-file">Term dates</a></p>'
			);
		});

		it('Should remove the attribute when only styles from the list were there', () => {
			expect(
				save('<p><a href="/page" class="awesome">Our page</a></p>', [])
			).equals('<p><a href="/page">Our page</a></p>');
		});

		it('Should set only the chosen styles without the option, as before', () => {
			expect(
				save(
					'<p><a href="/files/terms.pdf" class="fr-file awesome">Term dates</a></p>',
					['green'],
					false
				)
			).equals(
				'<p><a href="/files/terms.pdf" class="green">Term dates</a></p>'
			);
		});
	});

	describe('Link with class name (modeClassName=select)', () => {
		describe('Add class name on link', () => {
			it('Should insert new link with a class name', () => {
				const editor = getJodit({
					link: {
						modeClassName: 'select',
						selectOptionsClassName: [
							{ value: '', text: '' },
							{ value: 'val1 yes_one zerro', text: 'text1' },
							{ value: 'val2', text: 'text2' },
							{ value: 'val3 yes_one', text: 'text3' }
						]
					}
				});

				editor.value =
					'<p>one green <strong>bottle hanging</strong> under wall</p>' +
					'<p>two green <em>bottles hanging</em> under wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.firstChild.firstChild, 4);
				range.setEnd(editor.editor.lastChild.lastChild, 6);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const input = form.querySelector('input[ref=url_input]');

				expect(input).is.not.null;

				input.value = 'https://xdsoft.net/jodit/';

				const className_select = form.querySelector(
					'select[ref=className_select]'
				);

				expect(className_select).is.not.null;

				for (let i = 0; i < className_select.options.length; i++) {
					let option = className_select.options.item(i);
					option.selected = option.value.includes('val1');
				}

				simulateEvent('submit', 0, form);

				expect(editor.value).equals(
					'<p>one <a href="https://xdsoft.net/jodit/" class="val1 yes_one zerro">green <strong>bottle hanging</strong> under wall</a></p>' +
						'<p><a href="https://xdsoft.net/jodit/" class="val1 yes_one zerro">two green <em>bottles hanging</em> under</a> wall</p>'
				);

				clickButton('link', editor);

				const popup2 = getOpenedPopup(editor);

				const form2 = popup2.querySelector('.jodit-ui-form');
				expect(form2).is.not.null;

				const className_select2 = form2.querySelector(
					'select[ref=className_select]'
				);

				expect(className_select2).is.not.null;

				let count = 0;
				for (let i = 0; i < className_select2.options.length; i++) {
					let option = className_select2.options.item(i);
					count += option.selected ? 1 : 0;
					expect(option.selected).equals(
						option.value.includes('yes_one')
					);
				}

				expect(count).equals(2);
			});
		});

		describe('Vérify class name on link', () => {
			it('Should have link with a class name', () => {
				const editor = getJodit({
					link: {
						modeClassName: 'select',
						selectOptionsClassName: [
							{ value: '', text: '' },
							{ value: 'val1', text: 'text1' },
							{ value: 'val2', text: 'text2' },
							{ value: 'val3', text: 'text3' }
						]
					}
				});

				editor.value =
					'<p>one <a href="https://xdsoft.net/jodit/" class="val1">green <strong>bottle hanging</strong> under wall</a></p>' +
					'<p><a href="https://xdsoft.net/jodit/" class="val1">two green <em>bottles hanging</em> under</a> wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.querySelector('a').firstChild, 4);
				range.collapse(true);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const className_select = form.querySelector(
					'select[ref=className_select]'
				);

				expect(className_select).is.not.null;

				for (let i = 0; i < className_select.options.length; i++) {
					let option = className_select.options.item(i);
					expect(option.selected).equals(option.value === 'val1');
				}
			});
		});

		describe('Modify class name on link', () => {
			it('Should modify link with a new class name', () => {
				const editor = getJodit({
					link: {
						modeClassName: 'select',
						selectOptionsClassName: [
							{ value: '', text: '' },
							{ value: 'val1', text: 'text1' },
							{ value: 'val2', text: 'text2' },
							{ value: 'val3', text: 'text3' }
						]
					}
				});

				editor.value =
					'<p>one <a href="https://xdsoft.net/jodit/" class="val1">green <strong>bottle hanging</strong> under wall</a></p>' +
					'<p><a href="https://xdsoft.net/jodit/" class="val1">two green <em>bottles hanging</em> under</a> wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.querySelector('a').firstChild, 4);
				range.collapse(true);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const className_select = form.querySelector(
					'select[ref=className_select]'
				);

				expect(className_select).is.not.null;

				for (let i = 0; i < className_select.options.length; i++) {
					let option = className_select.options.item(i);
					option.selected = option.value === 'val2' ? true : false;
				}

				simulateEvent('submit', 0, form);

				expect(editor.value).equals(
					'<p>one <a href="https://xdsoft.net/jodit/" class="val2">green <strong>bottle hanging</strong> under wall</a></p>' +
						'<p><a href="https://xdsoft.net/jodit/" class="val1">two green <em>bottles hanging</em> under</a> wall</p>'
				);
			});
		});

		describe('Delete class name on link', () => {
			it('Should modify link witout class name', () => {
				const editor = getJodit({
					link: {
						modeClassName: 'select',
						selectOptionsClassName: [
							{ value: '', text: '' },
							{ value: 'val1', text: 'text1' },
							{ value: 'val2', text: 'text2' },
							{ value: 'val3', text: 'text3' }
						]
					}
				});

				editor.value =
					'<p>one <a href="https://xdsoft.net/jodit/" class="val1">green <strong>bottle hanging</strong> under wall</a></p>' +
					'<p><a href="https://xdsoft.net/jodit/" class="val1">two green <em>bottles hanging</em> under</a> wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.querySelector('a').firstChild, 4);
				range.collapse(true);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const className_select = form.querySelector(
					'select[ref=className_select]'
				);

				expect(className_select).is.not.null;

				for (let i = 0; i < className_select.options.length; i++) {
					let option = className_select.options.item(i);
					option.selected = false;
				}

				simulateEvent('submit', 0, form);

				expect(editor.value).equals(
					'<p>one <a href="https://xdsoft.net/jodit/">green <strong>bottle hanging</strong> under wall</a></p>' +
						'<p><a href="https://xdsoft.net/jodit/" class="val1">two green <em>bottles hanging</em> under</a> wall</p>'
				);
			});
		});
	});

	describe('Link with class name (modeClassName="select", selectMultipleClassName=true)', () => {
		describe('Add class name on link', () => {
			it('Should insert new link with a class name', () => {
				const editor = getJodit({
					link: {
						modeClassName: 'select',
						selectMultipleClassName: true,
						selectOptionsClassName: [
							{ value: '', text: '' },
							{ value: 'val1', text: 'text1' },
							{ value: 'val2', text: 'text2' },
							{ value: 'val3', text: 'text3' }
						]
					}
				});

				editor.value =
					'<p>one green <strong>bottle hanging</strong> under wall</p>' +
					'<p>two green <em>bottles hanging</em> under wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.firstChild.firstChild, 4);
				range.setEnd(editor.editor.lastChild.lastChild, 6);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const input = form.querySelector('input[ref=url_input]');

				expect(input).is.not.null;

				input.value = 'https://xdsoft.net/jodit/';

				const className_select = form.querySelector(
					'select[ref=className_select]'
				);

				expect(className_select).is.not.null;

				for (let i = 0; i < className_select.options.length; i++) {
					let option = className_select.options.item(i);
					option.selected =
						option.value === 'val1' || option.value === 'val3';
				}

				simulateEvent('submit', 0, form);

				expect(editor.value).equals(
					'<p>one <a href="https://xdsoft.net/jodit/" class="val1 val3">green <strong>bottle hanging</strong> under wall</a></p>' +
						'<p><a href="https://xdsoft.net/jodit/" class="val1 val3">two green <em>bottles hanging</em> under</a> wall</p>'
				);
			});
		});

		describe('Vérify class name on link', () => {
			it('Should have link with a class name', () => {
				const editor = getJodit({
					link: {
						modeClassName: 'select',
						selectMultipleClassName: true,
						selectOptionsClassName: [
							{ value: '', text: '' },
							{ value: 'val1', text: 'text1' },
							{ value: 'val2', text: 'text2' },
							{ value: 'val3', text: 'text3' }
						]
					}
				});

				editor.value =
					'<p>one <a href="https://xdsoft.net/jodit/" class="val1 val3">green <strong>bottle hanging</strong> under wall</a></p>' +
					'<p><a href="https://xdsoft.net/jodit/" class="val1 val3">two green <em>bottles hanging</em> under</a> wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.querySelector('a').firstChild, 4);
				range.collapse(true);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const className_select = form.querySelector(
					'select[ref=className_select]'
				);

				expect(className_select).is.not.null;

				for (let i = 0; i < className_select.options.length; i++) {
					let option = className_select.options.item(i);
					expect(option.selected).equals(
						option.value === 'val1' || option.value === 'val3'
					);
				}
			});
		});

		describe('Modify class name on link', () => {
			it('Should modify link with a new class name', () => {
				const editor = getJodit({
					link: {
						modeClassName: 'select',
						selectMultipleClassName: true,
						selectOptionsClassName: [
							{ value: '', text: '' },
							{ value: 'val1', text: 'text1' },
							{ value: 'val2', text: 'text2' },
							{ value: 'val3', text: 'text3' }
						]
					}
				});

				editor.value =
					'<p>one <a href="https://xdsoft.net/jodit/" class="val1 val3">green <strong>bottle hanging</strong> under wall</a></p>' +
					'<p><a href="https://xdsoft.net/jodit/" class="val1 val3">two green <em>bottles hanging</em> under</a> wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.querySelector('a').firstChild, 4);
				range.collapse(true);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const className_select = form.querySelector(
					'select[ref=className_select]'
				);

				expect(className_select).is.not.null;

				for (let i = 0; i < className_select.options.length; i++) {
					let option = className_select.options.item(i);
					option.selected =
						option.value === 'val1' || option.value === 'val2'
							? true
							: false;
				}

				simulateEvent('submit', 0, form);

				expect(editor.value).equals(
					'<p>one <a href="https://xdsoft.net/jodit/" class="val1 val2">green <strong>bottle hanging</strong> under wall</a></p>' +
						'<p><a href="https://xdsoft.net/jodit/" class="val1 val3">two green <em>bottles hanging</em> under</a> wall</p>'
				);
			});
		});

		describe('Delete class name on link', () => {
			it('Should modify link witout class name', () => {
				const editor = getJodit({
					link: {
						modeClassName: 'select',
						selectMultipleClassName: true,
						selectOptionsClassName: [
							{ value: '', text: '' },
							{ value: 'val1', text: 'text1' },
							{ value: 'val2', text: 'text2' },
							{ value: 'val3', text: 'text3' }
						]
					}
				});

				editor.value =
					'<p>one <a href="https://xdsoft.net/jodit/" class="val1 val3">green <strong>bottle hanging</strong> under wall</a></p>' +
					'<p><a href="https://xdsoft.net/jodit/" class="val1 val3">two green <em>bottles hanging</em> under</a> wall</p>';

				const range = editor.s.createRange();
				range.setStart(editor.editor.querySelector('a').firstChild, 4);
				range.collapse(true);
				editor.s.selectRange(range);

				clickButton('link', editor);

				const popup = getOpenedPopup(editor);

				const form = popup.querySelector('.jodit-ui-form');
				expect(form).is.not.null;

				const className_select = form.querySelector(
					'select[ref=className_select]'
				);

				expect(className_select).is.not.null;

				for (let i = 0; i < className_select.options.length; i++) {
					let option = className_select.options.item(i);
					option.selected = false;
				}

				simulateEvent('submit', 0, form);

				expect(editor.value).equals(
					'<p>one <a href="https://xdsoft.net/jodit/">green <strong>bottle hanging</strong> under wall</a></p>' +
						'<p><a href="https://xdsoft.net/jodit/" class="val1 val3">two green <em>bottles hanging</em> under</a> wall</p>'
				);
			});
		});
	});

	describe('Edit link with iframe', () => {
		it('Should work fine', () => {
			const editor = getJodit();
			editor.value = `<p>—
    		<!-- --> <a href="https://www.gutenberg.org/cache/epub/55/pg55-images.html">|The Wonderful Wizard of Oz</a> <em>by L. Frank Baum</em>.
			</p>
			<div style="padding:56.25% 0 0 0;position:relative;"><iframe src="https://player.vimeo.com/video/1002833698?badge=0&amp;autopause=0&amp;player_id=0&amp;app_id=58479" frameborder="0" allow="autoplay; fullscreen; picture-in-picture; clipboard-write" style="position:absolute;top:0;left:0;width:100%;height:100%;" title="Every Day's Like This"></iframe></div>`;
			setCursorToChar(editor);
			clickButton('link', editor);
			const popup = getOpenedPopup(editor);
			const form = popup.querySelector('.jodit-ui-form');
			expect(form).is.not.null;

			const input = form.querySelector('input[ref=url_input]');

			expect(input).is.not.null;
			expect(input.value).equals(
				'https://www.gutenberg.org/cache/epub/55/pg55-images.html'
			);
			input.value = 'https://xdsoft.net/jodit/';

			simulateEvent('submit', form);

			expect(
				sortAttributes(editor.value).replace(/[\t\n\s]+/g, ' ')
			).equals(
				'<p>— <!-- --> <a href="https://xdsoft.net/jodit/">The Wonderful Wizard of Oz</a> <em>by L. Frank Baum</em>. </p> <div style="padding:56.25% 0 0 0;position:relative"><iframe allow="autoplay; fullscreen; picture-in-picture; clipboard-write" frameborder="0" src="https://player.vimeo.com/video/1002833698?badge=0&amp;autopause=0&amp;player_id=0&amp;app_id=58479" style="height:100%;left:0;position:absolute;top:0;width:100%" title="Every Day\'s Like This"></iframe></div>'
			);
		});
	});
	describe('Typed links, with link.processTypedLink (#1712)', () => {
		// What the browser does for a key that types: keydown, then the
		// character goes in at the caret, the caret goes after it, and input
		// fires. A space at the end of a line goes in as a non-breaking one
		const type = (editor, char) => {
			simulateEvent('keydown', char, editor.editor);

			const { startContainer: node, startOffset: offset } =
				editor.s.range;
			node.insertData(offset, char === ' ' ? '\u00a0' : char);

			const range = editor.ed.createRange();
			range.setStart(node, offset + char.length);
			editor.s.selectRange(range);

			simulateEvent('input', editor.editor, () => ({
				inputType: 'insertText',
				data: char
			}));
		};

		const typed = (
			value,
			options = { link: { processTypedLink: true } }
		) => {
			const editor = getJodit({ history: { timeout: 0 }, ...options });
			editor.value = value;
			setCursorToChar(editor);
			type(editor, ' ');
			replaceCursorToChar(editor);
			return sortAttributes(editor.value);
		};

		it('Should be off by default', () => {
			expect(typed('<p>www.example.com|</p>', {})).equals(
				'<p>www.example.com |</p>'
			);
		});

		describe('A space after an address', () => {
			[
				[
					'<p>www.example.com|</p>',
					'<p><a href="https://www.example.com">www.example.com</a> |</p>'
				],
				[
					'<p>Forms are at https://example.com/enrol?term=1|</p>',
					'<p>Forms are at <a href="https://example.com/enrol?term=1">https://example.com/enrol?term=1</a> |</p>'
				],
				[
					'<p>Write to office@example.school.nz|</p>',
					'<p>Write to <a href="mailto:office@example.school.nz">office@example.school.nz</a> |</p>'
				],
				[
					'<p>mailto:office@example.school.nz|</p>',
					'<p><a href="mailto:office@example.school.nz">mailto:office@example.school.nz</a> |</p>'
				],
				[
					'<p>See www.example.com.|</p>',
					'<p>See <a href="https://www.example.com">www.example.com</a>. |</p>'
				],
				[
					'<p>(see www.example.com)|</p>',
					'<p>(see <a href="https://www.example.com">www.example.com</a>) |</p>'
				],
				[
					'<p>(www.example.com),|</p>',
					'<p>(<a href="https://www.example.com">www.example.com</a>), |</p>'
				],
				[
					'<p>https://en.wikipedia.org/wiki/Kiwi_(bird)|</p>',
					'<p><a href="https://en.wikipedia.org/wiki/Kiwi_(bird)">https://en.wikipedia.org/wiki/Kiwi_(bird)</a> |</p>'
				],
				[
					'<p>Visit example.com|</p>',
					'<p>Visit <a href="https://example.com">example.com</a> |</p>'
				],
				[
					'<p>nzqa.govt.nz|</p>',
					'<p><a href="https://nzqa.govt.nz">nzqa.govt.nz</a> |</p>'
				],
				[
					'<p>bit.ly/enrol|</p>',
					'<p><a href="https://bit.ly/enrol">bit.ly/enrol</a> |</p>'
				],
				[
					'<p>Vote at elections.nz|</p>',
					'<p>Vote at <a href="https://elections.nz">elections.nz</a> |</p>'
				],
				[
					'<p>Order at popped.app|</p>',
					'<p>Order at <a href="https://popped.app">popped.app</a> |</p>'
				],
				[
					'<p><strong>www.example.com|</strong></p>',
					'<p><strong><a href="https://www.example.com">www.example.com</a> |</strong></p>'
				]
			].forEach(([value, expected]) => {
				it(`Should link ${value}`, () => {
					expect(typed(value)).equals(expected);
				});
			});

			[
				'<p>www.example|</p>',
				'<p>went home.It|</p>',
				'<p>at 11.am|</p>',
				'<p>forms.gle/abc123|</p>',
				'<p>newsletter.pub|</p>',
				'<p>photos.zip|</p>',
				'<p>README.md|</p>',
				'<p>report.v1.docx|</p>',
				'<p>e.g.|</p>',
				'<p>Node.js|</p>',
				'<p>version 1.5|</p>',
				'<p>@office|</p>',
				'<p><a href="https://x.com">www.example.com|</a></p>',
				'<pre>www.example.com|</pre>',
				'<p><code>www.example.com|</code></p>'
			].forEach(value => {
				it(`Should leave ${value} alone`, () => {
					expect(typed(value)).equals(value.replace('|', ' |'));
				});
			});
		});

		describe('Option link.typedLinkTlds', () => {
			it('Should link the endings it adds, and the built-in ones', () => {
				const options = {
					link: { processTypedLink: true, typedLinkTlds: ['gle'] }
				};

				expect(typed('<p>forms.gle/abc123|</p>', options)).equals(
					'<p><a href="https://forms.gle/abc123">forms.gle/abc123</a> |</p>'
				);
				expect(typed('<p>example.com|</p>', options)).equals(
					'<p><a href="https://example.com">example.com</a> |</p>'
				);
			});

			it('Should still leave alone the file endings', () => {
				expect(
					typed('<p>photos.zip|</p>', {
						link: { processTypedLink: true, typedLinkTlds: ['zip'] }
					})
				).equals('<p>photos.zip |</p>');
			});
		});

		describe('Option link.typedLinkFileEndings', () => {
			it('Should leave alone the endings it lists, and link the others', () => {
				const options = {
					link: {
						processTypedLink: true,
						typedLinkFileEndings: Jodit.atom(['ps'])
					}
				};

				expect(typed('<p>poster.ps|</p>', options)).equals(
					'<p>poster.ps |</p>'
				);
				expect(typed('<p>README.md|</p>', options)).equals(
					'<p><a href="https://README.md">README.md</a> |</p>'
				);
			});

			it('Should link every ending when the list is empty', () => {
				expect(
					typed('<p>README.md|</p>', {
						link: {
							processTypedLink: true,
							typedLinkFileEndings: Jodit.atom([])
						}
					})
				).equals('<p><a href="https://README.md">README.md</a> |</p>');
			});
		});

		it('Should not link on other input', () => {
			const editor = getJodit({ link: { processTypedLink: true } });
			editor.value = '<p>www.example.com&nbsp;|</p>';
			setCursorToChar(editor);

			simulateEvent('input', editor.editor, () => ({
				inputType: 'deleteContentBackward'
			}));
			replaceCursorToChar(editor);

			expect(editor.value).equals('<p>www.example.com&nbsp;|</p>');
		});

		it('Should be a step of its own, so Undo takes the link off and leaves the text', () => {
			const editor = getJodit({
				link: { processTypedLink: true },
				history: { timeout: 0 }
			});
			editor.value = '<p>www.example.com|</p>';
			setCursorToChar(editor);
			type(editor, ' ');

			editor.execCommand('undo');
			expect(editor.value).equals('<p>www.example.com&nbsp;</p>');
		});

		it('Should fire applyLink, as a pasted link does', () => {
			const editor = getJodit({ link: { processTypedLink: true } });
			editor.e.on('applyLink', (jodit, a) => {
				a.setAttribute('target', '_blank');
			});
			editor.value = '<p>www.example.com|</p>';
			setCursorToChar(editor);
			type(editor, ' ');

			expect(sortAttributes(editor.value)).equals(
				'<p><a href="https://www.example.com" target="_blank">www.example.com</a> </p>'
			);
		});

		describe('Backspace straight after', () => {
			const linked = () => {
				const editor = getJodit({ link: { processTypedLink: true } });
				editor.value = '<p>www.example.com|</p>';
				setCursorToChar(editor);
				type(editor, ' ');
				return editor;
			};

			const backspace = editor =>
				simulateEvent('keydown', 'Backspace', editor.editor);

			it('Should take the link off and leave the text and the space, as in CKEditor 5', () => {
				const editor = linked();

				backspace(editor);

				replaceCursorToChar(editor);
				expect(editor.value).equals('<p>www.example.com&nbsp;|</p>');
			});

			it('Should delete as usual the next time', () => {
				const editor = linked();

				backspace(editor);
				backspace(editor);

				replaceCursorToChar(editor);
				expect(editor.value).equals('<p>www.example.com|</p>');
			});

			it('Should delete as usual after another key', () => {
				const editor = linked();

				type(editor, 'x');
				backspace(editor);

				replaceCursorToChar(editor);
				expect(sortAttributes(editor.value)).equals(
					'<p><a href="https://www.example.com">www.example.com</a> |</p>'
				);
			});

			it('Should delete as usual after a click', () => {
				const editor = linked();

				simulateEvent('mousedown', editor.editor);
				backspace(editor);

				replaceCursorToChar(editor);
				expect(sortAttributes(editor.value)).equals(
					'<p><a href="https://www.example.com">www.example.com</a>|</p>'
				);
			});

			it('Should take the link off after Enter, and keep the new line', async () => {
				const editor = getJodit({ link: { processTypedLink: true } });
				editor.value = '<p>www.example.com|</p>';
				setCursorToChar(editor);

				simulateEvent('keydown', 'Enter', editor.editor);
				await Promise.resolve();
				backspace(editor);

				replaceCursorToChar(editor);
				expect(editor.value).equals(
					'<p>www.example.com</p><p>|<br></p>'
				);
			});
		});

		describe('Enter after an address', () => {
			[false, true].forEach(shiftKey => {
				it(`Should link it with ${shiftKey ? 'Shift+Enter' : 'Enter'}`, async () => {
					const editor = getJodit({
						link: { processTypedLink: true },
						history: { timeout: 0 }
					});
					editor.value = '<p>www.example.com|</p>';
					setCursorToChar(editor);

					simulateEvent('keydown', 'Enter', editor.editor, () => ({
						shiftKey
					}));
					await Promise.resolve();

					expect(editor.value).contains(
						'<a href="https://www.example.com">www.example.com</a>'
					);

					editor.execCommand('undo');
					expect(editor.value).does.not.contain('<a ');
					expect(editor.value).contains('www.example.com');
				});
			});
		});

		describe('The caret after Enter', () => {
			[
				[
					false,
					'<p><a href="https://www.example.com">www.example.com</a></p><p>next</p>'
				],
				[
					true,
					'<p><a href="https://www.example.com">www.example.com</a><br>next</p>'
				]
			].forEach(([shiftKey, expected]) => {
				it(`Should stay on the new line after ${shiftKey ? 'Shift+Enter' : 'Enter'}`, async () => {
					const editor = getJodit({
						link: { processTypedLink: true }
					});
					editor.value = '<p>www.example.com|</p>';
					setCursorToChar(editor);

					simulateEvent('keydown', 'Enter', editor.editor, () => ({
						shiftKey
					}));
					await Promise.resolve();
					editor.s.insertHTML('next');

					expect(editor.value).equals(expected);
				});
			});
		});

		describe('Tab after an address', () => {
			it('Should link it', () => {
				const editor = getJodit({ link: { processTypedLink: true } });
				editor.value = '<p>www.example.com|</p>';
				setCursorToChar(editor);

				simulateEvent('keydown', 'Tab', editor.editor);

				expect(editor.value).equals(
					'<p><a href="https://www.example.com">www.example.com</a></p>'
				);
			});

			it('Should link it in a table cell before the next cell takes the caret', () => {
				const editor = getJodit({ link: { processTypedLink: true } });
				editor.value =
					'<table><tbody><tr><td>www.example.com|</td><td>next</td></tr></tbody></table>';
				setCursorToChar(editor);

				simulateEvent('keydown', 'Tab', editor.editor);

				expect(editor.value).equals(
					'<table><tbody><tr><td><a href="https://www.example.com">www.example.com</a></td><td>next</td></tr></tbody></table>'
				);
			});
		});
	});
});
