import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed, m as storeToRefs } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as useDeploymentPickStore } from "./deploymentPickStore-B7S3usnZ.js";
// src/platform/workspace/composables/useDeploymentLabels.ts
/** The switcher's radio value for Comfy Cloud; deployment rows use their id. */
var COMFY_CLOUD_ROW = "comfy-cloud";
var STATUS_LABEL_KEYS = /* @__PURE__ */ new Map([
	["stopped", "deploymentSwitcher.status.stopped"],
	["stopping", "deploymentSwitcher.status.stopping"],
	["failed", "deploymentSwitcher.status.failed"],
	["queued", "deploymentSwitcher.status.starting"],
	["starting", "deploymentSwitcher.status.starting"],
	["provisioning", "deploymentSwitcher.status.provisioning"]
]);
/** `dep-f24d36bb` out of `dep-f24d36bb-fd1f-...`: enough to tell two apart. */
function shortId(deploymentId) {
	return deploymentId.slice(0, 12);
}
function labelMessage(deployment) {
	if (deployment.deployment_name) return ["deploymentSwitcher.namedDeployment", { name: deployment.deployment_name }];
	if (deployment.build_name !== void 0 && deployment.release_version !== void 0) return ["deploymentSwitcher.deployment", {
		build: deployment.build_name,
		version: deployment.release_version
	}];
	return ["deploymentSwitcher.unnamedDeployment", { id: shortId(deployment.deployment_id) }];
}
var STARTING_STATUSES = /* @__PURE__ */ new Set([
	"queued",
	"starting",
	"provisioning"
]);
function deploymentStatusTone(status) {
	if (status === "ready") return "ready";
	if (status === "failed") return "failed";
	return STARTING_STATUSES.has(status) ? "pending" : "stopped";
}
function deploymentNames(t) {
	const text = (key, values = {}) => t(key, values, { escapeParameter: false });
	function title(deployment) {
		if (deployment.build_name) return deployment.build_name;
		const [key, values] = labelMessage(deployment);
		return text(key, values);
	}
	function name(deployment) {
		if (deployment.build_name) return deployment.deployment_name || shortId(deployment.deployment_id);
		return deployment.deployment_name ? shortId(deployment.deployment_id) : null;
	}
	function fullLabel(deployment) {
		if (!deployment) return text("deploymentSwitcher.comfyCloud");
		const deploymentName = name(deployment);
		if (deploymentName === null) return title(deployment);
		return text("deploymentSwitcher.fullLabel", {
			build: title(deployment),
			deployment: deploymentName
		});
	}
	function statusText(status) {
		return text(STATUS_LABEL_KEYS.get(status) ?? "deploymentSwitcher.status.notReady");
	}
	function detail(deployment) {
		if (deployment.status !== "ready") return statusText(deployment.status);
		if (deployment.release_version === void 0) return null;
		return text("deploymentSwitcher.version", { version: deployment.release_version });
	}
	function rowTooltip(deployment) {
		const label = fullLabel(deployment);
		const rowDetail = detail(deployment);
		if (rowDetail === null) return label;
		return text("deploymentSwitcher.labelWithDetail", {
			label,
			detail: rowDetail
		});
	}
	function rowLabels(deployment) {
		if (!deployment) {
			const cloud = text("deploymentSwitcher.comfyCloud");
			return {
				value: COMFY_CLOUD_ROW,
				deploymentId: null,
				title: cloud,
				name: null,
				detail: null,
				tooltip: cloud
			};
		}
		return {
			value: deployment.deployment_id,
			deploymentId: deployment.deployment_id,
			title: title(deployment),
			name: name(deployment),
			detail: detail(deployment),
			tooltip: rowTooltip(deployment),
			tone: deploymentStatusTone(deployment.status)
		};
	}
	return {
		title,
		fullLabel,
		rowLabels
	};
}
/**
* The label of the deployment this page booted on, for text outside the
* switcher that names where the editor runs (FE-2434); undefined on Comfy
* Cloud and until the first listing answers. Works outside a component.
*/
function useBootDeploymentLabel() {
	const { bootDeployment } = storeToRefs(useDeploymentPickStore());
	return computed(() => {
		if (!bootDeployment.value) return void 0;
		const [key, values] = labelMessage(bootDeployment.value);
		return t(key, values, { escapeParameter: false });
	});
}
function useBootBuildName() {
	const { bootDeployment } = storeToRefs(useDeploymentPickStore());
	return computed(() => bootDeployment.value?.build_name?.trim() || void 0);
}
function fullDeploymentLabel(deployment) {
	return deploymentNames(t).fullLabel(deployment);
}
/** Where this page booted, or Comfy Cloud; undefined until known. */
function useBootDeploymentFullLabel() {
	const { bootDeployment, listingRefused } = storeToRefs(useDeploymentPickStore());
	const { fullLabel } = deploymentNames(t);
	return computed(() => {
		if (bootDeployment.value !== void 0) return fullLabel(bootDeployment.value);
		return listingRefused.value ? t("deploymentSwitcher.comfyCloud") : void 0;
	});
}
function useDeploymentLabels() {
	const { t } = useI18n();
	const { pickedDeployment, defaultDeployment, changeSinceBoot } = storeToRefs(useDeploymentPickStore());
	const names = deploymentNames(t);
	const currentLabel = computed(() => names.fullLabel(pickedDeployment.value));
	const defaultTitle = computed(() => defaultDeployment.value ? names.title(defaultDeployment.value) : null);
	const changeSinceBootMessage = computed(() => {
		if (changeSinceBoot.value === null) return null;
		return changeSinceBoot.value === "release" ? t("deploymentSwitcher.releaseChanged") : t("deploymentSwitcher.deploymentChanged", { deployment: currentLabel.value }, { escapeParameter: false });
	});
	return {
		deploymentRowLabels: names.rowLabels,
		deploymentFullLabel: names.fullLabel,
		currentLabel,
		defaultTitle,
		changeSinceBootMessage
	};
}
export { useBootDeploymentFullLabel as a, useBootBuildName as i, deploymentStatusTone as n, useBootDeploymentLabel as o, fullDeploymentLabel as r, useDeploymentLabels as s, COMFY_CLOUD_ROW as t };
