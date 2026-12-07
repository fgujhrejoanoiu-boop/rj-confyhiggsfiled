import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, Lt as ref, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
// src/platform/workspace/components/dialogs/LeaveWorkspaceDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 text-sm text-muted-foreground" };
// src/platform/workspace/components/dialogs/LeaveWorkspaceDialogContent.vue
var LeaveWorkspaceDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "LeaveWorkspaceDialogContent",
	setup(__props) {
		const { t } = useI18n();
		const toast = useToast();
		const dialogStore = useDialogStore();
		const workspaceStore = useTeamWorkspaceStore();
		const loading = ref(false);
		function onCancel() {
			dialogStore.closeDialog({ key: "leave-workspace" });
		}
		async function onLeave() {
			loading.value = true;
			try {
				await workspaceStore.leaveWorkspace();
				dialogStore.closeDialog({ key: "leave-workspace" });
				window.location.reload();
			} catch (error) {
				console.error("[LeaveWorkspaceDialog] Failed to leave workspace:", error);
				toast.error(t("workspacePanel.toast.failedToLeaveWorkspace"), { description: getErrorMessage(error) ?? t("g.unknownError") });
			} finally {
				loading.value = false;
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				size: "compact",
				onClose: onCancel
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.leaveDialog.title")), 1)]),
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
					onClick: onLeave
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.leaveDialog.leave")), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(_ctx.$t("workspacePanel.leaveDialog.message")), 1)]),
				_: 1
			});
		};
	}
});
export { LeaveWorkspaceDialogContent_default as default };
