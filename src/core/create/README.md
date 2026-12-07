---
title: Create DOM Module
description: The Jodit Create module builds DOM nodes using the right document for iframe or window modes and applies the createAttributes config to every element.
keywords: jodit create, createinside, dom creation, iframe, createattributes, fromhtml
---

# Create DOM

Every internal DOM node of both the editor interface and the editor content itself must be created through this module.
This is because the interface can be shown in an iframe, or another window.
And in this case, you need to create its elements using the document from this window.
In order not to worry about it yourself, this module was created.

For example, we initialize the editor in iframe mode:

```js
const jodit = Jodit.make('#editor', { iframe: true });
```

In this case, in plugins, to insert a value, you would have to write the following construction:

```js
const p = jodit.iframe.contentWindow.document.createElement('p');
jodit.s.insertNode(p);
```

In order not to think about it, the [[IJodit]] interface has a field [[Jodit.createInside]] and [[Jodit.create]].
Both fields are [[ICreate]] instances, but the first should be used for creating elements inside the editor.
And the second is for the editor interface.

The previous example, regardless of the operating mode, will be like this:

```js
const p = jodit.createInside.element('p');
jodit.s.insertNode(p);
```

This method of creating DOM elements has one more advantage, you can add the option [[Config.createAttributes]]
And then, for each created element, the attributes you specified will already be set:

```js
const jodit = Jodit.make('#editor', {
	createAttributes: {
		p: {
			style: 'color: red'
		},
		a: a => {
			a.title = 'Some title';
		}
	}
});

const p = jodit.createInside.element('p');
console.log(p.style.cssText); // color: red

const a = jodit.createInside.element('a');
console.log(a.title); // Some title
```

To create DOM elements from text, you should also use this module:

```js
const p = jodit.createInside.fromHTML('<p>text</p>');
jodit.s.insertNode(p);
```

## Parsing HTML before insertion

`editor.create.inertHTML(html)` returns the `body` of a new HTML document without a window. It preserves top-level text and sibling elements. Scripts in the input cannot run during parsing. The returned nodes still carry the input's attributes, including inline event handlers.

To apply the editor's configured cleanup before displaying markup in a preview:

```js
const preview = editor.create.div();
const body = editor.create.inertHTML('<p>First</p><p>Second</p>');
editor.e.fire('safeHTML', body);
editor.e.fire('cleanHTML', body);
Jodit.modules.Dom.moveContent(body, preview);
```

The `clean-html` plugin handles both events. If it is disabled, its filters do not run. After the move, the nodes belong to the preview's document. The temporary document can be garbage-collected when no references to it remain.

Use `editor.create.sandbox()` when you need an actual sandboxed iframe with its own window. It returns `[body, iframe]`. Remove the iframe after use with `Jodit.modules.Dom.safeRemove(iframe)`.
