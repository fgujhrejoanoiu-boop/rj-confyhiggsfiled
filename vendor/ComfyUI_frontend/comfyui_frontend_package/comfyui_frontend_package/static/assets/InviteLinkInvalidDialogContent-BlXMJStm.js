import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
// src/platform/workspace/components/dialogs/InviteLinkInvalidDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 text-sm text-muted-foreground" };
// src/platform/workspace/components/dialogs/InviteLinkInvalidDialogContent.vue
var InviteLinkInvalidDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "InviteLinkInvalidDialogContent",
	setup(__props) {
		const dialogStore = useDialogStore();
		function onDismiss() {
			dialogStore.closeDialog({ key: "invite-link-invalid" });
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, { onClose: onDismiss }, {
				title: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.inviteLinks.invalidTitle")), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					onClick: onDismiss
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.inviteLinks.invalidDismiss")), 1)]),
					_: 1
				})]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(_ctx.$t("workspacePanel.inviteLinks.invalidBody")), 1)]),
				_: 1
			});
		};
	}
});
export { InviteLinkInvalidDialogContent_default as default };
