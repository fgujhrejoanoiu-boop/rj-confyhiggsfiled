import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, Ht as toRef, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, Mt as isRef, O as Fragment, P as computed, R as createElementBlock, St as watch, T as withKeys, U as createVNode, Wt as toValue, X as inject, Xt as normalizeStyle, Zt as toDisplayString, dt as provide, et as mergeProps, ft as renderList, pt as renderSlot, tt as nextTick, ut as openBlock, vt as useId, xt as useTemplateRef, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { M as assetService, a as isPaged, i as WrappedList, l as isGeneratedTempOutput, o as pagedItems, t as useAssetsStore } from "./assetsStore-l_XrSCSE.js";
import { $t as ComboboxItem_default, Bn as StorageSerializers, Dt as PopoverTrigger_default, Jt as ComboboxVirtualizer_default, Mt as PopoverAnchor_default, Nt as PopoverRoot_default, Qt as ComboboxItemIndicator_default, Un as computedAsync, Xn as unrefElement, Xt as ComboboxTrigger_default, Yr as tryOnScopeDispose, Zt as ComboboxPortal_default, _r as useIntersectionObserver, en as ComboboxInput_default, in as ComboboxRoot_default, nn as ComboboxContent_default, qr as refDebounced, ri as whenever, rn as ComboboxAnchor_default, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { a as TooltipTrigger_default, c as Tooltip_default, s as TooltipContent_default, t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { ar as isWidgetId, qn as useWidgetValueStore, rr as useWidgetFolderLockStore } from "./litegraph-CwPlehmj.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { a as widgetLabel, c as widgetName, d as widgetSpec, f as widgetType, l as widgetNodeLocatorId, r as widgetControl, t as setWidgetValue, u as widgetOptions, v as useWidgetHeight } from "./widgetEntity-DqL2Den1.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as WidgetInputBaseClass } from "./layout-CU3tQTqW.js";
import { t as WidgetLayoutField_default } from "./WidgetLayoutField-CfkGfJjO.js";
import { i as SUPPORTED_EXTENSIONS_ACCEPT } from "./constants-6Ctkc_XQ.js";
import { n as usePopoverViewportDismiss, t as PopoverContent_default } from "./PopoverContent-VZGp3LJg.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { n as useSafeSessionStorage } from "./useSafeStorage-CuwDwrON.js";
import { n as useCanvasStore } from "./canvasStore-DwYa2U-2.js";
import { t as Loader_default } from "./Loader-EuW2twnD.js";
import { d as filterItemByOwnership, f as sortAssets, m as VirtualGrid_default, n as useModelUpload, p as AsyncSearchInput_default, t as useAssetFilterOptions, u as filterItemByBaseModels } from "./useAssetFilterOptions-BLDVBz4b.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { n as findServerPreviewUrl, r as isAssetPreviewSupported } from "./assetPreviewUtil-k4sMgbYg.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { t as resolveWidgetValueAsset } from "./resolveWidgetValueAsset-C3xr9Wyl.js";
import { n as ServerFeatureFlag } from "./useFeatureFlags-C-Rah0yy.js";
import { n as api } from "./api-DTnuz4nY.js";
import { d as parseImageWidgetValue, t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
import { b as isHdrImageFilename, h as getMediaTypeFromFilename } from "./formatUtil-CVVfOH6u.js";
import { J as isComboInputSpec, b as uploadTimeoutMs, v as isExtensionlessVideo, y as isUntypedOrVideoWithoutExtension } from "./workflowService-D_zplbSg.js";
import { F as isResultItemType } from "./graphTraversalUtil-DQ0GPUCP.js";
import { r as capitalize } from "./camelCase-VjJdFBsZ.js";
import { t as appendCloudResParam } from "./cloudPreviewUtil-aUD6Vduw.js";
import { l as useMissingMediaStore } from "./executionErrorStore-Cin7GTL1.js";
import { c as getAssetDisplayName, i as getAssetBaseModels, l as getAssetFilename, v as getOutputSubfolder } from "./metadata-BhFZHsYK.js";
import { n as parseAnnotatedPath, t as createAnnotatedPath } from "./createAnnotatedPath-D5CVF9Gx.js";
import { a as hdrPreviewAssetUrl, o as isHdrImageUrl } from "./hdrFormatUtil-CpyXDJMB.js";
import { a as filterWidgetProps, r as PANEL_EXCLUDED_PROPS } from "./widgetPropFilter-DqlyulLU.js";
import { t as WidgetWithControl_default } from "./WidgetWithControl-D2oalM6_.js";
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/array/countBy.mjs
/**
* Count the occurrences of each item in an array
* based on a transformation function.
*
* This function takes an array and a transformation function
* that converts each item in the array to a key. It then
* counts the occurrences of each transformed item and returns
* an object with the transformed items as keys and the counts
* as values.
*
* @template T - The type of the items in the input array.
* @template K - The type of keys.
* @param arr - The input array to count occurrences.
* @param mapper - The transformation function that maps each item, its index, and the array to a key.
* @returns An object containing the transformed items as keys and the
* counts as values.
*
* @example
* const array = ['a', 'b', 'c', 'a', 'b', 'a'];
* const result = countBy(array, x => x);
* // result will be { a: 3, b: 2, c: 1 }
*
* @example
* const array = [1, 2, 3, 4, 5];
* const result = countBy(array, item => item % 2 === 0 ? 'even' : 'odd');
* // result will be { odd: 3, even: 2 }
*
* @example
* // Using index parameter
* const array = ['a', 'b', 'c', 'd'];
* const result = countBy(array, (item, index) => index < 2 ? 'first' : 'rest');
* // result will be { first: 2, rest: 2 }
*/
function countBy(arr, mapper) {
	const result = {};
	for (let i = 0; i < arr.length; i++) {
		const item = arr[i];
		const key = mapper(item, i, arr);
		result[key] = (result[key] ?? 0) + 1;
	}
	return result;
}
// src/renderer/extensions/vueNodes/widgets/composables/useComboStepping.ts
function useComboStepping(config) {
	const adjacentOptions = computed(() => {
		const options = toValue(config.options);
		const selected = toValue(config.selectedOption);
		const index = selected === void 0 ? -1 : options.indexOf(selected);
		return {
			[-1]: options[(index < 0 ? options.length : index) - 1],
			[1]: options[index + 1]
		};
	});
	function isStepDisabled(direction) {
		return toValue(config.disabled) || !toValue(config.dynamicOptions) && adjacentOptions.value[direction] === void 0;
	}
	function stepOption(direction) {
		config.refreshOptions();
		const option = adjacentOptions.value[direction];
		if (option !== void 0) config.onSelect(option);
	}
	return {
		isStepDisabled,
		stepOption
	};
}
// src/renderer/extensions/vueNodes/widgets/composables/useComboOptions.ts
function useComboOptions(getOptions, value, config) {
	const settings = useSettingStore();
	const options = toRef(getOptions);
	const searchQuery = ref("");
	const directory = ref([]);
	const revision = ref(0);
	const normalized = computed(() => {
		revision.value;
		return resolveOptions(options.value);
	});
	const dynamicOptions = computed(() => typeof options.value?.values === "function");
	const hasFolders = computed(() => !options.value?.getOptionLabel && normalized.value.some((option) => fileParts(option.value)));
	const isFilterable = computed(() => hasFolders.value || Boolean(config.lockedDirectory.value) || normalized.value.length > 4);
	const selectedValue = computed(() => value.value == null ? void 0 : String(value.value));
	const selectedOption = computed(() => normalized.value.find((option) => option.value === selectedValue.value));
	const summarizeFilename = computed(() => config.filenameSummary() && !options.value?.getOptionLabel);
	const selection = computed(() => {
		const option = selectedOption.value;
		const invalid = options.value?.values !== void 0 && Boolean(selectedValue.value) && !option;
		const label = option ? option.label : invalid ? String(value.value) : "";
		const summary = summarizeFilename.value ? label.split(/[/\\]/).at(-1) : label;
		return {
			option,
			invalid,
			summary: summarizeFilename.value && settings.get("Comfy.VueNodes.HideSafeModelExtensions") ? summary?.replace(/^(.+)\.(?:safetensors|sft)$/i, "$1") : summary
		};
	});
	const longestLabel = computed(() => normalized.value.reduce((longest, { label }) => label.length > longest.length ? label : longest, ""));
	const scoped = computed(() => {
		const lock = config.lockedDirectory.value;
		return lock ? normalized.value.filter((option) => isInDirectory(option.value, lock)) : normalized.value;
	});
	const { isStepDisabled, stepOption } = useComboStepping({
		options: scoped,
		selectedOption: () => selection.value.option,
		disabled: () => Boolean(options.value?.disabled),
		dynamicOptions,
		refreshOptions,
		onSelect: config.onSelect
	});
	const openingDirectory = computed(() => {
		const selected = selection.value.option?.value ?? "";
		const lock = config.lockedDirectory.value;
		return lock && !isInDirectory(selected, lock) ? [...lock] : hasFolders.value ? fileParts(selected)?.slice(0, -1) ?? [] : [];
	});
	const searchIndex = computed(() => scoped.value.map((option) => ({
		option,
		text: `${option.value}\n${option.label}`.toLocaleLowerCase()
	})));
	const browseOptions = computed(() => {
		const terms = searchQuery.value.toLocaleLowerCase().split(/\s+/).filter(Boolean);
		if (!hasFolders.value || terms.length) return terms.length ? searchIndex.value.filter(({ text }) => terms.every((term) => text.includes(term))).map(({ option }) => option) : scoped.value;
		return getComboFolderRows(scoped.value, directory.value);
	});
	const parentDirectory = computed(() => hasFolders.value && !searchQuery.value.trim() && directory.value.length > (config.lockedDirectory.value?.length ?? 0) ? directory.value.slice(0, -1) : void 0);
	function refreshOptions() {
		revision.value++;
	}
	return {
		searchQuery,
		directory,
		hasFolders,
		isFilterable,
		selection,
		longestLabel,
		isStepDisabled,
		stepOption,
		openingDirectory,
		browseOptions,
		parentDirectory,
		refreshOptions
	};
}
function resolveComboValues(values) {
	try {
		const resolved = typeof values === "function" ? values() : values;
		return Array.isArray(resolved) ? resolved.filter((value) => value != null).map(toWidgetValue) : [];
	} catch (error) {
		console.error("[WidgetSelectDefault] Failed to resolve options", error);
		return [];
	}
}
function resolveOptions(options) {
	return resolveComboValues(options?.values).map((rawValue) => {
		const value = String(rawValue);
		return {
			kind: "value",
			key: `value:${value}`,
			value,
			rawValue,
			label: getOptionLabel(value, options?.getOptionLabel)
		};
	});
}
function toWidgetValue(value) {
	return typeof value === "string" || typeof value === "number" || typeof value === "boolean" || typeof value === "object" && value !== null ? value : String(value);
}
function getOptionLabel(value, labeler) {
	try {
		return labeler?.(value) || value;
	} catch (error) {
		console.error("[WidgetSelectDefault] Failed to map option label", error);
		return value;
	}
}
function fileParts(value) {
	return /[/\\][^/\\]+\.[a-z][a-z0-9]{0,15}$/i.test(value) ? value.split(/[/\\]/).filter(Boolean) : void 0;
}
function isInDirectory(value, path) {
	const parts = fileParts(value);
	return parts !== void 0 && path.length < parts.length && path.every((part, index) => parts[index] === part);
}
function getComboFolderRows(options, directory) {
	const children = /* @__PURE__ */ new Map();
	const files = [];
	for (const option of options) {
		const parts = fileParts(option.value) ?? [option.value];
		if (!directory.every((part, index) => parts[index] === part)) continue;
		const label = parts.at(directory.length);
		if (label === void 0) continue;
		if (parts.length === directory.length + 1) files.push({
			...option,
			label
		});
		else if (!children.has(label)) {
			const path = [...directory, label];
			children.set(label, {
				kind: "folder",
				key: `folder:${path.join("/")}`,
				label,
				directory: path
			});
		}
	}
	const labelCounts = countBy(files, (option) => option.label);
	return [...children.values(), ...files.map((option) => labelCounts[option.label] > 1 ? {
		...option,
		label: option.value
	} : option)];
}
// src/renderer/extensions/vueNodes/widgets/composables/useRestoreFocusOnViewportPointer.ts
/**
* Keeps a search input focused when pressing a dropdown viewport.
* Reka treats native scrollbar presses as focus-outside interactions, so this
* short-lived guard preserves list scrolling without blocking normal outside
* clicks after the pointer gesture completes.
*/
function useRestoreFocusOnViewportPointer(focusInput) {
	const isViewportPointerDownInFlight = ref(false);
	let clearPointerDownTimer;
	function clearPointerDown() {
		isViewportPointerDownInFlight.value = false;
		window.clearTimeout(clearPointerDownTimer);
		clearPointerDownTimer = void 0;
		window.removeEventListener("pointerup", clearPointerDown);
		window.removeEventListener("pointercancel", clearPointerDown);
	}
	function handleViewportPointerDown() {
		clearPointerDown();
		isViewportPointerDownInFlight.value = true;
		clearPointerDownTimer = window.setTimeout(clearPointerDown, 0);
		window.addEventListener("pointerup", clearPointerDown, { once: true });
		window.addEventListener("pointercancel", clearPointerDown, { once: true });
	}
	function handleFocusOutside(event) {
		if (!isViewportPointerDownInFlight.value) return;
		if (!unref(focusInput)()) {
			clearPointerDown();
			return;
		}
		event.preventDefault();
		clearPointerDown();
	}
	tryOnScopeDispose(clearPointerDown);
	return {
		handleFocusOutside,
		handleViewportPointerDown
	};
}
// src/renderer/extensions/vueNodes/widgets/utils/replayComboboxNavigation.ts
var NAVIGATION_KEYS = /* @__PURE__ */ new Set([
	"ArrowDown",
	"ArrowUp",
	"Home",
	"End",
	"PageDown",
	"PageUp",
	"Enter"
]);
function replayComboboxNavigation(event) {
	if (event.target instanceof HTMLButtonElement || !event.isTrusted || event.isComposing || !NAVIGATION_KEYS.has(event.key)) return;
	const { target } = event;
	event.preventDefault();
	event.stopPropagation();
	requestAnimationFrame(() => target?.dispatchEvent(new KeyboardEvent(event.type, event)));
}
// src/renderer/extensions/vueNodes/widgets/components/WidgetSelectDefault.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$6 = {
	class: "min-w-[4ch] flex-1 truncate px-2 text-right",
	"data-part": "widget-value"
};
var _hoisted_2$6 = {
	key: 0,
	class: "mr-1 icon-[lucide--lock] text-muted-foreground",
	"aria-hidden": "true"
};
var _hoisted_3$4 = {
	key: 1,
	class: "flex min-w-0 items-center gap-1 border-b border-border px-1 py-1 text-xs"
};
var _hoisted_4$4 = ["title"];
var _hoisted_5$3 = ["id", "aria-label"];
var _hoisted_6$3 = {
	"aria-hidden": "true",
	class: "invisible flex h-0 gap-3 overflow-hidden px-2"
};
var _hoisted_7$1 = { class: "whitespace-nowrap" };
var _hoisted_8$1 = {
	key: 0,
	class: "icon-[lucide--folder] text-muted-foreground",
	"aria-hidden": "true"
};
var _hoisted_9$1 = { class: "min-w-0 flex-1 truncate" };
var _hoisted_10$1 = {
	key: 1,
	class: "icon-[lucide--chevron-right] text-muted-foreground",
	"aria-hidden": "true"
};
var _hoisted_11 = {
	key: 2,
	role: "status",
	"aria-live": "polite",
	class: "p-2 text-xs text-muted-foreground"
};
// src/renderer/extensions/vueNodes/widgets/components/WidgetSelectDefault.vue
var WidgetSelectDefault_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetSelectDefault",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {},
		filenameSummary: {
			type: Boolean,
			default: false
		}
	}, {
		"modelValue": {
			type: [
				String,
				Number,
				Boolean,
				Object,
				null
			],
			default(modelProps) {
				const id = modelProps.widgetId;
				return resolveComboValues(isWidgetId(id) ? useWidgetValueStore().getWidget(id)?.options.values : void 0)[0] ?? "";
			}
		},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const { t } = useI18n();
		const inputId = useId();
		const fieldLabel = computed(() => widgetLabel(__props.widgetId) || widgetName(__props.widgetId));
		const listboxId = useId();
		const modelValue = useModel(__props, "modelValue");
		const folderLocks = useWidgetFolderLockStore();
		const lockedDirectory = computed(() => folderLocks.get(__props.widgetId)?.directory);
		const combobox = useTemplateRef("combobox");
		const anchor = useTemplateRef("anchor");
		const popup = useTemplateRef("popup");
		const isOpen = ref(false);
		const openWidth = ref(0);
		const retainSearchInput = ref(false);
		const searchInputContainerRef = ref();
		const { handleFocusOutside, handleViewportPointerDown } = useRestoreFocusOnViewportPointer(focusSearchInput);
		const options = computed(() => widgetOptions(__props.widgetId));
		const { searchQuery, directory, hasFolders, isFilterable, selection, longestLabel, isStepDisabled, stepOption, openingDirectory, browseOptions, parentDirectory, refreshOptions } = useComboOptions(() => options.value, modelValue, {
			filenameSummary: () => __props.filenameSummary,
			lockedDirectory,
			onSelect: selectOption
		});
		const disabled = computed(() => Boolean(options.value.disabled));
		const placeholder = computed(() => options.value.placeholder ?? "");
		const filterPlaceholder = computed(() => options.value.filterPlaceholder ?? placeholder.value);
		const folderPath = computed(() => directory.value.join(" / ") || t("widgets.allFolders"));
		const lockIcon = computed(() => lockedDirectory.value ? "icon-[lucide--lock]" : "icon-[lucide--lock-open]");
		const showFolderHeader = computed(() => hasFolders.value || Boolean(lockedDirectory.value));
		const canLockDirectory = computed(() => Boolean(lockedDirectory.value) || directory.value.length > 0);
		const lockedDescription = computed(() => lockedDirectory.value ? t("widgets.folderLocked", { name: lockedDirectory.value.join(" / ") }, { escapeParameter: false }) : void 0);
		const displayValue = computed(() => selection.value.summary || placeholder.value || "\xA0");
		const lockLabel = computed(() => lockedDirectory.value ? t("widgets.unlockFolder", { name: lockedDirectory.value.join(" / ") }, { escapeParameter: false }) : directory.value.length ? t("widgets.lockFolder", { name: folderPath.value }, { escapeParameter: false }) : t("widgets.browseToLockFolder"));
		async function toggleFolderLock() {
			retainSearchInput.value = true;
			const path = lockedDirectory.value ? void 0 : [...directory.value];
			folderLocks.set(__props.widgetId, path ? { directory: path } : void 0);
			useWorkflowStore().activeWorkflow?.changeTracker.captureCanvasState();
			await nextTick();
			focusSearchInput();
		}
		const activeDescendant = computed(() => browseOptions.value.length ? combobox.value?.highlightedElement?.id : void 0);
		const backLabel = computed(() => t("widgets.backFromFolder", { name: folderPath.value }, { escapeParameter: false }));
		function accessibleOptionLabel(option) {
			if (option.kind === "value") return option.label;
			return t("widgets.selectFolder", { name: option.label }, { escapeParameter: false });
		}
		async function handleOptionSelect(event, option) {
			if (option.kind === "value") return;
			event.preventDefault();
			await browseDirectory(option.directory);
		}
		async function browseDirectory(path) {
			directory.value = path;
			await nextTick();
			focusSearchInput();
			combobox.value?.highlightFirstItem?.();
		}
		function selectOption(option) {
			if (!option || option.kind !== "value") return;
			modelValue.value = option.rawValue;
			useWorkflowStore().activeWorkflow?.changeTracker.captureCanvasState();
			handleOpenChange(false);
		}
		function focusSearchInput() {
			const input = searchInputContainerRef.value?.querySelector("input");
			if (!input) return false;
			input.focus({ preventScroll: true });
			return true;
		}
		async function handleOpenChange(open) {
			if (isOpen.value === open) return;
			isOpen.value = open;
			if (open) {
				openWidth.value = anchor.value?.getBoundingClientRect().width ?? 0;
				refreshOptions();
				directory.value = openingDirectory.value;
			} else {
				searchQuery.value = "";
				retainSearchInput.value = false;
				const element = popup.value?.$el;
				if (!(element instanceof Element && element.contains(document.activeElement))) return;
				await nextTick();
				if (!isOpen.value && document.activeElement === document.body) document.getElementById(inputId)?.focus({ preventScroll: true });
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(WidgetLayoutField_default, {
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				"input-id": unref(inputId),
				"value-text": unref(selection).summary,
				"root-class": unref(cn)(!disabled.value && "cursor-pointer", unref(selection).invalid && "ring-1 ring-destructive focus-within:ring-destructive")
			}, {
				leading: withCtx(() => [createVNode(unref(Button_default), {
					type: "button",
					tabindex: "-1",
					"aria-label": `${fieldLabel.value}: ${_ctx.$t("g.previous")}`,
					disabled: unref(isStepDisabled)(-1),
					class: "h-full w-6 shrink-0 rounded-(--node-widget-radius)",
					"data-part": "widget-stepper",
					"data-direction": "decrement",
					variant: "muted-textonly",
					size: "icon-sm",
					onClick: _cache[0] || (_cache[0] = ($event) => unref(stepOption)(-1))
				}, {
					default: withCtx(() => [..._cache[10] || (_cache[10] = [createBaseVNode("i", {
						class: "icon-[lucide--chevron-left]",
						"data-part": "widget-stepper-icon",
						"aria-hidden": "true"
					}, null, -1)])]),
					_: 1
				}, 8, ["aria-label", "disabled"])]),
				between: withCtx(() => [renderSlot(_ctx.$slots, "between")]),
				default: withCtx(() => [createVNode(unref(ComboboxRoot_default), {
					ref_key: "combobox",
					ref: combobox,
					"as-child": "",
					open: isOpen.value,
					"model-value": unref(selection).option ?? null,
					by: "key",
					disabled: disabled.value,
					"ignore-filter": "",
					"selection-behavior": "replace",
					"reset-search-term-on-select": false,
					"onUpdate:modelValue": selectOption,
					"onUpdate:open": handleOpenChange
				}, {
					default: withCtx(() => [createVNode(unref(ComboboxAnchor_default), { "as-child": "" }, {
						default: withCtx(() => [createBaseVNode("div", {
							ref_key: "anchor",
							ref: anchor,
							"data-capture-wheel": "true",
							class: normalizeClass(unref(cn)(unref(WidgetInputBaseClass), "flex w-full min-w-0 items-center overflow-hidden not-disabled:bg-transparent", unref(useWidgetHeight)(), disabled.value && "opacity-50"))
						}, [
							createVNode(unref(ComboboxTrigger_default), { "as-child": "" }, {
								default: withCtx(() => [createVNode(unref(Button_default), {
									id: unref(inputId),
									type: "button",
									role: "combobox",
									"aria-haspopup": "listbox",
									"aria-controls": unref(listboxId),
									"aria-label": fieldLabel.value,
									"aria-description": lockedDescription.value,
									"aria-invalid": unref(selection).invalid || void 0,
									"aria-expanded": isOpen.value,
									disabled: disabled.value,
									tabindex: "0",
									"data-testid": "widget-select-default-trigger",
									variant: "textonly",
									size: "sm",
									class: "h-full min-w-0 flex-1 overflow-hidden rounded-none p-0 font-normal",
									"data-part": "widget-select-trigger"
								}, {
									default: withCtx(() => [createBaseVNode("span", _hoisted_1$6, toDisplayString(displayValue.value), 1), lockedDirectory.value ? (openBlock(), createElementBlock("i", _hoisted_2$6)) : createCommentVNode("", true)]),
									_: 1
								}, 8, [
									"id",
									"aria-controls",
									"aria-label",
									"aria-description",
									"aria-invalid",
									"aria-expanded",
									"disabled"
								])]),
								_: 1
							}),
							renderSlot(_ctx.$slots, "default"),
							createVNode(unref(Button_default), {
								type: "button",
								tabindex: "-1",
								"aria-label": `${fieldLabel.value}: ${_ctx.$t("g.next")}`,
								disabled: unref(isStepDisabled)(1),
								class: "h-full w-6 shrink-0 rounded-(--node-widget-radius)",
								"data-part": "widget-stepper",
								"data-direction": "increment",
								variant: "muted-textonly",
								size: "icon-sm",
								onClick: _cache[1] || (_cache[1] = ($event) => unref(stepOption)(1))
							}, {
								default: withCtx(() => [..._cache[11] || (_cache[11] = [createBaseVNode("i", {
									class: "icon-[lucide--chevron-right]",
									"data-part": "widget-stepper-icon",
									"aria-hidden": "true"
								}, null, -1)])]),
								_: 1
							}, 8, ["aria-label", "disabled"])
						], 2)]),
						_: 3
					}), (openBlock(), createBlock(unref(ComboboxPortal_default), { key: Number(isOpen.value) }, {
						default: withCtx(() => [createVNode(unref(ComboboxContent_default), {
							ref_key: "popup",
							ref: popup,
							"data-capture-wheel": "true",
							"data-testid": "widget-select-default-overlay",
							role: "presentation",
							"aria-orientation": void 0,
							"aria-multiselectable": void 0,
							position: "popper",
							"side-offset": 1,
							align: "end",
							"prioritize-position": "",
							sticky: "always",
							"collision-padding": 8,
							class: normalizeClass(unref(cn)("z-overlay overflow-hidden rounded-lg border border-solid border-border bg-background p-0 shadow-md", "max-w-(--reka-combobox-content-available-width) min-w-[min(var(--widget-select-open-width),var(--reka-combobox-content-available-width))]")),
							style: normalizeStyle({ "--widget-select-open-width": `${openWidth.value}px` }),
							onKeydownCapture: unref(replayComboboxNavigation),
							onKeydown: _cache[9] || (_cache[9] = withKeys(withModifiers(($event) => handleOpenChange(false), ["stop"]), ["escape"])),
							onFocusOutside: unref(handleFocusOutside)
						}, {
							default: withCtx(() => [
								unref(isFilterable) || retainSearchInput.value ? (openBlock(), createElementBlock("div", {
									key: 0,
									ref_key: "searchInputContainerRef",
									ref: searchInputContainerRef,
									class: "m-1 flex items-center gap-2 rounded-md border px-2 py-1.5 transition-colors focus-within:border-ring"
								}, [_cache[12] || (_cache[12] = createBaseVNode("i", {
									class: "icon-[lucide--search] text-sm text-muted-foreground",
									"aria-hidden": "true"
								}, null, -1)), createVNode(unref(ComboboxInput_default), {
									modelValue: unref(searchQuery),
									"onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => isRef(searchQuery) ? searchQuery.value = $event : null),
									placeholder: filterPlaceholder.value,
									"auto-focus": "",
									"aria-label": _ctx.$t("g.search"),
									"aria-controls": unref(listboxId),
									"aria-activedescendant": activeDescendant.value,
									"data-testid": "widget-select-default-search-input",
									class: "w-full border-none bg-transparent text-xs outline-none"
								}, null, 8, [
									"modelValue",
									"placeholder",
									"aria-label",
									"aria-controls",
									"aria-activedescendant"
								])], 512)) : createCommentVNode("", true),
								showFolderHeader.value ? (openBlock(), createElementBlock("div", _hoisted_3$4, [
									unref(parentDirectory) ? (openBlock(), createBlock(unref(Button_default), {
										key: 0,
										type: "button",
										variant: "muted-textonly",
										"aria-label": backLabel.value,
										tooltip: backLabel.value,
										class: "size-8 shrink-0 p-0",
										onKeydown: [_cache[3] || (_cache[3] = withModifiers(() => {}, ["stop"])), _cache[4] || (_cache[4] = withKeys(($event) => handleOpenChange(false), ["escape"]))],
										onClick: _cache[5] || (_cache[5] = ($event) => browseDirectory(unref(parentDirectory)))
									}, {
										default: withCtx(() => [..._cache[13] || (_cache[13] = [createBaseVNode("i", {
											class: "icon-[lucide--arrow-left]",
											"aria-hidden": "true"
										}, null, -1)])]),
										_: 1
									}, 8, ["aria-label", "tooltip"])) : createCommentVNode("", true),
									createBaseVNode("span", {
										class: "min-w-0 flex-1 truncate px-1 text-muted-foreground",
										title: folderPath.value
									}, toDisplayString(folderPath.value), 9, _hoisted_4$4),
									createVNode(unref(Button_default), {
										type: "button",
										variant: "muted-textonly",
										disabled: !canLockDirectory.value,
										"aria-label": lockLabel.value,
										"aria-pressed": Boolean(lockedDirectory.value),
										tooltip: lockLabel.value,
										class: "size-8 shrink-0 p-0 aria-pressed:bg-secondary aria-pressed:text-foreground",
										onKeydown: [_cache[6] || (_cache[6] = withModifiers(() => {}, ["stop"])), _cache[7] || (_cache[7] = withKeys(($event) => handleOpenChange(false), ["escape"]))],
										onClick: toggleFolderLock
									}, {
										default: withCtx(() => [createBaseVNode("i", {
											class: normalizeClass(lockIcon.value),
											"aria-hidden": "true"
										}, null, 2)]),
										_: 1
									}, 8, [
										"disabled",
										"aria-label",
										"aria-pressed",
										"tooltip"
									])
								])) : createCommentVNode("", true),
								createBaseVNode("div", {
									id: unref(listboxId),
									"data-testid": "widget-select-default-viewport",
									role: "listbox",
									"aria-label": fieldLabel.value,
									class: normalizeClass(unref(cn)("max-h-[min(30.5rem,max(2rem,calc(var(--reka-combobox-content-available-height,100dvh)-3rem)))] min-w-full scrollbar-thin scrollbar-thumb-smoke-500/50 scrollbar-track-transparent scrollbar-gutter-stable overflow-y-auto p-1 text-xs", showFolderHeader.value && "max-h-[min(30.5rem,max(2rem,calc(var(--reka-combobox-content-available-height,100dvh)-5.5rem)))]")),
									onPointerdownCapture: _cache[8] || (_cache[8] = withModifiers((...args) => unref(handleViewportPointerDown) && unref(handleViewportPointerDown)(...args), ["self"]))
								}, [createBaseVNode("div", _hoisted_6$3, [createBaseVNode("span", _hoisted_7$1, toDisplayString(unref(longestLabel)), 1), _cache[14] || (_cache[14] = createBaseVNode("span", { class: "size-3.5 shrink-0" }, null, -1))]), (openBlock(), createBlock(unref(ComboboxVirtualizer_default), {
									key: `${unref(directory).join("/")}:${unref(searchQuery)}`,
									options: unref(browseOptions),
									"estimate-size": 32,
									"text-content": (option) => option.label
								}, {
									default: withCtx(({ option }) => [createVNode(unref(ComboboxItem_default), {
										value: option,
										"text-value": option.label,
										"aria-label": accessibleOptionLabel(option),
										class: normalizeClass(unref(cn)("flex h-8 w-full cursor-pointer items-center justify-between gap-3 rounded-sm p-2 outline-none select-none", "hover:bg-secondary data-highlighted:bg-secondary", "data-[state=checked]:bg-foreground/10 data-[state=checked]:hover:bg-foreground/10 data-[state=checked]:data-highlighted:bg-foreground/20")),
										onSelect: ($event) => handleOptionSelect($event, option)
									}, {
										default: withCtx(() => [
											option.kind === "folder" ? (openBlock(), createElementBlock("i", _hoisted_8$1)) : createCommentVNode("", true),
											createBaseVNode("span", _hoisted_9$1, toDisplayString(option.label), 1),
											option.kind === "folder" ? (openBlock(), createElementBlock("i", _hoisted_10$1)) : createCommentVNode("", true),
											createVNode(unref(ComboboxItemIndicator_default), { class: "flex shrink-0 items-center justify-center" }, {
												default: withCtx(() => [..._cache[15] || (_cache[15] = [createBaseVNode("i", {
													class: "icon-[lucide--check] size-3.5 text-foreground",
													"aria-hidden": "true"
												}, null, -1)])]),
												_: 1
											})
										]),
										_: 2
									}, 1032, [
										"value",
										"text-value",
										"aria-label",
										"class",
										"onSelect"
									])]),
									_: 1
								}, 8, ["options", "text-content"]))], 42, _hoisted_5$3),
								unref(browseOptions).length === 0 ? (openBlock(), createElementBlock("div", _hoisted_11, toDisplayString(_ctx.$t("g.noResultsFound")), 1)) : createCommentVNode("", true)
							]),
							_: 1
						}, 8, [
							"class",
							"style",
							"onKeydownCapture",
							"onFocusOutside"
						])]),
						_: 1
					}))]),
					_: 3
				}, 8, [
					"open",
					"model-value",
					"disabled"
				])]),
				_: 3
			}, 8, [
				"widget-id",
				"display-label",
				"input-id",
				"value-text",
				"root-class"
			]);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownInput.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$5 = ["id"];
var _hoisted_2$5 = {
	class: "min-w-0 flex-1 truncate py-2 text-left",
	"data-part": "dropdown-summary"
};
var _hoisted_3$3 = { key: 0 };
var _hoisted_4$3 = { key: 1 };
var _hoisted_5$2 = {
	key: 1,
	class: "icon-[lucide--folder-search]",
	"aria-hidden": "true"
};
var _hoisted_6$2 = [
	"aria-label",
	"multiple",
	"disabled",
	"accept"
];
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownInput.vue
var FormDropdownInput_default = /* @__PURE__ */ defineComponent({
	__name: "FormDropdownInput",
	props: {
		inputId: {},
		isOpen: { type: Boolean },
		placeholder: { default: "Select..." },
		selectedItems: {},
		maxSelectable: {},
		uploadable: { type: Boolean },
		disabled: { type: Boolean },
		accept: {},
		isUploading: { type: Boolean }
	},
	emits: ["select-click", "file-change"],
	setup(__props, { expose: __expose, emit: __emit }) {
		const { t } = useI18n();
		const emit = __emit;
		const theButtonStyle = computed(() => cn("border-0 bg-input text-muted-foreground outline-none", __props.disabled ? "cursor-not-allowed" : "cursor-pointer hover:bg-muted", __props.selectedItems.length > 0 && "text-foreground"));
		const buttonRef = ref();
		const fileInputRef = useTemplateRef("fileInputRef");
		function focus() {
			buttonRef.value?.focus();
		}
		/**
		* Open the native file picker without a user click on the input itself.
		* Must be invoked synchronously from a user-initiated event handler so the
		* browser's transient activation requirement is satisfied. Falls back to
		* `click()` on browsers that predate showPicker (Chrome <99, Firefox <101,
		* Safari <16).
		*/
		function showPicker() {
			const input = fileInputRef.value;
			if (typeof input.showPicker === "function") input.showPicker();
			else input.click();
		}
		__expose({
			focus,
			showPicker,
			anchor: buttonRef
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", { class: normalizeClass(unref(cn)(unref(WidgetInputBaseClass), "flex text-xs leading-none", { "cursor-not-allowed opacity-50 outline-node-border": __props.disabled })) }, [
				createBaseVNode("button", {
					id: __props.inputId,
					ref_key: "buttonRef",
					ref: buttonRef,
					"data-part": "dropdown-trigger",
					class: normalizeClass(unref(cn)(theButtonStyle.value, "flex h-8 min-w-0 flex-1 items-center justify-between gap-1 px-2", {
						"rounded-l-lg": __props.uploadable,
						"rounded-lg": !__props.uploadable
					})),
					onClick: _cache[0] || (_cache[0] = ($event) => emit("select-click", $event))
				}, [createBaseVNode("span", _hoisted_2$5, [!__props.selectedItems.length ? (openBlock(), createElementBlock("span", _hoisted_3$3, toDisplayString(__props.placeholder), 1)) : (openBlock(), createElementBlock("span", _hoisted_4$3, toDisplayString(__props.selectedItems.map((item) => item.label ?? item.name).join(", ")), 1))]), createBaseVNode("i", { class: normalizeClass(["icon-[lucide--chevron-down]", unref(cn)("text-muted-foreground transition-transform duration-200", __props.isOpen && "rotate-180")]) }, null, 2)], 10, _hoisted_1$5),
				renderSlot(_ctx.$slots, "anchor", { element: buttonRef.value }),
				__props.uploadable ? (openBlock(), createElementBlock("label", {
					key: 0,
					class: normalizeClass(unref(cn)(theButtonStyle.value, "relative", "flex size-8 items-center justify-center rounded-r-lg border-l border-node-border")),
					"data-part": "dropdown-upload"
				}, [__props.isUploading ? (openBlock(), createBlock(Loader_default, {
					key: 0,
					size: "sm"
				})) : (openBlock(), createElementBlock("i", _hoisted_5$2)), createBaseVNode("input", {
					ref_key: "fileInputRef",
					ref: fileInputRef,
					type: "file",
					class: "absolute inset-0 -z-1 opacity-0",
					"aria-label": unref(t)("g.upload"),
					multiple: __props.maxSelectable > 1,
					disabled: __props.disabled,
					accept: __props.accept,
					onChange: _cache[1] || (_cache[1] = ($event) => emit("file-change", $event))
				}, null, 40, _hoisted_6$2)], 2)) : createCommentVNode("", true)
			], 2);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/shared.ts
/** Marks the dropdown's teleported popover panels so a press inside them does not dismiss the dropdown. */
var DROPDOWN_PANEL_CLASS = "comfy-form-dropdown-panel";
async function defaultSearcher(query, items) {
	if (query.trim() === "") return items;
	const words = query.trim().toLowerCase().split(" ");
	return items.filter((item) => {
		const name = item.name.toLowerCase();
		const label = item.label?.toLowerCase() ?? "";
		return words.every((word) => name.includes(word) || label.includes(word));
	});
}
/**
* Create a SortOption that delegates to the shared sortAssets utility
*/
function createSortOption(id, name) {
	return {
		id,
		name,
		sorter: ({ items }) => sortAssets(items, id)
	};
}
function getDefaultSortOptions() {
	return [createSortOption("default", t("assetBrowser.sortUnsorted")), createSortOption("name-asc", t("assetBrowser.sortAZ"))];
}
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownMenuActions.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$4 = { class: "flex gap-2 px-4 text-muted-foreground" };
var _hoisted_2$4 = {
	key: 0,
	role: "status",
	"aria-live": "polite",
	"aria-atomic": "true",
	class: "sr-only"
};
var _hoisted_3$2 = {
	key: 0,
	class: "absolute -top-0.5 -left-0.5 size-2 rounded-full bg-muted-foreground"
};
var _hoisted_4$2 = {
	key: 0,
	class: "icon-[lucide--check]"
};
var _hoisted_5$1 = {
	key: 0,
	class: "absolute -top-0.5 -left-0.5 size-2 rounded-full bg-muted-foreground"
};
var _hoisted_6$1 = {
	key: 0,
	class: "icon-[lucide--check]",
	"aria-hidden": "true"
};
var _hoisted_7 = {
	key: 0,
	class: "absolute -top-0.5 -left-0.5 size-2 rounded-full bg-muted-foreground"
};
var _hoisted_8 = {
	key: 0,
	class: "icon-[lucide--check]"
};
var _hoisted_9 = {
	key: 0,
	class: "absolute -top-0.5 -left-0.5 size-2 rounded-full bg-muted-foreground"
};
var _hoisted_10 = {
	key: 0,
	class: "icon-[lucide--check]"
};
var layoutSwitchItemStyle = "size-6 flex rounded-sm transition-all duration-150 hover:scale-108 hover:text-foreground active:scale-95";
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownMenuActions.vue
var FormDropdownMenuActions_default = /* @__PURE__ */ defineComponent({
	__name: "FormDropdownMenuActions",
	props: /*@__PURE__*/ mergeModels({
		sortOptions: {},
		showOwnershipFilter: { type: Boolean },
		ownershipOptions: {},
		showBaseModelFilter: { type: Boolean },
		baseModelOptions: {},
		candidateLabel: {},
		hasThumbnailSizes: { type: Boolean }
	}, {
		"layoutMode": {},
		"layoutModeModifiers": {},
		"thumbnailSize": {},
		"thumbnailSizeModifiers": {},
		"searchQuery": {},
		"searchQueryModifiers": {},
		"sortSelected": {},
		"sortSelectedModifiers": {},
		"ownershipSelected": { default: "all" },
		"ownershipSelectedModifiers": {},
		"baseModelSelected": { default: () => /* @__PURE__ */ new Set() },
		"baseModelSelectedModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels(["search-enter"], [
		"update:layoutMode",
		"update:thumbnailSize",
		"update:searchQuery",
		"update:sortSelected",
		"update:ownershipSelected",
		"update:baseModelSelected"
	]),
	setup(__props, { emit: __emit }) {
		const { t } = useI18n();
		const emit = __emit;
		const layoutMode = useModel(__props, "layoutMode");
		const thumbnailSize = useModel(__props, "thumbnailSize");
		const searchQuery = useModel(__props, "searchQuery");
		const sortSelected = useModel(__props, "sortSelected");
		const ownershipSelected = useModel(__props, "ownershipSelected");
		const baseModelSelected = useModel(__props, "baseModelSelected");
		const actionButtonStyle = cn("h-8 rounded-lg bg-zinc-500/20 outline-1 -outline-offset-1 outline-node-border transition-all duration-150");
		const actionPopoverClass = cn(DROPDOWN_PANEL_CLASS, "pointer-events-auto flex w-auto min-w-32 flex-col gap-2 rounded-lg border-none bg-node p-2 shadow-lg outline -outline-offset-1 outline-node-border data-[state=closed]:animate-none data-[state=open]:animate-none");
		const sortTriggerRef = useTemplateRef("sortTriggerRef");
		const isSortPopoverOpen = ref(false);
		const isThumbnailSizeOpen = ref(false);
		const thumbnailSizes = [
			"compact",
			"standard",
			"large"
		];
		function selectThumbnailSize(size) {
			thumbnailSize.value = size;
			isThumbnailSizeOpen.value = false;
		}
		function closeSortPopover() {
			isSortPopoverOpen.value = false;
		}
		function handleSortSelected(item) {
			sortSelected.value = item.id;
			closeSortPopover();
		}
		const ownershipTriggerRef = useTemplateRef("ownershipTriggerRef");
		const isOwnershipPopoverOpen = ref(false);
		function closeOwnershipPopover() {
			isOwnershipPopoverOpen.value = false;
		}
		function handleOwnershipSelected(item) {
			ownershipSelected.value = item.value;
			closeOwnershipPopover();
		}
		const baseModelTriggerRef = useTemplateRef("baseModelTriggerRef");
		const isBaseModelPopoverOpen = ref(false);
		usePopoverViewportDismiss(isSortPopoverOpen, () => unrefElement(sortTriggerRef));
		usePopoverViewportDismiss(isOwnershipPopoverOpen, () => unrefElement(ownershipTriggerRef));
		usePopoverViewportDismiss(isBaseModelPopoverOpen, () => unrefElement(baseModelTriggerRef));
		function toggleBaseModelSelection(item) {
			const current = new Set(baseModelSelected.value);
			baseModelSelected.value = current.has(item.value) ? new Set([...current].filter((v) => v !== item.value)) : /* @__PURE__ */ new Set([...current, item.value]);
		}
		function handleSearchEnter(event) {
			event.preventDefault();
			emit("search-enter");
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$4, [
				createVNode(unref(AsyncSearchInput_default), {
					modelValue: searchQuery.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => searchQuery.value = $event),
					"clear-label": _ctx.$t("g.clear"),
					placeholder: _ctx.$t("g.searchPlaceholder", { subject: "" }),
					"accessible-label": _ctx.$t("g.search"),
					autofocus: "",
					class: normalizeClass(unref(cn)(unref(actionButtonStyle), "min-w-0 hover:outline-muted-foreground/80", "focus-within:ring-0 focus-within:outline-ring/80")),
					onEnter: handleSearchEnter
				}, null, 8, [
					"modelValue",
					"clear-label",
					"placeholder",
					"accessible-label",
					"class"
				]),
				__props.candidateLabel ? (openBlock(), createElementBlock("span", _hoisted_2$4, toDisplayString(unref(t)("widgets.uploadSelect.topResult", { result: __props.candidateLabel })), 1)) : createCommentVNode("", true),
				createVNode(unref(PopoverRoot_default), {
					open: isSortPopoverOpen.value,
					"onUpdate:open": _cache[1] || (_cache[1] = ($event) => isSortPopoverOpen.value = $event)
				}, {
					default: withCtx(() => [createVNode(unref(PopoverTrigger_default), { "as-child": "" }, {
						default: withCtx(() => [createVNode(unref(Button_default), {
							ref_key: "sortTriggerRef",
							ref: sortTriggerRef,
							"aria-label": unref(t)("assetBrowser.sortBy"),
							title: unref(t)("assetBrowser.sortBy"),
							variant: "textonly",
							size: "icon",
							class: normalizeClass(unref(cn)(unref(actionButtonStyle), "hover:outline-muted-foreground active:scale-95"))
						}, {
							default: withCtx(() => [sortSelected.value !== "default" ? (openBlock(), createElementBlock("div", _hoisted_3$2)) : createCommentVNode("", true), _cache[8] || (_cache[8] = createBaseVNode("i", { class: "icon-[lucide--arrow-up-down]" }, null, -1))]),
							_: 1
						}, 8, [
							"aria-label",
							"title",
							"class"
						])]),
						_: 1
					}), createVNode(unref(PopoverContent_default), {
						align: "start",
						"side-offset": 12,
						class: normalizeClass(unref(actionPopoverClass))
					}, {
						default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.sortOptions, (item) => {
							return openBlock(), createBlock(unref(Button_default), {
								key: item.name,
								variant: "textonly",
								size: "unset",
								class: "flex h-6 justify-between text-left",
								onClick: ($event) => handleSortSelected(item)
							}, {
								default: withCtx(() => [createBaseVNode("span", null, toDisplayString(item.name), 1), sortSelected.value === item.id ? (openBlock(), createElementBlock("i", _hoisted_4$2)) : createCommentVNode("", true)]),
								_: 2
							}, 1032, ["onClick"]);
						}), 128))]),
						_: 1
					}, 8, ["class"])]),
					_: 1
				}, 8, ["open"]),
				__props.hasThumbnailSizes && layoutMode.value === "grid" ? (openBlock(), createBlock(unref(PopoverRoot_default), {
					key: 1,
					open: isThumbnailSizeOpen.value,
					"onUpdate:open": _cache[2] || (_cache[2] = ($event) => isThumbnailSizeOpen.value = $event)
				}, {
					default: withCtx(() => [createVNode(unref(PopoverTrigger_default), { "as-child": "" }, {
						default: withCtx(() => [createVNode(unref(Button_default), {
							"aria-label": unref(t)("widgets.uploadSelect.thumbnailSize"),
							title: unref(t)("widgets.uploadSelect.thumbnailSize"),
							variant: "textonly",
							size: "icon",
							class: normalizeClass(unref(cn)(unref(actionButtonStyle), "hover:outline-muted-foreground active:scale-95"))
						}, {
							default: withCtx(() => [thumbnailSize.value !== "standard" ? (openBlock(), createElementBlock("div", _hoisted_5$1)) : createCommentVNode("", true), _cache[9] || (_cache[9] = createBaseVNode("i", {
								class: "icon-[lucide--image-upscale]",
								"aria-hidden": "true"
							}, null, -1))]),
							_: 1
						}, 8, [
							"aria-label",
							"title",
							"class"
						])]),
						_: 1
					}), createVNode(unref(PopoverContent_default), {
						align: "start",
						"side-offset": 12,
						class: normalizeClass(unref(actionPopoverClass))
					}, {
						default: withCtx(() => [(openBlock(), createElementBlock(Fragment, null, renderList(thumbnailSizes, (size) => {
							return createVNode(unref(Button_default), {
								key: size,
								variant: "textonly",
								size: "unset",
								class: "flex h-6 justify-between text-left",
								"aria-pressed": thumbnailSize.value === size,
								onClick: ($event) => selectThumbnailSize(size)
							}, {
								default: withCtx(() => [createBaseVNode("span", null, toDisplayString(unref(t)(`widgets.uploadSelect.thumbnailSizes.${size}`)), 1), thumbnailSize.value === size ? (openBlock(), createElementBlock("i", _hoisted_6$1)) : createCommentVNode("", true)]),
								_: 2
							}, 1032, ["aria-pressed", "onClick"]);
						}), 64))]),
						_: 1
					}, 8, ["class"])]),
					_: 1
				}, 8, ["open"])) : createCommentVNode("", true),
				__props.showOwnershipFilter && __props.ownershipOptions?.length ? (openBlock(), createBlock(unref(PopoverRoot_default), {
					key: 2,
					open: isOwnershipPopoverOpen.value,
					"onUpdate:open": _cache[3] || (_cache[3] = ($event) => isOwnershipPopoverOpen.value = $event)
				}, {
					default: withCtx(() => [createVNode(unref(PopoverTrigger_default), { "as-child": "" }, {
						default: withCtx(() => [createVNode(unref(Button_default), {
							ref_key: "ownershipTriggerRef",
							ref: ownershipTriggerRef,
							"aria-label": unref(t)("assetBrowser.ownership"),
							title: unref(t)("assetBrowser.ownership"),
							variant: "textonly",
							size: "icon",
							class: normalizeClass(unref(cn)(unref(actionButtonStyle), "hover:outline-muted-foreground active:scale-95"))
						}, {
							default: withCtx(() => [ownershipSelected.value !== "all" ? (openBlock(), createElementBlock("div", _hoisted_7)) : createCommentVNode("", true), _cache[10] || (_cache[10] = createBaseVNode("i", { class: "icon-[lucide--user]" }, null, -1))]),
							_: 1
						}, 8, [
							"aria-label",
							"title",
							"class"
						])]),
						_: 1
					}), createVNode(unref(PopoverContent_default), {
						align: "start",
						"side-offset": 12,
						class: normalizeClass(unref(actionPopoverClass))
					}, {
						default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.ownershipOptions, (item) => {
							return openBlock(), createBlock(unref(Button_default), {
								key: item.value,
								variant: "textonly",
								size: "unset",
								class: "flex h-6 justify-between text-left",
								onClick: ($event) => handleOwnershipSelected(item)
							}, {
								default: withCtx(() => [createBaseVNode("span", null, toDisplayString(item.name), 1), ownershipSelected.value === item.value ? (openBlock(), createElementBlock("i", _hoisted_8)) : createCommentVNode("", true)]),
								_: 2
							}, 1032, ["onClick"]);
						}), 128))]),
						_: 1
					}, 8, ["class"])]),
					_: 1
				}, 8, ["open"])) : createCommentVNode("", true),
				__props.showBaseModelFilter && __props.baseModelOptions?.length ? (openBlock(), createBlock(unref(PopoverRoot_default), {
					key: 3,
					open: isBaseModelPopoverOpen.value,
					"onUpdate:open": _cache[5] || (_cache[5] = ($event) => isBaseModelPopoverOpen.value = $event)
				}, {
					default: withCtx(() => [createVNode(unref(PopoverTrigger_default), { "as-child": "" }, {
						default: withCtx(() => [createVNode(unref(Button_default), {
							ref_key: "baseModelTriggerRef",
							ref: baseModelTriggerRef,
							"aria-label": unref(t)("assetBrowser.baseModel"),
							title: unref(t)("assetBrowser.baseModel"),
							variant: "textonly",
							size: "icon",
							class: normalizeClass(unref(cn)(unref(actionButtonStyle), "hover:outline-muted-foreground active:scale-95"))
						}, {
							default: withCtx(() => [baseModelSelected.value.size > 0 ? (openBlock(), createElementBlock("div", _hoisted_9)) : createCommentVNode("", true), _cache[11] || (_cache[11] = createBaseVNode("i", { class: "icon-[comfy--ai-model]" }, null, -1))]),
							_: 1
						}, 8, [
							"aria-label",
							"title",
							"class"
						])]),
						_: 1
					}), createVNode(unref(PopoverContent_default), {
						align: "start",
						"side-offset": 12,
						class: normalizeClass(unref(actionPopoverClass))
					}, {
						default: withCtx(() => [
							(openBlock(true), createElementBlock(Fragment, null, renderList(__props.baseModelOptions, (item) => {
								return openBlock(), createBlock(unref(Button_default), {
									key: item.value,
									variant: "textonly",
									size: "unset",
									class: "flex h-6 justify-between text-left",
									onClick: ($event) => toggleBaseModelSelection(item)
								}, {
									default: withCtx(() => [createBaseVNode("span", null, toDisplayString(item.name), 1), baseModelSelected.value.has(item.value) ? (openBlock(), createElementBlock("i", _hoisted_10)) : createCommentVNode("", true)]),
									_: 2
								}, 1032, ["onClick"]);
							}), 128)),
							_cache[12] || (_cache[12] = createBaseVNode("span", { class: "h-0 w-full border-b" }, null, -1)),
							createVNode(unref(Button_default), {
								variant: "textonly",
								size: "unset",
								class: "flex h-6 justify-between text-left",
								onClick: _cache[4] || (_cache[4] = ($event) => baseModelSelected.value = /* @__PURE__ */ new Set())
							}, {
								default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("g.clearFilters")), 1)]),
								_: 1
							})
						]),
						_: 1
					}, 8, ["class"])]),
					_: 1
				}, 8, ["open"])) : createCommentVNode("", true),
				createBaseVNode("div", { class: normalizeClass(unref(cn)(unref(actionButtonStyle), "flex items-center justify-center gap-1 p-1 hover:outline-muted-foreground")) }, [createVNode(unref(Button_default), {
					"aria-label": unref(t)("assetBrowser.listView"),
					title: unref(t)("assetBrowser.listView"),
					variant: "textonly",
					size: "unset",
					class: normalizeClass(unref(cn)(layoutSwitchItemStyle, layoutMode.value === "list" && "bg-muted")),
					onClick: _cache[6] || (_cache[6] = ($event) => layoutMode.value = "list")
				}, {
					default: withCtx(() => [..._cache[13] || (_cache[13] = [createBaseVNode("i", { class: "icon-[lucide--list]" }, null, -1)])]),
					_: 1
				}, 8, [
					"aria-label",
					"title",
					"class"
				]), createVNode(unref(Button_default), {
					"aria-label": unref(t)("assetBrowser.gridView"),
					title: unref(t)("assetBrowser.gridView"),
					variant: "textonly",
					size: "unset",
					class: normalizeClass(unref(cn)(layoutSwitchItemStyle, layoutMode.value === "grid" && "bg-muted")),
					onClick: _cache[7] || (_cache[7] = ($event) => layoutMode.value = "grid")
				}, {
					default: withCtx(() => [..._cache[14] || (_cache[14] = [createBaseVNode("i", { class: "icon-[lucide--layout-grid]" }, null, -1)])]),
					_: 1
				}, 8, [
					"aria-label",
					"title",
					"class"
				])], 2)
			]);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownMenuFilter.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$3 = { class: "mb-4 flex flex-wrap gap-1 px-4 text-muted-foreground" };
