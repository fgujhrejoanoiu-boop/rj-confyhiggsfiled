import { r as __name } from "./rolldown-runtime-BRpiWFbD.js";
import { Q as useSettingsDialog } from "./dialogService-BYfPDCyq.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as useCommandStore } from "./commandStore-BYM_Opso.js";
import { n as api, p as extractWorkflow } from "./api-DTnuz4nY.js";
import { t as $el$1 } from "./utils-B4_8RL17.js";
import { r as isGraphLoadFailurePresented } from "./vintageClipboard-D0Ae8QLN.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
// src/platform/workflow/core/types/formats.ts
/**
* Supported workflow file formats organized by type category
*/
/**
* All supported image formats that can contain workflow data
*/
var IMAGE_WORKFLOW_FORMATS = {
	extensions: [
		".png",
		".webp",
		".svg",
		".avif"
	],
	mimeTypes: [
		"image/png",
		"image/webp",
		"image/svg+xml",
		"image/avif"
	]
};
/**
* All supported audio formats that can contain workflow data
*/
var AUDIO_WORKFLOW_FORMATS = {
	extensions: [
		".mp3",
		".ogg",
		".flac"
	],
	mimeTypes: [
		"audio/mpeg",
		"audio/ogg",
		"audio/flac",
		"audio/x-flac"
	]
};
/**
* All supported video formats that can contain workflow data
*/
var VIDEO_WORKFLOW_FORMATS = {
	extensions: [
		".mp4",
		".mov",
		".m4v",
		".webm",
		".mkv"
	],
	mimeTypes: [
		"video/mp4",
		"video/quicktime",
		"video/x-m4v",
		"video/webm",
		"video/x-matroska",
		"video/matroska"
	]
};
/**
* All supported 3D model formats that can contain workflow data
*/
var MODEL_WORKFLOW_FORMATS = {
	extensions: [".glb"],
	mimeTypes: ["model/gltf-binary"]
};
/**
* All supported data formats that directly contain workflow data
*/
var DATA_WORKFLOW_FORMATS = {
	extensions: [
		".json",
		".latent",
		".safetensors"
	],
	mimeTypes: ["application/json"]
};
/**
* Combines all supported formats into a single object
*/
var ALL_WORKFLOW_FORMATS = {
	extensions: [
		...IMAGE_WORKFLOW_FORMATS.extensions,
		...AUDIO_WORKFLOW_FORMATS.extensions,
		...VIDEO_WORKFLOW_FORMATS.extensions,
		...MODEL_WORKFLOW_FORMATS.extensions,
		...DATA_WORKFLOW_FORMATS.extensions
	],
	mimeTypes: [
		...IMAGE_WORKFLOW_FORMATS.mimeTypes,
		...AUDIO_WORKFLOW_FORMATS.mimeTypes,
		...VIDEO_WORKFLOW_FORMATS.mimeTypes,
		...MODEL_WORKFLOW_FORMATS.mimeTypes,
		...DATA_WORKFLOW_FORMATS.mimeTypes
	]
};
/**
* Generate a comma-separated accept string for file inputs
* Combines all extensions and mime types
*/
var WORKFLOW_ACCEPT_STRING = [...ALL_WORKFLOW_FORMATS.extensions, ...ALL_WORKFLOW_FORMATS.mimeTypes].join(",");
// src/platform/queue/legacy/ComfyList.ts
var ComfyList = class {
	app;
	host;
	_type;
	_text;
	_reverse;
	element;
	button;
	constructor(app, host, text, type, reverse) {
		this.app = app;
		this.host = host;
		this._text = text;
		this._type = type || text.toLowerCase();
		this._reverse = reverse || false;
		this.element = $el$1("div.comfy-list");
		this.element.style.display = "none";
		console.warn("[ComfyUI] The legacy queue/history menu is deprecated. Core functionality in this menu may break at any time. Issues and feature requests related to the legacy menu will not be addressed. To switch to the new menu: Settings → search \"Use new menu\" → change from \"Disabled\" to \"Top\".");
	}
	get visible() {
		return this.element.style.display !== "none";
	}
	async load() {
		const items = this._type === "history" ? { history: await api.getHistory() } : await api.getQueue().then(({ Running, Pending }) => ({
			Running,
			Pending
		}));
		this.element.replaceChildren(...Object.entries(items).flatMap(([section, sectionItems]) => [$el$1("h4", { textContent: section }), $el$1("div.comfy-list-items", (this._reverse ? sectionItems.reverse() : sectionItems).map((item) => {
			const removeAction = section === "Running" ? {
				name: "Cancel",
				cb: () => api.interrupt(item.id)
			} : {
				name: "Delete",
				cb: () => api.deleteItem(this._type, item.id)
			};
			return $el$1("div", { textContent: item.priority + ": " }, [$el$1("button", {
				textContent: "Load",
				onclick: async () => {
					const job = await api.getJobDetail(item.id);
					if (!job) return;
					const workflow = await extractWorkflow(job);
					if (await this.app.loadGraphData(workflow, true, false, null, { initiator: "user" }) === false) return;
					if ("outputs" in job && job.outputs) this.host.restoreOutputs(job.outputs);
				}
			}), $el$1("button", {
				textContent: removeAction.name,
				onclick: async () => {
					await removeAction.cb();
					await this.update();
				}
			})]);
		}))]), $el$1("div.comfy-list-actions", [$el$1("button", {
			textContent: "Clear " + this._text,
			onclick: async () => {
				await api.clearItems(this._type);
				await this.load();
			}
		}), $el$1("button", {
			textContent: "Refresh",
			onclick: () => this.load()
		})]));
	}
	async update() {
		if (this.visible) await this.load();
	}
	async show() {
		this.element.style.display = "block";
		if (this.button) this.button.textContent = "Close";
		await this.load();
	}
	hide() {
		this.element.style.display = "none";
		if (this.button) this.button.textContent = "View " + this._text;
	}
	toggle() {
		if (this.visible) {
			this.hide();
			return false;
		} else {
			this.show();
			return true;
		}
	}
};
// src/platform/queue/runtime/legacyAutoQueue.ts
function setupLegacyAutoQueue(state, signal) {
	api.addEventListener("autoQueueGraphChanged", () => {
		if (state.autoQueueMode === "change" && state.autoQueueEnabled) {
			if (state.lastQueueSize === 0) {
				state.graphHasChanged = false;
				state.app.queuePrompt(0, state.batchCount, { intent: { trigger_source: "auto_queue" } });
			} else state.graphHasChanged = true;
		}
	}, { signal });
}
function updateLegacyAutoQueueStatus(state, queueRemaining) {
	if (state.lastQueueSize != 0 && queueRemaining == 0 && state.autoQueueEnabled && (state.autoQueueMode === "instant" || state.graphHasChanged) && !state.app.lastExecutionError) {
		state.app.queuePrompt(0, state.batchCount, { intent: { trigger_source: "auto_queue" } });
		state.graphHasChanged = false;
		state.lastQueueSize = queueRemaining + state.batchCount;
	} else state.lastQueueSize = queueRemaining;
}
// src/scripts/ui/dialog.ts
var ComfyDialog$1 = class extends EventTarget {
	static {
		__name(this, "ComfyDialog");
	}
	element;
	textElement;
	_buttons;
	constructor(type = "div", buttons = null) {
		super();
		this._buttons = buttons;
		this.element = $el$1(type + ".comfy-modal", { parent: document.body }, [$el$1("div.comfy-modal-content", [$el$1("p", { $: (p) => this.textElement = p }), ...this.createButtons()])]);
	}
	createButtons() {
		return this._buttons ?? [$el$1("button", {
			type: "button",
			textContent: "Close",
			onclick: () => this.close()
		})];
	}
	close() {
		this.element.style.display = "none";
	}
	show(html) {
		if (typeof html === "string") this.textElement.innerHTML = html;
		else this.textElement.replaceChildren(...html instanceof Array ? html : [html]);
		this.element.style.display = "flex";
	}
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.dialog = window.comfyAPI.dialog || {};
window.comfyAPI.dialog.ComfyDialog = ComfyDialog$1;
// src/scripts/ui/settings.ts
function saveSetting(id, value) {
	useSettingStore().set(id, value).catch((err) => {
		useToast().warning(t("toastMessages.errorSaveSetting", {
			err: getErrorMessage(err) ?? t("g.unknownError"),
			id
		}));
	});
}
var ComfySettingsDialog = class extends ComfyDialog$1 {
	dispatchChange(id, value, oldValue) {
		this.dispatchEvent(new CustomEvent(id + ".change", { detail: {
			value,
			oldValue
		} }));
	}
	/**
	* @deprecated Use `settingStore.settingValues` instead.
	*/
	get settingsValues() {
		return useSettingStore().settingValues;
	}
	/**
	* @deprecated Use `settingStore.settingsById` instead.
	*/
	get settingsLookup() {
		return useSettingStore().settingsById;
	}
	/**
	* @deprecated Use `settingStore.settingsById` instead.
	*/
	get settingsParamLookup() {
		return useSettingStore().settingsById;
	}
	/**
	* @deprecated Use `settingStore.get` instead.
	*/
	getSettingValue(id, defaultValue) {
		if (defaultValue !== void 0) console.warn(`Parameter defaultValue is deprecated. The default value in settings definition will be used instead.`);
		return useSettingStore().get(id);
	}
	/**
	* @deprecated Use `settingStore.getDefaultValue` instead.
	*/
	getSettingDefaultValue(id) {
		return useSettingStore().getDefaultValue(id);
	}
	/**
	* @deprecated Use `settingStore.set` instead.
	*/
	async setSettingValueAsync(id, value) {
		await useSettingStore().set(id, value);
	}
	/**
	* @deprecated Use `settingStore.set` instead.
	*/
	setSettingValue(id, value) {
		saveSetting(id, value);
	}
	/**
	* @deprecated Deprecated for external callers/extensions. Use
	* `ComfyExtension.settings` field instead.
	*
	* Example:
	* ```ts
	* app.registerExtension({
	*   name: 'My Extension',
	*   settings: [
	*     {
	*       id: 'My.Setting',
	*       name: 'My Setting',
	*       type: 'text',
	*       defaultValue: 'Hello, world!'
	*     }
	*   ]
	* })
	* ```
	*/
	addSetting(params) {
		const settingStore = useSettingStore();
		settingStore.addExtensionSetting(params);
		return {
			get value() {
				return settingStore.get(params.id);
			},
			set value(v) {
				saveSetting(params.id, v);
			}
		};
	}
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.settings = window.comfyAPI.settings || {};
window.comfyAPI.settings.ComfySettingsDialog = ComfySettingsDialog;
// src/scripts/ui/toggleSwitch.ts
/**
* Creates a toggle switch element
*/
function toggleSwitch(name, items, e) {
	const onChange = e?.onChange;
	const switchItems = items.map((item) => typeof item === "string" ? {
		text: item,
		value: item
	} : {
		...item,
		value: item.value ?? item.text
	});
	const initialIndex = Math.max(switchItems.findLastIndex((item) => item.selected), 0);
	let selectedIndex;
	function updateSelected(index) {
		if (selectedIndex != null) elements[selectedIndex].classList.remove("comfy-toggle-selected");
		onChange?.({
			item: switchItems[index],
			prev: selectedIndex == null ? void 0 : switchItems[selectedIndex]
		});
		selectedIndex = index;
		elements[selectedIndex].classList.add("comfy-toggle-selected");
	}
	const elements = switchItems.map((item, i) => $el$1("label", {
		textContent: item.text,
		title: item.tooltip ?? ""
	}, $el$1("input", {
		name,
		type: "radio",
		value: item.value,
		checked: i === initialIndex,
		onchange: () => {
			updateSelected(i);
		}
	})));
	const container = $el$1("div.comfy-toggle-switch", elements);
	updateSelected(initialIndex);
	return container;
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.toggleSwitch = window.comfyAPI.toggleSwitch || {};
window.comfyAPI.toggleSwitch.toggleSwitch = toggleSwitch;
// src/scripts/ui.ts
var ComfyDialog = ComfyDialog$1;
var $el = $el$1;
function dragElement(dragEl, signal) {
	let posDiffX = 0;
	let posDiffY = 0;
	let posStartX = 0;
	let posStartY = 0;
	let newPosX = 0;
	let newPosY = 0;
	const dragHandle = dragEl.querySelector(".drag-handle");
	if (dragHandle) dragHandle.onmousedown = dragMouseDown;
	else dragEl.onmousedown = dragMouseDown;
	const resizeObserver = new ResizeObserver(() => {
		ensureInBounds();
	});
	resizeObserver.observe(dragEl);
	signal.addEventListener("abort", () => {
		resizeObserver.disconnect();
		if (document.onmousemove === elementDrag) closeDragElement();
	});
	function ensureInBounds() {
		try {
			newPosX = Math.min(document.body.clientWidth - dragEl.clientWidth, Math.max(0, dragEl.offsetLeft));
			newPosY = Math.min(document.body.clientHeight - dragEl.clientHeight, Math.max(0, dragEl.offsetTop));
			positionElement();
		} catch {
			return;
		}
	}
	function positionElement() {
		if (dragEl.style.display === "none") return;
		const halfWidth = document.body.clientWidth / 2;
		if (newPosX + dragEl.clientWidth / 2 > halfWidth) {
			dragEl.style.left = "unset";
			dragEl.style.right = document.body.clientWidth - newPosX - dragEl.clientWidth + "px";
		} else {
			dragEl.style.left = newPosX + "px";
			dragEl.style.right = "unset";
		}
		dragEl.style.top = newPosY + "px";
		dragEl.style.bottom = "unset";
		if (savePos) safeLocalStorage.setItem("Comfy.MenuPosition", JSON.stringify({
			x: dragEl.offsetLeft,
			y: dragEl.offsetTop
		}));
	}
	function restorePos() {
		let pos;
		try {
			const posString = safeLocalStorage.getItem("Comfy.MenuPosition");
			if (!posString) return;
			pos = JSON.parse(posString);
		} catch {
			return;
		}
		newPosX = pos.x;
		newPosY = pos.y;
		positionElement();
		ensureInBounds();
	}
	let savePos = false;
	restorePos();
	savePos = true;
	function dragMouseDown(e) {
		e.preventDefault();
		posStartX = e.clientX;
		posStartY = e.clientY;
		document.onmouseup = closeDragElement;
		document.onmousemove = elementDrag;
	}
	function elementDrag(e) {
		e.preventDefault();
		dragEl.classList.add("comfy-menu-manual-pos");
		posDiffX = e.clientX - posStartX;
		posDiffY = e.clientY - posStartY;
		posStartX = e.clientX;
		posStartY = e.clientY;
		newPosX = Math.min(document.body.clientWidth - dragEl.clientWidth, Math.max(0, dragEl.offsetLeft + posDiffX));
		newPosY = Math.min(document.body.clientHeight - dragEl.clientHeight, Math.max(0, dragEl.offsetTop + posDiffY));
		positionElement();
	}
	window.addEventListener("resize", () => {
		ensureInBounds();
	}, { signal });
	function closeDragElement() {
		document.onmouseup = null;
		document.onmousemove = null;
	}
	return restorePos;
}
var ComfyUI = class {
	app;
	host;
	dialog;
	settings;
	batchCount;
	lastQueueSize;
	queue;
	history;
	autoQueueMode = "";
	graphHasChanged = false;
	autoQueueEnabled = false;
	menuContainer = document.createElement("div");
	queueSize = document.createElement("span");
	restoreMenuPosition = () => {};
	loadFile = () => {};
	lifetime = new AbortController();
	fileInput;
	constructor(app, host) {
		this.app = app;
		this.host = host;
		this.dialog = new ComfyDialog();
		this.settings = new ComfySettingsDialog();
		this.batchCount = 1;
		this.lastQueueSize = 0;
		this.queue = new ComfyList(app, host, "Queue");
		this.history = new ComfyList(app, host, "History", "history", true);
		api.addEventListener("status", () => {
			this.queue.update();
			this.history.update();
		}, { signal: this.lifetime.signal });
		this.setup(document.body);
	}
	/** Removes the legacy menu and dialogs and stops their listeners. */
	dispose() {
		this.lifetime.abort();
		this.dialog.element.remove();
		this.settings.element.remove();
		this.fileInput?.remove();
		this.menuContainer.remove();
	}
	setup(containerElement) {
		const fileInput = $el("input", {
			id: "comfy-file-input",
			dataset: { testid: "comfy-file-input" },
			type: "file",
			accept: WORKFLOW_ACCEPT_STRING,
			style: { display: "none" },
			parent: document.body,
			onchange: async () => {
				const file = fileInput.files?.[0];
				if (file) try {
					await this.app.handleFile(file, "file_button", { initiator: "user" });
				} catch (error) {
					console.error("Failed to load file:", error);
					if (!isGraphLoadFailurePresented(error)) this.app.showErrorOnFileLoad(file);
				} finally {
					fileInput.value = "";
				}
			}
		});
		this.fileInput = fileInput;
		this.loadFile = () => fileInput.click();
		const autoQueueModeEl = toggleSwitch("autoQueueMode", [{
			text: "instant",
			tooltip: "A new prompt will be queued as soon as the queue reaches 0"
		}, {
			text: "change",
			tooltip: "A new prompt will be queued when the queue is at 0 and the graph is/has changed"
		}], { onChange: (value) => {
			this.autoQueueMode = value.item.value;
		} });
		autoQueueModeEl.style.display = "none";
		setupLegacyAutoQueue(this, this.lifetime.signal);
		this.menuContainer = $el("div.comfy-menu.no-drag", { parent: containerElement }, [
			$el("div.drag-handle.comfy-menu-header", { style: {
				overflow: "hidden",
				position: "relative",
				width: "100%",
				cursor: "default"
			} }, [
				$el("span.drag-handle"),
				$el("span.comfy-menu-queue-size", { $: (q) => this.queueSize = q }),
				$el("div.comfy-menu-actions", [$el("button.comfy-settings-btn", {
					textContent: "⚙️",
					onclick: () => {
						useSettingsDialog().show();
					}
				}), $el("button.comfy-close-menu-btn", {
					textContent: "×",
					onclick: () => {
						this.host.enterFocusMode();
					}
				})])
			]),
			$el("button.comfy-queue-btn", {
				id: "queue-button",
				textContent: "Queue Prompt",
				onclick: () => {
					const workflowQueueIntent = { trigger_source: "legacy_ui" };
					this.host.trackRunButton(workflowQueueIntent);
					useTelemetry()?.trackWorkflowExecution();
					this.app.queuePrompt(0, this.batchCount, { intent: workflowQueueIntent });
				}
			}),
			$el("div", {}, [$el("label", { innerHTML: "Extra options" }, [$el("input", {
				type: "checkbox",
				onchange: (event) => {
					const input = event.currentTarget;
					const extraOptions = document.getElementById("extraOptions");
					if (!(input instanceof HTMLInputElement) || !extraOptions) return;
					extraOptions.style.display = input.checked ? "block" : "none";
					this.batchCount = input.checked ? Number.parseInt(document.getElementById("batchCountInputRange").value) : 1;
					document.getElementById("autoQueueCheckbox").checked = false;
					this.autoQueueEnabled = false;
				}
			})])]),
			$el("div", {
				id: "extraOptions",
				style: {
					width: "100%",
					display: "none"
				}
			}, [$el("div", [
				$el("label", { innerHTML: "Batch count" }),
				$el("input", {
					id: "batchCountInputNumber",
					type: "number",
					value: this.batchCount,
					min: "1",
					style: {
						width: "35%",
						marginLeft: "0.4em"
					},
					oninput: (event) => {
						const input = event.currentTarget;
						if (!(input instanceof HTMLInputElement)) return;
						this.batchCount = Number(input.value);
						document.getElementById("batchCountInputRange").value = this.batchCount.toString();
					}
				}),
				$el("input", {
					id: "batchCountInputRange",
					type: "range",
					min: "1",
					max: "100",
					value: this.batchCount,
					oninput: (event) => {
						const input = event.currentTarget;
						if (!(input instanceof HTMLInputElement)) return;
						this.batchCount = Number(input.value);
						document.getElementById("batchCountInputNumber").value = input.value;
					}
				})
			]), $el("div", [
				$el("label", {
					for: "autoQueueCheckbox",
					innerHTML: "Auto Queue"
				}),
				$el("input", {
					id: "autoQueueCheckbox",
					type: "checkbox",
					checked: false,
					title: "Automatically queue prompt when the queue size hits 0",
					onchange: (event) => {
						const input = event.currentTarget;
						if (!(input instanceof HTMLInputElement)) return;
						this.autoQueueEnabled = input.checked;
						autoQueueModeEl.style.display = this.autoQueueEnabled ? "" : "none";
					}
				}),
				autoQueueModeEl
			])]),
			$el("div.comfy-menu-btns", [
				$el("button", {
					id: "queue-front-button",
					textContent: "Queue Front",
					onclick: () => {
						const workflowQueueIntent = { trigger_source: "legacy_ui" };
						this.host.trackRunButton(workflowQueueIntent);
						useTelemetry()?.trackWorkflowExecution();
						this.app.queuePrompt(-1, this.batchCount, { intent: workflowQueueIntent });
					}
				}),
				$el("button", {
					$: (b) => this.queue.button = b,
					id: "comfy-view-queue-button",
					textContent: "View Queue",
					onclick: () => {
						this.history.hide();
						this.queue.toggle();
					}
				}),
				$el("button", {
					$: (b) => this.history.button = b,
					id: "comfy-view-history-button",
					textContent: "View History",
					onclick: () => {
						this.queue.hide();
						this.history.toggle();
					}
				})
			]),
			this.queue.element,
			this.history.element,
			$el("button", {
				id: "comfy-save-button",
				textContent: "Save",
				onclick: () => {
					useCommandStore().execute("Comfy.ExportWorkflow");
				}
			}),
			$el("button", {
				id: "comfy-dev-save-api-button",
				textContent: "Save (API Format)",
				style: {
					width: "100%",
					display: "none"
				},
				onclick: () => {
					useCommandStore().execute("Comfy.ExportWorkflowAPI");
				}
			}),
			$el("button", {
				id: "comfy-load-button",
				textContent: "Load",
				onclick: () => fileInput.click()
			}),
			$el("button", {
				id: "comfy-refresh-button",
				textContent: "Refresh",
				onclick: () => {
					this.app.refreshComboInNodes().catch(() => {});
				}
			}),
			$el("button", {
				id: "comfy-clipspace-button",
				textContent: "Clipspace",
				onclick: () => this.app.openClipspace()
			}),
			$el("button", {
				id: "comfy-clear-button",
				textContent: "Clear",
				onclick: () => {
					if (!useSettingStore().get("Comfy.ConfirmClear") || confirm("Clear workflow?")) {
						this.app.clean();
						this.host.resetView();
						api.dispatchCustomEvent("graphCleared");
					}
				}
			}),
			$el("button", {
				id: "comfy-load-default-button",
				textContent: "Load Default",
				onclick: async () => {
					if (!useSettingStore().get("Comfy.ConfirmClear") || confirm("Load default workflow?")) {
						this.host.resetView();
						await this.app.loadGraphData(void 0, true, true, null, { initiator: "user" });
					}
				}
			}),
			$el("button", {
				id: "comfy-reset-view-button",
				textContent: "Reset View",
				onclick: async () => {
					this.host.resetView();
				}
			})
		]);
		this.menuContainer.style.display = "none";
		this.restoreMenuPosition = dragElement(this.menuContainer, this.lifetime.signal);
		this.queueSize.textContent = "Queue size: X";
	}
	setStatus(status) {
		const queueRemaining = status?.exec_info?.queue_remaining;
		if (queueRemaining == null) return;
		this.queueSize.textContent = "Queue size: " + queueRemaining;
		updateLegacyAutoQueueStatus(this, queueRemaining);
	}
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.ui = window.comfyAPI.ui || {};
window.comfyAPI.ui.ComfyDialog = ComfyDialog;
window.comfyAPI.ui.$el = $el;
window.comfyAPI.ui.ComfyUI = ComfyUI;
export { ComfyUI as n, ComfyDialog$1 as r, ComfyDialog as t };
