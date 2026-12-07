import "./rolldown-runtime-BRpiWFbD.js";
// src/utils/modalUtil.ts
function isElementHidden(style) {
	return style.display === "none" || style.display === "contents" || style.visibility === "hidden" || style.visibility === "collapse" || style.contentVisibility === "hidden";
}
function ancestorHidesDescendants(style) {
	return style.display === "none" || style.contentVisibility === "hidden";
}
function closedDetailsHidesElement(ancestor, element) {
	if (!(ancestor instanceof HTMLDetailsElement) || ancestor.open) return false;
	return Array.from(ancestor.children).find((child) => child instanceof HTMLElement && child.tagName === "SUMMARY")?.contains(element) !== true;
}
function isRendered(element) {
	if (element.closest("[hidden], [aria-hidden=\"true\"]") !== null) return false;
	if (typeof element.checkVisibility !== "function") {
		if (isElementHidden(getComputedStyle(element))) return false;
		for (let current = element.parentElement; current; current = current.parentElement) {
			if (closedDetailsHidesElement(current, element)) return false;
			if (ancestorHidesDescendants(getComputedStyle(current))) return false;
		}
		return true;
	}
	return element.checkVisibility({ visibilityProperty: true });
}
function hasOpenRekaDialog() {
	return Array.from(document.querySelectorAll("[role=\"dialog\"][data-state=\"open\"]")).some((dialog) => dialog.closest("[data-reka-popper-content-wrapper]") === null && isRendered(dialog));
}
function hasOpenNativeDialog() {
	return Array.from(document.querySelectorAll("dialog[open]")).some(isRendered);
}
function hasVisibleAriaModal() {
	return Array.from(document.querySelectorAll("[role=\"dialog\"][aria-modal=\"true\"]")).some(isRendered);
}
function hasVisibleLegacyModal() {
	return Array.from(document.querySelectorAll(".comfy-modal")).some(isRendered);
}
function isModalOpen(managedDialogCount) {
	return managedDialogCount > 0 || hasVisibleAriaModal() || hasOpenRekaDialog() || hasOpenNativeDialog() || hasVisibleLegacyModal();
}
export { isModalOpen as t };
