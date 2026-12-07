import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, L as createCommentVNode, R as createElementBlock, Zt as toDisplayString, pt as renderSlot, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
// src/platform/billing/legacy160/platform/billing/addCreditsAvailability.ts
var MEMBER_TOP_UP_DENIALS = /* @__PURE__ */ new Set(["not_workspace_owner", "not_a_member"]);
var REFUSAL_REASON_KEYS = {
	topup_purchases_paused: "credits.addCreditsRefusal.topupPurchasesPaused",
	payment_past_due: "credits.addCreditsRefusal.paymentPastDue"
};
var UNAVAILABLE_REASON_KEY = "credits.addCreditsRefusal.unavailable";
/** Whether the served `can_top_up` refusal names someone who is not the workspace owner. */
function isMemberTopUpDenial(denial) {
	return denial !== void 0 && MEMBER_TOP_UP_DENIALS.has(denial);
}
/** How Add credits renders for the served `can_top_up` and its denial reason. */
function addCreditsAvailability(facts) {
	if (facts.canTopUp) return { kind: "enabled" };
	if (!facts.resolved || isMemberTopUpDenial(facts.denial)) return { kind: "hidden" };
	return {
		kind: "disabled",
		reasonKey: (facts.denial && REFUSAL_REASON_KEYS[facts.denial]) ?? UNAVAILABLE_REASON_KEY
	};
}
// src/platform/billing/legacy160/platform/billing/components/AddCreditsButton.vue
var AddCreditsButton_default = /* @__PURE__ */ defineComponent({
	__name: "AddCreditsButton",
	props: {
		availability: {},
		reasonId: {}
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return __props.availability.kind !== "hidden" ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				disabled: __props.availability.kind === "disabled",
				"aria-describedby": __props.availability.kind === "disabled" ? __props.reasonId : void 0
			}, {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 8, ["disabled", "aria-describedby"])) : createCommentVNode("", true);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/AddCreditsRefusalReason.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = ["id"];
// src/platform/billing/legacy160/platform/billing/components/AddCreditsRefusalReason.vue
var AddCreditsRefusalReason_default = /* @__PURE__ */ defineComponent({
	__name: "AddCreditsRefusalReason",
	props: {
		availability: {},
		reasonId: {}
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return __props.availability.kind === "disabled" ? (openBlock(), createElementBlock("p", {
				key: 0,
				id: __props.reasonId
			}, toDisplayString(_ctx.$t(__props.availability.reasonKey)), 9, _hoisted_1)) : createCommentVNode("", true);
		};
	}
});
export { isMemberTopUpDenial as i, AddCreditsButton_default as n, addCreditsAvailability as r, AddCreditsRefusalReason_default as t };
