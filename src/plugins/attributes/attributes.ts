/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:plugins/attributes/README.md]]
 * @packageDocumentation
 * @module plugins/attributes
 */

import type {
	IContextMenuAction,
	IDestructible,
	IDialog,
	IJodit,
	IUIButton
} from 'jodit/types';
import { cache, cached, watch } from 'jodit/core/decorators';
import { Dom } from 'jodit/core/dom/dom';
import { pluginSystem } from 'jodit/core/global';
import { markOwner } from 'jodit/core/helpers/utils/utils';
import { Plugin } from 'jodit/core/plugin/plugin';
import { Button } from 'jodit/core/ui/button';

import './config';

import { UIAttributesForm } from './ui/ui-attributes-form';

// https://html.spec.whatwg.org/multipage/syntax.html#attributes-2, restricted
// to what setAttribute accepts
const ATTRIBUTE_NAME = /^[a-z_:][-a-z0-9_:.]*$/i;

// Jodit's own attributes, such as data-jodit-temp, are kept and not shown
const isInternal = (name: string): boolean => /^data-jodit[-_]/i.test(name);

const isRemovedByCleanHTML = (j: IJodit, name: string): boolean => {
	const { removeEventAttributes, removeOnError } = j.o.cleanHTML ?? {};

	return (
		(removeEventAttributes === true && /^on/i.test(name)) ||
		(removeOnError === true && /^onerror$/i.test(name))
	);
};

/**
 * Show a dialog with all the attributes of an element, to add, change or
 * remove them. A right click on a tag of the statusbar path, or the
 * `attributes` button, opens it:
 *
 * ```javascript
 * editor.events.fire('openAttributesDialog', element);
 * ```
 */
export class attributes extends Plugin {
	private target: HTMLElement | null = null;

	@cache
	private get form(): UIAttributesForm {
		return new UIAttributesForm(this.j);
	}

	@cache
	private get dialog(): IDialog {
		const { j } = this;
		const dialog = j.dlg({
			minWidth: Math.min(500, screen.width),
			buttons: ['dialog.close']
		});

		const buttons = this.__buttons;

		buttons.apply.onAction(() => this.submit());

		j.e.on(this.form.container, 'submit', () => this.submit());

		dialog.e.on(dialog, 'afterClose', () => {
			this.target = null;
			j.s.focus();
			j.s.restore();
		});

		buttons.cancel.onAction(() => {
			dialog.close();
		});

		dialog.setContent(this.form);
		dialog.setFooter([buttons.cancel, buttons.apply]);
		markOwner(j, dialog.container);

		return dialog;
	}

	@cache
	private get __buttons(): Record<string, IUIButton> {
		const { j } = this;

		return {
			apply: Button(j, 'ok', 'Apply', 'primary'),
			cancel: Button(j, 'cancel', 'Cancel')
		};
	}

	/**
	 * Open the dialog for `element`
	 */
	@watch(':openAttributesDialog')
	protected open(element: HTMLElement): void {
		if (
			!Dom.isHTMLElement(element) ||
			element === this.j.editor ||
			!Dom.isOrContains(this.j.editor, element)
		) {
			return;
		}

		if (!this.dialog.isOpened) {
			this.j.s.save();
		}

		this.target = element;
		this.form.setAttributes(element, isInternal);

		// As text, so that the tag name is shown and not parsed
		const header = this.j.c.element('span');
		header.textContent = `${this.j.i18n('Attributes')}: <${element.nodeName.toLowerCase()}>`;
		this.dialog.setHeader(header);
		this.dialog.open().setModal(true).setPosition();
	}

	/**
	 * Add the dialog to the context menu of the statusbar path
	 */
	@watch(':beforeXPathContextMenu')
	protected onBeforeXPathContextMenu(
		actions: Array<false | IContextMenuAction>,
		element: Node
	): void {
		if (!Dom.isHTMLElement(element) || element === this.j.editor) {
			return;
		}

		actions.push({
			icon: 'attributes',
			title: 'Attributes',
			exec: (): void => {
				this.open(element);
			}
		});
	}

	private submit(): void {
		if (this.apply()) {
			this.dialog.close();
		}
	}

	/**
	 * Write the attributes of the form on the element. Nothing is written,
	 * and false is returned, when one of them is refused.
	 */
	private apply(): boolean {
		const { j, target } = this;

		if (!target) {
			return false;
		}

		const values = this.form.getAttributes();

		for (const [name, value] of values) {
			if (!ATTRIBUTE_NAME.test(name) || isInternal(name)) {
				this.dialog.message.error(
					j.i18n('Invalid attribute name: %s', name)
				);
				return false;
			}

			if (
				isRemovedByCleanHTML(j, name) &&
				target.getAttribute(name) !== value
			) {
				this.dialog.message.error(
					j.i18n('Event handler attributes are not allowed: %s', name)
				);
				return false;
			}
		}

		const names = new Set(values.map(([name]) => name.toLowerCase()));

		Array.from(target.attributes)
			.map(({ name }) => name)
			.filter(name => !isInternal(name) && !names.has(name))
			.forEach(name => target.removeAttribute(name));

		values.forEach(([name, value]) => {
			if (target.getAttribute(name) !== value) {
				target.setAttribute(name, value);
			}
		});

		j.synchronizeValues();

		return true;
	}

	/** @override */
	protected afterInit(): void {}

	/** @override */
	protected beforeDestruct(): void {
		Object.values(
			cached<Record<string, IDestructible>>(this, '__buttons') ?? {}
		).forEach(b => b.destruct());
		cached<IDestructible>(this, 'dialog')?.destruct();
		cached<IDestructible>(this, 'form')?.destruct();
		this.target = null;
	}
}

pluginSystem.add('attributes', attributes);
