import "./rolldown-runtime-BRpiWFbD.js";
import { C as vModelText, Dt as withDirectives, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, Lt as ref, P as computed, T as withKeys, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
// src/platform/workspace/components/dialogs/EditWorkspaceDialogContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex flex-col gap-2 text-sm" };
// src/platform/workspace/components/dialogs/EditWorkspaceDialogContent.vue
var EditWorkspaceDialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "EditWorkspaceDialogContent",
	setup(__props) {
		const { t } = useI18n();
		const toast = useToast();
		const dialogStore = useDialogStore();
		const workspaceStore = useTeamWorkspaceStore();
		const loading = ref(false);
		const newWorkspaceName = ref(workspaceStore.workspaceName);
		const isValidName = computed(() => {
			const name = newWorkspaceName.value.trim();
			return name.length >= 1 && name.length <= 50 && /^[a-zA-Z0-9][a-zA-Z0-9\s\-_'.,()&+]*$/.test(name);
		});
		function onCancel() {
			dialogStore.closeDialog({ key: "edit-workspace" });
		}
		async function onSave() {
			if (!isValidName.value) return;
			loading.value = true;
			try {
				await workspaceStore.updateWorkspaceName(newWorkspaceName.value.trim());
				dialogStore.closeDialog({ key: "edit-workspace" });
				toast.success(t("workspacePanel.toast.workspaceUpdated.title"), {
					description: t("workspacePanel.toast.workspaceUpdated.message"),
					duration: 5e3
				});
			} catch (error) {
				console.error("[EditWorkspaceDialog] Failed to update workspace:", error);
				toast.error(t("workspacePanel.toast.failedToUpdateWorkspace"), { description: getErrorMessage(error) ?? t("g.unknownError") });
			} finally {
				loading.value = false;
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				"body-class": "flex flex-col gap-4",
				class: "max-w-none min-w-100",
				onClose: onCancel
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.editWorkspaceDialog.title")), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					onClick: onCancel
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("g.cancel")), 1)]),
					_: 1
				}), createVNode(unref(Button_default), {
					variant: "primary",
					size: "lg",
					loading: loading.value,
					disabled: !isValidName.value,
					onClick: onSave
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.editWorkspaceDialog.save")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: withCtx(() => [createBaseVNode("div", _hoisted_1, [createBaseVNode("label", null, toDisplayString(_ctx.$t("workspacePanel.editWorkspaceDialog.nameLabel")), 1), withDirectives(createBaseVNode("input", {
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => newWorkspaceName.value = $event),
					type: "text",
					class: "w-full rounded-lg border bg-transparent px-3 py-2 placeholder:text-muted-foreground focus:ring-1 focus:ring-ring focus:outline-none",
					onKeydown: _cache[1] || (_cache[1] = withKeys(($event) => isValidName.value && onSave(), ["enter"]))
				}, null, 544), [[vModelText, newWorkspaceName.value]])])]),
				_: 1
			});
		};
	}
});
export { EditWorkspaceDialogContent_default as default };
