import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed, St as watch } from "./vendor-vue-core-xxWoVcO6.js";
import { Hr as createSharedComposable } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
// src/platform/workspace/composables/useWorkspaceUI.ts
function getUIConfig(type, role) {
	if (role === "member") return {
		showMembersList: true,
		showPendingTab: false,
		showSearch: true,
		showRoleColumn: true,
		showCreditsColumn: false,
		membersGridCols: "grid-cols-[1fr_auto]",
		pendingGridCols: "grid-cols-[50%_20%_20%_10%]",
		headerGridCols: "grid-cols-[1fr_auto]",
		workspaceMenuAction: null,
		workspaceMenuDisabledTooltip: null
	};
	if (type === "personal") return {
		showMembersList: false,
		showPendingTab: false,
		showSearch: false,
		showRoleColumn: false,
		showCreditsColumn: false,
		membersGridCols: "grid-cols-1",
		pendingGridCols: "grid-cols-[50%_20%_20%_10%]",
		headerGridCols: "grid-cols-1",
		workspaceMenuAction: null,
		workspaceMenuDisabledTooltip: null
	};
	return {
		showMembersList: true,
		showPendingTab: true,
		showSearch: true,
		showRoleColumn: true,
		showCreditsColumn: false,
		membersGridCols: "grid-cols-[50%_40%_10%]",
		pendingGridCols: "grid-cols-[50%_20%_20%_10%]",
		headerGridCols: "grid-cols-[50%_40%_10%]",
		workspaceMenuAction: "delete",
		workspaceMenuDisabledTooltip: "workspacePanel.menu.deleteWorkspaceDisabledTooltip"
	};
}
function useWorkspaceUIInternal() {
	const store = useTeamWorkspaceStore();
	const { flags } = useFeatureFlags();
	const isInPersonalWorkspace = computed(() => store.isInPersonalWorkspace);
	const workspaceType = computed(() => store.activeWorkspace?.type ?? "personal");
	const workspaceRole = computed(() => store.activeWorkspace?.role ?? "owner");
	watch([() => store.activeWorkspace?.id, () => store.activeWorkspace?.role], () => {
		if (store.activeWorkspace?.role === "owner") store.ensureMembersLoaded();
	}, { immediate: true });
	const uiConfig = computed(() => {
		const base = getUIConfig(workspaceType.value, workspaceRole.value);
		if (!(flags.memberCreditLimitsEnabled && workspaceType.value === "team" && workspaceRole.value === "owner")) return base;
		return {
			...base,
			showCreditsColumn: true,
			membersGridCols: "grid-cols-[38%_18%_30%_14%]",
			headerGridCols: "grid-cols-[38%_18%_30%_14%]"
		};
	});
	return {
		permissions: computed(() => ({
			canViewOtherMembers: uiConfig.value.showMembersList,
			canViewPendingInvites: uiConfig.value.showPendingTab
		})),
		uiConfig,
		workspaceType,
		workspaceRole,
		isInPersonalWorkspace,
		isWorkspaceMenuInHeader: computed(() => flags.unifiedBillingSettingsEnabled)
	};
}
var useWorkspaceUI = createSharedComposable(useWorkspaceUIInternal);
export { useWorkspaceUI as t };
