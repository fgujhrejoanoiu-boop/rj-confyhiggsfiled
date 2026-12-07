import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Vt as toRaw, Xt as normalizeStyle, Zt as toDisplayString, ft as renderList, it as onBeforeUnmount, m as storeToRefs, st as onMounted, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { i as bindLocalOpenOnCloudGrant, t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { d as skipsCloudCheckQuestion, n as useLocalModelUploadStore, r as useCloudWorkflowCheckStore, t as modelKey, u as saveAskBeforeCloudCheck } from "./localModelUploadStore-DVUmxBrk.js";
import { t as DeploySetupCard_default } from "./DeploySetupCard-DWtIdZ9J.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Checkbox_default } from "./Checkbox-Ueuu5oNo.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { o as isWorkspaceId } from "./platformLink-CmNnauj3.js";
import { t as downloadBlob } from "./downloadUtil-BdXvGyyC.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as handsPopupsToSystemBrowser } from "./desktopBrowser-CPms7R3W.js";
import { f as localHandoffWorkflow, l as cloudEditorUrl, m as zLocalHandoffReady, p as trustedCloudHandoffOrigin } from "./desktopWorkflowHandoff-CTLEEQb8.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { n as stageDesktopWorkflowHandoff } from "./desktopWorkflowRelay-BGk4VkUk.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as validateComfyWorkflow } from "./workflowSchema-B6huQDkk.js";
import { n as DEPLOY_VIDEO_POSTER_SRC, r as DEPLOY_VIDEO_SOURCES } from "./constants-KJLdy0M4.js";
import { u as formatSize } from "./formatUtil-CVVfOH6u.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { n as DeploymentDialogFrame_default } from "./DeploymentDocsLink-BmD3kEmN.js";
// src/platform/openOnCloud/serializeRootGraph.ts
function serializeRootGraph() {
	try {
		return useApp().rootGraph.serialize();
	} catch (error) {
		reportError(error, {
			errorType: "failure_serializing_open_on_cloud_graph",
			surface: "graph"
		});
		return null;
	}
}
// src/platform/openOnCloud/openWorkflowOnCloud.ts
var NONCE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
var TAB_CLOSED_POLL_MS = 1e3;
var HANDOFF_DEADLINE_MS = 6e5;
var NOTICE_MS = 8e3;
var browserTabs = {
	open(url) {
		const tab = window.open(url, "_blank");
		if (!tab) return void 0;
		return {
			get closed() {
				return tab.closed;
			},
			isSourceOf: (event) => event.source === tab,
			postMessage: (message, targetOrigin) => tab.postMessage(message, targetOrigin)
		};
	},
	openDisowned(url) {
		window.open(url, "_blank", "noopener,noreferrer");
	}
};
function handoffNonce() {
	const bytes = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(24));
	return Array.from(bytes, (byte) => NONCE_ALPHABET[byte % 64]).join("");
}
async function prepareWorkflow() {
	const graph = serializeRootGraph();
	return graph ? validateComfyWorkflow(graph) : null;
}
function showPrepareFailed() {
	useToast().error(t("openOnCloud.prepareFailed"), {
		description: t("openOnCloud.prepareFailedDetail"),
		duration: NOTICE_MS
	});
}
function downloadWorkflow(filename, workflow) {
	downloadBlob(`${filename}.json`, new Blob([JSON.stringify(workflow, null, 2)], { type: "application/json" }));
}
function armHandoff(tab, nonce, origin, filename, prepared, revalidate) {
	function onMessage(event) {
		if (!tab.isSourceOf(event) || event.origin !== origin) return;
		const ready = zLocalHandoffReady.safeParse(event.data);
		if (!ready.success || ready.data.nonce !== nonce) return;
		stop();
		prepared.then(async (workflow) => {
			if (workflow && await revalidate() && !tab.closed) tab.postMessage(localHandoffWorkflow(nonce, filename, workflow), origin);
		});
	}
	function stop() {
		window.removeEventListener("message", onMessage);
		clearInterval(closedPoll);
		clearTimeout(deadline);
	}
	const closedPoll = setInterval(() => {
		if (tab.closed) stop();
	}, TAB_CLOSED_POLL_MS);
	const deadline = setTimeout(stop, HANDOFF_DEADLINE_MS);
	window.addEventListener("message", onMessage);
	prepared.then((workflow) => {
		if (!workflow) stop();
	});
}
async function openFromDesktop(tabs, filename, isAuthorized, revalidate, workspaceId) {
	const workflow = await prepareWorkflow();
	if (!isAuthorized()) return;
	if (!workflow) return showPrepareFailed();
	let checked;
	const authorize = () => checked ??= revalidate();
	const relay = await stageDesktopWorkflowHandoff(filename, workflow, authorize, workspaceId).catch(() => void 0);
	if (!await authorize() || !isAuthorized()) return;
	if (relay) return tabs.openDisowned(relay);
	tabs.openDisowned(cloudEditorUrl(void 0, workspaceId));
	downloadWorkflow(filename, workflow);
	useToast().info(t("openOnCloud.downloaded"), {
		description: t("openOnCloud.downloadedDetail"),
		duration: NOTICE_MS
	});
}
async function openWorkflowOnCloud(tabs = browserTabs, workspaceId) {
	if (workspaceId !== void 0 && !isWorkspaceId(workspaceId)) return showPrepareFailed();
	const { flags } = useFeatureFlags();
	const origin = trustedCloudHandoffOrigin();
	if (!origin) return;
	const grant = bindLocalOpenOnCloudGrant();
	const isAuthorized = () => flags.openOnCloudEnabled && grant.isCurrent() && trustedCloudHandoffOrigin() === origin;
	const revalidate = async () => {
		if (!isAuthorized()) return false;
		const verified = await grant.revalidate();
		if (!verified && grant.isCurrent()) useToast().error(t("openOnCloud.verifyAccessFailed"), {
			description: t("openOnCloud.verifyAccessFailedDetail"),
			duration: NOTICE_MS
		});
		return verified && isAuthorized();
	};
	if (!isAuthorized()) return;
	const filename = useWorkflowStore().activeWorkflow?.filename ?? "workflow";
	if (handsPopupsToSystemBrowser()) return openFromDesktop(tabs, filename, isAuthorized, revalidate, workspaceId);
	const nonce = handoffNonce();
	const tab = tabs.open(cloudEditorUrl(nonce, workspaceId));
	if (!tab) {
		useToast().error(t("openOnCloud.popupBlocked"), { duration: NOTICE_MS });
		return;
	}
	const prepared = prepareWorkflow();
	armHandoff(tab, nonce, origin, filename, prepared, revalidate);
	if (!await prepared) showPrepareFailed();
}
// src/platform/openOnCloud/components/RunOnCloudCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = {
	key: 0,
	class: "flex cursor-pointer items-center gap-2 text-sm text-muted-foreground @xl:mr-4"
};
var _hoisted_2$2 = {
	key: 0,
	class: "icon-[lucide--external-link]",
	"aria-hidden": "true"
};
// src/platform/openOnCloud/components/RunOnCloudCard.vue
var RunOnCloudCard_default = /* @__PURE__ */ defineComponent({
	__name: "RunOnCloudCard",
	props: {
		asksToSignIn: { type: Boolean },
		workspaceId: {},
		uncheckedInputs: { default: () => [] },
		needsConsent: {
			type: Boolean,
			default: false
		},
		checking: {
			type: Boolean,
			default: false
		}
	},
	emits: [
		"check",
		"done",
		"dismiss"
	],
	setup(__props, { emit: __emit }) {
		const { t } = useI18n();
		const dontAskAgain = ref(false);
		const points = [
			t("openOnCloud.deploySetupDialog.pointNodes"),
			t("openOnCloud.deploySetupDialog.pointGpu"),
			t("openOnCloud.runDialog.pointApi")
		];
		const body = computed(() => {
			if (__props.needsConsent) return t("openOnCloud.runDialog.body");
			return __props.uncheckedInputs.length ? t("openOnCloud.runDialog.readyWithUncheckedInputs", { inputs: __props.uncheckedInputs.map(({ nodeType, input }) => t("openOnCloud.runDialog.uncheckedInput", {
				nodeType,
				input
			})).join(", ") }) : t("openOnCloud.runDialog.ready");
		});
		const primaryLabel = computed(() => {
			if (__props.checking) return t("openOnCloud.cloudButton.checking");
			return __props.needsConsent ? t("openOnCloud.runDialog.checkCompatibility") : t("openOnCloud.runDialog.openOnCloud");
		});
		const emit = __emit;
		function openOnCloud() {
			useTelemetry()?.trackUiButtonClicked({
				button_id: "run_on_cloud_open_on_cloud_clicked",
				element_group: "run_on_cloud"
			});
			openWorkflowOnCloud(void 0, __props.asksToSignIn ? void 0 : __props.workspaceId);
			emit("done");
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(DeploySetupCard_default, {
				"data-testid": "run-on-cloud-card",
				"video-sources": unref(DEPLOY_VIDEO_SOURCES),
				"poster-src": unref(DEPLOY_VIDEO_POSTER_SRC),
				body: body.value,
				points,
				note: __props.needsConsent ? unref(t)("openOnCloud.runDialog.sends") : void 0,
				onDismiss: _cache[2] || (_cache[2] = ($event) => emit("dismiss"))
			}, {
				actions: withCtx(() => [__props.needsConsent && !__props.checking ? (openBlock(), createElementBlock("label", _hoisted_1$2, [createVNode(unref(Checkbox_default), {
					modelValue: dontAskAgain.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => dontAskAgain.value = $event),
					"data-testid": "run-on-cloud-dont-ask-again"
				}, null, 8, ["modelValue"]), createTextVNode(" " + toDisplayString(unref(t)("openOnCloud.runDialog.dontAskAgain")), 1)])) : createCommentVNode("", true), createVNode(unref(Button_default), {
					variant: "inverted",
					size: "lg",
					class: "w-full @xl:w-auto",
					"data-testid": "run-on-cloud-primary",
					disabled: __props.checking,
					onClick: _cache[1] || (_cache[1] = ($event) => __props.needsConsent ? emit("check", dontAskAgain.value) : openOnCloud())
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(primaryLabel.value) + " ", 1), !__props.needsConsent ? (openBlock(), createElementBlock("i", _hoisted_2$2)) : createCommentVNode("", true)]),
					_: 1
				}, 8, ["disabled"])]),
				_: 1
			}, 8, [
				"video-sources",
				"poster-src",
				"body",
				"note"
			]);
		};
	}
});
// src/platform/openOnCloud/components/MissingModelRow.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex flex-col gap-1 rounded-lg bg-secondary px-2.5 py-2 text-xs" };
var _hoisted_2$1 = { class: "flex items-center gap-2" };
var _hoisted_3$1 = { class: "min-w-0 flex-1 break-all text-foreground" };
var _hoisted_4$1 = { class: "shrink-0 text-muted-foreground" };
var _hoisted_5$1 = {
	key: 0,
	class: "shrink-0 text-muted-foreground"
};
var _hoisted_6$1 = ["aria-label"];
var _hoisted_7$1 = {
	key: 2,
	class: "shrink-0 cursor-pointer rounded-md px-2 py-1 text-foreground hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-default has-disabled:opacity-50"
};
var _hoisted_8$1 = ["aria-label"];
var _hoisted_9$1 = [
	"disabled",
	"aria-label",
	"data-testid"
];
// src/platform/openOnCloud/components/MissingModelRow.vue
var MissingModelRow_default = /* @__PURE__ */ defineComponent({
	__name: "MissingModelRow",
	props: {
		model: {},
		pick: {},
		size: {},
		choosable: { type: Boolean },
		blocked: {},
		locked: { type: Boolean }
	},
	emits: ["choose"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const BLOCKED_COPY = {
			folder: "openOnCloud.missingModels.folderUnsupported",
			subfolder: "openOnCloud.missingModels.subfolderUnsupported",
			fileType: "assetBrowser.fileUpload.notSafetensors",
			size: "openOnCloud.missingModels.sizeUnavailable"
		};
		const note = computed(() => {
			if (__props.pick.status === "stored") return null;
			if (__props.blocked) return {
				tone: "text-muted-foreground",
				text: t(BLOCKED_COPY[__props.blocked])
			};
			if (__props.pick.status === "wrongFile") return {
				tone: "text-destructive",
				text: t("openOnCloud.missingModels.wrongFile", { name: __props.model.name })
			};
			return null;
		});
		function onChoose(event) {
			const input = event.target;
			const file = input.files?.[0];
			input.value = "";
			if (file) emit("choose", file);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("li", _hoisted_1$1, [createBaseVNode("div", _hoisted_2$1, [
				_cache[0] || (_cache[0] = createBaseVNode("i", {
					class: "icon-[lucide--package] text-muted-foreground",
					"aria-hidden": "true"
				}, null, -1)),
				createBaseVNode("span", _hoisted_3$1, toDisplayString(__props.model.name), 1),
				createBaseVNode("span", _hoisted_4$1, toDisplayString(__props.model.folder), 1),
				__props.size !== void 0 ? (openBlock(), createElementBlock("span", _hoisted_5$1, toDisplayString(unref(formatSize)(__props.size)), 1)) : createCommentVNode("", true),
				__props.pick.status === "stored" ? (openBlock(), createElementBlock("i", {
					key: 1,
					class: "icon-[lucide--check] text-foreground",
					"aria-label": _ctx.$t("openOnCloud.missingModels.uploaded")
				}, null, 8, _hoisted_6$1)) : createCommentVNode("", true),
				__props.choosable && !__props.blocked && __props.size !== void 0 && __props.pick.status !== "staged" && __props.pick.status !== "submitted" ? (openBlock(), createElementBlock("label", _hoisted_7$1, [__props.pick.status === "chosen" ? (openBlock(), createElementBlock("i", {
					key: 0,
					class: "icon-[lucide--check] align-middle",
					"aria-label": _ctx.$t("openOnCloud.missingModels.chosen")
				}, null, 8, _hoisted_8$1)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [createTextVNode(toDisplayString(_ctx.$t(__props.pick.status === "stored" ? "openOnCloud.missingModels.chooseAgain" : "openOnCloud.missingModels.chooseFile")), 1)], 64)), createBaseVNode("input", {
					type: "file",
					accept: ".safetensors",
					class: "sr-only",
					disabled: __props.locked,
					"aria-label": _ctx.$t("openOnCloud.missingModels.chooseFileFor", { name: __props.model.name }),
					"data-testid": `choose-model-${__props.model.name}`,
					onChange: onChoose
				}, null, 40, _hoisted_9$1)])) : createCommentVNode("", true)
			]), note.value ? (openBlock(), createElementBlock("p", {
				key: 0,
				class: normalizeClass(unref(cn)("my-0", note.value.tone))
			}, toDisplayString(note.value.text), 3)) : createCommentVNode("", true)]);
		};
	}
});
// src/platform/openOnCloud/components/MissingModelsCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex flex-col gap-4 px-9 pt-9 pb-8" };
var _hoisted_2 = {
	class: "my-0 text-sm/5 text-muted-foreground",
	role: "status"
};
var _hoisted_3 = { class: "my-0 flex list-none flex-col gap-1.5 p-0" };
var _hoisted_4 = {
	key: 0,
	class: "my-0 text-sm text-muted-foreground"
};
var _hoisted_5 = {
	key: 1,
	class: "flex flex-col gap-1.5",
	"data-testid": "missing-models-progress"
};
var _hoisted_6 = ["aria-valuenow"];
var _hoisted_7 = { class: "my-0 text-xs text-muted-foreground" };
var _hoisted_8 = {
	key: 2,
	class: "my-0 text-sm text-destructive",
	role: "alert"
};
var _hoisted_9 = { class: "flex justify-end gap-2.5 pt-3" };
// src/platform/openOnCloud/components/MissingModelsCard.vue
var MissingModelsCard_default = /* @__PURE__ */ defineComponent({
	__name: "MissingModelsCard",
	props: {
		models: {},
		signedIn: { type: Boolean },
		recovering: {
			type: Boolean,
			default: false
		}
	},
	emits: ["dismiss", "signIn"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const SECONDARY_COPY = {
			uploading: "openOnCloud.missingModels.cancelUpload",
			signIn: "g.cancel",
			upload: "g.cancel",
			close: "g.close"
		};
		const PRIMARY_COPY = {
			uploading: "openOnCloud.missingModels.hide",
			signIn: "openOnCloud.missingModels.signInToUpload",
			upload: "openOnCloud.missingModels.upload",
			close: "g.close"
		};
		const FAILURE_COPY = {
			accessDenied: "assetBrowser.fileUpload.accessDenied",
			cancelled: "openOnCloud.missingModels.cancelled",
			featureDisabled: "assetBrowser.fileUpload.featureDisabled",
			privateModelsDisabled: "assetBrowser.fileUpload.privateModelsDisabled",
			planUnavailable: "assetBrowser.fileUpload.planUnavailable",
			sessionExpired: "assetBrowser.fileUpload.sessionExpired",
			unsupportedFile: "assetBrowser.fileUpload.notSafetensors",
			unsupportedType: "openOnCloud.missingModels.folderUnsupported",
			accountChanged: "openOnCloud.missingModels.accountChanged",
			confirmationPending: "openOnCloud.missingModels.confirmationPending",
			storagePending: "openOnCloud.missingModels.storagePending"
		};
		const { t } = useI18n();
		const { flags } = useFeatureFlags();
		const uploads = useLocalModelUploadStore();
		const cloudCheck = useCloudWorkflowCheckStore();
		const { upload: currentUpload, uploadFolders, owner } = storeToRefs(uploads);
		const upload = computed(() => {
			const current = currentUpload.value;
			if (current.phase === "failed" && current.models) {
				const affectedModels = new Set(current.models.map(modelKey));
				if (__props.models.length !== affectedModels.size || !__props.models.every((model) => affectedModels.has(modelKey(model)))) return { phase: "idle" };
			}
			return current;
		});
		watch(() => [
			flags.openOnCloudModelUploadEnabled,
			__props.signedIn,
			__props.models,
			owner.value
		], () => {
			if (!flags.openOnCloudModelUploadEnabled) return;
			uploads.reset(__props.models, { freshVerdict: !__props.recovering });
			if (__props.signedIn) uploads.prepare(__props.models);
		}, { immediate: true });
		watch(() => upload.value.phase === "failed" && upload.value.reason === "accountChanged", (accountChanged) => {
			if (accountChanged && __props.signedIn && flags.openOnCloudModelUploadEnabled) uploads.prepare(__props.models);
		});
		const isPrepared = computed(() => flags.openOnCloudModelUploadEnabled && __props.signedIn && uploadFolders.value !== null);
		const canOfferNewFiles = computed(() => isPrepared.value && __props.models.length > 0 && __props.models.every(uploads.canTake));
		const finishOnly = computed(() => __props.signedIn && uploads.canFinish(__props.models) && !uploads.canSendAll(__props.models));
		const canOffer = computed(() => finishOnly.value || canOfferNewFiles.value);
		const needsConfirmation = computed(() => __props.models.length > 0 && __props.models.every((model) => uploads.pickOf(model).status === "stored"));
		const copy = computed(() => {
			if (finishOnly.value) return {
				title: "openOnCloud.missingModels.confirmationTitle",
				description: "openOnCloud.missingModels.confirmationDescription"
			};
			if (!flags.openOnCloudModelUploadEnabled) return {
				title: "openOnCloud.missingModels.title",
				description: "openOnCloud.missingModels.unavailable"
			};
			if (!__props.signedIn) return {
				title: "openOnCloud.missingModels.title",
				description: "openOnCloud.missingModels.signedOut"
			};
			if (!isPrepared.value) return {
				title: "openOnCloud.missingModels.title",
				description: "openOnCloud.missingModels.preparing"
			};
			if (needsConfirmation.value) return {
				title: "openOnCloud.missingModels.confirmationTitle",
				description: "openOnCloud.missingModels.confirmationDescription"
			};
			if (canOffer.value) return {
				title: "openOnCloud.missingModels.uploadTitle",
				description: "openOnCloud.missingModels.chooseFiles"
			};
			return {
				title: "openOnCloud.missingModels.title",
				description: "openOnCloud.missingModels.unavailable"
			};
		});
		const footer = computed(() => {
			if (upload.value.phase === "uploading") return "uploading";
			if (!flags.openOnCloudModelUploadEnabled) return finishOnly.value ? "upload" : "close";
			if (!__props.signedIn) return "signIn";
			return canOffer.value ? "upload" : "close";
		});
		const canRecheck = computed(() => !__props.recovering && !needsConfirmation.value && isPrepared.value && !uploads.isUploading);
		const canReselectUnconfirmedFiles = computed(() => {
			const current = upload.value;
			return isPrepared.value && current.phase === "failed" && !!current.unconfirmedModels?.length && current.unconfirmedModels.every((model) => uploads.sizeOf(model) !== void 0 && !uploads.blockedBy(model));
		});
		const showSecondary = computed(() => footer.value !== "uploading" || uploads.canCancel);
		const uploadButtonId = computed(() => footer.value === "upload" ? "missing-models-upload" : void 0);
		const uploadDisabled = computed(() => footer.value === "upload" && !uploads.canUpload(__props.models));
		const primaryCopy = computed(() => {
			const current = upload.value;
			if (footer.value === "upload" && (finishOnly.value || needsConfirmation.value)) return "openOnCloud.missingModels.confirmUploads";
			if (footer.value === "upload" && current.phase === "failed" && (current.reason === "storagePending" || current.reason === "accessDenied")) return "g.retry";
			return PRIMARY_COPY[footer.value];
		});
		const progressText = computed(() => {
			const current = upload.value;
			if (current.phase !== "uploading") return "";
			if (needsConfirmation.value) return t("openOnCloud.missingModels.confirming");
			if (!current.canCancel) return t("assetBrowser.fileUpload.saving");
			return t("openOnCloud.missingModels.progress", {
				sent: formatSize(current.sent),
				total: formatSize(current.total)
			});
		});
		const totalSize = computed(() => {
			if (!canOffer.value) return "";
			const bytes = __props.models.reduce((sum, model) => sum + (uploads.sizeOf(model) ?? 0), 0);
			return bytes > 0 ? formatSize(bytes) : "";
		});
		function failureText(reason, message) {
			const key = FAILURE_COPY[reason];
			if (key) return t(key);
			return message ?? t("openOnCloud.missingModels.failed");
		}
		function onSecondary() {
			if (footer.value === "uploading") uploads.cancel();
			else emit("dismiss");
		}
		function onPrimary() {
			if (footer.value === "uploading") emit("dismiss");
			else if (footer.value === "signIn") emit("signIn");
			else if (footer.value === "upload") uploads.start(__props.models, { refreshWorkflow: !__props.recovering });
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(DeploymentDialogFrame_default, {
				"data-testid": "missing-models-card",
				onDismiss: _cache[0] || (_cache[0] = ($event) => emit("dismiss"))
			}, {
				default: withCtx(() => [createBaseVNode("section", _hoisted_1, [
					createVNode(unref(DialogTitle_default), { class: "my-0 pr-8 text-2xl/8 font-bold tracking-tight" }, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t(copy.value.title, __props.models.length)), 1)]),
						_: 1
					}),
					createBaseVNode("p", _hoisted_2, toDisplayString(_ctx.$t(copy.value.description)), 1),
					createBaseVNode("ul", _hoisted_3, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.models, (model) => {
						return openBlock(), createBlock(MissingModelRow_default, {
							key: unref(modelKey)(model),
							model,
							pick: unref(uploads).pickOf(model),
							size: unref(uploads).sizeOf(model),
							choosable: canOfferNewFiles.value,
							blocked: isPrepared.value ? unref(uploads).blockedBy(model) : void 0,
							locked: unref(uploads).isUploading,
							onChoose: (file) => unref(uploads).choose(model, file)
						}, null, 8, [
							"model",
							"pick",
							"size",
							"choosable",
							"blocked",
							"locked",
							"onChoose"
						]);
					}), 128))]),
					totalSize.value ? (openBlock(), createElementBlock("p", _hoisted_4, toDisplayString(_ctx.$t("openOnCloud.missingModels.total", { size: totalSize.value })), 1)) : createCommentVNode("", true),
					upload.value.phase === "uploading" ? (openBlock(), createElementBlock("div", _hoisted_5, [createBaseVNode("div", {
						class: "h-1.5 overflow-hidden rounded-full bg-secondary",
						role: "progressbar",
						"aria-valuenow": unref(uploads).percent,
						"aria-valuemin": "0",
						"aria-valuemax": "100"
					}, [createBaseVNode("div", {
						class: "h-full bg-foreground transition-[width]",
						style: normalizeStyle({ width: `${unref(uploads).percent}%` })
					}, null, 4)], 8, _hoisted_6), createBaseVNode("p", _hoisted_7, toDisplayString(progressText.value), 1)])) : upload.value.phase === "failed" ? (openBlock(), createElementBlock("p", _hoisted_8, toDisplayString(failureText(upload.value.reason, upload.value.message)), 1)) : createCommentVNode("", true),
					createBaseVNode("footer", _hoisted_9, [
						canReselectUnconfirmedFiles.value ? (openBlock(), createBlock(unref(Button_default), {
							key: 0,
							variant: "secondary",
							size: "lg",
							onClick: unref(uploads).reselectUnconfirmedFiles
						}, {
							default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("openOnCloud.missingModels.chooseMissingFilesAgain")), 1)]),
							_: 1
						}, 8, ["onClick"])) : createCommentVNode("", true),
						canRecheck.value ? (openBlock(), createBlock(unref(Button_default), {
							key: 1,
							variant: "secondary",
							size: "lg",
							onClick: unref(cloudCheck).check
						}, {
							default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("openOnCloud.missingModels.checkAgain")), 1)]),
							_: 1
						}, 8, ["onClick"])) : createCommentVNode("", true),
						showSecondary.value ? (openBlock(), createBlock(unref(Button_default), {
							key: 2,
							variant: "secondary",
							size: "lg",
							onClick: onSecondary
						}, {
							default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t(SECONDARY_COPY[footer.value])), 1)]),
							_: 1
						})) : createCommentVNode("", true),
						footer.value !== "close" ? (openBlock(), createBlock(unref(Button_default), {
							key: 3,
							variant: "inverted",
							size: "lg",
							"data-testid": uploadButtonId.value,
							disabled: uploadDisabled.value,
							onClick: onPrimary
						}, {
							default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t(primaryCopy.value)), 1)]),
							_: 1
						}, 8, ["data-testid", "disabled"])) : createCommentVNode("", true)
					])
				])]),
				_: 1
			});
		};
	}
});
// src/platform/openOnCloud/runOnCloudModalState.ts
function isFileName(name) {
	return /\.[^./\\]+$/.test(name);
}
function needsDeployment({ nodePacks, models }) {
	return nodePacks.length > 0 || models.some((model) => !isFileName(model.name));
}
function runOnCloudModalState(check, { signedIn }) {
	if (check.phase !== "answered") return { kind: "checking" };
	const { verdict } = check;
	switch (verdict.kind) {
		case "canOpen": return {
			kind: "ready",
			asksToSignIn: !signedIn,
			workspaceId: verdict.workspaceId,
			uncheckedInputs: verdict.uncheckedInputs ?? []
		};
		case "missing": return needsDeployment(verdict.gaps) ? { kind: "deploySetup" } : {
			kind: "missingModels",
			models: verdict.gaps.models
		};
	}
}
// src/platform/openOnCloud/components/RunOnCloudDialog.vue
var RunOnCloudDialog_default = /* @__PURE__ */ defineComponent({
	__name: "RunOnCloudDialog",
	props: {
		uploadBatch: {},
		requestCheck: { type: Function }
	},
	emits: [
		"done",
		"dismiss",
		"signInToUpload"
	],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const checkRequested = ref(false);
		const checkConsent = new AbortController();
		onBeforeUnmount(() => checkConsent.abort());
		function startCheck(dontAskAgain = false) {
			if (checkRequested.value || !__props.requestCheck?.(checkConsent.signal)) return;
			checkRequested.value = true;
			if (dontAskAgain) saveAskBeforeCloudCheck(false);
		}
		onMounted(() => {
			if (skipsCloudCheckQuestion()) startCheck();
		});
		const { state: check } = storeToRefs(useCloudWorkflowCheckStore());
		const uploads = useLocalModelUploadStore();
		const { activeModels, isUploading, owner, retryBatches } = storeToRefs(uploads);
		const { isLoggedIn } = useCurrentUser();
		const { flags } = useFeatureFlags();
		const uploadModels = computed(() => {
			if (__props.uploadBatch && __props.uploadBatch.owner !== owner.value) return;
			if (isUploading.value) return activeModels.value;
			const models = __props.uploadBatch && toRaw(__props.uploadBatch.models);
			if (models && (flags.openOnCloudModelUploadEnabled || uploads.canFinish(models)) && (activeModels.value === models || retryBatches.value.includes(models))) return models;
		});
		const state = computed(() => {
			if (uploadModels.value) return {
				kind: "missingModels",
				models: uploadModels.value
			};
			if (__props.uploadBatch || __props.requestCheck && !checkRequested.value) return { kind: "checking" };
			return runOnCloudModalState(check.value, { signedIn: isLoggedIn.value });
		});
		watch([owner, uploadModels], ([currentOwner, models]) => {
			if (__props.uploadBatch && (__props.uploadBatch.owner !== currentOwner || !models)) emit("dismiss");
		});
		function dialogShownEvent(shown) {
			const name = "app:run_on_cloud_dialog_shown";
			const source = "cloud_button";
			switch (shown.kind) {
				case "ready": return {
					name,
					properties: {
						state: "ready",
						source,
						asks_to_sign_in: shown.asksToSignIn,
						unchecked_input_count: shown.uncheckedInputs.length
					}
				};
				case "deploySetup": return {
					name,
					properties: {
						state: "deploy_setup",
						source
					}
				};
				case "missingModels": return {
					name,
					properties: {
						state: "missing_models",
						source,
						missing_model_count: shown.models.length
					}
				};
			}
		}
		watch(state, (shown) => {
			if (shown.kind === "checking") return;
			useTelemetry()?.trackRunOnCloudEvent(dialogShownEvent(shown));
		}, { immediate: true });
		return (_ctx, _cache) => {
			return state.value.kind === "missingModels" ? (openBlock(), createBlock(MissingModelsCard_default, {
				key: 0,
				models: state.value.models,
				"signed-in": unref(isLoggedIn),
				recovering: !!uploadModels.value,
				onDismiss: _cache[0] || (_cache[0] = ($event) => emit("dismiss")),
				onSignIn: _cache[1] || (_cache[1] = ($event) => emit("signInToUpload"))
			}, null, 8, [
				"models",
				"signed-in",
				"recovering"
			])) : state.value.kind === "deploySetup" ? (openBlock(), createBlock(DeploySetupCard_default, {
				key: 1,
				body: _ctx.$t("openOnCloud.deploySetupDialog.missingNodesBody"),
				"video-sources": unref(DEPLOY_VIDEO_SOURCES),
				"poster-src": unref(DEPLOY_VIDEO_POSTER_SRC),
				onDone: _cache[2] || (_cache[2] = ($event) => emit("done")),
				onDismiss: _cache[3] || (_cache[3] = ($event) => emit("dismiss"))
			}, null, 8, [
				"body",
				"video-sources",
				"poster-src"
			])) : state.value.kind === "ready" || !__props.uploadBatch ? (openBlock(), createBlock(RunOnCloudCard_default, {
				key: 2,
				"asks-to-sign-in": state.value.kind === "ready" ? state.value.asksToSignIn : !unref(isLoggedIn),
				"workspace-id": state.value.kind === "ready" ? state.value.workspaceId : void 0,
				"unchecked-inputs": state.value.kind === "ready" ? state.value.uncheckedInputs : void 0,
				"needs-consent": state.value.kind !== "ready",
				checking: state.value.kind === "checking" && (!__props.requestCheck || checkRequested.value),
				onCheck: startCheck,
				onDone: _cache[4] || (_cache[4] = ($event) => emit("done")),
				onDismiss: _cache[5] || (_cache[5] = ($event) => emit("dismiss"))
			}, null, 8, [
				"asks-to-sign-in",
				"workspace-id",
				"unchecked-inputs",
				"needs-consent",
				"checking"
			])) : createCommentVNode("", true);
		};
	}
});
export { RunOnCloudDialog_default as default };
