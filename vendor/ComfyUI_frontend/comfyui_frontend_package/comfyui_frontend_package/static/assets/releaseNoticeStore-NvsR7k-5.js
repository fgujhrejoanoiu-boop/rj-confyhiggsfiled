import "./rolldown-runtime-BRpiWFbD.js";
import { n as useWorkflowService } from "./workflowService-D_zplbSg.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as enqueuePrompt } from "./dialogService-BYfPDCyq.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, L as createCommentVNode, O as Fragment, R as createElementBlock, U as createVNode, Zt as toDisplayString, d as defineStore, ft as renderList, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { n as createToastId } from "./toastStore-CzWiSO09.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
// src/platform/workflow/management/leavePrompt.ts
var skipNextPrompt = false;
/** Lets the next unload skip the leave prompt; the result takes that back. */
function skipLeavePromptOnce() {
	skipNextPrompt = true;
	return () => {
		skipNextPrompt = false;
	};
}
/** True once after `skipLeavePromptOnce`, for the unload it allowed. */
function takeLeavePromptSkip() {
	const skip = skipNextPrompt;
	skipNextPrompt = false;
	return skip;
}
// src/platform/workspace/components/dialogs/UnsavedWorkDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 wrap-break-word" };
var _hoisted_2 = { class: "m-0 max-h-48 list-disc overflow-y-auto ps-5 break-all" };
var _hoisted_3 = {
	key: 0,
	role: "status",
	class: "m-0 flex gap-1 text-muted-foreground"
};
// src/platform/workspace/components/dialogs/UnsavedWorkDialogContent.vue
var UnsavedWorkDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "UnsavedWorkDialogContent",
	props: {
		title: {},
		message: {},
		itemList: {},
		hint: {},
		denyLabel: {},
		confirmLabel: {},
		onResult: { type: Function }
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				"body-class": "flex flex-col gap-2 text-sm text-foreground",
				onClose: _cache[2] || (_cache[2] = ($event) => __props.onResult(null))
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(__props.title), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					onClick: _cache[0] || (_cache[0] = ($event) => __props.onResult(false))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.denyLabel), 1)]),
					_: 1
				}), createVNode(unref(Button_default), {
					variant: "inverted",
					size: "lg",
					autofocus: "",
					onClick: _cache[1] || (_cache[1] = ($event) => __props.onResult(true))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.confirmLabel), 1)]),
					_: 1
				})]),
				default: withCtx(() => [
					createBaseVNode("p", _hoisted_1, toDisplayString(__props.message), 1),
					createBaseVNode("ul", _hoisted_2, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.itemList, (item) => {
						return openBlock(), createElementBlock("li", { key: item }, toDisplayString(item), 1);
					}), 128))]),
					__props.hint ? (openBlock(), createElementBlock("p", _hoisted_3, [_cache[3] || (_cache[3] = createBaseVNode("i", {
						class: "mt-0.5 icon-[lucide--info]",
						"aria-hidden": "true"
					}, null, -1)), createTextVNode(" " + toDisplayString(__props.hint), 1)])) : createCommentVNode("", true)
				]),
				_: 1
			});
		};
	}
});
// src/platform/workspace/showUnsavedWorkDialog.ts
var DIALOG_KEY = "unsaved-work-before-switch";
function showUnsavedWorkDialog(options) {
	return enqueuePrompt(DIALOG_KEY, (resolve) => {
		const dialogStore = useDialogStore();
		dialogStore.showDialog({
			key: DIALOG_KEY,
			component: UnsavedWorkDialogContent_default,
			props: {
				...options,
				onResult: (result) => {
					resolve(result);
					dialogStore.closeDialog({ key: DIALOG_KEY });
				}
			},
			dialogComponentProps: {
				headless: true,
				onRemoved: () => resolve(null)
			}
		});
	});
}
// src/platform/workspace/confirmUnsavedWorkBeforeSwitch.ts
/** Open workflows with changes a switch reload would leave unsaved. */
function unsavedWorkflows() {
	return useWorkflowStore().modifiedWorkflows.filter((workflow) => workflow.isLoaded);
}
var PROMPT_KEYS = {
	switch: {
		title: "deploymentSwitcher.unsaved.title",
		message: "deploymentSwitcher.unsaved.message",
		deny: "deploymentSwitcher.unsaved.switchWithoutSaving",
		confirm: "deploymentSwitcher.unsaved.saveAndSwitch"
	},
	reload: {
		title: "deploymentSwitcher.unsaved.reloadTitle",
		message: "deploymentSwitcher.unsaved.reloadMessage",
		deny: "deploymentSwitcher.unsaved.reloadWithoutSaving",
		confirm: "deploymentSwitcher.unsaved.saveAndReload"
	}
};
var askInFlight = null;
/** Asks to save unsaved workflows before a switch or reload; false to stay put. */
function confirmUnsavedWorkBeforeSwitch(deployment, prompt = {}) {
	if (askInFlight) return Promise.resolve(false);
	askInFlight = askThenSave(deployment, prompt).finally(() => {
		askInFlight = null;
	});
	return askInFlight;
}
async function askThenSave(deployment, { reload = false }) {
	const workflows = unsavedWorkflows();
	if (workflows.length === 0) return true;
	const keys = PROMPT_KEYS[reload ? "reload" : "switch"];
	const confirmed = await showUnsavedWorkDialog({
		title: t(keys.title),
		message: t(keys.message, { deployment }, { escapeParameter: false }),
		itemList: workflows.map((workflow) => workflow.path),
		hint: useSettingStore().get("Comfy.Workflow.Persist") ? t("deploymentSwitcher.unsaved.tabsReturn") : void 0,
		denyLabel: t(keys.deny),
		confirmLabel: t(keys.confirm)
	});
	if (confirmed === null) return false;
	if (!confirmed) return true;
	const workflowService = useWorkflowService();
	const save = useErrorHandling().wrapWithErrorHandlingAsync((workflow) => workflowService.saveWorkflow(workflow));
	for (const workflow of workflows) if (await save(workflow) !== true) return false;
	return true;
}
function switchReloadNote() {
	return useSettingStore().get("Comfy.Workflow.Persist") ? t("deploymentSwitcher.switchingNote") : t("deploymentSwitcher.switchingNoteWithoutDrafts");
}
// src/platform/workspace/stores/releaseNoticeStore.ts
var releaseNoticeId = createToastId();
var useReleaseNoticeStore = defineStore("releaseNotice", () => {
	const claims = /* @__PURE__ */ new Map();
	function claim(releaseId, owner) {
		if (claims.has(releaseId)) return owner !== void 0 && claims.get(releaseId) === owner;
		claims.set(releaseId, owner);
		return true;
	}
	let shownBy;
	function markShown(owner) {
		shownBy = owner;
	}
	function isShownBy(owner) {
		return shownBy === owner;
	}
	return {
		claim,
		markShown,
		isShownBy
	};
});
export { unsavedWorkflows as a, switchReloadNote as i, useReleaseNoticeStore as n, skipLeavePromptOnce as o, confirmUnsavedWorkBeforeSwitch as r, takeLeavePromptSkip as s, releaseNoticeId as t };
