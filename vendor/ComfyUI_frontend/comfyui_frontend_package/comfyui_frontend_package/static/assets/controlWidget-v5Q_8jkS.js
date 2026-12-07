import "./rolldown-runtime-BRpiWFbD.js";
// src/core/graph/widgets/controlWidget.ts
var CONTROL_OPTIONS = [
	"fixed",
	"increment",
	"decrement",
	"randomize"
];
function isControlOption(value) {
	return CONTROL_OPTIONS.some((option) => option === value);
}
function isValueControlMode(value) {
	return isControlOption(value) || value === "increment-wrap";
}
function normalizeControlOption(val) {
	if (isValueControlMode(val)) return val;
	return "randomize";
}
export { isValueControlMode as n, normalizeControlOption as r, CONTROL_OPTIONS as t };
