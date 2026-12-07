import "./rolldown-runtime-BRpiWFbD.js";
import { S as object, T as string, a as _enum, u as boolean } from "./vendor-zod-D92eNrQO.js";
// packages/account-core/src/telemetry.ts
/**
* Shared telemetry vocabulary. The event names match the cloud app's
* TelemetryEvents verbatim so an auth outcome is one queryable event across
* every host. The package never calls a telemetry API itself; call sites
* stay host-specific.
*/
var SESSION_TELEMETRY_EVENT = {
	refreshSucceeded: "auth.unified.refresh.succeeded",
	refreshFailed: "auth.unified.refresh.failed",
	bootstrap: "session_bootstrap",
	signedOutRemotely: "session_signed_out_remotely"
};
/** The web-session identity's telemetry hooks, routed to one host sink. */
function webSessionTelemetryHooks(track) {
	return {
		onBootstrap: ({ outcome, origin }) => track({
			name: SESSION_TELEMETRY_EVENT.bootstrap,
			properties: {
				outcome,
				origin
			}
		}),
		onSignedOutRemotely: ({ origin }) => track({
			name: SESSION_TELEMETRY_EVENT.signedOutRemotely,
			properties: { origin }
		})
	};
}
/**
* The cloud app's `billing.operation.*` events, emitted by the billing
* operation lifecycle for every observed `billing_op_id` regardless of
* which presentation settled it.
*/
var BILLING_OPERATION_TELEMETRY_EVENT = {
	started: "billing.operation.started",
	succeeded: "billing.operation.succeeded",
	failed: "billing.operation.failed",
	timeout: "billing.operation.timeout"
};
/**
* Payment friction the lifecycle observes inside one operation: a bank
* challenge and its verdict, each retryable decline, and a hosted step the
* customer was sent to and came back from.
*/
var BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT = {
	challengeRequired: "billing.checkout.challenge_required",
	challengeCompleted: "billing.checkout.challenge_completed",
	challengeFailed: "billing.checkout.challenge_failed",
	redirectStarted: "billing.checkout.redirect_started",
	returned: "billing.checkout.returned"
};
var AUTH_TELEMETRY_EVENT = {
	signUpOpened: "app:user_sign_up_opened",
	authCompleted: "app:user_auth_completed",
	authFailed: "app:user_auth_failed"
};
var SSO_TELEMETRY_EVENT = {
	requiredShown: "app:sso_required_shown",
	continueClicked: "app:sso_continue_clicked",
	signInFailed: "app:sso_sign_in_failed",
	signInCompleted: "app:sso_sign_in_completed",
	workspaceLanded: "app:sso_workspace_landed"
};
var SSO_SURFACES = [
	"cloud_login",
	"cloud_signup",
	"cloud_customer_create",
	"cloud_app",
	"billing_web",
	"platform",
	"desktop",
	"local_web"
];
var SSO_FAILURE_REASON = {
	SSO_INVALID_STATE: "state_mismatch",
	SSO_CONFIRM_EXPIRED: "state_mismatch",
	SSO_ORG_NOT_ATTACHED: "org_not_attached",
	SSO_ORG_MISMATCH: "org_not_attached",
	SSO_SEAT_LIMIT_REACHED: "seat_limit_reached"
};
/** Reduces an `?sso_error=` code to the reason telemetry reports. */
function ssoFailureReason(code) {
	return SSO_FAILURE_REASON[code] ?? "server_error";
}
var SSO_FLOW_STORAGE_KEY = "Comfy.Sso.TelemetryFlow";
var zSsoFlow = object({
	flowId: string().min(1),
	surface: _enum(SSO_SURFACES),
	continued: boolean().optional()
});
function randomBytes() {
	const bytes = /* @__PURE__ */ new Uint8Array(16);
	try {
		return crypto.getRandomValues(bytes);
	} catch {
		return bytes.map(() => Math.floor(Math.random() * 256));
	}
}
/** `getRandomValues`, unlike `randomUUID`, also works outside a secure context. */
function newFlowId() {
	return Array.from(randomBytes(), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
function createSsoFlow(surface) {
	return {
		flowId: newFlowId(),
		surface
	};
}
/**
* Keeps the current attempt in session storage across the redirect, and in
* memory for this page when storage fails, so telemetry never fails a sign-in.
*/
function createSsoFlowStore(storage) {
	let inMemory;
	function readStored() {
		try {
			const raw = storage().getItem(SSO_FLOW_STORAGE_KEY);
			if (raw === null) return void 0;
			const parsed = zSsoFlow.safeParse(JSON.parse(raw));
			return parsed.success ? parsed.data : void 0;
		} catch {
			return;
		}
	}
	function save(flow) {
		inMemory = flow;
		try {
			storage().setItem(SSO_FLOW_STORAGE_KEY, JSON.stringify(flow));
		} catch {
			return flow;
		}
		return flow;
	}
	function start(surface, continued = false) {
		return save({
			...createSsoFlow(surface),
			...continued && { continued }
		});
	}
	function current() {
		return inMemory ?? readStored();
	}
	/** Marks the current attempt, or a new one from `surface`, as continued. */
	function markContinued(surface) {
		return save({
			...current() ?? createSsoFlow(surface),
			continued: true
		});
	}
	function finish() {
		const flow = current();
		inMemory = void 0;
		try {
			storage().removeItem(SSO_FLOW_STORAGE_KEY);
		} catch {
			return flow;
		}
		return flow;
	}
	/** Drops an attempt the person never continued. */
	function abandon() {
		if (current()?.continued) return;
		finish();
	}
	return {
		start,
		current,
		markContinued,
		finish,
		abandon
	};
}
var ssoFlowStore = createSsoFlowStore(() => globalThis.sessionStorage);
export { SSO_TELEMETRY_EVENT as a, ssoFlowStore as c, SESSION_TELEMETRY_EVENT as i, webSessionTelemetryHooks as l, BILLING_CHECKOUT_FRICTION_TELEMETRY_EVENT as n, createSsoFlow as o, BILLING_OPERATION_TELEMETRY_EVENT as r, ssoFailureReason as s, AUTH_TELEMETRY_EVENT as t };
