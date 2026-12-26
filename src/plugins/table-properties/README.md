---
title: Table Properties Plugin
description: A dialog, opened from the cell popup, for the size, alignment, borders and background of a table.
keywords: jodit, table properties, table border, table width, table alignment, background color
---

# Table Properties Plugin

Adds a button to the cell popup (`cells` in the `popup` option). It opens a dialog with the table's width, height, alignment and background, and the border's style, width and color.

## Installation

The plugin isn't in the default build. It's in the `fat` build, or can be added on its own:

```javascript
import 'jodit/build/plugins/table-properties/table-properties.js';
import 'jodit/build/plugins/table-properties/table-properties.css';
```

Or, with the ESM build:

```javascript
import 'jodit/esm/plugins/table-properties/table-properties.js';
```

## How the Fields Work

The dialog opens with the current values, from inline styles or from the attributes older HTML has for them (`width`, `height`, `align` and `bgcolor`). A border field is empty when the cells differ.

Only the fields that are changed are written, as inline styles, in one history step. Emptying a field, or choosing the blank line in a list, removes its style. A number without a unit is in pixels.

### Borders

The border is given to the table and to all its cells, but not to a table inside one of them. When the cells have no border of their own, the dialog shows the table's.

A border that shows keeps its width until the "Width" field is changed, and the widths of an old `border` attribute are kept as styles. Without a style or width of its own, a new border is solid and 1px. Emptying "Width" leaves the width to the page, or to the browser, which makes it 3px.

### Alignment

"Display" is for a table at the left or right. "Block" keeps the text above and below the table, and writes side margins, as "Center" does. "Inline" writes a `float`, so the text that follows goes beside the table.

With a `table` entry in `alignClasses`, the dialog reads and writes classes instead. `left` and `right` are for "Inline", and `blockLeft` and `blockRight` for "Block". An alignment that isn't listed gets inline styles.

```javascript
Jodit.make('#editor', {
	alignClasses: {
		table: {
			left: 'table-float-left',
			right: 'table-float-right',
			blockLeft: 'table-left',
			blockRight: 'table-right',
			center: 'table-center'
		}
	}
});
```

## Button

The button is the `tableProperties` control, so a custom cell popup can list it by name:

```javascript
Jodit.make('#editor', {
	popup: {
		cells: Jodit.atom(['brushCell', 'align', 'tableProperties'])
	}
});
```

## Events

The dialog can be opened without the button. It doesn't open while the editor is read-only.

```javascript
editor.e.fire('openTableProperties', table);
```
