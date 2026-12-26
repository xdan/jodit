/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

import {
	checkScreenshot,
	makeCeptJodit,
	mockRequest
} from '../../../test/screenshots/mock.request';

import { expect, test } from '@playwright/test';

test.describe('Search screenshot testing', () => {
	test.beforeEach(async ({ page }) => {
		await mockRequest(page);
		await page.goto('/');
		await makeCeptJodit(page);
	});

	test.describe('Open search popup', () => {
		test('works', async function ({ page }) {
			await page.click('[data-ref="find"]');
			await page.evaluate(() => {
				(document.activeElement as HTMLInputElement).blur();
			});

			await checkScreenshot(page, '.jodit-ui-search__box');
		});

		test.describe('Replace popup', () => {
			test('works', async function ({ page }) {
				await page.click('[data-ref="find"] [aria-haspopup="true"]');
				await page.click('[data-ref="replace"]');
				await page.evaluate(() => {
					(document.activeElement as HTMLInputElement).blur();
				});

				const icons = page.locator(
					'.jodit-ui-search__buttons button svg'
				);
				await expect(icons).toHaveCount(3);

				for (const icon of await icons.all()) {
					const offset = await icon.evaluate(node => {
						const button =
							node.parentElement!.getBoundingClientRect();
						const rect = node.getBoundingClientRect();
						return (
							Math.abs(
								rect.left +
									rect.right -
									button.left -
									button.right
							) / 2
						);
					});
					expect(offset).toBeLessThan(1);
				}

				await checkScreenshot(page, '.jodit-ui-search__box');
			});
		});
	});
});