var _hoisted_2$3 = ["disabled", "onClick"];
var uploadButtonStyle = "ml-auto flex transition-all duration-150 hover:bg-foreground/90 active:scale-95";
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownMenuFilter.vue
var FormDropdownMenuFilter_default = /* @__PURE__ */ defineComponent({
	__name: "FormDropdownMenuFilter",
	props: /*@__PURE__*/ mergeModels({
		filterOptions: {},
		uploadable: { type: Boolean }
	}, {
		"filterSelected": {},
		"filterSelectedModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels(["show-picker"], ["update:filterSelected"]),
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const filterSelected = useModel(__props, "filterSelected");
		const { isUploadButtonEnabled, showUploadDialog } = useModelUpload();
		const singleFilterOption = computed(() => __props.filterOptions.length === 1);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$3, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.filterOptions, (option) => {
				return openBlock(), createElementBlock("button", {
					key: option.value,
					type: "button",
					disabled: singleFilterOption.value,
					class: normalizeClass(unref(cn)("inline-flex appearance-none items-center justify-center rounded-md border-0 px-4 py-2 text-foreground select-none", !singleFilterOption.value && "cursor-pointer transition-all duration-150 hover:text-foreground active:scale-95", !singleFilterOption.value && filterSelected.value === option.value ? "bg-muted" : "bg-transparent hover:bg-accent")),
					onClick: ($event) => filterSelected.value = option.value
				}, toDisplayString(option.name), 11, _hoisted_2$3);
			}), 128)), unref(isUploadButtonEnabled) && singleFilterOption.value ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: "inverted",
				size: "md",
				class: normalizeClass(uploadButtonStyle),
				onClick: unref(showUploadDialog)
			}, {
				default: withCtx(() => [_cache[1] || (_cache[1] = createBaseVNode("i", { class: "icon-[lucide--folder-input]" }, null, -1)), createBaseVNode("span", null, toDisplayString(_ctx.$t("g.import")), 1)]),
				_: 1
			}, 8, ["onClick"])) : __props.uploadable ? (openBlock(), createBlock(unref(Button_default), {
				key: 1,
				title: _ctx.$t("g.upload"),
				variant: "inverted",
				size: "md",
				class: normalizeClass(uploadButtonStyle),
				onClick: _cache[0] || (_cache[0] = ($event) => emit("show-picker"))
			}, {
				default: withCtx(() => [_cache[2] || (_cache[2] = createBaseVNode("i", { class: "icon-[lucide--folder-search]" }, null, -1)), createBaseVNode("span", null, toDisplayString(_ctx.$t("g.upload")), 1)]),
				_: 1
			}, 8, ["title"])) : createCommentVNode("", true)]);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/types.ts
