import "./rolldown-runtime-BRpiWFbD.js";
import { Lt as ref, Nt as markRaw, P as computed, Vt as toRaw, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useChainCallback } from "./useChainCallback-C6Dt8atY.js";
import { $t as wasWidgetRefused, Gt as LGraphNode, nn as LegacyWidget, t as LiteGraph } from "./litegraph-CwPlehmj.js";
import { p as generateUUID } from "./formatUtil-CVVfOH6u.js";
// src/stores/domWidgetStore.ts
/**
* Stores all DOM widgets that are used in the canvas.
*/
var useDomWidgetStore = defineStore("domWidget", () => {
	const widgetStates = ref(/* @__PURE__ */ new Map());
	const activeWidgetStates = computed(() => [...widgetStates.value.values()].filter((state) => state.active));
	const inactiveWidgetStates = computed(() => [...widgetStates.value.values()].filter((state) => !state.active));
	function registerWidget(widget) {
		widgetStates.value.set(widget.id, {
			widget: markRaw(widget),
			visible: true,
			readonly: false,
			zIndex: 0,
			pos: [0, 0],
			size: [0, 0],
			active: true
		});
	}
	function unregisterWidget(widgetId) {
		widgetStates.value.delete(widgetId);
	}
	function activateWidget(widgetId) {
		const state = widgetStates.value.get(widgetId);
		if (state) state.active = true;
	}
	function deactivateWidget(widgetId) {
		const state = widgetStates.value.get(widgetId);
		if (state) state.active = false;
	}
	function setWidget(widget) {
		const state = widgetStates.value.get(widget.id);
		if (!state) return;
		state.active = true;
		state.widget = widget;
	}
	function clear() {
		widgetStates.value.clear();
	}
	return {
		widgetStates,
		activeWidgetStates,
		inactiveWidgetStates,
		registerWidget,
		unregisterWidget,
		activateWidget,
		deactivateWidget,
		setWidget,
		clear
	};
});
// src/scripts/domWidget.ts
function readDomWidgetValue(options) {
	const { getValue } = options;
	return (typeof getValue === "function" ? getValue.call(options) : null) ?? "";
}
function writeDomWidgetValue(options, value) {
	const { setValue } = options;
	if (typeof setValue === "function") setValue.call(options, value);
}
var isDOMWidget = (widget) => "element" in widget && !!widget.element;
var isComponentWidget = (widget) => "component" in widget && !!widget.component;
var BaseDOMWidgetImpl = class BaseDOMWidgetImpl extends LegacyWidget {
	static DEFAULT_MARGIN = 10;
	id;
	constructor(obj) {
		const { node, name, type, options } = obj;
		super({
			y: 0,
			name,
			type,
			options
		}, node);
		this.id = generateUUID();
	}
	get value() {
		return readDomWidgetValue(this.options);
	}
	set value(v) {
		writeDomWidgetValue(this.options, v);
		this.callback?.(this.value);
	}
	get margin() {
		return this.options.margin ?? BaseDOMWidgetImpl.DEFAULT_MARGIN;
	}
	isVisible() {
		return !this.hidden && !this.computedDisabled && this.node.isWidgetVisible(this);
	}
	draw(ctx, _node, widget_width, y, widget_height, lowQuality) {
		const isVisible = this.isVisible();
		if (this.options.hideOnZoom && lowQuality && isVisible) {
			const originalFillStyle = ctx.fillStyle;
			ctx.beginPath();
			ctx.fillStyle = LiteGraph.WIDGET_BGCOLOR;
			ctx.rect(this.margin, y + this.margin, widget_width - this.margin * 2, (this.computedHeight ?? widget_height) - 2 * this.margin);
			ctx.fill();
			ctx.fillStyle = originalFillStyle;
		} else if (!isVisible) {
			this.options.onDraw?.(this);
			return;
		}
		this.options.onDraw?.(this);
	}
	onRemove() {
		useDomWidgetStore().unregisterWidget(this.id);
	}
};
var DOMWidgetImpl = class extends BaseDOMWidgetImpl {
	element;
	constructor(obj) {
		super(obj);
		this.element = obj.element;
	}
	/** Extract DOM widget size info */
	computeLayoutSize() {
		if (this.type === "hidden") return {
			minHeight: 0,
			maxHeight: 0,
			minWidth: 0
		};
		const styles = getComputedStyle(this.element);
		let minHeight = this.options.getMinHeight?.() ?? parseInt(styles.getPropertyValue("--comfy-widget-min-height"));
		const maxHeight = this.options.getMaxHeight?.() ?? parseInt(styles.getPropertyValue("--comfy-widget-max-height"));
		const prefHeight = this.options.getHeight?.() ?? styles.getPropertyValue("--comfy-widget-height");
		if (!(typeof prefHeight === "string" && prefHeight.endsWith("%")) && isNaN(minHeight)) minHeight = typeof prefHeight === "number" ? prefHeight : parseInt(prefHeight);
		return {
			minHeight: isNaN(minHeight) ? 50 : minHeight,
			maxHeight: isNaN(maxHeight) ? void 0 : maxHeight,
			minWidth: 0
		};
	}
};
var ComponentWidgetImpl = class extends BaseDOMWidgetImpl {
	component;
	inputSpec;
	props;
	constructor(obj) {
		super({
			type: "custom",
			...obj
		});
		this.component = obj.component;
		this.inputSpec = obj.inputSpec;
		this.props = obj.props;
	}
	computeLayoutSize() {
		return {
			minHeight: this.options.getMinHeight?.() ?? 50,
			maxHeight: this.options.getMaxHeight?.(),
			minWidth: 0
		};
	}
	serializeValue() {
		return toRaw(this.value);
	}
};
var addWidget = (node, widget) => {
	node.addCustomWidget(widget);
	if (wasWidgetRefused(node, widget)) return;
	if (node.graph) useDomWidgetStore().registerWidget(widget);
	node.onAdded = useChainCallback(node.onAdded, () => {
		if (wasWidgetRefused(node, widget)) return;
		useDomWidgetStore().registerWidget(widget);
	});
	node.onRemoved = useChainCallback(node.onRemoved, () => {
		if (node.widgets?.includes(widget) || useDomWidgetStore().widgetStates.has(widget.id)) widget.onRemove?.();
	});
	node.onResize = useChainCallback(node.onResize, () => {
		widget.options.beforeResize?.call(widget, node);
		widget.options.afterResize?.call(widget, node);
	});
};
LGraphNode.prototype.addDOMWidget = function(name, type, element, options = {}) {
	const widget = new DOMWidgetImpl({
		node: this,
		name,
		type,
		element,
		options: {
			hideOnZoom: true,
			...options
		}
	});
	addWidget(this, widget);
	Object.defineProperty(widget, "value", {
		get() {
			return readDomWidgetValue(this.options);
		},
		set(v) {
			writeDomWidgetValue(this.options, v);
			this.callback?.(this.value);
		}
	});
	return widget;
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.domWidget = window.comfyAPI.domWidget || {};
window.comfyAPI.domWidget.isDOMWidget = isDOMWidget;
window.comfyAPI.domWidget.isComponentWidget = isComponentWidget;
window.comfyAPI.domWidget.DOMWidgetImpl = DOMWidgetImpl;
window.comfyAPI.domWidget.ComponentWidgetImpl = ComponentWidgetImpl;
window.comfyAPI.domWidget.addWidget = addWidget;
export { isDOMWidget as a, isComponentWidget as i, DOMWidgetImpl as n, useDomWidgetStore as o, addWidget as r, ComponentWidgetImpl as t };
