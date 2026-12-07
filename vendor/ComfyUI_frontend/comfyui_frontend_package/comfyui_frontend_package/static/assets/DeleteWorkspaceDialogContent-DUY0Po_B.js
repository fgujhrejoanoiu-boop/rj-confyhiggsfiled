import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, Lt as ref, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
// src/platform/workspace/components/dialogs/DeleteWorkspaceDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 text-sm text-muted-foreground" };
// src/platform/workspace/components/dialogs/DeleteWorkspaceDialogContent.vue
var DeleteWorkspaceDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "DeleteWorkspaceDialogContent",
	props: {
		workspaceId: {},
		workspaceName: {}
	},
	setup(__props) {
		const { t } = useI18n();
		const toast = useToast();
		const dialogStore = useDialogStore();
		const workspaceStore = useTeamWorkspaceStore();
		const loading = ref(false);
		function onCancel() {
			dialogStore.closeDialog({ key: "delete-workspace" });
		}
		async function onDelete() {
			loading.value = true;
			try {
				await workspaceStore.deleteWorkspace(__props.workspaceId);
				dialogStore.closeDialog({ key: "delete-workspace" });
				window.location.reload();
			} catch (error) {
				console.error("[DeleteWorkspaceDialog] Failed to delete workspace:", error);
				toast.error(t("workspacePanel.toast.failedToDeleteWorkspace"), { description: getErrorMessage(error) ?? t("g.unknownError") });
			} finally {
				loading.value = false;
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				size: "compact",
				onClose: onCancel
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.deleteDialog.title")), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					onClick: onCancel
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.cancel")), 1)]),
					_: 1
				}), createVNode(unref(Button_default), {
					variant: "destructive",
					size: "lg",
					loading: loading.value,
					onClick: onDelete
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.delete")), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(__props.workspaceName ? _ctx.$t("workspacePanel.deleteDialog.messageWithName", { name: __props.workspaceName }) : _ctx.$t("workspacePanel.deleteDialog.message")), 1)]),
				_: 1
			});
		};
	}
});
export { DeleteWorkspaceDialogContent_default as default };
