import "./rolldown-runtime-BRpiWFbD.js";
// src/utils/widgetPropFilter.ts
var STANDARD_EXCLUDED_PROPS = [
	"style",
	"class",
	"dt",
	"pt",
	"ptOptions",
	"unstyled"
];
var INPUT_EXCLUDED_PROPS = [
	...STANDARD_EXCLUDED_PROPS,
	"inputClass",
	"inputStyle",
	"read_only"
];
var PANEL_EXCLUDED_PROPS = [
	...STANDARD_EXCLUDED_PROPS,
	"panelClass",
	"panelStyle",
	"overlayClass"
];
var BADGE_EXCLUDED_PROPS = [...STANDARD_EXCLUDED_PROPS, "badgeClass"];
/**
* Filters widget props by excluding specified properties
* @param props - The props object to filter
* @param excludeList - List of property names to exclude
* @returns Filtered props object
*/
function filterWidgetProps(props, excludeList) {
	if (!props) return {};
	const filtered = {};
	for (const [key, value] of Object.entries(props)) if (!excludeList.includes(key)) filtered[key] = value;
	return filtered;
}
export { filterWidgetProps as a, STANDARD_EXCLUDED_PROPS as i, INPUT_EXCLUDED_PROPS as n, PANEL_EXCLUDED_PROPS as r, BADGE_EXCLUDED_PROPS as t };
