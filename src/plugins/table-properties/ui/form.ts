/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/table-properties
 */

import type { IDialog, IJodit } from 'jodit/types';
import { KEY_ENTER, KEY_ESC } from 'jodit/core/constants';
import { Dom } from 'jodit/core/dom/dom';
import { colorToHex } from 'jodit/core/helpers/color/color-to-hex';
import { position } from 'jodit/core/helpers/size/position';
import { attr } from 'jodit/core/helpers/utils/attr';
import { cssInline } from 'jodit/core/helpers/utils/css';
import { UIBlock, UIForm, UIInput, UISelect } from 'jodit/core/ui/form';
import { Popup } from 'jodit/core/ui/popup/popup';
import { ColorPickerWidget } from 'jodit/modules/widget/color-picker/color-picker';

import type { Changes, Field, Values } from '../interface';

import './form.less';

const isColor = (field: Field): boolean => field.property === 'color';

// A color as HEX, and a size to two decimal places
const shownValue = (value: string): string =>
	/^rgb\(/.test(value)
		? colorToHex(value) || ''
		: value.replace(/\d+\.\d{3,}/g, number =>
				String(Number(Number(number).toFixed(2)))
			);

// A number without a unit is in pixels, and a HEX color can go without its #
const typedValue = (field: Field, input: UIInput): string => {
	const value = input.value.trim();

	return isColor(field)
		? value.replace(/^([\da-f]{3}){1,2}$/i, '#$&')
		: value.replace(/(^|\s)(\d*\.?\d+)(?=\s|$)/g, '$1$2px');
};

// A list can have nothing chosen, which isn't the same as its blank line
const stateOf = ({ nativeInput }: UIInput): string | number =>
	Dom.isTag(nativeInput, 'select')
		? nativeInput.selectedIndex
		: nativeInput.value;

function isValid(j: IJodit, value: string, property?: string): boolean {
	if (!value || !property) {
		return true;
	}

	const probe = j.c.div();
	probe.style.setProperty(property, value);

	return cssInline(probe, property) !== '';
}

function createInput(
	j: IJodit,
	{ name, label, options }: Field,
	value: string | null
): UIInput {
	if (!options) {
		return new UIInput(j, {
			name,
			label,
			value: shownValue(value ?? ''),
			autocomplete: false
		});
	}

	const select = new UISelect(j, { name, label });

	Object.keys(options).forEach(key => {
		const text = options[key] && j.i18n(options[key]);

		select.nativeInput.add(j.c.element('option', { value: key }, text));
	});

	select.nativeInput.value = value ?? 'mixed';

	return select;
}

/**
 * Put a button in the field that shows its color and opens the color picker
 */
function addColorPicker(
	j: IJodit,
	dialog: IDialog,
	field: Field,
	input: UIInput
): void {
	const button = j.c.element('button', {
		type: 'button',
		class: 'jodit-table-properties__color',
		title: j.i18n('palette'),
		ariaLabel: j.i18n('palette')
	});

	const showColor = (): void => {
		button.style.backgroundColor = '';
		button.style.backgroundColor = typedValue(field, input);
	};

	showColor();
	Dom.after(input.nativeInput, button);

	j.e.on(input, 'change', showColor).on(button, 'click', () => {
		const popup = new Popup(dialog);
		const color = typedValue(field, input);

		const close = (): void => {
			popup.close();
			popup.destruct();
			button.focus();
		};

		const picker = ColorPickerWidget(
			j,
			value => {
				input.value = value;
				close();
			},
			/^(#|rgb)/.test(color) ? color : ''
		);

		popup.setContent(picker).open(() => position(button));

		// Esc would close the dialog, and the picker's HEX field stops it
		j.e.on(
			popup.container,
			'keydown',
			(e: KeyboardEvent) => {
				if (e.key === KEY_ESC) {
					e.stopPropagation();
					close();
				}
			},
			{ capture: true }
		);

		picker.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
	});
}

/**
 * Only a table at the left or right can have text beside it
 */
function linkDisplay(j: IJodit, align: UIInput, display: UIInput): void {
	const { nativeInput } = display;
	let chosen = display.value;

	const update = (): void => {
		nativeInput.disabled = !/left|right/.test(align.value);
		nativeInput.value = nativeInput.disabled ? 'block' : chosen;
	};

	update();

	j.e
		.on(align.nativeInput, 'change', update)
		.on(nativeInput, 'change', () => {
			chosen = display.value;
		});
}

/**
 * The form of a properties dialog. Submitting it passes on the values of the
 * fields that were changed
 * @private
 */
export function createForm(
	j: IJodit,
	dialog: IDialog,
	rows: Field[][],
	values: Values,
	onApply: (changes: Changes) => void
): UIForm {
	const inputs = new Map<Field, UIInput>();

	const form = new UIForm(
		j,
		rows.map(
			row =>
				new UIBlock(
					j,
					row.map(field => {
						const input = createInput(j, field, values[field.name]);
						inputs.set(field, input);
						j.e.on(input, 'change', () => (input.error = ''));

						if (isColor(field)) {
							addColorPicker(j, dialog, field, input);
						}

						return input;
					})
				)
		),
		{ className: 'jodit-table-properties' }
	);

	const inputOf = (name: string): UIInput | undefined =>
		[...inputs].find(([field]) => field.name === name)?.[1];

	const display = inputOf('display');

	if (display) {
		linkDisplay(j, inputOf('align')!, display);
	}

	const start = new Map(
		[...inputs].map(([field, input]) => [field, stateOf(input)])
	);

	// Says which width and color the border's are
	attr(
		inputOf('borderStyle')!.parentElement!.container,
		'aria-label',
		j.i18n('Border')
	);

	j.e.on(form.container, 'keydown', (e: KeyboardEvent) => {
		if (e.key === KEY_ENTER && Dom.isTag(e.target as Node, 'input')) {
			e.preventDefault();
			form.submit();
		}
	});

	return form.onSubmit(() => {
		const changes: Changes = {};

		for (const [field, input] of inputs) {
			if (stateOf(input) === start.get(field)) {
				continue;
			}

			const value = typedValue(field, input);

			if (!isValid(j, value, field.property)) {
				input.error = 'Invalid value';
				input.focus();
				return;
			}

			changes[field.name] = value;
		}

		onApply(changes);
	});
}
