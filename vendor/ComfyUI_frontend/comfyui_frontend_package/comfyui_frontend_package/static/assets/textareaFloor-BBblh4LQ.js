import "./rolldown-runtime-BRpiWFbD.js";
import { n as api } from "./api-DTnuz4nY.js";
import { Ct as TEXT_EDITOR_DIALOG_KEY, gt as pasteFromClipspace, mt as clipspace, xt as usePromptEditorExperimentStore, yt as usePropertiesPanelStore } from "./workflowService-D_zplbSg.js";
import { An as isColorable, G as pasteFromCanvasClipboard, Gt as LGraphNode, Lt as getSlotLinksToHide, Rt as hideLinks, V as copyToCanvasClipboard, Vt as LGraphGroup, dt as useLayoutMutations, gr as useThemeStore, gt as SubgraphNode, lt as insertItems, n as LGraphCanvas, o as alignNodes, s as distributeNodes, t as LiteGraph, ut as serializeItems } from "./litegraph-CwPlehmj.js";
import { d as isLGraphNode, f as isLoad3dNode, l as isImageNode, p as isSelectOnly, u as isLGraphGroup } from "./litegraphUtil-DXmsMHBb.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
import { t as sum } from "./sum-4srlAedP.js";
import { r as useDialogService } from "./dialogService-BYfPDCyq.js";
import { a as isInputPreviewOutput, l as getGridThumbnailUrl, t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
import { i as useNodeDefStore } from "./nodeDefStore-Co79OQLa.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Zt as toDisplayString, d as defineStore, et as mergeProps, ft as renderList, m as storeToRefs, st as onMounted, tt as nextTick, ut as openBlock, xt as useTemplateRef } from "./vendor-vue-core-xxWoVcO6.js";
import { Qr as useIntervalFn, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useCommandStore } from "./commandStore-BYM_Opso.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { b as isHdrImageFilename } from "./formatUtil-CVVfOH6u.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { Ct as LGraphEventMode, Gt as graphScopeOf, J as slotLinkIds, Ot as RenderShape, ft as LayoutSource } from "./graphTraversalUtil-DQ0GPUCP.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { n as useCanvasStore, r as useTitleEditorStore } from "./canvasStore-DwYa2U-2.js";
import { i as openFileInNewTab, n as downloadFile } from "./downloadUtil-BdXvGyyC.js";
import { t as Textarea_default } from "./Textarea-DGSuRaRT.js";
import { a as hdrPreviewAssetUrl, r as getImageFileUrl } from "./hdrFormatUtil-CpyXDJMB.js";
import { A as TaskNotFoundError, M as assetService, j as taskService } from "./assetsStore-l_XrSCSE.js";
import { t as filterOutputNodes } from "./nodeFilterUtil-BARl9XuD.js";
import { t as Checkbox_default } from "./Checkbox-Ueuu5oNo.js";
import { A as useSubgraphOperations, N as useSelectedLiteGraphItems, O as NODE_MENU_SECTIONS, k as getNodeMenuCallbackId, r as copyImageToClipboard, t as getExtraOptionsForWidget } from "./litegraphService-CWMHA8th.js";
import { t as useAssetDownload } from "./useAssetDownload-BFG2A-Ua.js";
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/math/mean.mjs
/**
* Calculates the average of an array of numbers.
*
* If the array is empty, this function returns `NaN`.
*
* @param nums - An array of numbers to calculate the average.
* @returns The average of all the numbers in the array.
*
* @example
* const numbers = [1, 2, 3, 4, 5];
* const result = mean(numbers);
* // result will be 3
*/
function mean(nums) {
	return sum(nums) / nums.length;
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/math/median.mjs
/**
* Calculates the median of an array of numbers.
*
* The median is the middle value of a sorted array.
* If the array has an odd number of elements, the median is the middle value.
* If the array has an even number of elements, it returns the average of the two middle values.
*
* If the array is empty, this function returns `NaN`.
*
* @param nums - An array of numbers to calculate the median.
* @returns The median of all the numbers in the array.
*
* @example
* const arrayWithOddNumberOfElements = [1, 2, 3, 4, 5];
* const result = median(arrayWithOddNumberOfElements);
* // result will be 3
*
* @example
* const arrayWithEvenNumberOfElements = [1, 2, 3, 4];
* const result = median(arrayWithEvenNumberOfElements);
* // result will be 2.5
*/
function median(nums) {
	if (nums.length === 0) return NaN;
	const sorted = nums.slice().sort((a, b) => a - b);
	const middleIndex = Math.floor(sorted.length / 2);
	if (sorted.length % 2 === 0) return (sorted[middleIndex - 1] + sorted[middleIndex]) / 2;
	else return sorted[middleIndex];
}
// src/platform/assets/components/NodeOutputsExportDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex w-105 max-w-full flex-col border-t" };
var _hoisted_2$1 = { class: "flex cursor-pointer items-center justify-between gap-4 px-4 py-3 text-sm" };
var _hoisted_3 = { class: "m-0 flex max-h-[50vh] list-none flex-col gap-2 overflow-y-auto px-4 py-1" };
var _hoisted_4 = { class: "flex cursor-pointer items-center gap-3" };
var _hoisted_5 = ["src", "onError"];
var _hoisted_6 = {
	key: 1,
	"data-testid": "output-thumbnail-placeholder",
	class: "flex size-10 shrink-0 items-center justify-center rounded-sm bg-secondary"
};
var _hoisted_7 = { class: "min-w-0 flex-1 truncate text-sm" };
var _hoisted_8 = { class: "flex justify-end gap-2 p-4" };
// src/platform/assets/components/NodeOutputsExportDialog.vue
var NodeOutputsExportDialog_default = /* @__PURE__ */ defineComponent({
	__name: "NodeOutputsExportDialog",
	props: {
		items: {},
		onExport: { type: Function },
		onCancel: { type: Function }
	},
	setup(__props) {
		const selected = ref(__props.items.map(() => true));
		const failedThumbnails = ref(/* @__PURE__ */ new Set());
		const selectedIndices = computed(() => __props.items.flatMap((_, index) => selected.value[index] ? [index] : []));
		const allSelected = computed(() => selectedIndices.value.length === __props.items.length);
		function selectAll(value) {
			selected.value = __props.items.map(() => value === true);
		}
		function selectItem(index, value) {
			selected.value = selected.value.map((current, i) => i === index ? value === true : current);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$1, [
				createBaseVNode("label", _hoisted_2$1, [createTextVNode(toDisplayString(_ctx.$t("nodeOutputsExport.downloadAll")) + " ", 1), createVNode(unref(Checkbox_default), {
					"model-value": allSelected.value,
					"onUpdate:modelValue": selectAll
				}, null, 8, ["model-value"])]),
				createBaseVNode("ul", _hoisted_3, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.items, (item, index) => {
					return openBlock(), createElementBlock("li", { key: index }, [createBaseVNode("label", _hoisted_4, [
						item.thumbnailUrl && !failedThumbnails.value.has(index) ? (openBlock(), createElementBlock("img", {
							key: 0,
							"data-testid": "output-thumbnail",
							src: item.thumbnailUrl,
							alt: "",
							class: "size-10 shrink-0 rounded-sm bg-secondary object-cover",
							onError: ($event) => failedThumbnails.value.add(index)
						}, null, 40, _hoisted_5)) : (openBlock(), createElementBlock("div", _hoisted_6, [..._cache[1] || (_cache[1] = [createBaseVNode("i", {
							"aria-hidden": "true",
							class: "icon-[lucide--image] text-muted-foreground"
						}, null, -1)])])),
						createBaseVNode("span", _hoisted_7, toDisplayString(item.name), 1),
						createVNode(unref(Checkbox_default), {
							"model-value": selected.value[index],
							"onUpdate:modelValue": (value) => selectItem(index, value)
						}, null, 8, ["model-value", "onUpdate:modelValue"])
					])]);
				}), 128))]),
				createBaseVNode("div", _hoisted_8, [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					onClick: __props.onCancel
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.cancel")), 1)]),
					_: 1
				}, 8, ["onClick"]), createVNode(unref(Button_default), {
					variant: "inverted",
					disabled: selectedIndices.value.length === 0,
					onClick: _cache[0] || (_cache[0] = ($event) => __props.onExport(selectedIndices.value))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("nodeOutputsExport.download", { count: selectedIndices.value.length })), 1)]),
					_: 1
				}, 8, ["disabled"])])
			]);
		};
	}
});
// src/platform/assets/stores/assetExportStore.ts
var STALE_THRESHOLD_MS = 1e4;
var POLL_INTERVAL_MS = 1e4;
var MAX_TASK_NOT_FOUND_ATTEMPTS = 2;
/**
* `DELETE /tasks/{id}` is task-type agnostic, so an export can be cancelled
* server-side even though this store offers no cancel control. Treating
* `cancelled` as finished is what lets such an export leave `activeExports`,
* stop being polled, and be cleared by `clearFinishedExports`.
*/
var finishedExportStatuses = /* @__PURE__ */ new Set([
	"completed",
	"failed",
	"cancelled"
]);
var wireExportStatuses = /* @__PURE__ */ new Set([
	"created",
	"running",
	...finishedExportStatuses
]);
function stringValue(value, fallback) {
	return typeof value === "string" ? value : fallback;
}
function numberValue(value, fallback) {
	return typeof value === "number" ? value : fallback;
}
function shouldIgnoreExportUpdate(existing, data) {
	const ignoresCompleted = existing?.status === "completed" && !(data.status === "completed" && !existing.exportName && data.export_name !== void 0);
	const ignoresFailed = existing?.status === "failed" && existing.downloadTriggered;
	const ignoresCancelled = existing?.status === "cancelled" && data.status !== "completed";
	return ignoresCompleted || ignoresFailed || ignoresCancelled;
}
function settleUnknownExportStatus(existing, data) {
	if (wireExportStatuses.has(data.status)) return false;
	if (existing) {
		existing.status = "failed";
		existing.error = data.error || `Unknown task status: ${data.status}`;
		existing.lastUpdate = Date.now();
	}
	return true;
}
function resolveExportDownloadUrl(url) {
	const trimmedUrl = url.trim();
	if (!trimmedUrl || trimmedUrl.startsWith("//") || trimmedUrl.startsWith("\\") || trimmedUrl.startsWith("/\\")) return {
		ok: false,
		error: t("exportToast.unsupportedDownloadUrl")
	};
	const resolvedUrl = trimmedUrl.startsWith("/") ? api.apiURL(trimmedUrl) : trimmedUrl;
	let parsedUrl;
	try {
		parsedUrl = new URL(resolvedUrl, document.baseURI);
	} catch {
		return {
			ok: false,
			error: t("exportToast.unsupportedDownloadUrl")
		};
	}
	if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") return {
		ok: false,
		error: t("exportToast.unsupportedDownloadUrl")
	};
	return {
		ok: true,
		value: parsedUrl
	};
}
var useAssetExportStore = defineStore("assetExport", () => {
	const exports = ref(/* @__PURE__ */ new Map());
	const pollingTaskIds = /* @__PURE__ */ new Set();
	const taskNotFoundAttempts = /* @__PURE__ */ new Map();
	const exportList = computed(() => Array.from(exports.value.values()));
	const activeExports = computed(() => exportList.value.filter((e) => e.status === "created" || e.status === "running"));
	const finishedExports = computed(() => exportList.value.filter((e) => finishedExportStatuses.has(e.status)));
	const hasActiveExports = computed(() => activeExports.value.length > 0);
	const hasExports = computed(() => exports.value.size > 0);
	function trackExport(taskId) {
		if (exports.value.has(taskId)) return;
		exports.value.set(taskId, {
			taskId,
			exportName: "",
			assetsTotal: 0,
			assetsAttempted: 0,
			assetsFailed: 0,
			bytesTotal: 0,
			bytesProcessed: 0,
			progress: 0,
			status: "created",
			lastUpdate: Date.now(),
			downloadTriggered: false
		});
	}
	async function triggerDownload(exp, force = false) {
		if (!force && (exp.downloadTriggered || !exp.exportName)) return;
		exp.downloadTriggered = true;
		try {
			exp.downloadError = void 0;
			const { url } = await assetService.getExportDownloadUrl(exp.exportName);
			const resolvedUrl = resolveExportDownloadUrl(url);
			if (!resolvedUrl.ok) {
				exp.downloadError = resolvedUrl.error;
				exp.downloadTriggered = false;
				useToast().error(t("exportToast.downloadFailed", { name: exp.exportName }), { description: resolvedUrl.error });
				return;
			}
			const link = document.createElement("a");
			link.href = resolvedUrl.value.href;
			link.download = exp.exportName;
			link.style.display = "none";
			link.target = "_blank";
			link.rel = "noopener noreferrer";
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			exp.downloadError = message;
			exp.downloadTriggered = false;
			useToast().error(t("exportToast.downloadFailed", { name: exp.exportName }), { description: message });
		}
	}
	function handleAssetExport(data) {
		const existing = exports.value.get(data.task_id);
		if (shouldIgnoreExportUpdate(existing, data)) return;
		if (settleUnknownExportStatus(existing, data)) return;
		const exp = {
			taskId: data.task_id,
			exportName: data.export_name ?? existing?.exportName ?? "",
			assetsTotal: data.assets_total,
			assetsAttempted: data.assets_attempted,
			assetsFailed: data.assets_failed,
			bytesTotal: data.bytes_total,
			bytesProcessed: data.bytes_processed,
			progress: data.progress,
			status: data.status,
			error: data.error,
			lastUpdate: Date.now(),
			downloadTriggered: existing?.downloadTriggered ?? false
		};
		exports.value.set(data.task_id, exp);
		if (data.status === "completed") triggerDownload(exp);
	}
	async function pollStaleExports() {
		const now = Date.now();
		const staleExports = activeExports.value.filter((e) => now - e.lastUpdate >= STALE_THRESHOLD_MS);
		if (staleExports.length === 0) return;
		function handleMissingExportTask(exp) {
			const attempts = (taskNotFoundAttempts.get(exp.taskId) ?? 0) + 1;
			taskNotFoundAttempts.set(exp.taskId, attempts);
			if (attempts < MAX_TASK_NOT_FOUND_ATTEMPTS) {
				exp.lastUpdate = Date.now();
				return;
			}
			taskNotFoundAttempts.delete(exp.taskId);
			handleAssetExport({
				task_id: exp.taskId,
				export_name: exp.exportName,
				assets_total: exp.assetsTotal,
				assets_attempted: exp.assetsAttempted,
				assets_failed: exp.assetsFailed,
				bytes_total: exp.bytesTotal,
				bytes_processed: exp.bytesProcessed,
				progress: exp.progress,
				status: "failed",
				error: t("progressToast.taskUnavailable")
			});
		}
		function applyFinishedExport(exp, result) {
			const task = result.value;
			if (!finishedExportStatuses.has(task.status)) return;
			const taskResult = task.result ?? {};
			handleAssetExport({
				task_id: exp.taskId,
				export_name: stringValue(taskResult.export_name, exp.exportName),
				assets_total: numberValue(taskResult.assets_total, exp.assetsTotal),
				assets_attempted: numberValue(taskResult.assets_attempted, exp.assetsAttempted),
				assets_failed: numberValue(taskResult.assets_failed, exp.assetsFailed),
				bytes_total: exp.bytesTotal,
				bytes_processed: exp.bytesTotal,
				progress: task.status === "completed" ? 1 : exp.progress,
				status: task.status,
				error: task.error_message ?? stringValue(taskResult.error, "")
			});
		}
		async function pollSingleExport(exp) {
			if (pollingTaskIds.has(exp.taskId)) return;
			pollingTaskIds.add(exp.taskId);
			try {
				const result = await taskService.getTask(exp.taskId);
				if (exports.value.get(exp.taskId) !== exp) return;
				if (!result.ok) {
					if (result.error instanceof TaskNotFoundError) handleMissingExportTask(exp);
					else taskNotFoundAttempts.delete(exp.taskId);
					return;
				}
				taskNotFoundAttempts.delete(exp.taskId);
				applyFinishedExport(exp, result);
			} finally {
				pollingTaskIds.delete(exp.taskId);
			}
		}
		await Promise.all(staleExports.map(pollSingleExport));
	}
	const { pause, resume } = useIntervalFn(() => void pollStaleExports(), POLL_INTERVAL_MS, { immediate: false });
	watch(hasActiveExports, (hasActive) => {
		if (hasActive) resume();
		else pause();
	}, { immediate: true });
	api.addEventListener("asset_export", (e) => handleAssetExport(e.detail));
	function clearFinishedExports() {
		for (const exp of finishedExports.value) {
			taskNotFoundAttempts.delete(exp.taskId);
			exports.value.delete(exp.taskId);
		}
	}
	return {
		activeExports,
		finishedExports,
		hasActiveExports,
		hasExports,
		exportList,
		trackExport,
		triggerDownload,
		clearFinishedExports
	};
});
// src/platform/assets/composables/useAssetZipExport.ts
function useAssetZipExport() {
	const { t } = useI18n();
	const toast = useToast();
	async function startZipExport(request, fileCount) {
		try {
			const { task_id } = await assetService.createAssetExport(request);
			useAssetExportStore().trackExport(task_id);
			toast.info(t("exportToast.exportStarted"), {
				description: t("mediaAsset.selection.exportStarted", { count: fileCount }, fileCount),
				duration: 3e3
			});
		} catch (error) {
			reportError(error, {
				errorType: "error_exporting_assets",
				surface: "assets",
				context: { count: fileCount }
			});
			toast.error(t("g.error"), { description: t("exportToast.exportFailedSingle") });
		}
	}
	return { startZipExport };
}
// src/platform/assets/utils/outputExportUtil.ts
function isDownloadableOutput(item) {
	return !!item?.filename;
}
function buildOutputsExportRequest(outputs) {
	const assetIds = outputs.map((output) => output.id);
	if (assetIds.length === 0 || !assetIds.every((id) => !!id)) return;
	return {
		asset_ids: assetIds,
		naming_strategy: "preserve"
	};
}
function outputFileUrl({ filename, subfolder, type }) {
	const params = new URLSearchParams({
		filename,
		subfolder: subfolder ?? "",
		type: type ?? "output"
	});
	return api.apiURL(`/view?${params}`);
}
// src/platform/assets/integration/useNodeOutputsExport.ts
var EXPORT_DIALOG_KEY = "node-outputs-export";
function useNodeOutputsExport() {
	const { t } = useI18n();
	const { flags } = useFeatureFlags();
	const nodeOutputStore = useNodeOutputStore();
	const dialogService = useDialogService();
	const dialogStore = useDialogStore();
	const { downloadFiles } = useAssetDownload();
	const { startZipExport } = useAssetZipExport();
	function getDownloadableOutputs(node) {
		return (nodeOutputStore.getNodeOutputs(node)?.images ?? []).filter(isDownloadableOutput);
	}
	function hasMultipleOutputs(node) {
		return getDownloadableOutputs(node).length > 1;
	}
	function thumbnailUrl(output) {
		if (!isHdrImageFilename(output.filename)) return getGridThumbnailUrl(outputFileUrl(output));
		return output.preview_id ? hdrPreviewAssetUrl(output.preview_id) : void 0;
	}
	function closeExportDialog() {
		dialogStore.closeDialog({ key: EXPORT_DIALOG_KEY });
	}
	function showOutputsExportDialog(node) {
		const outputs = getDownloadableOutputs(node);
		if (outputs.length === 0) return;
		dialogService.showSmallLayoutDialog({
			key: EXPORT_DIALOG_KEY,
			title: t("nodeOutputsExport.title"),
			component: NodeOutputsExportDialog_default,
			props: {
				items: outputs.map((output) => ({
					name: output.filename,
					thumbnailUrl: thumbnailUrl(output)
				})),
				onCancel: closeExportDialog,
				onExport: (selectedIndices) => {
					closeExportDialog();
					exportOutputs(selectedIndices.map((index) => outputs[index]));
				}
			}
		});
	}
	async function exportOutputs(outputs) {
		const request = outputs.length > 1 && flags.assetsEnabled ? buildOutputsExportRequest(outputs) : void 0;
		if (request) {
			await startZipExport(request, outputs.length);
			return;
		}
		await downloadFiles(outputs.map((output) => ({
			mode: "direct",
			url: outputFileUrl(output),
			filename: output.filename
		})));
	}
	return {
		hasMultipleOutputs,
		showOutputsExportDialog
	};
}
// src/renderer/extensions/vueNodes/utils/linkedCoreMediaUtils.ts
var LINKED_CORE_MEDIA_LOADERS = {
	LoadAudio: {
		selectorName: "audio",
		showsInputPreview: false
	},
	LoadImage: {
		selectorName: "image",
		showsInputPreview: true
	},
	LoadImageMask: {
		selectorName: "image",
		showsInputPreview: true
	},
	LoadImageOutput: {
		selectorName: "image",
		showsInputPreview: true
	},
	LoadVideo: {
		selectorName: "file",
		showsInputPreview: true
	}
};
function isLinkedCoreMediaLoaderClass(value) {
	return Object.hasOwn(LINKED_CORE_MEDIA_LOADERS, value);
}
function getCoreMediaLoaderClass(node) {
	const nodeData = node.constructor.nodeData;
	const nodeClass = node.constructor.comfyClass;
	if (!nodeData || !("isCoreNode" in nodeData) || nodeData.isCoreNode !== true || nodeClass === void 0 || !isLinkedCoreMediaLoaderClass(nodeClass)) return void 0;
	return nodeClass;
}
function isMediaLoaderSelectorLinked(node, nodeClass) {
	const { selectorName } = LINKED_CORE_MEDIA_LOADERS[nodeClass];
	const selectorSlotIndex = node.inputs.findIndex((input) => input.widget?.name === selectorName || input.name === selectorName);
	return selectorSlotIndex >= 0 && node.isInputConnected(selectorSlotIndex);
}
function getLinkedCoreMediaLoaderClass(node) {
	const nodeClass = getCoreMediaLoaderClass(node);
	if (!nodeClass || !isMediaLoaderSelectorLinked(node, nodeClass)) return void 0;
	return nodeClass;
}
function shouldHideLinkedCoreMediaInputActions(node) {
	const nodeClass = getLinkedCoreMediaLoaderClass(node);
	return nodeClass !== void 0 && LINKED_CORE_MEDIA_LOADERS[nodeClass].showsInputPreview;
}
function shouldHideLinkedCoreMediaInputPreview(node, output) {
	return shouldHideLinkedCoreMediaInputActions(node) && isInputPreviewOutput(output);
}
function shouldHideLinkedCoreLoadAudioPlayer(node) {
	return getLinkedCoreMediaLoaderClass(node) === "LoadAudio";
}
// src/composables/graph/contextMenuConverter.ts
function buildStructuredMenu(options, extensionsLabel) {
	const core = /* @__PURE__ */ new Map();
	const extensions = [];
	for (const option of options) {
		if (option.type === "divider" || option.type === "category") continue;
		if (option.id) core.set(option.id, option);
		else extensions.push(option);
	}
	const { delete: deleteIds, ...sections } = NODE_MENU_SECTIONS;
	const itemsFor = (ids) => ids.flatMap((id) => {
		const option = core.get(id);
		return option ? [option] : [];
	});
	return [
		...Object.values(sections).map(itemsFor),
		[...core.values()].filter((option) => option.id?.startsWith("widget:")),
		extensions.length ? [{
			label: extensionsLabel,
			type: "category",
			disabled: true
		}, ...extensions] : [],
		itemsFor(deleteIds)
	].filter((group) => group.length).flatMap((group, index) => index ? [{ type: "divider" }, ...group] : group);
}
// src/composables/graph/useCanvasRefresh.ts
/**
* Composable for refreshing nodes in the graph
* */
function useCanvasRefresh() {
	const canvasStore = useCanvasStore();
	const workflowStore = useWorkflowStore();
	const refreshCanvas = () => {
		canvasStore.canvas?.emitBeforeChange();
		canvasStore.canvas?.setDirty(true, true);
		canvasStore.canvas?.graph?.afterChange();
		canvasStore.canvas?.emitAfterChange();
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	return { refreshCanvas };
}
// src/composables/graph/useNodeCustomization.ts
/**
* Composable for handling node color and shape customization
*/
function useNodeCustomization() {
	const { t } = useI18n();
	const canvasStore = useCanvasStore();
	const canvasRefresh = useCanvasRefresh();
	const NO_COLOR_OPTION = {
		name: "noColor",
		localizedName: t("color.noColor"),
		value: LiteGraph.NODE_DEFAULT_BGCOLOR
	};
	const colorOptions = [NO_COLOR_OPTION, ...Object.entries(LGraphCanvas.node_colors).map(([name, color]) => ({
		name,
		localizedName: t(`color.${name}`),
		value: color.bgcolor
	}))];
	const shapeOptions = [
		{
			name: "default",
			localizedName: t("shape.default"),
			value: RenderShape.ROUND
		},
		{
			name: "box",
			localizedName: t("shape.box"),
			value: RenderShape.BOX
		},
		{
			name: "card",
			localizedName: t("shape.CARD"),
			value: RenderShape.CARD
		}
	];
	const applyColor = (colorOption) => {
		const colorName = colorOption?.name ?? NO_COLOR_OPTION.name;
		const canvasColorOption = colorName === NO_COLOR_OPTION.name ? null : LGraphCanvas.node_colors[colorName];
		for (const item of canvasStore.selectedItems) if (isColorable(item)) item.setColorOption(canvasColorOption);
		canvasRefresh.refreshCanvas();
	};
	const applyShape = (shapeOption) => {
		const selectedNodes = Array.from(canvasStore.selectedItems).filter((item) => item instanceof LGraphNode);
		if (selectedNodes.length === 0) return;
		selectedNodes.forEach((node) => {
			node.shape = shapeOption.value;
		});
		canvasRefresh.refreshCanvas();
	};
	const getCurrentColor = () => {
		const selectedItems = Array.from(canvasStore.selectedItems);
		if (selectedItems.length === 0) return null;
		const firstColorableItem = selectedItems.find((item) => isColorable(item));
		if (!firstColorableItem || !isColorable(firstColorableItem)) return null;
		const currentBgColor = firstColorableItem.getColorOption()?.bgcolor ?? null;
		return colorOptions.find((option) => option.value === currentBgColor) ?? NO_COLOR_OPTION;
	};
	const getCurrentShape = () => {
		const selectedNodes = Array.from(canvasStore.selectedItems).filter((item) => item instanceof LGraphNode);
		if (selectedNodes.length === 0) return null;
		const currentShape = selectedNodes[0].shape ?? RenderShape.ROUND;
		return shapeOptions.find((option) => option.value === currentShape) ?? shapeOptions[0];
	};
	return {
		colorOptions,
		shapeOptions,
		applyColor,
		applyShape,
		getCurrentColor,
		getCurrentShape
	};
}
// src/composables/graph/useGroupMenuOptions.ts
function useGroupMenuOptions() {
	const { t } = useI18n();
	const themeStore = useThemeStore();
	const canvasStore = useCanvasStore();
	const workflowStore = useWorkflowStore();
	const settingStore = useSettingStore();
	const canvasRefresh = useCanvasRefresh();
	const { shapeOptions, colorOptions, applyColor } = useNodeCustomization();
	const getFitGroupToNodesOption = (groupContext) => ({
		id: "fitGroup",
		label: "Fit Group To Nodes",
		icon: "icon-[lucide--move-diagonal-2]",
		action: () => {
			try {
				groupContext.recomputeInsideNodes();
			} catch (e) {
				console.warn("Failed to recompute nodes in group:", e);
				return;
			}
			const padding = settingStore.get("Comfy.GroupSelectedNodes.Padding");
			groupContext.resizeTo(groupContext.children, padding);
			groupContext.graph?.change();
			canvasStore.canvas?.setDirty(true, true);
			workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
		}
	});
	const getGroupShapeOptions = (groupContext, bump) => ({
		id: "shape",
		label: t("contextMenu.Shape"),
		icon: "icon-[lucide--box]",
		hasSubmenu: true,
		submenu: shapeOptions.map((shape) => ({
			label: shape.localizedName,
			action: () => {
				groupContext.nodes.forEach((node) => node.shape = shape.value);
				canvasRefresh.refreshCanvas();
				bump();
			}
		}))
	});
	const getGroupColorOptions = (_groupContext, bump) => ({
		id: "color",
		label: t("contextMenu.Color"),
		icon: "icon-[lucide--palette]",
		hasSubmenu: true,
		isColorPicker: true,
		submenu: colorOptions.map((colorOption) => ({
			label: colorOption.localizedName,
			color: themeStore.toNodeColor(colorOption.value),
			action: () => {
				applyColor(colorOption.name === "noColor" ? null : colorOption);
				bump();
			}
		}))
	});
	const getGroupModeOptions = (groupContext, bump) => {
		const options = [];
		try {
			groupContext.recomputeInsideNodes();
		} catch (e) {
			console.warn("Failed to recompute nodes in group for mode options:", e);
			return options;
		}
		const groupNodes = groupContext.nodes;
		if (!groupNodes.length) return options;
		let allSame = true;
		for (let i = 1; i < groupNodes.length; i++) if (groupNodes[i].mode !== groupNodes[0].mode) {
			allSame = false;
			break;
		}
		const createModeAction = (label, mode) => ({
			id: mode === LGraphEventMode.ALWAYS ? "groupAlways" : mode === LGraphEventMode.NEVER ? "groupNever" : "groupBypass",
			label: t(`selectionToolbox.${label}`),
			icon: mode === LGraphEventMode.BYPASS ? "icon-[lucide--ban]" : mode === LGraphEventMode.NEVER ? "icon-[lucide--zap-off]" : "icon-[lucide--play]",
			action: () => {
				groupNodes.forEach((n) => {
					n.mode = mode;
				});
				canvasStore.canvas?.setDirty(true, true);
				groupContext.graph?.change();
				workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
				bump();
			}
		});
		if (allSame) switch (groupNodes[0].mode) {
			case LGraphEventMode.ALWAYS:
				options.push(createModeAction("Set Group Nodes to Never", LGraphEventMode.NEVER));
				options.push(createModeAction("Bypass Group Nodes", LGraphEventMode.BYPASS));
				break;
			case LGraphEventMode.NEVER:
				options.push(createModeAction("Set Group Nodes to Always", LGraphEventMode.ALWAYS));
				options.push(createModeAction("Bypass Group Nodes", LGraphEventMode.BYPASS));
				break;
			case LGraphEventMode.BYPASS:
				options.push(createModeAction("Set Group Nodes to Always", LGraphEventMode.ALWAYS));
				options.push(createModeAction("Set Group Nodes to Never", LGraphEventMode.NEVER));
				break;
			default:
				options.push(createModeAction("Set Group Nodes to Always", LGraphEventMode.ALWAYS));
				options.push(createModeAction("Set Group Nodes to Never", LGraphEventMode.NEVER));
				options.push(createModeAction("Bypass Group Nodes", LGraphEventMode.BYPASS));
		}
		else {
			options.push(createModeAction("Set Group Nodes to Always", LGraphEventMode.ALWAYS));
			options.push(createModeAction("Set Group Nodes to Never", LGraphEventMode.NEVER));
			options.push(createModeAction("Bypass Group Nodes", LGraphEventMode.BYPASS));
		}
		return options;
	};
	return {
		getFitGroupToNodesOption,
		getGroupShapeOptions,
		getGroupColorOptions,
		getGroupModeOptions
	};
}
// src/composables/graph/useImageMenuOptions.ts
var DEFAULT_IMAGE_MENU_AVAILABILITY = {
	input: true,
	preview: true
};
function canPasteImage(node) {
	return typeof node?.pasteFiles === "function";
}
async function pasteClipboardImageToNode(node) {
	try {
		const clipboardItems = await navigator.clipboard.read();
		for (const item of clipboardItems) {
			const imageType = item.types.find((type) => type.startsWith("image/"));
			if (!imageType) continue;
			const blob = await item.getType(imageType);
			const ext = imageType.split("/")[1] ?? "png";
			const file = new File([blob], `pasted-image.${ext}`, { type: imageType });
			node.pasteFile?.(file);
			node.pasteFiles?.([file]);
			return;
		}
	} catch (error) {
		console.error("Failed to paste image from clipboard:", error);
	}
}
function useImageMenuOptions() {
	const { t } = useI18n();
	const { hasMultipleOutputs, showOutputsExportDialog } = useNodeOutputsExport();
	const nodeOutputStore = useNodeOutputStore();
	const settingStore = useSettingStore();
	const showsSingleImage = (node) => isImageNode(node) && nodeOutputStore.getNodeOutputs(node)?.images?.length === 1;
	const toggleFullResolutionPreview = (node) => {
		node.flags.fullResolutionPreview = node.flags.fullResolutionPreview ? void 0 : true;
		useWorkflowStore().activeWorkflow?.changeTracker.captureCanvasState();
	};
	const openMaskEditor = () => {
		useCommandStore().execute("Comfy.MaskEditor.OpenMaskEditor");
	};
	const openImage = (node) => {
		const images = node.imgs;
		if (!images?.length) return;
		const img = images.at(node.imageIndex ?? 0);
		if (!img) return;
		const url = getImageFileUrl(img);
		openFileInNewTab(url.toString());
	};
	const copyImage = async (node) => {
		const img = node.imgs?.at(node.imageIndex ?? 0);
		if (img) await copyImageToClipboard(img);
	};
	const saveImage = (node) => {
		const images = node.imgs;
		if (!images?.length) return;
		const img = images.at(node.imageIndex ?? 0);
		if (!img) return;
		try {
			const url = getImageFileUrl(img);
			downloadFile(url.toString(), void 0, "canvas_menu");
		} catch (error) {
			console.error("Failed to save image:", error);
		}
	};
	const getImageMenuOptions = (node, availability = DEFAULT_IMAGE_MENU_AVAILABILITY) => {
		const hasPreview = availability.preview && !!node.imgs?.length;
		const canEdit = hasPreview || availability.preview && isImageNode(node) && !clipspace.returnNode;
		const canPaste = canPasteImage(node);
		const canExportOutputs = availability.preview && hasMultipleOutputs(node);
		return [
			[hasPreview, {
				id: "openImage",
				label: t("contextMenu.Open Image"),
				icon: "icon-[lucide--external-link]",
				action: () => openImage(node)
			}],
			[canEdit, {
				id: "maskEditor",
				label: t("contextMenu.Open in Mask Editor"),
				icon: "icon-[comfy--mask]",
				action: () => openMaskEditor()
			}],
			[hasPreview, {
				id: "copyImage",
				label: t("contextMenu.Copy Image"),
				icon: "icon-[lucide--copy]",
				action: () => copyImage(node)
			}],
			[canPaste && availability.input, {
				id: "pasteImage",
				label: t("contextMenu.Paste Image"),
				icon: "icon-[lucide--clipboard-paste]",
				action: () => pasteClipboardImageToNode(node)
			}],
			[hasPreview, {
				id: "saveImage",
				label: t("contextMenu.Save Image"),
				icon: "icon-[lucide--download]",
				action: () => saveImage(node)
			}],
			[canExportOutputs, {
				id: "downloadImages",
				label: t("contextMenu.Download Images"),
				icon: "icon-[lucide--folder-down]",
				action: () => showOutputsExportDialog(node)
			}]
		].flatMap(([available, option]) => available ? [option] : []);
	};
	const getPreviewResolutionOption = (node) => {
		if (!LiteGraph.vueNodesMode || !settingStore.get("Comfy.Node.DownscaleImagePreviews") || !showsSingleImage(node)) return;
		return node.flags.fullResolutionPreview ? {
			id: "previewResolution",
			label: t("contextMenu.Use Automatic Preview"),
			icon: "icon-[lucide--image]",
			action: () => toggleFullResolutionPreview(node)
		} : {
			id: "previewResolution",
			label: t("contextMenu.Show Full Resolution"),
			icon: "icon-[lucide--image-upscale]",
			action: () => toggleFullResolutionPreview(node)
		};
	};
	return {
		getImageMenuOptions,
		getPreviewResolutionOption
	};
}
// src/composables/graph/useSelectedNodeActions.ts
/**
* Composable for handling node information and utility operations
*/
function useSelectedNodeActions() {
	const { getSelectedNodes, toggleSelectedNodesMode } = useSelectedLiteGraphItems();
	const commandStore = useCommandStore();
	const workflowStore = useWorkflowStore();
	const adjustNodeSize = () => {
		getSelectedNodes().forEach((node) => {
			const optimalSize = node.computeSize();
			node.setSize([optimalSize[0], optimalSize[1]]);
		});
		useApp().canvas.setDirty(true, true);
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	const toggleNodeCollapse = () => {
		getSelectedNodes().forEach((node) => {
			node.collapse();
		});
		useApp().canvas.setDirty(true, true);
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	const toggleNodePin = () => {
		getSelectedNodes().forEach((node) => {
			node.pin(!node.pinned);
		});
		useApp().canvas.setDirty(true, true);
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	const toggleNodeBypass = () => {
		toggleSelectedNodesMode(LGraphEventMode.BYPASS);
		useApp().canvas.setDirty(true, true);
	};
	const runBranch = async () => {
		const selectedNodes = getSelectedNodes();
		if (filterOutputNodes(selectedNodes).length === 0) return;
		await commandStore.execute("Comfy.QueueSelectedOutputNodes");
	};
	return {
		adjustNodeSize,
		toggleNodeCollapse,
		toggleNodePin,
		toggleNodeBypass,
		runBranch
	};
}
// src/composables/graph/useNodeMenuOptions.ts
function useNodeMenuOptions() {
	const { t } = useI18n();
	const themeStore = useThemeStore();
	const { shapeOptions, applyShape, applyColor, colorOptions } = useNodeCustomization();
	const { adjustNodeSize, toggleNodeCollapse, toggleNodePin, toggleNodeBypass, runBranch } = useSelectedNodeActions();
	const { areAllSelectedNodesInMode } = useSelectedLiteGraphItems();
	const shapeSubmenu = computed(() => shapeOptions.map((shape) => ({
		label: shape.localizedName,
		action: () => applyShape(shape)
	})));
	const colorSubmenu = computed(() => {
		return colorOptions.map((colorOption) => ({
			label: colorOption.localizedName,
			color: themeStore.toNodeColor(colorOption.value),
			action: () => applyColor(colorOption.name === "noColor" ? null : colorOption)
		}));
	});
	const getAdjustSizeOption = () => ({
		label: t("contextMenu.Adjust Size"),
		icon: "icon-[lucide--move-diagonal-2]",
		action: adjustNodeSize
	});
	const getNodeVisualOptions = (states, bump) => [
		{
			id: "collapse",
			label: states.collapsed ? t("contextMenu.Expand Node") : t("contextMenu.Minimize Node"),
			icon: states.collapsed ? "icon-[lucide--maximize-2]" : "icon-[lucide--minimize-2]",
			action: () => {
				toggleNodeCollapse();
				bump();
			}
		},
		{
			id: "shape",
			label: t("contextMenu.Shape"),
			icon: "icon-[lucide--box]",
			hasSubmenu: true,
			submenu: shapeSubmenu.value,
			isShapePicker: true,
			action: () => {}
		},
		{
			id: "color",
			label: t("contextMenu.Color"),
			icon: "icon-[lucide--palette]",
			hasSubmenu: true,
			submenu: colorSubmenu.value,
			isColorPicker: true,
			action: () => {}
		}
	];
	const getPinOption = (states, bump) => ({
		id: "pin",
		label: states.pinned ? t("contextMenu.Unpin") : t("contextMenu.Pin"),
		icon: states.pinned ? "icon-[lucide--pin-off]" : "icon-[lucide--pin]",
		action: () => {
			toggleNodePin();
			bump();
		}
	});
	const getBypassOption = (bump) => ({
		id: "bypass",
		label: areAllSelectedNodesInMode(LGraphEventMode.BYPASS) ? t("contextMenu.Remove Bypass") : t("contextMenu.Bypass"),
		icon: "icon-[lucide--redo-dot]",
		shortcut: "Ctrl+B",
		action: () => {
			toggleNodeBypass();
			bump();
		}
	});
	const getRunBranchOption = () => ({
		id: "runBranch",
		label: t("contextMenu.Run Branch"),
		icon: "icon-[lucide--play]",
		action: runBranch
	});
	const getNodeInfoOption = (openNodeInfo) => ({
		id: "nodeInfo",
		label: t("contextMenu.Node Info"),
		icon: "icon-[lucide--info]",
		action: openNodeInfo
	});
	return {
		getNodeInfoOption,
		getAdjustSizeOption,
		getNodeVisualOptions,
		getPinOption,
		getBypassOption,
		getRunBranchOption,
		colorSubmenu
	};
}
function minimumBarGap({ gap, clearance }) {
	return Math.min(Math.ceil(gap - clearance), Math.round(gap));
}
var AXES = ["x", "y"];
var GRID_ALIGN_TOLERANCE = 16;
var OVERLAP_TOLERANCE = .5;
var POSITION_TOLERANCE = .5;
function crossAxisOf(axis) {
	return axis === "x" ? "y" : "x";
}
function spanOf(box, axis) {
	return axis === "x" ? {
		start: box.x,
		size: box.width
	} : {
		start: box.y,
		size: box.height
	};
}
function trackIndexOf(cell, axis) {
	return axis === "x" ? cell.column : cell.row;
}
function lineIndexOf(cell, axis) {
	return axis === "x" ? cell.row : cell.column;
}
function trackCountOf(grid, axis) {
	return axis === "x" ? grid.columnCount : grid.rowCount;
}
function endOf({ start, size }) {
	return start + size;
}
function longestAlong(boxes, axis) {
	return boxes.map((box) => spanOf(box, axis)).reduce((longest, span) => span.size > longest.size ? span : longest);
}
function isStackedWith(a, b, crossAxis) {
	const spanA = spanOf(a, crossAxis);
	const spanB = spanOf(b, crossAxis);
	return Math.min(endOf(spanA), endOf(spanB)) - Math.max(spanA.start, spanB.start) >= Math.min(spanA.size, spanB.size) / 2;
}
function joinsBand(members, box, axis) {
	const crossAxis = crossAxisOf(axis);
	const { start, size } = spanOf(box, axis);
	const stacked = members.filter((member) => isStackedWith(member, box, crossAxis));
	const overlapsStacked = stacked.every((member) => spansOverlap(spanOf(box, axis), spanOf(member, axis)));
	const reference = longestAlong(stacked.length > 0 ? stacked : members, axis);
	const centre = start + size / 2;
	const centreInReference = centre >= reference.start && centre <= endOf(reference);
	const nearbyStart = Math.abs(start - reference.start) <= Math.min(reference.size, size) / 2;
	return overlapsStacked && (centreInReference || nearbyStart);
}
function clusterAlong(boxes, axis) {
	const crossAxis = crossAxisOf(axis);
	const sorted = [...boxes].sort((a, b) => spanOf(a, axis).start - spanOf(b, axis).start || spanOf(a, crossAxis).start - spanOf(b, crossAxis).start);
	const bands = [];
	for (const box of sorted) {
		const band = bands.at(-1);
		if (band && joinsBand(band, box, axis)) band.push(box);
		else bands.push([box]);
	}
	for (const [index, band] of bands.entries()) for (const box of band.slice()) {
		if (band.length < 2) break;
		const distanceTo = (members) => Math.min(...members.filter((member) => member !== box).map((member) => Math.abs(spanOf(member, axis).start - spanOf(box, axis).start)));
		const nearest = bands.slice(index + 1).reduce((best, candidate) => joinsBand(candidate, box, axis) && distanceTo(candidate) < distanceTo(best) ? candidate : best, band);
		if (nearest !== band) {
			band.splice(band.indexOf(box), 1);
			nearest.push(box);
		}
	}
	return bands;
}
function assignCells(rows, columns) {
	const columnOf = new Map(columns.flatMap((members, column) => members.map((box) => [box.id, column])));
	let columnCount = columns.length;
	return {
		cells: rows.flatMap((row, rowIndex) => {
			let nextColumn = 0;
			return row.map((box) => ({
				box,
				column: columnOf.get(box.id) ?? 0
			})).sort((a, b) => a.column - b.column || a.box.x - b.box.x).map(({ box, column }) => {
				const assigned = Math.max(column, nextColumn);
				nextColumn = assigned + 1;
				columnCount = Math.max(columnCount, nextColumn);
				return {
					box,
					row: rowIndex,
					column: assigned
				};
			});
		}),
		columnCount
	};
}
function spansOverlap(a, b) {
	return a.start < endOf(b) - OVERLAP_TOLERANCE && b.start < endOf(a) - OVERLAP_TOLERANCE;
}
function boxesIntersect(a, b) {
	return spansOverlap(spanOf(a, "x"), spanOf(b, "x")) && spansOverlap(spanOf(a, "y"), spanOf(b, "y"));
}
function anyPair(boxes, matches) {
	return boxes.some((a, i) => boxes.slice(i + 1).some((b) => matches(a, b)));
}
function neighbourPairs(cells, axis) {
	const keyOf = (line, track) => `${line}:${track}`;
	const byPosition = new Map(cells.map((cell) => [keyOf(lineIndexOf(cell, axis), trackIndexOf(cell, axis)), cell]));
	return cells.flatMap((cell) => {
		const next = byPosition.get(keyOf(lineIndexOf(cell, axis), trackIndexOf(cell, axis) + 1));
		return next ? [[cell, next]] : [];
	});
}
function isAlignedAlong(cells, axis, count) {
	return Array.from({ length: count }, (_, index) => cells.filter((cell) => trackIndexOf(cell, axis) === index).map((cell) => spanOf(cell.box, axis).start)).every((starts) => Math.max(...starts) - Math.min(...starts) <= GRID_ALIGN_TOLERANCE);
}
function canAdjustGaps(cells, rowCount, columnCount) {
	if (cells.length < 2) return false;
	if (anyPair(cells.map((cell) => cell.box), boxesIntersect)) return false;
	if (rowCount === 1 || columnCount === 1) return true;
	const aligned = isAlignedAlong(cells, "x", columnCount) && isAlignedAlong(cells, "y", rowCount);
	const linkedBothWays = neighbourPairs(cells, "x").length > 0 && neighbourPairs(cells, "y").length > 0;
	return aligned && linkedBothWays;
}
function hasUsableGeometry({ x, y, width, height }) {
	return [
		x,
		y,
		width,
		height
	].every(Number.isFinite) && width > 0 && height > 0;
}
function detectSelectionGrid(boxes) {
	const placed = boxes.filter(hasUsableGeometry);
	const rows = clusterAlong(placed, "y");
	const { cells, columnCount } = assignCells(rows, clusterAlong(placed, "x"));
	return {
		canAdjustGaps: canAdjustGaps(cells, rows.length, columnCount),
		cells,
		rowCount: rows.length,
		columnCount
	};
}
function topLeftCell(cells) {
	return cells.reduce((best, cell) => cell.row < best.row || cell.row === best.row && cell.column < best.column ? cell : best);
}
function membersOf(grid, axis, track) {
	return grid.cells.filter((cell) => trackIndexOf(cell, axis) === track);
}
function sizeAlong(cell, axis) {
	return spanOf(cell.box, axis).size;
}
function startAlong(cell, axis) {
	return spanOf(cell.box, axis).start;
}
function endAlong(cell, axis) {
	return endOf(spanOf(cell.box, axis));
}
function reachBefore(grid, axis, cell, startOf) {
	const track = trackIndexOf(cell, axis);
	const previous = membersOf(grid, axis, track - 1);
	const pastPrevious = Math.min(...previous.map((member) => startOf(member) + sizeAlong(member, axis)));
	const pastLineNeighbours = grid.cells.filter((other) => lineIndexOf(other, axis) === lineIndexOf(cell, axis) && trackIndexOf(other, axis) < track).map((other) => startOf(other) + sizeAlong(other, axis));
	return Math.max(pastPrevious, ...pastLineNeighbours);
}
function laterTracks(grid, axis) {
	return Array.from({ length: Math.max(0, trackCountOf(grid, axis) - 1) }, (_, i) => i + 1);
}
function packedOffsets(grid, axis) {
	const offsets = [0];
	const offsetOf = (cell) => offsets[trackIndexOf(cell, axis)];
	for (const track of laterTracks(grid, axis)) {
		const reach = Math.max(...membersOf(grid, axis, track).map((cell) => reachBefore(grid, axis, cell, offsetOf)));
		offsets.push(reach);
	}
	return offsets;
}
function largestSizeOf(grid, axis, track) {
	return Math.max(...membersOf(grid, axis, track).map((cell) => sizeAlong(cell, axis)));
}
function uniformOffsets(grid, axis) {
	const offsets = [0];
	for (const track of laterTracks(grid, axis)) offsets.push(offsets[track - 1] + largestSizeOf(grid, axis, track - 1));
	return offsets;
}
function trackStartOf(grid, axis, track) {
	return Math.min(...membersOf(grid, axis, track).map((cell) => startAlong(cell, axis)));
}
function packedGapsAlong(grid, axis) {
	return laterTracks(grid, axis).map((track) => Math.min(...membersOf(grid, axis, track).map((cell) => startAlong(cell, axis) - reachBefore(grid, axis, cell, (other) => startAlong(other, axis)))));
}
function uniformGapsAlong(grid, axis) {
	return laterTracks(grid, axis).map((track) => trackStartOf(grid, axis, track) - trackStartOf(grid, axis, track - 1) - largestSizeOf(grid, axis, track - 1));
}
function roundedMedian(values) {
	return values.length === 0 ? void 0 : Math.round(median(values));
}
function placeCells(grid, offsetsAlong, gap) {
	const anchor = topLeftCell(grid.cells);
	const startsAlong = (axis) => {
		const offsets = offsetsAlong(axis);
		const track = trackIndexOf(anchor, axis);
		const shift = startAlong(anchor, axis) - offsets[track];
		return offsets.map((offset, i) => offset + shift + (i - track) * gap);
	};
	const columnX = startsAlong("x");
	const rowY = startsAlong("y");
	return grid.cells.map(({ box, row, column }) => ({
		id: box.id,
		x: columnX[column],
		y: rowY[row]
	}));
}
function readsAsSameGrid(grid, boxes) {
	const reread = detectSelectionGrid(boxes);
	const cellOf = new Map(reread.cells.map((cell) => [cell.box.id, cell]));
	return reread.rowCount === grid.rowCount && reread.columnCount === grid.columnCount && grid.cells.every(({ box, row, column }) => {
		const cell = cellOf.get(box.id);
		return cell?.row === row && cell.column === column;
	});
}
function layoutOf(grid, gap) {
	const packed = AXES.map((axis) => packedOffsets(grid, axis));
	const offsets = (axis) => packed[axis === "x" ? 0 : 1];
	const positions = placeCells(grid, offsets, 0);
	const packedBoxes = grid.cells.map(({ box }, i) => ({
		...box,
		...positions[i]
	}));
	return placeCells(grid, !anyPair(packedBoxes, boxesIntersect) && readsAsSameGrid(grid, packedBoxes) ? offsets : (axis) => uniformOffsets(grid, axis), gap);
}
function isLaidOutAt(grid, gap) {
	return layoutOf(grid, gap).every((position, i) => Math.abs(position.x - grid.cells[i].box.x) <= POSITION_TOLERANCE && Math.abs(position.y - grid.cells[i].box.y) <= POSITION_TOLERANCE);
}
function gapOf(grid) {
	const packedGaps = AXES.flatMap((axis) => packedGapsAlong(grid, axis));
	const uniformGaps = AXES.flatMap((axis) => uniformGapsAlong(grid, axis));
	const packedGap = roundedMedian(packedGaps);
	if (packedGap === void 0) return 12;
	const packedMedian = median(packedGaps);
	const exactGap = [packedMedian, median(uniformGaps)].find((gap) => gap >= 0 && isLaidOutAt(grid, gap));
	if (exactGap !== void 0) return exactGap;
	if (packedMedian >= 0 && packedGaps.every((gap) => Math.abs(gap - packedMedian) < 1e-6)) return packedMedian;
	const keptGap = [packedGap, roundedMedian(uniformGaps)].find((gap) => gap !== void 0 && gap >= 0 && isLaidOutAt(grid, gap));
	if (keptGap !== void 0) return keptGap;
	return packedGap < 0 ? 12 : packedGap;
}
function safeGapOf(gap) {
	return Number.isFinite(gap) ? Math.max(0, gap) : 12;
}
function isFinitePosition({ x, y }) {
	return Number.isFinite(x) && Number.isFinite(y);
}
function tidyGapOf(grid) {
	const gap = gapOf(grid);
	const clamped = clamp(gap, 0, 48);
	if (clamped === gap) return gap;
	const wholeTrackGap = median(AXES.flatMap((axis) => uniformGapsAlong(grid, axis)));
	return wholeTrackGap >= 0 && wholeTrackGap <= 48 && isLaidOutAt(grid, wholeTrackGap) ? wholeTrackGap : clamped;
}
function tidiedGapOf(boxes) {
	const grid = detectSelectionGrid(boxes);
	if (grid.cells.length < 2) return void 0;
	const gap = gapOf(grid);
	return isLaidOutAt(grid, gap) ? gap : void 0;
}
function computeTidyLayout(grid, gap) {
	if (grid.cells.length < 2) return [];
	const positions = layoutOf(grid, safeGapOf(gap));
	return positions.every(isFinitePosition) ? positions : [];
}
function computeGapLayout(grid, axis, boundary, shift) {
	if (boundary < 0 || boundary >= trackCountOf(grid, axis) - 1) return [];
	return grid.cells.map((cell) => {
		const offset = trackIndexOf(cell, axis) > boundary ? shift : 0;
		return axis === "x" ? {
			id: cell.box.id,
			x: cell.box.x + offset,
			y: cell.box.y
		} : {
			id: cell.box.id,
			x: cell.box.x,
			y: cell.box.y + offset
		};
	});
}
function axisClearances(grid, axis) {
	const crossAxis = crossAxisOf(axis);
	const tracks = Array.from({ length: trackCountOf(grid, axis) }, () => []);
	for (const cell of grid.cells) tracks[trackIndexOf(cell, axis)].push(cell);
	const minimumByTrack = tracks.map(() => Number.POSITIVE_INFINITY);
	return tracks.slice(0, -1).map((before, boundary) => {
		let clearance = Number.POSITIVE_INFINITY;
		for (let index = boundary + 1; index < tracks.length; index++) {
			for (const early of before) {
				const span = spanOf(early.box, crossAxis);
				for (const late of tracks[index]) if (spansOverlap(span, spanOf(late.box, crossAxis))) minimumByTrack[index] = Math.min(minimumByTrack[index], startAlong(late, axis) - endAlong(early, axis));
			}
			clearance = Math.min(clearance, minimumByTrack[index]);
		}
		return clearance;
	});
}
function overlapCentre(a, b) {
	const start = Math.max(a.start, b.start);
	const end = Math.min(endOf(a), endOf(b));
	return start <= end ? (start + end) / 2 : (a.start + a.size / 2 + b.start + b.size / 2) / 2;
}
function barBetween(before, after, axis, clearance) {
	const crossAxis = crossAxisOf(axis);
	const gapStart = endAlong(before, axis);
	const gapEnd = startAlong(after, axis);
	const gap = gapEnd - gapStart;
	const along = (gapStart + gapEnd) / 2;
	const across = overlapCentre(spanOf(before.box, crossAxis), spanOf(after.box, crossAxis));
	return {
		key: JSON.stringify([
			axis,
			before.box.id,
			after.box.id
		]),
		axis,
		boundary: trackIndexOf(before, axis),
		clearance: Math.max(0, Math.min(clearance, gap)),
		x: axis === "x" ? along : across,
		y: axis === "x" ? across : along,
		gap
	};
}
function computeGapBars(grid) {
	if (!grid.canAdjustGaps) return [];
	return AXES.flatMap((axis) => {
		const clearances = axisClearances(grid, axis);
		return neighbourPairs(grid.cells, axis).map(([before, after]) => barBetween(before, after, axis, clearances[trackIndexOf(before, axis)]));
	});
}
// src/composables/graph/useSelectionState.ts
/**
* Centralized computed selection state + shared helper actions to avoid duplication
* between selection toolbox, context menus, and other UI affordances.
*/
function useSelectionState() {
	const canvasStore = useCanvasStore();
	const nodeDefStore = useNodeDefStore();
	const settingStore = useSettingStore();
	const propertiesPanelStore = usePropertiesPanelStore();
	const { selectedItems } = storeToRefs(canvasStore);
	const selectedNodes = computed(() => {
		return selectedItems.value.filter((i) => isLGraphNode(i));
	});
	const nodeDef = computed(() => {
		if (selectedNodes.value.length !== 1) return null;
		return nodeDefStore.fromLGraphNode(selectedNodes.value[0]);
	});
	const hasAnySelection = computed(() => selectedItems.value.length > 0);
	const hasSingleSelection = computed(() => selectedItems.value.length === 1);
	const hasMultipleSelection = computed(() => selectedItems.value.length > 1);
	const hasGroupedNodesSelection = computed(() => selectedItems.value.some((item) => isLGraphGroup(item) && [...item.children].some(isLGraphNode)));
	const isSingleNode = computed(() => hasSingleSelection.value && isLGraphNode(selectedItems.value[0]));
	const isSingleSubgraph = computed(() => {
		const predicate = selectedNodes.value.at(0)?.isSubgraphNode;
		return isSingleNode.value && (predicate?.() ?? false);
	});
	const isSingleImageNode = computed(() => isSingleNode.value && isImageNode(selectedItems.value[0]));
	const hasSubgraphs = computed(() => selectedItems.value.some((i) => i instanceof SubgraphNode));
	const hasAny3DNodeSelected = computed(() => {
		const enable3DViewer = settingStore.get("Comfy.Load3D.3DViewerEnable");
		return selectedNodes.value.length === 1 && selectedNodes.value.some(isLoad3dNode) && enable3DViewer;
	});
	const hasImageNode = computed(() => isSingleImageNode.value);
	const hasOutputNodesSelected = computed(() => filterOutputNodes(selectedNodes.value).length > 0);
	const computeSelectionStatesFromNodes = (nodes) => {
		if (!nodes.length) return {
			collapsed: false,
			pinned: false
		};
		return {
			collapsed: nodes.some((n) => n.flags.collapsed),
			pinned: nodes.some((n) => n.pinned)
		};
	};
	const selectedNodesStates = computed(() => computeSelectionStatesFromNodes(selectedNodes.value));
	const computeSelectionFlags = () => computeSelectionStatesFromNodes(selectedNodes.value);
	const canOpenNodeInfo = computed(() => Boolean(nodeDef.value) && propertiesPanelStore.isAvailable);
	const openNodeInfo = () => {
		if (!canOpenNodeInfo.value) return false;
		propertiesPanelStore.openPanel("info");
		return true;
	};
	return {
		selectedItems,
		selectedNodes,
		nodeDef,
		canOpenNodeInfo,
		openNodeInfo,
		hasAny3DNodeSelected,
		hasAnySelection,
		hasGroupedNodesSelection,
		hasSingleSelection,
		hasMultipleSelection,
		isSingleNode,
		isSingleSubgraph,
		isSingleImageNode,
		hasSubgraphs,
		hasImageNode,
		hasOutputNodesSelected,
		selectedNodesStates,
		computeSelectionFlags
	};
}
// src/components/graph/selectionGrid/useSelectionGrid.ts
function measureDrawnBox(node, ctx) {
	const bounds = [
		0,
		0,
		0,
		0
	];
	node.measure(bounds, ctx);
	node.onBounding?.(bounds);
	const [x, y, width, height] = bounds;
	return {
		id: node.id,
		x,
		y,
		width,
		height
	};
}
function nodePositionForDrawnBoxAt(node, { x, y }, ctx) {
	const drawn = measureDrawnBox(node, ctx);
	return {
		x: x + node.pos[0] - drawn.x,
		y: y + node.pos[1] - drawn.y
	};
}
function positionAlongLink(graph, linkId, shifts, preview) {
	const link = graph.links.get(linkId);
	if (!link) return void 0;
	const from = graph.getNodeById(link.origin_id);
	const to = graph.getNodeById(link.target_id);
	const fromShift = shifts.get(link.origin_id);
	const toShift = shifts.get(link.target_id);
	if (!from || !to || !fromShift || !toShift) return void 0;
	const start = from.getOutputPos(link.origin_slot);
	const end = to.getInputPos(link.target_slot);
	const sockets = preview.sockets.get(linkId) ?? [[...start], [...end]];
	preview.sockets.set(linkId, sockets);
	return projectReroute(preview.original, sockets, [start[0] + fromShift.x, start[1] + fromShift.y], [end[0] + toShift.x, end[1] + toShift.y]);
}
function projectReroute([x, y], [originalStart, originalEnd], start, end) {
	const dx = originalEnd[0] - originalStart[0];
	const dy = originalEnd[1] - originalStart[1];
	const ox = x - originalStart[0];
	const oy = y - originalStart[1];
	const squaredLength = dx * dx + dy * dy;
	const t = squaredLength ? clamp((ox * dx + oy * dy) / squaredLength, 0, 1) : .5;
	const targetDx = end[0] - start[0];
	const targetDy = end[1] - start[1];
	const rotation = targetDx || targetDy ? Math.atan2(targetDy, targetDx) - Math.atan2(dy, dx) : 0;
	const offsetX = ox - t * dx;
	const offsetY = oy - t * dy;
	return {
		x: start[0] + t * targetDx + offsetX * Math.cos(rotation) - offsetY * Math.sin(rotation),
		y: start[1] + t * targetDy + offsetX * Math.sin(rotation) + offsetY * Math.cos(rotation)
	};
}
function enclosedReroutes(graph, nodeIds) {
	return [...graph.reroutes.values()].filter((reroute) => reroute.floatingLinkIds.size === 0 && reroute.linkIds.size > 0 && [...reroute.linkIds].every((id) => {
		const link = graph.links.get(id);
		return link && nodeIds.has(link.origin_id) && nodeIds.has(link.target_id);
	}));
}
function moveEnclosedReroutes(graph, shifts, previews) {
	for (const reroute of enclosedReroutes(graph, new Set(shifts.keys()))) {
		const [x, y] = reroute.pos;
		const existing = previews?.get(reroute);
		if (existing && (x !== existing.last[0] || y !== existing.last[1])) continue;
		const preview = existing ?? {
			original: [x, y],
			last: [x, y],
			sockets: /* @__PURE__ */ new Map()
		};
		const targets = [...reroute.linkIds].map((linkId) => positionAlongLink(graph, linkId, shifts, preview));
		if (!targets.every((target) => target !== void 0)) continue;
		const nextX = mean(targets.map((target) => target.x));
		const nextY = mean(targets.map((target) => target.y));
		if (Math.abs(nextX - x) < 1e-9 && Math.abs(nextY - y) < 1e-9) continue;
		reroute.pos = [nextX, nextY];
		preview.last = [...reroute.pos];
		previews?.set(reroute, preview);
	}
}
function useSelectionGrid() {
	const { selectedNodes } = useSelectionState();
	const mutations = useLayoutMutations(LayoutSource.Canvas);
	const canvasStore = useCanvasStore();
	const workflowStore = useWorkflowStore();
	let previewReroutes;
	const gridNodes = computed(() => selectedNodes.value.filter((node) => !node.pinned));
	const canTidy = computed(() => gridNodes.value.length >= 2 && !canvasStore.isReadOnly);
	const isMovable = (node) => !node.pinned && node.graph === canvasStore.canvas?.graph;
	const measure = (nodes = gridNodes.value) => nodes.filter(isMovable).map((node) => measureDrawnBox(node, canvasStore.canvas?.ctx));
	const recordUndoStep = () => {
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	const capturePositions = (nodes) => {
		const graph = canvasStore.currentGraph;
		const positions = nodes.map((node) => ({
			node,
			position: {
				x: node.pos[0],
				y: node.pos[1]
			}
		}));
		const reroutes = /* @__PURE__ */ new Map();
		previewReroutes = reroutes;
		return (action = "rollback") => {
			if (previewReroutes === reroutes) previewReroutes = void 0;
			if (!graph || action === "commit") return;
			for (const [reroute, { original, last }] of reroutes) if (graph.reroutes.get(reroute.id) === reroute && reroute.pos[0] === last[0] && reroute.pos[1] === last[1]) reroute.pos = original;
			const updates = positions.filter(({ node }) => graph.getNodeById(node.id) === node).map(({ node, position }) => ({
				nodeId: node.id,
				position
			}));
			mutations.batchMoveNodes(graph.rootGraph.id, updates);
			canvasStore.canvas?.setDirty(true, true);
		};
	};
	const placeBoxes = (nodes, positions) => {
		const { rootGraphId } = canvasStore;
		if (!rootGraphId) return false;
		const nodesById = new Map(nodes.filter(isMovable).map((node) => [node.id, node]));
		const updates = positions.flatMap((position) => {
			const node = nodesById.get(position.id);
			if (!node) return [];
			return [{
				nodeId: position.id,
				position: nodePositionForDrawnBoxAt(node, position, canvasStore.canvas?.ctx)
			}];
		});
		if (updates.length === 0) return false;
		const graph = canvasStore.canvas?.graph;
		if (graph) {
			const targets = new Map(updates.map(({ nodeId, position }) => [nodeId, position]));
			moveEnclosedReroutes(graph, new Map([...nodesById.values()].map((node) => {
				const target = targets.get(node.id) ?? {
					x: node.pos[0],
					y: node.pos[1]
				};
				return [node.id, {
					x: target.x - node.pos[0],
					y: target.y - node.pos[1]
				}];
			})), previewReroutes);
		}
		mutations.batchMoveNodes(rootGraphId, updates);
		canvasStore.canvas?.setDirty(true, true);
		return true;
	};
	const moveBoxes = (nodes, positions, { captureUndo }) => {
		if (canvasStore.isReadOnly || !placeBoxes(nodes, positions)) return false;
		if (captureUndo) recordUndoStep();
		return true;
	};
	const tidyUp = (nodes = gridNodes.value, { gap, captureUndo = true, grid = detectSelectionGrid(measure(nodes)) } = {}) => {
		const tidyGap = gap ?? tidyGapOf(grid);
		moveBoxes(nodes, computeTidyLayout(grid, tidyGap), { captureUndo });
		return tidyGap;
	};
	return {
		gridNodes,
		canTidy,
		measure,
		capturePositions,
		moveBoxes,
		recordUndoStep,
		tidyUp
	};
}
// src/composables/graph/useFrameNodes.ts
/**
* Composable encapsulating logic for framing currently selected nodes into a group.
*/
function useFrameNodes() {
	const settingStore = useSettingStore();
	const titleEditorStore = useTitleEditorStore();
	const { hasMultipleSelection } = useSelectionState();
	const canFrame = computed(() => hasMultipleSelection.value);
	const frameNodes = () => {
		const { canvas } = useApp();
		if (!canvas.selectedItems.size) return;
		const group = new LGraphGroup();
		const padding = settingStore.get("Comfy.GroupSelectedNodes.Padding");
		group.resizeTo(canvas.selectedItems, padding);
		canvas.graph?.add(group);
		titleEditorStore.titleEditorTarget = group;
	};
	return {
		frameNodes,
		canFrame
	};
}
// src/composables/graph/menuOption.ts
var BadgeVariant = /* @__PURE__ */ function(BadgeVariant) {
	BadgeVariant["NEW"] = "new";
	return BadgeVariant;
}({});
// src/composables/graph/useNodeArrangement.ts
/**
* Composable for handling node alignment and distribution
*/
function useNodeArrangement() {
	const { t } = useI18n();
	const canvasStore = useCanvasStore();
	const canvasRefresh = useCanvasRefresh();
	const alignOptions = [
		{
			name: "top",
			localizedName: t("contextMenu.Top"),
			value: "top",
			icon: "icon-[lucide--align-start-horizontal]"
		},
		{
			name: "bottom",
			localizedName: t("contextMenu.Bottom"),
			value: "bottom",
			icon: "icon-[lucide--align-end-horizontal]"
		},
		{
			name: "left",
			localizedName: t("contextMenu.Left"),
			value: "left",
			icon: "icon-[lucide--align-start-vertical]"
		},
		{
			name: "right",
			localizedName: t("contextMenu.Right"),
			value: "right",
			icon: "icon-[lucide--align-end-vertical]"
		}
	];
	const distributeOptions = [{
		name: "horizontal",
		localizedName: t("contextMenu.Horizontal"),
		value: "x",
		icon: "icon-[lucide--align-center-horizontal]"
	}, {
		name: "vertical",
		localizedName: t("contextMenu.Vertical"),
		value: "y",
		icon: "icon-[lucide--align-center-vertical]"
	}];
	const applyAlign = (alignOption, alignTo) => {
		const selectedNodes = Array.from(canvasStore.selectedItems).filter((item) => isLGraphNode(item));
		if (selectedNodes.length === 0) return;
		const newPositions = alignNodes(selectedNodes, alignOption.value, alignTo);
		canvasStore.canvas?.applyNodePositions(newPositions);
		canvasRefresh.refreshCanvas();
	};
	const applyDistribute = (distributeOption) => {
		const selectedNodes = Array.from(canvasStore.selectedItems).filter((item) => isLGraphNode(item));
		if (selectedNodes.length < 2) return;
		const newPositions = distributeNodes(selectedNodes, distributeOption.value);
		canvasStore.canvas?.applyNodePositions(newPositions);
		canvasRefresh.refreshCanvas();
	};
	return {
		alignOptions,
		distributeOptions,
		applyAlign,
		applyDistribute,
		canDistribute: computed(() => ![...canvasStore.selectedItems].some((item) => isLGraphNode(item) && item.pinned))
	};
}
// src/composables/graph/useSelectionOperations.ts
function useSelectionOperations() {
	const canvasStore = useCanvasStore();
	const toast = useToast();
	const dialogService = useDialogService();
	const titleEditorStore = useTitleEditorStore();
	const workflowStore = useWorkflowStore();
	const copySelection = () => {
		const canvas = useApp().canvas;
		if (canvas.selectedItems.size === 0) {
			toast.warning(t("g.nothingToCopy"), {
				description: t("g.selectItemsToCopy"),
				duration: 3e3
			});
			return;
		}
		if (!copyToCanvasClipboard(canvas).stored) {
			toast.error(t("g.error"), { description: t("clipboard.errorMessage") });
			return;
		}
		toast.success(t("g.copied"), {
			description: t("g.itemsCopiedToClipboard"),
			duration: 2e3
		});
	};
	const pasteSelection = () => {
		const canvas = useApp().canvas;
		pasteFromCanvasClipboard(canvas, { connectInputs: false });
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	const duplicateSelection = () => {
		const canvas = useApp().canvas;
		if (canvas.selectedItems.size === 0) {
			toast.warning(t("g.nothingToDuplicate"), {
				description: t("g.selectItemsToDuplicate"),
				duration: 3e3
			});
			return;
		}
		insertItems(canvas, serializeItems(canvas), { connectInputs: false });
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	const deleteSelection = () => {
		const canvas = useApp().canvas;
		if (isSelectOnly(canvas)) return;
		if (canvas.selectedItems.size === 0) {
			toast.warning(t("g.nothingToDelete"), {
				description: t("g.selectItemsToDelete"),
				duration: 3e3
			});
			return;
		}
		canvas.deleteSelected();
		canvas.setDirty(true, true);
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	const renameSelection = async () => {
		const selectedItems = Array.from(canvasStore.selectedItems);
		if (selectedItems.length === 1) {
			const item = selectedItems[0];
			if (item instanceof LGraphNode) {
				titleEditorStore.titleEditorTarget = item;
				return;
			}
			const currentTitle = "title" in item ? item.title : "";
			const newTitle = await dialogService.prompt({
				title: t("g.rename"),
				message: t("g.enterNewName"),
				defaultValue: currentTitle
			});
			if (newTitle && newTitle !== currentTitle) {
				if ("title" in item) {
					const titledItem = item;
					titledItem.title = newTitle;
					useApp().canvas.setDirty(true, true);
					workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
				}
			}
			return;
		}
		if (selectedItems.length > 1) {
			const baseTitle = await dialogService.prompt({
				title: t("g.batchRename"),
				message: t("g.enterBaseName"),
				defaultValue: "Item"
			});
			if (baseTitle) {
				selectedItems.forEach((item, index) => {
					if ("title" in item) {
						const titledItem = item;
						titledItem.title = `${baseTitle} ${index + 1}`;
					}
				});
				useApp().canvas.setDirty(true, true);
				workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
			}
			return;
		}
		toast.warning(t("g.nothingToRename"), {
			description: t("g.selectItemsToRename"),
			duration: 3e3
		});
	};
	return {
		copySelection,
		pasteSelection,
		duplicateSelection,
		deleteSelection,
		renameSelection
	};
}
// src/composables/graph/useSelectionMenuOptions.ts
function useSelectionMenuOptions() {
	const { t } = useI18n();
	const { copySelection, duplicateSelection, deleteSelection, renameSelection } = useSelectionOperations();
	const { alignOptions, distributeOptions, applyAlign, applyDistribute, canDistribute } = useNodeArrangement();
	const { convertToSubgraph, unpackSubgraph, addSubgraphToLibrary } = useSubgraphOperations();
	const { frameNodes } = useFrameNodes();
	const { canTidy, tidyUp } = useSelectionGrid();
	const getBasicSelectionOptions = () => [
		{
			id: "rename",
			label: t("contextMenu.Rename"),
			action: renameSelection
		},
		{
			id: "copy",
			label: t("contextMenu.Copy"),
			shortcut: "Ctrl+C",
			action: copySelection
		},
		{
			id: "duplicate",
			label: t("contextMenu.Duplicate"),
			shortcut: "Ctrl+D",
			action: duplicateSelection
		}
	];
	const getSubgraphOptions = ({ hasSubgraphs, hasMultipleSelection }) => {
		const convertOption = {
			id: "convertSubgraph",
			label: t("contextMenu.Convert to Subgraph"),
			icon: "icon-[lucide--shrink]",
			action: convertToSubgraph,
			badge: BadgeVariant.NEW
		};
		const options = [];
		options.push(convertOption);
		if (hasSubgraphs) {
			if (!hasMultipleSelection) options.push({
				id: "addSubgraphToLibrary",
				label: t("contextMenu.Add Subgraph to Library"),
				icon: "icon-[lucide--folder-plus]",
				action: addSubgraphToLibrary
			});
			options.push({
				id: "unpackSubgraph",
				label: t("contextMenu.Unpack Subgraph"),
				icon: "icon-[lucide--expand]",
				action: unpackSubgraph
			});
		}
		return options;
	};
	const getMultipleNodesOptions = () => [{
		id: "frameNodes",
		label: t("g.frameNodes"),
		icon: "icon-[lucide--frame]",
		action: frameNodes
	}];
	const getAlignmentOptions = (alignTo) => [
		{
			id: "align",
			label: t("contextMenu.Align Selected To"),
			icon: "icon-[lucide--align-start-horizontal]",
			hasSubmenu: true,
			submenu: alignOptions.map((align) => ({
				label: align.localizedName,
				icon: align.icon,
				action: () => applyAlign(align, alignTo)
			})),
			action: () => {}
		},
		{
			id: "distribute",
			label: t("contextMenu.Distribute Nodes"),
			icon: "icon-[lucide--align-center-horizontal]",
			disabled: !canDistribute.value,
			hasSubmenu: true,
			submenu: distributeOptions.map((distribute) => ({
				label: distribute.localizedName,
				icon: distribute.icon,
				action: () => applyDistribute(distribute)
			})),
			action: () => {}
		},
		{
			id: "tidyUp",
			label: t("g.tidyUp"),
			icon: "icon-[lucide--layout-dashboard]",
			disabled: !canTidy.value,
			action: () => tidyUp()
		}
	];
	const getDeleteOption = (disabled) => ({
		id: "delete",
		label: t("contextMenu.Delete"),
		icon: "icon-[lucide--trash-2]",
		shortcut: "Delete",
		disabled,
		action: deleteSelection
	});
	return {
		getBasicSelectionOptions,
		getSubgraphOptions,
		getMultipleNodesOptions,
		getDeleteOption,
		getAlignmentOptions
	};
}
// src/composables/graph/useMoreOptionsMenu.ts
var nodeOptionsInstance = null;
var invocationContext = ref();
/**
* Toggle the node options popover
* @param event - The trigger event
*/
function toggleNodeOptions(event) {
	invocationContext.value = void 0;
	if (nodeOptionsInstance?.toggle) nodeOptionsInstance.toggle(event);
}
/**
* Show the node options popover (always shows, doesn't toggle)
* Use this for contextmenu events where we always want to show at the new position
* @param event - The trigger event (must be MouseEvent for position)
*/
function showNodeOptions(event, context) {
	invocationContext.value = context;
	if (nodeOptionsInstance?.show) nodeOptionsInstance.show(event);
}
/**
* Check if the node options menu is currently open
*/
function isNodeOptionsOpen() {
	return nodeOptionsInstance?.isOpen.value ?? false;
}
/**
* Register the NodeOptions component instance
* @param instance - The NodeOptions component instance
*/
function registerNodeOptionsInstance(instance) {
	nodeOptionsInstance = instance;
}
function useMoreOptionsMenu() {
	const { t } = useI18n();
	const { selectedItems, selectedNodes, canOpenNodeInfo, openNodeInfo, hasSubgraphs: hasSubgraphsComputed, hasImageNode, hasOutputNodesSelected, hasMultipleSelection, isSingleNode, computeSelectionFlags } = useSelectionState();
	const canvasStore = useCanvasStore();
	const nodeOutputStore = useNodeOutputStore();
	const { getImageMenuOptions, getPreviewResolutionOption } = useImageMenuOptions();
	const { hasMultipleOutputs } = useNodeOutputsExport();
	const { getNodeInfoOption, getNodeVisualOptions, getPinOption, getBypassOption, getRunBranchOption } = useNodeMenuOptions();
	const { getFitGroupToNodesOption, getGroupColorOptions, getGroupModeOptions } = useGroupMenuOptions();
	const { getBasicSelectionOptions, getMultipleNodesOptions, getSubgraphOptions, getAlignmentOptions, getDeleteOption } = useSelectionMenuOptions();
	const hasSubgraphs = hasSubgraphsComputed;
	const hasMultipleNodes = hasMultipleSelection;
	const optionsVersion = ref(0);
	const bump = () => {
		optionsVersion.value++;
	};
	function slotLinksToHide(context) {
		const slot = context?.slot;
		const graph = canvasStore.currentGraph;
		if (!slot || graph?.id !== slot.graphId) return;
		const node = graph.getNodeById(context.nodeId);
		if (!node) return;
		const scope = graphScopeOf(graph);
		const toHide = getSlotLinksToHide(scope, slot.direction, slotLinkIds(graph, node.id, slot.direction, slot.index));
		return toHide && {
			...toHide,
			scope
		};
	}
	function getHideSlotLinksOption(context) {
		const toHide = slotLinksToHide(context);
		if (!toHide) return;
		return {
			id: "hideSlotLinks",
			label: toHide.label,
			action: () => {
				const current = slotLinksToHide(context);
				const canvas = canvasStore.canvas;
				if (current && canvas) hideLinks(canvas, current.scope, current.linkIds);
			}
		};
	}
	const menuOptions = computed(() => {
		optionsVersion.value;
		const states = computeSelectionFlags();
		const selectedGroups = selectedItems.value.filter(isLGraphGroup);
		const groupContext = selectedGroups.length === 1 && selectedNodes.value.length === 0 ? selectedGroups[0] : null;
		const hasSubgraphsSelected = hasSubgraphs.value;
		const node = (invocationContext.value === void 0 ? void 0 : canvasStore.currentGraph?.getNodeById(invocationContext.value.nodeId)) ?? selectedNodes.value.at(0);
		const hideLinkedInputActions = node ? shouldHideLinkedCoreMediaInputActions(node) : false;
		const hideLinkedInputPreview = node ? shouldHideLinkedCoreMediaInputPreview(node, nodeOutputStore.getNodeOutputs(node)) : false;
		const options = [];
		options.push(...getBasicSelectionOptions());
		if (hasOutputNodesSelected.value) {
			const runBranch = getRunBranchOption();
			options.push(runBranch);
		}
		if (!groupContext) {
			const pin = getPinOption(states, bump);
			const bypass = getBypassOption(bump);
			options.push(pin);
			options.push(bypass);
		}
		if (groupContext) {
			const groupModes = getGroupModeOptions(groupContext, bump);
			options.push(...groupModes);
		}
		options.push(...getSubgraphOptions({
			hasSubgraphs: hasSubgraphsSelected,
			hasMultipleSelection: hasMultipleNodes.value
		}));
		if (hasMultipleNodes.value) {
			options.push(...getMultipleNodesOptions());
			options.push(...getAlignmentOptions(node));
		}
		if (groupContext) options.push(getFitGroupToNodesOption(groupContext));
		else options.push(...getNodeVisualOptions(states, bump));
		if (canOpenNodeInfo.value) options.push(getNodeInfoOption(openNodeInfo));
		if (groupContext) options.push(getGroupColorOptions(groupContext, bump));
		if (node?.hasAdvancedWidgets()) options.push({
			id: "advanced",
			label: node.showAdvanced ? t("contextMenu.Hide Advanced") : t("contextMenu.Show Advanced"),
			action: () => {
				node.graph?.beforeChange();
				for (const selected of selectedNodes.value) selected.toggleAdvanced();
				node.graph?.afterChange();
				bump();
			}
		});
		if (node instanceof SubgraphNode) options.push({
			id: "editSubgraphWidgets",
			label: t("contextMenu.Edit Subgraph Widgets"),
			action: () => usePropertiesPanelStore().openPanel("subgraph")
		});
		if (node && !hideLinkedInputActions && !clipspace.returnNode && clipspace.current !== null) options.push({
			id: "pasteClipspace",
			label: t("contextMenu.Paste (Clipspace)"),
			action: () => pasteFromClipspace(node)
		});
		if (hasImageNode.value && selectedNodes.value.length > 0 || isSingleNode.value && hasMultipleOutputs(selectedNodes.value[0])) options.push(...getImageMenuOptions(selectedNodes.value[0], {
			input: !hideLinkedInputActions,
			preview: !hideLinkedInputPreview
		}));
		const previewResolutionOption = isSingleNode.value && !hideLinkedInputPreview ? getPreviewResolutionOption(selectedNodes.value[0]) : void 0;
		if (previewResolutionOption) options.push(previewResolutionOption);
		const widgetName = invocationContext.value?.widgetName;
		const widget = node?.widgets?.find((w) => w.name === widgetName);
		if (node && widget) {
			const widgetOptions = getExtraOptionsForWidget(node, widget).map((item) => {
				const callback = item.callback;
				return {
					id: callback ? getNodeMenuCallbackId(callback) ?? void 0 : void 0,
					label: item.content,
					disabled: item.disabled,
					action: callback ? () => Reflect.apply(callback, void 0, []) : void 0
				};
			});
			options.push(...widgetOptions);
		}
		const hideSlotLinks = getHideSlotLinksOption(invocationContext.value);
		if (hideSlotLinks) options.push(hideSlotLinks);
		options.push(getDeleteOption(selectedNodes.value.some((node) => node.removable === false || node.block_delete)));
		return buildStructuredMenu(options, t("contextMenu.Extensions"));
	});
	return {
		menuOptions,
		invocationContext,
		menuOptionsWithSubmenu: computed(() => menuOptions.value.filter((option) => option.hasSubmenu && option.submenu)),
		bump,
		hasSubgraphs,
		registerNodeOptionsInstance
	};
}
// src/renderer/extensions/textEditor/components/TextEditorDialogContent.vue
var TextEditorDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "TextEditorDialogContent",
	props: {
		readText: { type: Function },
		label: {},
		readOnly: { type: Function },
		onEdit: { type: Function },
		attributes: {
			type: Function,
			default: () => ({})
		}
	},
	setup(__props) {
		const textareaRef = useTemplateRef("textareaRef");
		const isComposing = ref(false);
		function textareaElement() {
			const element = textareaRef.value?.$el;
			return element instanceof HTMLTextAreaElement ? element : void 0;
		}
		watch(() => __props.readText(), async (text) => {
			const element = textareaElement();
			if (!element || isComposing.value || text === element.value) return;
			const view = {
				start: element.selectionStart,
				end: element.selectionEnd,
				direction: element.selectionDirection ?? void 0,
				scrollTop: element.scrollTop,
				selectedThrough: element.value.slice(0, element.selectionEnd)
			};
			await nextTick();
			const start = Math.min(view.start, text.length);
			const isSelectionIntact = text.startsWith(view.selectedThrough);
			element.setSelectionRange(start, isSelectionIntact ? view.end : start, view.direction);
			element.scrollTop = view.scrollTop;
		});
		onMounted(() => {
			const element = textareaElement();
			if (!element) return;
			element.setSelectionRange(0, 0);
			element.focus();
		});
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Textarea_default), mergeProps({
				ref_key: "textareaRef",
				ref: textareaRef
			}, __props.attributes(), {
				"model-value": __props.readText(),
				"aria-label": __props.label,
				readonly: __props.readOnly(),
				class: "h-150 min-h-40 flex-auto resize-none rounded-t-none rounded-b-2xl border-t border-solid border-border/50 bg-transparent px-[max(--spacing(4),calc((100%-34em)/2))] py-10 font-inter text-[15px] leading-6 focus-visible:ring-0",
				"data-testid": "text-editor-dialog-textarea",
				onCompositionstart: _cache[0] || (_cache[0] = ($event) => isComposing.value = true),
				onCompositionend: _cache[1] || (_cache[1] = ($event) => isComposing.value = false),
				"onUpdate:modelValue": _cache[2] || (_cache[2] = (value) => __props.onEdit(String(value)))
			}), null, 16, [
				"model-value",
				"aria-label",
				"readonly"
			]);
		};
	}
});
// src/renderer/extensions/textEditor/components/TextEditorDialogHeader.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex h-14 min-w-0 items-center pl-5 text-sm font-medium text-foreground/80" };
var _hoisted_2 = { class: "truncate" };
// src/renderer/extensions/textEditor/components/TextEditorDialogHeader.vue
var TextEditorDialogHeader_default = /* @__PURE__ */ defineComponent({
	__name: "TextEditorDialogHeader",
	props: { title: {} },
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("span", _hoisted_2, toDisplayString(__props.title), 1)]);
		};
	}
});
// src/renderer/extensions/textEditor/textEditorDialog.ts
function experimentArmOf(trigger) {
	return trigger === "focus_view" ? "panel" : "control";
}
function showTextEditor({ readText, widgetLabel, nodeTitle, readOnly, trigger = "expand_button", maximized = false, isInExperiment = true, onEdit, textareaAttributes }) {
	const dialogStore = useDialogStore();
	dialogStore.closeDialog({ key: TEXT_EDITOR_DIALOG_KEY });
	let isOpen = true;
	let inputCount = 0;
	let hasReportedEnd = false;
	const openedAt = performance.now();
	const openedMetadata = {
		surface: "dialog",
		trigger,
		...isInExperiment && usePromptEditorExperimentStore().experimentPropertiesFor(experimentArmOf(trigger))
	};
	useTelemetry()?.trackPromptEditorOpened(openedMetadata);
	function reportEnd(endReason) {
		if (hasReportedEnd) return;
		hasReportedEnd = true;
		useTelemetry()?.trackPromptEditorClosed({
			...openedMetadata,
			end_reason: endReason,
			duration_ms: Math.round(performance.now() - openedAt),
			input_count: inputCount,
			node_switch_count: 0
		});
	}
	const stopPageHideReport = useEventListener(window, "pagehide", () => reportEnd("pagehide"));
	dialogStore.showDialog({
		key: TEXT_EDITOR_DIALOG_KEY,
		headerComponent: TextEditorDialogHeader_default,
		headerProps: { title: nodeTitle ? t("textEditor.title", {
			widget: widgetLabel,
			node: nodeTitle
		}) : widgetLabel },
		component: TextEditorDialogContent_default,
		props: {
			readText,
			label: widgetLabel,
			readOnly,
			attributes: textareaAttributes,
			onEdit: (value) => {
				inputCount++;
				onEdit(value);
				useWorkflowStore().activeWorkflow?.changeTracker.markModified();
			}
		},
		dialogComponentProps: {
			size: "lg",
			flush: true,
			maximizable: true,
			maximized,
			onRemoved: () => {
				isOpen = false;
				stopPageHideReport();
				reportEnd("close");
				if (inputCount > 0) {
					const changeTracker = useWorkflowStore().activeWorkflow?.changeTracker;
					changeTracker?.captureCanvasState();
					changeTracker?.updateModified();
				}
			}
		}
	});
	return () => {
		if (isOpen) dialogStore.closeDialog({ key: TEXT_EDITOR_DIALOG_KEY });
	};
}
// src/renderer/extensions/vueNodes/widgets/textareaFloor.ts
var TEXTAREA = {
	headerHeight: 24,
	visibleLines: 2,
	lineHeight: 1.5,
	paddingBottom: 8
};
/** Least height the Vue textarea widget renders: its header and two lines at the textarea font size. */
function textareaMinHeight() {
	const fontSize = useSettingStore().get("Comfy.TextareaWidget.FontSize");
	return TEXTAREA.headerHeight + TEXTAREA.visibleLines * TEXTAREA.lineHeight * fontSize + TEXTAREA.paddingBottom;
}
/** Raises a growable textarea row's minimum to {@link textareaMinHeight}. */
function withTextareaFloor(sizing) {
	if (sizing?.kind !== "growable") return sizing;
	return {
		...sizing,
		minHeight: Math.max(sizing.minHeight, textareaMinHeight())
	};
}
export { useAssetExportStore as S, useNodeCustomization as _, registerNodeOptionsInstance as a, useNodeOutputsExport as b, useMoreOptionsMenu as c, useSelectionState as d, computeGapBars as f, tidiedGapOf as g, minimumBarGap as h, isNodeOptionsOpen as i, useFrameNodes as l, detectSelectionGrid as m, withTextareaFloor as n, showNodeOptions as o, computeGapLayout as p, showTextEditor as r, toggleNodeOptions as s, textareaMinHeight as t, useSelectionGrid as u, shouldHideLinkedCoreLoadAudioPlayer as v, useAssetZipExport as x, shouldHideLinkedCoreMediaInputPreview as y };
