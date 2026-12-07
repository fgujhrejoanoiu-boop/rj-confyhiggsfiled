import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed, m as storeToRefs } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
// src/platform/workspace/composables/useCreateWorkspaceRefusal.ts
var REFUSAL_KEYS = {
	organization_managed: "workspaceSwitcher.managedByOrganization",
	owned_workspace_limit: "workspaceSwitcher.maxWorkspacesReached",
	unknown: "workspaceSwitcher.cannotCreateWorkspace"
};
/** The notice shown in place of creating a workspace, or null when creation is allowed. */
function useCreateWorkspaceRefusal() {
	const { t } = useI18n();
	const { createWorkspaceRefusal, maxOwnedWorkspaces } = storeToRefs(useTeamWorkspaceStore());
	return computed(() => createWorkspaceRefusal.value ? t(REFUSAL_KEYS[createWorkspaceRefusal.value], { max: maxOwnedWorkspaces.value }, maxOwnedWorkspaces.value ?? 0) : null);
}
export { useCreateWorkspaceRefusal as t };
