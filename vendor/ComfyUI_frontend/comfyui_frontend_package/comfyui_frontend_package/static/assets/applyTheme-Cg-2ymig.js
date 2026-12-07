import "./rolldown-runtime-BRpiWFbD.js";
import { Cr as comfyBaseSchema, Er as themeSchema, n as LGraphCanvas, t as LiteGraph, vr as usesThemeAliases } from "./litegraph-CwPlehmj.js";
// src/platform/theme/applyTheme.ts
var THEME_ALIASED_LEGACY_KEYS = /* @__PURE__ */ new Set([
	"fg-color",
	"bg-color",
	"comfy-menu-bg",
	"comfy-menu-secondary-bg",
	"descrip-text",
	"drag-text",
	"error-text",
	"tr-even-bg-color",
	"tr-odd-bg-color",
	"content-bg",
	"content-fg",
	"content-hover-bg",
	"content-hover-fg"
]);
function applyCssTokens(theme, style) {
	for (const key of themeSchema.keyof().options) {
		const value = theme.cssTokens[key];
		if (value) style.setProperty(`--${key}`, value);
		else style.removeProperty(`--${key}`);
	}
	style.setProperty("--node-widget-gap", `${theme.preset.colors.litegraph_base.NODE_WIDGET_GAP}px`);
	style.colorScheme = theme.colorScheme;
}
function applyLegacyCssVars(theme, target) {
	for (const key of comfyBaseSchema.keyof().options) {
		if (key === "bg-img") continue;
		const value = theme.legacyCss[key];
		if (value === void 0 || usesThemeAliases(theme.id) && THEME_ALIASED_LEGACY_KEYS.has(key)) target.style.removeProperty(`--${key}`);
		else target.style.setProperty(`--${key}`, value);
	}
}
function applyLiteGraphGlobals(theme) {
	const { NODE_LIGHTNESS, LINK_STYLE, ...values } = theme.preset.colors.litegraph_base;
	if (typeof values.NODE_DEFAULT_SHAPE === "string") console.warn(`litegraph_base.NODE_DEFAULT_SHAPE only accepts [${[
		LiteGraph.BOX_SHAPE,
		LiteGraph.ROUND_SHAPE,
		LiteGraph.CARD_SHAPE
	].join(", ")}] but got ${values.NODE_DEFAULT_SHAPE}`);
	Object.assign(LiteGraph, {
		...values,
		nodeLightness: NODE_LIGHTNESS,
		linkStyle: LINK_STYLE,
		NODE_DEFAULT_SHAPE: typeof values.NODE_DEFAULT_SHAPE === "string" ? LiteGraph.ROUND_SHAPE : values.NODE_DEFAULT_SHAPE
	});
}
function applyCanvasColors(theme, canvas, wallpaper) {
	canvas.node_title_color = theme.canvas.nodeTitleColor;
	canvas.default_link_color = theme.canvas.linkColor;
	canvas.background_image = wallpaper ? "" : theme.canvas.backgroundImage;
	canvas.clear_background_color = wallpaper ? "transparent" : theme.canvas.clearBackgroundColor;
	canvas._pattern = void 0;
}
function applyDataTypeColors(theme, target) {
	const colors = theme.dataTypeColors;
	const types = Array.from(target.dataTypes ?? Object.keys(colors));
	for (const type of types) {
		const value = colors[type];
		if (value) target.style.setProperty(`--color-datatype-${type}`, value);
		else target.style.removeProperty(`--color-datatype-${type}`);
	}
	if (target.canvas) {
		const reset = Object.fromEntries(types.map((type) => [type, ""]));
		Object.assign(target.canvas.default_connection_color_byType, reset, colors);
		Object.assign(LGraphCanvas.link_type_colors, reset, colors);
	}
}
function applyTheme(theme, target) {
	const wallpaper = target.backgroundImage || (theme.canvas.backgroundMode === "cover" ? theme.canvas.backgroundImage : "");
	if (wallpaper) target.style.setProperty("--bg-img", `url('${wallpaper}')`);
	else target.style.removeProperty("--bg-img");
	if (target.canvas) {
		applyLiteGraphGlobals(theme);
		applyCanvasColors(theme, target.canvas, wallpaper);
	}
	applyCssTokens(theme, target.style);
	applyDataTypeColors(theme, target);
	applyLegacyCssVars(theme, target);
	target.canvas?.setDirty(true, true);
}
export { applyTheme as t };
