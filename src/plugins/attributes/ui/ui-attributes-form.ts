/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * @module plugins/attributes
 */

import type { IJodit } from 'jodit/types';
import { KEY_ENTER } from 'jodit/core/constants';
import { component } from 'jodit/core/decorators/component/component';
import { Dom } from 'jodit/core/dom/dom';
import { UIElement } from 'jodit/core/ui/element';

import './ui-attributes-form.less';

/** @private */
@component
export class UIAttributesForm extends UIElement<IJodit> {
	override className(): string {
		return 'UIAttributesForm';
	}

	protected override render(): string {
		return `<form>
			<div class="&__rows"></div>
			<button type="button" class="jodit-button &__add">*plus* <span>~Add attribute~</span></button>
		</form>`;
	}

	constructor(jodit: IJodit) {
		super(jodit);

		this.j.e
			.on(this.getElm('add')!, 'click', () => {
				this.addRow('', '').querySelector('input')?.focus();
			})
			.on(this.container, 'submit', (e: Event) => {
				e.preventDefault();
			})
			.on(this.container, 'keydown', (e: KeyboardEvent) => {
				if (
					e.key === KEY_ENTER &&
					(e.target as HTMLElement).nodeName === 'INPUT'
				) {
					e.preventDefault();
					this.j.e.fire(this.container, 'submit');
				}
			});
	}

	/**
	 * One row for each attribute of `element`, but those `isHidden` says
	 */
	setAttributes(
		element: HTMLElement,
		isHidden: (name: string) => boolean
	): void {
		Dom.detach(this.getElm('rows')!);

		Array.from(element.attributes)
			.filter(({ name }) => !isHidden(name))
			.forEach(({ name, value }) => this.addRow(name, value));
	}

	/**
	 * The attributes as they are in the rows, without the empty names
	 */
	getAttributes(): Array<[string, string]> {
		return Array.from(
			this.getElm('rows')!.querySelectorAll<HTMLElement>(
				`.${this.getFullElName('row')}`
			)
		)
			.map((row): [string, string] => [
				this.input(row, 'name').value.trim(),
				this.input(row, 'value').value
			])
			.filter(([name]) => name !== '');
	}

	private addRow(name: string, value: string): HTMLElement {
		const row = this.parseTemplate(`<div class="&__row">
			<input type="text" class="jodit-input &__name" placeholder="~Attribute name~" aria-label="~Attribute name~"/>
			<input type="text" class="jodit-input &__value" placeholder="~Attribute value~" aria-label="~Attribute value~"/>
			<button type="button" class="jodit-button &__remove" title="~Delete~" aria-label="~Delete~">*bin*</button>
		</div>`);

		// Set as properties, so that a value is never parsed as HTML
		this.input(row, 'name').value = name;
		this.input(row, 'value').value = value;

		this.j.e.on(
			row.querySelector(`.${this.getFullElName('remove')}`)!,
			'click',
			() => Dom.safeRemove(row)
		);

		this.getElm('rows')!.appendChild(row);

		return row;
	}

	private input(row: HTMLElement, name: string): HTMLInputElement {
		return row.querySelector<HTMLInputElement>(
			`.${this.getFullElName(name)}`
		)!;
	}
}
