import "./rolldown-runtime-BRpiWFbD.js";
import { n as useCurrentUserAccess } from "./currentUserAccess-C16fB32U.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
// src/platform/workspace/ports/workspaceIdentity.ts
function useWorkspaceIdentity() {
	const workspace = useTeamWorkspaceStore();
	return {
		get workspaces() {
			return workspace.workspaces;
		},
		get activeWorkspace() {
			return workspace.activeWorkspace;
		},
		get activeWorkspaceId() {
			return workspace.activeWorkspaceId;
		},
		get initSettled() {
			const { initState } = workspace;
			if (initState === "ready" || initState === "error") return true;
			if (initState !== "uninitialized") return false;
			return !useCurrentUserAccess().isLoggedIn.value;
		},
		get isInPersonalWorkspace() {
			return workspace.isInPersonalWorkspace;
		},
		get workspaceTransitionGeneration() {
			return workspace.workspaceTransitionGeneration;
		},
		get identityGeneration() {
			return workspace.identityGeneration;
		}
	};
}
export { useWorkspaceIdentity as t };
