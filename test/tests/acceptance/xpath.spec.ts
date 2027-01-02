/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

import { makeCeptJodit, mockRequest } from '../../screenshots/mock.request';

import { expect, test } from '@playwright/test';

test('Updates the element path when clicking from a link into plain text', async ({
	page
}) => {
	await mockRequest(page);
	await page.goto('/');
	await makeCeptJodit(
		page,
		{ showXPathInStatusbar: true },
		'<p>Hello <a href="#">Jodit</a> World!</p>'
	);

	const paragraph = page.locator('.jodit-wysiwyg p');
	const path = page.locator('.jodit-xpath__item');

	await paragraph.locator('a').click();
	await page.keyboard.press('ArrowRight');
	await expect(path).toHaveText(['p', 'a']);

	const plainText = await paragraph.evaluate(p => {
		const range = document.createRange();
		const text = p.firstChild!;
		range.setStart(text, 1);
		range.setEnd(text, 3);
		const rect = range.getBoundingClientRect();

		return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
	});

	await page.mouse.click(plainText.x, plainText.y);
	await expect
		.poll(() =>
			paragraph.evaluate(
				p => window.getSelection()?.anchorNode === p.firstChild
			)
		)
		.toBe(true);
	await expect(path).toHaveText(['p']);
});
