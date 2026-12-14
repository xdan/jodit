/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

/**
 * [[include:plugins/focus/README.md]]
 * @packageDocumentation
 * @module plugins/focus
 */

import type { IJodit, Nullable } from 'jodit/types';
import { INSEPARABLE_TAGS } from 'jodit/core/constants';
import { Dom } from 'jodit/core/dom';
import { pluginSystem } from 'jodit/core/global';
import { Config } from 'jodit/config';

declare module 'jodit/config' {
	interface Config {
		autofocus: boolean;
		cursorAfterAutofocus: 'start' | 'end';
		saveSelectionOnBlur: boolean;
	}
}

/**
 * After loading the page into the editor once the focus is set
 */
Config.prototype.autofocus = false;

/**
 * Cursor position after autofocus
 */
Config.prototype.cursorAfterAutofocus = 'end';

/**
 * Save current selection on blur event
 */
Config.prototype.saveSelectionOnBlur = true;

export function focus(editor: IJodit): void {
	if (editor.o.saveSelectionOnBlur) {
		// A click that brings focus back places the caret itself, and Chrome
		// has already placed it when focus fires, so restoring would move it
		// back to the old selection. The saved markers are dropped instead.
		let focusByPointer = false;

		editor.e
			.on('blur', () => {
				// A press that never brought the focus back must not decide
				// what the next focus does
				focusByPointer = false;

				if (editor.isEditorMode()) {
					editor.s.save(true);
				}
			})
			.on('mousedown touchstart', () => {
				focusByPointer = !editor.editorIsActive;
			})
			.on('focus', () => {
				if (editor.isEditorMode()) {
					if (focusByPointer) {
						editor.s.removeMarkers();
					} else {
						editor.s.restore();
					}
				}

				focusByPointer = false;
			});
	}

	const focus = (): void => {
		const active = editor.od.activeElement;

		// The user may already be typing in a field outside the editor, so
		// autofocus leaves the focus there, as the source mode does (#1356)
		if (
			active &&
			active !== editor.od.body &&
			!editor.container.contains(active)
		) {
			return;
		}

		editor.s.focus();

		let textNode: Nullable<Node> = null;

		switch (editor.o.cursorAfterAutofocus) {
			case 'start':
				textNode = Dom.first(editor.editor, node => Dom.isText(node));
				break;
			case 'end':
				textNode = Dom.last(editor.editor, node => Dom.isText(node));
				break;
		}

		if (textNode) {
			editor.s.setCursorIn(
				textNode,
				editor.o.cursorAfterAutofocus === 'start'
			);
		}
	};

	editor.e.on('afterInit', () => {
		if (editor.o.autofocus) {
			if (editor.defaultTimeout) {
				// A click or key in the editor during the delay has put the
				// caret where the user wants it, so autofocus leaves it there
				const userInput = 'mousedown touchstart keydown';

				const cancel = (): void => {
					editor.async.clearTimeout(timeout);
					editor.e.off(userInput, cancel);
				};

				const timeout = editor.async.setTimeout(() => {
					editor.e.off(userInput, cancel);
					focus();
				}, 300);

				editor.e.on(userInput, cancel);
			} else {
				focus();
			}
		}
	});

	editor.e.on('afterInit afterAddPlace', () => {
		editor.e
			.off(editor.editor, 'mousedown.autofocus')
			.on(editor.editor, 'mousedown.autofocus', (e: MouseEvent) => {
				// An empty block takes the caret, but a video, say, can't hold one
				if (
					editor.isEditorMode() &&
					e.target &&
					Dom.isBlock(e.target) &&
					!Dom.isTag(e.target, INSEPARABLE_TAGS) &&
					!(e.target as HTMLElement).childNodes.length
				) {
					if (editor.editor === e.target) {
						editor.s.focus();
					} else {
						editor.s.setCursorIn(e.target as HTMLElement);
					}
				}
			});
	});
}

pluginSystem.add('focus', focus);
