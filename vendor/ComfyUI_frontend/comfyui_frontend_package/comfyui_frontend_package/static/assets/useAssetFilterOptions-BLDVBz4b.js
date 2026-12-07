import { r as __name } from "./rolldown-runtime-BRpiWFbD.js";
import { $ as createTimeoutSignal, n as api } from "./api-DTnuz4nY.js";
import { Kt as uniqWith } from "./workflowService-D_zplbSg.js";
import { Gr as clamp } from "./litegraph-CwPlehmj.js";
import { t as sum } from "./sum-4srlAedP.js";
import { Q as useSettingsDialog } from "./dialogService-BYfPDCyq.js";
import { b as workspaceApi, k as WorkspaceApiError, t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { $ as mergeModels, Bt as shallowRef, C as vModelText, Dt as withDirectives, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, Ht as toRef, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, Mt as isRef, O as Fragment, P as computed, Pt as onScopeDispose, R as createElementBlock, St as watch, T as withKeys, U as createVNode, Wt as toValue, Xt as normalizeStyle, Zt as toDisplayString, et as mergeProps, ft as renderList, it as onBeforeUnmount, mt as resolveComponent, pt as renderSlot, st as onMounted, tt as nextTick, ut as openBlock, vt as useId, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { Hr as createSharedComposable, Nr as useScroll, Qn as useAsyncState, ar as useDropZone, bn as VisuallyHidden_default, cr as useElementSize, gr as useInfiniteScroll, qr as refDebounced, ri as whenever } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as debounce } from "./debounce-D7FMHHPj.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { l as st } from "./i18n-OvyeX6hR.js";
import { u as formatSize } from "./formatUtil-CVVfOH6u.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { t as Input_default } from "./Input-D7kAYU0d.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { t as useDeploymentPickStore } from "./deploymentPickStore-B7S3usnZ.js";
import { t as useSubscriptionPaywall } from "./useSubscriptionPaywall-CtBVC7SM.js";
import { M as assetService, N as useModelToNodeStore, O as isDownloadCancelled, k as useAssetDownloadStore, t as useAssetsStore } from "./assetsStore-l_XrSCSE.js";
import { T as toModelTypeTag, i as getAssetBaseModels, l as getAssetFilename, o as getAssetCategories, w as stripModelTypePrefix } from "./metadata-BhFZHsYK.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-CYvlT22i.js";
import { t as Loader_default } from "./Loader-EuW2twnD.js";
import { i as Dialog_default, n as DialogOverlay_default, r as DialogContent_default, t as DialogPortal_default } from "./DialogPortal-BgRcAZ6N.js";
import { i as modelFileUploadApi, r as isSupportedModelFileName } from "./modelFileUploadApi-DQCGBSyd.js";
import { n as RadioGroup_default, t as RadioGroupItem_default } from "./RadioGroupItem-MGSbG9G8.js";
import { t as AppSingleSelect_default } from "./AppSingleSelect-DPm5ay9_.js";
import { n as usePlatformFrameStore } from "./platformFrameStore-C-YFwlyr.js";
// packages/design-system/src/components/common/VirtualGrid.vue
var VirtualGrid_default = /* @__PURE__ */ defineComponent({
	__name: "VirtualGrid",
	props: {
		items: {},
		gridStyle: {},
		bufferRows: { default: 1 },
		resizeDebounce: { default: 64 },
		defaultItemHeight: { default: 200 },
		defaultItemWidth: { default: 200 },
		maxColumns: { default: () => Infinity },
		minItemWidth: {},
		onLoadMore: { type: Function },
		canLoadMore: {
			type: Boolean,
			default: false
		}
	},
	setup(__props) {
		const itemHeight = ref(__props.defaultItemHeight);
		const itemWidth = ref(__props.defaultItemWidth);
		const container = ref(null);
		const { width, height } = useElementSize(container);
		const { y: scrollY } = useScroll(container, { eventListenerOptions: { passive: true } });
		const cols = computed(() => {
			if (__props.maxColumns === Infinity) return Math.floor(width.value / itemWidth.value) || 1;
			if (!__props.minItemWidth) return __props.maxColumns;
			return clamp(Math.floor(width.value / __props.minItemWidth), 1, __props.maxColumns);
		});
		const mergedGridStyle = computed(() => {
			if (__props.maxColumns === Infinity) return __props.gridStyle;
			return {
				...__props.gridStyle,
				gridTemplateColumns: `repeat(${cols.value}, minmax(0, 1fr))`
			};
		});
		const viewRows = computed(() => Math.ceil(height.value / itemHeight.value));
		const offsetRows = computed(() => Math.floor(scrollY.value / itemHeight.value));
		const isValidGrid = computed(() => height.value && width.value && __props.items?.length);
		const state = computed(() => {
			const fromRow = offsetRows.value - __props.bufferRows;
			const toRow = offsetRows.value + __props.bufferRows + viewRows.value;
			const fromCol = fromRow * cols.value;
			const toCol = toRow * cols.value;
			const total = __props.items?.length ?? 0;
			const windowSize = Math.max(toCol - fromCol, 0);
			const end = clamp(toCol, 0, total);
			let start = clamp(fromCol, 0, end);
			if (start === end && total > 0) start = Math.max(0, end - windowSize);
			return {
				start,
				end
			};
		});
		const renderedItems = computed(() => isValidGrid.value ? __props.items.slice(state.value.start, state.value.end) : []);
		function rowsToHeight(itemsCount) {
			return `${Math.ceil(itemsCount / cols.value) * itemHeight.value}px`;
		}
		const topSpacerStyle = computed(() => ({ height: rowsToHeight(state.value.start) }));
		const bottomSpacerStyle = computed(() => ({ height: rowsToHeight(__props.items.length - state.value.end) }));
		const distance = 2 * __props.defaultItemHeight * (1 + __props.bufferRows);
		useInfiniteScroll(container, async () => {
			await __props.onLoadMore?.();
		}, {
			canLoadMore: () => __props.canLoadMore,
			distance
		});
		function updateItemSize() {
			if (container.value) {
				const firstItem = container.value.querySelector("[data-virtual-grid-item]");
				if (!firstItem?.clientHeight || !firstItem?.clientWidth) return;
				if (itemHeight.value !== firstItem.clientHeight) itemHeight.value = firstItem.clientHeight;
				if (itemWidth.value !== firstItem.clientWidth) itemWidth.value = firstItem.clientWidth;
			}
		}
		const onResize = debounce(updateItemSize, __props.resizeDebounce);
		watch([width, height], onResize, { flush: "post" });
		watch(() => __props.gridStyle, updateItemSize, { flush: "post" });
		whenever(() => __props.items, updateItemSize, { flush: "post" });
		onBeforeUnmount(() => {
			onResize.cancel();
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				ref_key: "container",
				ref: container,
				class: "h-full scrollbar-thin scrollbar-thumb-(--muted) scrollbar-track-transparent scrollbar-gutter-stable overflow-y-auto [overflow-anchor:none]"
			}, [
				createBaseVNode("div", { style: normalizeStyle(topSpacerStyle.value) }, null, 4),
				createBaseVNode("div", { style: normalizeStyle(mergedGridStyle.value) }, [(openBlock(true), createElementBlock(Fragment, null, renderList(renderedItems.value, (item, i) => {
					return openBlock(), createElementBlock("div", {
						key: item.key ?? item.id,
						"data-virtual-grid-item": ""
					}, [renderSlot(_ctx.$slots, "item", {
						item,
						index: state.value.start + i
					})]);
				}), 128))], 4),
				createBaseVNode("div", { style: normalizeStyle(bottomSpacerStyle.value) }, null, 4)
			], 512);
		};
	}
});
// packages/design-system/src/components/search-input/AsyncSearchInput.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$14 = [
	"placeholder",
	"aria-label",
	"autofocus"
];
var _hoisted_2$11 = ["aria-label"];
// packages/design-system/src/components/search-input/AsyncSearchInput.vue
var AsyncSearchInput_default = /* @__PURE__ */ defineComponent({
	__name: "AsyncSearchInput",
	props: /*@__PURE__*/ mergeModels({
		accessibleLabel: {},
		clearLabel: {},
		placeholder: {},
		searcher: {
			type: Function,
			default: async () => {}
		},
		updateKey: {},
		autofocus: {
			type: Boolean,
			default: false
		},
		debounceMs: { default: 250 },
		debounceMaxWaitMs: { default: 1e3 },
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] }
	}, {
		"modelValue": { default: "" },
		"modelModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels(["enter"], ["update:modelValue"]),
	setup(__props, { expose: __expose, emit: __emit }) {
		const emit = __emit;
		const searchQuery = useModel(__props, "modelValue");
		const inputRef = ref();
		onMounted(() => {
			if (!__props.autofocus) return;
			nextTick(() => inputRef.value?.focus());
		});
		__expose({ focus: () => inputRef.value?.focus() });
		const isQuerying = ref(false);
		const debouncedSearchQuery = refDebounced(searchQuery, __props.debounceMs, { maxWait: __props.debounceMaxWaitMs });
		watch(searchQuery, (value) => {
			isQuerying.value = value !== debouncedSearchQuery.value;
		});
		const updateKeyRef = toRef(() => toValue(__props.updateKey));
		watch([debouncedSearchQuery, updateKeyRef], (_, __, onCleanup) => {
			let isCleanup = false;
			let cleanupFn;
			onCleanup(() => {
				isCleanup = true;
				cleanupFn?.();
			});
			__props.searcher(debouncedSearchQuery.value, (cb) => cleanupFn = cb).catch((error) => {
				console.error("[AsyncSearchInput] searcher failed", error);
			}).finally(() => {
				if (!isCleanup) isQuerying.value = false;
			});
		}, { immediate: true });
		function handleFocus(event) {
			const target = event.target;
			if (target instanceof HTMLInputElement) target.select();
		}
		function handleKeydownEnter(event) {
			if (event.isComposing) return;
			emit("enter", event);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("label", { class: normalizeClass(unref(cn)("group", "rounded-lg bg-secondary transition-all duration-150", "flex flex-1 items-center", "border-0 text-foreground", "focus-within:ring focus-within:ring-ring", __props.class)) }, [
				createBaseVNode("i", { class: normalizeClass(unref(cn)("ml-2 transition-colors duration-150", isQuerying.value ? "icon-[lucide--loader-circle] animate-spin" : "icon-[lucide--search]", searchQuery.value?.trim() !== "" ? "text-foreground" : "text-muted-foreground group-focus-within:text-foreground group-hover:text-foreground")) }, null, 2),
				withDirectives(createBaseVNode("input", {
					ref_key: "inputRef",
					ref: inputRef,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => searchQuery.value = $event),
					type: "text",
					class: "mx-2 my-1.5 h-5 w-full min-w-0 border-0 bg-transparent text-sm ring-0 outline-0",
					placeholder: __props.placeholder,
					"aria-label": __props.accessibleLabel,
					autofocus: __props.autofocus,
					onFocus: handleFocus,
					onKeydown: withKeys(handleKeydownEnter, ["enter"])
				}, null, 40, _hoisted_1$14), [[vModelText, searchQuery.value]]),
				searchQuery.value.trim().length > 0 ? (openBlock(), createElementBlock("button", {
					key: 0,
					class: "m-0 flex shrink-0 items-center justify-center border-0 bg-transparent p-0 pr-3 pl-1 text-muted-foreground ring-0 outline-0 transition-all duration-150 hover:scale-108 hover:text-foreground",
					"aria-label": __props.clearLabel,
					onClick: _cache[1] || (_cache[1] = ($event) => searchQuery.value = "")
				}, [createBaseVNode("i", { class: normalizeClass(unref(cn)("icon-[lucide--delete] cursor-pointer")) }, null, 2)], 8, _hoisted_2$11)) : createCommentVNode("", true)
			], 2);
		};
	}
});
// packages/assets-core/src/filtering.ts
function filterByCategory(category, modelTypeMode) {
	return (asset) => {
		if (category === "all") return true;
		return getAssetCategories(asset, modelTypeMode).includes(category);
	};
}
function filterByFileFormats(formats) {
	return (asset) => {
		if (formats.length === 0) return true;
		const formatSet = new Set(formats);
		const extension = asset.name.split(".").pop()?.toLowerCase();
		return extension ? formatSet.has(extension) : false;
	};
}
function filterByBaseModels(models) {
	const modelSet = models instanceof Set ? models : new Set(models);
	return (asset) => {
		if (modelSet.size === 0) return true;
		return getAssetBaseModels(asset).some((model) => modelSet.has(model));
	};
}
function filterByOwnership(ownership) {
	return (asset) => {
		if (ownership === "all") return true;
		if (ownership === "my-models") return asset.is_immutable !== true;
		return asset.is_immutable === true;
	};
}
function filterItemByOwnership(items, ownership) {
	if (ownership === "all") return items;
	if (ownership === "public-models") return items.filter((item) => item.is_immutable === true);
	return items.filter((item) => item.is_immutable !== true);
}
function filterItemByBaseModels(items, selectedModels) {
	if (selectedModels.size === 0) return items;
	return items.filter((item) => item.base_models?.some((model) => selectedModels.has(model)));
}
function getDisplayName(item) {
	return item.label ?? item.name;
}
function sortAssets(items, sortBy) {
	if (sortBy === "default") return items.slice();
	const sorted = items.slice();
	switch (sortBy) {
		case "name-desc": return sorted.sort((a, b) => getDisplayName(b).localeCompare(getDisplayName(a), void 0, {
			numeric: true,
			sensitivity: "base"
		}));
		case "recent": return sorted.sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime());
		default: return sorted.sort((a, b) => getDisplayName(a).localeCompare(getDisplayName(b), void 0, {
			numeric: true,
			sensitivity: "base"
		}));
	}
}
// src/platform/assets/composables/useModelTypes.ts
/**
* Format folder name to display name
* Converts "upscale_models" -> "Upscale Model"
* Converts "loras" -> "LoRA"
*/
function formatDisplayName(folderName) {
	const specialCases = {
		loras: "LoRA",
		ipadapter: "IP-Adapter",
		sams: "SAM",
		clip_vision: "CLIP Vision",
		animatediff_motion_lora: "AnimateDiff Motion LoRA",
		animatediff_models: "AnimateDiff Model",
		vae: "VAE",
		sam2: "SAM 2",
		controlnet: "ControlNet",
		gligen: "GLIGEN"
	};
	if (specialCases[folderName]) return specialCases[folderName];
	return folderName.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}