var AssetKindKey = Symbol("assetKind");
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownMenuItem.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = ["aria-label"];
var _hoisted_2$2 = ["src", "aria-label"];
var _hoisted_3$1 = ["src", "alt"];
var _hoisted_4$1 = {
	key: 3,
	"data-testid": "dropdown-item-mesh-placeholder",
	class: "flex size-full items-center justify-center bg-muted"
};
var _hoisted_5 = {
	key: 4,
	"data-testid": "dropdown-item-media-placeholder",
	class: "size-full bg-linear-to-tr from-blue-400 via-teal-500 to-green-400"
};
var _hoisted_6 = {
	key: 0,
	class: "block text-xs text-muted-foreground"
};
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownMenuItem.vue
var FormDropdownMenuItem_default = /* @__PURE__ */ defineComponent({
	__name: "FormDropdownMenuItem",
	props: {
		index: {},
		selected: { type: Boolean },
		candidate: { type: Boolean },
		previewUrl: {},
		name: {},
		label: {},
		layout: {}
	},
	emits: ["click", "mediaLoad"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const { t } = useI18n();
		const emit = __emit;
		const actualDimensions = ref(null);
		const assetKind = inject(AssetKindKey);
		const isVideo = computed(() => assetKind?.value === "video");
		const isMesh = computed(() => assetKind?.value === "mesh");
		const mediaContainerRef = ref();
		const resolvedMeshPreview = ref(null);
		const meshPreviewAttempted = ref(false);
		function toLookupName(name) {
			const stripped = name.replace(/ \[output\]$/, "");
			const slash = stripped.lastIndexOf("/");
			return slash === -1 ? stripped : stripped.substring(slash + 1);
		}
		async function resolveMeshPreview() {
			if (!isAssetPreviewSupported()) return;
			const url = await findServerPreviewUrl(toLookupName(props.name));
			if (url) resolvedMeshPreview.value = url;
		}
		useIntersectionObserver(mediaContainerRef, ([entry]) => {
			if (!entry.isIntersecting) return;
			if (!isMesh.value || meshPreviewAttempted.value) return;
			meshPreviewAttempted.value = true;
			resolveMeshPreview();
		});
		watch(() => props.name, () => {
			meshPreviewAttempted.value = false;
			resolvedMeshPreview.value = null;
		});
		const displayedPreviewUrl = computed(() => isMesh.value ? resolvedMeshPreview.value : props.previewUrl);
		function handleClick() {
			emit("click", props.index);
		}
		function handleImageLoad(event) {
			emit("mediaLoad", event);
			if (!event.target || !(event.target instanceof HTMLImageElement)) return;
			const img = event.target;
			if (img.naturalWidth && img.naturalHeight) actualDimensions.value = `${img.naturalWidth} x ${img.naturalHeight}`;
		}
		function handleVideoLoad(event) {
			emit("mediaLoad", event);
			if (!event.target || !(event.target instanceof HTMLVideoElement)) return;
			const video = event.target;
			if (video.videoWidth && video.videoHeight) actualDimensions.value = `${video.videoWidth} x ${video.videoHeight}`;
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: normalizeClass(unref(cn)("group/item flex cursor-pointer gap-1 bg-input select-none", "transition-[transform,box-shadow,background-color] duration-150", {
					"flex-col text-center": __props.layout === "grid",
					"max-h-16 flex-row rounded-lg text-left hover:scale-102 active:scale-98": __props.layout === "list",
					"flex-row rounded-lg text-left hover:bg-muted": __props.layout === "list-small",
					"ring-2 ring-muted-foreground": __props.layout === "list" && __props.selected
				}, __props.candidate && !__props.selected && __props.layout !== "grid" && "bg-muted")),
				onClick: handleClick
			}, [__props.layout !== "list-small" ? (openBlock(), createElementBlock("div", {
				key: 0,
				ref_key: "mediaContainerRef",
				ref: mediaContainerRef,
				class: normalizeClass(unref(cn)("relative", "aspect-square w-full overflow-hidden outline-1 -outline-offset-1 outline-border", "transition-[transform,box-shadow] duration-150", {
					"w-16 shrink-0 rounded-l-lg": __props.layout === "list",
					"rounded-sm group-hover/item:scale-108 group-active/item:scale-95": __props.layout === "grid",
					"ring-2 ring-muted-foreground": __props.layout === "grid" && (__props.selected || __props.candidate)
				}))
			}, [__props.selected ? (openBlock(), createElementBlock("div", {
				key: 0,
				"aria-label": unref(t)("g.selected"),
				role: "img",
				class: "absolute top-1 left-1 size-4 rounded-full border border-foreground bg-foreground"
			}, [..._cache[0] || (_cache[0] = [createBaseVNode("i", {
				class: "bold icon-[lucide--check] size-3 translate-y-[-0.5px] text-background",
				"aria-hidden": "true"
			}, null, -1)])], 8, _hoisted_1$2)) : createCommentVNode("", true), __props.previewUrl && isVideo.value ? (openBlock(), createElementBlock("video", {
				key: 1,
				src: __props.previewUrl,
				"aria-label": __props.label ?? __props.name,
				class: "size-full object-cover",
				preload: "metadata",
				muted: "",
				onLoadeddata: handleVideoLoad
			}, null, 40, _hoisted_2$2)) : displayedPreviewUrl.value ? (openBlock(), createElementBlock("img", {
				key: 2,
				src: displayedPreviewUrl.value,
				alt: __props.name,
				draggable: "false",
				class: "size-full object-cover",
				onLoad: handleImageLoad
			}, null, 40, _hoisted_3$1)) : isMesh.value ? (openBlock(), createElementBlock("div", _hoisted_4$1, [..._cache[1] || (_cache[1] = [createBaseVNode("i", { class: "icon-[lucide--box] text-3xl text-muted-foreground" }, null, -1)])])) : (openBlock(), createElementBlock("div", _hoisted_5))], 2)) : createCommentVNode("", true), createBaseVNode("div", { class: normalizeClass(unref(cn)("flex gap-1", {
				"flex-col": __props.layout === "grid",
				"w-full min-w-0 flex-col justify-center px-4 py-1": __props.layout === "list",
				"w-full flex-row items-center justify-between p-2": __props.layout === "list-small"
			})) }, [createVNode(unref(Tooltip_default), { disabled: __props.layout !== "grid" }, {
				default: withCtx(() => [createVNode(unref(TooltipTrigger_default), { "as-child": "" }, {
					default: withCtx(() => [createBaseVNode("span", { class: normalizeClass(unref(cn)("line-clamp-2 block overflow-hidden text-xs wrap-break-word", "transition-colors duration-150", !!__props.selected && "text-foreground")) }, toDisplayString(__props.label ?? __props.name), 3)]),
					_: 1
				}), createVNode(unref(TooltipContent_default), null, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.label ?? __props.name), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["disabled"]), actualDimensions.value ? (openBlock(), createElementBlock("span", _hoisted_6, toDisplayString(actualDimensions.value), 1)) : createCommentVNode("", true)], 2)], 2);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownMenu.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = {
	key: 1,
	class: "flex h-50 items-center justify-center"
};
var _hoisted_2$1 = ["title", "aria-label"];
var _hoisted_3 = {
	key: 3,
	class: "flex items-center justify-center py-2",
	"data-testid": "form-dropdown-loading-more"
};
var _hoisted_4 = ["aria-label"];
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownMenu.vue
var FormDropdownMenu_default = /* @__PURE__ */ defineComponent({
	__name: "FormDropdownMenu",
	props: /*@__PURE__*/ mergeModels({
		items: {},
		isSelected: { type: Function },
		uploadable: { type: Boolean },
		filterOptions: {},
		sortOptions: {},
		showOwnershipFilter: { type: Boolean },
		ownershipOptions: {},
		showBaseModelFilter: { type: Boolean },
		baseModelOptions: {},
		candidateIndex: { default: () => -1 },
		candidateLabel: {},
		hasThumbnailSizes: { type: Boolean }
	}, {
		"filterSelected": {},
		"filterSelectedModifiers": {},
		"layoutMode": {},
		"layoutModeModifiers": {},
		"thumbnailSize": {},
		"thumbnailSizeModifiers": {},
		"sortSelected": {},
		"sortSelectedModifiers": {},
		"searchQuery": {},
		"searchQueryModifiers": {},
		"ownershipSelected": {},
		"ownershipSelectedModifiers": {},
		"baseModelSelected": {},
		"baseModelSelectedModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels([
		"item-click",
		"search-enter",
		"show-picker"
	], [
		"update:filterSelected",
		"update:layoutMode",
		"update:thumbnailSize",
		"update:sortSelected",
		"update:searchQuery",
		"update:ownershipSelected",
		"update:baseModelSelected"
	]),
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const filterSelected = useModel(__props, "filterSelected");
		const layoutMode = useModel(__props, "layoutMode");
		const thumbnailSize = useModel(__props, "thumbnailSize");
		const sortSelected = useModel(__props, "sortSelected");
		const searchQuery = useModel(__props, "searchQuery");
		const ownershipSelected = useModel(__props, "ownershipSelected");
		const baseModelSelected = useModel(__props, "baseModelSelected");
		const LAYOUT_CONFIGS = {
			grid: {
				maxColumns: 8,
				itemHeight: 120,
				minItemWidth: 96,
				gap: "var(--spacing-4) var(--spacing-2)"
			},
			list: {
				maxColumns: 1,
				itemHeight: 64,
				gap: "var(--spacing-2)"
			},
			"list-small": {
				maxColumns: 1,
				itemHeight: 40,
				gap: "var(--spacing-1)"
			}
		};
		const thumbnailLayouts = {
			compact: {
				maxColumns: 10,
				itemHeight: 104,
				minItemWidth: 76
			},
			standard: LAYOUT_CONFIGS.grid,
			large: {
				maxColumns: 1,
				itemHeight: 412
			}
		};
		const layoutConfig = computed(() => {
			const layout = layoutMode.value ?? "grid";
			return layout === "grid" ? {
				...LAYOUT_CONFIGS.grid,
				...thumbnailLayouts[thumbnailSize.value ?? "standard"]
			} : LAYOUT_CONFIGS[layout];
		});
		const gridStyle = computed(() => ({
			display: "grid",
			gap: layoutConfig.value.gap,
			padding: "1rem",
			width: "100%"
		}));
		const menuItems = computed(() => pagedItems(__props.items));
		const hasMore = computed(() => isPaged(__props.items) && toValue(__props.items.hasMore));
		const isLoadingMore = computed(() => isPaged(__props.items) && toValue(__props.items.isLoading));
		function loadMore() {
			return isPaged(__props.items) ? __props.items.loadMore() : void 0;
		}
		const onWheel = (event) => {
			if (event.ctrlKey || event.metaKey) event.preventDefault();
		};
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: "flex min-h-0 flex-1 flex-col rounded-lg bg-node py-4 outline -outline-offset-1 outline-node-border",
				"data-capture-wheel": "true",
				"data-testid": "form-dropdown-menu",
				onWheel
			}, [
				__props.filterOptions.length > 0 ? (openBlock(), createBlock(FormDropdownMenuFilter_default, {
					key: 0,
					"filter-selected": filterSelected.value,
					"onUpdate:filterSelected": _cache[0] || (_cache[0] = ($event) => filterSelected.value = $event),
					"filter-options": __props.filterOptions,
					uploadable: __props.uploadable,
					onShowPicker: _cache[1] || (_cache[1] = ($event) => emit("show-picker"))
				}, null, 8, [
					"filter-selected",
					"filter-options",
					"uploadable"
				])) : createCommentVNode("", true),
				createVNode(FormDropdownMenuActions_default, {
					"layout-mode": layoutMode.value,
					"onUpdate:layoutMode": _cache[2] || (_cache[2] = ($event) => layoutMode.value = $event),
					"sort-selected": sortSelected.value,
					"onUpdate:sortSelected": _cache[3] || (_cache[3] = ($event) => sortSelected.value = $event),
					"search-query": searchQuery.value,
					"onUpdate:searchQuery": _cache[4] || (_cache[4] = ($event) => searchQuery.value = $event),
					"ownership-selected": ownershipSelected.value,
					"onUpdate:ownershipSelected": _cache[5] || (_cache[5] = ($event) => ownershipSelected.value = $event),
					"base-model-selected": baseModelSelected.value,
					"onUpdate:baseModelSelected": _cache[6] || (_cache[6] = ($event) => baseModelSelected.value = $event),
					"thumbnail-size": thumbnailSize.value,
					"onUpdate:thumbnailSize": _cache[7] || (_cache[7] = ($event) => thumbnailSize.value = $event),
					"has-thumbnail-sizes": __props.hasThumbnailSizes,
					"sort-options": __props.sortOptions,
					"show-ownership-filter": __props.showOwnershipFilter,
					"ownership-options": __props.ownershipOptions,
					"show-base-model-filter": __props.showBaseModelFilter,
					"base-model-options": __props.baseModelOptions,
					"candidate-label": __props.candidateLabel,
					onSearchEnter: _cache[8] || (_cache[8] = ($event) => emit("search-enter"))
				}, null, 8, [
					"layout-mode",
					"sort-selected",
					"search-query",
					"ownership-selected",
					"base-model-selected",
					"thumbnail-size",
					"has-thumbnail-sizes",
					"sort-options",
					"show-ownership-filter",
					"ownership-options",
					"show-base-model-filter",
					"base-model-options",
					"candidate-label"
				]),
				menuItems.value.length === 0 && !hasMore.value ? (openBlock(), createElementBlock("div", _hoisted_1$1, [createBaseVNode("i", {
					title: _ctx.$t("g.noItems"),
					"aria-label": _ctx.$t("g.noItems"),
					class: "icon-[lucide--circle-off] size-30 text-muted-foreground/20"
				}, null, 8, _hoisted_2$1)])) : (openBlock(), createBlock(unref(VirtualGrid_default), {
					key: layoutMode.value === "grid" ? thumbnailSize.value : layoutMode.value,
					items: menuItems.value,
					"grid-style": gridStyle.value,
					"max-columns": layoutConfig.value.maxColumns,
					"default-item-height": layoutConfig.value.itemHeight,
					"min-item-width": layoutConfig.value.minItemWidth,
					"buffer-rows": 2,
					class: "mt-2 min-h-0 flex-1",
					"on-load-more": loadMore,
					"can-load-more": hasMore.value
				}, {
					item: withCtx(({ item, index }) => [createVNode(FormDropdownMenuItem_default, {
						index,
						candidate: index === __props.candidateIndex,
						selected: __props.isSelected(item, index),
						"preview-url": item.preview_url ?? "",
						name: item.name,
						label: item.label,
						layout: layoutMode.value,
						onClick: ($event) => emit("item-click", item, index)
					}, null, 8, [
						"index",
						"candidate",
						"selected",
						"preview-url",
						"name",
						"label",
						"layout",
						"onClick"
					])]),
					_: 1
				}, 8, [
					"items",
					"grid-style",
					"max-columns",
					"default-item-height",
					"min-item-width",
					"can-load-more"
				])),
				isLoadingMore.value ? (openBlock(), createElementBlock("div", _hoisted_3, [createBaseVNode("i", {
					"aria-label": _ctx.$t("g.loading"),
					class: "icon-[lucide--loader] size-6 animate-spin text-muted-foreground"
				}, null, 8, _hoisted_4)])) : createCommentVNode("", true)
			], 32);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/resizePanel.ts
var MIN_PANEL_SIZE = {
	width: 320,
	height: 320
};
var VIEWPORT_PADDING = 8;
var HANDLE_AXES = {
	"left-corner": {
		x: -1,
		y: true
	},
	"right-corner": {
		x: 1,
		y: true
	},
	"left-edge": {
		x: -1,
		y: false
	},
	"free-edge": {
		x: 0,
		y: true
	}
};
/**
* Size of a popover panel after `handle` moves by `pointer`. The free
* horizontal edge is the bottom one, or the top one when `growsUp`.
*/
function resizePanel(start, pointer, { handle, growsUp, max }) {
	const axes = HANDLE_AXES[handle];
	const dy = axes.y ? growsUp ? -pointer.y : pointer.y : 0;
	return {
		width: clamp(start.width + axes.x * pointer.x, MIN_PANEL_SIZE.width, max.width),
		height: clamp(start.height + dy, MIN_PANEL_SIZE.height, max.height)
	};
}
/** Largest size `handle` can drag the panel at `rect` to while its moving edges stay inside the viewport. */
function roomInViewport(rect, viewport, { handle, growsUp }) {
	const axes = HANDLE_AXES[handle];
	return {
		width: {
			[-1]: rect.right - VIEWPORT_PADDING,
			0: Infinity,
			1: viewport.width - VIEWPORT_PADDING - rect.left
		}[axes.x],
		height: !axes.y ? Infinity : growsUp ? rect.bottom - VIEWPORT_PADDING : viewport.height - VIEWPORT_PADDING - rect.top
	};
}
/** `size` raised to the minimum panel size, for sizes saved under an older minimum. */
function atLeastMinimumSize(size) {
	return {
		width: Math.max(size.width, MIN_PANEL_SIZE.width),
		height: Math.max(size.height, MIN_PANEL_SIZE.height)
	};
}
/** Whether `handle` grows the panel's right side, which the trigger-aligned popover must shift to keep its left edge in place. */
function growsRight(handle) {
	return HANDLE_AXES[handle].x === 1;
}
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownResizeHandle.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = [
	"role",
	"tabindex",
	"aria-label",
	"aria-hidden",
	"title"
];
var _hoisted_2 = {
	key: 0,
	class: "icon-[lucide--grip] size-3",
	"aria-hidden": "true"
};
var KEYBOARD_STEP = 16;
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdownResizeHandle.vue
var FormDropdownResizeHandle_default = /* @__PURE__ */ defineComponent({
	__name: "FormDropdownResizeHandle",
	props: /*@__PURE__*/ mergeModels({
		handle: {},
		anchor: {}
	}, {
		"size": {},
		"sizeModifiers": {},
		"alignOffset": { default: 0 },
		"alignOffsetModifiers": {},
		"side": {},
		"sideModifiers": {},
		"resizing": {
			type: Boolean,
			default: false
		},
		"resizingModifiers": {}
	}),
	emits: [
		"update:size",
		"update:alignOffset",
		"update:side",
		"update:resizing"
	],
	setup(__props) {
		const KEYBOARD_MOVES = {
			ArrowLeft: {
				x: -16,
				y: 0
			},
			ArrowRight: {
				x: KEYBOARD_STEP,
				y: 0
			},
			ArrowUp: {
				x: 0,
				y: -16
			},
			ArrowDown: {
				x: 0,
				y: KEYBOARD_STEP
			}
		};
		const HANDLE_CLASSES = {
			"left-corner": "-left-4 size-8 justify-end group-data-[side=bottom]/dropdown:-bottom-4 group-data-[side=bottom]/dropdown:cursor-nesw-resize group-data-[side=bottom]/dropdown:items-start group-data-[side=top]/dropdown:-top-4 group-data-[side=top]/dropdown:cursor-nwse-resize group-data-[side=top]/dropdown:items-end",
			"right-corner": "-right-4 size-8 justify-start group-data-[side=bottom]/dropdown:-bottom-4 group-data-[side=bottom]/dropdown:cursor-nwse-resize group-data-[side=bottom]/dropdown:items-start group-data-[side=top]/dropdown:-top-4 group-data-[side=top]/dropdown:cursor-nesw-resize group-data-[side=top]/dropdown:items-end",
			"left-edge": "inset-y-4 -left-1 w-2 cursor-ew-resize",
			"free-edge": "inset-x-4 h-2 cursor-ns-resize group-data-[side=bottom]/dropdown:-bottom-1 group-data-[side=top]/dropdown:-top-1"
		};
		const cornerLabel = {
			"left-corner": "widgets.uploadSelect.resizeLeftCorner",
			"right-corner": "widgets.uploadSelect.resizeRightCorner"
		}[__props.handle];
		const size = useModel(__props, "size");
		const alignOffset = useModel(__props, "alignOffset");
		const side = useModel(__props, "side");
		const isResizing = useModel(__props, "resizing");
		const handleRef = useTemplateRef("handleRef");
		let drag;
		function measurePanel() {
			const panel = handleRef.value?.parentElement;
			if (!panel) return;
			const rect = panel.getBoundingClientRect();
			const style = getComputedStyle(panel);
			const growsUp = panel.dataset.side === "top";
			const room = roomInViewport(rect, {
				width: window.innerWidth,
				height: window.innerHeight
			}, {
				handle: __props.handle,
				growsUp
			});
			return {
				start: {
					width: rect.width,
					height: rect.height
				},
				startOffset: __props.anchor ? __props.anchor.getBoundingClientRect().right - rect.right : alignOffset.value,
				max: {
					width: Math.min(parseFloat(style.maxWidth) || Infinity, room.width),
					height: Math.min(parseFloat(style.maxHeight) || Infinity, room.height)
				},
				growsUp
			};
		}
		function resizeFrom(panel, pointer) {
			const next = resizePanel(panel.start, pointer, {
				...panel,
				handle: __props.handle
			});
			size.value = next;
			alignOffset.value = growsRight(__props.handle) ? panel.startOffset - (next.width - panel.start.width) : panel.startOffset;
		}
		function pinSide(panel) {
			side.value = panel.growsUp ? "top" : "bottom";
		}
		function onPointerDown(event) {
			if (drag) return;
			const panel = measurePanel();
			if (!panel) return;
			pinSide(panel);
			isResizing.value = true;
			handleRef.value?.setPointerCapture(event.pointerId);
			drag = {
				pointerId: event.pointerId,
				panel,
				x: event.clientX,
				y: event.clientY
			};
		}
		function onPointerMove(event) {
			if (drag?.pointerId !== event.pointerId) return;
			resizeFrom(drag.panel, {
				x: event.clientX - drag.x,
				y: event.clientY - drag.y
			});
		}
		function onPointerEnd(event) {
			if (drag?.pointerId !== event.pointerId) return;
			drag = void 0;
			isResizing.value = false;
		}
		function onKeydown(event) {
			const move = KEYBOARD_MOVES[event.key];
			const panel = measurePanel();
			if (!move || !panel) return;
			event.preventDefault();
			pinSide(panel);
			resizeFrom(panel, move);
		}
		function resetSize() {
			size.value = void 0;
			alignOffset.value = 0;
			side.value = void 0;
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				ref_key: "handleRef",
				ref: handleRef,
				role: unref(cornerLabel) && "button",
				tabindex: unref(cornerLabel) && 0,
				"aria-label": unref(cornerLabel) && _ctx.$t(unref(cornerLabel)),
				"aria-hidden": !unref(cornerLabel),
				title: _ctx.$t("widgets.uploadSelect.resizeHint"),
				class: normalizeClass(unref(cn)("absolute z-10 touch-none select-none", unref(cornerLabel) && "flex rounded-lg p-1 text-muted-foreground hover:text-foreground focus-visible:text-foreground focus-visible:outline-1 focus-visible:outline-ring", HANDLE_CLASSES[__props.handle])),
				onPointerdown: onPointerDown,
				onPointermove: onPointerMove,
				onPointerup: onPointerEnd,
				onPointercancel: onPointerEnd,
				onKeydown,
				onDblclick: resetSize
			}, [unref(cornerLabel) ? (openBlock(), createElementBlock("i", _hoisted_2)) : createCommentVNode("", true)], 42, _hoisted_1);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/form/dropdown/FormDropdown.vue
var FormDropdown_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "FormDropdown",
	props: /*@__PURE__*/ mergeModels({
		inputId: {},
		items: {},
		placeholder: {},
		multiple: {
			type: [Boolean, Number],
			default: false
		},
		uploadable: {
			type: Boolean,
			default: false
		},
		disabled: {
			type: Boolean,
			default: false
		},
		accept: {},
		filterOptions: { default: () => [] },
		sortOptions: { default: () => getDefaultSortOptions() },
		showOwnershipFilter: { type: Boolean },
		ownershipOptions: {},
		showBaseModelFilter: { type: Boolean },
		baseModelOptions: {},
		isSelected: {
			type: Function,
			default: (selected, item, _index) => selected.has(item.id)
		},
		isUploading: { type: Boolean },
		searcher: {
			type: Function,
			default: defaultSearcher
		}
	}, {
		"selected": { default: () => /* @__PURE__ */ new Set() },
		"selectedModifiers": {},
		"filterSelected": { default: "" },
		"filterSelectedModifiers": {},
		"sortSelected": { default: "default" },
		"sortSelectedModifiers": {},
		"layoutMode": { default: "grid" },
		"layoutModeModifiers": {},
		"files": { default: () => [] },
		"filesModifiers": {},
		"searchQuery": { default: "" },
		"searchQueryModifiers": {},
		"ownershipSelected": { default: "all" },
		"ownershipSelectedModifiers": {},
		"baseModelSelected": { default: () => /* @__PURE__ */ new Set() },
		"baseModelSelectedModifiers": {},
		"isOpen": {
			type: Boolean,
			default: false
		},
		"isOpenModifiers": {}
	}),
	emits: [
		"update:selected",
		"update:filterSelected",
		"update:sortSelected",
		"update:layoutMode",
		"update:files",
		"update:searchQuery",
		"update:ownershipSelected",
		"update:baseModelSelected",
		"update:isOpen"
	],
	setup(__props) {
		const { t } = useI18n();
		const placeholderText = computed(() => __props.placeholder ?? t("widgets.uploadSelect.placeholder"));
		const selected = useModel(__props, "selected");
		const filterSelected = useModel(__props, "filterSelected");
		const sortSelected = useModel(__props, "sortSelected");
		const layoutMode = useModel(__props, "layoutMode");
		const files = useModel(__props, "files");
		const searchQuery = useModel(__props, "searchQuery");
		const ownershipSelected = useModel(__props, "ownershipSelected");
		const baseModelSelected = useModel(__props, "baseModelSelected");
		const isOpen = useModel(__props, "isOpen");
		const toast = useToast();
		const canvasStore = useCanvasStore();
		const assetKind = inject(AssetKindKey);
		const hasThumbnailSizes = computed(() => assetKind?.value === "image" || assetKind?.value === "video");
		const thumbnailSize = ref("standard");
		let canvasPointerId;
		const menuRef = useTemplateRef("menuRef");
		const triggerRef = useTemplateRef("triggerRef");
		const triggerAnchorRef = computed(() => triggerRef.value?.$el);
		const panelSize = useSafeSessionStorage("Comfy.FormDropdown.PanelSize", void 0, { serializer: StorageSerializers.object });
		const shownPanelSize = computed(() => panelSize.value && atLeastMinimumSize(panelSize.value));
		const RESIZE_HANDLES = [
			"left-edge",
			"free-edge",
			"left-corner",
			"right-corner"
		];
		const alignOffset = ref(0);
		const panelSide = ref();
		const isResizing = ref(false);
		whenever(() => !isOpen.value, () => {
			panelSide.value = void 0;
		});
		const displayedSearchQuery = ref("");
		const isFiltering = ref(false);
		const maxSelectable = computed(() => {
			if (__props.multiple === true) return Infinity;
			if (typeof __props.multiple === "number") return __props.multiple;
			return 1;
		});
		const isSingleSelect = computed(() => maxSelectable.value === 1);
		const debouncedSearchQuery = refDebounced(searchQuery, 250, { maxWait: 1e3 });
		const filteredItems = computedAsync(async (onCancel) => {
			if (!isOpen.value) {
				displayedSearchQuery.value = "";
				return pagedItems(__props.items).slice();
			}
			const query = debouncedSearchQuery.value;
			let cancelled = false;
			let cleanupFn;
			onCancel(() => {
				cancelled = true;
				cleanupFn?.();
			});
			const result = await __props.searcher(query, pagedItems(__props.items).slice(), (cb) => {
				cleanupFn = cb;
			});
			if (!cancelled) displayedSearchQuery.value = query;
			return result;
		}, pagedItems(__props.items).slice(), { evaluating: isFiltering });
		const defaultSorter = computed(() => {
			return __props.sortOptions.find((option) => option.id === "default")?.sorter || (({ items: i }) => i.slice());
		});
		const selectedSorter = computed(() => {
			if (sortSelected.value === "default") return defaultSorter.value;
			return __props.sortOptions.find((option) => option.id === sortSelected.value)?.sorter || defaultSorter.value;
		});
		const sortedItems = computed(() => {
			if (!isOpen.value) return pagedItems(__props.items).slice();
			return selectedSorter.value({ items: filteredItems.value }) || [];
		});
		const isShowingCurrentSearchResults = computed(() => isOpen.value && isSingleSelect.value && !isFiltering.value && searchQuery.value.trim() !== "" && displayedSearchQuery.value === searchQuery.value && sortedItems.value.length > 0);
		const candidateIndex = computed(() => isShowingCurrentSearchResults.value ? 0 : -1);
		const candidateLabel = computed(() => {
			const candidate = sortedItems.value[candidateIndex.value];
			return candidate?.label ?? candidate?.name;
		});
		function internalIsSelected(item, index) {
			return __props.isSelected(selected.value, item, index);
		}
		const toggleDropdown = () => {
			if (__props.disabled) return;
			isOpen.value = !isOpen.value;
		};
		function focusTrigger() {
			triggerRef.value?.focus();
		}
		const closeDropdown = ({ restoreFocus = false } = {}) => {
			isOpen.value = false;
			if (restoreFocus) focusTrigger();
		};
		useEventListener(window, "pointerdown", (event) => {
			if (!isOpen.value) return;
			const menuEl = unrefElement(menuRef);
			const triggerEl = triggerAnchorRef.value;
			const path = event.composedPath();
			if (menuEl && path.includes(menuEl)) return;
			if (triggerEl && path.includes(triggerEl)) return;
			if (path.some(isInsideDropdownPanel)) return;
			const canvas = canvasStore.canvas?.canvas;
			if (canvas && (event.button === 0 && path.includes(canvas) || event.button === 1 && canvas.parentElement && path.includes(canvas.parentElement))) {
				canvasPointerId = event.pointerId;
				return;
			}
			closeDropdown();
		}, { capture: true });
		function isInsideDropdownPanel(target) {
			return target instanceof HTMLElement && target.classList.contains("comfy-form-dropdown-panel");
		}
		useEventListener(window, "pointerup", (event) => {
			if (event.pointerId !== canvasPointerId) return;
			canvasPointerId = void 0;
			const canvas = canvasStore.canvas;
			const wasPan = canvas?.dragging_canvas && canvas.pointer.dragStarted;
			if (isOpen.value && !wasPan) closeDropdown();
		}, { capture: true });
		useEventListener(window, "pointercancel", (event) => {
			if (event.pointerId === canvasPointerId) canvasPointerId = void 0;
		}, { capture: true });
		usePopoverViewportDismiss(isOpen, triggerAnchorRef);
		function handleFileChange(event) {
			if (__props.disabled) return;
			const target = event.target;
			if (!(target instanceof HTMLInputElement)) return;
			if (target.files) files.value = Array.from(target.files);
			target.value = "";
		}
		function handleSelection(item, index) {
			if (__props.disabled) return;
			const itemIsSelected = internalIsSelected(item, index);
			if (isSingleSelect.value && itemIsSelected) {
				closeDropdown({ restoreFocus: true });
				return;
			}
			const sel = selected.value;
			if (itemIsSelected) sel.delete(item.id);
			else if (sel.size < maxSelectable.value) sel.add(item.id);
			else if (maxSelectable.value === 1) {
				sel.clear();
				sel.add(item.id);
			} else {
				toast.warning(t("widgets.uploadSelect.maxSelectionReached"));
				return;
			}
			selected.value = new Set(sel);
			if (isSingleSelect.value) closeDropdown({ restoreFocus: true });
		}
		async function getTopSearchResult() {
			const query = searchQuery.value;
			if (query.trim() === "") return;
			const sourceItems = pagedItems(__props.items);
			const matches = isShowingCurrentSearchResults.value && displayedSearchQuery.value === query ? filteredItems.value : await __props.searcher(query, sourceItems.slice(), () => {});
			if (query !== searchQuery.value || sourceItems !== pagedItems(__props.items) || !isOpen.value) return;
			return selectedSorter.value({ items: matches })[0];
		}
		async function selectTopSearchResult() {
			try {
				if (__props.disabled || !isOpen.value || !isSingleSelect.value) return;
				const topResult = await getTopSearchResult();
				if (!topResult) return;
				handleSelection(topResult, 0);
			} catch (error) {
				console.error("[FormDropdown] search selection failed", error);
			}
		}
		function handleSearchEnter() {
			selectTopSearchResult();
		}
		function showPicker() {
			triggerRef.value.showPicker();
			closeDropdown();
		}
		const dropdownItems = computed(() => isPaged(__props.items) ? new WrappedList(__props.items, () => sortedItems.value) : sortedItems.value);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(PopoverRoot_default), {
				open: isOpen.value,
				"onUpdate:open": _cache[12] || (_cache[12] = ($event) => isOpen.value = $event)
			}, {
				default: withCtx(() => [createVNode(FormDropdownInput_default, mergeProps({
					ref_key: "triggerRef",
					ref: triggerRef
				}, _ctx.$attrs, {
					"input-id": __props.inputId,
					files: files.value,
					"is-open": isOpen.value,
					placeholder: placeholderText.value,
					"selected-items": unref(pagedItems)(__props.items).filter(internalIsSelected),
					"max-selectable": maxSelectable.value,
					uploadable: __props.uploadable,
					disabled: __props.disabled,
					accept: __props.accept,
					"is-uploading": __props.isUploading,
					onSelectClick: toggleDropdown,
					onFileChange: handleFileChange
				}), {
					anchor: withCtx(({ element }) => [createVNode(unref(PopoverAnchor_default), {
						as: "template",
						reference: element
					}, null, 8, ["reference"])]),
					_: 1
				}, 16, [
					"input-id",
					"files",
					"is-open",
					"placeholder",
					"selected-items",
					"max-selectable",
					"uploadable",
					"disabled",
					"accept",
					"is-uploading"
				]), createVNode(unref(PopoverContent_default), {
					align: "end",
					"align-offset": alignOffset.value,
					side: panelSide.value,
					"side-flip": !isResizing.value,
					"update-position-strategy": "always",
					"side-offset": 12,
					"hide-when-detached": "",
					class: normalizeClass([unref(DROPDOWN_PANEL_CLASS), "group/dropdown pointer-events-auto relative flex h-160 w-103 flex-col overflow-visible rounded-lg border-none bg-transparent p-0 shadow-lg data-[state=closed]:animate-none data-[state=open]:animate-none"]),
					style: normalizeStyle(shownPanelSize.value && {
						width: `${shownPanelSize.value.width}px`,
						height: `${shownPanelSize.value.height}px`
					}),
					onInteractOutside: _cache[11] || (_cache[11] = withModifiers(() => {}, ["prevent"])),
					onCloseAutoFocus: withModifiers(focusTrigger, ["prevent"])
				}, {
					default: withCtx(() => [createVNode(FormDropdownMenu_default, {
						ref_key: "menuRef",
						ref: menuRef,
						"filter-selected": filterSelected.value,
						"onUpdate:filterSelected": _cache[0] || (_cache[0] = ($event) => filterSelected.value = $event),
						"layout-mode": layoutMode.value,
						"onUpdate:layoutMode": _cache[1] || (_cache[1] = ($event) => layoutMode.value = $event),
						"sort-selected": sortSelected.value,
						"onUpdate:sortSelected": _cache[2] || (_cache[2] = ($event) => sortSelected.value = $event),
						"search-query": searchQuery.value,
						"onUpdate:searchQuery": _cache[3] || (_cache[3] = ($event) => searchQuery.value = $event),
						"ownership-selected": ownershipSelected.value,
						"onUpdate:ownershipSelected": _cache[4] || (_cache[4] = ($event) => ownershipSelected.value = $event),
						"base-model-selected": baseModelSelected.value,
						"onUpdate:baseModelSelected": _cache[5] || (_cache[5] = ($event) => baseModelSelected.value = $event),
						"thumbnail-size": thumbnailSize.value,
						"onUpdate:thumbnailSize": _cache[6] || (_cache[6] = ($event) => thumbnailSize.value = $event),
						"has-thumbnail-sizes": hasThumbnailSizes.value,
						uploadable: __props.uploadable,
						"filter-options": __props.filterOptions,
						"sort-options": __props.sortOptions,
						"show-ownership-filter": __props.showOwnershipFilter,
						"ownership-options": __props.ownershipOptions,
						"show-base-model-filter": __props.showBaseModelFilter,
						"base-model-options": __props.baseModelOptions,
						disabled: __props.disabled,
						items: dropdownItems.value,
						"candidate-index": candidateIndex.value,
						"candidate-label": candidateLabel.value,
						"is-selected": internalIsSelected,
						"max-selectable": maxSelectable.value,
						onClose: closeDropdown,
						onSearchEnter: handleSearchEnter,
						onItemClick: handleSelection,
						onShowPicker: showPicker
					}, null, 8, [
						"filter-selected",
						"layout-mode",
						"sort-selected",
						"search-query",
						"ownership-selected",
						"base-model-selected",
						"thumbnail-size",
						"has-thumbnail-sizes",
						"uploadable",
						"filter-options",
						"sort-options",
						"show-ownership-filter",
						"ownership-options",
						"show-base-model-filter",
						"base-model-options",
						"disabled",
						"items",
						"candidate-index",
						"candidate-label",
						"max-selectable"
					]), (openBlock(), createElementBlock(Fragment, null, renderList(RESIZE_HANDLES, (handle) => {
						return createVNode(FormDropdownResizeHandle_default, {
							key: handle,
							size: unref(panelSize),
							"onUpdate:size": _cache[7] || (_cache[7] = ($event) => isRef(panelSize) ? panelSize.value = $event : null),
							"align-offset": alignOffset.value,
							"onUpdate:alignOffset": _cache[8] || (_cache[8] = ($event) => alignOffset.value = $event),
							side: panelSide.value,
							"onUpdate:side": _cache[9] || (_cache[9] = ($event) => panelSide.value = $event),
							resizing: isResizing.value,
							"onUpdate:resizing": _cache[10] || (_cache[10] = ($event) => isResizing.value = $event),
							handle,
							anchor: triggerRef.value?.anchor
						}, null, 8, [
							"size",
							"align-offset",
							"side",
							"resizing",
							"handle",
							"anchor"
						]);
					}), 64))]),
					_: 1
				}, 8, [
					"align-offset",
					"side",
					"side-flip",
					"class",
					"style"
				])]),
				_: 1
			}, 8, ["open"]);
		};
	}
});
// src/platform/assets/composables/useAssetWidgetData.ts
/**
* Composable for fetching and transforming asset data for Vue node widgets.
* Provides reactive asset data based on node type with automatic category detection.
* Uses store-based caching to avoid duplicate fetches across multiple instances.
*
* Cloud-only composable - returns empty data when not in cloud environment.
*
* @param nodeType - ComfyUI node type (ref, getter, or plain value). Can be undefined.
*   Accepts: ref('CheckpointLoaderSimple'), () => 'CheckpointLoaderSimple', or 'CheckpointLoaderSimple'
* @returns Reactive data including category, assets, dropdown items, loading state, and errors
*/
function useAssetWidgetData(nodeType) {
	return {
		category: computed(() => void 0),
		assets: computed(() => []),
		isLoading: computed(() => false),
		error: computed(() => null)
	};
}
// src/renderer/extensions/vueNodes/widgets/composables/useWidgetSelectActions.ts
var BYTES_PER_MB = 1048576;
function buildUploadErrorMessage(resp) {
	if (resp.status === 413) {
		const maxUploadSize = api.getServerFeature(ServerFeatureFlag.MAX_UPLOAD_SIZE);
		return typeof maxUploadSize === "number" && maxUploadSize > 0 ? t("g.uploadFileTooLargeWithLimit", { limit: Math.round(maxUploadSize / BYTES_PER_MB) }) : t("g.uploadFileTooLarge");
	}
	return t("g.uploadFailed", { reason: resp.statusText || `HTTP ${resp.status}` });
}
function toUploadedPath({ subfolder, name }) {
	return subfolder ? `${subfolder}/${name}` : name;
}
function addMissingOptionValues(id, paths) {
	const values = useWidgetValueStore().getWidget(id)?.options.values;
	if (!Array.isArray(values)) return;
	for (const path of paths) if (!values.includes(path)) values.push(path);
}
function useWidgetSelectActions(options) {
	const { modelValue, dropdownItems } = options;
	const toast = useToast();
	const { wrapWithErrorHandlingAsync } = useErrorHandling();
	function setPreviewImage(image) {
		const locatorId = toValue(options.locatorId);
		if (locatorId) useNodeOutputStore().nodeOutputs[locatorId] = { images: [image] };
	}
	const showHdrPreviewIfApplicable = wrapWithErrorHandlingAsync(async (widgetValue) => {
		if (!widgetValue) return;
		const { filename, subfolder, type } = parseImageWidgetValue(widgetValue);
		if (!isHdrImageFilename(filename)) return;
		const asset = await resolveWidgetValueAsset(widgetValue);
		if (!asset?.preview_id || modelValue.value !== widgetValue) return;
		setPreviewImage({
			filename,
			preview_id: asset.preview_id,
			subfolder,
			type: isResultItemType(type) ? type : void 0
		});
	});
	showHdrPreviewIfApplicable(modelValue.value);
	function updateSelectedItems(selectedItems) {
		const id = selectedItems.size > 0 ? selectedItems.values().next().value : void 0;
		const name = id == null ? void 0 : toValue(dropdownItems).find((item) => item.id === id)?.name;
		modelValue.value = name;
		showHdrPreviewIfApplicable(name);
		useWorkflowStore().activeWorkflow?.changeTracker.captureCanvasState();
	}
	async function uploadFile(file, timeoutMs, isPasted = false, formFields = {}) {
		const body = new FormData();
		body.append("image", file);
		if (isPasted) body.append("subfolder", "pasted");
		else {
			const subfolder = toValue(options.uploadSubfolder);
			if (subfolder) body.append("subfolder", subfolder);
		}
		if (formFields.type) body.append("type", formFields.type);
		const resp = await api.fetchApi("/upload/image", {
			method: "POST",
			body,
			timeoutMs
		});
		if (resp.status !== 200) {
			toast.warning(buildUploadErrorMessage(resp));
			return null;
		}
		const data = await resp.json();
		if (formFields.type === "input" || !formFields.type && !isPasted) await useAssetsStore().inputAssets.invalidate();
		return data;
	}
	async function uploadFiles(files) {
		const folder = toValue(options.uploadFolder) ?? "input";
		const timeoutMs = uploadTimeoutMs(files);
		const uploadPromises = files.map((file) => uploadFile(file, timeoutMs, false, { type: folder }));
		return (await Promise.all(uploadPromises)).filter((data) => !!data);
	}
	function showUploadPreview(upload) {
		if (!upload.asset?.preview_id) return;
		setPreviewImage({
			filename: upload.name,
			preview_id: upload.asset.preview_id,
			subfolder: upload.subfolder,
			type: isResultItemType(upload.type) ? upload.type : void 0
		});
	}
	return {
		updateSelectedItems,
		handleFilesUpdate: wrapWithErrorHandlingAsync(async (files) => {
			if (files.length === 0) return;
			const isRejectedVideo = toValue(options.videoOnly) ? isUntypedOrVideoWithoutExtension : isExtensionlessVideo;
			if (files.some(isRejectedVideo)) {
				toast.warning(t("g.videoFilenameExtensionRequired"));
				return;
			}
			const uploadedResponses = await uploadFiles(files);
			const uploadedPaths = uploadedResponses.map(toUploadedPath);
			if (uploadedPaths.length === 0) {
				toast.warning(t("toastMessages.fileUploadFailed"));
				return;
			}
			const id = toValue(options.widgetId);
			addMissingOptionValues(id, uploadedPaths);
			const [uploadedPath] = uploadedPaths;
			if (modelValue.value === uploadedPath) setWidgetValue(id, uploadedPath);
			else modelValue.value = uploadedPath;
			showUploadPreview(uploadedResponses[0]);
			useWorkflowStore().activeWorkflow?.changeTracker.captureCanvasState();
		})
	};
}
// src/renderer/extensions/vueNodes/widgets/composables/useWidgetSelectItems.ts
function getDisplayLabel(value, getLabel) {
	try {
		return getLabel?.(value) || value;
	} catch (e) {
		console.warn("Failed to map value:", e);
		return value;
	}
}
function getMediaUrl(filename, type, assetKind, subfolder) {
	if (![
		"image",
		"video",
		"audio"
	].includes(assetKind ?? "")) return "";
	const params = new URLSearchParams({
		filename,
		type
	});
	if (subfolder) params.set("subfolder", subfolder);
	appendCloudResParam(params, filename);
	return `/api/view?${params}`;
}
function assetRoot(asset) {
	if (isGeneratedTempOutput(asset)) return "temp";
	for (const testTag of [
		"input",
		"output",
		"temp"
	]) if (asset.tags.includes(testTag)) return testTag;
}
function getAnnotatedValueMediaUrl(value, assetKind) {
	const { filepath } = parseAnnotatedPath(value);
	if (/^[^\\/]:/.test(filepath) || filepath.split(/[\\/]/).some((part) => part === "" || part === "." || part === "..")) return "";
	const { filename, subfolder, type } = parseImageWidgetValue(value);
	return getMediaUrl(filename, type, assetKind, subfolder);
}
function useWidgetSelectItems(options) {
	const { modelValue, assetData } = options;
	const missingMediaStore = useMissingMediaStore();
	const missingMediaValues = computed(() => new Set(missingMediaStore.missingMediaCandidates?.map((c) => c.name) ?? []));
	const filterOptions = computed(() => {
		if (toValue(options.isAssetMode)) {
			const categoryName = assetData?.category.value ?? "All";
			return [{
				name: capitalize(categoryName),
				value: "all"
			}];
		}
		return [
			{
				name: t("g.all"),
				value: "all"
			},
			{
				name: t("sideToolbar.labels.imported"),
				value: "inputs"
			},
			{
				name: t("sideToolbar.labels.generated"),
				value: "outputs"
			}
		];
	});
	const { ownershipOptions, availableBaseModels } = useAssetFilterOptions(() => assetData?.assets.value ?? []);
	const baseModelOptions = computed(() => {
		if (!toValue(options.isAssetMode) || !assetData) return [];
		return availableBaseModels.value;
	});
	const baseAssets = computed(() => {
		const assetsStore = useAssetsStore();
		switch (toValue(options.filterSelected)) {
			case "inputs": return assetsStore.inputAssets;
			case "outputs": return assetsStore.flatOutputAssets;
			default: return assetsStore.allAssets;
		}
	});
	const missingValueItem = computed(() => {
		const currentValue = toValue(modelValue);
		if (!currentValue) return void 0;
		const labelFn = toValue(options.getOptionLabel);
		const kind = toValue(options.assetKind);
		if (missingMediaValues.value.has(currentValue)) return void 0;
		if (availableItems.value.some((item) => item.name === currentValue)) return void 0;
		return {
			id: `missing-${currentValue}`,
			preview_url: toValue(options.isAssetMode) && assetData ? "" : getAnnotatedValueMediaUrl(currentValue, kind),
			name: currentValue,
			label: getDisplayLabel(currentValue, labelFn)
		};
	});
	function itemNameFor(asset) {
		if (toValue(options.isAssetMode)) return asset.loader_path ?? getAssetFilename(asset);
		const rootFolder = assetRoot(asset);
		if (asset.loader_path) return createAnnotatedPath(asset.loader_path, { rootFolder });
		return createAnnotatedPath(asset.name, {
			rootFolder,
			subfolder: getOutputSubfolder(asset)
		});
	}
	function assetToForm(asset) {
		const name = itemNameFor(asset);
		const kind = toValue(options.assetKind);
		return {
			id: asset.id,
			name,
			label: getAssetDisplayName(asset),
			preview_url: kind === "mesh" ? "" : isHdrImageFilename(asset.name) ? asset.preview_id ? hdrPreviewAssetUrl(asset.preview_id) : [asset.thumbnail_url, asset.preview_url].find((url) => url && !isHdrImageUrl(url)) ?? "" : asset.preview_url || getAnnotatedValueMediaUrl(name, kind),
			is_immutable: asset.is_immutable,
			base_models: getAssetBaseModels(asset)
		};
	}
	const assetItems = computed(() => {
		if (!toValue(options.isAssetMode) || !assetData) return [];
		return assetData.assets.value.map(assetToForm);
	});
	const filteredAssetItems = computed(() => filterItemByBaseModels(filterItemByOwnership(assetItems.value, toValue(options.ownershipSelected)), toValue(options.baseModelSelected)));
	const availableItems = computed(() => {
		if (toValue(options.isAssetMode) && assetData) return filteredAssetItems.value.filter((item) => !missingMediaValues.value.has(item.name));
		const targetKind = toValue(options.assetKind);
		const targetMediaType = targetKind === "mesh" ? "3D" : targetKind;
		const kindFilter = (asset) => asset.metadata?.kind === targetKind || targetKind === "image" && isHdrImageFilename(asset.name) || getMediaTypeFromFilename(asset.name) === targetMediaType;
		return pagedItems(baseAssets.value).filter(kindFilter).map(assetToForm).filter((item) => !missingMediaValues.value.has(item.name));
	});
	const dropdownItems = computed(() => {
		const missingItem = missingValueItem.value;
		const mapped = missingItem ? [missingItem, ...availableItems.value] : availableItems.value;
		if (toValue(options.isAssetMode) && assetData) return mapped;
		const base = baseAssets.value;
		return new WrappedList(base, () => mapped);
	});
	return {
		dropdownItems,
		filterOptions,
		ownershipOptions,
		baseModelOptions,
		selectedSet: computed(() => {
			const currentValue = toValue(modelValue);
			if (currentValue === void 0) return /* @__PURE__ */ new Set();
			const item = pagedItems(dropdownItems.value).find((item) => item.name === currentValue);
			return item ? /* @__PURE__ */ new Set([item.id]) : /* @__PURE__ */ new Set();
		})
	};
}
// src/renderer/extensions/vueNodes/widgets/components/WidgetSelectDropdown.vue
var WidgetSelectDropdown_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetSelectDropdown",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {},
		nodeType: {},
		assetKind: {},
		allowUpload: { type: Boolean },
		uploadFolder: {},
		uploadSubfolder: {},
		isAssetMode: { type: Boolean },
		defaultLayoutMode: {}
	}, {
		"modelValue": {
			type: [
				String,
				Number,
				Boolean,
				Object,
				null
			],
			default(modelProps) {
				const id = modelProps.widgetId;
				const values = isWidgetId(id) ? useWidgetValueStore().getWidget(id)?.options.values : void 0;
				return (Array.isArray(values) ? values[0] : void 0) ?? "";
			}
		},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const props = __props;
		const inputId = useId();
		provide(AssetKindKey, computed(() => props.assetKind));
		const modelValue = useModel(__props, "modelValue");
		const stringModelValue = computed({
			get: () => {
				const value = modelValue.value;
				return value == null ? void 0 : String(value);
			},
			set: (value) => {
				modelValue.value = value;
			}
		});
		const { t } = useI18n();
		const options = computed(() => widgetOptions(props.widgetId));
		const combinedProps = computed(() => filterWidgetProps(options.value, PANEL_EXCLUDED_PROPS));
		const getAssetData = () => {
			const nodeType = options.value.nodeType ?? props.nodeType;
			if (props.isAssetMode && nodeType) return useAssetWidgetData(toRef(nodeType));
			return null;
		};
		const assetData = getAssetData();
		const filterSelected = ref("all");
		const ownershipSelected = ref("all");
		const baseModelSelected = ref(/* @__PURE__ */ new Set());
		const { dropdownItems: items, filterOptions, ownershipOptions, baseModelOptions, selectedSet: selected } = useWidgetSelectItems({
			getOptionLabel: () => options.value.getOptionLabel,
			modelValue: stringModelValue,
			assetKind: () => props.assetKind,
			assetData,
			isAssetMode: () => props.isAssetMode ?? false,
			filterSelected,
			ownershipSelected,
			baseModelSelected
		});
		const { updateSelectedItems, handleFilesUpdate } = useWidgetSelectActions({
			dropdownItems: () => pagedItems(items.value),
			locatorId: () => widgetNodeLocatorId(props.widgetId),
			modelValue: stringModelValue,
			uploadFolder: () => props.uploadFolder,
			uploadSubfolder: () => props.uploadSubfolder,
			widgetId: () => props.widgetId,
			videoOnly: () => props.assetKind === "video"
		});
		const placeholder = computed(() => {
			if (options.value.placeholder) return options.value.placeholder;
			switch (props.assetKind) {
				case "image": return t("widgets.uploadSelect.placeholderImage");
				case "video": return t("widgets.uploadSelect.placeholderVideo");
				case "audio": return t("widgets.uploadSelect.placeholderAudio");
				case "mesh": return t("widgets.uploadSelect.placeholderMesh");
				case "model": return t("widgets.uploadSelect.placeholderModel");
				case "unknown": return t("widgets.uploadSelect.placeholderUnknown");
			}
			return t("widgets.uploadSelect.placeholder");
		});
		const uploadable = computed(() => {
			if (props.isAssetMode) return false;
			return props.allowUpload === true;
		});
		const accept = computed(() => {
			switch (props.assetKind) {
				case "image": return "image/*,.exr";
				case "video": return "video/*";
				case "audio": return "audio/*";
				case "mesh": return SUPPORTED_EXTENSIONS_ACCEPT;
				default: return;
			}
		});
		const layoutMode = ref(props.defaultLayoutMode ?? "grid");
		const isUploading = ref(false);
		async function updateFiles(files) {
			isUploading.value = true;
			await handleFilesUpdate(files);
			isUploading.value = false;
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(WidgetLayoutField_default, {
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				"input-id": unref(inputId),
				"root-class": "h-auto"
			}, {
				default: withCtx(() => [createVNode(FormDropdown_default, mergeProps({
					"filter-selected": filterSelected.value,
					"onUpdate:filterSelected": _cache[0] || (_cache[0] = ($event) => filterSelected.value = $event),
					"layout-mode": layoutMode.value,
					"onUpdate:layoutMode": _cache[1] || (_cache[1] = ($event) => layoutMode.value = $event),
					"ownership-selected": ownershipSelected.value,
					"onUpdate:ownershipSelected": _cache[2] || (_cache[2] = ($event) => ownershipSelected.value = $event),
					"base-model-selected": baseModelSelected.value,
					"onUpdate:baseModelSelected": _cache[3] || (_cache[3] = ($event) => baseModelSelected.value = $event),
					"input-id": unref(inputId),
					selected: unref(selected),
					items: unref(items),
					placeholder: placeholder.value,
					multiple: false,
					uploadable: uploadable.value,
					accept: accept.value,
					"filter-options": unref(filterOptions),
					"show-ownership-filter": props.isAssetMode,
					"ownership-options": unref(ownershipOptions),
					"show-base-model-filter": props.isAssetMode,
					"base-model-options": unref(baseModelOptions),
					"is-uploading": isUploading.value
				}, combinedProps.value, {
					class: "w-full",
					"onUpdate:selected": unref(updateSelectedItems),
					"onUpdate:files": updateFiles
				}), null, 16, [
					"filter-selected",
					"layout-mode",
					"ownership-selected",
					"base-model-selected",
					"input-id",
					"selected",
					"items",
					"placeholder",
					"uploadable",
					"accept",
					"filter-options",
					"show-ownership-filter",
					"ownership-options",
					"show-base-model-filter",
					"base-model-options",
					"is-uploading",
					"onUpdate:selected"
				])]),
				_: 1
			}, 8, [
				"widget-id",
				"display-label",
				"input-id"
			]);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/utils/comboSpecDescriptor.ts
function parseComboSpecDescriptor(spec) {
	if (!spec) return {
		kind: "unknown",
		allowUpload: false,
		folder: void 0,
		subfolder: void 0
	};
	const { image_upload, animated_image_upload, video_upload, image_folder, audio_upload, mesh_upload, upload_subfolder } = spec;
	let kind = "unknown";
	if (video_upload) kind = "video";
	else if (image_upload || animated_image_upload) kind = "image";
	else if (audio_upload) kind = "audio";
	else if (mesh_upload) kind = "mesh";
	return {
		kind,
		allowUpload: image_upload === true || animated_image_upload === true || video_upload === true || audio_upload === true || mesh_upload === true,
		folder: mesh_upload ? "input" : image_folder,
		subfolder: upload_subfolder
	};
}
// src/renderer/extensions/vueNodes/widgets/components/WidgetSelect.vue
var WidgetSelect_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetSelect",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {},
		nodeType: {}
	}, {
		"modelValue": { type: [
			String,
			Number,
			Boolean,
			Object,
			null
		] },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const filenameSummary = computed(() => assetService.isAssetBrowserEligible(__props.nodeType ?? "", widgetName(__props.widgetId)));
		const comboSpec = computed(() => {
			const spec = widgetSpec(__props.widgetId);
			return spec && isComboInputSpec(spec) ? spec : void 0;
		});
		const specDescriptor = computed(() => parseComboSpecDescriptor(comboSpec.value));
		const isAssetMode = computed(() => assetService.shouldUseWidgetAssetPicker(__props.nodeType, widgetName(__props.widgetId)) || assetService.isWidgetAssetPickerEnabled() && widgetType(__props.widgetId) === "asset");
		const assetKind = computed(() => specDescriptor.value.kind);
		const isDropdownUIWidget = computed(() => isAssetMode.value || assetKind.value !== "unknown");
		const allowUpload = computed(() => specDescriptor.value.allowUpload);
		const uploadFolder = computed(() => {
			return specDescriptor.value.folder ?? "input";
		});
		const uploadSubfolder = computed(() => specDescriptor.value.subfolder);
		const defaultLayoutMode = computed(() => {
			return isAssetMode.value ? "list" : "grid";
		});
		return (_ctx, _cache) => {
			return isDropdownUIWidget.value ? (openBlock(), createBlock(WidgetSelectDropdown_default, {
				key: 0,
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				"node-type": __props.nodeType,
				"asset-kind": assetKind.value,
				"allow-upload": allowUpload.value,
				"upload-folder": uploadFolder.value,
				"upload-subfolder": uploadSubfolder.value,
				"is-asset-mode": isAssetMode.value,
				"default-layout-mode": defaultLayoutMode.value
			}, null, 8, [
				"modelValue",
				"widget-id",
				"display-label",
				"node-type",
				"asset-kind",
				"allow-upload",
				"upload-folder",
				"upload-subfolder",
				"is-asset-mode",
				"default-layout-mode"
			])) : unref(widgetControl)(__props.widgetId) ? (openBlock(), createBlock(WidgetWithControl_default, {
				key: 1,
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => modelValue.value = $event),
				component: WidgetSelectDefault_default,
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				"filename-summary": filenameSummary.value
			}, null, 8, [
				"modelValue",
				"widget-id",
				"display-label",
				"filename-summary"
			])) : (openBlock(), createBlock(WidgetSelectDefault_default, {
				key: 2,
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => modelValue.value = $event),
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				"filename-summary": filenameSummary.value
			}, null, 8, [
				"modelValue",
				"widget-id",
				"display-label",
				"filename-summary"
			]));
		};
	}
});
export { WidgetSelect_default as default };
