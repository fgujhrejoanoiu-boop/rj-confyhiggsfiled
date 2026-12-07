const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./boundingBoxesDialog-C4DU3pe6.js","./rolldown-runtime-BRpiWFbD.js","./vendor-vue-core-xxWoVcO6.js","./BoundingBoxesEditor-Do8jUiCy.js","./src-BVoFnOlM.js","./vendor-i18n-n2l7ieho.js","./PaletteSwatchRow-da266mKU.js","./AppColorPicker-DjxhBCcu.js","./vendor-reka-ui-CdjMsLQH.js","./ColorPicker-BK0LJjwx.js","./colorUtil-D-D-whVk.js","./Button-CoT2AfEN.js","./PopoverContent-VZGp3LJg.js","./SelectTrigger-EQ33Ls0B.js","./SelectValue-CNQ4ZnG7.js","./clamp-D6K3QEp8.js","./Textarea-DGSuRaRT.js","./widgetHistoryScope-BnBhDsyS.js","./litegraph-CwPlehmj.js","./vendor-markdown-Dlj6kCMz.js","./graphTraversalUtil-DQ0GPUCP.js","./vendor-yjs-Bh2hYDwU.js","./reportError-CUQVjaiG.js","./errorUtil-BGbSgWl-.js","./workflowSchema-B6huQDkk.js","./vendor-zod-D92eNrQO.js","./toString-C_t_qRR4.js","./assert-DvgcKY-c.js","./omit-LTwel6GD.js","./isEqual-7EiYd8jm.js","./noop-CWUDMooX.js","./cloneDeep-CMKFoWak.js","./globalThis-DFbHzJPE.js","./isPlainObject-CdSPyrbw.js","./isEqualsSameValueZero-DLLDQsYR.js","./isObject-D5BYTiTQ.js","./src-lQcnQeYD.js","./i18n-OvyeX6hR.js","./preload-helper-DoZtAiAe.js","./formatUtil-CVVfOH6u.js","./commands-BXYA0RaQ.js","./main-CA5XIWnE.js","./nodeDefs-CYW1KujQ.js","./settings-C2cS1pKl.js","./safeStorage-BBAnGJwN.js","./appInstance-r1LPhlrK.js","./widgetEntity-DqL2Den1.js","./controlWidget-v5Q_8jkS.js","./nodeDefStore-Co79OQLa.js","./treeUtil-CvZUKZzY.js","./settingStore-BaLbTeox.js","./delay-B4tJnmgk.js","./api-DTnuz4nY.js","./requestTimeout-GIQqyddr.js","./vendor-axios-P5YX29hy.js","./get-BuKyhOX3.js","./vendor-sentry-CWdnZE7U.js","./toastStore-CzWiSO09.js","./devFeatureFlagOverride-BdUcDOk3.js","./vendor-firebase-fr9S0oI4.js","./firebase-CFq09Dz3.js","./remoteConfigStore-ClYoBq9k.js","./useSafeStorage-CuwDwrON.js","./isArrayLike-CYjZQ44x.js","./inputSpecInterpreter-DKSWh6vk.js","./vendor-vueuse-qu2e9WpZ.js","./executionErrorStore-Cin7GTL1.js","./groupBy-BROZt9Mq.js","./dialogService-BYfPDCyq.js","./isArguments-C5y-5OMs.js","./dialogStore-Ddforclw.js","./DialogTitle-B0XWzFI2.js","./useCopyToClipboard-ti-NZhzH.js","./currentUserAccess-C16fB32U.js","./systemStatsStore-BNWzVqbh.js","./Input-D7kAYU0d.js","./useFeatureFlags-C-Rah0yy.js","./desktopHostSession-CnllDGOS.js","./canvasStore-DwYa2U-2.js","./workflowStore-m2IvrHtU.js","./iteratee-mbu4VF3U.js","./storageIO-BoX-YI3j.js","./litegraphUtil-DXmsMHBb.js","./graphLoadState-x6Aix297.js","./useLiveGraphNode-PDkWaVMp.js","./useWidgetValueHistory-CvBAu188.js","./widgetInputSource-Qf7flDtw.js","./subgraphNavigationStore-DceXBRsK.js","./quick-lru-YztcFUna.js","./savedImageUrls-ac-gpRxi.js","./nodeOutputStore-CAuJ228u.js","./resultItemUrl-vskUnnaC.js","./hdrFormatUtil-CpyXDJMB.js","./cloudPreviewUtil-aUD6Vduw.js","./utils-CHdDX1sS.js","./utils-B4_8RL17.js","./downloadUtil-BdXvGyyC.js","./createAnnotatedPath-D5CVF9Gx.js","./DialogClose-DqYiTGne.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, U as createVNode, ut as openBlock, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { t as BoundingBoxesEditor_default } from "./BoundingBoxesEditor-Do8jUiCy.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
// src/components/boundingBoxes/WidgetBoundingBoxes.vue
var WidgetBoundingBoxes_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetBoundingBoxes",
	props: /*@__PURE__*/ mergeModels({
		nodeId: {},
		widgetId: {}
	}, {
		"modelValue": { default: () => [] },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		async function openFullscreen() {
			const { openBoundingBoxesDialog } = await __vitePreload(async () => {
				const { openBoundingBoxesDialog } = await import("./boundingBoxesDialog-C4DU3pe6.js");
				return { openBoundingBoxesDialog };
			}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98]), import.meta.url);
			openBoundingBoxesDialog(__props.nodeId, __props.widgetId);
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(BoundingBoxesEditor_default, {
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
				"node-id": __props.nodeId,
				"widget-id": __props.widgetId
			}, {
				"toolbar-end": withCtx(() => [createVNode(unref(Button_default), {
					variant: "textonly",
					size: "icon",
					icon: "icon-[lucide--maximize-2]",
					"aria-label": _ctx.$t("boundingBoxes.openFullscreen"),
					tooltip: _ctx.$t("boundingBoxes.openFullscreen"),
					onClick: openFullscreen
				}, null, 8, ["aria-label", "tooltip"])]),
				_: 1
			}, 8, [
				"modelValue",
				"node-id",
				"widget-id"
			]);
		};
	}
});
export { WidgetBoundingBoxes_default as default };
