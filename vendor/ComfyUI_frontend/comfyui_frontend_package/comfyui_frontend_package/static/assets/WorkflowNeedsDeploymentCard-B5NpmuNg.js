import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ft as renderList, m as storeToRefs, ut as openBlock, vt as useId } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { d as useMissingModelStore, n as useMissingNodesErrorStore } from "./executionErrorStore-Cin7GTL1.js";
import { n as MissingItemsTable_default, t as CustomDeploymentCard_default } from "./CustomDeploymentCard-0YcyhZTJ.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { Wn as createReusableTemplate } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { i as Select_default, n as SelectItem_default, r as SelectContent_default, t as SelectTrigger_default } from "./SelectTrigger-EQ33Ls0B.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { n as DeploymentDialogFrame_default, t as DeploymentDocsLink_default } from "./DeploymentDocsLink-BmD3kEmN.js";
import { s as useDeploymentLabels } from "./useDeploymentLabels-DVMNjSQu.js";
import { a as customDeploymentPitch, i as customDeploymentCreateUrl, r as openPlatformFrameOnClick, t as NEW_DEPLOYMENT_FOR_WORKFLOW } from "./platformFrameWaysIn-DWgntDkt.js";
import { r as confirmUnsavedWorkBeforeSwitch } from "./releaseNoticeStore-NvsR7k-5.js";
import { c as trackDeploymentLinkClicked, d as useDeploymentSwitchGuard, s as handOverWorkflowOnClick } from "./platformFrameStore-C-YFwlyr.js";
import { t as useDeploymentPickStore } from "./deploymentPickStore-B7S3usnZ.js";
import { a as useDeploymentCompatibility, c as workflowDeploymentOffer, i as nodesNeedingDeployment, n as missingModelsOf, r as missingPacksOf, s as canSwitchTo, t as openWorkflowForCheck } from "./openWorkflowForCheck-CxWlIqyg.js";
import { n as platformLinkRel } from "./platformLink-CmNnauj3.js";
// src/platform/workspace/components/SwitchDeploymentCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex w-full min-w-0 items-center gap-1.5" };
var _hoisted_2 = { class: "truncate" };
var _hoisted_3 = {
	key: 0,
	class: "truncate text-muted-foreground"
};
var _hoisted_4 = {
	key: 1,
	class: "shrink-0 text-xs text-muted-foreground"
};
var _hoisted_5 = {
	key: 0,
	class: "icon-[lucide--circle-check] size-3",
	"aria-hidden": "true"
};
var _hoisted_6 = { class: "flex flex-col gap-7 px-6 pt-9 pb-6 @xl:px-9 @xl:pb-8" };
var _hoisted_7 = { class: "flex flex-col gap-3" };
var _hoisted_8 = { class: "mt-1 mb-2 flex flex-col gap-2" };
var _hoisted_9 = ["for"];
var _hoisted_10 = { class: "my-0 text-sm/5 text-muted-foreground" };
var _hoisted_11 = { class: "flex flex-col-reverse gap-2.5 @xl:flex-row @xl:items-center @xl:justify-end" };
// src/platform/workspace/components/SwitchDeploymentCard.vue
var SwitchDeploymentCard_default = /* @__PURE__ */ defineComponent({
	__name: "SwitchDeploymentCard",
	props: {
		choices: {},
		missing: {}
	},
	emits: ["done", "dismiss"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const pickStore = useDeploymentPickStore();
		const { isSwitching: isPicking } = storeToRefs(pickStore);
		const { deploymentRowLabels, deploymentFullLabel } = useDeploymentLabels();
		const { withoutLeavePrompt, landWhenAlreadyPicked } = useDeploymentSwitchGuard();
		const [DefineOption, ReuseOption] = createReusableTemplate();
		const selectId = useId();
		const createDeploymentUrl = computed(() => customDeploymentCreateUrl("switch-deployment-card"));
		function runs(choice) {
			return choice.mark?.kind === "runs";
		}
		function markText({ mark }) {
			if (mark?.kind === "runs") return t("deploymentSwitcher.runsThisWorkflow");
			if (mark?.kind !== "missing") return t("deploymentSwitcher.notChecked");
			return t("deploymentSwitcher.missingNodes", mark.nodeTypes.length);
		}
		const chosenId = ref();
		const selected = computed(() => __props.choices.find((choice) => canSwitchTo(choice) && choice.deployment.deployment_id === chosenId.value) ?? __props.choices.find(canSwitchTo));
		function choose(value) {
			if (typeof value === "string") chosenId.value = value;
		}
		const isSettling = ref(false);
		const isSwitching = computed(() => isSettling.value || isPicking.value);
		function createOnPlatform(event) {
			if (!isSwitching.value && !openPlatformFrameOnClick(event, NEW_DEPLOYMENT_FOR_WORKFLOW, "workflow_dialog")) handOverWorkflowOnClick(event, "switch-deployment-card");
			emit("done");
		}
		async function switchDeployment() {
			const deployment = selected.value?.deployment;
			if (!deployment || isSwitching.value) return;
			isSettling.value = true;
			try {
				if (!await confirmUnsavedWorkBeforeSwitch(deploymentFullLabel(deployment))) return;
				const refusal = await withoutLeavePrompt(() => pickStore.pick(deployment.deployment_id));
				if (refusal === null) {
					landWhenAlreadyPicked();
					return;
				}
				useToast().error(t("deploymentSwitcher.failedToSwitch"), {
					description: refusal,
					duration: 8e3
				});
			} finally {
				isSettling.value = false;
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock(Fragment, null, [createVNode(unref(DefineOption), null, {
				default: withCtx(({ choice }) => [createBaseVNode("span", _hoisted_1, [
					createBaseVNode("span", _hoisted_2, toDisplayString(unref(deploymentRowLabels)(choice.deployment).title), 1),
					unref(deploymentRowLabels)(choice.deployment).name ? (openBlock(), createElementBlock("span", _hoisted_3, toDisplayString(unref(deploymentRowLabels)(choice.deployment).name), 1)) : createCommentVNode("", true),
					unref(deploymentRowLabels)(choice.deployment).detail ? (openBlock(), createElementBlock("span", _hoisted_4, toDisplayString(unref(deploymentRowLabels)(choice.deployment).detail), 1)) : createCommentVNode("", true),
					createBaseVNode("span", { class: normalizeClass(unref(cn)("ml-auto flex shrink-0 items-center gap-1 pl-2 text-xs", runs(choice) ? "text-success" : "text-muted-foreground")) }, [runs(choice) ? (openBlock(), createElementBlock("i", _hoisted_5)) : createCommentVNode("", true), createTextVNode(" " + toDisplayString(markText(choice)), 1)], 2)
				])]),
				_: 1
			}), createVNode(DeploymentDialogFrame_default, {
				"data-testid": "switch-deployment-card",
				onDismiss: _cache[0] || (_cache[0] = ($event) => emit("dismiss"))
			}, {
				default: withCtx(() => [createBaseVNode("section", _hoisted_6, [createBaseVNode("div", _hoisted_7, [
					createVNode(unref(DialogTitle_default), { class: "my-0 pr-8 text-xl @xl:text-2xl" }, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("deploymentSwitcher.workflowNeedsDeployment.title")), 1)]),
						_: 1
					}),
					__props.missing.length > 0 ? (openBlock(), createBlock(MissingItemsTable_default, {
						key: 0,
						rows: __props.missing
					}, null, 8, ["rows"])) : createCommentVNode("", true),
					createBaseVNode("div", _hoisted_8, [createBaseVNode("label", {
						for: unref(selectId),
						class: "text-sm/5 text-muted-foreground"
					}, toDisplayString(_ctx.$t("deploymentSwitcher.runOn")), 9, _hoisted_9), createVNode(unref(Select_default), {
						"model-value": selected.value?.deployment.deployment_id,
						"onUpdate:modelValue": choose
					}, {
						default: withCtx(() => [createVNode(unref(SelectTrigger_default), { id: unref(selectId) }, {
							default: withCtx(() => [selected.value ? (openBlock(), createBlock(unref(ReuseOption), {
								key: 0,
								choice: selected.value
							}, null, 8, ["choice"])) : createCommentVNode("", true)]),
							_: 1
						}, 8, ["id"]), createVNode(unref(SelectContent_default), null, {
							default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.choices, (choice) => {
								return openBlock(), createBlock(unref(SelectItem_default), {
									key: choice.deployment.deployment_id,
									value: choice.deployment.deployment_id,
									disabled: !unref(canSwitchTo)(choice),
									class: "py-1.5",
									"text-class": "min-w-0 flex-1",
									"reserve-indicator": ""
								}, {
									default: withCtx(() => [createVNode(unref(ReuseOption), { choice }, null, 8, ["choice"])]),
									_: 2
								}, 1032, ["value", "disabled"]);
							}), 128))]),
							_: 1
						})]),
						_: 1
					}, 8, ["model-value"])]),
					createBaseVNode("p", _hoisted_10, toDisplayString(_ctx.$t("deploymentSwitcher.workflowNeedsDeployment.switchBody")), 1),
					createVNode(DeploymentDocsLink_default, { class: "@xl:hidden" })
				]), createBaseVNode("footer", _hoisted_11, [
					createVNode(DeploymentDocsLink_default, { class: "hidden @xl:mr-auto @xl:inline-flex" }),
					createVNode(unref(Button_default), {
						variant: "secondary",
						size: "lg",
						class: "w-full no-underline @xl:w-auto",
						as: "a",
						href: createDeploymentUrl.value,
						target: "_blank",
						rel: unref(platformLinkRel)(),
						onClick: createOnPlatform
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("deploymentSwitcher.customDeployment.createOnPlatform")) + " ", 1), _cache[1] || (_cache[1] = createBaseVNode("i", {
							class: "icon-[lucide--square-arrow-out-up-right]",
							"aria-hidden": "true"
						}, null, -1))]),
						_: 1
					}, 8, ["href", "rel"]),
					createVNode(unref(Button_default), {
						variant: "inverted",
						size: "lg",
						class: "w-full @xl:w-auto",
						loading: isSwitching.value,
						onClick: switchDeployment
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("deploymentSwitcher.workflowNeedsDeployment.switch")), 1)]),
						_: 1
					}, 8, ["loading"])
				])])]),
				_: 1
			})], 64);
		};
	}
});
// src/platform/workspace/components/WorkflowNeedsDeploymentCard.vue
var WorkflowNeedsDeploymentCard_default = /* @__PURE__ */ defineComponent({
	__name: "WorkflowNeedsDeploymentCard",
	props: { entry: { default: "workflow_dialog" } },
	setup(__props) {
		const { t } = useI18n();
		const { markFor } = useDeploymentCompatibility();
		const missingModelStore = useMissingModelStore();
		const missingNodes = nodesNeedingDeployment(useMissingNodesErrorStore().missingNodesError?.nodeTypes ?? []);
		const packs = missingPacksOf(missingNodes);
		const workflowStore = useWorkflowStore();
		const openedWorkflow = workflowStore.activeWorkflow;
		const models = computed((modelsWhenLastActive) => modelsWhenLastActive && workflowStore.activeWorkflow !== openedWorkflow ? modelsWhenLastActive : missingModelsOf(missingModelStore.visibleMissingModelCandidates ?? []));
		const offer = workflowDeploymentOffer(useDeploymentPickStore().deployments, markFor, openWorkflowForCheck(missingNodes));
		function row(key, names) {
			const [name, ...rest] = names;
			if (name === void 0) return [];
			return [{
				label: t(key, names.length),
				name,
				...rest.length > 0 && {
					more: t("deploymentSwitcher.workflowNeedsDeployment.more", { count: rest.length }),
					others: rest.join(", ")
				}
			}];
		}
		const missing = computed(() => [
			...row("deploymentSwitcher.workflowNeedsDeployment.missingPacks", packs.flatMap((pack) => pack.packId === null ? [] : [pack.packId])),
			...row("deploymentSwitcher.workflowNeedsDeployment.missingNodes", packs.flatMap((pack) => pack.packId === null ? pack.nodeTypes : [])),
			...row("deploymentSwitcher.workflowNeedsDeployment.missingModels", models.value.map((model) => model.name))
		]);
		const pitch = computed(() => ({
			...customDeploymentPitch(),
			title: t("deploymentSwitcher.workflowNeedsDeployment.createTitle"),
			body: t("deploymentSwitcher.workflowNeedsDeployment.createBody"),
			points: [
				t("deploymentSwitcher.customDeployment.pointNodes"),
				t("deploymentSwitcher.customDeployment.pointGpu"),
				t("deploymentSwitcher.workflowNeedsDeployment.pointBilling")
			],
			platformLabel: t("deploymentSwitcher.workflowNeedsDeployment.createCustomBuild"),
			missing: missing.value
		}));
		return (_ctx, _cache) => {
			return unref(offer).kind === "switch" ? (openBlock(), createBlock(SwitchDeploymentCard_default, {
				key: 0,
				choices: unref(offer).choices,
				missing: missing.value
			}, null, 8, ["choices", "missing"])) : (openBlock(), createBlock(CustomDeploymentCard_default, {
				key: 1,
				pitch: pitch.value,
				"hands-over-workflow": "",
				"offers-agent": false,
				"frame-request": unref(NEW_DEPLOYMENT_FOR_WORKFLOW),
				"frame-entry": __props.entry,
				onPlatformClicked: _cache[0] || (_cache[0] = ($event) => unref(trackDeploymentLinkClicked)("build_on_platform"))
			}, null, 8, [
				"pitch",
				"frame-request",
				"frame-entry"
			]));
		};
	}
});
export { WorkflowNeedsDeploymentCard_default as default };
