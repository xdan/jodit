/*!
 * Jodit Editor (https://xdsoft.net/jodit/)
 * Released under MIT see LICENSE.txt in the project root for license information.
 * Copyright (c) 2013-2026 Valerii Chupurnov. All rights reserved. https://xdsoft.net
 */

import * as fs from 'fs';
import { createRequire } from 'module';
import * as path from 'path';
import { replaceInFileSync } from 'replace-in-file';

const cwd = path.resolve(process.argv[2]);
if (!fs.existsSync(cwd) || !fs.statSync(cwd).isDirectory()) {
	throw new Error('Invalid directory');
}

const requirePackage = createRequire(path.join(cwd, 'package.json'));
const packageJson = requirePackage('./package.json');
const dependencies = { ...packageJson.dependencies };
if (packageJson.name !== 'jodit') {
	dependencies.jodit = '^' + requirePackage('jodit/package.json').version;
}

fs.writeFileSync(
	path.join(cwd, 'build/package.json'),
	JSON.stringify(
		{
			...packageJson,
			main: 'esm/index.js',
			module: 'esm/index.js',
			types: 'types/index.d.ts',
			scripts: {},
			dependencies,
			devDependencies: {}
		},
		null,
		'\t'
	)
);

const copyRecursiveSync = (src: string, dest: string): void => {
	const exists = fs.existsSync(src);
	if (!exists) {
		console.warn(`Path ${src} does not exist'`);
		return;
	}

	const stats = exists && fs.statSync(src);
	const isDirectory = exists && stats && stats.isDirectory();

	if (isDirectory) {
		if (!fs.existsSync(dest)) {
			fs.mkdirSync(dest);
		}
		fs.readdirSync(src).forEach((childItemName): void => {
			copyRecursiveSync(
				path.join(src, childItemName),
				path.join(dest, childItemName)
			);
		});
	} else {
		fs.copyFileSync(src, dest);
	}
};

[
	'README.md',
	'CHANGELOG.md',
	'LICENSE.txt',
	'SECURITY.md',
	'examples',
	'config.js',
	'.nvmrc',
	'.npmrc'
].forEach(file => {
	copyRecursiveSync(
		path.resolve(cwd, `./${file}`),
		path.resolve(cwd, `./build/${file}`)
	);
});

replaceInFileSync({
	files: path.resolve(cwd, './build/examples/**/*.html'),
	from: /\.\.\/build\//g,
	to: './'
});
