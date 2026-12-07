import "./rolldown-runtime-BRpiWFbD.js";
import { m as storeToRefs } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
// src/platform/workspace/composables/useWorkspaceSwitch.ts
function useWorkspaceSwitch() {
	const workspaceStore = useTeamWorkspaceStore();
	const { activeWorkspace, isSwitching } = storeToRefs(workspaceStore);
	async function switchWorkspace(workspaceId) {
		if (!isSwitching.value && activeWorkspace.value?.id === workspaceId) return true;
		try {
			return await workspaceStore.switchWorkspace(workspaceId);
		} catch {
			return false;
		}
	}
	return { switchWorkspace };
}
export { useWorkspaceSwitch as t };
