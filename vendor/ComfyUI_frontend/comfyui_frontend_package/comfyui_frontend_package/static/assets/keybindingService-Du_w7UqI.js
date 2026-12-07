import "./rolldown-runtime-BRpiWFbD.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { i as KeyComboImpl, n as useKeybindingStore, r as KeybindingImpl, t as useCommandStore } from "./commandStore-BYM_Opso.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as isModalOpen } from "./modalUtil-1eYp9pIi.js";
import { r as CORE_KEYBINDINGS, t as consultEscapeOverride } from "./escapeOverride-BbdodeR_.js";
// src/platform/keybindings/keybindingService.ts
function isExcludedFromDistribution(keybinding) {
	return false;
}
function useKeybindingService() {
	const keybindingStore = useKeybindingStore();
	const commandStore = useCommandStore();
	const settingStore = useSettingStore();
	const dialogStore = useDialogStore();
	function getExecutableKeybinding(keyCombo) {
		const keybinding = keybindingStore.getKeybinding(keyCombo);
		return keybinding && commandStore.isRegistered(keybinding.commandId) ? keybinding : void 0;
	}
	function executeCanvasKeybinding(event) {
		if (event.type !== "keydown" || event.repeat) return false;
		if (isModalOpen(dialogStore.dialogStack.length)) return false;
		const keybinding = getExecutableKeybinding(KeyComboImpl.fromEvent(event));
		if (keybinding?.targetElementId !== "graph-canvas-container") return false;
		commandStore.execute(keybinding.commandId);
		event.preventDefault();
		event.stopImmediatePropagation();
		return true;
	}
	async function keybindHandler(event) {
		const keyCombo = KeyComboImpl.fromEvent(event);
		if (keyCombo.isModifier) return;
		const target = event.composedPath()[0];
		if (event.key === "Escape" && target instanceof Element && target.closest("[role=\"menu\"], [role=\"menubar\"], [role=\"dialog\"]")) return;
		if (keyCombo.isReservedByTextInput && (target.tagName === "TEXTAREA" || target.tagName === "INPUT" || target.contentEditable === "true" || target.tagName === "SPAN" && target.classList.contains("property_value"))) return;
		const keybinding = getExecutableKeybinding(keyCombo);
		if (keybinding) {
			const targetElementId = keybinding.targetElementId === "graph-canvas" ? "graph-canvas-container" : keybinding.targetElementId;
			if (targetElementId) {
				if (!document.getElementById(targetElementId)?.contains(target)) return;
			}
			if (isModalOpen(dialogStore.dialogStack.length)) {
				if (keyCombo.ctrl) event.preventDefault();
				return;
			}
			if (event.key === "Escape" && consultEscapeOverride(event)) {
				if (!event.defaultPrevented) event.preventDefault();
				return;
			}
			event.preventDefault();
			if (event.repeat && keybinding.targetElementId === "graph-canvas-container") return;
			if ((/* @__PURE__ */ new Set([
				"Comfy.QueuePrompt",
				"Comfy.QueuePromptFront",
				"Comfy.QueueSelectedOutputNodes"
			])).has(keybinding.commandId)) await commandStore.execute(keybinding.commandId, { metadata: { trigger_source: "keybinding" } });
			else await commandStore.execute(keybinding.commandId);
			return;
		}
		if (event.ctrlKey || event.altKey || event.metaKey) return;
		if (event.key === "Escape") {
			const modals = document.querySelectorAll(".comfy-modal");
			for (const modal of modals) if (window.getComputedStyle(modal).getPropertyValue("display") !== "none") {
				modal.style.display = "none";
				break;
			}
			for (const d of document.querySelectorAll("dialog")) d.close();
		}
	}
	function registerCoreKeybindings() {
		for (const keybinding of CORE_KEYBINDINGS) {
			if (isExcludedFromDistribution(keybinding)) continue;
			keybindingStore.addDefaultKeybinding(new KeybindingImpl(keybinding));
		}
	}
	function registerUserKeybindings() {
		const unsetBindings = settingStore.get("Comfy.Keybinding.UnsetBindings");
		for (const keybinding of unsetBindings) {
			if (isExcludedFromDistribution(keybinding)) continue;
			keybindingStore.addUserUnsetKeybinding(new KeybindingImpl(keybinding));
		}
		const newBindings = settingStore.get("Comfy.Keybinding.NewBindings");
		for (const keybinding of newBindings) {
			if (isExcludedFromDistribution(keybinding)) continue;
			keybindingStore.addUserKeybinding(new KeybindingImpl(keybinding));
		}
	}
	async function persistUserKeybindings() {
		await settingStore.setMany({
			"Comfy.Keybinding.NewBindings": keybindingStore.getUserKeybindingValues(),
			"Comfy.Keybinding.UnsetBindings": keybindingStore.getUserUnsetKeybindingValues()
		});
	}
	return {
		executeCanvasKeybinding,
		keybindHandler,
		registerCoreKeybindings,
		registerUserKeybindings,
		persistUserKeybindings
	};
}
export { useKeybindingService as t };
