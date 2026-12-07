import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { n as SSO_REQUIRED_DIALOG_KEY } from "./ssoRequiredDialogKey-DdXjbZmC.js";
import { t as useContinueWithSso } from "./useContinueWithSso-BYjSFDhU.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
// src/platform/auth/sso/SsoRequiredDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 p-4 text-sm text-muted-foreground" };
// src/platform/auth/sso/SsoRequiredDialogContent.vue
var SsoRequiredDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "SsoRequiredDialogContent",
	props: {
		email: {},
		returnTo: {},
		organizationId: {}
	},
	setup(__props) {
		const { t } = useI18n();
		const dialogStore = useDialogStore();
		const { knownEmail, leaving, continueWithSso } = useContinueWithSso(() => ({
			email: __props.email,
			returnTo: __props.returnTo,
			organizationId: __props.organizationId
		}));
		function dismiss() {
			dialogStore.closeDialog({ key: SSO_REQUIRED_DIALOG_KEY });
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				unpadded: "",
				onClose: dismiss
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.sso.required.title")), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					onClick: dismiss
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.sso.required.dismiss")), 1)]),
					_: 1
				}), createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					autofocus: "",
					loading: unref(leaving),
					onClick: unref(continueWithSso)
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.sso.continueWithSso")), 1)]),
					_: 1
				}, 8, ["loading", "onClick"])]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(unref(knownEmail) ? unref(t)("auth.sso.required.bodyWithEmail", { email: unref(knownEmail) }) : unref(t)("auth.sso.required.body")), 1)]),
				_: 1
			});
		};
	}
});
export { SsoRequiredDialogContent_default as default };
