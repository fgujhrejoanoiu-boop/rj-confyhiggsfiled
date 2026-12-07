import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, Lt as ref, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useAuthActions } from "./useAuthActions-Ck1KIQFH.js";
import { h as capturePreservedQuery, m as PRESERVED_QUERY_NAMESPACES } from "./teamWorkspaceStore-CSah9ulw.js";
import { i as useAuthStore } from "./authStore-DmAXxuET.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
// src/platform/workspace/components/dialogs/InviteWrongAccountDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 text-sm text-muted-foreground" };
// src/platform/workspace/components/dialogs/InviteWrongAccountDialogContent.vue
var InviteWrongAccountDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "InviteWrongAccountDialogContent",
	props: { inviteToken: {} },
	setup(__props) {
		const authStore = useAuthStore();
		const authActions = useAuthActions();
		const dialogStore = useDialogStore();
		const loading = ref(false);
		function onDismiss() {
			dialogStore.closeDialog({ key: "invite-wrong-account" });
		}
		async function onSwitchAccount() {
			loading.value = true;
			try {
				capturePreservedQuery(PRESERVED_QUERY_NAMESPACES.INVITE, { invite: __props.inviteToken }, ["invite"]);
				await authActions.logout();
			} finally {
				loading.value = false;
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, { onClose: onDismiss }, {
				title: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.inviteLinks.wrongAccountTitle")), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					onClick: onDismiss
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.inviteLinks.invalidDismiss")), 1)]),
					_: 1
				}), createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					loading: loading.value,
					onClick: onSwitchAccount
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.inviteLinks.switchAccount")), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(unref(authStore).userEmail ? _ctx.$t("workspacePanel.inviteLinks.wrongAccountBody", { email: unref(authStore).userEmail }) : _ctx.$t("workspacePanel.inviteLinks.wrongAccountBodyGeneric")), 1)]),
				_: 1
			});
		};
	}
});
export { InviteWrongAccountDialogContent_default as default };
