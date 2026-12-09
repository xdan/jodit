/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

describe('Input test', () => {
	const { UIInput, UIGroup } = Jodit.modules;
	const { refs } = Jodit.modules.Helpers;

	let jodit, dlg, group, input;
	beforeEach(() => {
		jodit = getJodit();

		dlg = jodit.dlg();

		group = new UIGroup(jodit);

		input = new UIInput(jodit, {
			label: 'URL',
			type: 'url',
			ref: 'url',
			required: true,
			value: 'https://xdsoft.net/jodit/',
			onChange: src => {
				this.state.src = src;
			}
		});

		group.append(input);
		dlg.setContent(group);
		dlg.open();
	});

	afterEach(() => {
		dlg.close();
		group.remove(input);
		input.destruct();
		group.destruct();
		dlg.destruct();
	});

	describe('Inside dialog', () => {
		it('should render fine', () => {
			const refsElements = refs(dlg.container);
			expect(refsElements.url.closest('.jodit-ui-input')).eq(
				input.container
			);
		});

		it('should be focusable', () => {
			const refsElements = refs(dlg.container);
			refsElements.url.focus();
			expect(refsElements.url).eq(jodit.od.activeElement);
		});
	});

	describe('With an external label', () => {
		const labelledBy = input =>
			input.nativeInput.getAttribute('aria-labelledby');

		it('should keep its id when the placeholder changes', () => {
			const input = new UIInput(jodit);
			input.nativeInput.setAttribute('aria-labelledby', 'external');

			input.state.placeholder = 'Text';

			expect(input.nativeInput.placeholder).equals('Text');
			expect(labelledBy(input)).equals('external');
			input.destruct();
		});

		it("should keep its id when the input's own label comes and goes", async () => {
			const input = new UIInput(jodit);
			input.nativeInput.setAttribute('aria-labelledby', 'external');

			input.state.label = 'URL';
			await delay(0);
			const label = input.container.querySelector(
				'.jodit-ui-input__label'
			);
			expect(labelledBy(input)).equals('external ' + label.id);

			input.state.label = 'Link';
			await delay(0);
			expect(label.textContent).equals('Link');
			expect(labelledBy(input)).equals('external ' + label.id);

			input.state.label = '';
			await delay(0);
			expect(labelledBy(input)).equals('external');
			input.destruct();
		});

		it("should not add back the input's own id when it was replaced", () => {
			input.nativeInput.setAttribute('aria-labelledby', 'external');

			input.state.placeholder = 'Text';

			expect(input.nativeInput.placeholder).equals('Text');
			expect(labelledBy(input)).equals('external');
		});
	});
});
