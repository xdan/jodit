/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

describe('Tables Jodit Editor Tests', () => {
	describe('Methods', () => {
		it('After init container must have one element .jodit-table-resizer', () => {
			const editor = getJodit();
			editor.focus();
			expect(editor.editor.querySelector('.jodit-table-resizer')).equals(
				null
			);

			editor.value = '<table><tr><td>1</td></tr></table>';

			simulateEvent(
				'mousemove',
				editor.editor.querySelector('td'),
				function (opt) {
					opt.offsetX = 3;
				}
			);

			const table2 = editor.createInside.fromHTML(
				'<table><tr><td>2</td></tr></table>'
			);
			editor.s.insertNode(table2);
			simulateEvent(
				'mousemove',
				table2.querySelector('td'),
				function (opt) {
					opt.offsetX = 3;
				}
			);

			expect(
				editor.container.querySelectorAll('.jodit-table-resizer').length
			).equals(1);
		});

		it('Process wrong table', () => {
			const editor = getJodit();
			editor.value =
				'<table>' +
				'<tr>' +
				'<td>1</td>' +
				'<td>2</td>' +
				'<td rowspan="2">3</td>' +
				'</tr>' +
				'<tr><td>4|</td></tr>' +
				'</table>';
			setCursorToChar(editor);

			selectCells(editor, [0, 1]);

			editor
				.getInstance(Jodit.modules.Table)
				.mergeSelected(editor.editor.firstChild, editor);

			simulateEvent(
				'mousemove',
				editor.editor.querySelector('td'),
				function (opt) {
					opt.offsetX = 3;
				}
			);

			expect(
				editor.container.querySelectorAll('.jodit-table-resizer').length
			).equals(1);
		});

		it('Method getRowsCount should return TR count', () => {
			const editor = getJodit();

			editor.value =
				'<table>' +
				[1, 2, 3, 4]
					.map(() => {
						return '<tr>' + '<td>1</td>' + '<td>2</td>' + '</tr>';
					})
					.join('') +
				'</table>';

			// const table = new editor.getInstance(Jodit.modules.Table)(editor);
			expect(
				editor
					.getInstance(Jodit.modules.Table)
					.getRowsCount(editor.editor.firstChild)
			).equals(4);
		});

		it('Method getColumnsCount should return maximum of TH or TD in one row in table', () => {
			const editor = getJodit();

			editor.value =
				'<table>' +
				'<tr><td>1</td><td>2</td><td>3</td></tr>' +
				'<tr><td>1</td><td>2</td><td>3</td></tr>' +
				'<tr><td colspan="2">12</td><td>3</td></tr>' +
				'<tr><td colspan="3">123</td></tr>' +
				'<tr><td colspan="3">123</td><td>4</td></tr>' + // 4 cells - wrong table but will suit
				'</table>';

			expect(
				editor
					.getInstance(Jodit.modules.Table)
					.getColumnsCount(editor.editor.firstChild)
			).equals(4);
		});

		describe('appendRow', () => {
			it('should append one row in the end of table', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tr><td>1</td><td>2</td><td>3</td></tr>' +
					'</table>';

				editor
					.getInstance(Jodit.modules.Table)
					.appendRow(editor.editor.firstChild, false, true);

				expect(editor.value).equals(
					'<table><tbody><tr><td>1</td><td>2</td><td>3</td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table>'
				);
			});

			describe('with second argument', () => {
				it('should append one row after row', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td>1</td><td>2</td><td>3</td></tr>' +
						'<tr><td>2</td><td>3</td><td>4</td></tr>' +
						'</table>';

					editor
						.getInstance(Jodit.modules.Table)
						.appendRow(
							editor.editor.firstChild,
							editor.editor.firstChild.querySelector('tr'),
							true
						);

					expect(editor.value).equals(
						'<table><tbody>' +
							'<tr><td>1</td><td>2</td><td>3</td></tr>' +
							'<tr><td><br></td><td><br></td><td><br></td></tr>' +
							'<tr><td>2</td><td>3</td><td>4</td></tr>' +
							'</tbody></table>'
					);
				});

				describe('Set rowspan', () => {
					it('should append one row after row and recalculate all rowspan', () => {
						const editor = getJodit();

						editor.value =
							'<table>' +
							'<tr><td rowspan="2">1</td><td>2</td><td>3</td></tr>' +
							'<tr><td>3</td><td>4</td></tr>' +
							'</table>';

						editor
							.getInstance(Jodit.modules.Table)
							.appendRow(
								editor.editor.firstChild,
								editor.editor.firstChild.querySelector('tr'),
								true
							);

						expect(editor.value).equals(
							'<table><tbody>' +
								'<tr><td>1</td><td>2</td><td>3</td></tr>' +
								'<tr><td rowspan="2"><br></td><td><br></td><td><br></td></tr>' +
								'<tr><td>3</td><td>4</td></tr>' +
								'</tbody></table>'
						);
					});
				});

				describe('with styled row', () => {
					it('should append one row after this row and copy matching styles', () => {
						const editor = getJodit();

						editor.value =
							'<table>' +
							'<tr><td style="color: red">1</td><td class="blue">2</td><td>3</td></tr>' +
							'<tr><td>2</td><td>3</td><td>4</td></tr>' +
							'</table>';

						editor
							.getInstance(Jodit.modules.Table)
							.appendRow(
								editor.editor.firstChild,
								editor.editor.firstChild.querySelector('tr'),
								true
							);

						expect(sortAttributes(editor.value)).equals(
							'<table><tbody>' +
								'<tr><td style="color:red">1</td><td class="blue">2</td><td>3</td></tr>' +
								'<tr><td style="color:red"><br></td><td class="blue"><br></td><td><br></td></tr>' +
								'<tr><td>2</td><td>3</td><td>4</td></tr></tbody></table>'
						);
					});
				});
			});

			describe('with second=TR  and third=false arguments ', () => {
				it('should append and one row before row', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td>1</td><td>2</td><td>3</td></tr>' +
						'<tr><td>2</td><td>3</td><td>4</td></tr>' +
						'</table>';

					editor
						.getInstance(Jodit.modules.Table)
						.appendRow(
							editor.editor.firstChild,
							editor.editor.firstChild.querySelector('tr'),
							false
						);

					expect(editor.value).equals(
						'<table><tbody><tr><td><br></td><td><br></td><td><br></td></tr><tr><td>1</td><td>2</td><td>3</td></tr><tr><td>2</td><td>3</td><td>4</td></tr></tbody></table>'
					);
				});
			});
		});

		describe('appendColumn', () => {
			describe('In a table whose cells have styles', () => {
				const row = cells => `<tr>${cells.join('')}</tr>`;
				const add = async (rows, index, insertAfter) => {
					const editor = getJodit({
						cleanHTML: { fillEmptyParagraph: true }
					});
					editor.value = `<table><tbody>${rows.map(row).join('')}</tbody></table>`;

					editor
						.getInstance(Jodit.modules.Table)
						.appendColumn(
							editor.editor.firstChild,
							editor.editor.querySelectorAll('td,th')[index],
							insertAfter
						);

					await waitingForEvent(editor, 'finishedCleanHTMLWorker');

					return sortAttributes(editor.value)
						.replace(/<\/?(table|tbody)>/g, '')
						.split(/(?=<tr>)/);
				};

				const A =
					'<td class="a" id="a" style="border:1px solid red;width:50%">A</td>';
				const B = '<td bgcolor="#eeeeee">B</td>';
				const C = '<td align="right" valign="top">C</td>';
				const D = '<td>D</td>';
				const likeA =
					'<td class="a" style="border:1px solid red"><br></td>';
				const likeB = '<td bgcolor="#eeeeee"><br></td>';
				const likeC = '<td align="right" valign="top"><br></td>';
				const likeD = '<td><br></td>';

				[
					['after the first', 0, true, 1, likeA, likeC],
					['after the last', 1, true, 2, likeB, likeD],
					['before the first', 0, false, 0, likeA, likeC],
					['before the last', 1, false, 1, likeB, likeD]
				].forEach(([name, index, insertAfter, at, first, second]) => {
					it(`should take the selected column's look, but not its widths or ids, ${name}`, async () => {
						const expected = [
							[A, B],
							[C, D]
						];
						expected[0].splice(at, 0, first);
						expected[1].splice(at, 0, second);

						expect(
							await add(
								[
									[A, B],
									[C, D]
								],
								index,
								insertAfter
							)
						).deep.equals(
							expected.map(cells => sortAttributes(row(cells)))
						);
					});
				});

				describe('Beside a cell that spans rows', () => {
					const cell = (name, attributes = '') =>
						`<td class="${name}"${attributes}>${name}</td>`;
					const like = (name, attributes = '') =>
						`<td class="${name}"${attributes}><br></td>`;
					const [a, c, d, e] = ['a', 'c', 'd', 'e'].map(name =>
						cell(name)
					);
					const b = cell('b', ' rowspan="2"');
					const likeB = like('b', ' rowspan="2"');

					// | a | b | c |
					// | d | b | e |
					[
						[
							'before e',
							4,
							false,
							[a, b, like('c'), c],
							[d, like('e'), e]
						],
						[
							'after e',
							4,
							true,
							[a, b, c, like('c')],
							[d, e, like('e')]
						],
						['before b', 1, false, [a, likeB, b, c], [d, e]],
						['after b', 1, true, [a, b, likeB, c], [d, e]],
						[
							'before c',
							2,
							false,
							[a, b, like('c'), c],
							[d, like('e'), e]
						],
						[
							'after d',
							3,
							true,
							[a, like('a'), b, c],
							[d, like('d'), e]
						]
					].forEach(([name, index, insertAfter, first, second]) => {
						it(`should add the column, and take the look, ${name}`, async () => {
							expect(
								await add(
									[
										[a, b, c],
										[d, e]
									],
									index,
									insertAfter
								)
							).deep.equals(
								[first, second].map(cells =>
									sortAttributes(row(cells))
								)
							);
						});
					});
				});

				it('should add a cell before the selected column to a row that ends there', async () => {
					expect(await add([[A, B], [C]], 1, false)).deep.equals(
						[
							[A, likeB, B],
							[C, likeC]
						].map(cells => sortAttributes(row(cells)))
					);
				});

				it('should not make the cells beside row headers headers', async () => {
					const header =
						'<th scope="row" style="border:1px solid red">A</th>';

					expect(await add([[header, D]], 0, true)).deep.equals([
						sortAttributes(
							row([
								header,
								'<td style="border:1px solid red"><br></td>',
								D
							])
						)
					]);
				});
			});

			describe('Simple append column', () => {
				it('should append column in the end', async () => {
					const editor = getJodit({
						cleanHTML: {
							fillEmptyParagraph: true
						}
					});

					editor.value =
						'<table>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td colspan="2">3</td></tr>' +
						'</table>';

					editor
						.getInstance(Jodit.modules.Table)
						.appendColumn(
							editor.editor.firstChild,
							editor.editor.querySelectorAll('td')[1],
							true
						);

					await waitingForEvent(editor, 'finishedCleanHTMLWorker');

					expect(editor.value.toLowerCase()).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td>2</td><td><br></td></tr>' +
							'<tr><td colspan="2">3</td><td><br></td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});
			});

			describe('In a table whose columns all have widths', () => {
				const cell = (width, attributes = '') =>
					`<td ${attributes} style="${width ? `width:${width}` : ''}">x</td>`;

				const widths = (rows, index, insertAfter = true) => {
					const editor = getJodit();
					editor.value = `<table><tbody>${rows
						.map(cells => `<tr>${cells.join('')}</tr>`)
						.join('')}</tbody></table>`;
					const table = editor.editor.firstChild;

					editor
						.getInstance(Jodit.modules.Table)
						.appendColumn(
							table,
							table.querySelectorAll('td')[index],
							insertAfter
						);

					return Array.from(table.rows, row =>
						Array.from(row.cells, td => td.style.width)
					);
				};

				it('should give the new column an even share, and shrink the others in proportion', () => {
					expect(widths([[cell('60%'), cell('40%')]], 0)).deep.equals(
						[['40%', '33.3333%', '26.6667%']]
					);
					expect(
						widths([[cell('60%'), cell('40%')]], 0, false)
					).deep.equals([['33.3333%', '40%', '26.6667%']]);
					expect(
						widths([[cell('240px'), cell('120px')]], 1)
					).deep.equals([['160px', '80px', '120px']]);
				});

				it('should do it when one cell of each column has the width', () => {
					expect(
						widths(
							[
								[cell('50%'), cell('')],
								[cell(''), cell('50%')]
							],
							1
						)
					).deep.equals([
						['33.3333%', '', '33.3333%'],
						['', '33.3333%', '33.3333%']
					]);
				});

				it('should read and replace width attributes', () => {
					expect(
						widths(
							[
								[
									cell('', 'width="240"'),
									cell('', 'width="120"')
								]
							],
							1
						)
					).deep.equals([['160px', '80px', '120px']]);
				});

				it('should widen a merged cell the new column goes through', () => {
					expect(
						widths(
							[
								[cell('50%'), cell('50%')],
								[cell('100%', 'colspan="2"')]
							],
							0
						)
					).deep.equals([
						['33.3333%', '33.3333%', '33.3333%'],
						['100%']
					]);
				});

				it('should leave the widths alone when a column has none, or they mix units', () => {
					expect(widths([[cell('50%'), cell('')]], 0)).deep.equals([
						['50%', '', '']
					]);
					expect(
						widths([[cell('50%'), cell('50px')]], 0)
					).deep.equals([['50%', '', '50px']]);
				});

				it('should leave the widths alone when rows mix units', () => {
					expect(
						widths(
							[
								[cell('60%'), cell('40%')],
								[cell('360px'), cell('240px')]
							],
							0
						)
					).deep.equals([
						['60%', '', '40%'],
						['360px', '', '240px']
					]);
					expect(
						widths(
							[
								[cell('60%'), cell('40%')],
								[cell('600px', 'colspan="2"')]
							],
							0
						)
					).deep.equals([['60%', '', '40%'], ['600px']]);
				});
			});

			describe('with arguments', () => {
				[
					[
						// 0
						'<table>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td><br></td><td>2</td></tr>' +
							'</tbody>' +
							'</table>',
						0,
						true
					],
					[
						// 1
						'<table>' +
							'<tr><td colspan="2">1</td><td>2</td></tr>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr><td colspan="2">1</td><td><br></td><td>2</td></tr>' +
							'</tbody>' +
							'</table>',
						0,
						true
					],
					[
						// 2
						'<table>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'<tr><td>3</td><td>4</td></tr>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td><br></td><td>2</td></tr>' +
							'<tr><td>3</td><td><br></td><td>4</td></tr>' +
							'</tbody>' +
							'</table>',
						0,
						true
					],
					[
						// 3
						'<table>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td><br></td><td>2</td></tr>' +
							'</tbody>' +
							'</table>',
						0,
						true
					],
					[
						// 4
						'<table>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'<tr><td>3</td><td>4</td></tr>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td>2</td><td><br></td></tr>' +
							'<tr><td>3</td><td>4</td><td><br></td></tr>' +
							'</tbody>' +
							'</table>',
						1,
						true
					],
					[
						// 5
						'<table>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr><td><br></td><td>1</td><td>2</td></tr>' +
							'</tbody>' +
							'</table>',
						0,
						false
					],
					[
						// 6
						'<table>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'<tr><td>3</td><td>4</td></tr>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr><td><br></td><td>1</td><td>2</td></tr>' +
							'<tr><td><br></td><td>3</td><td>4</td></tr>' +
							'</tbody>' +
							'</table>',
						0,
						false
					],
					[
						// 7
						'<table>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'<tr><td colspan="2">3</td></tr>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td><br></td><td>2</td></tr>' +
							'<tr><td colspan="3">3</td></tr>' +
							'</tbody>' +
							'</table>',
						0,
						true
					],
					[
						// 8
						'<table>' +
							'<tr><td>1</td><td>2</td><td>3</td></tr>' +
							'<tr><td colspan="2">4</td><td>5</td></tr>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td><br></td><td>2</td><td>3</td></tr>' +
							'<tr><td colspan="3">4</td><td>5</td></tr>' +
							'</tbody>' +
							'</table>',
						0,
						true
					],
					[
						// 9
						'<table style="border-collapse:collapse;width:100%">' +
							'<tbody>' +
							'<tr>' +
							'<td colspan="2" rowspan="2"><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						'<table style="border-collapse:collapse;width:100%">' +
							'<tbody>' +
							'<tr>' +
							'<td colspan="2" rowspan="2"><br></td>' +
							'<td rowspan="2"><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						0,
						true
					],
					[
						// 10
						'<table style="border-collapse:collapse;width:100%">' +
							'<tbody>' +
							'<tr>' +
							'<td colspan="2" rowspan="2"><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						'<table style="border-collapse:collapse;width:100%">' +
							'<tbody>' +
							'<tr>' +
							'<td rowspan="2"><br></td>' +
							'<td colspan="2" rowspan="2"><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						0,
						false
					],
					[
						// 11
						'<table>' +
							'<tbody>' +
							'<tr>' +
							'<td><br></td>' +
							'<td rowspan="2"><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr>' +
							'<td><br></td>' +
							'<td rowspan="2"><br></td>' +
							'<td rowspan="2"><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						1,
						true
					],
					[
						'<table>' +
							'<tbody>' +
							'<tr>' +
							'<td colspan="2"><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr>' +
							'<td colspan="3"><br></td>' +
							'</tr>' +
							'<tr>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'<td><br></td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						2,
						false
					],
					[
						'<table>' +
							'<tbody>' +
							'<tr>' +
							'<td>1</td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr>' +
							'<td><br></td>' +
							'<td>1</td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						0,
						false
					],
					[
						'<table>' +
							'<tbody>' +
							'<tr>' +
							'<td>1</td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						'<table>' +
							'<tbody>' +
							'<tr>' +
							'<td>1</td>' +
							'<td><br></td>' +
							'</tr>' +
							'</tbody>' +
							'</table>',
						0,
						true
					]
				].forEach(([value, result, column, after], index) => {
					describe(`Case #${index} Value is ${value} and column is ${column} and after is ${after}`, () => {
						it('should return result ' + result, async () => {
							const editor = getJodit({
								cleanHTML: {
									fillEmptyParagraph: true
								}
							});

							editor.value = value;

							editor
								.getInstance(Jodit.modules.Table)
								.appendColumn(
									editor.editor.firstChild,
									editor.editor.querySelectorAll('td')[
										column
									],
									after
								);
							await waitingForEvent(
								editor,
								'finishedCleanHTMLWorker'
							);

							// if () {}
							strCompare(sortAttributes(editor.value), result);
							expect(sortAttributes(editor.value)).equals(result);
						});
					});
				});
			});

			describe('In a table with a header row', () => {
				[
					['after the last column', 1, true],
					['before the first column', 0, false]
				].forEach(([name, index, insertAfter]) => {
					it(
						'should add a header cell to the header row ' + name,
						async () => {
							const editor = getJodit({
								cleanHTML: { fillEmptyParagraph: true }
							});

							editor.value =
								'<table>' +
								'<thead><tr><th scope="col">A</th><th scope="col">B</th></tr></thead>' +
								'<tbody><tr><td>1</td><td>2</td></tr></tbody>' +
								'</table>';

							editor
								.getInstance(Jodit.modules.Table)
								.appendColumn(
									editor.editor.firstChild,
									editor.editor.querySelectorAll('td')[index],
									insertAfter
								);

							await waitingForEvent(
								editor,
								'finishedCleanHTMLWorker'
							);

							expect(sortAttributes(editor.value)).equals(
								insertAfter
									? '<table>' +
											'<thead><tr><th scope="col">A</th><th scope="col">B</th><th scope="col"><br></th></tr></thead>' +
											'<tbody><tr><td>1</td><td>2</td><td><br></td></tr></tbody>' +
											'</table>'
									: '<table>' +
											'<thead><tr><th scope="col"><br></th><th scope="col">A</th><th scope="col">B</th></tr></thead>' +
											'<tbody><tr><td><br></td><td>1</td><td>2</td></tr></tbody>' +
											'</table>'
							);
						}
					);
				});
			});

			describe('With merged cells (issue #1334)', () => {
				it('should insert column after C when A+B are merged and cursor is in C', async () => {
					const editor = getJodit({
						cleanHTML: { fillEmptyParagraph: true }
					});

					// | AB(colspan=2) | C | D |
					// | E             | F | G | H |
					editor.value =
						'<table>' +
						'<tbody>' +
						'<tr><td colspan="2">AB</td><td>C</td><td>D</td></tr>' +
						'<tr><td>E</td><td>F</td><td>G</td><td>H</td></tr>' +
						'</tbody>' +
						'</table>';

					const tds = editor.editor.querySelectorAll('td');
					// tds[1] is "C" (cellIndex=1, but formal column=2)

					editor
						.getInstance(Jodit.modules.Table)
						.appendColumn(editor.editor.firstChild, tds[1], true);

					await waitingForEvent(editor, 'finishedCleanHTMLWorker');

					// New column should be between C and D
					expect(sortAttributes(editor.value)).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td colspan="2">AB</td><td>C</td><td><br></td><td>D</td></tr>' +
							'<tr><td>E</td><td>F</td><td>G</td><td><br></td><td>H</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});

				it('should insert column before D when A+B are merged and cursor is in D', async () => {
					const editor = getJodit({
						cleanHTML: { fillEmptyParagraph: true }
					});

					editor.value =
						'<table>' +
						'<tbody>' +
						'<tr><td colspan="2">AB</td><td>C</td><td>D</td></tr>' +
						'<tr><td>E</td><td>F</td><td>G</td><td>H</td></tr>' +
						'</tbody>' +
						'</table>';

					const tds = editor.editor.querySelectorAll('td');
					// tds[2] is "D"

					editor
						.getInstance(Jodit.modules.Table)
						.appendColumn(editor.editor.firstChild, tds[2], false);

					await waitingForEvent(editor, 'finishedCleanHTMLWorker');

					// New column should be between C and D
					expect(sortAttributes(editor.value)).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td colspan="2">AB</td><td>C</td><td><br></td><td>D</td></tr>' +
							'<tr><td>E</td><td>F</td><td>G</td><td><br></td><td>H</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});

				it('should delete column D when A+B are merged and cursor is in D', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tbody>' +
						'<tr><td colspan="2">AB</td><td>C</td><td>D</td></tr>' +
						'<tr><td>E</td><td>F</td><td>G</td><td>H</td></tr>' +
						'</tbody>' +
						'</table>';

					const tds = editor.editor.querySelectorAll('td');
					// tds[2] is "D" (cellIndex=2, formal column=3)

					const tableModule = editor.getInstance(Jodit.modules.Table);
					const [, col] = tableModule.formalCoordinate(
						editor.editor.firstChild,
						tds[2]
					);
					tableModule.removeColumn(editor.editor.firstChild, col);

					expect(sortAttributes(editor.value)).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td colspan="2">AB</td><td>C</td></tr>' +
							'<tr><td>E</td><td>F</td><td>G</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});
			});
		});

		describe('Remove row', () => {
			it('Remove row should delete TR from table', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tr><td>1</td><td>2</td><td>3</td></tr>' +
					'<tr><td rowspan="2">4</td><td>5</td><td>6</td></tr>' +
					'<tr><td>7</td><td>8</td></tr>' +
					'</table>';

				simulateEvent(
					'mousedown',
					Jodit.KEY_TAB,
					editor.editor.querySelectorAll('td')[4]
				);

				editor
					.getInstance(Jodit.modules.Table)
					.removeRow(editor.editor.firstChild, 1);

				expect(editor.value.toLowerCase()).equals(
					'<table>' +
						'<tbody>' +
						'<tr><td>1</td><td>2</td><td>3</td></tr>' +
						'<tr><td>4</td><td>7</td><td>8</td></tr>' +
						'</tbody>' +
						'</table>'
				);
			});

			describe('Remove simple row without rowspan', () => {
				it('should simple remove row', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>' +
						'</table>';

					editor
						.getInstance(Jodit.modules.Table)
						.removeRow(editor.editor.firstChild, 0);

					expect(editor.value.toLowerCase()).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td>3</td><td>4</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});
			});

			describe('Remove row which not consists td, because of in previous row was cell with rowspan', () => {
				it('should simple remove row and decrement rowspan', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td rowspan="2">1</td><td>2</td></tr>' +
						'<tr><td>3</td></tr>' +
						'</table>';

					editor
						.getInstance(Jodit.modules.Table)
						.removeRow(editor.editor.firstChild, 1);

					expect(editor.value.toLowerCase()).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});
			});

			describe('Remove row which not consists td, because of in previous row was cell with rowspan and colspan', () => {
				it('should simple remove row and decrement rowspan once time', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td rowspan="3" colspan="2">1</td><td>2</td></tr>' +
						'<tr><td>3</td></tr>' +
						'<tr><td>4</td></tr>' +
						'<tr><td>5</td><td>6</td><td>7</td></tr>' +
						'</table>';

					// const table = new editor.getInstance(Jodit.modules.Table)(editor);
					editor
						.getInstance(Jodit.modules.Table)
						.removeRow(editor.editor.firstChild, 1);

					expect(editor.value.toLowerCase()).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td rowspan="2" colspan="2">1</td><td>2</td></tr>' +
							'<tr><td>4</td></tr>' +
							'<tr><td>5</td><td>6</td><td>7</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});
			});

			describe('Remove row which consists td with rowspan ', () => {
				it('should simple remove row and decrement rowspan and move that cell into next row', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td rowspan="2">1</td><td>2</td></tr>' +
						'<tr><td>3</td></tr>' +
						'</table>';

					// const table = new editor.getInstance(Jodit.modules.Table)(editor);
					editor
						.getInstance(Jodit.modules.Table)
						.removeRow(editor.editor.firstChild, 0);

					expect(editor.value.toLowerCase()).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td>3</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});
			});

			describe('Remove row which consists td with rowspan and colspan ', () => {
				it('should simple remove row and decrement rowspan and move that cell into next row', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td rowspan="2" colspan="2">1</td><td>2</td></tr>' +
						'<tr><td>3</td></tr>' +
						'<tr><td>4</td><td>5</td><td>6</td></tr>' +
						'</table>';

					// const table = new editor.getInstance(Jodit.modules.Table)(editor);
					editor
						.getInstance(Jodit.modules.Table)
						.removeRow(editor.editor.firstChild, 0);

					expect(editor.value.toLowerCase()).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td colspan="2">1</td><td>3</td></tr>' +
							'<tr><td>4</td><td>5</td><td>6</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});
			});

			describe('Remove row which consists last td with rowspan and colspan ', () => {
				it('should simple remove row and decrement rowspan and move that cell into next row in last position', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td>1</td><td>2</td><td>3</td></tr>' +
						'<tr><td>4</td><td colspan="2" rowspan="2">5</td></tr>' +
						'<tr><td>6</td></tr>' +
						'</table>';

					editor
						.getInstance(Jodit.modules.Table)
						.removeRow(editor.editor.firstChild, 1);

					expect(editor.value.toLowerCase()).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td>2</td><td>3</td></tr>' +
							'<tr><td>6</td><td colspan="2">5</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});
			});

			describe('Remove row whose moved rowspan cell is followed by a cell spanning from an earlier row (#1358)', () => {
				it('should not throw NotFoundError and keep the table valid', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td>a0</td><td rowspan="3">e</td><td>a2</td><td>a3</td></tr>' +
						'<tr><td rowspan="2">c</td><td>b2</td><td>b3</td></tr>' +
						'<tr><td>d2</td><td>d3</td></tr>' +
						'</table>';

					editor
						.getInstance(Jodit.modules.Table)
						.removeRow(editor.editor.firstChild, 1);

					expect(editor.value.toLowerCase()).equals(
						'<table>' +
							'<tbody>' +
							'<tr><td>a0</td><td rowspan="2">e</td><td>a2</td><td>a3</td></tr>' +
							'<tr><td>c</td><td>d2</td><td>d3</td></tr>' +
							'</tbody>' +
							'</table>'
					);
				});
			});
		});

		describe('Merge selected cells', () => {
			describe('Select several cells', () => {
				it('Should merge all selected cells into one ', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>' +
						'<tr><td>5</td><td>6</td></tr>' +
						'</table>';

					selectCells(editor, [0, 1, 2, 3]);
					// const table = new editor.getInstance(Jodit.modules.Table)(editor);
					editor
						.getInstance(Jodit.modules.Table)
						.mergeSelected(editor.editor.firstChild);

					expect(sortAttributes(editor.editor.innerHTML)).equals(
						'<table>' +
							'<tbody>' +
							'<tr>' +
							'<td colspan="2">1<br>2<br>3<br>4</td>' +
							'</tr>' +
							'<tr>' +
							'<td>5</td>' +
							'<td>6</td>' +
							'</tr>' +
							'</tbody>' +
							'</table>'
					);

					expect(
						editor.getInstance('Table', editor.o).selected.size
					).equals(1);
				});
			});

			describe('Select all cells', () => {
				let editor;
				beforeEach(() => {
					editor = getJodit({
						cleanHTML: {
							fillEmptyParagraph: true
						}
					});
				});

				describe('Empty cells', () => {
					it('Should merge all cells into one ', async () => {
						editor.value =
							'<table>' +
							'<tbody>' +
							'<tr><td><br></td><td><br></td></tr>' +
							'<tr><td><br></td><td><br></td></tr>' +
							'</tbody>' +
							'</table>';

						selectCells(editor, [0, 1, 2, 3]);

						editor
							.getInstance(Jodit.modules.Table)
							.mergeSelected(
								editor.editor.querySelector('table')
							);

						await waitingForEvent(
							editor,
							'finishedCleanHTMLWorker'
						);

						expect(editor.editor.innerHTML).equals(
							'<table><tbody><tr><td><br></td></tr></tbody></table>'
						);

						expect(
							editor.getInstance('Table', editor.o).selected.size
						).equals(1);
					});
				});

				describe('Cells with content', () => {
					it('Should merge all cells into one ', async () => {
						editor.value =
							'<table>' +
							'<tbody>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'<tr><td>3<br></td><td>4<br></td></tr>' +
							'</tbody>' +
							'</table>';

						selectCells(editor, [0, 1, 2, 3]);

						editor
							.getInstance(Jodit.modules.Table)
							.mergeSelected(
								editor.editor.querySelector('table')
							);

						await waitingForEvent(
							editor,
							'finishedCleanHTMLWorker'
						);

						expect(editor.editor.innerHTML).equals(
							'<table><tbody><tr><td>1<br>2<br>3<br><br>4<br></td></tr></tbody></table>'
						);

						expect(
							editor.getInstance('Table', editor.o).selected.size
						).equals(1);
					});
				});
			});

			it('With colspan and rowspan into one ', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tr><td colspan="2">1</td></tr>' +
					'<tr><td>3</td><td>4</td></tr>' +
					'<tr><td rowspan="2">5</td><td>6</td></tr>' +
					'<tr><td>7</td></tr>' +
					'<tr><td>8</td><td>9</td></tr>' +
					'</table>';

				selectCells(editor, [0, 1, 2, 3, 4, 5]);
				editor
					.getInstance(Jodit.modules.Table)
					.mergeSelected(editor.editor.firstChild);

				expect(sortAttributes(editor.value)).equals(
					'<table>' +
						'<tbody>' +
						'<tr>' +
						'<td colspan="2">' +
						'1<br>3<br>4<br>5<br>6<br>7' +
						'</td>' +
						'</tr>' +
						'<tr>' +
						'<td>8</td>' +
						'<td>9</td>' +
						'</tr>' +
						'</tbody>' +
						'</table>'
				);

				expect(
					editor.getInstance('Table', editor.o).selected.size
				).equals(1);
			});

			it('A few cells with colspan and rowspan', () => {
				const editor = getJodit();

				editor.value =
					'<table style="width: 100%;">' +
					'<tbody>' +
					'<tr><td colspan="3">0,0<br>0,1<br>0,2<br></td><td>0,3</td></tr>' +
					'<tr><td rowspan="3">1,0<br>2,0<br>3,0<br></td><td>1,1</td><td>1,2</td><td>1,3</td></tr>' +
					'<tr><td>2,1</td><td>2,2</td><td>2,3</td></tr>' +
					'<tr><td>3,1</td><td>3,2</td><td>3,3</td></tr>' +
					'</tbody></table>';

				selectCells(editor, [0, 2, 3, 4, 6, 7, 9, 10]);

				editor
					.getInstance(Jodit.modules.Table)
					.mergeSelected(editor.editor.firstChild);

				expect(sortAttributes(editor.value)).equals(
					'<table style="width:100%">' +
						'<tbody>' +
						'<tr>' +
						'<td rowspan="4">' +
						'0,0<br>0,1<br>0,2<br><br>' +
						'1,0<br>2,0<br>3,0<br><br>' +
						'1,1<br>' +
						'1,2<br>' +
						'2,1<br>' +
						'2,2<br>' +
						'3,1<br>' +
						'3,2' +
						'</td>' +
						'<td>0,3</td>' +
						'</tr>' +
						'<tr>' +
						'<td>1,3</td>' +
						'</tr>' +
						'<tr>' +
						'<td>2,3</td>' +
						'</tr>' +
						'<tr>' +
						'<td>3,3</td>' +
						'</tr>' +
						'</tbody>' +
						'</table>'
				);
			});

			it('Merge cells in center', () => {
				const editor = getJodit();

				editor.value =
					'<table style="width: 100%;">' +
					'<tbody>' +
					'<tr>' +
					'<td colspan="3" class="">0,0<br>0,1<br>0,2<br></td>' +
					'<td>0,3</td>' +
					'</tr>' +
					'<tr>' +
					'<td rowspan="3" class="">1,0<br>2,0<br>3,0<br></td>' +
					'<td>1,1</td>' +
					'<td>1,2</td>' +
					'<td>1,3</td>' +
					'</tr>' +
					'<tr>' +
					'<td>2,1</td>' +
					'<td>2,2</td>' +
					'<td>2,3</td>' +
					'</tr>' +
					'<tr>' +
					'<td class="">3,1</td>' +
					'<td class="">3,2</td>' +
					'<td>3,3</td>' +
					'</tr>' +
					'</tbody>' +
					'</table>';

				selectCells(editor, [3, 4, 5, 6, 7, 8]);

				// const table = new editor.getInstance(Jodit.modules.Table)(editor);
				editor
					.getInstance(Jodit.modules.Table)
					.mergeSelected(editor.editor.firstChild);

				expect(sortAttributes(editor.editor.innerHTML)).equals(
					'<table style="width:100%">' +
						'<tbody>' +
						'<tr>' +
						'<td colspan="3">0,0<br>0,1<br>0,2<br></td><td>0,3</td>' +
						'</tr>' +
						'<tr>' +
						'<td rowspan="2">1,0<br>2,0<br>3,0<br></td>' +
						'<td colspan="3">1,1<br>1,2<br>1,3<br>2,1<br>2,2<br>2,3</td>' +
						'</tr>' +
						'<tr>' +
						'<td>3,1</td><td>3,2</td><td>3,3</td>' +
						'</tr>' +
						'</tbody>' +
						'</table>'
				);
			});

			it('Normalize merged cells', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tbody>' +
					'<tr>' +
					'<td colspan="3" rowspan="4">1</td>' +
					'<td rowspan="4">2</td>' +
					'</tr>' +
					'<tr></tr>' +
					'<tr></tr>' +
					'<tr></tr>' +
					'</tbody>' +
					'</table>';

				selectCells(editor, [0, 1]);

				editor
					.getInstance(Jodit.modules.Table)
					.mergeSelected(editor.editor.firstChild);

				expect(sortAttributes(editor.editor.innerHTML)).equals(
					'<table>' +
						'<tbody>' +
						'<tr>' +
						'<td>1<br>2</td>' +
						'</tr>' +
						'</tbody>' +
						'</table>'
				);
			});
		});

		describe('Split selected cells', () => {
			it('Split cell by Horizontal', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tbody>' +
					'<tr><td>0,0</td></tr>' +
					'<tr><td>1,0</td></tr>' +
					'</tbody>' +
					'</table>';

				selectCells(editor, [0]);

				editor
					.getInstance(Jodit.modules.Table)
					.splitHorizontal(editor.editor.firstChild);

				expect(sortAttributes(editor.editor.innerHTML)).equals(
					'<table>' +
						'<tbody>' +
						'<tr><td>0,0</td></tr>' +
						'<tr><td><br></td></tr>' +
						'<tr><td>1,0</td></tr>' +
						'</tbody>' +
						'</table>'
				);
			});

			it('Split cell with rowspan by horizontal', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tbody>' +
					'<tr><td>0,0</td><td>0,1</td><td>0,2</td></tr>' +
					'<tr>' +
					'<td rowspan="2">1,0</td>' +
					'<td>1,1</td>' +
					'<td rowspan="2">1,2</td>' +
					'</tr>' +
					'<tr><td><br></td></tr>' +
					'<tr><td>2,0</td><td>2,1</td><td>2,2</td></tr>' +
					'</tbody>' +
					'</table>';

				selectCells(editor, [3]);

				// const table = new editor.getInstance(Jodit.modules.Table)(editor);
				editor
					.getInstance(Jodit.modules.Table)
					.splitHorizontal(editor.editor.firstChild);

				expect(sortAttributes(editor.editor.innerHTML)).equals(
					'<table>' +
						'<tbody>' +
						'<tr><td>0,0</td><td>0,1</td><td>0,2</td></tr>' +
						'<tr>' +
						'<td>1,0</td>' +
						'<td>1,1</td>' +
						'<td rowspan="2">1,2</td>' +
						'</tr>' +
						'<tr><td><br></td><td><br></td></tr>' +
						'<tr><td>2,0</td><td>2,1</td><td>2,2</td></tr>' +
						'</tbody>' +
						'</table>'
				);
			});

			it('Split cell with rowspan by horizontal 2', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tbody>' +
					'<tr><td>0,0</td><td>0,1</td><td>0,2</td></tr>' +
					'<tr>' +
					'<td rowspan="2">1,0</td>' +
					'<td rowspan="2">1,1</td>' +
					'<td>1,2</td>' +
					'</tr>' +
					'<tr><td><br></td></tr>' +
					'<tr><td>2,0</td><td>2,1</td><td>2,2</td></tr>' +
					'</tbody>' +
					'</table>';

				selectCells(editor, [4]);

				editor
					.getInstance(Jodit.modules.Table)
					.splitHorizontal(editor.editor.firstChild);

				expect(sortAttributes(editor.value)).equals(
					'<table>' +
						'<tbody>' +
						'<tr><td>0,0</td><td>0,1</td><td>0,2</td></tr>' +
						'<tr>' +
						'<td rowspan="2">1,0</td>' +
						'<td>1,1</td>' +
						'<td>1,2</td>' +
						'</tr>' +
						'<tr><td><br></td><td><br></td></tr>' +
						'<tr><td>2,0</td><td>2,1</td><td>2,2</td></tr>' +
						'</tbody>' +
						'</table>'
				);
			});

			it('Split cell by vertical', () => {
				const editor = getJodit();

				editor.value =
					'<table style="width: 300px;">' +
					'<tbody>' +
					'<tr><td style="width:100px">0,0</td><td>0,1</td></tr>' +
					'<tr><td>1,0</td><td>1,1</td></tr>' +
					'</tbody>' +
					'</table>';

				selectCells(editor, [0]);

				editor
					.getInstance(Jodit.modules.Table)
					.splitVertical(editor.editor.firstChild);

				expect(sortAttributes(editor.value)).equals(
					'<table style="width:300px">' +
						'<tbody>' +
						'<tr><td style="width:16.66%">0,0</td><td style="width:16.66%"><br></td><td>0,1</td></tr>' +
						'<tr><td colspan="2">1,0</td><td>1,1</td></tr>' +
						'</tbody>' +
						'</table>'
				);
			});
		});
	});

	describe('Work with tables', () => {
		describe('Create table', () => {
			describe('And insert into cell some text', () => {
				it('Should work as expected', () => {
					const editor = getJodit();
					editor.ownerWindow.focus();
					editor.value = '<p>|</p>';
					setCursorToChar(editor);

					const table = editor.createInside.element('table'),
						tr = editor.createInside.element('tr'),
						td = editor.createInside.element('td'),
						td2 = editor.createInside.element('td');

					tr.appendChild(td);
					tr.appendChild(td2);
					table.appendChild(tr);

					editor.s.focus();
					editor.s.insertNode(table, false);
					editor.s.setCursorIn(table, false); // set cursor in last cell
					editor.s.insertNode(editor.createInside.text('ok'));

					expect(editor.value).equals(
						'<table style="border-collapse:collapse;width: 100%;"><tr><td></td><td>ok</td></tr></table>'
					);
				});
			});
		});

		it('After insert table like html without tbody, it should be appear', () => {
			const editor = getJodit();

			editor.value =
				'<table>' +
				'<tr>' +
				'<td>1</td>' +
				'<td>2</td>' +
				'</tr>' +
				'</table>';

			expect(editor.value).equals(
				'<table><tbody><tr><td>1</td><td>2</td></tr></tbody></table>'
			);
		});

		describe('Cells added or emptied by table commands (#1593)', () => {
			// The tests run with `cleanHTML.fillEmptyParagraph` off,
			// so only the command itself can give the cell its `<br>`
			[
				[
					'tableaddrowafter',
					'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td><br></td><td><br></td></tr>' +
						'<tr><td>3</td><td>4</td></tr>'
				],
				[
					'tableaddrowbefore',
					'<tr><td><br></td><td><br></td></tr>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>'
				],
				[
					'tableaddcolumnafter',
					'<tr><td>1</td><td><br></td><td>2</td></tr>' +
						'<tr><td>3</td><td><br></td><td>4</td></tr>'
				],
				[
					'tableaddcolumnbefore',
					'<tr><td><br></td><td>1</td><td>2</td></tr>' +
						'<tr><td><br></td><td>3</td><td>4</td></tr>'
				],
				[
					'tableempty',
					'<tr><td><br></td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>'
				]
			].forEach(([command, result]) => {
				it(`Should put a <br> in each new or emptied cell on ${command}`, () => {
					const editor = getJodit();

					editor.value =
						'<table><tbody>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>' +
						'</tbody></table>';

					selectCells(editor, [0]);
					editor.execCommand(command);

					expect(editor.value).equals(
						'<table><tbody>' + result + '</tbody></table>'
					);
				});
			});

			it('Should put a <br> in the cell made by merging empty cells', () => {
				const editor = getJodit();

				editor.value =
					'<table><tbody>' +
					'<tr><td><br></td><td><br></td></tr>' +
					'<tr><td>3</td><td>4</td></tr>' +
					'</tbody></table>';

				selectCells(editor, [0, 1]);
				editor.execCommand('tablemerge');

				expect(editor.value).equals(
					'<table><tbody>' +
						'<tr><td colspan="2"><br></td></tr>' +
						'<tr><td>3</td><td>4</td></tr>' +
						'</tbody></table>'
				);
			});

			[
				[
					'Tab in the last cell',
					3,
					false,
					'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>' +
						'<tr><td><br></td><td><br></td></tr>'
				],
				[
					'Shift+Tab in the first cell',
					0,
					true,
					'<tr><td><br></td><td><br></td></tr>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>'
				]
			].forEach(([name, cell, shiftKey, result]) => {
				it(`Should put a <br> in each cell of the row added by ${name}`, () => {
					const editor = getJodit();

					editor.value =
						'<table><tbody>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>' +
						'</tbody></table>';

					editor.s.setCursorIn(
						editor.editor.querySelectorAll('td')[cell]
					);

					simulateEvent(
						'keydown',
						Jodit.KEY_TAB,
						editor.editor,
						e => {
							e.shiftKey = shiftKey;
						}
					);

					expect(editor.value).equals(
						'<table><tbody>' + result + '</tbody></table>'
					);
				});
			});

			it('Should put the caret in an empty cell on Tab, not select its <br>', () => {
				const editor = getJodit();

				editor.value =
					'<table><tbody>' +
					'<tr><td>1</td><td><br></td></tr>' +
					'</tbody></table>';

				editor.s.setCursorIn(editor.editor.querySelector('td'));

				simulateEvent('keydown', Jodit.KEY_TAB, editor.editor);

				expect(editor.s.range.collapsed).is.true;

				editor.s.insertNode(editor.createInside.text('test'), false);

				expect(editor.value).equals(
					'<table><tbody>' +
						'<tr><td>1</td><td>test<br></td></tr>' +
						'</tbody></table>'
				);
			});
		});

		describe('After press Tab button cursor', () => {
			it('should move cursor in next cell in table', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tr>' +
					'<td>|1</td>' +
					'<td>2</td>' +
					'</tr>' +
					'</table>';

				setCursorToChar(editor);

				simulateEvent('keydown', Jodit.KEY_TAB, editor.editor);

				editor.s.insertNode(
					editor.createInside.text('test'),
					false,
					false
				);

				replaceCursorToChar(editor);

				expect(editor.value.replace('<br>', '')).equals(
					'<table><tbody><tr><td>1</td><td>|test</td></tr></tbody></table>'
				);
			});
		});

		it('After press Tab + Shift buttons cursor should be in next cell in table', () => {
			const editor = getJodit();

			editor.value =
				'<table>' +
				'<tr>' +
				'<td>1</td>' +
				'<td>2</td>' +
				'</tr>' +
				'</table>';

			editor.s.setCursorIn(editor.editor.querySelector('td').nextSibling);

			simulateEvent(
				'keydown',
				Jodit.KEY_TAB,
				editor.editor,
				function (evnt) {
					evnt.shiftKey = true;
				}
			);

			editor.s.insertNode(editor.createInside.text('test'), false);

			expect(editor.value.replace('<br>', '')).equals(
				'<table><tbody><tr><td>test</td><td>2</td></tr></tbody></table>'
			);
		});

		it('After press Right arrow not in the end of cell it should do nothing', () => {
			const editor = getJodit();

			editor.value =
				'<table>' +
				'<tr>' +
				'<td>1</td>' +
				'<td>2</td>' +
				'</tr>' +
				'</table>';

			editor.s.setCursorIn(editor.editor.querySelector('td'), true); // set cursor before 1

			simulateEvent('keydown', Jodit.KEY_RIGHT, editor.editor); // not work but in real cursor move after 1

			editor.s.insertNode(editor.createInside.text('test'), false);

			expect(editor.value).equals(
				'<table><tbody><tr><td>test1</td><td>2</td></tr></tbody></table>'
			);
		});

		it('After press Left arrow in the start of cell it should work like tab + shift', () => {
			const editor = getJodit();

			editor.value =
				'<table>' +
				'<tr>' +
				'<td>1</td>' +
				'<td>2</td>' +
				'</tr>' +
				'</table>';

			editor.s.setCursorIn(
				editor.editor.querySelector('td').nextSibling,
				true
			); // set cursor before 1

			simulateEvent('keydown', Jodit.KEY_LEFT, editor.editor); // not work but in real cursor move after 1

			editor.s.insertNode(editor.createInside.text('test'), false);

			expect(editor.value).equals(
				'<table><tbody>' +
					'<tr>' +
					'<td>1test</td>' +
					'<td>2</td>' +
					'</tr>' +
					'</tbody></table>'
			);
		});

		describe('Left arrow at the start of the first cell (#1636)', () => {
			[
				['a cell with text', '<td>1</td>'],
				['an empty cell', '<td><br></td>']
			].forEach(([name, cell]) => {
				it(`Should leave the caret to the browser and not add a row, in ${name}`, () => {
					const editor = getJodit();
					const html =
						'<p>Before</p><table><tbody><tr>' +
						cell +
						'<td>2</td></tr></tbody></table>';

					editor.value = html;
					editor.s.setCursorIn(
						editor.editor.querySelector('td'),
						true
					);

					expect(
						simulateEvent('keydown', Jodit.KEY_LEFT, editor.editor)
					).is.true;
					expect(editor.value).equals(html);
				});
			});
		});

		it("After press Top arrow in the first cell's line cursor should move into top cell", () => {
			const editor = getJodit();

			editor.value =
				'<table>' +
				'<tr>' +
				'<td>1</td>' +
				'<td>2</td>' +
				'</tr>' +
				'<tr>' +
				'<td>3</td>' +
				'<td>4<br>5<br>6</td>' +
				'</tr>' +
				'</table>';

			editor.s.setCursorAfter(
				editor.editor.querySelectorAll('td')[3].firstChild
			); // set cursor after 4

			simulateEvent('keydown', Jodit.KEY_UP, editor.editor);

			editor.s.insertNode(editor.createInside.text('test'), false);

			expect(editor.value).equals(
				'<table><tbody>' +
					'<tr>' +
					'<td>1</td>' +
					'<td>2test</td></tr>' +
					'<tr>' +
					'<td>3</td>' +
					'<td>' +
					'4<br>' +
					'5<br>' +
					'6' +
					'</td>' +
					'</tr>' +
					'</tbody></table>'
			);
		});

		it("After press Bottom arrow in the first cell's line cursor should move into bottom cell", () => {
			const editor = getJodit();

			editor.value =
				'<table>' +
				'<tr>' +
				'<td>1</td>' +
				'<td>2<br>3</td>' +
				'</tr>' +
				'<tr>' +
				'<td>4</td>' +
				'<td>5</td>' +
				'</tr>' +
				'</table>';

			editor.s.setCursorAfter(
				editor.editor.querySelectorAll('td')[1].lastChild
			); // set cursor after 3

			simulateEvent('keydown', Jodit.KEY_DOWN, editor.editor);

			editor.s.insertNode(editor.createInside.text('test'), false);

			expect(editor.value).equals(
				'<table><tbody>' +
					'<tr>' +
					'<td>1</td>' +
					'<td>2<br>3</td>' +
					'</tr>' +
					'<tr>' +
					'<td>4</td>' +
					'<td>test5</td>' +
					'</tr>' +
					'</tbody></table>'
			);
		});

		it("After press Tab in last table's cell in table should add new row and move into first cell form it", () => {
			const editor = getJodit();

			editor.value =
				'<table>' +
				'<tr>' +
				'<td>1</td>' +
				'<td>2</td>' +
				'</tr>' +
				'</table>';

			editor.s.setCursorAfter(
				editor.editor.querySelectorAll('td')[1].lastChild
			); // set cursor after 2

			simulateEvent('keydown', Jodit.KEY_TAB, editor.editor);

			editor.s.insertNode(editor.createInside.text('test'), false);

			expect(editor.value).equals(
				'<table><tbody>' +
					'<tr>' +
					'<td>1</td>' +
					'<td>2</td>' +
					'</tr>' +
					'<tr>' +
					'<td>test<br></td>' +
					'<td><br></td>' +
					'</tr>' +
					'</tbody></table>'
			);
		});

		describe('Select cells and', () => {
			let editor;

			beforeEach(() => {
				editor = getJodit();

				editor.value =
					'<table>' +
					'<tbody>' +
					'<tr><td>1</td><td>2</td><td>3</td></tr>' +
					'<tr><td>4</td><td>5</td><td>6</td></tr>' +
					'<tr><td>7</td><td>8</td><td>9</td></tr>' +
					'</tbody>' +
					'</table>';
			});

			describe('Remove row', () => {
				it('Should remove all rows with selected cells', done => {
					let td = editor.editor.querySelector('td');

					simulateEvent('mousedown', td);

					td = editor.editor.querySelectorAll('td')[3];

					simulateEvent(['mousemove', 'mouseup', 'click'], td);

					editor.async.requestIdleCallback(() => {
						const popup = getOpenedPopup(editor);
						clickTrigger('deleteTable', popup);

						const list = getOpenedPopup(editor);
						clickButton('tablebinrow', list);

						expect(editor.value).eq(
							'<table>' +
								'<tbody>' +
								'<tr><td>7</td><td>8</td><td>9</td></tr>' +
								'</tbody>' +
								'</table>'
						);

						done();
					});
				});
			});

			describe('Remove column', () => {
				it('Should remove all columns with selected cells', done => {
					let td = editor.editor.querySelector('td');

					simulateEvent('mousedown', td);

					td = editor.editor.querySelectorAll('td')[1];

					simulateEvent(['mousemove', 'mouseup', 'click'], td);

					editor.async.requestIdleCallback(() => {
						const popup = getOpenedPopup(editor);
						clickTrigger('deleteTable', popup);

						const list = getOpenedPopup(editor);
						clickButton('tablebincolumn', list);

						expect(editor.value).eq(
							'<table>' +
								'<tbody>' +
								'<tr><td>3</td></tr>' +
								'<tr><td>6</td></tr>' +
								'<tr><td>9</td></tr>' +
								'</tbody>' +
								'</table>'
						);

						done();
					});
				});
			});
		});

		describe('Remove column', () => {
			it('Remove simple column without colspan should simple remove all cells in column', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tr><td>1</td><td>2</td></tr>' +
					'<tr><td>3</td><td>4</td></tr>' +
					'<tr><td>5</td><td>6</td></tr>' +
					'</table>';

				// const table = new editor.getInstance(Jodit.modules.Table)(editor);
				editor
					.getInstance(Jodit.modules.Table)
					.removeColumn(editor.editor.firstChild, 0);

				expect(editor.value.toLowerCase()).equals(
					'<table>' +
						'<tbody>' +
						'<tr><td>2</td></tr>' +
						'<tr><td>4</td></tr>' +
						'<tr><td>6</td></tr>' +
						'</tbody>' +
						'</table>'
				);
			});
			it('Remove column which consists td with colspan should remove all cells in column but that td should decrement colspan', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tr><td>1</td><td>2</td></tr>' +
					'<tr><td colspan="2">3</td></tr>' +
					'<tr><td>4</td><td>5</td></tr>' +
					'</table>';

				// const table = new editor.getInstance(Jodit.modules.Table)(editor);
				editor
					.getInstance(Jodit.modules.Table)
					.removeColumn(editor.editor.firstChild, 0);

				expect(editor.value.toLowerCase()).equals(
					'<table>' +
						'<tbody>' +
						'<tr><td>2</td></tr>' +
						'<tr><td>3</td></tr>' +
						'<tr><td>5</td></tr>' +
						'</tbody>' +
						'</table>'
				);
			});
			it('Remove column which not consists td with colspan should remove all cells in column but that td should decrement colspan too', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tr><td>1</td><td>2</td></tr>' +
					'<tr><td colspan="2">3</td></tr>' +
					'<tr><td>4</td><td>5</td></tr>' +
					'</table>';

				// const table = new editor.getInstance(Jodit.modules.Table)(editor);
				editor
					.getInstance(Jodit.modules.Table)
					.removeColumn(editor.editor.firstChild, 1);

				expect(editor.value.toLowerCase()).equals(
					'<table>' +
						'<tbody>' +
						'<tr><td>1</td></tr>' +
						'<tr><td>3</td></tr>' +
						'<tr><td>4</td></tr>' +
						'</tbody>' +
						'</table>'
				);
			});

			it('Remove column part of that td (colspan and rowspan) in another column should remove all cells in column but that td should decrement colspan once time', () => {
				const editor = getJodit();

				editor.value =
					'<table>' +
					'<tr><td>1</td><td>2</td><td>3</td><td>4</td></tr>' +
					'<tr><td>5</td><td colspan="3" rowspan="2">6</td></tr>' +
					'<tr><td>7</td></tr>' +
					'</table>';

				// const table = new editor.getInstance(Jodit.modules.Table)(editor);
				editor
					.getInstance(Jodit.modules.Table)
					.removeColumn(editor.editor.firstChild, 3);

				let result = editor.value.toLowerCase();

				// in ie colspan and rowspan change places but it is not so important
				result = result.replace('rowspan', 'colspan');

				expect(result).equals(
					'<table>' +
						'<tbody>' +
						'<tr><td>1</td><td>2</td><td>3</td></tr>' +
						'<tr><td>5</td><td colspan="2" colspan="2">6</td></tr>' +
						'<tr><td>7</td></tr>' +
						'</tbody>' +
						'</table>'
				);
			});
		});

		describe('Select cells', () => {
			it('When we press mouse button over cell and move mouse to another cell, it should select all cells in bound', function (done) {
				const editor = getJodit();

				editor.value = `<table>
					<tbody>
						<tr><td>1</td><td>2</td></tr>
						<tr><td>3</td><td>4</td></tr>
						<tr><td>5</td><td>6</td></tr>
					</tbody>
				</table>`;

				let td = editor.editor.querySelector('td');

				simulateEvent('mousedown', td);

				td = editor.editor.querySelectorAll('td')[3];

				simulateEvent(['mousemove', 'mouseup', 'click'], td);

				editor.async.requestIdleCallback(() => {
					expect(
						editor.getInstance('Table', editor.o).selected.size
					).equals(4);
					done();
				});
			});

			describe('Set custom selected border color', () => {
				it('Should add css rule in document for selected css', async () => {
					const editor = getJodit({
						table: {
							selectionCellStyle:
								'border: 1px double red !important;'
						}
					});

					editor.value =
						'<table>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>' +
						'<tr><td>5</td><td>6</td></tr>' +
						'</table>';

					let td = editor.editor.querySelector('td');

					simulateEvent('mousedown', td);

					td = editor.editor.querySelectorAll('td')[3];

					simulateEvent(['mousemove', 'mouseup', 'click'], td);
					// The style is written once the selecting is done
					await delay(0);

					expect(
						Jodit.modules.Helpers.normalizeColor(
							editor.ew.getComputedStyle(td).borderBottomColor
						)
					).equals('#FF0000');
				});

				it('Should write the style once for the cells selected in one go (#1652)', async () => {
					const editor = getJodit({
						table: {
							selectionCellStyle:
								'border: 1px double red !important;'
						}
					});

					editor.value =
						'<table><tbody>' +
						'<tr><td>1</td><td>2</td><td>3</td></tr>' +
						'<tr><td>4</td><td>5</td><td>6</td></tr>' +
						'</tbody></table>';

					const table = editor.getInstance('Table', editor.o);
					const cells = editor.editor.querySelectorAll('td');

					table.addSelection(cells[0]);
					await delay(0);

					const style = Array.from(
						editor.od.querySelectorAll('style')
					).find(elm => elm.innerHTML.includes('double red'));

					expect(style).is.not.undefined;

					let writes = 0;
					const innerHTML = Object.getOwnPropertyDescriptor(
						Element.prototype,
						'innerHTML'
					);

					Object.defineProperty(style, 'innerHTML', {
						configurable: true,
						get() {
							return innerHTML.get.call(this);
						},
						set(value) {
							writes += 1;
							innerHTML.set.call(this, value);
						}
					});

					cells.forEach(td => table.addSelection(td));
					await delay(0);

					expect(writes).equals(1);
					expect(
						style.innerHTML.split('{')[0].split(',').length
					).equals(cells.length);
				});

				describe('For iframe mode', () => {
					it('Should add css rule in editor document for selected css', async () => {
						const editor = getJodit({
							iframe: true,
							table: {
								selectionCellStyle:
									'border: 1px double red !important;'
							}
						});

						editor.value =
							'<table>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'<tr><td>3</td><td>4</td></tr>' +
							'<tr><td>5</td><td>6</td></tr>' +
							'</table>';

						let td = editor.editor.querySelector('td');

						simulateEvent('mousedown', td);

						td = editor.editor.querySelectorAll('td')[3];

						simulateEvent(['mousemove', 'mouseup', 'click'], td);
						await delay(0);

						expect(
							Jodit.modules.Helpers.normalizeColor(
								editor.ew.getComputedStyle(td).borderBottomColor
							)
						).equals('#FF0000');
					});
				});
			});

			describe('When we press mouse button over cell in subtable and move mouse to another cell', () => {
				it('should select all cells in bound in that table', () => {
					const editor = getJodit();

					editor.value =
						'<table>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr>' +
						'<td>3</td>' +
						'<td class="test">' +
						'<table>' +
						'<tr><td>1</td><td>2</td></tr>' +
						'<tr><td>3</td><td>4</td></tr>' +
						'<tr><td>5</td><td>6</td></tr>' +
						'</table>' +
						'</td>' +
						'</tr>' +
						'<tr><td>5</td><td>6</td></tr>' +
						'</table>';

					let td = editor.editor
							.querySelector('.test')
							.querySelector('td'),
						pos = Jodit.modules.Helpers.position(td);
					simulateEvent('mousedown', 0, td, e => {
						Object.assign(e, {
							clientX: pos.left,
							clientY: pos.top
						});
					});

					td = editor.editor
						.querySelector('.test')
						.querySelectorAll('td')[3];
					pos = Jodit.modules.Helpers.position(td);

					simulateEvent(['mousemove', 'mouseup', 'click'], td);

					expect(
						editor.getInstance('Table', editor.o).selected.size
					).equals(4);
				});
			});

			it('When we press mouse button over cell and move mouse to another cell, it should select all cells in bound even if between be colspan and rowspan', () => {
				const editor = getJodit();

				editor.value =
					'<table style="width: 100%;">' +
					'<tbody>' +
					'<tr><td colspan="3">0,0<br>0,1<br>0,2<br></td><td>0,3</td></tr>' +
					'<tr><td rowspan="3">1,0<br>2,0<br>3,0<br></td><td>1,1</td><td>1,2</td><td>1,3</td></tr>' +
					'<tr><td>2,1</td><td>2,2</td><td>2,3</td></tr>' +
					'<tr><td>3,1</td><td>3,2</td><td>3,3</td></tr>' +
					'</tbody>' +
					'</table>';

				editor.editor.scrollIntoView();

				let td = editor.editor.querySelector('td');

				simulateEvent('mousedown', td);

				td = editor.editor.querySelectorAll('td')[7];
				simulateEvent(['mousemove', 'mouseup', 'click'], td);

				expect(
					editor.getInstance('Table', editor.o).selected.size
				).equals(8);
			});
		});
	});

	describe('Header row (#1713)', () => {
		const body =
			'<tr><td>1</td><td>2</td></tr><tr><td>3</td><td>4</td></tr>';
		const plain = '<table><tbody>' + body + '</tbody></table>';
		const withHeader =
			'<table>' +
			'<thead><tr><th scope="col">1</th><th scope="col">2</th></tr></thead>' +
			'<tbody><tr><td>3</td><td>4</td></tr></tbody>' +
			'</table>';

		const run = (value, command = 'tableheaderrow', cell = 0) => {
			const editor = getJodit({ history: { timeout: 0 } });
			editor.value = value;
			selectCells(editor, [cell]);
			editor.execCommand(command);
			return editor;
		};

		it('Should move the first row into a <thead>, its cells becoming <th scope="col">', () => {
			expect(run(plain).value).equals(withHeader);
		});

		it('Should keep the cells’ content, attributes and spans', () => {
			expect(
				sortAttributes(
					run(
						'<table><tbody>' +
							'<tr><td colspan="2" style="color: red;"><strong>Name</strong></td></tr>' +
							'<tr><td>1</td><td>2</td></tr>' +
							'</tbody></table>'
					).value
				)
			).equals(
				'<table>' +
					'<thead><tr><th colspan="2" scope="col" style="color:red"><strong>Name</strong></th></tr></thead>' +
					'<tbody><tr><td>1</td><td>2</td></tr></tbody>' +
					'</table>'
			);
		});

		it('Should put the <thead> after a caption and a column group', () => {
			expect(
				run(
					'<table><caption>Scores</caption><colgroup><col><col></colgroup>' +
						'<tbody>' +
						body +
						'</tbody></table>'
				).value
			).equals(
				'<table><caption>Scores</caption><colgroup><col><col></colgroup>' +
					'<thead><tr><th scope="col">1</th><th scope="col">2</th></tr></thead>' +
					'<tbody><tr><td>3</td><td>4</td></tr></tbody>' +
					'</table>'
			);
		});

		it('Should keep a <th> already in the first row, and its scope', () => {
			expect(
				sortAttributes(
					run(
						'<table><tbody>' +
							'<tr><th>1</th><th colspan="2" scope="colgroup">2</th></tr>' +
							'<tr><td>3</td><td>4</td><td>5</td></tr>' +
							'</tbody></table>'
					).value
				)
			).equals(
				'<table>' +
					'<thead><tr><th scope="col">1</th><th colspan="2" scope="colgroup">2</th></tr></thead>' +
					'<tbody><tr><td>3</td><td>4</td><td>5</td></tr></tbody>' +
					'</table>'
			);
		});

		it('Should turn the header rows back into body rows, at the start of the <tbody>', () => {
			expect(
				run(
					'<table>' +
						'<thead><tr><th scope="col">1</th><th scope="col">2</th></tr><tr><th>a</th><th>b</th></tr></thead>' +
						'<tbody><tr><td>3</td><td>4</td></tr></tbody>' +
						'</table>'
				).value
			).equals(
				'<table><tbody>' +
					'<tr><td>1</td><td>2</td></tr><tr><td>a</td><td>b</td></tr><tr><td>3</td><td>4</td></tr>' +
					'</tbody></table>'
			);
		});

		it('Should give a table with only a header row a <tbody>', () => {
			expect(
				run(
					'<table><thead><tr><th scope="col">1</th></tr></thead></table>'
				).value
			).equals('<table><tbody><tr><td>1</td></tr></tbody></table>');
		});

		it('Should do nothing while a cell in the first row spans into the next', () => {
			const value =
				'<table><tbody>' +
				'<tr><td rowspan="2">1</td><td>2</td></tr><tr><td>4</td></tr>' +
				'</tbody></table>';

			expect(run(value).value).equals(value);
		});

		it('Should be one step in the history', () => {
			const editor = run(plain);

			editor.execCommand('undo');
			expect(editor.value).equals(plain);

			editor.execCommand('redo');
			expect(editor.value).equals(withHeader);
		});

		it('Should keep the caret in its cell', () => {
			const editor = getJodit();
			editor.value =
				'<table><tbody>' +
				'<tr><td>Na|me</td><td>2</td></tr><tr><td>3</td><td>4</td></tr>' +
				'</tbody></table>';
			setCursorToChar(editor);
			selectCells(editor, [0]);

			editor.execCommand('tableheaderrow');
			replaceCursorToChar(editor);

			expect(editor.value).equals(
				'<table>' +
					'<thead><tr><th scope="col">Na|me</th><th scope="col">2</th></tr></thead>' +
					'<tbody><tr><td>3</td><td>4</td></tr></tbody>' +
					'</table>'
			);
		});

		it('Should keep the cells marked after a drag from a header cell into a body cell', () => {
			const editor = getJodit();
			editor.value = withHeader;

			const th = editor.editor.querySelector('th'),
				td = editor.editor.querySelector('td');

			const at = cell => e => {
				const pos = Jodit.modules.Helpers.position(cell, editor);
				Object.assign(e, {
					clientX: pos.left + pos.width / 2,
					clientY: pos.top + pos.height / 2
				});
			};

			simulateEvent('mousedown', th, at(th));
			simulateEvent(['mousemove', 'mouseup'], td, at(td));

			// A drag between two sections clicks the table, their common ancestor
			simulateEvent(
				'click',
				editor.editor.querySelector('table'),
				at(td)
			);

			expect(
				editor.getInstance('Table', editor.o).getAllSelectedCells()
			).deep.equals([th, td]);
		});

		describe('Rows added and deleted', () => {
			it('Should add a header row above a header row', () => {
				expect(run(withHeader, 'tableaddrowbefore').value).equals(
					'<table><thead>' +
						'<tr><th scope="col"><br></th><th scope="col"><br></th></tr>' +
						'<tr><th scope="col">1</th><th scope="col">2</th></tr>' +
						'</thead><tbody><tr><td>3</td><td>4</td></tr></tbody></table>'
				);
			});

			it('Should add a body row below the last header row, at the start of the <tbody>', () => {
				expect(run(withHeader, 'tableaddrowafter').value).equals(
					'<table>' +
						'<thead><tr><th scope="col">1</th><th scope="col">2</th></tr></thead>' +
						'<tbody><tr><td><br></td><td><br></td></tr><tr><td>3</td><td>4</td></tr></tbody>' +
						'</table>'
				);
			});

			it('Should give a table with only a header row a <tbody> for the row added below it', () => {
				expect(
					run(
						'<table><thead><tr><th scope="col">1</th></tr></thead></table>',
						'tableaddrowafter'
					).value
				).equals(
					'<table>' +
						'<thead><tr><th scope="col">1</th></tr></thead>' +
						'<tbody><tr><td><br></td></tr></tbody>' +
						'</table>'
				);
			});

			it('Should remove the <thead> with its last row', () => {
				expect(run(withHeader, 'tablebinrow').value).equals(
					'<table><tbody><tr><td>3</td><td>4</td></tr></tbody></table>'
				);
			});
		});
	});

	describe('Marking cells by dragging', () => {
		const value =
			'<table><tbody>' +
			'<tr><td>1</td><td>2</td></tr><tr><td>3</td><td>4</td></tr>' +
			'</tbody></table>';

		const at = (editor, cell) => e => {
			const pos = Jodit.modules.Helpers.position(cell, editor);
			Object.assign(e, {
				clientX: pos.left + pos.width / 2,
				clientY: pos.top + pos.height / 2
			});
		};

		// With a timeout, as the content once changed until a timer ran
		it('Should leave the content alone', () => {
			const editor = getJodit({ defaultTimeout: 100 });
			editor.value = value;

			const [first, second] = editor.editor.querySelectorAll('td');
			const html = editor.editor.innerHTML;

			simulateEvent('mousedown', first, at(editor, first));
			simulateEvent('mousemove', second, at(editor, second));

			expect(
				editor.getInstance('Table', editor.o).getAllSelectedCells()
			).deep.equals([first, second]);
			expect(editor.editor.innerHTML).equals(html);
		});

		it('Should hide the text selection in the cells once more than one is marked', async () => {
			const editor = getJodit();
			editor.value = value;

			const [first, second] = editor.editor.querySelectorAll('td');
			const shown = () =>
				getComputedStyle(first, '::selection').backgroundColor;

			simulateEvent('mousedown', first, at(editor, first));
			await Promise.resolve();
			expect(shown()).does.not.equal('rgba(0, 0, 0, 0)');

			simulateEvent('mousemove', second, at(editor, second));
			await Promise.resolve();
			expect(shown()).equals('rgba(0, 0, 0, 0)');
		});
	});
});
