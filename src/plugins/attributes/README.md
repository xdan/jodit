---
title: Attributes Plugin
description: A dialog to add, change or remove any attribute of any element, opened from the context menu of the statusbar path or from the attributes button.
keywords: jodit, attributes, global attributes, id, class, title, lang, data attributes, xpath, statusbar
---

# Attributes Plugin

Adds a dialog for editing all the attributes of an element: `id`, `class`, `title`, `lang`, `dir`, `style`, `data-*`... It is meant for advanced users: values are written as they are typed, `style` included.

## Opening the Dialog

- Right click on a tag of the statusbar path (the [[xpath]] plugin) and choose **Attributes**. Any element around the cursor can be edited this way, not only the one under it.
- The `attributes` button opens it for the element of the cursor. It is not in the default toolbar:

```javascript
Jodit.make('#editor', {
	buttons: [...Jodit.defaultOptions.buttons, 'attributes']
});
```

- Or from code:

```javascript
editor.events.fire('openAttributesDialog', element);
```

## The Dialog

Each attribute is a row with its name and value, and a button to remove it. **Add attribute** adds an empty row. Apply, or Enter in a field, writes the rows on the element, in one step of the history, and the rows without a name are ignored.

Jodit's own attributes, such as `data-jodit-temp`, are not shown and are kept.

## Sanitizing

What is written goes through the [[clean-html]] plugin like any other change, so its options apply to the dialog too. By default it removes the `on*` event handlers (`cleanHTML.removeEventAttributes`) and neutralizes `javascript:` URLs (`cleanHTML.safeJavaScriptLink`). The dialog refuses the event handlers that clean-html would remove, with a message, instead of letting them vanish a moment after Apply. An event handler that is already on the element is left as it is.

To keep event handlers, turn the removal off, in the editor as a whole:

```javascript
Jodit.make('#editor', {
	cleanHTML: {
		removeEventAttributes: false,
		removeOnError: false
	}
});
```

## Adding Actions to the Statusbar Path

The context menu of the statusbar path fires `beforeXPathContextMenu` with its actions and the element, so that other plugins can add their own:

```javascript
editor.events.on('beforeXPathContextMenu', (actions, element) => {
	actions.push({
		icon: 'pencil',
		title: 'My action',
		exec: () => console.log(element)
	});
});
```