var DISALLOWED_MODEL_TYPES = ["nlf"];
/**
* Composable for fetching and managing model types from the API
* Uses shared state to ensure data is only fetched once
*/
var useModelTypes = createSharedComposable(() => {
	const { state: modelTypes, isReady, isLoading, error, execute } = useAsyncState(async () => {
		return (await api.getModelFolders()).filter((folder) => !DISALLOWED_MODEL_TYPES.includes(folder.name)).map((folder) => ({
			name: formatDisplayName(folder.name),
			value: folder.name
		})).sort((a, b) => a.name.localeCompare(b.name));
	}, [], {
		immediate: false,
		onError: (err) => {
			console.error("Failed to fetch model types:", err);
		}
	});
	async function fetchModelTypes() {
		if (isLoading.value || isReady.value && modelTypes.value.length > 0) return;
		await execute();
	}
	return {
		modelTypes,
		isLoading,
		error,
		fetchModelTypes
	};
});
// src/platform/assets/components/UploadModelConfirmation.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$13 = { class: "flex flex-col gap-4 text-sm text-muted-foreground" };
var _hoisted_2$10 = { class: "flex flex-col gap-2" };
var _hoisted_3$5 = { class: "m-0" };
var _hoisted_4$4 = { class: "flex items-center gap-3 rounded-lg bg-secondary px-4 py-2" };
var _hoisted_5$3 = ["src", "alt"];
var _hoisted_6$3 = { class: "m-0 min-w-0 flex-1 truncate text-foreground" };
var _hoisted_7$3 = {
	key: 0,
	class: "flex flex-col gap-2 rounded-lg bg-secondary px-4 py-3"
};
var _hoisted_8$3 = { class: "m-0 list-none space-y-1 p-0" };
var _hoisted_9$3 = { class: "min-w-0 truncate" };
var _hoisted_10$3 = { class: "shrink-0" };
var _hoisted_11$3 = { class: "flex flex-col gap-2" };
var _hoisted_12$3 = { class: "flex flex-col gap-1" };
var _hoisted_13$3 = { class: "flex items-center gap-2" };
var _hoisted_14$3 = { key: 0 };
// src/platform/assets/components/UploadModelConfirmation.vue
var UploadModelConfirmation_default = /* @__PURE__ */ defineComponent({
	__name: "UploadModelConfirmation",
	props: /*@__PURE__*/ mergeModels({
		metadata: {},
		previewImage: {},
		uploadContext: {}
	}, {
		"modelValue": {},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const { modelTypes, isLoading } = useModelTypes();
		const isMissingModelResolution = computed(() => __props.uploadContext?.kind === "missing-model-resolution");
		const missingModelName = computed(() => __props.uploadContext?.kind === "missing-model-resolution" ? __props.uploadContext.missingModelName : "");
		const replacementTargets = computed(() => __props.uploadContext?.kind === "missing-model-resolution" ? __props.uploadContext.replacementTargets : []);
		const selectedModelTypeLabel = computed(() => {
			const value = __props.uploadContext?.kind === "missing-model-resolution" ? __props.uploadContext.requiredModelType : modelValue.value;
			return modelTypes.value.find((option) => option.value === value)?.name ?? value;
		});
		return (_ctx, _cache) => {
			const _component_i18n_t = resolveComponent("i18n-t");
			return openBlock(), createElementBlock("div", _hoisted_1$13, [
				createBaseVNode("div", _hoisted_2$10, [createBaseVNode("p", _hoisted_3$5, toDisplayString(_ctx.$t("assetBrowser.modelAssociatedWithLink")), 1), createBaseVNode("div", _hoisted_4$4, [__props.previewImage ? (openBlock(), createElementBlock("img", {
					key: 0,
					src: __props.previewImage,
					alt: __props.metadata?.filename || __props.metadata?.name || "Model preview",
					class: "size-14 shrink-0 rounded-sm object-cover"
				}, null, 8, _hoisted_5$3)) : createCommentVNode("", true), createBaseVNode("p", _hoisted_6$3, toDisplayString(__props.metadata?.filename || __props.metadata?.name), 1)])]),
				isMissingModelResolution.value ? (openBlock(), createElementBlock("div", _hoisted_7$3, [createVNode(_component_i18n_t, {
					keypath: "assetBrowser.missingModelImportWillReplace",
					tag: "p",
					class: "m-0 text-foreground"
				}, {
					model: withCtx(() => [createBaseVNode("span", null, toDisplayString(missingModelName.value), 1)]),
					_: 1
				}), createBaseVNode("ul", _hoisted_8$3, [(openBlock(true), createElementBlock(Fragment, null, renderList(replacementTargets.value, (target) => {
					return openBlock(), createElementBlock("li", {
						key: `${target.nodeId}:${target.widgetName}`,
						class: "flex min-w-0 items-center gap-2"
					}, [createBaseVNode("span", _hoisted_9$3, toDisplayString(target.nodeLabel), 1), createBaseVNode("span", _hoisted_10$3, " - " + toDisplayString(target.widgetName), 1)]);
				}), 128))])])) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_11$3, [
					createBaseVNode("div", _hoisted_12$3, [createBaseVNode("div", _hoisted_13$3, [
						createBaseVNode("label", null, toDisplayString(_ctx.$t("assetBrowser.modelTypeSelectorLabel")), 1),
						_cache[1] || (_cache[1] = createBaseVNode("i", {
							"aria-hidden": "true",
							class: "icon-[lucide--circle-question-mark]"
						}, null, -1)),
						!isMissingModelResolution.value ? (openBlock(), createElementBlock("span", _hoisted_14$3, toDisplayString(_ctx.$t("assetBrowser.notSureLeaveAsIs")), 1)) : createCommentVNode("", true)
					])]),
					createVNode(AppSingleSelect_default, {
						modelValue: modelValue.value,
						"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
						label: unref(isLoading) ? _ctx.$t("g.loading") : _ctx.$t("assetBrowser.modelTypeSelectorPlaceholder"),
						options: unref(modelTypes),
						disabled: unref(isLoading) || isMissingModelResolution.value,
						"data-attr": "upload-model-step2-type-selector"
					}, null, 8, [
						"modelValue",
						"label",
						"options",
						"disabled"
					]),
					isMissingModelResolution.value ? (openBlock(), createBlock(_component_i18n_t, {
						key: 0,
						keypath: "assetBrowser.missingModelImportTypeLocked",
						tag: "span",
						class: "text-muted-foreground"
					}, {
						type: withCtx(() => [createBaseVNode("span", null, toDisplayString(selectedModelTypeLabel.value), 1)]),
						_: 1
					})) : createCommentVNode("", true)
				])
			]);
		};
	}
});
// src/platform/assets/components/UploadModelDestination.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$12 = { class: "flex flex-col gap-2 text-sm" };
var _hoisted_2$9 = ["id"];
// src/platform/assets/components/UploadModelDestination.vue
var UploadModelDestination_default = /* @__PURE__ */ defineComponent({
	__name: "UploadModelDestination",
	props: /*@__PURE__*/ mergeModels({
		disabled: {
			type: Boolean,
			default: false
		},
		buildOffered: {
			type: Boolean,
			default: false
		}
	}, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels(["build"], ["update:modelValue"]),
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const destination = useModel(__props, "modelValue");
		const { t } = useI18n();
		const labelId = useId();
		const options = computed(() => [{
			value: "library",
			label: t("assetBrowser.fileUpload.toLibrary")
		}, {
			value: "deployment",
			label: t("assetBrowser.fileUpload.toDeployment")
		}]);
		function choose(value) {
			const option = options.value.find((candidate) => candidate.value === value);
			if (option) destination.value = option.value;
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$12, [
				createBaseVNode("span", {
					id: unref(labelId),
					class: "text-muted-foreground"
				}, toDisplayString(_ctx.$t("assetBrowser.fileUpload.destination")), 9, _hoisted_2$9),
				createVNode(unref(RadioGroup_default), {
					"model-value": destination.value,
					"aria-labelledby": unref(labelId),
					disabled: __props.disabled,
					class: "flex-wrap gap-4",
					"data-attr": "upload-model-destination",
					"onUpdate:modelValue": choose
				}, {
					default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(options.value, (option) => {
						return openBlock(), createElementBlock("label", {
							key: option.value,
							class: "flex cursor-pointer items-center gap-2 text-foreground"
						}, [createVNode(unref(RadioGroupItem_default), { value: option.value }, null, 8, ["value"]), createTextVNode(" " + toDisplayString(option.label), 1)]);
					}), 128))]),
					_: 1
				}, 8, [
					"model-value",
					"aria-labelledby",
					"disabled"
				]),
				__props.buildOffered ? (openBlock(), createBlock(unref(Button_default), {
					key: 0,
					variant: "link",
					size: "link",
					class: "self-start",
					"data-attr": "upload-model-add-to-build",
					onClick: _cache[0] || (_cache[0] = ($event) => emit("build"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("assetBrowser.fileUpload.addToBuild")), 1)]),
					_: 1
				})) : createCommentVNode("", true)
			]);
		};
	}
});
// src/platform/assets/components/UploadModelFilePicker.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$11 = { class: "flex flex-col gap-2" };
var _hoisted_2$8 = { class: "text-muted-foreground" };
var _hoisted_3$4 = { class: "rounded-md bg-secondary px-3 py-1.5 font-medium text-foreground" };
var _hoisted_4$3 = {
	key: 0,
	class: "m-0 text-destructive"
};
// src/platform/assets/components/UploadModelFilePicker.vue
var UploadModelFilePicker_default = /* @__PURE__ */ defineComponent({
	__name: "UploadModelFilePicker",
	props: {
		error: {},
		fileOnly: {
			type: Boolean,
			default: false
		}
	},
	emits: ["choose"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const dropRef = ref(null);
		const { isOverDropZone } = useDropZone(dropRef, {
			multiple: false,
			onDrop(files) {
				const file = files?.[0];
				if (file) emit("choose", file);
			}
		});
		function onFileChange(event) {
			if (!(event.target instanceof HTMLInputElement)) return;
			const file = event.target.files?.[0];
			event.target.value = "";
			if (file) emit("choose", file);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$11, [createBaseVNode("label", {
				ref_key: "dropRef",
				ref: dropRef,
				class: normalizeClass(unref(cn)("flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center transition-colors focus-within:border-muted-foreground", unref(isOverDropZone) ? "border-muted-foreground" : "border-border hover:border-muted-foreground")),
				"data-attr": "upload-model-file-drop",
				onDragenter: _cache[0] || (_cache[0] = withModifiers(() => {}, ["stop"])),
				onDragleave: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop"])),
				onDragover: _cache[2] || (_cache[2] = withModifiers(() => {}, ["prevent", "stop"])),
				onDrop: _cache[3] || (_cache[3] = withModifiers(() => {}, ["prevent", "stop"]))
			}, [
				createBaseVNode("input", {
					type: "file",
					accept: ".safetensors",
					class: "sr-only",
					"data-testid": "upload-model-file-input",
					onChange: onFileChange
				}, null, 32),
				createBaseVNode("span", _hoisted_2$8, toDisplayString(_ctx.$t(__props.fileOnly ? "assetBrowser.fileUpload.dropAlone" : "assetBrowser.fileUpload.drop")), 1),
				createBaseVNode("span", _hoisted_3$4, toDisplayString(_ctx.$t("assetBrowser.fileUpload.choose")), 1)
			], 34), __props.error ? (openBlock(), createElementBlock("p", _hoisted_4$3, toDisplayString(__props.error), 1)) : createCommentVNode("", true)]);
		};
	}
});
// src/platform/assets/components/UploadModelFileUpload.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$10 = { class: "flex min-h-0 flex-auto flex-col gap-6" };
var _hoisted_2$7 = { class: "flex min-h-0 flex-auto basis-0 flex-col gap-4 overflow-y-auto text-sm text-muted-foreground" };
var _hoisted_3$3 = { class: "relative flex min-w-0 flex-1 flex-col gap-1" };
var _hoisted_4$2 = ["title"];
var _hoisted_5$2 = { class: "m-0" };
var _hoisted_6$2 = {
	key: 0,
	role: "alert",
	class: "m-0 text-destructive"
};
var _hoisted_7$2 = {
	key: 2,
	class: "flex flex-col gap-2"
};
var _hoisted_8$2 = {
	key: 0,
	class: "flex items-center gap-2"
};
var _hoisted_9$2 = {
	role: "alert",
	class: "m-0 text-destructive"
};
var _hoisted_10$2 = {
	key: 3,
	class: "flex flex-col gap-2"
};
var _hoisted_11$2 = { class: "m-0 font-bold text-foreground" };
var _hoisted_12$2 = { class: "m-0" };
var _hoisted_13$2 = {
	key: 4,
	class: "m-0"
};
var _hoisted_14$2 = { class: "flex w-full shrink-0 justify-end gap-2" };
// src/platform/assets/components/UploadModelFileUpload.vue
var UploadModelFileUpload_default = /* @__PURE__ */ defineComponent({
	__name: "UploadModelFileUpload",
	props: /*@__PURE__*/ mergeModels({
		state: {},
		folders: {},
		canChooseDestination: {
			type: Boolean,
			default: false
		}
	}, {
		"modelValue": { required: true },
		"modelModifiers": {},
		"destination": { default: "library" },
		"destinationModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels([
		"upload",
		"cancel",
		"back",
		"close",
		"check"
	], ["update:modelValue", "update:destination"]),
	setup(__props, { emit: __emit }) {
		const modelType = useModel(__props, "modelValue");
		const destination = useModel(__props, "destination");
		const emit = __emit;
		const { t, locale } = useI18n();
		const { modelTypes, isLoading, fetchModelTypes } = useModelTypes();
		const typesUnavailable = computed(() => !isLoading.value && __props.folders.length === 0);
		const typeSelectorLabel = computed(() => isLoading.value ? t("g.loading") : t("assetBrowser.modelTypeSelectorPlaceholder"));
		const isTransferring = computed(() => __props.state.status === "uploading" || __props.state.status === "reconnecting");
		const percent = computed(() => (__props.state.status === "uploading" || __props.state.status === "reconnecting") && __props.state.file.size > 0 ? Math.round(__props.state.sent / __props.state.file.size * 100) : 0);
		const canCancel = computed(() => isTransferring.value || __props.state.status === "stopping" || __props.state.status === "removing" || __props.state.status === "checking");
		const transferEstimate = computed(() => {
			if (__props.state.status === "uploading" && __props.state.bytesPerSecond && __props.state.bytesPerSecond > 0) return t("assetBrowser.fileUpload.transferEstimate", {
				rate: formatSize(Math.max(1, Math.round(__props.state.bytesPerSecond))),
				time: formatTimeLeft(Math.ceil((__props.state.file.size - __props.state.sent) / __props.state.bytesPerSecond))
			});
		});
		const statusLine = computed(() => {
			if (__props.state.status === "reconnecting") return t("assetBrowser.fileUpload.reconnecting");
			if (__props.state.status === "saving") return t("assetBrowser.fileUpload.saving");
			if (__props.state.status === "stopping") return t("assetBrowser.fileUpload.stopping");
			if (__props.state.status === "checking") return t("assetBrowser.fileUpload.checking");
			if (__props.state.status === "removing") return t("assetBrowser.fileUpload.removingEarlier");
			if (__props.state.status === "stillAdding") return t("assetBrowser.fileUpload.stillAdding");
			if (__props.state.status === "adding") return t("assetBrowser.fileUpload.addingToDeployment");
		});
		const showDestination = computed(() => __props.canChooseDestination && (__props.state.status === "chosen" || __props.state.status === "failed"));
		const isWaitingOnServer = computed(() => __props.state.status === "saving" || __props.state.status === "adding");
		const doneTitle = computed(() => __props.state.status === "done" && __props.state.onDeployment ? t("assetBrowser.fileUpload.ready") : t("assetBrowser.modelUploaded"));
		const doneDetail = computed(() => __props.state.status === "done" && __props.state.onDeployment ? t("assetBrowser.fileUpload.findInLoader") : t("assetBrowser.findInLibrary", { type: modelTypeLabel.value }));
		const uploadLabel = computed(() => {
			if (__props.state.status !== "failed") return t("assetBrowser.fileUpload.upload");
			return __props.state.libraryOffered && destination.value === "library" ? t("assetBrowser.fileUpload.uploadToLibrary") : t("assetBrowser.fileUpload.tryAgain");
		});
		function formatTimeLeft(seconds) {
			return [
				{
					unit: "hour",
					count: Math.floor(seconds / 3600)
				},
				{
					unit: "minute",
					count: Math.floor(seconds % 3600 / 60)
				},
				{
					unit: "second",
					count: seconds % 60
				}
			].filter(({ unit, count }) => count > 0 || unit === "second" && seconds === 0).map(({ unit, count }) => new Intl.NumberFormat(locale.value, {
				style: "unit",
				unit,
				unitDisplay: "narrow"
			}).format(count)).join(" ");
		}
		const progressAttrs = computed(() => isTransferring.value ? {
			role: "progressbar",
			"aria-label": title.value,
			"aria-valuemin": 0,
			"aria-valuemax": 100,
			"aria-valuenow": percent.value
		} : {});
		const title = computed(() => isTransferring.value ? t("assetBrowser.fileUpload.uploading", { name: __props.state.file.name }) : __props.state.file.name);
		const sizeText = computed(() => __props.state.status === "uploading" || __props.state.status === "reconnecting" ? t("assetBrowser.fileUpload.progress", {
			sent: formatSize(__props.state.sent),
			total: formatSize(__props.state.file.size)
		}) : formatSize(__props.state.file.size));
		const typeOptions = computed(() => __props.folders.map((value) => ({
			value,
			name: modelTypes.value.find((type) => type.value === value)?.name ?? value
		})));
		const modelTypeLabel = computed(() => {
			const folder = __props.state.status === "done" ? __props.state.modelType : modelType.value;
			return typeOptions.value.find((option) => option.value === folder)?.name ?? folder;
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$10, [createBaseVNode("div", _hoisted_2$7, [
				createBaseVNode("div", mergeProps({ class: "relative flex items-center gap-3 overflow-hidden rounded-lg bg-secondary px-4 py-3" }, progressAttrs.value), [
					isTransferring.value ? (openBlock(), createElementBlock("div", {
						key: 0,
						class: "pointer-events-none absolute inset-y-0 left-0 bg-primary/30 transition-[width]",
						style: normalizeStyle({ width: `${percent.value}%` })
					}, null, 4)) : createCommentVNode("", true),
					_cache[10] || (_cache[10] = createBaseVNode("i", {
						"aria-hidden": "true",
						class: "relative icon-[lucide--box] size-5"
					}, null, -1)),
					createBaseVNode("div", _hoisted_3$3, [createBaseVNode("p", {
						class: "m-0 truncate text-foreground",
						title: __props.state.file.name
					}, toDisplayString(title.value), 9, _hoisted_4$2), createBaseVNode("p", _hoisted_5$2, toDisplayString(sizeText.value), 1)])
				], 16),
				__props.state.status === "failed" ? (openBlock(), createElementBlock("p", _hoisted_6$2, toDisplayString(__props.state.error), 1)) : createCommentVNode("", true),
				showDestination.value ? (openBlock(), createBlock(UploadModelDestination_default, {
					key: 1,
					modelValue: destination.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => destination.value = $event)
				}, null, 8, ["modelValue"])) : createCommentVNode("", true),
				__props.state.status === "chosen" || __props.state.status === "failed" ? (openBlock(), createElementBlock("div", _hoisted_7$2, [
					createBaseVNode("span", null, toDisplayString(_ctx.$t("assetBrowser.modelTypeSelectorLabel")), 1),
					createVNode(AppSingleSelect_default, {
						modelValue: modelType.value,
						"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => modelType.value = $event),
						label: typeSelectorLabel.value,
						"accessible-label": _ctx.$t("assetBrowser.modelTypeSelectorLabel"),
						options: typeOptions.value,
						disabled: unref(isLoading),
						"data-attr": "upload-model-file-type-selector"
					}, null, 8, [
						"modelValue",
						"label",
						"accessible-label",
						"options",
						"disabled"
					]),
					typesUnavailable.value ? (openBlock(), createElementBlock("div", _hoisted_8$2, [createBaseVNode("p", _hoisted_9$2, toDisplayString(_ctx.$t("assetBrowser.fileUpload.typesNotLoaded")), 1), createVNode(unref(Button_default), {
						variant: "muted-textonly",
						size: "sm",
						"data-attr": "upload-model-file-types-retry-button",
						onClick: unref(fetchModelTypes)
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("assetBrowser.fileUpload.tryAgain")), 1)]),
						_: 1
					}, 8, ["onClick"])])) : createCommentVNode("", true)
				])) : __props.state.status === "done" ? (openBlock(), createElementBlock("div", _hoisted_10$2, [createBaseVNode("p", _hoisted_11$2, toDisplayString(doneTitle.value), 1), createBaseVNode("p", _hoisted_12$2, toDisplayString(doneDetail.value), 1)])) : createCommentVNode("", true),
				transferEstimate.value ? (openBlock(), createElementBlock("p", _hoisted_13$2, toDisplayString(transferEstimate.value), 1)) : createCommentVNode("", true),
				createBaseVNode("p", {
					role: "status",
					class: normalizeClass(unref(cn)("m-0", !statusLine.value && "sr-only"))
				}, toDisplayString(statusLine.value), 3)
			]), createBaseVNode("div", _hoisted_14$2, [canCancel.value ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: "secondary",
				size: "lg",
				"data-attr": "upload-model-file-cancel-button",
				onClick: _cache[2] || (_cache[2] = ($event) => emit("cancel"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.cancel")), 1)]),
				_: 1
			})) : isWaitingOnServer.value ? (openBlock(), createBlock(unref(Button_default), {
				key: 1,
				variant: "secondary",
				size: "lg",
				"data-attr": "upload-model-file-close-button",
				onClick: _cache[3] || (_cache[3] = ($event) => emit("close"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.close")), 1)]),
				_: 1
			})) : __props.state.status === "stillAdding" ? (openBlock(), createElementBlock(Fragment, { key: 2 }, [createVNode(unref(Button_default), {
				variant: "muted-textonly",
				size: "lg",
				"data-attr": "upload-model-file-close-button",
				onClick: _cache[4] || (_cache[4] = ($event) => emit("close"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.close")), 1)]),
				_: 1
			}), createVNode(unref(Button_default), {
				variant: "secondary",
				size: "lg",
				"data-attr": "upload-model-file-check-button",
				onClick: _cache[5] || (_cache[5] = ($event) => emit("check"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("assetBrowser.fileUpload.checkAgain")), 1)]),
				_: 1
			})], 64)) : __props.state.status === "done" ? (openBlock(), createElementBlock(Fragment, { key: 3 }, [createVNode(unref(Button_default), {
				variant: "muted-textonly",
				size: "lg",
				"data-attr": "upload-model-file-another-button",
				onClick: _cache[6] || (_cache[6] = ($event) => emit("back"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("assetBrowser.importAnother")), 1)]),
				_: 1
			}), createVNode(unref(Button_default), {
				variant: "secondary",
				size: "lg",
				"data-attr": "upload-model-file-finish-button",
				onClick: _cache[7] || (_cache[7] = ($event) => emit("close"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("assetBrowser.finish")), 1)]),
				_: 1
			})], 64)) : (openBlock(), createElementBlock(Fragment, { key: 4 }, [createVNode(unref(Button_default), {
				variant: "muted-textonly",
				size: "lg",
				"data-attr": "upload-model-file-back-button",
				onClick: _cache[8] || (_cache[8] = ($event) => emit("back"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.back")), 1)]),
				_: 1
			}), createVNode(unref(Button_default), {
				variant: "secondary",
				size: "lg",
				"data-attr": "upload-model-file-upload-button",
				disabled: !modelType.value,
				onClick: _cache[9] || (_cache[9] = ($event) => emit("upload"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(uploadLabel.value), 1)]),
				_: 1
			}, 8, ["disabled"])], 64))])]);
		};
	}
});
// src/platform/assets/components/VideoHelpDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$9 = { class: "relative" };
var _hoisted_2$6 = ["aria-label", "src"];
// src/platform/assets/components/VideoHelpDialog.vue
var VideoHelpDialog_default = /* @__PURE__ */ defineComponent({
	__name: "VideoHelpDialog",
	props: /*@__PURE__*/ mergeModels({
		videoUrl: {},
		ariaLabel: { default: "Help video" }
	}, {
		"modelValue": {
			type: Boolean,
			required: true
		},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const isVisible = useModel(__props, "modelValue");
		function onEscapeKeyDown(event) {
			event.preventDefault();
			event.stopPropagation();
			isVisible.value = false;
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Dialog_default), {
				open: isVisible.value,
				"onUpdate:open": _cache[1] || (_cache[1] = ($event) => isVisible.value = $event)
			}, {
				default: withCtx(() => [createVNode(unref(DialogPortal_default), null, {
					default: withCtx(() => [createVNode(unref(DialogOverlay_default)), createVNode(unref(DialogContent_default), {
						size: "full",
						class: "border-0 bg-transparent p-0 shadow-none",
						"aria-label": __props.ariaLabel,
						onEscapeKeyDown
					}, {
						default: withCtx(() => [createVNode(unref(VisuallyHidden_default), { "as-child": "" }, {
							default: withCtx(() => [createVNode(unref(DialogTitle_default), null, {
								default: withCtx(() => [createTextVNode(toDisplayString(__props.ariaLabel), 1)]),
								_: 1
							})]),
							_: 1
						}), createBaseVNode("div", _hoisted_1$9, [createVNode(unref(Button_default), {
							variant: "textonly",
							size: "icon",
							class: "absolute top-4 right-6 z-10",
							"aria-label": _ctx.$t("g.close"),
							onClick: _cache[0] || (_cache[0] = ($event) => isVisible.value = false)
						}, {
							default: withCtx(() => [..._cache[2] || (_cache[2] = [createBaseVNode("i", { class: "icon-[lucide--x] size-3.5" }, null, -1)])]),
							_: 1
						}, 8, ["aria-label"]), createBaseVNode("video", {
							autoplay: "",
							muted: "",
							loop: "",
							"aria-label": __props.ariaLabel,
							class: "w-full rounded-lg",
							src: __props.videoUrl
						}, toDisplayString(_ctx.$t("g.videoFailedToLoad")), 9, _hoisted_2$6)])]),
						_: 1
					}, 8, ["aria-label"])]),
					_: 1
				})]),
				_: 1
			}, 8, ["open"]);
		};
	}
});
// src/platform/assets/components/UploadModelFooter.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$8 = { class: "flex w-full justify-end gap-2" };
var _hoisted_2$5 = {
	key: 0,
	class: "mr-auto flex items-center gap-2"
};
var _hoisted_3$2 = { key: 3 };
// src/platform/assets/components/UploadModelFooter.vue
var UploadModelFooter_default = /* @__PURE__ */ defineComponent({
	__name: "UploadModelFooter",
	props: {
		currentStep: {},
		isFetchingMetadata: { type: Boolean },
		isUploading: { type: Boolean },
		canFetchMetadata: { type: Boolean },
		canUploadModel: { type: Boolean },
		uploadStatus: {},
		canImportAnother: {
			type: Boolean,
			default: true
		},
		linkImport: {
			type: Boolean,
			default: true
		}
	},
	emits: [
		"back",
		"fetchMetadata",
		"upload",
		"close",
		"importAnother"
	],
	setup(__props, { emit: __emit }) {
		const showCivitaiHelp = ref(false);
		const showHuggingFaceHelp = ref(false);
		const emit = __emit;
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$8, [
				__props.currentStep === 1 && __props.linkImport ? (openBlock(), createElementBlock("div", _hoisted_2$5, [
					_cache[12] || (_cache[12] = createBaseVNode("i", { class: "icon-[lucide--circle-question-mark] text-muted-foreground" }, null, -1)),
					createVNode(unref(Button_default), {
						variant: "muted-textonly",
						size: "sm",
						"data-attr": "upload-model-step1-help-civitai",
						onClick: _cache[0] || (_cache[0] = ($event) => showCivitaiHelp.value = true)
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("assetBrowser.providerCivitai")), 1)]),
						_: 1
					}),
					createVNode(unref(Button_default), {
						variant: "muted-textonly",
						size: "sm",
						"data-attr": "upload-model-step1-help-huggingface",
						onClick: _cache[1] || (_cache[1] = ($event) => showHuggingFaceHelp.value = true)
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("assetBrowser.providerHuggingFace")), 1)]),
						_: 1
					})
				])) : createCommentVNode("", true),
				__props.currentStep === 1 ? (openBlock(), createBlock(unref(Button_default), {
					key: 1,
					variant: "muted-textonly",
					size: "lg",
					"data-attr": "upload-model-step1-cancel-button",
					disabled: __props.isFetchingMetadata || __props.isUploading,
					onClick: _cache[2] || (_cache[2] = ($event) => emit("close"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.cancel")), 1)]),
					_: 1
				}, 8, ["disabled"])) : createCommentVNode("", true),
				__props.currentStep !== 1 && __props.currentStep !== 3 ? (openBlock(), createBlock(unref(Button_default), {
					key: 2,
					variant: "muted-textonly",
					size: "lg",
					"data-attr": `upload-model-step${__props.currentStep}-back-button`,
					disabled: __props.isFetchingMetadata || __props.isUploading,
					onClick: _cache[3] || (_cache[3] = ($event) => emit("back"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.back")), 1)]),
					_: 1
				}, 8, ["data-attr", "disabled"])) : (openBlock(), createElementBlock("span", _hoisted_3$2)),
				__props.currentStep === 1 && __props.linkImport ? (openBlock(), createBlock(unref(Button_default), {
					key: 4,
					variant: "secondary",
					size: "lg",
					"data-attr": "upload-model-step1-continue-button",
					disabled: !__props.canFetchMetadata || __props.isFetchingMetadata,
					onClick: _cache[4] || (_cache[4] = ($event) => emit("fetchMetadata"))
				}, {
					default: withCtx(() => [__props.isFetchingMetadata ? (openBlock(), createBlock(Loader_default, { key: 0 })) : createCommentVNode("", true), createBaseVNode("span", null, toDisplayString(_ctx.$t("g.continue")), 1)]),
					_: 1
				}, 8, ["disabled"])) : __props.currentStep === 2 ? (openBlock(), createBlock(unref(Button_default), {
					key: 5,
					variant: "secondary",
					size: "lg",
					"data-attr": "upload-model-step2-confirm-button",
					disabled: !__props.canUploadModel || __props.isUploading,
					onClick: _cache[5] || (_cache[5] = ($event) => emit("upload"))
				}, {
					default: withCtx(() => [__props.isUploading ? (openBlock(), createBlock(Loader_default, { key: 0 })) : createCommentVNode("", true), createBaseVNode("span", null, toDisplayString(_ctx.$t("assetBrowser.upload")), 1)]),
					_: 1
				}, 8, ["disabled"])) : __props.currentStep === 3 && (__props.uploadStatus === "success" || __props.uploadStatus === "processing") ? (openBlock(), createElementBlock(Fragment, { key: 6 }, [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "lg",
					"data-attr": "upload-model-step3-import-another-button",
					disabled: !__props.canImportAnother,
					onClick: _cache[6] || (_cache[6] = ($event) => emit("importAnother"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("assetBrowser.importAnother")), 1)]),
					_: 1
				}, 8, ["disabled"]), createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					"data-attr": "upload-model-step3-finish-button",
					onClick: _cache[7] || (_cache[7] = ($event) => emit("close"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.uploadStatus === "processing" ? _ctx.$t("g.close") : _ctx.$t("assetBrowser.finish")), 1)]),
					_: 1
				})], 64)) : __props.currentStep === 3 && __props.uploadStatus === "error" ? (openBlock(), createElementBlock(Fragment, { key: 7 }, [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "lg",
					"data-attr": "upload-model-step3-back-button",
					onClick: _cache[8] || (_cache[8] = ($event) => emit("back"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.back")), 1)]),
					_: 1
				}), createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					"data-attr": "upload-model-step3-close-button",
					onClick: _cache[9] || (_cache[9] = ($event) => emit("close"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.close")), 1)]),
					_: 1
				})], 64)) : createCommentVNode("", true),
				createVNode(VideoHelpDialog_default, {
					modelValue: showCivitaiHelp.value,
					"onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => showCivitaiHelp.value = $event),
					"video-url": "https://media.comfy.org/compressed_768/civitai_howto.webm",
					"aria-label": _ctx.$t("assetBrowser.uploadModelHelpVideo")
				}, null, 8, ["modelValue", "aria-label"]),
				createVNode(VideoHelpDialog_default, {
					modelValue: showHuggingFaceHelp.value,
					"onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => showHuggingFaceHelp.value = $event),
					"video-url": "https://media.comfy.org/byom/huggingfacehowto.mp4",
					"aria-label": _ctx.$t("assetBrowser.uploadModelHelpVideo")
				}, null, 8, ["modelValue", "aria-label"])
			]);
		};
	}
});
// src/platform/assets/components/UploadModelProgress.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$7 = {
	key: 0,
	class: "flex flex-col gap-2"
};
var _hoisted_2$4 = { class: "m-0 font-bold" };
var _hoisted_3$1 = { class: "m-0" };
var _hoisted_4$1 = { class: "flex items-center gap-3 rounded-lg bg-secondary p-4" };
var _hoisted_5$1 = ["src", "alt"];
var _hoisted_6$1 = { class: "flex min-w-0 flex-1 flex-col items-start justify-center gap-1" };
var _hoisted_7$1 = { class: "m-0 w-full truncate text-foreground" };
var _hoisted_8$1 = { class: "m-0" };
var _hoisted_9$1 = {
	key: 1,
	class: "flex flex-col gap-2"
};
var _hoisted_10$1 = { class: "m-0 font-bold" };
var _hoisted_11$1 = { class: "m-0" };
var _hoisted_12$1 = { class: "flex items-center gap-3 rounded-lg bg-secondary p-4" };
var _hoisted_13$1 = ["src", "alt"];
var _hoisted_14$1 = { class: "flex min-w-0 flex-1 flex-col items-start justify-center gap-1" };
var _hoisted_15 = { class: "m-0 w-full truncate text-foreground" };
var _hoisted_16 = { class: "m-0" };
var _hoisted_17 = {
	key: 2,
	class: "flex flex-1 flex-col items-center justify-center gap-6"
};
var _hoisted_18 = {
	key: 0,
	class: "flex max-w-2xl flex-col gap-3 text-center"
};
var _hoisted_19 = { class: "m-0 font-bold" };
var _hoisted_20 = {
	key: 1,
	class: "text-center"
};
var _hoisted_21 = { class: "m-0 font-bold" };
var _hoisted_22 = {
	key: 0,
	class: "mb-0"
};
// src/platform/assets/components/UploadModelProgress.vue
var UploadModelProgress_default = /* @__PURE__ */ defineComponent({
	__name: "UploadModelProgress",
	props: {
		result: {},
		error: {},
		metadata: {},
		modelType: {},
		previewImage: {},
		typeMismatch: {}
	},
	setup(__props) {
		const { t } = useI18n();
		const isTypeMismatchError = computed(() => __props.typeMismatch != null);
		const actualModelTypeLabel = computed(() => __props.typeMismatch?.importedModelTypeLabel ?? t("assetBrowser.missingModelImportUnknownType"));
		return (_ctx, _cache) => {
			const _component_i18n_t = resolveComponent("i18n-t");
			return openBlock(), createElementBlock("div", { class: normalizeClass(unref(cn)("flex flex-1 flex-col gap-6 text-sm text-muted-foreground", isTypeMismatchError.value && "min-h-full justify-center")) }, [__props.result === "processing" ? (openBlock(), createElementBlock("div", _hoisted_1$7, [
				createBaseVNode("p", _hoisted_2$4, toDisplayString(_ctx.$t("assetBrowser.processingModel")), 1),
				createBaseVNode("p", _hoisted_3$1, toDisplayString(_ctx.$t("assetBrowser.processingModelDescription")), 1),
				createBaseVNode("div", _hoisted_4$1, [__props.previewImage ? (openBlock(), createElementBlock("img", {
					key: 0,
					src: __props.previewImage,
					alt: __props.metadata?.filename || __props.metadata?.name || "Model preview",
					class: "size-14 shrink-0 rounded-sm object-cover"
				}, null, 8, _hoisted_5$1)) : createCommentVNode("", true), createBaseVNode("div", _hoisted_6$1, [createBaseVNode("p", _hoisted_7$1, toDisplayString(__props.metadata?.filename || __props.metadata?.name), 1), createBaseVNode("p", _hoisted_8$1, toDisplayString(__props.modelType), 1)])])
			])) : __props.result === "success" ? (openBlock(), createElementBlock("div", _hoisted_9$1, [
				createBaseVNode("p", _hoisted_10$1, toDisplayString(_ctx.$t("assetBrowser.modelUploaded")), 1),
				createBaseVNode("p", _hoisted_11$1, toDisplayString(_ctx.$t("assetBrowser.findInLibrary", { type: __props.modelType })), 1),
				createBaseVNode("div", _hoisted_12$1, [__props.previewImage ? (openBlock(), createElementBlock("img", {
					key: 0,
					src: __props.previewImage,
					alt: __props.metadata?.filename || __props.metadata?.name || "Model preview",
					class: "size-14 shrink-0 rounded-sm object-cover"
				}, null, 8, _hoisted_13$1)) : createCommentVNode("", true), createBaseVNode("div", _hoisted_14$1, [createBaseVNode("p", _hoisted_15, toDisplayString(__props.metadata?.filename || __props.metadata?.name), 1), createBaseVNode("p", _hoisted_16, toDisplayString(__props.modelType), 1)])])
			])) : __props.result === "error" ? (openBlock(), createElementBlock("div", _hoisted_17, [createBaseVNode("i", {
				"aria-hidden": "true",
				class: normalizeClass(["text-destructive", __props.typeMismatch ? "icon-[lucide--circle-alert] size-12" : "icon-[lucide--x-circle] size-16"])
			}, null, 2), __props.typeMismatch ? (openBlock(), createElementBlock("div", _hoisted_18, [
				createBaseVNode("p", _hoisted_19, toDisplayString(_ctx.$t("assetBrowser.missingModelImportTypeMismatchTitle")), 1),
				createVNode(_component_i18n_t, {
					keypath: "assetBrowser.missingModelImportTypeMismatchAlreadyImported",
					tag: "p",
					class: "m-0 text-sm text-muted-foreground"
				}, {
					actual: withCtx(() => [createBaseVNode("span", null, toDisplayString(actualModelTypeLabel.value), 1)]),
					_: 1
				}),
				createVNode(_component_i18n_t, {
					keypath: "assetBrowser.missingModelImportTypeMismatchRequired",
					tag: "p",
					class: "m-0 text-sm text-muted-foreground"
				}, {
					required: withCtx(() => [createBaseVNode("span", null, toDisplayString(__props.typeMismatch.requiredModelTypeLabel), 1)]),
					_: 1
				}),
				createVNode(_component_i18n_t, {
					keypath: "assetBrowser.missingModelImportTypeMismatchNextAction",
					tag: "p",
					class: "m-0 text-sm text-foreground"
				}, {
					required: withCtx(() => [createBaseVNode("span", null, toDisplayString(__props.typeMismatch.requiredModelTypeLabel), 1)]),
					_: 1
				})
			])) : (openBlock(), createElementBlock("div", _hoisted_20, [createBaseVNode("p", _hoisted_21, toDisplayString(_ctx.$t("assetBrowser.uploadFailed")), 1), __props.error ? (openBlock(), createElementBlock("p", _hoisted_22, toDisplayString(__props.error), 1)) : createCommentVNode("", true)]))])) : createCommentVNode("", true)], 2);
		};
	}
});
// src/platform/assets/components/UploadModelUrlInput.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$6 = { class: "flex h-full flex-col justify-between gap-6 text-sm" };
var _hoisted_2$3 = { class: "flex flex-col gap-6" };
var _hoisted_3 = { class: "flex flex-col gap-2" };
var _hoisted_4 = { class: "m-0" };
var _hoisted_5 = { class: "m-0 text-muted-foreground" };
var _hoisted_6 = { class: "mt-2 inline-flex flex-wrap items-center gap-1" };
var _hoisted_7 = { class: "inline-flex items-center gap-1" };
var _hoisted_8 = ["alt"];
var _hoisted_9 = { class: "inline-flex items-center gap-1" };
var _hoisted_10 = ["alt"];
var _hoisted_11 = { class: "flex flex-col gap-2" };
var _hoisted_12 = {
	key: 0,
	class: "text-destructive"
};
var _hoisted_13 = {
	key: 0,
	class: "flex flex-col gap-6 text-muted-foreground"
};
var _hoisted_14 = { key: 0 };
var civitaiIcon = "/assets/images/civitai.svg";
var civitaiUrl = "https://civitai.com/models";
var huggingFaceIcon = "/assets/images/hf-logo.svg";
var huggingFaceUrl = "https://huggingface.co";
// src/platform/assets/components/UploadModelUrlInput.vue
var UploadModelUrlInput_default = /* @__PURE__ */ defineComponent({
	__name: "UploadModelUrlInput",
	props: {
		modelValue: {},
		error: {},
		linkImport: {
			type: Boolean,
			default: true
		}
	},
	emits: ["update:modelValue"],
	setup(__props, { emit: __emit }) {
		const { flags } = useFeatureFlags();
		const settingsDialog = useSettingsDialog();
		const showSecretsHint = computed(() => flags.userSecretsEnabled);
		function openSecretsSettings() {
			settingsDialog.show("secrets");
		}
		const emit = __emit;
		const url = computed({
			get: () => __props.modelValue,
			set: (value) => emit("update:modelValue", value)
		});
		return (_ctx, _cache) => {
			const _component_i18n_t = resolveComponent("i18n-t");
			return openBlock(), createElementBlock("div", _hoisted_1$6, [createBaseVNode("div", _hoisted_2$3, [__props.linkImport ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [createBaseVNode("div", _hoisted_3, [createBaseVNode("p", _hoisted_4, toDisplayString(_ctx.$t("assetBrowser.uploadModelDescription1Generic")), 1), createBaseVNode("div", null, [createBaseVNode("p", _hoisted_5, toDisplayString(_ctx.$t("assetBrowser.uploadModelDescription2Generic")), 1), createBaseVNode("span", _hoisted_6, [createBaseVNode("span", _hoisted_7, [
				createBaseVNode("img", {
					src: civitaiIcon,
					alt: _ctx.$t("assetBrowser.providerCivitai"),
					class: "size-4"
				}, null, 8, _hoisted_8),
				createBaseVNode("a", {
					href: civitaiUrl,
					target: "_blank",
					rel: "noopener noreferrer",
					class: "text-muted-foreground underline"
				}, toDisplayString(_ctx.$t("assetBrowser.providerCivitai")), 1),
				_cache[1] || (_cache[1] = createBaseVNode("span", null, ",", -1))
			]), createBaseVNode("span", _hoisted_9, [createBaseVNode("img", {
				src: huggingFaceIcon,
				alt: _ctx.$t("assetBrowser.providerHuggingFace"),
				class: "size-4"
			}, null, 8, _hoisted_10), createBaseVNode("a", {
				href: huggingFaceUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				class: "text-muted-foreground underline"
			}, toDisplayString(_ctx.$t("assetBrowser.providerHuggingFace")), 1)])])])]), createBaseVNode("div", _hoisted_11, [createVNode(unref(Input_default), {
				modelValue: url.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => url.value = $event),
				autofocus: "",
				placeholder: _ctx.$t("assetBrowser.genericLinkPlaceholder"),
				"data-attr": "upload-model-step1-url-input"
			}, null, 8, ["modelValue", "placeholder"]), __props.error ? (openBlock(), createElementBlock("p", _hoisted_12, toDisplayString(__props.error), 1)) : createCommentVNode("", true)])], 64)) : createCommentVNode("", true), renderSlot(_ctx.$slots, "default")]), __props.linkImport ? (openBlock(), createElementBlock("div", _hoisted_13, [showSecretsHint.value ? (openBlock(), createElementBlock("div", _hoisted_14, [createVNode(_component_i18n_t, {
				keypath: "assetBrowser.apiKeyHint",
				tag: "span"
			}, {
				link: withCtx(() => [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "unset",
					class: "p-0 underline",
					onClick: openSecretsSettings
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("assetBrowser.apiKeyHintLink")), 1)]),
					_: 1
				})]),
				_: 1
			})])) : createCommentVNode("", true), createBaseVNode("div", null, toDisplayString(_ctx.$t("assetBrowser.uploadModelHelpFooterText")), 1)])) : createCommentVNode("", true)]);
		};
	}
});
// src/platform/workspace/api/fileSha256.ts
var CHUNK_BYTES = 4194304;
var K = new Uint32Array([
	1116352408,
	1899447441,
	3049323471,
	3921009573,
	961987163,
	1508970993,
	2453635748,
	2870763221,
	3624381080,
	310598401,
	607225278,
	1426881987,
	1925078388,
	2162078206,
	2614888103,
	3248222580,
	3835390401,
	4022224774,
	264347078,
	604807628,
	770255983,
	1249150122,
	1555081692,
	1996064986,
	2554220882,
	2821834349,
	2952996808,
	3210313671,
	3336571891,
	3584528711,
	113926993,
	338241895,
	666307205,
	773529912,
	1294757372,
	1396182291,
	1695183700,
	1986661051,
	2177026350,
	2456956037,
	2730485921,
	2820302411,
	3259730800,
	3345764771,
	3516065817,
	3600352804,
	4094571909,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	1322822218,
	1537002063,
	1747873779,
	1955562222,
	2024104815,
	2227730452,
	2361852424,
	2428436474,
	2756734187,
	3204031479,
	3329325298
]);
var INITIAL_STATE = [
	1779033703,
	3144134277,
	1013904242,
	2773480762,
	1359893119,
	2600822924,
	528734635,
	1541459225
];
function rotr(x, n) {
	return x >>> n | x << 32 - n;
}
function compressBlocks(state, words, bytes, end) {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	for (let offset = 0; offset < end; offset += 64) {
		for (let i = 0; i < 16; i++) words[i] = view.getUint32(offset + i * 4);
		for (let i = 16; i < 64; i++) {
			const w15 = words[i - 15];
			const w2 = words[i - 2];
			const s0 = rotr(w15, 7) ^ rotr(w15, 18) ^ w15 >>> 3;
			const s1 = rotr(w2, 17) ^ rotr(w2, 19) ^ w2 >>> 10;
			words[i] = words[i - 16] + s0 + words[i - 7] + s1 | 0;
		}
		let [a, b, c, d, e, f, g, h] = state;
		for (let i = 0; i < 64; i++) {
			const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
			const t1 = h + s1 + (e & f ^ ~e & g) + K[i] + words[i] | 0;
			const t2 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
			h = g;
			g = f;
			f = e;
			e = d + t1 | 0;
			d = c;
			c = b;
			b = a;
			a = t1 + t2 | 0;
		}
		for (const [i, value] of [
			a,
			b,
			c,
			d,
			e,
			f,
			g,
			h
		].entries()) state[i] += value;
	}
}
async function fileSha256(file, signal) {
	const state = Uint32Array.from(INITIAL_STATE);
	const words = /* @__PURE__ */ new Uint32Array(64);
	let rest = /* @__PURE__ */ new Uint8Array(0);
	for (let start = 0; start < file.size; start += CHUNK_BYTES) {
		const chunk = file.slice(start, start + CHUNK_BYTES);
		const bytes = new Uint8Array(await chunk.arrayBuffer());
		if (signal?.aborted) return void 0;
		const whole = bytes.length - bytes.length % 64;
		compressBlocks(state, words, bytes, whole);
		rest = bytes.subarray(whole);
	}
	const last = new Uint8Array(rest.length < 56 ? 64 : 128);
	last.set(rest);
	last[rest.length] = 128;
	const view = new DataView(last.buffer);
	view.setUint32(last.length - 8, Math.floor(file.size / 2 ** 29));
	view.setUint32(last.length - 4, file.size * 8 >>> 0);
	compressBlocks(state, words, last, last.length);
	return Array.from(state, (word) => word.toString(16).padStart(8, "0")).join("");
}
// src/platform/workspace/api/deploymentModelUploadApi.ts
var PARALLEL_PUTS = 8;
var PUT_ATTEMPTS = 3;
var LINK_RENEW_MARGIN_MS = 6e4;
var LIST_POLL_MS = 3e3;
var JOIN_ATTEMPTS = 2;
function putPiece(url, body, signal, onProgress) {
	return new Promise((resolve) => {
		const request = new XMLHttpRequest();
		const abort = () => request.abort();
		request.upload.onprogress = (event) => onProgress(event.loaded);
		request.onload = () => resolve(request.status);
		request.onerror = request.ontimeout = request.onabort = () => resolve(0);
		request.onloadend = () => signal.removeEventListener("abort", abort);
		if (signal.aborted) return resolve(0);
		signal.addEventListener("abort", abort, { once: true });
		request.open("PUT", url);
		request.setRequestHeader("x-goog-if-generation-match", "0");
		request.send(body);
	});
}
async function putPieces(file, parts, renew, { signal, onProgress }) {
	const links = new Map(parts.map((part) => [part.partNumber, part]));
	const queue = [...links.keys()];
	const sent = /* @__PURE__ */ new Map();
	const halt = new AbortController();
	const forwardAbort = () => halt.abort();
	signal.addEventListener("abort", forwardAbort, { once: true });
	let renewing;
	let stopped;
	function report(partNumber, bytes) {
		sent.set(partNumber, bytes);
		onProgress(sum([...sent.values()]));
	}
	function renewLinks() {
		renewing ??= renew().then((fresh) => {
			for (const part of fresh) links.set(part.partNumber, part);
			return new Set(fresh.map((part) => part.partNumber));
		}).finally(() => {
			renewing = void 0;
		});
		return renewing;
	}
	async function linkFor(partNumber, renewNow) {
		const link = links.get(partNumber);
		const expiring = !link || Date.parse(link.expiresAt) - Date.now() < LINK_RENEW_MARGIN_MS;
		if (!renewNow && !expiring) return link;
		return (await renewLinks()).has(partNumber) ? links.get(partNumber) : void 0;
	}
	function putLink(partNumber, link) {
		const { offsetBytes, sizeBytes } = link;
		const piece = file.slice(offsetBytes, offsetBytes + sizeBytes);
		return putPiece(link.uploadUrl, piece, halt.signal, (loaded) => report(partNumber, loaded));
	}
	async function sendPiece(partNumber) {
		let status = 0;
		for (let attempt = 0; attempt < PUT_ATTEMPTS && !halt.signal.aborted; attempt++) {
			const link = await linkFor(partNumber, attempt > 0);
			status = link ? await putLink(partNumber, link) : 200;
			if (status >= 200 && status < 300) {
				report(partNumber, links.get(partNumber)?.sizeBytes ?? 0);
				return;
			}
			report(partNumber, 0);
		}
		return status;
	}
	async function worker() {
		for (let next = queue.shift(); next !== void 0 && !halt.signal.aborted; next = queue.shift()) {
			const status = await sendPiece(next);
			if (status === void 0) continue;
			stopped ??= `storage ${status}`;
			halt.abort();
		}
	}
	try {
		await Promise.all(Array.from({ length: PARALLEL_PUTS }, worker));
	} finally {
		signal.removeEventListener("abort", forwardAbort);
		halt.abort();
	}
	return stopped;
}
function removeModel({ workspaceId, deploymentId }, modelId) {
	return workspaceApi.removeDeploymentModel(workspaceId, deploymentId, modelId).then(() => true, () => false);
}
function isRefusal(cause) {
	return cause instanceof WorkspaceApiError && cause.status === 409;
}
function stoppedBy(cause, signal) {
	if (signal.aborted) return {
		ok: false,
		reason: "cancelled"
	};
	if (isRefusal(cause)) return {
		ok: false,
		reason: "refused",
		message: cause.message
	};
	return {
		ok: false,
		reason: "failed",
		cause
	};
}
async function joinPieces({ workspaceId, deploymentId }, blobId, signal) {
	for (let attempt = 0; attempt < JOIN_ATTEMPTS && !signal.aborted; attempt++) try {
		await workspaceApi.completeDeploymentModelUpload(workspaceId, deploymentId, blobId, signal);
		return;
	} catch (cause) {
		if (isRefusal(cause)) return stoppedBy(cause, signal);
	}
	return signal.aborted ? {
		ok: false,
		reason: "cancelled"
	} : void 0;
}
async function sendPieces(file, target, upload, options) {
	const { workspaceId, deploymentId } = target;
	const { signal } = options;
	options.onSending();
	try {
		const stopped = await putPieces(file, upload.parts, () => workspaceApi.refreshDeploymentModelUploadParts(workspaceId, deploymentId, upload.blobId, signal), options);
		if (signal.aborted) return {
			ok: false,
			reason: "cancelled"
		};
		if (stopped) return {
			ok: false,
			reason: "failed",
			cause: stopped
		};
	} catch (cause) {
		return stoppedBy(cause, signal);
	}
	return joinPieces(target, upload.blobId, signal);
}
async function removeAfter(target, modelId, stopped) {
	return await removeModel(target, modelId) ? {
		...stopped,
		modelId
	} : {
		...stopped,
		modelId,
		stillListed: true
	};
}
async function createUpload(file, { workspaceId, deploymentId }, { signal, freshUpload }) {
	const sha256 = await fileSha256(file, signal);
	if (sha256 === void 0) return {
		ok: false,
		reason: "cancelled"
	};
	const { blobId, deduplicated, parts } = await workspaceApi.createDeploymentModelUpload(workspaceId, deploymentId, {
		filename: file.name,
		sizeBytes: file.size,
		sha256,
		parts: true,
		reuse: !freshUpload
	}, signal);
	if (deduplicated) return {
		ok: true,
		blobId
	};
	if (!parts?.length) return {
		ok: false,
		reason: "failed",
		cause: "upload has no pieces"
	};
	return {
		ok: true,
		blobId,
		parts
	};
}
async function fillUpload(file, target, { blobId, parts }, options) {
	if (options.signal.aborted) return {
		ok: false,
		reason: "cancelled"
	};
	if (!parts) return void 0;
	return sendPieces(file, target, {
		blobId,
		parts
	}, options);
}
async function addToDeployment(file, target, options) {
	const created = await createUpload(file, target, options);
	if (!created.ok) return created;
	const added = await workspaceApi.addDeploymentModel(target.workspaceId, target.deploymentId, {
		blobId: created.blobId,
		type: options.type
	});
	if (added === "notOn") return {
		ok: false,
		reason: "notOn"
	};
	const stopped = await fillUpload(file, target, created, options);
	if (!stopped) return {
		ok: true,
		modelId: added.id
	};
	if (!created.parts) return {
		...stopped,
		mayBeListed: true
	};
	return removeAfter(target, added.id, stopped);
}
async function uploadModelToDeployment(file, target, options) {
	try {
		return await addToDeployment(file, target, options);
	} catch (cause) {
		return stoppedBy(cause, options.signal);
	}
}
function pause(ms, signal) {
	return new Promise((resolve) => {
		if (signal.aborted) return resolve();
		const done = () => {
			clearTimeout(timer);
			signal.removeEventListener("abort", done);
			resolve();
		};
		const timer = setTimeout(done, ms);
		signal.addEventListener("abort", done, { once: true });
	});
}
async function readOnce({ workspaceId, deploymentId }, modelId, signal, answer) {
	const models = await workspaceApi.listDeploymentModels(workspaceId, deploymentId, signal).catch(() => void 0);
	if (signal.aborted || !models) return void 0;
	return answer(models.find((model) => model.id === modelId));
}
async function readModel(target, modelId, signal, answer) {
	while (!signal.aborted) {
		const settled = await readOnce(target, modelId, signal, answer);
		if (settled !== void 0) return settled;
		await pause(LIST_POLL_MS, signal);
	}
}
function readiness(entry) {
	if (!entry || entry.status === "removing") return "gone";
	if (entry.status === "ready") return "ready";
	if (entry.status === "failed") return "failed";
}
function waitForDeploymentModel(target, modelId, signal) {
	return readModel(target, modelId, signal, readiness);
}
async function clearDeploymentModel(target, modelId, signal) {
	const removed = await removeModel(target, modelId);
	return await readModel(target, modelId, signal, (entry) => {
		if (!entry) return true;
		return removed ? void 0 : false;
	}) === true;
}
var deploymentModelUploadApi = {
	uploadModelToDeployment,
	waitForDeploymentModel,
	clearDeploymentModel
};
// src/platform/assets/composables/useUploadModelFile.ts
var DEFAULT_MODEL_TYPE = "loras";
var ADDING_WAIT_MS = 36e5;
var FAILURE_COPY = {
	accessDenied: "assetBrowser.fileUpload.accessDenied",
	cancelled: "assetBrowser.fileUpload.cancelled",
	featureDisabled: "assetBrowser.fileUpload.featureDisabled",
	sessionExpired: "assetBrowser.fileUpload.sessionExpired",
	unsupportedFile: "assetBrowser.fileUpload.notSafetensors",
	unsupportedType: "assetBrowser.fileUpload.unsupportedType",
	privateModelsDisabled: "assetBrowser.fileUpload.privateModelsDisabled",
	planUnavailable: "assetBrowser.fileUpload.planUnavailable",
	notOn: "assetBrowser.fileUpload.deploymentModelsOff"
};
/**
* Uploads one model file into the workspace library or onto the booted
* deployment, with its type, destination, progress and cancel.
*/
function useUploadModelFile(initialDestination = "library") {
	const { t } = useI18n();
	const { flags } = useFeatureFlags();
	const downloads = useAssetDownloadStore();
	const deploymentPick = useDeploymentPickStore();
	const workspaceStore = useTeamWorkspaceStore();
	const { modelTypes, fetchModelTypes } = useModelTypes();
	const uploadFolders = computed(() => flags.modelUploadFolders);
	const deploymentFolders = computed(() => modelTypes.value.map(({ value }) => value));
	const isAvailable = computed(() => uploadFolders.value.length > 0);
	const deploymentTarget = computed(() => {
		const deploymentId = deploymentPick.bootDeployment?.deployment_id;
		const workspaceId = workspaceStore.workspaceId;
		return deploymentId && workspaceId ? {
			workspaceId,
			deploymentId
		} : void 0;
	});
	const canChooseDestination = computed(() => deploymentTarget.value !== void 0);
	const destination = ref(initialDestination);
	const goesToDeployment = computed(() => canChooseDestination.value && destination.value === "deployment");
	const typeFolders = computed(() => goesToDeployment.value ? deploymentFolders.value : uploadFolders.value);
	function defaultModelType() {
		return typeFolders.value.includes(DEFAULT_MODEL_TYPE) ? DEFAULT_MODEL_TYPE : typeFolders.value[0] ?? "";
	}
	const state = shallowRef({ status: "idle" });
	const modelType = ref(defaultModelType());
	watch(typeFolders, (folders) => {
		if (!folders.includes(modelType.value)) modelType.value = defaultModelType();
	});
	fetchModelTypes();
	let controller;
	let task;
	let stopTaskWatch;
	let generation = 0;
	function stopFollowing() {
		stopTaskWatch?.();
		stopTaskWatch = void 0;
		task = void 0;
	}
	function stop() {
		generation++;
		controller?.abort();
		stopFollowing();
	}
	onScopeDispose(stop);
	function choose(file) {
		stop();
		if (!isSupportedModelFileName(file.name)) {
			state.value = {
				status: "idle",
				error: t("assetBrowser.fileUpload.notSafetensors")
			};
			return;
		}
		modelType.value = defaultModelType();
		state.value = {
			status: "chosen",
			file
		};
	}
	function failureText(failure) {
		const copy = FAILURE_COPY[failure.reason];
		if (copy) return t(copy);
		return failure.message ?? t("assetBrowser.fileUpload.failed");
	}
	function progressRow(taskId) {
		return downloads.downloadList.find((d) => d.taskId === taskId);
	}
	function taskOutcome(followed) {
		const { status, file, id: taskId } = followed;
		if (status === "completed") return {
			status: "done",
			file,
			modelType: followed.modelType
		};
		if (status === "failed") return {
			status: "failed",
			file,
			taskId,
			error: followed.error || t("assetBrowser.fileUpload.failed")
		};
		if (status && isDownloadCancelled(status)) return {
			status: "failed",
			file,
			taskId,
			error: t("assetBrowser.fileUpload.cancelled")
		};
	}
	function heldBack(followed, error) {
		const outcome = taskOutcome(followed);
		if (outcome?.status === "done") return outcome;
		return {
			status: "failed",
			file: followed.file,
			taskId: followed.id,
			error
		};
	}
	function watchTask(followed) {
		return watch(() => {
			if (downloads.lastCompletedDownload?.taskId === followed.id) return {
				status: "completed",
				error: void 0
			};
			const row = progressRow(followed.id);
			return {
				status: row?.status,
				error: row?.error
			};
		}, ({ status, error }) => {
			if (!status || followed.status === "completed") return;
			if (status === followed.status && error === followed.error) return;
			followed.status = status;
			followed.error = error;
			const outcome = taskOutcome(followed);
			if (task === followed && state.value.status !== "stopping" && outcome) state.value = outcome;
		}, {
			immediate: true,
			flush: "sync"
		});
	}
	function followTask(taskId, file, type) {
		downloads.trackDownload(taskId, type, file.name, { source: "upload" });
		state.value = {
			status: "saving",
			file
		};
		const followed = {
			id: taskId,
			file,
			modelType: type
		};
		task = followed;
		stopTaskWatch = watchTask(followed);
	}
	function cancellationSettled(taskId, signal) {
		const pending = () => progressRow(taskId)?.status === "cancellation_pending";
		if (signal.aborted || !pending()) return Promise.resolve();
		return new Promise((resolve) => {
			const settle = () => {
				unwatch();
				signal.removeEventListener("abort", settle);
				resolve();
			};
			const unwatch = watch(pending, (stillPending) => {
				if (!stillPending) settle();
			});
			signal.addEventListener("abort", settle);
		});
	}
	function hasStopped(followed) {
		return followed.status === "cancelled" || followed.status === "failed";
	}
	function followedTaskOf(previous) {
		return previous.status === "failed" && previous.taskId === task?.id ? task : void 0;
	}
	async function requestStop(followed, signal) {
		if (!progressRow(followed.id)) downloads.trackDownload(followed.id, followed.modelType, followed.file.name, { source: "upload" });
		const cancelled = await downloads.cancelDownload(followed.id);
		if (!cancelled.ok) {
			reportError(cancelled.error, {
				surface: "assets",
				errorType: "asset_download_cancellation_failure",
				level: "warning"
			});
			return false;
		}
		await cancellationSettled(followed.id, signal);
		return true;
	}
	async function settleFollowedTask(followed, run, signal) {
		if (followed.status === "cancelled") return true;
		state.value = {
			status: "stopping",
			file: followed.file
		};
		const requested = await requestStop(followed, signal);
		if (run !== generation) return false;
		if (signal.aborted) {
			state.value = heldBack(followed, t("assetBrowser.fileUpload.cancelled"));
			return false;
		}
		if (requested && hasStopped(followed)) return true;
		state.value = heldBack(followed, t("assetBrowser.fileUpload.notStopped"));
		return false;
	}
	function beginAttempt() {
		generation++;
		controller?.abort();
		controller = new AbortController();
		return {
			run: generation,
			signal: controller.signal
		};
	}
	function progressHandlers(run, signal, file) {
		let sampleTime = performance.now();
		let sampleBytes = 0;
		const isCurrent = () => run === generation && !signal.aborted;
		return {
			startSending() {
				if (!isCurrent()) return;
				sampleTime = performance.now();
				sampleBytes = 0;
				state.value = {
					status: "uploading",
					file,
					sent: 0
				};
			},
			onProgress(sent) {
				if (!isCurrent()) return;
				const current = state.value;
				if (current.status !== "uploading" && current.status !== "reconnecting") return;
				const seconds = (performance.now() - sampleTime) / 1e3;
				const bytesPerSecond = current.status === "uploading" && seconds > 0 && sent >= sampleBytes ? (sent - sampleBytes) / seconds : void 0;
				state.value = {
					...current,
					sent,
					bytesPerSecond
				};
			},
			onReconnecting(reconnecting) {
				if (!isCurrent()) return;
				const current = state.value;
				if (current.status !== "uploading" && current.status !== "reconnecting") return;
				const status = reconnecting ? "reconnecting" : "uploading";
				if (current.status === status) return;
				sampleTime = performance.now();
				sampleBytes = current.sent;
				state.value = {
					status,
					file,
					sent: current.sent
				};
			}
		};
	}
	function failedUpload(file, result, to) {
		if (result.reason === "failed") reportError(result.cause, {
			surface: "assets",
			errorType: "error_uploading_model_file",
			level: "warning",
			tags: { destination: to }
		});
		const error = failureText(result);
		if (result.reason !== "notOn" || !isAvailable.value) return {
			status: "failed",
			file,
			error
		};
		destination.value = "library";
		return {
			status: "failed",
			file,
			error,
			libraryOffered: true
		};
	}
	function failedOnDeployment(file, result, freshUpload) {
		const failed = {
			...failedUpload(file, result, "deployment"),
			...freshUpload && { freshUpload }
		};
		if (result.mayBeListed) return {
			...failed,
			error: t("assetBrowser.fileUpload.mayBeListed")
		};
		if (!result.modelId) return failed;
		const error = result.stillListed ? t("assetBrowser.fileUpload.stillListed") : failed.error;
		return {
			...failed,
			error,
			listedModelId: result.modelId
		};
	}
	function outcomeOnDeployment(outcome, file, type, modelId) {
		if (outcome === void 0) return {
			status: "stillAdding",
			file,
			modelType: type,
			modelId
		};
		if (outcome === "ready") return {
			status: "done",
			file,
			modelType: type,
			onDeployment: true
		};
		return {
			status: "failed",
			file,
			error: t("assetBrowser.fileUpload.notAddedToDeployment", { name: file.name }),
			listedModelId: modelId,
			freshUpload: true
		};
	}
	async function followDeploymentModel(target, modelId, file, type, run) {
		const outcome = await deploymentModelUploadApi.waitForDeploymentModel(target, modelId, createTimeoutSignal(ADDING_WAIT_MS));
		if (outcome === "ready") useApp().refreshComboInNodes().catch((error) => reportError(error, {
			surface: "assets",
			errorType: "error_refreshing_deployment_models",
			level: "warning"
		}));
		if (run !== generation || state.value.status !== "adding") return;
		state.value = outcomeOnDeployment(outcome, file, type, modelId);
	}
	function checkAgain() {
		const current = state.value;
		const target = deploymentTarget.value;
		if (current.status !== "stillAdding" || !target) return;
		state.value = {
			status: "adding",
			file: current.file
		};
		followDeploymentModel(target, current.modelId, current.file, current.modelType, generation);
	}
	async function clearListedModel(failed, target, listedModelId, run, signal) {
		state.value = {
			status: "removing",
			file: failed.file
		};
		const cleared = await deploymentModelUploadApi.clearDeploymentModel(target, listedModelId, signal);
		if (run !== generation) return false;
		if (cleared) return true;
		state.value = {
			...failed,
			listedModelId,
			error: t(signal.aborted ? "assetBrowser.fileUpload.cancelled" : "assetBrowser.fileUpload.stillListed")
		};
		return false;
	}
	async function uploadToDeployment(current, type, target, run, signal) {
		const { file } = current;
		const failed = current.status === "failed" ? current : void 0;
		if (failed?.listedModelId && !await clearListedModel(failed, target, failed.listedModelId, run, signal)) return null;
		state.value = {
			status: "checking",
			file
		};
		const progress = progressHandlers(run, signal, file);
		const result = await deploymentModelUploadApi.uploadModelToDeployment(file, target, {
			type,
			signal,
			freshUpload: failed?.freshUpload,
			onSending: progress.startSending,
			onProgress: progress.onProgress
		});
		if (run !== generation) return null;
		if (!result.ok) {
			state.value = failedOnDeployment(file, result, failed?.freshUpload);
			return null;
		}
		state.value = {
			status: "adding",
			file
		};
		followDeploymentModel(target, result.modelId, file, type, run);
		return {
			filename: file.name,
			modelType: type,
			status: "processing"
		};
	}
	async function uploadToLibrary(current, type, run, signal) {
		const { file } = current;
		const progress = progressHandlers(run, signal, file);
		progress.startSending();
		const result = await modelFileUploadApi.uploadModelFile(file, {
			tags: ["models", type],
			signal,
			onProgress: progress.onProgress,
			onReconnecting: progress.onReconnecting
		});
		if (run !== generation) return null;
		if (!result.ok) {
			state.value = failedUpload(file, result, "library");
			return null;
		}
		followTask(result.taskId, file, type);
		return {
			filename: file.name,
			modelType: type,
			taskId: result.taskId,
			status: "processing"
		};
	}
	async function upload() {
		const current = state.value;
		if (current.status !== "chosen" && current.status !== "failed") return null;
		const { run, signal } = beginAttempt();
		const type = modelType.value;
		const target = goesToDeployment.value ? deploymentTarget.value : void 0;
		const followed = followedTaskOf(current);
		if (followed && !await settleFollowedTask(followed, run, signal)) return null;
		stopFollowing();
		if (!target) return uploadToLibrary(current, type, run, signal);
		return uploadToDeployment(current, type, target, run, signal);
	}
	function cancel() {
		controller?.abort();
	}
	function reset() {
		stop();
		state.value = { status: "idle" };
		modelType.value = defaultModelType();
	}
	return {
		isAvailable,
		typeFolders,
		canChooseDestination,
		destination,
		goesToDeployment,
		state,
		modelType,
		choose,
		upload,
		checkAgain,
		cancel,
		reset
	};
}
// packages/assets-core/src/imports.ts
var civitaiImportSource = {
	type: "civitai",
	name: "Civitai",
	hostnames: ["civitai.com", "civitai.red"]
};
var huggingfaceImportSource = {
	type: "huggingface",
	name: "Hugging Face",
	hostnames: ["huggingface.co"]
};
function validateSourceUrl(url, source) {
	try {
		const hostname = new URL(url).hostname.toLowerCase();
		return source.hostnames.some((h) => hostname === h || hostname.endsWith(`.${h}`));
	} catch {
		return false;
	}
}
// src/platform/assets/composables/useUploadModelWizard.ts
var MODEL_ROOT_TAG = "models";
function useUploadModelWizard(modelTypes, options = {}) {
	const { t } = useI18n();
	const { flags } = useFeatureFlags();
	const assetsStore = useAssetsStore();
	const assetDownloadStore = useAssetDownloadStore();
	const modelToNodeStore = useModelToNodeStore();
	const requiredModelType = options.requiredModelType;
	const currentStep = ref(1);
	const isFetchingMetadata = ref(false);
	const isUploading = ref(false);
	const uploadStatus = ref();
	const uploadError = ref("");
	const uploadTypeMismatch = ref(null);
	let stopAsyncWatch;
	let activeAsyncTaskId;
	let uploadGeneration = 0;
	let disposed = false;
	const isStaleUpload = (generation) => disposed || generation !== uploadGeneration;
	onScopeDispose(() => {
		disposed = true;
		uploadGeneration++;
		stopAsyncWatch?.();
	});
	const wizardData = ref({
		url: "",
		name: "",
		tags: []
	});
	const selectedModelType = ref(requiredModelType);
	const resolvedModelType = computed(() => requiredModelType ?? selectedModelType.value);
	const importSources = [civitaiImportSource, huggingfaceImportSource];
	const detectedSource = computed(() => {
		const url = wizardData.value.url.trim();
		if (!url) return null;
		return importSources.find((source) => validateSourceUrl(url, source)) ?? null;
	});
	watch(() => wizardData.value.url, () => {
		uploadError.value = "";
		uploadTypeMismatch.value = null;
	});
	if (requiredModelType) watch(selectedModelType, (value) => {
		if (value !== requiredModelType) selectedModelType.value = requiredModelType;
	}, { immediate: true });
	const canFetchMetadata = computed(() => {
		return detectedSource.value !== null;
	});
	const canUploadModel = computed(() => {
		return !!resolvedModelType.value;
	});
	async function fetchMetadata() {
		if (!canFetchMetadata.value) return;
		let cleanedUrl = wizardData.value.url.trim();
		try {
			cleanedUrl = new URL(encodeURI(cleanedUrl)).toString();
		} catch {}
		wizardData.value.url = cleanedUrl;
		if (!detectedSource.value) {
			const supportedSources = importSources.map((s) => s.name).join(", ");
			uploadError.value = t("assetBrowser.unsupportedUrlSource", { sources: supportedSources });
			return;
		}
		isFetchingMetadata.value = true;
		try {
			const metadata = await assetService.getAssetMetadata(wizardData.value.url);
			if (metadata.filename) try {
				metadata.filename = decodeURIComponent(metadata.filename);
			} catch {}
			if (metadata.name) try {
				metadata.name = decodeURIComponent(metadata.name);
			} catch {}
			wizardData.value.metadata = metadata;
			wizardData.value.name = metadata.filename || metadata.name || "";
			wizardData.value.previewImage = metadata.preview_image;
			if (requiredModelType) selectedModelType.value = requiredModelType;
			else if (metadata.tags && metadata.tags.length > 0) {
				wizardData.value.tags = metadata.tags;
				const typeTag = metadata.tags.find((tag) => modelTypes.value.some((type) => type.value === tag));
				if (typeTag) selectedModelType.value = typeTag;
			}
			currentStep.value = 2;
		} catch (error) {
			console.error("Failed to retrieve metadata:", error);
			uploadError.value = error instanceof Error ? error.message : st("assetBrowser.uploadModelFailedToRetrieveMetadata", "Failed to retrieve metadata. Please check the link and try again.");
			currentStep.value = 1;
		} finally {
			isFetchingMetadata.value = false;
		}
	}
	async function uploadPreviewImage(filename) {
		if (!wizardData.value.previewImage) return void 0;
		try {
			const baseFilename = filename.split(".")[0];
			let extension = "png";
			const mimeMatch = wizardData.value.previewImage.match(/^data:image\/([^;]+);/);
			if (mimeMatch) extension = mimeMatch[1] === "jpeg" ? "jpg" : mimeMatch[1];
			const previewAsset = await assetService.uploadAssetFromBase64({
				data: wizardData.value.previewImage,
				name: `${baseFilename}_preview.${extension}`,
				tags: ["preview"]
			});
			return {
				id: previewAsset.id,
				createdNew: previewAsset.created_new
			};
		} catch (error) {
			console.error("Failed to upload preview image:", error);
			return;
		}
	}
	async function refreshModelCaches(modelType = resolvedModelType.value) {
		if (!modelType) return;
		const providers = modelToNodeStore.getAllNodeProviders(modelType);
		(await Promise.allSettled(providers.map((provider) => assetsStore.updateModelsForNodeType(provider.nodeDef.name)))).forEach((result, index) => {
			if (result.status === "rejected") console.error(`Failed to refresh ${providers[index].nodeDef.name}:`, result.reason);
		});
	}
	function getModelTypeLabel(modelType) {
		return modelTypes.value.find((type) => type.value === modelType)?.name ?? modelType;
	}
	function getImportedModelType(asset) {
		const subtypeTags = asset.tags.filter((tag) => tag !== MODEL_ROOT_TAG).map(stripModelTypePrefix);
		return subtypeTags.find((tag) => modelTypes.value.some((type) => type.value === tag)) ?? subtypeTags[0];
	}
	function blockMismatchedImportedModel(asset, requiredType) {
		if (asset.tags.map(stripModelTypePrefix).includes(requiredType)) return false;
		const importedType = getImportedModelType(asset);
		uploadStatus.value = "error";
		uploadError.value = "";
		uploadTypeMismatch.value = {
			importedModelType: importedType,
			importedModelTypeLabel: importedType ? getModelTypeLabel(importedType) : void 0,
			requiredModelType: requiredType,
			requiredModelTypeLabel: getModelTypeLabel(requiredType)
		};
		return true;
	}
	function watchAsyncUpload(taskId, filename, modelType) {
		uploadStatus.value = "processing";
		const uploadSuccess = {
			filename,
			modelType,
			taskId,
			status: "processing"
		};
		activeAsyncTaskId = taskId;
		const watchState = { resolved: false };
		const stop = watch(() => assetDownloadStore.downloadList.find((d) => d.taskId === taskId)?.status, async (status) => {
			if (activeAsyncTaskId !== taskId) {
				watchState.stop?.();
				return;
			}
			if (status === "completed") {
				watchState.resolved = true;
				uploadStatus.value = "success";
				uploadError.value = "";
				await refreshModelCaches();
				watchState.stop?.();
				if (stopAsyncWatch === watchState.stop) stopAsyncWatch = void 0;
				if (activeAsyncTaskId === taskId) activeAsyncTaskId = void 0;
				return;
			}
			if (status === "failed" || status === "cancellation_pending" || status === "cancelled") {
				const download = assetDownloadStore.downloadList.find((d) => d.taskId === taskId);
				uploadStatus.value = "error";
				uploadError.value = status === "cancelled" || status === "cancellation_pending" ? t("electronFileDownload.cancelled") : download?.error || t("assetBrowser.downloadFailed", { name: download?.assetName || "" });
			}
		}, { immediate: true });
		watchState.stop = stop;
		if (watchState.resolved) {
			stop();
			stopAsyncWatch = void 0;
		} else stopAsyncWatch = stop;
		return uploadSuccess;
	}
	async function uploadModel() {
		if (isUploading.value) return null;
		if (!canUploadModel.value) return null;
		const source = detectedSource.value;
		if (!source) {
			uploadError.value = t("assetBrowser.noValidSourceDetected");
			return null;
		}
		isUploading.value = true;
		const generation = ++uploadGeneration;
		stopAsyncWatch?.();
		stopAsyncWatch = void 0;
		activeAsyncTaskId = void 0;
		uploadTypeMismatch.value = null;
		let uploadSuccess = null;
		try {
			const modelType = resolvedModelType.value;
			const subtypeTag = modelType && flags.supportsModelTypeTags ? toModelTypeTag(modelType) : modelType;
			const tags = subtypeTag ? [MODEL_ROOT_TAG, subtypeTag] : [MODEL_ROOT_TAG];
			const filename = wizardData.value.metadata?.filename || wizardData.value.metadata?.name || "model";
			const preview = await uploadPreviewImage(filename);
			if (isStaleUpload(generation)) {
				if (preview?.createdNew) try {
					await assetService.deleteAsset(preview.id);
				} catch (error) {
					console.error("Failed to clean up stale preview image:", error);
				}
				return null;
			}
			const userMetadata = {
				source: source.type,
				source_url: wizardData.value.url,
				model_type: modelType
			};
			const result = await assetService.uploadAssetAsync({
				source_url: wizardData.value.url,
				tags,
				user_metadata: userMetadata,
				preview_id: preview?.id
			});
			if (result.type === "async" && result.task.status !== "completed") {
				if (modelType) assetDownloadStore.trackDownload(result.task.task_id, modelType, filename);
			}
			if (isStaleUpload(generation)) {
				if (result.type === "sync" || result.task.status === "completed") await refreshModelCaches(modelType);
				return null;
			}
			if (result.type === "async" && result.task.status !== "completed") uploadSuccess = watchAsyncUpload(result.task.task_id, filename, modelType);
			else {
				if (requiredModelType && result.type === "sync" && modelType && blockMismatchedImportedModel(result.asset, modelType)) {
					currentStep.value = 3;
					return null;
				}
				uploadStatus.value = "success";
				await refreshModelCaches();
				if (isStaleUpload(generation)) return null;
				uploadSuccess = {
					filename: result.type === "sync" ? getAssetFilename(result.asset) : filename,
					modelType,
					status: "success"
				};
			}
			currentStep.value = 3;
		} catch (error) {
			if (isStaleUpload(generation)) return null;
			console.error("Failed to upload asset:", error);
			uploadStatus.value = "error";
			uploadError.value = error instanceof Error ? error.message : "Failed to upload model";
			currentStep.value = 3;
		} finally {
			if (!isStaleUpload(generation)) isUploading.value = false;
		}
		return uploadSuccess;
	}
	function goToPreviousStep() {
		if (currentStep.value > 1) currentStep.value = currentStep.value - 1;
	}
	function resetWizard() {
		uploadGeneration++;
		stopAsyncWatch?.();
		stopAsyncWatch = void 0;
		activeAsyncTaskId = void 0;
		currentStep.value = 1;
		isFetchingMetadata.value = false;
		isUploading.value = false;
		uploadStatus.value = void 0;
		uploadError.value = "";
		uploadTypeMismatch.value = null;
		wizardData.value = {
			url: "",
			name: "",
			tags: []
		};
		selectedModelType.value = requiredModelType;
	}
	return {
		currentStep,
		isFetchingMetadata,
		isUploading,
		uploadStatus,
		uploadError,
		uploadTypeMismatch,
		wizardData,
		selectedModelType,
		canFetchMetadata,
		canUploadModel,
		detectedSource,
		fetchMetadata,
		uploadModel,
		goToPreviousStep,
		resetWizard
	};
}
// src/platform/workspace/platformFrame/useDeploymentModelsFrame.ts
function deploymentModelsRequest(deploymentId, { handsOverWorkflow = false } = {}) {
	return {
		step: "models",
		deploymentId,
		...handsOverWorkflow && { handsOverWorkflow }
	};
}
function preinstallRequest(deploymentId) {
	return {
		step: "preinstall",
		deploymentId,
		handsOverWorkflow: true
	};
}
function useDeploymentModelsFrame() {
	const pickStore = useDeploymentPickStore();
	const frames = usePlatformFrameStore();
	const bootDeploymentId = computed(() => frames.isAvailable() ? pickStore.bootDeployment?.deployment_id : void 0);
	function addModels() {
		const deploymentId = bootDeploymentId.value;
		return deploymentId !== void 0 ? frames.open(deploymentModelsRequest(deploymentId), "model_library") : false;
	}
	return {
		bootDeploymentId,
		addModels
	};
}
// src/platform/assets/components/UploadModelDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$5 = { class: "upload-model-dialog flex flex-col gap-6 border-t p-4 pt-6" };
var _hoisted_2$2 = {
	key: 2,
	class: "min-h-0 flex-auto basis-0 overflow-y-auto"
};
// src/platform/assets/components/UploadModelDialog.vue
var UploadModelDialog_default = /*#__PURE__*/ _plugin_vue_export_helper_default(/* @__PURE__ */ defineComponent({
	__name: "UploadModelDialog",
	props: {
		uploadContext: {},
		initialDestination: {}
	},
	emits: ["upload-success"],
	setup(__props, { emit: __emit }) {
		const dialogStore = useDialogStore();
		const buildModels = useDeploymentModelsFrame();
		const fileUpload = useUploadModelFile(__props.initialDestination);
		const { state: fileState, modelType: fileModelType, destination: fileDestination } = fileUpload;
		const { modelTypes, fetchModelTypes } = useModelTypes();
		const emit = __emit;
		const isMissingModelResolution = computed(() => __props.uploadContext?.kind === "missing-model-resolution");
		const { currentStep, isFetchingMetadata, isUploading, uploadStatus, uploadError, uploadTypeMismatch, wizardData, selectedModelType, canFetchMetadata, canUploadModel, fetchMetadata, uploadModel, goToPreviousStep, resetWizard } = useUploadModelWizard(modelTypes, { requiredModelType: computed(() => __props.uploadContext?.kind === "missing-model-resolution" ? __props.uploadContext.requiredModelType : void 0).value });
		const fileError = computed(() => fileState.value.status === "idle" ? fileState.value.error : void 0);
		const canUploadFile = computed(() => (fileUpload.isAvailable.value || fileUpload.goesToDeployment.value) && !isMissingModelResolution.value);
		const showDestination = computed(() => fileUpload.canChooseDestination.value && !isMissingModelResolution.value);
		const showFileDestination = computed(() => showDestination.value && fileUpload.isAvailable.value);
		const showStartDestination = computed(() => showDestination.value && currentStep.value === 1 && fileState.value.status === "idle");
		async function handleUploadFile() {
			const result = await fileUpload.upload();
			if (result) emit("upload-success", result);
		}
		async function handleFetchMetadata() {
			await fetchMetadata();
		}
		async function handleUploadModel() {
			const result = await uploadModel();
			if (result) emit("upload-success", result);
		}
		function handleClose() {
			dialogStore.closeDialog({ key: "upload-model" });
		}
		function openBuildModels() {
			if (buildModels.addModels()) handleClose();
		}
		onMounted(() => {
			fetchModelTypes();
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$5, [
				showStartDestination.value ? (openBlock(), createBlock(UploadModelDestination_default, {
					key: 0,
					modelValue: unref(fileDestination),
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => isRef(fileDestination) ? fileDestination.value = $event : null),
					"build-offered": unref(buildModels).bootDeploymentId.value !== void 0,
					onBuild: openBuildModels
				}, null, 8, ["modelValue", "build-offered"])) : createCommentVNode("", true),
				unref(fileState).status !== "idle" ? (openBlock(), createBlock(UploadModelFileUpload_default, {
					key: 1,
					modelValue: unref(fileModelType),
					"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => isRef(fileModelType) ? fileModelType.value = $event : null),
					destination: unref(fileDestination),
					"onUpdate:destination": _cache[2] || (_cache[2] = ($event) => isRef(fileDestination) ? fileDestination.value = $event : null),
					state: unref(fileState),
					folders: unref(fileUpload).typeFolders.value,
					"can-choose-destination": showFileDestination.value,
					onUpload: handleUploadFile,
					onCheck: unref(fileUpload).checkAgain,
					onCancel: unref(fileUpload).cancel,
					onBack: unref(fileUpload).reset,
					onClose: handleClose
				}, null, 8, [
					"modelValue",
					"destination",
					"state",
					"folders",
					"can-choose-destination",
					"onCheck",
					"onCancel",
					"onBack"
				])) : (openBlock(), createElementBlock("div", _hoisted_2$2, [unref(currentStep) === 1 ? (openBlock(), createBlock(UploadModelUrlInput_default, {
					key: 0,
					modelValue: unref(wizardData).url,
					"onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => unref(wizardData).url = $event),
					error: unref(uploadError),
					"link-import": !unref(fileUpload).goesToDeployment.value
				}, {
					default: withCtx(() => [canUploadFile.value ? (openBlock(), createBlock(UploadModelFilePicker_default, {
						key: 0,
						error: fileError.value,
						"file-only": unref(fileUpload).goesToDeployment.value,
						onChoose: unref(fileUpload).choose
					}, null, 8, [
						"error",
						"file-only",
						"onChoose"
					])) : createCommentVNode("", true)]),
					_: 1
				}, 8, [
					"modelValue",
					"error",
					"link-import"
				])) : unref(currentStep) === 2 ? (openBlock(), createBlock(UploadModelConfirmation_default, {
					key: 1,
					modelValue: unref(selectedModelType),
					"onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => isRef(selectedModelType) ? selectedModelType.value = $event : null),
					metadata: unref(wizardData).metadata,
					"preview-image": unref(wizardData).previewImage,
					"upload-context": __props.uploadContext
				}, null, 8, [
					"modelValue",
					"metadata",
					"preview-image",
					"upload-context"
				])) : unref(currentStep) === 3 && unref(uploadStatus) != null ? (openBlock(), createBlock(UploadModelProgress_default, {
					key: 2,
					result: unref(uploadStatus),
					error: unref(uploadError),
					"type-mismatch": unref(uploadTypeMismatch),
					metadata: unref(wizardData).metadata,
					"model-type": unref(selectedModelType),
					"preview-image": unref(wizardData).previewImage
				}, null, 8, [
					"result",
					"error",
					"type-mismatch",
					"metadata",
					"model-type",
					"preview-image"
				])) : createCommentVNode("", true)])),
				unref(fileState).status === "idle" ? (openBlock(), createBlock(UploadModelFooter_default, {
					key: 3,
					class: "shrink-0",
					"current-step": unref(currentStep),
					"is-fetching-metadata": unref(isFetchingMetadata),
					"is-uploading": unref(isUploading),
					"can-fetch-metadata": unref(canFetchMetadata),
					"can-upload-model": unref(canUploadModel),
					"upload-status": unref(uploadStatus),
					"can-import-another": !isMissingModelResolution.value,
					"link-import": !unref(fileUpload).goesToDeployment.value,
					onBack: unref(goToPreviousStep),
					onFetchMetadata: handleFetchMetadata,
					onUpload: handleUploadModel,
					onClose: handleClose,
					onImportAnother: unref(resetWizard)
				}, null, 8, [
					"current-step",
					"is-fetching-metadata",
					"is-uploading",
					"can-fetch-metadata",
					"can-upload-model",
					"upload-status",
					"can-import-another",
					"link-import",
					"onBack",
					"onImportAnother"
				])) : createCommentVNode("", true)
			]);
		};
	}
}), [["__scopeId", "data-v-3571c360"]]);
// src/platform/assets/components/UploadModelDialogHeader.vue
var _sfc_main$2 = {};
var _hoisted_1$4 = { class: "flex items-center gap-2 p-4 font-bold" };
var _hoisted_2$1 = { class: "rounded-full bg-white px-1.5 py-0 text-2xs font-semibold text-black uppercase" };
function _sfc_render$2(_ctx, _cache) {
	return openBlock(), createElementBlock("div", _hoisted_1$4, [createBaseVNode("span", null, toDisplayString(_ctx.$t("assetBrowser.uploadModelGeneric")), 1), createBaseVNode("span", _hoisted_2$1, toDisplayString(_ctx.$t("g.beta")), 1)]);
}
__name(_sfc_render$2, "_sfc_render");
var UploadModelDialogHeader_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main$2, [["render", _sfc_render$2]]);
// src/platform/assets/components/UploadModelUpgradeModalBody.vue
var _sfc_main$1 = {};
var _hoisted_1$3 = { class: "flex flex-1 flex-col items-center justify-center text-base text-muted-foreground" };
var _hoisted_2 = { class: "m-0 max-w-md" };
function _sfc_render$1(_ctx, _cache) {
	return openBlock(), createElementBlock("div", _hoisted_1$3, [createBaseVNode("p", _hoisted_2, toDisplayString(_ctx.$t("assetBrowser.upgradeFeatureDescription")), 1)]);
}
__name(_sfc_render$1, "_sfc_render");
var UploadModelUpgradeModalBody_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main$1, [["render", _sfc_render$1]]);
// src/platform/assets/components/UploadModelUpgradeModalFooter.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = { class: "flex w-full flex-wrap justify-end gap-2" };
// src/platform/assets/components/UploadModelUpgradeModalFooter.vue
var UploadModelUpgradeModalFooter_default = /* @__PURE__ */ defineComponent({
	__name: "UploadModelUpgradeModalFooter",
	emits: ["close", "subscribe"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$2, [createVNode(unref(Button_default), {
				variant: "textonly",
				onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.close")), 1)]),
				_: 1
			}), createVNode(unref(Button_default), {
				variant: "secondary",
				onClick: _cache[1] || (_cache[1] = ($event) => emit("subscribe"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("subscription.required.subscribe")), 1)]),
				_: 1
			})]);
		};
	}
});
// src/platform/assets/components/UploadModelUpgradeModal.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex max-w-[min(500px,90vw)] flex-col justify-between gap-10 border-t p-4" };
// src/platform/assets/components/UploadModelUpgradeModal.vue
var UploadModelUpgradeModal_default = /* @__PURE__ */ defineComponent({
	__name: "UploadModelUpgradeModal",
	setup(__props) {
		const dialogStore = useDialogStore();
		const { showSubscriptionDialog } = useSubscriptionPaywall();
		function handleClose() {
			dialogStore.closeDialog({ key: "upload-model-upgrade" });
		}
		function handleSubscribe() {
			showSubscriptionDialog({ reason: "upload_model_upgrade" });
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$1, [createVNode(UploadModelUpgradeModalBody_default), createVNode(UploadModelUpgradeModalFooter_default, {
				onClose: handleClose,
				onSubscribe: handleSubscribe
			})]);
		};
	}
});
// src/platform/assets/components/UploadModelUpgradeModalHeader.vue
var _sfc_main = {};
var _hoisted_1 = { class: "flex items-center gap-2 p-4 font-bold" };
function _sfc_render(_ctx, _cache) {
	return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("span", null, toDisplayString(_ctx.$t("assetBrowser.upgradeToUnlockFeature")), 1)]);
}
var UploadModelUpgradeModalHeader_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main, [["render", _sfc_render]]);
// src/platform/assets/composables/useModelUpload.ts
var uploadDialogComponentProps = {
	flush: true,
	size: "fit"
};
function useModelUpload(onUploadSuccess, uploadContext) {
	const dialogStore = useDialogStore();
	const { flags } = useFeatureFlags();
	const isUploadButtonEnabled = computed(() => flags.modelUploadButtonEnabled);
	function resolveUploadContext() {
		return typeof uploadContext === "function" ? uploadContext() : uploadContext;
	}
	function openUploadDialog(initialDestination) {
		dialogStore.showDialog({
			key: "upload-model",
			headerComponent: UploadModelDialogHeader_default,
			component: UploadModelDialog_default,
			props: {
				uploadContext: resolveUploadContext(),
				initialDestination,
				onUploadSuccess: async (result) => {
					await onUploadSuccess?.(result);
				}
			},
			dialogComponentProps: uploadDialogComponentProps
		});
	}
	function showUploadDialog() {
		if (!flags.privateModelsEnabled) dialogStore.showDialog({
			key: "upload-model-upgrade",
			headerComponent: UploadModelUpgradeModalHeader_default,
			component: UploadModelUpgradeModal_default,
			dialogComponentProps: uploadDialogComponentProps
		});
		else openUploadDialog();
	}
	function showDeploymentUploadDialog() {
		openUploadDialog("deployment");
	}
	return {
		isUploadButtonEnabled,
		showUploadDialog,
		showDeploymentUploadDialog
	};
}
// src/platform/assets/composables/useAssetFilterOptions.ts
/**
* Composable that extracts available filter options from asset data
* Provides reactive computed properties for file formats, base models, and ownership
*/
function useAssetFilterOptions(assets) {
	const { t } = useI18n();
	const ownershipOptions = computed(() => [
		{
			name: t("assetBrowser.ownershipAll"),
			value: "all"
		},
		{
			name: t("assetBrowser.ownershipMyModels"),
			value: "my-models"
		},
		{
			name: t("assetBrowser.ownershipPublicModels"),
			value: "public-models"
		}
	]);
	return {
		availableFileFormats: computed(() => {
			const extensions = toValue(assets).map((asset) => {
				const extension = asset.name.split(".").pop();
				return extension && extension !== asset.name ? extension : null;
			}).filter((extension) => extension !== null);
			return uniqWith(extensions, (a, b) => a === b).sort().map((format) => ({
				name: `.${format}`,
				value: format
			}));
		}),
		availableBaseModels: computed(() => {
			const models = toValue(assets).flatMap((asset) => getAssetBaseModels(asset));
			return uniqWith(models, (a, b) => a === b).sort().map((model) => ({
				name: model,
				value: model
			}));
		}),
		ownershipOptions
	};
}
export { useModelTypes as a, filterByFileFormats as c, filterItemByOwnership as d, sortAssets as f, useDeploymentModelsFrame as i, filterByOwnership as l, VirtualGrid_default as m, useModelUpload as n, filterByBaseModels as o, AsyncSearchInput_default as p, preinstallRequest as r, filterByCategory as s, useAssetFilterOptions as t, filterItemByBaseModels as u };
