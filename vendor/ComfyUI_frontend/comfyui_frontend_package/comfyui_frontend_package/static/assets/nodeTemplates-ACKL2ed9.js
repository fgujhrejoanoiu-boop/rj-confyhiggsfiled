import "./rolldown-runtime-BRpiWFbD.js";
import { t as downloadBlob } from "./downloadUtil-BdXvGyyC.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { kt as selectedCanvasNodes, lt as insertItems, ut as serializeItems } from "./litegraph-CwPlehmj.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { r as useDialogService } from "./dialogService-BYfPDCyq.js";
import { t as deserialiseAndCreate } from "./vintageClipboard-D0Ae8QLN.js";
import { t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
import { n as api } from "./api-DTnuz4nY.js";
import { n as zClipboardItems } from "./workflowSchema-B6huQDkk.js";
import { t as ComfyDialog } from "./ui-DbAoxcHu.js";
import { t as $el } from "./utils-B4_8RL17.js";
// src/extensions/core/nodeTemplates.ts
var id = "Comfy.NodeTemplates";
var file = "comfy.templates.json";
async function fetchTemplates() {
	try {
		const res = await api.getUserData(file);
		if (res.status === 200) {
			const body = await res.text();
			if (!body.trim()) return {
				ok: true,
				templates: []
			};
			return {
				ok: true,
				templates: JSON.parse(body) ?? []
			};
		}
		if (res.status === 404) return {
			ok: true,
			templates: []
		};
		return {
			ok: false,
			cause: `${res.status} ${res.statusText}`
		};
	} catch (cause) {
		return {
			ok: false,
			cause
		};
	}
}
var ManageTemplates = class extends ComfyDialog {
	templates = [];
	loading;
	writes = Promise.resolve();
	draggedEl;
	saveVisualCue;
	emptyImg;
	importInput;
	constructor() {
		super();
		this.loading = this.load();
		this.element.classList.add("comfy-manage-templates");
		this.element.dataset.testid = "manage-node-templates-dialog";
		this.draggedEl = null;
		this.saveVisualCue = null;
		this.emptyImg = new Image();
		this.emptyImg.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=";
		this.importInput = $el("input", {
			type: "file",
			accept: ".json",
			multiple: true,
			style: { display: "none" },
			parent: this.element,
			onchange: () => this.importAll()
		});
	}
	createButtons() {
		const btns = super.createButtons();
		btns[0].textContent = "Close";
		btns[0].onclick = () => {
			if (this.saveVisualCue) clearTimeout(this.saveVisualCue);
			this.close();
		};
		btns.unshift($el("button", {
			type: "button",
			textContent: "Export",
			onclick: () => this.exportAll()
		}));
		btns.unshift($el("button", {
			type: "button",
			textContent: "Import",
			onclick: () => {
				this.importInput.click();
			}
		}));
		return btns;
	}
	async load() {
		const result = await fetchTemplates();
		if (result.ok) {
			this.templates = result.templates;
			return true;
		}
		reportError(result.cause, {
			surface: "graph",
			errorType: "failure_loading_node_templates",
			tags: {
				failure_kind: "caught_unexpected",
				feature_area: "extensions",
				operation: "load",
				outcome: "recovered"
			},
			level: "error"
		});
		return false;
	}
	store(update = (templates) => templates) {
		this.writes = this.writes.then(() => this.write(update));
		return this.writes;
	}
	async write(update) {
		if (!await this.loading) {
			useToast().warning(t("toastMessages.failedToSaveNodeTemplates"), { description: t("nodeTemplates.notLoaded") });
			return;
		}
		const next = update(this.templates);
		const templates = JSON.stringify(next, void 0, 4);
		try {
			await api.storeUserData(file, templates, { stringify: false });
			this.templates = next;
		} catch (error) {
			console.error(error);
			useToast().warning(t("toastMessages.failedToSaveNodeTemplates"), { description: getErrorMessage(error) ?? t("g.unknownError") });
		}
	}
	async importAll() {
		for (const file of this.importInput.files ?? []) if (file.type === "application/json" || file.name.endsWith(".json")) {
			const reader = new FileReader();
			reader.onload = async () => {
				const importFile = JSON.parse(reader.result);
				if (importFile?.templates) {
					const imported = importFile.templates.filter((template) => template?.name && template.data);
					await this.store((templates) => [...templates, ...imported]);
				}
			};
			await reader.readAsText(file);
		}
		this.importInput.value = "";
		this.close();
	}
	exportAll() {
		if (this.templates.length == 0) {
			useToast().warning(t("toastMessages.noTemplatesToExport"));
			return;
		}
		const json = JSON.stringify({ templates: this.templates }, null, 2);
		const blob = new Blob([json], { type: "application/json" });
		downloadBlob("node_templates.json", blob);
	}
	show() {
		super.show($el("div", {}, this.templates.flatMap((t, i) => {
			let nameInput;
			return [$el("div", {
				dataset: { id: i.toString() },
				className: "templateManagerRow",
				style: {
					display: "grid",
					gridTemplateColumns: "1fr auto",
					border: "1px dashed transparent",
					gap: "5px",
					backgroundColor: "var(--background)"
				},
				ondragstart: (e) => {
					const row = e.currentTarget;
					if (!(row instanceof HTMLElement) || !e.dataTransfer) return;
					this.draggedEl = row;
					row.style.opacity = "0.6";
					row.style.border = "1px dashed yellow";
					e.dataTransfer.effectAllowed = "move";
					e.dataTransfer.setDragImage(this.emptyImg, 0, 0);
				},
				ondragend: (e) => {
					const row = e.currentTarget;
					if (!(row instanceof HTMLElement)) return;
					row.style.opacity = "1";
					row.style.border = "1px dashed transparent";
					row.removeAttribute("draggable");
					this.element.querySelectorAll(".templateManagerRow").forEach((el, i) => {
						const prev_i = Number.parseInt(el.dataset.id ?? "");
						if (el == this.draggedEl && prev_i != i) this.templates.splice(i, 0, this.templates.splice(prev_i, 1)[0]);
						el.dataset.id = i.toString();
					});
					this.store();
				},
				ondragover: (e) => {
					e.preventDefault();
					const row = e.currentTarget;
					const draggedEl = this.draggedEl;
					if (!(row instanceof HTMLElement) || !row.parentNode || !draggedEl) return;
					if (row == this.draggedEl) return;
					const rect = row.getBoundingClientRect();
					if (e.clientY > rect.top + rect.height / 2) row.parentNode.insertBefore(draggedEl, row.nextSibling);
					else row.parentNode.insertBefore(draggedEl, row);
				}
			}, [$el("label", {
				textContent: "Name: ",
				style: { cursor: "grab" },
				onmousedown: (e) => {
					const label = e.currentTarget;
					if (e.target instanceof HTMLLabelElement && label instanceof HTMLLabelElement && label.parentElement) label.parentElement.draggable = true;
				}
			}, [$el("input", {
				value: t.name,
				dataset: { name: t.name },
				style: {
					transitionProperty: "background-color",
					transitionDuration: "0s"
				},
				onchange: (e) => {
					const el = e.target;
					if (!(el instanceof HTMLInputElement)) return;
					if (this.saveVisualCue) clearTimeout(this.saveVisualCue);
					const row = el.closest(".templateManagerRow");
					if (!row) return;
					this.templates[Number(row.dataset.id)].name = el.value.trim() || "untitled";
					this.store();
					el.style.backgroundColor = "rgb(40, 95, 40)";
					el.style.transitionDuration = "0s";
					this.saveVisualCue = setTimeout(function() {
						el.style.transitionDuration = ".7s";
						el.style.backgroundColor = "var(--input)";
					}, 15);
				},
				onkeypress: (e) => {
					const el = e.target;
					if (!(el instanceof HTMLInputElement)) return;
					if (this.saveVisualCue) clearTimeout(this.saveVisualCue);
					el.style.transitionDuration = "0s";
					el.style.backgroundColor = "var(--input)";
				},
				$: (el) => {
					if (el instanceof HTMLInputElement) nameInput = el;
				}
			})]), $el("div", {}, [$el("button", {
				textContent: "Export",
				style: {
					fontSize: "12px",
					fontWeight: "normal"
				},
				onclick: () => {
					const json = JSON.stringify({ templates: [t] }, null, 2);
					const blob = new Blob([json], { type: "application/json" });
					const name = (nameInput.value || t.name) + ".json";
					downloadBlob(name, blob);
				}
			}), $el("button", {
				textContent: "Delete",
				style: {
					fontSize: "12px",
					color: "red",
					fontWeight: "normal"
				},
				onclick: (e) => {
					const target = e.target;
					if (!(target instanceof HTMLElement)) return;
					const item = target.closest(".templateManagerRow");
					if (!item) return;
					item.remove();
					this.templates.splice(Number(item.dataset.id), 1);
					this.store();
					setTimeout(() => {
						this.element.querySelectorAll(".templateManagerRow").forEach((el, i) => {
							el.dataset.id = i.toString();
						});
					}, 0);
				}
			})])])];
		})));
	}
};
function createNodeTemplatesExtension() {
	let manager;
	function getManager() {
		manager ??= new ManageTemplates();
		return manager;
	}
	return {
		name: id,
		setup() {
			getManager();
		},
		getCanvasMenuItems(canvas) {
			const manage = getManager();
			const items = [];
			items.push(null);
			items.push({
				content: `Save Selected as Template`,
				disabled: !selectedCanvasNodes(canvas).length,
				callback: async () => {
					const name = await useDialogService().prompt({
						title: t("nodeTemplates.saveAsTemplate"),
						message: t("nodeTemplates.enterName"),
						defaultValue: ""
					});
					if (!name?.trim()) return;
					const data = JSON.stringify(serializeItems(canvas));
					await manage.store((templates) => [...templates, {
						name,
						data
					}]);
				}
			});
			const subItems = manage.templates.map((template) => {
				return {
					content: template.name,
					callback: () => {
						let data;
						try {
							data = JSON.parse(template.data);
						} catch (error) {
							reportError(error, {
								errorType: "failure_parsing_node_template",
								surface: "graph"
							});
							useToast().warning(t("toastMessages.invalidTemplateData"));
							return;
						}
						if (typeof data === "object" && data !== null && "reroutes" in data && data.reroutes) {
							const parsed = zClipboardItems.safeParse(data);
							if (!parsed.success) {
								reportError(parsed.error, {
									errorType: "failure_parsing_node_template",
									surface: "graph"
								});
								useToast().warning(t("toastMessages.invalidTemplateData"));
								return;
							}
							insertItems(canvas, parsed.data);
						} else deserialiseAndCreate(template.data, canvas);
					}
				};
			});
			subItems.push(null, {
				content: "Manage",
				callback: () => manage.show()
			});
			items.push({
				content: "Node Templates",
				submenu: { options: subItems }
			});
			return items;
		}
	};
}
var nodeTemplatesExtension = createNodeTemplatesExtension();
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.nodeTemplates = window.comfyAPI.nodeTemplates || {};
window.comfyAPI.nodeTemplates.createNodeTemplatesExtension = createNodeTemplatesExtension;
window.comfyAPI.nodeTemplates.nodeTemplatesExtension = nodeTemplatesExtension;
export { nodeTemplatesExtension };
