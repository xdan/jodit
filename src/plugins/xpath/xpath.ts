/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:plugins/xpath/README.md]]
 * @packageDocumentation
 * @module plugins/xpath
 */

import type {
	IContextMenuAction,
	IControlTypeStrong,
	IToolbarButton
} from 'jodit/types';
import { INVISIBLE_SPACE, MODE_WYSIWYG } from 'jodit/core/constants';
import { Dom } from 'jodit/core/dom';
import { pluginSystem } from 'jodit/core/global';
import { trim } from 'jodit/core/helpers/string/trim';
import { attr } from 'jodit/core/helpers/utils/attr';
import { getXPathByElement } from 'jodit/core/helpers/utils/selector';
import { Plugin } from 'jodit/core/plugin';
import { ContextMenu } from 'jodit/modules/context-menu/context-menu';
import { makeButton } from 'jodit/modules/toolbar/factory';

import './config';

import './xpath.less';

/**
 * Show a path to a current element in status bar
 */
class xpath extends Plugin {
	private onContext = (bindElement: Node, event: MouseEvent): boolean => {
		if (!this.menu) {
			this.menu = new ContextMenu(this.j);
		}

		const actions: Array<false | IContextMenuAction> = [
			{
				icon: 'bin',
				title: bindElement === this.j.editor ? 'Clear' : 'Remove',
				exec: (): void => {
					if (bindElement !== this.j.editor) {
						Dom.safeRemove(bindElement);
					} else {
						this.j.value = '';
					}
					this.j.synchronizeValues();
				}
			},
			{
				icon: 'select-all',
				title: 'Select',
				exec: (): void => {
					this.j.s.select(bindElement);
				}
			}
		];

		// Other plugins can add their own actions for the element
		this.j.e.fire('beforeXPathContextMenu', actions, bindElement);

		this.menu.show(event.clientX, event.clientY, actions);

		return false;
	};

	private onSelectPath = (bindElement: Node, event: MouseEvent): boolean => {
		this.j.s.focus();

		const path = attr(event.target as HTMLElement, '-path') || '/';

		if (path === '/') {
			this.j.execCommand('selectall');
			return false;
		}

		try {
			const elm: Node | null = this.j.ed
				.evaluate(path, this.j.editor, null, XPathResult.ANY_TYPE, null)
				.iterateNext();

			if (elm) {
				this.j.s.select(elm);
				return false;
			}
		} catch {}

		this.j.s.select(bindElement);

		return false;
	};

	private tpl = (
		bindElement: Node,
		path: string,
		name: string,
		title: string
	): HTMLElement => {
		const item = this.j.c.fromHTML(
			`<span class="jodit-xpath__item"><a role="button" data-path="${path}" title="${title}" tabindex="-1"'>${trim(
				name
			)}</a></span>`
		) as HTMLLIElement;

		const a = item.firstChild as HTMLAnchorElement;

		this.j.e
			.on(a, 'click', this.onSelectPath.bind(this, bindElement))
			.on(a, 'contextmenu', this.onContext.bind(this, bindElement));

		return item;
	};

	private selectAllButton?: IToolbarButton;

	private removeSelectAll = (): void => {
		if (this.selectAllButton) {
			this.selectAllButton.destruct();
			delete this.selectAllButton;
		}
	};

	private appendSelectAll = (): void => {
		this.removeSelectAll();

		this.selectAllButton = makeButton(this.j, {
			name: 'selectall',
			...this.j.o.controls.selectall
		} as IControlTypeStrong);

		this.selectAllButton.state.size = 'tiny';

		this.container &&
			Dom.prepend(this.container, this.selectAllButton.container);
	};

	private calcPathImd = (): void => {
		if (this.isDestructed) {
			return;
		}

		const current = this.j.s.current();

		if (this.container) {
			this.container.innerHTML = INVISIBLE_SPACE;
		}

		if (current) {
			let name: string, xpth: string, li: HTMLElement;

			Dom.up(
				current,
				(elm: Node | null) => {
					if (
						elm &&
						this.j.editor !== elm &&
						!Dom.isText(elm) &&
						!Dom.isComment(elm)
					) {
						name = elm.nodeName.toLowerCase();
						xpth = getXPathByElement(
							elm as HTMLElement,
							this.j.editor
						).replace(/^\//, '');
						li = this.tpl(
							elm,
							xpth,
							name,
							this.j.i18n('Select %s', name)
						);

						this.container && Dom.prepend(this.container, li);
					}
				},
				this.j.editor
			);
		}

		this.appendSelectAll();
	};

	private calcPath: () => void = this.j.async.debounce(
		this.calcPathImd,
		this.j.defaultTimeout * 2,
		true
	);

	protected container?: HTMLElement;
	protected menu?: ContextMenu;

	protected afterInit(): void {
		if (this.j.o.showXPathInStatusbar) {
			this.container = this.j.c.div('jodit-xpath');
			attr(this.container, 'role', 'list');

			const init = (): void => {
				if (!this.j.o.showXPathInStatusbar || !this.container) {
					return;
				}

				this.j.statusbar.append(this.container);

				if (this.j.getRealMode() === MODE_WYSIWYG) {
					this.calcPath();
				} else {
					if (this.container) {
						this.container.innerHTML = INVISIBLE_SPACE;
					}
					this.appendSelectAll();
				}
			};

			this.j.e
				.off('.xpath')
				.on(
					'pointerup.xpath change.xpath keydown.xpath changeSelection.xpath',
					this.calcPath
				)
				.on(
					'afterSetMode.xpath afterInit.xpath changePlace.xpath',
					init
				);

			init();

			this.calcPath();
		}
	}

	protected beforeDestruct(): void {
		if (this.j && this.j.events) {
			this.j.e.off('.xpath');
		}

		this.removeSelectAll();

		this.menu && this.menu.destruct();
		Dom.safeRemove(this.container);

		delete this.menu;
		delete this.container;
	}
}

pluginSystem.add('xpath', xpath);
