import "./rolldown-runtime-BRpiWFbD.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { i as platformSurfaceLink } from "./platformLink-CmNnauj3.js";
import { n as usePlatformFrameStore, o as asksForItsOwnTab } from "./platformFrameStore-C-YFwlyr.js";
/** Brief an agent follows to help create a custom deployment on Comfy Cloud. */
var CUSTOM_DEPLOYMENT_BRIEF = `# Create a custom deployment on Comfy Cloud

Help the user create a **custom deployment** on the Comfy developer platform. A
custom deployment runs ComfyUI on Comfy Cloud with the custom node packs and
models the user chooses, including ones Comfy Cloud does not have. Once it is
deployed, it appears under **Run on** in the ComfyUI editor for everyone in the
user's workspace.

## Before you start

Read the build recipe, and follow it:

\`\`\`bash
comfy skills show comfy-build
\`\`\`

If \`comfy\` or that skill is missing, install the current CLI first with
\`pip install -U comfy-cli\`. The recipe owns every command, the pins, the
models, the targets, the cut, watching the release and reading a failure.

## Where the user decides

Ask the user which custom node packs and models the deployment needs, and which
GPU it should run on. Do not guess them. Then go through the recipe's "Before
you cut" with the user, and wait for a yes. After that, fix and re-cut on your
own within the recipe's limits, and tell the user what each retry changed.

Cut the target the recipe says a deployment needs.

## When you are done

Report the Build name, its id and the release id, and whether the release is
deployable. Ask the user before you deploy it.`;
// src/platform/workspace/customDeploymentPitch.ts
/** Platform's Deploy page at its Builds, where a custom deployment starts. */
function customDeploymentCreateUrl(surface) {
	return platformSurfaceLink("/profile/builds", surface);
}
/** The pitch Run on's Create a custom deployment item shows. */
function customDeploymentPitch() {
	return {
		title: t("deploymentSwitcher.customDeployment.title"),
		body: t("deploymentSwitcher.customDeployment.body"),
		points: [
			t("deploymentSwitcher.customDeployment.pointNodes"),
			t("deploymentSwitcher.customDeployment.pointGpu"),
			t("deploymentSwitcher.customDeployment.pointApi")
		],
		platformLabel: t("deploymentSwitcher.customDeployment.createOnPlatform"),
		brief: CUSTOM_DEPLOYMENT_BRIEF
	};
}
// src/platform/workspace/platformFrame/platformFrameWaysIn.ts
var NEW_DEPLOYMENT_FROM_NODES = {
	step: "new",
	startAtNodes: true,
	handsOverWorkflow: true
};
var NEW_DEPLOYMENT_FOR_WORKFLOW = {
	step: "new",
	handsOverWorkflow: true
};
function openPlatformFrameOnClick(event, request, entry) {
	if (asksForItsOwnTab(event)) return false;
	if (!usePlatformFrameStore().open(request, entry)) return false;
	event.preventDefault();
	return true;
}
export { customDeploymentPitch as a, customDeploymentCreateUrl as i, NEW_DEPLOYMENT_FROM_NODES as n, CUSTOM_DEPLOYMENT_BRIEF as o, openPlatformFrameOnClick as r, NEW_DEPLOYMENT_FOR_WORKFLOW as t };
