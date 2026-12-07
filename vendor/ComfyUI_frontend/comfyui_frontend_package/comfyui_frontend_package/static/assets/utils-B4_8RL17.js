import "./rolldown-runtime-BRpiWFbD.js";
// src/scripts/ui/utils.ts
function $el(tag, propsOrChildren, children) {
	const split = tag.split(".");
	const element = document.createElement(split.shift());
	if (split.length > 0) element.classList.add(...split);
	if (propsOrChildren) {
		if (typeof propsOrChildren === "string") propsOrChildren = { textContent: propsOrChildren };
		else if (propsOrChildren instanceof Element) propsOrChildren = [propsOrChildren];
		if (Array.isArray(propsOrChildren)) element.append(...propsOrChildren);
		else {
			const { parent, $: cb, dataset, style, ...rest } = propsOrChildren;
			if (rest.for) element.setAttribute("for", rest.for);
			if (style) Object.assign(element.style, style);
			if (dataset) Object.assign(element.dataset, dataset);
			Object.assign(element, rest);
			if (children) element.append(...Array.isArray(children) ? children : [children]);
			if (parent) parent.append(element);
			if (cb) cb(element);
		}
	}
	return element;
}
function applyClasses(element, classList, ...requiredClasses) {
	let str;
	if (typeof classList === "string") str = classList;
	else if (classList instanceof Array) str = classList.join(" ");
	else str = Object.entries(classList).reduce((p, c) => {
		if (c[1]) p += (p.length ? " " : "") + c[0];
		return p;
	}, "");
	element.className = str;
	element.classList.add(...requiredClasses);
}
function toggleElement(element, { onHide, onShow } = {}) {
	let placeholder;
	return (value) => {
		if (value) {
			if (placeholder) {
				placeholder.replaceWith(element);
				placeholder = void 0;
			}
			onShow?.(element, value);
		} else {
			placeholder ??= document.createComment("");
			element.replaceWith(placeholder);
			onHide?.(element);
		}
	};
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.utils = window.comfyAPI.utils || {};
window.comfyAPI.utils.$el = $el;
window.comfyAPI.utils.applyClasses = applyClasses;
window.comfyAPI.utils.toggleElement = toggleElement;
export { applyClasses as n, toggleElement as r, $el as t };
