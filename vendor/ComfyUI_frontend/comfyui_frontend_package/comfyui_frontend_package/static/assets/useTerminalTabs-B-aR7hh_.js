import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Dt as withDirectives, Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, Nt as markRaw, P as computed, Pt as onScopeDispose, R as createElementBlock, U as createVNode, Zt as toDisplayString, ct as onUnmounted, m as storeToRefs, st as onMounted, ut as openBlock, w as vShow } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppSpinner_default } from "./AppSpinner-BRAmbZmL.js";
import { Xr as until, sr as useElementHover, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { n as api } from "./api-DTnuz4nY.js";
import { n as useExecutionStore } from "./executionStore-D0-Pdm1A.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { n as require_addon_fit, t as require_xterm } from "./vendor-xterm-D7dW41J2.js";
import { t as debounce } from "./debounce-D7FMHHPj.js";
import { t as electronAPI } from "./envUtil-DW0OJ5py.js";
import { t as cn } from "./src-BVoFnOlM.js";
// src/composables/bottomPanelTabs/useLogsTerminal.ts
/**
* Drives the built-in logs terminal: initial load, live `logs` stream, and
* full resync when the backend WebSocket reconnects (e.g., after a reboot).
*
* Listeners are registered synchronously so we cannot miss a `reconnected`
* event during the mount-time fetch/subscribe awaits. In-flight fetches are
* tied to AbortControllers so that:
*   - rapid double-reconnects don't interleave writes / double-subscribe
*   - unmount mid-fetch never writes to a disposed terminal
*/
function useLogsTerminal(terminal) {
	const { t } = useI18n();
	const errorMessage = ref("");
	const loading = ref(true);
	let mountController;
	let resyncController;
	const writeEntries = (entries) => {
		terminal.value?.write(entries.map((e) => e.m).join(""));
	};
	const resyncLogs = async () => {
		mountController?.abort();
		resyncController?.abort();
		const controller = new AbortController();
		resyncController = controller;
		const { signal } = controller;
		const isAborted = () => signal.aborted;
		try {
			const logs = await api.getRawLogs();
			if (signal.aborted || !terminal.value) return;
			terminal.value.reset();
			writeEntries(logs.entries);
			terminal.value.scrollToBottom();
			await api.subscribeLogs(true);
			if (isAborted()) return;
			errorMessage.value = "";
			loading.value = false;
		} catch (err) {
			if (signal.aborted) return;
			console.error("Error resyncing logs after reconnect", err);
			errorMessage.value = t("logsTerminal.resyncError");
		}
	};
	useEventListener(api, "logs", (e) => {
		writeEntries(e.detail.entries);
	});
	useEventListener(api, "reconnected", () => {
		resyncLogs();
	});
	onMounted(async () => {
		if (!terminal.value) await until(terminal).toBeTruthy();
		const controller = new AbortController();
		mountController = controller;
		const { signal } = controller;
		const isAborted = () => signal.aborted;
		try {
			const logs = await api.getRawLogs();
			if (signal.aborted || !terminal.value) return;
			writeEntries(logs.entries);
		} catch (err) {
			if (signal.aborted) return;
			console.error("Error loading logs", err);
			errorMessage.value = t("logsTerminal.loadError");
			loading.value = false;
			return;
		}
		const { clientId } = storeToRefs(useExecutionStore());
		if (!clientId.value) await until(clientId).not.toBeNull();
		if (isAborted()) return;
		try {
			await api.subscribeLogs(true);
		} catch (err) {
			if (isAborted()) return;
			console.error("Error subscribing to logs", err);
		}
		if (!isAborted()) loading.value = false;
	});
	onScopeDispose(() => {
		mountController?.abort();
		resyncController?.abort();
		if (!api.clientId) return;
		api.subscribeLogs(false).catch((err) => {
			console.error("Error unsubscribing from logs", err);
		});
	});
	return {
		errorMessage,
		loading
	};
}
// src/composables/bottomPanelTabs/useTerminal.ts
var import_addon_fit = require_addon_fit();
var import_xterm = require_xterm();
function useTerminal(element) {
	const fitAddon = new import_addon_fit.FitAddon();
	const terminal = markRaw(new import_xterm.Terminal({
		convertEol: true,
		theme: void 0
	}));
	terminal.loadAddon(fitAddon);
	terminal.attachCustomKeyEventHandler((event) => {
		if (event.type === "keydown" && (event.ctrlKey || event.metaKey) && (event.key === "c" && terminal.hasSelection() || event.key === "v")) return false;
		return true;
	});
	onMounted(async () => {
		if (element.value) terminal.open(element.value);
	});
	onUnmounted(() => {
		terminal.dispose();
	});
	return {
		terminal,
		useAutoSize({ root, autoRows = true, autoCols = true, minCols = Number.NEGATIVE_INFINITY, minRows = Number.NEGATIVE_INFINITY, onResize }) {
			const ensureValidRows = (rows) => {
				if (rows == null || isNaN(rows)) return (root.value?.clientHeight ?? 80) / 20;
				return rows;
			};
			const ensureValidCols = (cols) => {
				if (cols == null || isNaN(cols)) return (root.value?.clientWidth ?? 80) / 8;
				return cols;
			};
			const resize = () => {
				const dims = fitAddon.proposeDimensions();
				terminal.resize(Math.max(autoCols ? ensureValidCols(dims?.cols) : terminal.cols, minCols), Math.max(autoRows ? ensureValidRows(dims?.rows) : terminal.rows, minRows));
				onResize?.();
			};
			const resizeObserver = new ResizeObserver(debounce(resize, 25));
			onMounted(async () => {
				if (root.value) {
					resizeObserver.observe(root.value);
					resize();
				}
			});
			onUnmounted(() => {
				resizeObserver.disconnect();
			});
			return { resize };
		}
	};
}
// src/components/bottomPanel/tabs/terminal/BaseTerminal.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "size-full rounded-none p-2 [&_.xterm]:overflow-x-auto [&_.xterm]:overflow-y-hidden [&_.xterm-screen]:overflow-hidden [&_.xterm-screen]:bg-neutral-900" };
// src/components/bottomPanel/tabs/terminal/BaseTerminal.vue
var BaseTerminal_default = /* @__PURE__ */ defineComponent({
	__name: "BaseTerminal",
	emits: ["created", "unmounted"],
	setup(__props, { emit: __emit }) {
		const { t } = useI18n();
		const emit = __emit;
		const terminalEl = ref();
		const rootEl = ref();
		const hasSelection = ref(false);
		const isHovered = useElementHover(rootEl);
		const terminalData = useTerminal(terminalEl);
		emit("created", terminalData, ref(rootEl));
		const { terminal } = terminalData;
		let selectionDisposable;
		const tooltipText = computed(() => {
			return hasSelection.value ? t("serverStart.copySelectionTooltip") : t("serverStart.copyAllTooltip");
		});
		const handleCopy = async () => {
			const existingSelection = terminal.getSelection();
			const shouldSelectAll = !existingSelection;
			if (shouldSelectAll) terminal.selectAll();
			const selectedText = shouldSelectAll ? terminal.getSelection() : existingSelection;
			if (selectedText) {
				await navigator.clipboard.writeText(selectedText);
				if (shouldSelectAll) terminal.clearSelection();
			}
		};
		onMounted(() => {
			selectionDisposable = terminal.onSelectionChange(() => {
				hasSelection.value = terminal.hasSelection();
			});
		});
		onUnmounted(() => {
			selectionDisposable?.dispose();
			emit("unmounted");
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				ref_key: "rootEl",
				ref: rootEl,
				"data-testid": "terminal-root",
				class: "relative size-full overflow-hidden bg-neutral-900"
			}, [createBaseVNode("div", _hoisted_1$1, [createBaseVNode("div", {
				ref_key: "terminalEl",
				ref: terminalEl,
				"data-testid": "terminal-host",
				class: "h-full"
			}, null, 512)]), createVNode(unref(Button_default), {
				tooltip: tooltipText.value,
				"tooltip-side": "left",
				"data-testid": "terminal-copy-button",
				variant: "secondary",
				size: "sm",
				class: normalizeClass(unref(cn)("absolute top-2 right-8 transition-opacity", { "pointer-events-none opacity-0 select-none": !unref(isHovered) })),
				"aria-label": tooltipText.value,
				onClick: handleCopy
			}, {
				default: withCtx(() => [..._cache[0] || (_cache[0] = [createBaseVNode("i", { class: "icon-[lucide--copy]" }, null, -1)])]),
				_: 1
			}, 8, [
				"tooltip",
				"class",
				"aria-label"
			])], 512);
		};
	}
});
// src/components/bottomPanel/tabs/terminal/LogsTerminal.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "relative size-full" };
var _hoisted_2 = {
	key: 0,
	"data-testid": "terminal-error-message",
	class: "p-4 text-center"
};
// src/components/bottomPanel/tabs/terminal/LogsTerminal.vue
var LogsTerminal_default = /* @__PURE__ */ defineComponent({
	__name: "LogsTerminal",
	setup(__props) {
		const terminal = shallowRef();
		const { errorMessage, loading } = useLogsTerminal(terminal);
		const terminalCreated = ({ terminal: instance, useAutoSize }, root) => {
			useAutoSize({
				root,
				autoRows: true,
				autoCols: true,
				minCols: 80
			});
			terminal.value = instance;
		};
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [unref(errorMessage) ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(unref(errorMessage)), 1)) : unref(loading) ? (openBlock(), createBlock(AppSpinner_default, {
				key: 1,
				"data-testid": "terminal-loading-spinner",
				class: "absolute inset-0 z-10 m-auto size-8"
			})) : createCommentVNode("", true), withDirectives(createVNode(BaseTerminal_default, { onCreated: terminalCreated }, null, 512), [[vShow, !unref(loading) && !unref(errorMessage)]])]);
		};
	}
});
// src/components/bottomPanel/tabs/terminal/CommandTerminal.vue
var CommandTerminal_default = /* @__PURE__ */ defineComponent({
	__name: "CommandTerminal",
	setup(__props) {
		const terminalCreated = ({ terminal, useAutoSize }, root) => {
			const terminalApi = electronAPI().Terminal;
			let offData;
			let offOutput;
			useAutoSize({
				root,
				autoRows: true,
				autoCols: true,
				onResize: async () => {
					if (!terminal.element?.offsetParent) return;
					await terminalApi.resize(terminal.cols, terminal.rows);
				}
			});
			onMounted(async () => {
				offData = terminal.onData(async (message) => {
					await terminalApi.write(message);
				});
				offOutput = terminalApi.onOutput((message) => {
					terminal.write(message);
				});
				const restore = await terminalApi.restore();
				setTimeout(() => {
					if (restore.buffer.length) {
						terminal.resize(restore.size.cols, restore.size.rows);
						terminal.write(restore.buffer.join(""));
					}
				}, 500);
			});
			onUnmounted(() => {
				offData?.dispose();
				offOutput?.();
			});
		};
		return (_ctx, _cache) => {
			return openBlock(), createBlock(BaseTerminal_default, { onCreated: terminalCreated });
		};
	}
});
// src/composables/bottomPanelTabs/useTerminalTabs.ts
function useLogsTerminalTab() {
	return {
		id: "logs-terminal",
		title: "Logs",
		titleKey: "g.logs",
		component: markRaw(LogsTerminal_default),
		type: "vue"
	};
}
function useCommandTerminalTab() {
	return {
		id: "command-terminal",
		title: "Terminal",
		titleKey: "g.terminal",
		component: markRaw(CommandTerminal_default),
		type: "vue"
	};
}
export { useCommandTerminalTab, useLogsTerminalTab };
