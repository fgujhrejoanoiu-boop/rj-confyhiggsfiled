import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as ACCOUNT_OUTSIDE_ORGANIZATION_DIALOG_KEY } from "./ssoRequiredDialogKey-DdXjbZmC.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
// src/platform/auth/sso/SsoAccountOutsideOrganizationDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 p-4 text-sm text-muted-foreground" };
// src/platform/auth/sso/SsoAccountOutsideOrganizationDialogContent.vue
var SsoAccountOutsideOrganizationDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "SsoAccountOutsideOrganizationDialogContent",
	setup(__props) {
		const { t } = useI18n();
		const dialogStore = useDialogStore();
		function dismiss() {
			dialogStore.closeDialog({ key: ACCOUNT_OUTSIDE_ORGANIZATION_DIALOG_KEY });
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				unpadded: "",
				onClose: dismiss
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.sso.outsideOrganization.title")), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					autofocus: "",
					onClick: dismiss
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("g.close")), 1)]),
					_: 1
				})]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(unref(t)("auth.sso.outsideOrganization.body")), 1)]),
				_: 1
			});
		};
	}
});
export { SsoAccountOutsideOrganizationDialogContent_default as default };
