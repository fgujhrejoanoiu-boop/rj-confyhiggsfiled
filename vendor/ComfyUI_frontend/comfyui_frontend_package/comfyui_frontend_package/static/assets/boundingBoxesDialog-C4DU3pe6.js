import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, Kt as unref, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, it as onBeforeUnmount, st as onMounted, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { n as BOUNDING_BOXES_HEADER_ACTIONS_ID, t as BoundingBoxesEditor_default } from "./BoundingBoxesEditor-Do8jUiCy.js";
import { p as widgetValue, s as widgetLive, t as setWidgetValue } from "./widgetEntity-DqL2Den1.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogClose_default } from "./DialogClose-DqYiTGne.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
// src/components/boundingBoxes/BoundingBoxesDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex min-h-0 flex-1 flex-col" };
// src/components/boundingBoxes/BoundingBoxesDialogContent.vue
var BoundingBoxesDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "BoundingBoxesDialogContent",
	props: {
		nodeId: {},
		widgetId: {},
		close: { type: Function }
	},
	setup(__props) {
		const live = widgetLive(__props.widgetId);
		const graph = live?.node.graph;
		const listeners = new AbortController();
		graph?.rootGraph.events.addEventListener("configuring", __props.close, { signal: listeners.signal });
		graph?.events.addEventListener("node:removed", ({ detail }) => {
			if (detail.node === live?.node) __props.close();
		}, { signal: listeners.signal });
		onMounted(() => {
			if (!live) __props.close();
		});
		onBeforeUnmount(() => listeners.abort());
		const modelValue = computed({
			get: () => {
				const value = widgetValue(__props.widgetId);
				return Array.isArray(value) ? value : [];
			},
			set: (boxes) => setWidgetValue(__props.widgetId, boxes)
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$1, [createVNode(BoundingBoxesEditor_default, {
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
				"node-id": __props.nodeId,
				"widget-id": __props.widgetId,
				fullscreen: ""
			}, null, 8, [
				"modelValue",
				"node-id",
				"widget-id"
			])]);
		};
	}
});
// src/components/boundingBoxes/BoundingBoxesDialogHeader.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex w-full items-center justify-between gap-2 border-b p-2" };
var _hoisted_2 = { class: "flex items-center gap-2" };
var _hoisted_3 = { class: "m-0 text-sm font-semibold" };
var _hoisted_4 = { class: "flex items-center gap-2" };
var _hoisted_5 = ["id"];
// src/components/boundingBoxes/BoundingBoxesDialogHeader.vue
var BoundingBoxesDialogHeader_default = /* @__PURE__ */ defineComponent({
	__name: "BoundingBoxesDialogHeader",
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [_cache[0] || (_cache[0] = createBaseVNode("i", { class: "icon-[lucide--square-dashed]" }, null, -1)), createBaseVNode("h3", _hoisted_3, toDisplayString(_ctx.$t("boundingBoxes.editorTitle")), 1)]), createBaseVNode("div", _hoisted_4, [createBaseVNode("div", {
				id: unref(BOUNDING_BOXES_HEADER_ACTIONS_ID),
				class: "flex items-center gap-2",
				role: "group"
			}, null, 8, _hoisted_5), createVNode(unref(DialogClose_default), { "aria-label": _ctx.$t("g.close") }, {
				default: withCtx(() => [createVNode(unref(Button_default), {
					variant: "outline",
					size: "md"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.close")) + " ", 1), _cache[1] || (_cache[1] = createBaseVNode("i", { class: "icon-[lucide--x]" }, null, -1))]),
					_: 1
				})]),
				_: 1
			}, 8, ["aria-label"])])]);
		};
	}
});
// src/components/boundingBoxes/boundingBoxesDialog.ts
var BOUNDING_BOXES_DIALOG_KEY = "global-bounding-boxes-editor";
var boundingBoxesDialogProps = {
	flush: true,
	size: "full",
	maximizable: false,
	maximized: true,
	closable: true,
	showCloseButton: false,
	dismissOnPointerDownOutside: false
};
function openBoundingBoxesDialog(nodeId, widgetId) {
	useDialogStore().showDialog({
		key: BOUNDING_BOXES_DIALOG_KEY,
		headerComponent: BoundingBoxesDialogHeader_default,
		component: BoundingBoxesDialogContent_default,
		props: {
			nodeId,
			widgetId,
			close: () => useDialogStore().closeDialog({ key: BOUNDING_BOXES_DIALOG_KEY })
		},
		dialogComponentProps: boundingBoxesDialogProps
	});
}
export { openBoundingBoxesDialog };
