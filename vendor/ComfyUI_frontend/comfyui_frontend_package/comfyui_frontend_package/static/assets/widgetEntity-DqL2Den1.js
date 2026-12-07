import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed, Vt as toRaw, Wt as toValue, X as inject, Y as hasInjectionContext, f as getActivePinia } from "./vendor-vue-core-xxWoVcO6.js";
import { Nr as useNodeDataStore, cn as buildPromotedSourceExecutionId, or as parseWidgetId, qn as useWidgetValueStore, sr as widgetId } from "./litegraph-CwPlehmj.js";
import { n as isValueControlMode, r as normalizeControlOption, t as CONTROL_OPTIONS } from "./controlWidget-v5Q_8jkS.js";
import { a as resolveDynamicInputSpec, i as useNodeDefStore } from "./nodeDefStore-Co79OQLa.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { t as useExecutionErrorStore } from "./executionErrorStore-Cin7GTL1.js";
import { Jt as useLinkStore, Kt as toOwningGraphId, Lt as createNodeExecutionId, Rt as createNodeLocatorId, qt as toRootGraphId, r as executionIdFromState } from "./graphTraversalUtil-DQ0GPUCP.js";
import { g as mapLiveWidgetsById } from "./litegraphUtil-DXmsMHBb.js";
import { l as transformInputSpecV1ToV2 } from "./inputSpecInterpreter-DKSWh6vk.js";
// src/types/widgetTypes.ts
var HideLayoutFieldKey = Symbol();
function useHideLayoutField() {
	return inject(HideLayoutFieldKey, false);
}
var WidgetHeightKey = Symbol();
function useWidgetHeight() {
	return inject(WidgetHeightKey, "h-(--node-widget-height)");
}
var AdvancedWidgetRingKey = Symbol();
// src/renderer/extensions/vueNodes/widgets/widgetEntity.ts
function cachedPerPinia(useStore) {
	const stores = /* @__PURE__ */ new WeakMap();
	return () => {
		const pinia = getActivePinia();
		if (!pinia) return useStore();
		let store = stores.get(pinia);
		if (!store) {
			store = useStore();
			stores.set(pinia, store);
		}
		return store;
	};
}
var widgetStore = cachedPerPinia(useWidgetValueStore);
var nodeStore = cachedPerPinia(useNodeDataStore);
var linkStore = cachedPerPinia(useLinkStore);
var nodeDefStore = cachedPerPinia(useNodeDefStore);
var NO_OPTIONS = Object.freeze({});
var inputSlotIndexes = /* @__PURE__ */ new WeakMap();
function hostState(id) {
	const { graphId, nodeId } = parseWidgetId(id);
	return nodeStore().getNode(graphId, nodeId);
}
function inputSlotIndex(state) {
	const raw = toRaw(state);
	let index = inputSlotIndexes.get(raw);
	if (!index) {
		index = computed(() => {
			const byName = /* @__PURE__ */ new Map();
			for (const [slot, input] of state.inputs.entries()) {
				const name = input.widget?.name || (input.widgetId !== void 0 ? input.name : void 0);
				if (name !== void 0 && !byName.has(name)) byName.set(name, slot);
			}
			return byName;
		});
		inputSlotIndexes.set(raw, index);
	}
	return index.value;
}
function liveRootGraph(id) {
	const rootGraph = useApp().rootGraphOrUndefined;
	return rootGraph?.id === parseWidgetId(id).graphId ? rootGraph : void 0;
}
function findLiveWidget(node, id) {
	const { name } = parseWidgetId(id);
	return node.widgets?.find((candidate) => candidate.name === name && candidate.widgetId === id);
}
/** The live litegraph node and widget behind a widget id, for writes only. */
function widgetLive(id) {
	const rootGraph = liveRootGraph(id);
	const state = hostState(id);
	if (!rootGraph || !state) return void 0;
	const node = (state.graphId === rootGraph.id ? rootGraph : rootGraph.subgraphs.get(state.graphId))?.getNodeById(state.id);
	if (!node) return void 0;
	const widget = findLiveWidget(node, id) ?? mapLiveWidgetsById(node).get(id);
	return widget ? {
		node,
		widget
	} : void 0;
}
/** The widget's display name, falling back to the name in its id. */
function widgetName(id) {
	return widgetStore().getWidget(id)?.name ?? parseWidgetId(id).name;
}
function widgetLabel(id) {
	return widgetStore().getWidget(id)?.label;
}
function widgetType(id) {
	return widgetStore().getWidget(id)?.type;
}
/** The ring class for an advanced widget in a grid that rings them. */
function useWidgetBorderStyle(id) {
	const ringsAdvanced = hasInjectionContext() && inject(AdvancedWidgetRingKey, false);
	return computed(() => ringsAdvanced && widgetIsAdvanced(toValue(id)) ? "ring ring-primary" : void 0);
}
function widgetValue(id) {
	return widgetStore().getWidget(id)?.value;
}
function widgetInputLink(id) {
	const state = hostState(id);
	if (!state) return void 0;
	const slot = inputSlotIndex(state).get(widgetName(id));
	if (slot === void 0) return void 0;
	const { graphId } = parseWidgetId(id);
	return linkStore().getInputSlotLink({
		rootGraphId: toRootGraphId(graphId),
		owningGraphId: toOwningGraphId(state.graphId)
	}, state.id, slot);
}
/** The upstream node and output feeding the widget's input, if linked. */
function widgetLinkedUpstream(id) {
	const link = widgetInputLink(id);
	if (!link) return void 0;
	const origin = nodeStore().getNode(parseWidgetId(id).graphId, link.originNodeId);
	return {
		nodeId: link.originNodeId,
		outputName: origin?.outputs[link.originSlot]?.name
	};
}
/** The widget's options, disabled while its input is linked. */
function widgetOptions(id) {
	const state = widgetStore().getWidget(id);
	if (!state) return NO_OPTIONS;
	const options = { ...state.options };
	if (state.disabled || widgetInputLink(id)) options.disabled = true;
	return options;
}
function widgetIsAdvanced(id) {
	const store = widgetStore();
	const visibility = store.getWidgetVisibility(id);
	return visibility ? visibility.surfaces.vueNode === "advanced" : store.getWidget(id)?.options.advanced ?? false;
}
function widgetPromotion(id) {
	return widgetStore().getWidgetRenderState(id)?.promotion;
}
/** The interior widget a promoted widget's errors are reported against. */
function widgetErrorTarget(id, render = widgetStore().getWidgetRenderState(id)) {
	const promotion = render?.promotion;
	const hostExecutionId = promotion && widgetNodeExecutionId(id);
	const executionId = hostExecutionId && buildPromotedSourceExecutionId(hostExecutionId, promotion.nodePath);
	return executionId ? {
		executionId,
		widgetName: parseWidgetId(promotion.sourceWidgetId).name
	} : void 0;
}
/** The control-after-generate widget attached to the widget, if any. */
function widgetControl(id) {
	const store = widgetStore();
	const sourceWidgetId = widgetPromotion(id)?.sourceWidgetId;
	const controlId = store.getWidgetRenderState(id)?.control ?? (sourceWidgetId && store.getWidgetRenderState(sourceWidgetId)?.control);
	const control = controlId && store.getWidget(controlId);
	if (!controlId || !control) return void 0;
	const values = control.options.values;
	return {
		value: normalizeControlOption(control.value),
		modes: Array.isArray(values) ? values.filter(isValueControlMode) : [...CONTROL_OPTIONS],
		update: (value) => store.setValue(controlId, normalizeControlOption(value))
	};
}
function ownNodeLocatorId(id) {
	const { graphId, nodeId } = parseWidgetId(id);
	if (String(nodeId).includes(":")) return void 0;
	const owningGraphId = hostState(id)?.graphId;
	return createNodeLocatorId(owningGraphId && owningGraphId !== graphId ? owningGraphId : null, nodeId);
}
/** The node the widget edits, through any subgraph promotion. */
function widgetNodeLocatorId(id) {
	const sourceWidgetId = widgetPromotion(id)?.sourceWidgetId;
	return sourceWidgetId && ownNodeLocatorId(sourceWidgetId) || ownNodeLocatorId(id);
}
function nodeDefInputSpec(id, type) {
	const nodeDef = type ? nodeDefStore().nodeDefsByName[type] : void 0;
	if (!nodeDef) return void 0;
	const { graphId, nodeId, name } = parseWidgetId(id);
	if (Object.hasOwn(nodeDef.inputs, name)) return nodeDef.inputs[name];
	const store = widgetStore();
	const resolved = resolveDynamicInputSpec(nodeDef.input, name, (sibling) => store.getWidget(widgetId(graphId, nodeId, sibling))?.value);
	return resolved && transformInputSpecV1ToV2(resolved.spec, {
		name,
		isOptional: resolved.isOptional
	});
}
/** The input spec the widget was created from. */
function widgetSpec(id, render = widgetStore().getWidgetRenderState(id), hostType = hostState(id)?.type) {
	if (render?.spec) return render.spec;
	if (render?.promotion) return widgetSpec(render.promotion.sourceWidgetId);
	return nodeDefInputSpec(id, hostType);
}
function widgetNodeExecutionId(id) {
	const rootGraph = liveRootGraph(id);
	const state = hostState(id);
	if (!rootGraph || !state) return createNodeExecutionId([parseWidgetId(id).nodeId]);
	return executionIdFromState(rootGraph, state);
}
function normalizeWidgetValue(value) {
	if (value === void 0 || value === null) return value;
	if (typeof value === "string" || typeof value === "number" || typeof value === "boolean" || typeof value === "object") return value;
	console.warn(`Invalid widget value type: ${typeof value}`, value);
}
/** Writes a value from the UI: store, live widget callback, and stale errors. */
function setWidgetValue(id, value) {
	const store = widgetStore();
	if (!store.getWidget(id)) return;
	store.setValue(id, value);
	const live = widgetLive(id);
	if (live) {
		const normalized = normalizeWidgetValue(value);
		live.widget.value = normalized;
		live.widget.callback?.(normalized, useApp().canvas, live.node);
		live.node.widgets?.forEach((w) => w.triggerDraw?.());
	}
	const { min, max } = widgetOptions(id);
	const executionErrorStore = useExecutionErrorStore();
	const errorTarget = widgetErrorTarget(id);
	if (errorTarget) executionErrorStore.clearWidgetRelatedErrors(errorTarget.executionId, errorTarget.widgetName, errorTarget.widgetName, value, {
		min,
		max
	});
	const nodeExecId = widgetNodeExecutionId(id);
	const name = widgetName(id);
	if (nodeExecId) executionErrorStore.clearWidgetRelatedErrors(nodeExecId, name, name, value, {
		min,
		max
	});
}
export { useHideLayoutField as _, widgetLabel as a, widgetName as c, widgetSpec as d, widgetType as f, WidgetHeightKey as g, HideLayoutFieldKey as h, widgetErrorTarget as i, widgetNodeLocatorId as l, AdvancedWidgetRingKey as m, useWidgetBorderStyle as n, widgetLinkedUpstream as o, widgetValue as p, widgetControl as r, widgetLive as s, setWidgetValue as t, widgetOptions as u, useWidgetHeight as v };
