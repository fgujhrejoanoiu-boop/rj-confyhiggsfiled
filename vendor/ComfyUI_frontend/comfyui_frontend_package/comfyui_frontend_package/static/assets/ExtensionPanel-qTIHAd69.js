import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ft as renderList, m as storeToRefs, ut as openBlock, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Message_default } from "./Message-DabkmWOI.js";
import { t as SearchInput_default } from "./SearchInput-Ce7m62RJ.js";
import { n as filterByQuery, r as sortByText, t as TableSortHead_default } from "./TableSortHead-BCEwphwq.js";
import { n as ToggleGroup_default, t as ToggleGroupItem_default } from "./ToggleGroupItem-DKFCUf2m.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as Badge_default } from "./Badge-D4Ax5Ezy.js";
import { t as Checkbox_default } from "./Checkbox-Ueuu5oNo.js";
import { t as Menu_default } from "./Menu-LM5x33B4.js";
import { t as Switch_default } from "./Switch-CzuW6h2D.js";
import { a as TableBody_default, i as TableCell_default, n as TableHeader_default, o as Table_default, r as TableHead_default, t as TableRow_default } from "./TableRow-CE7qc1WH.js";
import { t as useExtensionStore } from "./extensionStore-ChOL0HKR.js";
import { t as extensionNameFromPath } from "./extensionPath-6fUpc4MV.js";
// src/platform/extensions/components/ExtensionListTable.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = {
	key: 0,
	class: "text-xs text-muted-foreground"
};
// src/platform/extensions/components/ExtensionListTable.vue
var ExtensionListTable_default = /* @__PURE__ */ defineComponent({
	__name: "ExtensionListTable",
	props: /*@__PURE__*/ mergeModels({
		extensions: {},
		selectedNames: {},
		enabledByName: {},
		selectAllState: {},
		actions: {}
	}, {
		"direction": { required: true },
		"directionModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels([
		"toggleAll",
		"setSelected",
		"setEnabled"
	], ["update:direction"]),
	setup(__props, { emit: __emit }) {
		const direction = useModel(__props, "direction");
		const emit = __emit;
		const extensionStore = useExtensionStore();
		const { t } = useI18n();
		function extensionBadge(extension) {
			if (extensionStore.isAgentCreatedExtension(extension)) return {
				label: t("g.createdByAgent"),
				severity: "info"
			};
			if (extensionStore.isCoreExtension(extension.name)) return {
				label: t("g.core"),
				severity: void 0
			};
			return {
				label: t("g.custom"),
				severity: "info"
			};
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Table_default), null, {
				default: withCtx(() => [createVNode(unref(TableHeader_default), null, {
					default: withCtx(() => [createVNode(unref(TableRow_default), null, {
						default: withCtx(() => [
							createVNode(unref(TableHead_default), { class: "w-12" }, {
								default: withCtx(() => [createVNode(unref(Checkbox_default), {
									"model-value": __props.selectAllState,
									"aria-label": _ctx.$t("g.selectAll"),
									"onUpdate:modelValue": _cache[0] || (_cache[0] = (selected) => emit("toggleAll", selected))
								}, null, 8, ["model-value", "aria-label"])]),
								_: 1
							}),
							createVNode(unref(TableSortHead_default), {
								direction: direction.value,
								"onUpdate:direction": _cache[1] || (_cache[1] = ($event) => direction.value = $event)
							}, {
								default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.extensionName")), 1)]),
								_: 1
							}, 8, ["direction"]),
							createVNode(unref(TableHead_default), { class: "w-20 text-right" }, {
								default: withCtx(() => [createVNode(unref(Menu_default), {
									items: __props.actions,
									align: "end"
								}, {
									trigger: withCtx(() => [createVNode(unref(Button_default), {
										size: "icon",
										variant: "muted-textonly",
										"aria-label": _ctx.$t("g.moreOptions")
									}, {
										default: withCtx(() => [..._cache[4] || (_cache[4] = [createBaseVNode("i", { class: "icon-[lucide--ellipsis]" }, null, -1)])]),
										_: 1
									}, 8, ["aria-label"])]),
									_: 1
								}, 8, ["items"])]),
								_: 1
							})
						]),
						_: 1
					})]),
					_: 1
				}), createVNode(unref(TableBody_default), null, {
					default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.extensions, (extension) => {
						return openBlock(), createBlock(unref(TableRow_default), {
							key: extension.name,
							class: "cursor-pointer",
							"data-state": __props.selectedNames.has(extension.name) ? "selected" : void 0,
							onClick: ($event) => emit("setSelected", extension.name, !__props.selectedNames.has(extension.name))
						}, {
							default: withCtx(() => [
								createVNode(unref(TableCell_default), null, {
									default: withCtx(() => [createVNode(unref(Checkbox_default), {
										"model-value": __props.selectedNames.has(extension.name),
										"aria-label": _ctx.$t("g.selectItem", { name: extension.name }),
										onClick: _cache[2] || (_cache[2] = withModifiers(() => {}, ["stop"])),
										"onUpdate:modelValue": (selected) => emit("setSelected", extension.name, selected)
									}, null, 8, [
										"model-value",
										"aria-label",
										"onUpdate:modelValue"
									])]),
									_: 2
								}, 1024),
								createVNode(unref(TableCell_default), null, {
									default: withCtx(() => [
										createTextVNode(toDisplayString(extension.name) + " ", 1),
										createVNode(unref(Badge_default), { severity: extensionBadge(extension).severity }, {
											default: withCtx(() => [createTextVNode(toDisplayString(extensionBadge(extension).label), 1)]),
											_: 2
										}, 1032, ["severity"]),
										extension.provenance?.summary ? (openBlock(), createElementBlock("div", _hoisted_1$2, toDisplayString(extension.provenance.summary), 1)) : createCommentVNode("", true)
									]),
									_: 2
								}, 1024),
								createVNode(unref(TableCell_default), { class: "text-right" }, {
									default: withCtx(() => [createVNode(unref(Switch_default), {
										"model-value": __props.enabledByName[extension.name],
										disabled: unref(extensionStore).isExtensionReadOnly(extension.name),
										"aria-label": extension.name,
										onClick: _cache[3] || (_cache[3] = withModifiers(() => {}, ["stop"])),
										"onUpdate:modelValue": (enabled) => emit("setEnabled", extension.name, enabled)
									}, null, 8, [
										"model-value",
										"disabled",
										"aria-label",
										"onUpdate:modelValue"
									])]),
									_: 2
								}, 1024)
							]),
							_: 2
						}, 1032, ["data-state", "onClick"]);
					}), 128))]),
					_: 1
				})]),
				_: 1
			});
		};
	}
});
// src/platform/extensions/components/ExtensionPathTable.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = {
	key: 0,
	class: "flex flex-col gap-2"
};
var _hoisted_2$1 = { class: "font-semibold" };
// src/platform/extensions/components/ExtensionPathTable.vue
var ExtensionPathTable_default = /* @__PURE__ */ defineComponent({
	__name: "ExtensionPathTable",
	props: {
		paths: {},
		enabledByPath: {},
		disabled: {
			type: Boolean,
			default: false
		}
	},
	emits: ["setEnabled"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		return (_ctx, _cache) => {
			return __props.paths.length ? (openBlock(), createElementBlock("div", _hoisted_1$1, [createBaseVNode("h3", _hoisted_2$1, toDisplayString(_ctx.$t("g.extensionPaths")), 1), createVNode(unref(Table_default), null, {
				default: withCtx(() => [createVNode(unref(TableHeader_default), null, {
					default: withCtx(() => [createVNode(unref(TableRow_default), null, {
						default: withCtx(() => [createVNode(unref(TableHead_default), null, {
							default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.extensionPath")), 1)]),
							_: 1
						}), createVNode(unref(TableHead_default), { class: "w-20" })]),
						_: 1
					})]),
					_: 1
				}), createVNode(unref(TableBody_default), null, {
					default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.paths, (path) => {
						return openBlock(), createBlock(unref(TableRow_default), { key: path }, {
							default: withCtx(() => [createVNode(unref(TableCell_default), null, {
								default: withCtx(() => [createTextVNode(toDisplayString(unref(extensionNameFromPath)(path)), 1)]),
								_: 2
							}, 1024), createVNode(unref(TableCell_default), { class: "text-right" }, {
								default: withCtx(() => [createVNode(unref(Switch_default), {
									"model-value": __props.enabledByPath[path],
									disabled: __props.disabled,
									"aria-label": _ctx.$t("g.extensionPathToggle", { name: unref(extensionNameFromPath)(path) }),
									"onUpdate:modelValue": (enabled) => emit("setEnabled", path, enabled)
								}, null, 8, [
									"model-value",
									"disabled",
									"aria-label",
									"onUpdate:modelValue"
								])]),
								_: 2
							}, 1024)]),
							_: 2
						}, 1024);
					}), 128))]),
					_: 1
				})]),
				_: 1
			})])) : createCommentVNode("", true);
		};
	}
});
// src/platform/extensions/components/ExtensionPanel.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "extension-panel flex flex-col gap-2" };
var _hoisted_2 = { class: "flex justify-end" };
var _hoisted_3 = { class: "mb-3 flex gap-2" };
// src/platform/extensions/components/ExtensionPanel.vue
var ExtensionPanel_default = /* @__PURE__ */ defineComponent({
	__name: "ExtensionPanel",
	setup(__props) {
		const { t } = useI18n();
		const filterTypeKeys = [
			"all",
			"core",
			"custom",
			"agentCreated"
		];
		const filterTypes = computed(() => filterTypeKeys.map((key) => ({
			label: t(`g.${key}`),
			value: key
		})));
		const filterType = ref("all");
		const selectedNames = ref(/* @__PURE__ */ new Set());
		const searchQuery = ref("");
		const nameSortDirection = ref(null);
		const extensionStore = useExtensionStore();
		const { agentExtensions, changedExtensionPaths, changedExtensions, enabledByName, enabledByPath, extensionPaths, extensions, hasEditableAgentExtensions, hasPendingExtensionChanges, hasThirdPartyExtensions, isSavingExtensionPaths, thirdPartyExtensions } = storeToRefs(extensionStore);
		const { isCoreExtension, isExtensionEnabled, isExtensionPathEnabledAtBoot, setExtensionPathEnabled, setExtensionsEnabled } = extensionStore;
		const toast = useToast();
		const filteredExtensions = computed(() => {
			switch (filterType.value) {
				case "core": return extensions.value.filter((ext) => isCoreExtension(ext.name));
				case "custom": return thirdPartyExtensions.value;
				case "agentCreated": return agentExtensions.value;
				default: return extensions.value;
			}
		});
		const visibleExtensions = computed(() => {
			const filtered = filterByQuery(filteredExtensions.value, searchQuery.value, (extension) => [extension.name]);
			return sortByText(filtered, nameSortDirection.value, (extension) => extension.name);
		});
		const selectAllState = computed(() => {
			const selectedCount = visibleExtensions.value.filter((extension) => selectedNames.value.has(extension.name)).length;
			if (selectedCount === 0) return false;
			return selectedCount === visibleExtensions.value.length ? true : "indeterminate";
		});
		function setExtensionSelected(name, selected) {
			const names = new Set(selectedNames.value);
			if (selected === true) names.add(name);
			else names.delete(name);
			selectedNames.value = names;
		}
		function toggleAllVisible(selected) {
			selectedNames.value = new Set(selected === true ? visibleExtensions.value.map((extension) => extension.name) : []);
		}
		async function handleExtensionPathEnabled(path, enabled) {
			warnIfUnsaved(await setExtensionPathEnabled(path, enabled));
		}
		async function handleExtensionsEnabled(names, enabled) {
			warnIfUnsaved(await setExtensionsEnabled(names, enabled));
		}
		function warnIfUnsaved(status) {
			switch (status) {
				case "refused":
					toast.warning(t("g.warning"), {
						description: t("g.extensionPathSaveRefused"),
						duration: 5e3
					});
					break;
				case "unconfirmed":
				case "indeterminate": toast.warning(t("g.warning"), {
					description: t("g.extensionPathSaveUnconfirmed"),
					duration: 5e3
				});
			}
		}
		function namesOf(extensionList) {
			return extensionList.map((ext) => ext.name);
		}
		const applyChanges = () => {
			window.location.reload();
		};
		const actions = computed(() => [
			{
				label: t("g.enableSelected"),
				icon: "icon-[lucide--check]",
				command: () => handleExtensionsEnabled([...selectedNames.value], true)
			},
			{
				label: t("g.disableSelected"),
				icon: "icon-[lucide--x]",
				command: () => handleExtensionsEnabled([...selectedNames.value], false)
			},
			{ separator: true },
			{
				label: t("g.enableAll"),
				icon: "icon-[lucide--check]",
				command: () => handleExtensionsEnabled(namesOf(extensions.value), true)
			},
			{
				label: t("g.disableAll"),
				icon: "icon-[lucide--x]",
				command: () => handleExtensionsEnabled(namesOf(extensions.value), false)
			},
			{
				label: t("g.disableThirdParty"),
				icon: "icon-[lucide--x]",
				command: () => handleExtensionsEnabled(namesOf(thirdPartyExtensions.value), false),
				disabled: !hasThirdPartyExtensions.value
			},
			{
				label: t("g.disableAgentCreated"),
				icon: "icon-[lucide--x]",
				command: () => handleExtensionsEnabled(namesOf(agentExtensions.value), false),
				disabled: !hasEditableAgentExtensions.value
			}
		]);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [
				createVNode(unref(SearchInput_default), {
					modelValue: searchQuery.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => searchQuery.value = $event),
					"clear-label": _ctx.$t("g.clear"),
					"accessible-label": _ctx.$t("g.searchPlaceholder", { subject: _ctx.$t("g.extensions") }),
					placeholder: _ctx.$t("g.searchPlaceholder", { subject: _ctx.$t("g.extensions") })
				}, null, 8, [
					"modelValue",
					"clear-label",
					"accessible-label",
					"placeholder"
				]),
				unref(hasPendingExtensionChanges) ? (openBlock(), createBlock(unref(Message_default), {
					key: 0,
					severity: "info",
					class: "max-h-96 overflow-y-auto"
				}, {
					default: withCtx(() => [createBaseVNode("ul", null, [(openBlock(true), createElementBlock(Fragment, null, renderList(unref(changedExtensions), (ext) => {
						return openBlock(), createElementBlock("li", { key: ext.name }, [createBaseVNode("span", null, toDisplayString(unref(isExtensionEnabled)(ext.name) ? "[-]" : "[+]"), 1), createTextVNode(" " + toDisplayString(ext.name), 1)]);
					}), 128)), (openBlock(true), createElementBlock(Fragment, null, renderList(unref(changedExtensionPaths), (path) => {
						return openBlock(), createElementBlock("li", { key: path }, [createBaseVNode("span", null, toDisplayString(unref(isExtensionPathEnabledAtBoot)(path) ? "[-]" : "[+]"), 1), createTextVNode(" " + toDisplayString(unref(extensionNameFromPath)(path)), 1)]);
					}), 128))]), createBaseVNode("div", _hoisted_2, [createVNode(unref(Button_default), {
						variant: "destructive",
						disabled: unref(isSavingExtensionPaths),
						onClick: applyChanges
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.reloadToApplyChanges")), 1)]),
						_: 1
					}, 8, ["disabled"])])]),
					_: 1
				})) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_3, [createVNode(unref(ToggleGroup_default), {
					modelValue: filterType.value,
					"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => filterType.value = $event),
					type: "single",
					"allow-empty": false
				}, {
					default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(filterTypes.value, (option) => {
						return openBlock(), createBlock(unref(ToggleGroupItem_default), {
							key: option.value,
							value: option.value
						}, {
							default: withCtx(() => [createTextVNode(toDisplayString(option.label), 1)]),
							_: 2
						}, 1032, ["value"]);
					}), 128))]),
					_: 1
				}, 8, ["modelValue"])]),
				createVNode(ExtensionPathTable_default, {
					paths: unref(extensionPaths),
					"enabled-by-path": unref(enabledByPath),
					disabled: unref(isSavingExtensionPaths),
					onSetEnabled: handleExtensionPathEnabled
				}, null, 8, [
					"paths",
					"enabled-by-path",
					"disabled"
				]),
				createVNode(ExtensionListTable_default, {
					direction: nameSortDirection.value,
					"onUpdate:direction": _cache[2] || (_cache[2] = ($event) => nameSortDirection.value = $event),
					extensions: visibleExtensions.value,
					"selected-names": selectedNames.value,
					"enabled-by-name": unref(enabledByName),
					"select-all-state": selectAllState.value,
					actions: actions.value,
					onToggleAll: toggleAllVisible,
					onSetSelected: setExtensionSelected,
					onSetEnabled: _cache[3] || (_cache[3] = (name, enabled) => handleExtensionsEnabled([name], enabled))
				}, null, 8, [
					"direction",
					"extensions",
					"selected-names",
					"enabled-by-name",
					"select-all-state",
					"actions"
				])
			]);
		};
	}
});
export { ExtensionPanel_default as default };
