import "./rolldown-runtime-BRpiWFbD.js";
import { Yr as tryOnScopeDispose } from "./vendor-reka-ui-CdjMsLQH.js";
import { l as cloneDeep } from "./iteratee-mbu4VF3U.js";
import { t as isEqual } from "./isEqual-7EiYd8jm.js";
import { P as computed, tt as nextTick } from "./vendor-vue-core-xxWoVcO6.js";
import { m as useWidgetHistoryStore } from "./workflowStore-m2IvrHtU.js";
// src/composables/useWidgetValueHistory.ts
function useWidgetValueHistory({ scope, read, apply }) {
	const store = useWidgetHistoryStore();
	let committed = cloneDeep(read());
	function baseline(target) {
		const shared = target ? store.baselineOf(target) : void 0;
		return shared ? shared.value : committed;
	}
	function adopt(target, value) {
		committed = cloneDeep(value);
		if (target) store.setBaseline(target, value);
	}
	function syncBaseline() {
		adopt(scope(), read());
	}
	function discardHistory() {
		const target = scope();
		if (target) store.forget(target);
		adopt(target, read());
	}
	function commit(mergeKey) {
		const target = scope();
		const current = read();
		const previous = baseline(target);
		if (isEqual(current, previous)) return;
		if (target) store.record(target, previous, mergeKey);
		adopt(target, current);
	}
	function travel(take) {
		const target = scope();
		const step = target ? take(target, read()) : void 0;
		if (!step) return;
		apply(step.value);
		adopt(target, step.value);
		nextTick(syncBaseline);
	}
	function undo() {
		travel(store.undo);
	}
	function redo() {
		travel(store.redo);
	}
	const canUndo = computed(() => {
		const target = scope();
		return !!target && store.canUndo(target);
	});
	const canRedo = computed(() => {
		const target = scope();
		return !!target && store.canRedo(target);
	});
	tryOnScopeDispose(store.registerTraveler({
		scope,
		canTravel: (direction) => direction === "undo" ? canUndo.value : canRedo.value,
		travel: (direction) => direction === "undo" ? undo() : redo()
	}));
	return {
		canUndo,
		canRedo,
		commit,
		syncBaseline,
		discardHistory,
		undo,
		redo
	};
}
export { useWidgetValueHistory as t };
