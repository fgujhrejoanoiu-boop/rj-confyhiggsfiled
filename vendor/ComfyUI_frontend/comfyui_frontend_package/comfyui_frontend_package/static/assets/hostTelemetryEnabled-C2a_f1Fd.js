import "./rolldown-runtime-BRpiWFbD.js";
import { n as useRemoteConfigStore } from "./remoteConfigStore-ClYoBq9k.js";
import { t as getDevOverride } from "./devFeatureFlagOverride-BdUcDOk3.js";
// src/platform/telemetry/hostTelemetryEnabled.ts
var ENABLE_TELEMETRY_FEATURE = "enable_telemetry";
function isHostTelemetryEnabled() {
	const override = /* @__PURE__ */ getDevOverride(ENABLE_TELEMETRY_FEATURE);
	if (override !== void 0) return override;
	return useRemoteConfigStore().config.enable_telemetry === true;
}
export { isHostTelemetryEnabled as t };
