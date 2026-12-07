import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, P as computed, R as createElementBlock, St as watch, et as mergeProps, pt as renderSlot, ut as openBlock, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { In as useForwardProps, Pn as Primitive, Wr as promiseTimeout } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { s as useAppMode } from "./canvasStore-DwYa2U-2.js";
import { t as useDeploymentPickStore } from "./deploymentPickStore-B7S3usnZ.js";
import { n as deploymentStatusTone } from "./useDeploymentLabels-DVMNjSQu.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
// packages/design-system/src/components/icon/TinyChevronIcon.vue
var TinyChevronIcon_default = /* @__PURE__ */ defineComponent({
	__name: "TinyChevronIcon",
	props: { rotateUp: {
		type: Boolean,
		default: false
	} },
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("svg", {
				class: normalizeClass(["h-[5px] min-h-[5px] w-[8px] min-w-[8px]", { "rotate-180": __props.rotateUp }]),
				xmlns: "http://www.w3.org/2000/svg",
				width: "8",
				height: "5",
				viewBox: "0 0 8 5",
				fill: "none",
				"aria-hidden": "true"
			}, [..._cache[0] || (_cache[0] = [createBaseVNode("path", {
				d: "M0.650391 0.649902L3.65039 3.6499L6.65039 0.649902",
				stroke: "currentColor",
				"stroke-width": "1.3",
				"stroke-linecap": "round",
				"stroke-linejoin": "round"
			}, null, -1)])], 2);
		};
	}
});
// packages/design-system/src/components/button-group/ButtonGroup.vue
var ButtonGroup_default = /* @__PURE__ */ defineComponent({
	__name: "ButtonGroup",
	props: {
		class: {
			type: [
				Boolean,
				null,
				String,
				Object,
				Array
			],
			default: ""
		},
		asChild: { type: Boolean },
		as: { default: "div" }
	},
	setup(__props) {
		const restProps = createPropsRestProxy(__props, ["as", "class"]);
		const forwardedProps = useForwardProps(restProps);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Primitive), mergeProps(unref(forwardedProps), {
				as: __props.as,
				class: unref(cn)("inline-flex items-stretch overflow-hidden rounded-md", __props.class)
			}), {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 16, ["as", "class"]);
		};
	}
});
// src/platform/workspace/composables/useDeploymentSwitcherOffered.ts
/** Whether the Run bar offers the deployment switcher. */
function useDeploymentSwitcherOffered() {
	const { isApiKeyLogin } = useCurrentUser();
	return computed(() => false);
}
// src/platform/workspace/composables/useUnreadyDeploymentRun.ts
function reasonFor(status) {
	const tone = deploymentStatusTone(status);
	if (tone === "ready") return null;
	if (tone === "failed") return "failed";
	if (tone === "pending") return "starting";
	return status === "stopped" ? "stopped" : "notReady";
}
var READINESS_RECHECK_LIMIT_MS = 3e3;
var pendingRecheck;
function recheckListingOnce() {
	pendingRecheck = Promise.race([useDeploymentPickStore().load(), promiseTimeout(READINESS_RECHECK_LIMIT_MS)]).finally(() => {
		pendingRecheck = void 0;
	});
	return pendingRecheck;
}
/** Whether Run would reach a deployment that is not ready while the Run on menu is on screen to open instead. */
function useUnreadyDeploymentRun() {
	const isSwitcherOffered = useDeploymentSwitcherOffered();
	const { isAppMode } = useAppMode();
	const isSwitcherOnScreen = computed(() => isSwitcherOffered.value && !isAppMode.value && useDeploymentPickStore().switcherMounts > 0);
	const unreadyReason = computed(() => {
		if (!isSwitcherOnScreen.value) return null;
		const picked = useDeploymentPickStore().pickedDeployment;
		return picked === null ? null : reasonFor(picked.status);
	});
	function isRunBlocked() {
		return unreadyReason.value !== null;
	}
	/**
	* Opens the Run on menu in place of a Run the deployment would refuse; false when Run may go ahead.
	* The listing is read again first. A Run made during that read, or one that no longer stands after it, is dropped.
	*/
	async function openSwitcherInsteadOfRun(runStillStands) {
		if (!isSwitcherOnScreen.value) return false;
		if (pendingRecheck) return true;
		if (!isRunBlocked()) return false;
		const changedMeanwhile = shallowRef(false);
		const stopWatchingRun = watch(() => isSwitcherOnScreen.value && runStillStands(), () => {
			changedMeanwhile.value = true;
		}, {
			flush: "sync",
			once: true
		});
		await recheckListingOnce().finally(stopWatchingRun);
		if (changedMeanwhile.value || !runStillStands()) return true;
		if (!isRunBlocked()) return false;
		useDeploymentPickStore().requestSwitcherOpen();
		return true;
	}
	return {
		unreadyReason,
		openSwitcherInsteadOfRun
	};
}
export { TinyChevronIcon_default as i, useDeploymentSwitcherOffered as n, ButtonGroup_default as r, useUnreadyDeploymentRun as t };
