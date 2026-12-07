const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./LayerEditorContent-BfBkXKZD.js","./rolldown-runtime-BRpiWFbD.js","./vendor-vue-core-xxWoVcO6.js","./vendor-reka-ui-CdjMsLQH.js","./vendor-i18n-n2l7ieho.js","./Button-CoT2AfEN.js","./src-BVoFnOlM.js","./PopoverContent-VZGp3LJg.js","./menuStyles-CY1HWrHK.js","./ToggleGroupItem-DKFCUf2m.js","./compositorSession-Ce12nOhA.js","./preload-helper-DoZtAiAe.js","./api-DTnuz4nY.js","./requestTimeout-GIQqyddr.js","./vendor-zod-D92eNrQO.js","./vendor-axios-P5YX29hy.js","./get-BuKyhOX3.js","./toString-C_t_qRR4.js","./vendor-sentry-CWdnZE7U.js","./src-lQcnQeYD.js","./reportError-CUQVjaiG.js","./errorUtil-BGbSgWl-.js","./workflowSchema-B6huQDkk.js","./toastStore-CzWiSO09.js","./i18n-OvyeX6hR.js","./formatUtil-CVVfOH6u.js","./commands-BXYA0RaQ.js","./main-CA5XIWnE.js","./nodeDefs-CYW1KujQ.js","./settings-C2cS1pKl.js","./devFeatureFlagOverride-BdUcDOk3.js","./safeStorage-BBAnGJwN.js","./vendor-firebase-fr9S0oI4.js","./firebase-CFq09Dz3.js","./remoteConfigStore-ClYoBq9k.js","./useSafeStorage-CuwDwrON.js","./clamp-D6K3QEp8.js","./appInstance-r1LPhlrK.js","./assert-DvgcKY-c.js","./downloadUtil-BdXvGyyC.js","./useCompositorLayers-isfr_Z2e.js","./graphTraversalUtil-DQ0GPUCP.js","./vendor-yjs-Bh2hYDwU.js","./widgetValue-DWQ2smZK.js","./nodeWidgetValues-CW-sGpup.js","./litegraph-CwPlehmj.js","./vendor-markdown-Dlj6kCMz.js","./omit-LTwel6GD.js","./colorUtil-D-D-whVk.js","./isEqual-7EiYd8jm.js","./noop-CWUDMooX.js","./cloneDeep-CMKFoWak.js","./globalThis-DFbHzJPE.js","./isPlainObject-CdSPyrbw.js","./isEqualsSameValueZero-DLLDQsYR.js","./isObject-D5BYTiTQ.js","./Input-D7kAYU0d.js","./ColorPicker-BK0LJjwx.js","./SelectTrigger-EQ33Ls0B.js","./SelectValue-CNQ4ZnG7.js","./debounce-DL1bmSwE.js","./workflowStore-m2IvrHtU.js","./treeUtil-CvZUKZzY.js","./dialogService-BYfPDCyq.js","./isArguments-C5y-5OMs.js","./isArrayLike-CYjZQ44x.js","./settingStore-BaLbTeox.js","./delay-B4tJnmgk.js","./dialogStore-Ddforclw.js","./DialogTitle-B0XWzFI2.js","./useCopyToClipboard-ti-NZhzH.js","./currentUserAccess-C16fB32U.js","./systemStatsStore-BNWzVqbh.js","./useFeatureFlags-C-Rah0yy.js","./desktopHostSession-CnllDGOS.js","./iteratee-mbu4VF3U.js","./storageIO-BoX-YI3j.js","./nodeOutputStore-CAuJ228u.js","./resultItemUrl-vskUnnaC.js","./hdrFormatUtil-CpyXDJMB.js","./cloudPreviewUtil-aUD6Vduw.js","./utils-CHdDX1sS.js","./utils-B4_8RL17.js","./createAnnotatedPath-D5CVF9Gx.js","./litegraphUtil-DXmsMHBb.js","./inputSpecInterpreter-DKSWh6vk.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, Kt as unref, R as createElementBlock, U as createVNode, W as defineAsyncComponent, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogClose_default } from "./DialogClose-DqYiTGne.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
// src/renderer/extensions/layerEditor/components/dialog/TopBarHeader.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex w-full items-center justify-between gap-2 border-b p-2" };
var _hoisted_2 = { class: "flex items-center gap-2" };
var _hoisted_3 = { class: "m-0 text-sm font-semibold" };
var _hoisted_4 = { class: "flex items-center gap-2" };
// src/renderer/extensions/layerEditor/components/dialog/TopBarHeader.vue
var TopBarHeader_default = /* @__PURE__ */ defineComponent({
	__name: "TopBarHeader",
	setup(__props) {
		const { t } = useI18n();
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [_cache[0] || (_cache[0] = createBaseVNode("i", { class: "icon-[lucide--layers-2]" }, null, -1)), createBaseVNode("h3", _hoisted_3, toDisplayString(unref(t)("layerEditor.title")), 1)]), createBaseVNode("div", _hoisted_4, [_cache[2] || (_cache[2] = createBaseVNode("div", {
				id: "layer-editor-header-actions",
				class: "flex items-center gap-2",
				role: "group"
			}, null, -1)), createVNode(unref(DialogClose_default), { "aria-label": _ctx.$t("g.close") }, {
				default: withCtx(() => [createVNode(unref(Button_default), {
					variant: "outline",
					size: "md"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("g.close")) + " ", 1), _cache[1] || (_cache[1] = createBaseVNode("i", { class: "icon-[lucide--x]" }, null, -1))]),
					_: 1
				})]),
				_: 1
			}, 8, ["aria-label"])])]);
		};
	}
});
// src/renderer/extensions/layerEditor/composables/layerEditorDialog.ts
var LayerEditorDialogContent = defineAsyncComponent(() => __vitePreload(() => import("./LayerEditorContent-BfBkXKZD.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85]), import.meta.url));
var LayerEditorDialogHeader = TopBarHeader_default;
var layerEditorDialogProps = {
	flush: true,
	size: "full",
	maximizable: false,
	maximized: true,
	closable: true,
	showCloseButton: false,
	dismissOnPointerDownOutside: false
};
export { LayerEditorDialogHeader as n, layerEditorDialogProps as r, LayerEditorDialogContent as t };
