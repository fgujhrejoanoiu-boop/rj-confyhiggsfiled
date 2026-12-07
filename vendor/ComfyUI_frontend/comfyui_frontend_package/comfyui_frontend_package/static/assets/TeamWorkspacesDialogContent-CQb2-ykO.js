import "./rolldown-runtime-BRpiWFbD.js";
import { C as vModelText, Dt as withDirectives, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, T as withKeys, U as createVNode, Zt as toDisplayString, ft as renderList, m as storeToRefs, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as Card_default } from "./Card-CTxj8AOi.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { t as WorkspaceProfilePic_default } from "./WorkspaceProfilePic-CCE1cWJr.js";
import { t as useCreateWorkspaceRefusal } from "./useCreateWorkspaceRefusal-BOwUIlRl.js";
import { t as useWorkspaceSwitch } from "./useWorkspaceSwitch-D7Wa6c9k.js";
import { t as useWorkspaceTierLabel } from "./useWorkspaceTierLabel-D8_xXK1Z.js";
import { t as useWorkspaceBillingStateStore } from "./workspaceBillingStateStore-DPYQZ0_L.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
// src/platform/account/components/dialogs/TeamWorkspacesDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex items-start gap-3 p-5 pb-0" };
var _hoisted_2 = { class: "flex min-w-0 flex-1 flex-col" };
var _hoisted_3 = { class: "m-0 text-sm text-muted-foreground" };
var _hoisted_4 = ["aria-label"];
var _hoisted_5 = {
	key: 0,
	class: "flex flex-col px-5 pt-5"
};
var _hoisted_6 = { class: "m-0 mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase" };
var _hoisted_7 = { class: "m-0 flex max-h-52 list-none flex-col gap-2 overflow-y-auto p-0" };
var _hoisted_8 = { class: "flex min-w-0 flex-1 flex-col items-start gap-1" };
var _hoisted_9 = { class: "flex items-center gap-1.5" };
var _hoisted_10 = { class: "truncate text-left text-sm font-medium" };
var _hoisted_11 = {
	key: 0,
	class: "shrink-0 rounded-full bg-foreground px-1 py-0.5 text-2xs font-bold text-background uppercase"
};
var _hoisted_12 = { class: "shrink-0 text-sm font-medium" };
var _hoisted_13 = {
	key: 1,
	class: "mx-5 my-4"
};
var _hoisted_14 = {
	key: 0,
	class: "m-0 px-5 pb-5 text-sm text-muted-foreground"
};
var _hoisted_15 = {
	key: 1,
	class: "flex flex-col gap-3 px-5 pb-5"
};
var _hoisted_16 = { class: "m-0 text-xs font-semibold tracking-wider text-muted-foreground uppercase" };
var _hoisted_17 = { class: "flex flex-col gap-2" };
var _hoisted_18 = {
	for: "workspace-name-input",
	class: "text-sm"
};
var _hoisted_19 = [
	"placeholder",
	"aria-invalid",
	"aria-describedby"
];
var _hoisted_20 = {
	key: 0,
	id: "workspace-name-error",
	class: "m-0 text-xs text-destructive"
};
var DIALOG_KEY = "team-workspaces";
// src/platform/account/components/dialogs/TeamWorkspacesDialogContent.vue
var TeamWorkspacesDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "TeamWorkspacesDialogContent",
	props: { onConfirm: { type: Function } },
	setup(__props) {
		const SAFE_NAME_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9\s\-_'.,()&+]*$/;
		const { t } = useI18n();
		const dialogStore = useDialogStore();
		const toast = useToast();
		const workspaceStore = useTeamWorkspaceStore();
		const billingState = useWorkspaceBillingStateStore();
		const { switchWorkspace } = useWorkspaceSwitch();
		const { getTierLabel } = useWorkspaceTierLabel();
		const { sharedWorkspaces, canCreateWorkspace } = storeToRefs(workspaceStore);
		const createRefusal = useCreateWorkspaceRefusal();
		const loading = ref(false);
		const workspaceName = ref("");
		const ownedTeamWorkspaces = computed(() => sharedWorkspaces.value.filter((w) => w.role === "owner"));
		const tierLabels = computed(() => new Map(ownedTeamWorkspaces.value.map((w) => [w.id, getTierLabel(billingState.getSummary(w))])));
		const subtitle = computed(() => ownedTeamWorkspaces.value.length > 0 ? t("teamWorkspacesDialog.subtitle") : t("teamWorkspacesDialog.subtitleNoWorkspaces"));
		const showNameError = computed(() => workspaceName.value.length > 0 && !isValidName.value);
		const isValidName = computed(() => {
			const name = workspaceName.value.trim();
			return name.length >= 1 && name.length <= 50 && SAFE_NAME_REGEX.test(name);
		});
		function onCancel() {
			dialogStore.closeDialog({ key: DIALOG_KEY });
		}
		async function handleSwitch(workspaceId) {
			try {
				await switchWorkspace(workspaceId);
				dialogStore.closeDialog({ key: DIALOG_KEY });
			} catch (error) {
				toast.error(t("workspaceSwitcher.failedToSwitch"), { description: getErrorMessage(error) ?? t("g.unknownError") });
			}
		}
		async function onCreate() {
			if (!canCreateWorkspace.value || !isValidName.value || loading.value) return;
			loading.value = true;
			try {
				const name = workspaceName.value.trim();
				try {
					await workspaceStore.createWorkspace(name);
				} catch (error) {
					toast.error(t("workspacePanel.toast.failedToCreateWorkspace"), { description: getErrorMessage(error) ?? t("g.unknownError") });
					return;
				}
				try {
					await __props.onConfirm?.(name);
				} catch (error) {
					toast.error(t("teamWorkspacesDialog.confirmCallbackFailed"), { description: getErrorMessage(error) ?? t("g.unknownError") });
				}
				dialogStore.closeDialog({ key: DIALOG_KEY });
			} finally {
				loading.value = false;
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Card_default), { class: "flex w-full max-w-[480px] flex-col" }, {
				default: withCtx(() => [
					createBaseVNode("header", _hoisted_1, [
						_cache[3] || (_cache[3] = createBaseVNode("div", {
							class: "flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white",
							"aria-hidden": "true"
						}, [createBaseVNode("i", { class: "icon-[lucide--users] text-lg" })], -1)),
						createBaseVNode("div", _hoisted_2, [createVNode(unref(DialogTitle_default), { class: "m-0 text-lg" }, {
							default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("teamWorkspacesDialog.title")), 1)]),
							_: 1
						}), createBaseVNode("p", _hoisted_3, toDisplayString(subtitle.value), 1)]),
						createBaseVNode("button", {
							class: "-mt-1 cursor-pointer rounded-sm border-none bg-transparent p-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none",
							"aria-label": _ctx.$t("g.close"),
							onClick: onCancel
						}, [..._cache[2] || (_cache[2] = [createBaseVNode("i", {
							class: "icon-[lucide--x]",
							"aria-hidden": "true"
						}, null, -1)])], 8, _hoisted_4)
					]),
					ownedTeamWorkspaces.value.length > 0 ? (openBlock(), createElementBlock("section", _hoisted_5, [createBaseVNode("h3", _hoisted_6, toDisplayString(_ctx.$t("teamWorkspacesDialog.yourTeamWorkspaces")), 1), createBaseVNode("ul", _hoisted_7, [(openBlock(true), createElementBlock(Fragment, null, renderList(ownedTeamWorkspaces.value, (workspace) => {
						return openBlock(), createElementBlock("li", { key: workspace.id }, [createVNode(unref(Button_default), {
							variant: "outline",
							size: "unset",
							class: "w-full gap-3 rounded-lg px-4 py-3",
							onClick: ($event) => handleSwitch(workspace.id)
						}, {
							default: withCtx(() => [
								createVNode(WorkspaceProfilePic_default, {
									class: "size-9 shrink-0 text-sm",
									"workspace-name": workspace.name,
									"subscription-tier": unref(billingState).getSummary(workspace).subscriptionTier
								}, null, 8, ["workspace-name", "subscription-tier"]),
								createBaseVNode("div", _hoisted_8, [createBaseVNode("div", _hoisted_9, [createBaseVNode("span", _hoisted_10, toDisplayString(workspace.name), 1), tierLabels.value.get(workspace.id) ? (openBlock(), createElementBlock("span", _hoisted_11, toDisplayString(tierLabels.value.get(workspace.id)), 1)) : createCommentVNode("", true)])]),
								createBaseVNode("span", _hoisted_12, [createTextVNode(toDisplayString(_ctx.$t("teamWorkspacesDialog.switch")) + " ", 1), _cache[4] || (_cache[4] = createBaseVNode("i", {
									class: "icon-[lucide--arrow-right] size-3",
									"aria-hidden": "true"
								}, null, -1))])
							]),
							_: 2
						}, 1032, ["onClick"])]);
					}), 128))])])) : createCommentVNode("", true),
					ownedTeamWorkspaces.value.length > 0 ? (openBlock(), createElementBlock("hr", _hoisted_13)) : createCommentVNode("", true),
					createBaseVNode("div", { class: normalizeClass({ "pt-5": ownedTeamWorkspaces.value.length === 0 }) }, [unref(createRefusal) ? (openBlock(), createElementBlock("p", _hoisted_14, toDisplayString(unref(createRefusal)), 1)) : (openBlock(), createElementBlock("section", _hoisted_15, [
						createBaseVNode("h3", _hoisted_16, toDisplayString(_ctx.$t("teamWorkspacesDialog.newWorkspace")), 1),
						createBaseVNode("div", _hoisted_17, [
							createBaseVNode("label", _hoisted_18, toDisplayString(_ctx.$t("workspacePanel.createWorkspaceDialog.nameLabel")), 1),
							withDirectives(createBaseVNode("input", {
								id: "workspace-name-input",
								"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => workspaceName.value = $event),
								type: "text",
								class: "w-full rounded-lg border bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus:ring-1 focus:ring-ring focus:outline-none",
								placeholder: _ctx.$t("teamWorkspacesDialog.namePlaceholder"),
								"aria-invalid": showNameError.value,
								"aria-describedby": showNameError.value ? "workspace-name-error" : void 0,
								onKeydown: _cache[1] || (_cache[1] = withKeys(($event) => isValidName.value && !loading.value && onCreate(), ["enter"]))
							}, null, 40, _hoisted_19), [[vModelText, workspaceName.value]]),
							showNameError.value ? (openBlock(), createElementBlock("p", _hoisted_20, toDisplayString(_ctx.$t("teamWorkspacesDialog.nameValidationError")), 1)) : createCommentVNode("", true)
						]),
						createVNode(unref(Button_default), {
							variant: "secondary",
							size: "lg",
							class: "w-full",
							loading: loading.value,
							disabled: !isValidName.value || loading.value,
							onClick: onCreate
						}, {
							default: withCtx(() => [_cache[5] || (_cache[5] = createBaseVNode("i", {
								class: "icon-[lucide--plus] size-3",
								"aria-hidden": "true"
							}, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("teamWorkspacesDialog.createWorkspace")), 1)]),
							_: 1
						}, 8, ["loading", "disabled"])
					]))], 2)
				]),
				_: 1
			});
		};
	}
});
export { TeamWorkspacesDialogContent_default as default };
