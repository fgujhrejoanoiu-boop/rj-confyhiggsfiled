import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, Lt as ref, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
// src/platform/workspace/components/dialogs/RevokeInviteDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 text-sm text-muted-foreground" };
// src/platform/workspace/components/dialogs/RevokeInviteDialogContent.vue
var RevokeInviteDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "RevokeInviteDialogContent",
	props: { inviteId: {} },
	emits: ["revoked"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const dialogStore = useDialogStore();
		const workspaceStore = useTeamWorkspaceStore();
		const toast = useToast();
		const { t } = useI18n();
		const loading = ref(false);
		function onCancel() {
			dialogStore.closeDialog({ key: "revoke-invite" });
		}
		async function onRevoke() {
			loading.value = true;
			try {
				await workspaceStore.revokeInvite(__props.inviteId);
				emit("revoked");
				dialogStore.closeDialog({ key: "revoke-invite" });
			} catch (error) {
				toast.error(t("g.error"), { description: getErrorMessage(error) });
			} finally {
				loading.value = false;
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				size: "compact",
				onClose: onCancel
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.revokeInviteDialog.title")), 1)]),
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
					onClick: onRevoke
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.revokeInviteDialog.revoke")), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(_ctx.$t("workspacePanel.revokeInviteDialog.message")), 1)]),
				_: 1
			});
		};
	}
});
export { RevokeInviteDialogContent_default as default };
