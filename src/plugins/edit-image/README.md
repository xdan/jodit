---
title: Edit Image Plugin
description: Edits an image in place with @jodit/image-editor, from the image popup, and uploads the result through the uploader.
keywords: jodit, edit image, image editor, crop, rotate, filters, @jodit/image-editor, uploader
---

# Edit Image Plugin

Edits an image in place with [`@jodit/image-editor`](https://www.npmjs.com/package/@jodit/image-editor): crop, resize, rotate, flip, filters, finetune and text. The edited image is uploaded through `uploader`, as a pasted or dropped image is, and takes the old one's place.

It needs no file browser connector, unlike the image properties dialog's Edit button, which crops and resizes on the server.

## Installation

This plugin isn't in Jodit's main build, so load it after Jodit. The fat build (`jodit.fat.min.js`) has it already.

**ES modules:**

```html
<link rel="stylesheet" href="./node_modules/jodit/es2021/jodit.min.css" />
<link
	rel="stylesheet"
	href="./node_modules/jodit/es2021/plugins/edit-image/edit-image.min.css"
/>
<script type="module">
	import { Jodit } from './node_modules/jodit/esm/index.js';
	import './node_modules/jodit/esm/plugins/edit-image/edit-image.js';

	Jodit.make('#editor', { uploader: { url: '/upload' } });
</script>
```

**Script tags:**

```html
<link rel="stylesheet" href="https://unpkg.com/jodit@4/es2021/jodit.min.css" />
<script src="https://unpkg.com/jodit@4/es2021/jodit.min.js"></script>

<link
	rel="stylesheet"
	href="https://unpkg.com/jodit@4/es2021/plugins/edit-image/edit-image.min.css"
/>
<script src="https://unpkg.com/jodit@4/es2021/plugins/edit-image/edit-image.min.js"></script>
```

## Features

- An Edit image button in the image popup, shown when there's somewhere to upload the result
- The editor opens in a Jodit dialog, with Undo, Redo, Cancel and Save in its footer
- `@jodit/image-editor` loads the first time an image is edited, so Jodit's own download doesn't grow
- Save uploads the result as a new file and puts it in the image's `src`, as one step in the history
- An image given a height keeps its proportions after a crop or a turn

## Editing an Image

Click an image and press Edit image in its popup (the crop icon). The image is read in the browser, and the editor opens with it in a dialog. The editor follows Jodit's `theme`: dark with `theme: 'dark'`, light otherwise.

Undo and Redo in the dialog's footer step through the edits. Cancel, or closing the dialog, leaves the image as it was.

Save:

- **Saves** in the image's own format for JPEG, PNG and WebP, and as PNG for anything else, as a canvas can't write it.
- **Uploads** the result through `uploader`, so `beforeUpload`, `customUploadFunction` and `insertImageAsBase64URI` apply. It's named after the image, with the extension of its format: `photo.jpg`. The original file isn't changed.
- **Replaces** the image's `src` with the uploaded file's URL. Its `srcset` and `sizes` go, as they're the old image's sizes. Its other attributes stay.
- **Keeps the proportions**: when a crop or a turn changes them, an image given a height (as an attribute or in its style) gets the height that goes with its width, rather than being stretched.

Undo then brings the old image back.

If the image can't be read, an alert says so and the editor doesn't open. An image on another site can only be read when that site allows it ([CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)).

## Showing the Button

The button shows when there's somewhere to upload the result: `uploader.url`, `uploader.customUploadFunction` or `uploader.insertImageAsBase64URI`. Leave it out of the popup with `disablePlugins: ['editImage']`.

## Loading the Editor

By default, the editor loads from jsDelivr, as an ES module, the first time an image is edited. `editImage.editorUrl` changes where it loads from.

With a bundler, `editImage.loadEditor` loads it from your own bundle:

```js
Jodit.make('#editor', {
	uploader: { url: '/upload' },
	editImage: {
		loadEditor: () => import('@jodit/image-editor')
	}
});
```

Jodit's ES5 build can't load an ES module itself, so there the button shows only with `loadEditor` set.

## Configuration

### `editImage.editorUrl`

**Type:** `string`

**Default:** `'https://cdn.jsdelivr.net/npm/@jodit/image-editor@0.2.5/dist/jodit-image-editor.es2021.min.js'`

Where `@jodit/image-editor` loads from, as an ES module.

### `editImage.loadEditor`

**Type:** `(() => Promise<ImageEditorModule>) | null`

**Default:** `null`

Loads `@jodit/image-editor` in place of `editorUrl`. It resolves with the module, or an object with its `ImageEditor` and `selectors`.

### `editImage.editorOptions`

**Type:** `object`

**Default:** `{}`

Passed to `new ImageEditor()`, such as `locales` and `locale`, `fonts` or `palette`. Its `state` is merged into the editor's, apart from `showToolbar`, as the dialog has the buttons.

```js
import { ImageEditor, selectors } from '@jodit/image-editor';
import de from '@jodit/image-editor/locales/de';

Jodit.make('#editor', {
	language: 'de',
	uploader: { url: '/upload' },
	editImage: {
		loadEditor: () => Promise.resolve({ ImageEditor, selectors }),
		editorOptions: { locales: [de], locale: 'de' }
	}
});
```

### `editImage.dialogWidth`, `editImage.dialogHeight`

**Type:** `number | string`

**Default:** `'85%'`

The dialog's size.

## Events

### `editImage`

Opens the editor for an image, as the button does.

```js
editor.e.fire('editImage', editor.editor.querySelector('img'));
```

### `canEditImage`

Returns `true` when the button shows.
