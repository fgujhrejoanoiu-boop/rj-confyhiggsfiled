import "./rolldown-runtime-BRpiWFbD.js";
import { Lt as ref, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
// src/types/toastId.ts
var lastToastId = 0;
function createToastId() {
	lastToastId += 1;
	return lastToastId;
}
// src/components/ui/toast/toastStore.ts
var isAction = (candidate) => typeof candidate === "object" && candidate !== null && "label" in candidate && typeof candidate.label === "string" && "onClick" in candidate && typeof candidate.onClick === "function";
function toActions(options) {
	const supplied = [options.action];
	if (Array.isArray(options.actions)) supplied.push(...options.actions);
	return supplied.filter(isAction);
}
var useToast = defineStore("toast", () => {
	const toasts = ref([]);
	const held = ref(false);
	const closedByUser = /* @__PURE__ */ new Set();
	function add(kind, title, options = {}) {
		const id = options.id ?? createToastId();
		toasts.value = [...toasts.value.filter((toast) => toast.id !== id), {
			actions: toActions(options),
			closable: options.closable ?? true,
			description: options.description,
			duration: options.duration ?? Number.POSITIVE_INFINITY,
			id,
			instance: Symbol(),
			kind,
			title
		}];
		return id;
	}
	function success(title, options) {
		return add("success", title, options);
	}
	function error(title, options) {
		return add("error", title, options);
	}
	function info(title, options) {
		return add("info", title, options);
	}
	function warning(title, options) {
		return add("warning", title, options);
	}
	function loading(title, options) {
		return add("loading", title, options);
	}
	/** Changes a shown toast's text in place, without showing it again. */
	function update(id, changes) {
		toasts.value = toasts.value.map((toast) => toast.id === id ? {
			...toast,
			...changes
		} : toast);
	}
	function dismiss(id) {
		const remaining = toasts.value.filter((toast) => toast.id !== id);
		const removed = remaining.length < toasts.value.length;
		toasts.value = remaining;
		return removed;
	}
	function close(id) {
		closedByUser.add(id);
		return dismiss(id);
	}
	function takeClosedByUser(id) {
		return closedByUser.delete(id);
	}
	function dismissAll() {
		toasts.value = [];
	}
	return {
		held,
		toasts,
		success,
		error,
		info,
		warning,
		loading,
		update,
		dismiss,
		close,
		takeClosedByUser,
		dismissAll
	};
});
export { createToastId as n, useToast as t };
