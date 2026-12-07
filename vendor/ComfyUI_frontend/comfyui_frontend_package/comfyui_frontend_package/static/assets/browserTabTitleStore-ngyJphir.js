import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Lt as ref, P as computed, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
// src/platform/onboarding/coachmarkLayout.ts
var SPOTLIGHT_EDGE_INSET = 2;
function unionRect(a, b) {
	const left = Math.min(a.left, b.left);
	const top = Math.min(a.top, b.top);
	return new DOMRect(left, top, Math.max(a.right, b.right) - left, Math.max(a.bottom, b.bottom) - top);
}
function clampSpotlightRect(r, pad, viewport) {
	const left = Math.max(SPOTLIGHT_EDGE_INSET, r.left - pad);
	const top = Math.max(SPOTLIGHT_EDGE_INSET, r.top - pad);
	const right = Math.min(viewport.width - SPOTLIGHT_EDGE_INSET, r.right + pad);
	const bottom = Math.min(viewport.height - SPOTLIGHT_EDGE_INSET, r.bottom + pad);
	return {
		x: left,
		y: top,
		width: Math.max(0, right - left),
		height: Math.max(0, bottom - top)
	};
}
function clampSpotlight(r, pad, viewport) {
	const { x, y, width, height } = clampSpotlightRect(r, pad, viewport);
	return {
		left: `${x}px`,
		top: `${y}px`,
		width: `${width}px`,
		height: `${height}px`
	};
}
/** Under `fill-rule="evenodd"`, the hole subpath is what lets input through. */
function hitRegionPath(viewport, hole) {
	const outer = `M0 0H${viewport.width}V${viewport.height}H0Z`;
	if (!hole) return outer;
	const { x, y, width, height } = hole;
	return `${outer}M${x} ${y}h${width}v${height}h${-width}Z`;
}
function noTargetCardLeft(viewportWidth) {
	return Math.max(12, (viewportWidth - 300) / 2);
}
/** Floats the cursor in the gap on the card edge facing the target. */
var CURSOR_EDGE_CLASS = {
	top: "-top-7 left-1/2 -translate-x-1/2 rotate-45",
	bottom: "-bottom-7 left-1/2 -translate-x-1/2 -rotate-[135deg]",
	left: "-left-7 top-1/2 -translate-y-1/2 -rotate-45",
	right: "-right-7 top-1/2 -translate-y-1/2 rotate-[135deg]"
};
var TARGET_FACING_EDGE = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
};
function cursorEdgeClass(placement) {
	return CURSOR_EDGE_CLASS[TARGET_FACING_EDGE[placement.split("-")[0]]];
}
var TOP_BAR_HEIGHT_VAR = "--comfy-topbar-height";
/** The top bar's height, read from the theme token, plus the standard gap. */
function topSafeInset() {
	const root = document.documentElement;
	const raw = getComputedStyle(root).getPropertyValue(TOP_BAR_HEIGHT_VAR).trim();
	const px = raw.endsWith("rem") ? parseFloat(raw) * parseFloat(getComputedStyle(root).fontSize) : parseFloat(raw);
	return (Number.isFinite(px) ? px : 0) + 16;
}
// src/stores/workflowTabActivityStore.ts
/**
* Cross-feature workflow-tab activity, keyed by tab path. Feature extensions
* (the agent panel) write it; the topbar reads it, so the topbar never has to
* import feature internals.
*/
var useWorkflowTabActivityStore = defineStore("workflowTabActivity", () => {
	const agentTurnTabs = shallowRef([]);
	const creatingTab = ref(false);
	const unseenModifiedPaths = ref(/* @__PURE__ */ new Set());
	const editingPaths = computed(() => new Set(agentTurnTabs.value.map(({ path }) => path)));
	const awaitingApprovalPaths = computed(() => new Set(agentTurnTabs.value.flatMap(({ path, awaitingApproval }) => awaitingApproval ? [path] : [])));
	function setAgentTurnTabs(tabs) {
		agentTurnTabs.value = tabs;
	}
	function setCreating(creating) {
		creatingTab.value = creating;
	}
	function markModified(path) {
		unseenModifiedPaths.value.add(path);
	}
	function markSeen(path) {
		unseenModifiedPaths.value.delete(path);
	}
	function pruneClosed(openPaths) {
		const open = new Set(openPaths);
		for (const path of unseenModifiedPaths.value) if (!open.has(path)) unseenModifiedPaths.value.delete(path);
	}
	function clearAgentActivity() {
		agentTurnTabs.value = [];
		creatingTab.value = false;
		unseenModifiedPaths.value.clear();
	}
	return {
		editingPaths,
		awaitingApprovalPaths,
		creatingTab,
		unseenModifiedPaths,
		setAgentTurnTabs,
		setCreating,
		markModified,
		markSeen,
		pruneClosed,
		clearAgentActivity
	};
});
// src/stores/browserTabTitleStore.ts
/**
* Prefixes for the browser tab title.
* A source clears its prefix by setting an empty value (`''`, `null` or `undefined`).
* Prefixes show in the order each source set one; a source that clears
* and sets again moves to the end.
*/
var useBrowserTabTitleStore = defineStore("browserTabTitle", () => {
	const prefixes = shallowRef(/* @__PURE__ */ new Map());
	const prefix = computed(() => [...prefixes.value.values()].map((text) => `[${text}] `).join(""));
	function setPrefix(source, text) {
		const current = prefixes.value.get(source);
		if (!text ? current === void 0 : current === text) return;
		const next = new Map(prefixes.value);
		if (!text) next.delete(source);
		else next.set(source, text);
		prefixes.value = next;
	}
	return {
		prefix,
		setPrefix
	};
});
export { cursorEdgeClass as a, topSafeInset as c, clampSpotlightRect as i, unionRect as l, useWorkflowTabActivityStore as n, hitRegionPath as o, clampSpotlight as r, noTargetCardLeft as s, useBrowserTabTitleStore as t };
